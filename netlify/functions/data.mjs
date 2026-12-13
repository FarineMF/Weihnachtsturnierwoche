// UNI:Sport Weihnachtsturnierwoche – gemeinsame Daten für alle Helfer & Anzeigen
// GET  /api/data  → aktueller Stand (für alle, kurz im CDN gecacht)
// POST /api/data  → Änderungen speichern (nur mit Helfer-PIN, Header "X-Pin")
import { getStore } from "@netlify/blobs";

const KEY = "turnier";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, X-Pin",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...CORS, ...extra },
  });

const normalize = (d) => {
  d = d || {};
  d.meta = d.meta || {};
  d.sports = d.sports || [];
  d.teams = d.teams || [];
  d.matches = d.matches || [];
  return d;
};

// Identisch zur Logik in index.html (applyOps)
function applyOps(db, ops) {
  db = normalize(db);
  for (const o of ops) {
    const list = ["sports", "teams", "matches"].includes(o.col) ? db[o.col] : null;
    switch (o.t) {
      case "patch":
        if (list) for (const x of list) if (x.id === o.id) Object.assign(x, o.data || {});
        break;
      case "add":
        if (list) for (const i of o.items || []) if (!list.some((x) => x.id === i.id)) list.push(i);
        break;
      case "del":
        if (list) db[o.col] = list.filter((x) => !(o.ids || []).includes(x.id));
        break;
      case "delSport":
        db.sports = db.sports.filter((x) => x.id !== o.id);
        db.teams = db.teams.filter((x) => x.sportId !== o.id);
        db.matches = db.matches.filter((x) => x.sportId !== o.id);
        break;
      case "unrefTeam":
        for (const m of db.matches) {
          if (m.home === o.id) m.home = null;
          if (m.away === o.id) m.away = null;
        }
        break;
      case "meta":
        Object.assign(db.meta, o.data || {});
        break;
      case "order":
        db.sports.sort((a, b) => o.ids.indexOf(a.id) - o.ids.indexOf(b.id));
        break;
      case "replace": {
        const r = normalize(JSON.parse(JSON.stringify(o.db || {})));
        db.meta = r.meta; db.sports = r.sports; db.teams = r.teams; db.matches = r.matches;
        break;
      }
    }
  }
  return db;
}

export default async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  const store = getStore({ name: "weihnachtsturnier", consistency: "strong" });

  if (req.method === "GET") {
    const db = await store.get(KEY, { type: "json" });
    return json(db || { empty: true, rev: 0 }, 200, {
      "Cache-Control": "public, max-age=0, must-revalidate",
      // Netlify-CDN hält die Antwort 5 s: viele Zuschauer = trotzdem kaum Funktionsaufrufe
      "Netlify-CDN-Cache-Control": "public, s-maxage=5, stale-while-revalidate=10",
    });
  }
  if (req.method !== "POST") return json({ error: "Methode nicht erlaubt" }, 405);

  const PIN = (globalThis.Netlify?.env?.get("ADMIN_PIN") ?? process.env.ADMIN_PIN ?? "").trim();
  if (!PIN) return json({ error: "ADMIN_PIN ist in Netlify nicht gesetzt" }, 500);
  if ((req.headers.get("x-pin") || "").trim() !== PIN) return json({ error: "PIN falsch" }, 401);

  let body;
  try { body = await req.json(); } catch { return json({ error: "Ungültige Daten" }, 400); }
  const ops = Array.isArray(body?.ops) ? body.ops.slice(0, 500) : [];
  const noStore = { "Cache-Control": "no-store" };

  // Optimistisches Sperren: nur speichern, wenn niemand dazwischen geschrieben hat – sonst neu versuchen.
  for (let attempt = 0; attempt < 8; attempt++) {
    const cur = await store.getWithMetadata(KEY, { type: "json" });
    if (!ops.length) return json({ ok: true, db: cur ? cur.data : { empty: true, rev: 0 } }, 200, noStore);
    let db = applyOps(cur ? cur.data : {}, ops);
    db.rev = ((cur && cur.data && cur.data.rev) || 0) + 1;
    db.updated = new Date().toISOString();
    const res = await store.setJSON(KEY, db, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
    if (res === undefined || res.modified) return json({ ok: true, db }, 200, noStore);
    await new Promise((r) => setTimeout(r, 60 + Math.random() * 200));
  }
  return json({ error: "Gerade viel Betrieb – bitte nochmal speichern" }, 409);
};

export const config = { path: "/api/data" };

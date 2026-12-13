# UNI:Sport Weihnachtsturnierwoche – Turnier-Tool

Eine Seite für alles: Zuschauer sehen Spielplan, Tabellen und Ergebnisse live auf dem Handy, die Werbestele zeigt eine rotierende, per Touch bedienbare Ansicht, und mehrere Helfer tragen gleichzeitig Ergebnisse ein.

| Adresse | Für wen |
|---|---|
| `https://DEINE-SEITE.netlify.app/` | Zuschauer (Handy, QR-Code) |
| `https://DEINE-SEITE.netlify.app/stele` | Werbestele (Fully Kiosk) |
| `https://DEINE-SEITE.netlify.app/admin` | Helfer, mit PIN |

## Einrichten (ca. 10 Minuten)

1. **GitHub:** Neues Repository anlegen, z. B. `FarineMF/unisport-weihnachtsturnier`, und den Inhalt dieses Ordners hochladen. Der Ordner enthält `public/`, `netlify/`, `netlify.toml` und `package.json`.
2. **Netlify:** *Add new site → Import an existing project → GitHub →* Repository wählen. Die Einstellungen kommen automatisch aus `netlify.toml`. Build-Befehl leer lassen, Publish-Ordner `public`.
3. **PIN festlegen:** *Site configuration → Environment variables → Add a variable*
   - Key: `ADMIN_PIN`
   - Value: eure Helfer-PIN, z. B. 6 Ziffern
   - Danach unter *Deploys → Trigger deploy → Deploy site* neu veröffentlichen.
4. **Erster Login:** `…/admin` öffnen und die PIN eingeben. Mit der ersten Änderung wird die Vorlage gespeichert: sechs Turniere mit Hallen, Infos-Links und dem Hinweis zur Sportlerparty.
5. **QR-Code:** In der Verwaltung unter *Turnier → „Link für QR-Code“* die Adresse der Seite eintragen, also `https://DEINE-SEITE.netlify.app`. Der Code erscheint dann unten auf der Stele.

> Netlify Drop (Ordner per Drag & Drop) reicht hier **nicht**, weil die Seite eine Funktion für die gemeinsame Datenbank braucht. Nutzt GitHub wie oben oder alternativ die Netlify-CLI: `npx netlify deploy --prod`.

## Während des Turniers

- **Teams:** *Teams →* Sportart wählen und alle Namen auf einmal einfügen, ein Team pro Zeile.
- **Spielplan (Turnier-Assistent):** Unter *Spielplan & Ergebnisse →* „Turnier-Assistent“ folgende Einstellungen wählen: Sportart, Anzahl Gruppen, Finalrunde (keine, Finale, Halbfinale + Finale oder zusätzlich Spiel um Platz 3), Datum, Startzeit, Takt und Felder.
  - „Gruppen auslosen (Vorschau)“ verteilt die Teams zufällig auf gleich große Gruppen. Mit „Neu mischen“ wird neu gelost.
  - „Übernehmen & Spielplan erzeugen“ speichert genau diese Auslosung und erstellt alle Spiele: jeder gegen jeden, in zufälliger Reihenfolge, auf die Felder verteilt, danach die Finalrunde.
  - Wer die Gruppen selbst einteilen will, wählt bei „Gruppen“ die Option „Wie unter ‚Teams‘ eingeteilt“.
  - Ein bestehender Spielplan lässt sich ersetzen, solange noch kein Ergebnis eingetragen ist.
  - Bei 3 Gruppen steht im zweiten Halbfinale der Platzhalter „Bester Zweiter“. Dieses Team bitte von Hand auswählen.
- **Ergebnisse:** Ergebnis eintragen, dann springt der Status auf „beendet“. Für laufende Spiele „läuft“ wählen, dann steht das Spiel als *Live* auf Handy und Stele.
- **Mehrere Helfer gleichzeitig:** Jede Änderung wird einzeln gespeichert. So überschreiben sich zwei Helfer in Aueparkhalle und Task-Halle nicht gegenseitig. Oben zeigt „● Live synchronisiert“, ob alles angekommen ist. Fällt das WLAN kurz aus, werden die Änderungen automatisch nachgesendet.
- **Wie schnell es aktualisiert:** Zuschauer und Stele holen sich alle 15–20 Sekunden den neuen Stand.

## Für Zuschauer (Handy)

- **Bedienung:** Unten sind die Reiter Heute, Spielplan, Tabellen und Sportarten. Im Spielplan lassen sich Tag und Sportart filtern.
- **„Mein Team“:** Unter „Tabellen“ ein Team antippen. Dessen Spiele erscheinen dann unter „Heute“ ganz oben und sind überall markiert. Die Markierung wird nur auf dem eigenen Handy gespeichert.

## Werbestele

- **Mit WLAN (empfohlen):** In Fully Kiosk als Start-URL `https://DEINE-SEITE.netlify.app/stele` eintragen. Dann ist alles live.
- **Ohne WLAN:** *Verwaltung → Export & Backup → „Stelen-Datei herunterladen“*, die Datei auf den USB-Stick kopieren und als Start-URL setzen. Sie zeigt den Stand zum Zeitpunkt des Exports. Hat die Stele zwischendurch Internet, holt sie sich den aktuellen Stand selbst.
- **Touch-Bedienung:**
  - Nach links oder rechts wischen, die Pfeile antippen oder unten eine Sportart antippen.
  - Auf der Übersicht führt ein Tipp auf eine Sportart direkt zu ihrer Tabelle.
  - Bei Berührung pausiert die automatische Rotation und läuft nach 45 Sekunden ohne Berührung weiter.
- **Fully-Kiosk-Tipps:** „Pull to refresh“ und Zoomen deaktivieren, damit Wischen sauber funktioniert. Den Bildschirm dauerhaft anlassen.

## Datenschutz

- Gespeichert werden nur Turnierdaten (Sportarten, Teamnamen, Ergebnisse) in Netlify Blobs, bei eurem bestehenden Netlify-Konto.
- Es gibt keine Cookies, kein Tracking, keine externen Schriften oder Skripte. Auch der QR-Code wird in der Seite selbst erzeugt.
- Die Seite ist für Suchmaschinen gesperrt (`noindex`).
- Die Helfer-PIN liegt nur im Browser des jeweiligen Helfers. Über „Abmelden“ wird sie gelöscht.
- Tipp: Teamnamen statt voller Personennamen verwenden.

## Nach dem Turnier

*Export & Backup → „Backup speichern“* sichert alles als Datei. Mit „Backup laden“ oder „Vorlage neu laden“ startet ihr nächstes Jahr neu.

## Aufbau

```
public/index.html            Die komplette App: Handy-, Stelen- und Helfer-Ansicht, Logos, QR-Code
netlify/functions/data.mjs   Speichert und liefert die Turnierdaten (/api/data)
netlify.toml                 Adressen /admin und /stele, Sicherheits-Header
package.json                 Abhängigkeit @netlify/blobs
```

Lokal testen: `npm install`, dann `npx netlify dev`.

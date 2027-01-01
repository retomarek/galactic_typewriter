# Galactic Typer

Tippspiel für Kinder, reines HTML/CSS/JS ohne Build, online über GitHub Pages. Aufbau und Regeln: `CONTRIBUTING.md`.

- **Spielstände liegen im Browser der Kinder.** Ändert sich das Format (Feld neu, umbenannt, entfernt oder anders gemeint, auch IDs), muss der alte Stand beim Öffnen umgewandelt werden: Schritt an `MIGRATIONS` in `js/core/storage.js` anhängen, Standardwert in `normalize()`, Beispiel bei `SAVES` in `tests/storage.test.js`. Bestehende Schritte und Beispiele nie ändern. Das gilt sinngemäss auch für die Spielerliste (`galacticTyper.players`).
- Nur für Computer mit Tastatur, keine Handy-Anpassungen. Grössen in `rem`, die Oberfläche wächst mit dem Bildschirm.
- Direkt auf `main` committen.
- Prüfen mit `npm test` und `node tests/browser.js`.

# Mitmachen

Ideen und Fehler gerne als Issue, Änderungen als Pull Request. Texte im Spiel: du-Form, kurze Sätze, Schweizer Rechtschreibung (ss). Die ß-Variante macht `js/core/spelling.js`.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `js/data/` | Lektionen, Wörter, Teile, Missionen: hier erweitert man das Spiel |
| `js/core/` | Regeln und Spielstand, ohne Browser-Oberfläche, darum in Node testbar |
| `js/screens/` | Ein Modul pro Bildschirm |
| `js/games/` | Space Typer, Startanimation, Flug (`sim.js` Physik, `advice.js` Hinweise, `render-*.js` Bild) |
| `js/ui/` | Bildschirmwechsel, Klick-Aktionen, Tastatur- und Hand-Bilder |
| `tests/` | `npm test` und `npm run test:browser` |

Knöpfe nennen ihre Aktion mit `data-action="..."`; die passende Funktion meldet sich mit `onAction(...)` an.

## Regeln

- Keine Laufzeit-Abhängigkeiten, kein Build-Schritt, keine Anfragen an andere Server, kein Tracking.
- Nur relative Pfade: Das Spiel liegt auf GitHub Pages in einem Unterordner.
- **Spielstände nie entwerten.** IDs von Lektionen, Teilen und Missionen bleiben gleich. Ändert sich das Format, auch nur um ein Feld, kommt in `js/core/storage.js` ein Schritt zu `MIGRATIONS` dazu und in `tests/storage.test.js` ein Beispiel bei `SAVES`. Ein Test schlägt fehl, wenn das vergessen geht. Vor der Umwandlung legt das Spiel eine Kopie im Browser ab.
- Eine Lektion darf nur Tasten verlangen, die schon gelernt wurden. Das prüfen die Tests.

## Neue Mission

Ein Eintrag in `js/data/missions.js` genügt. `npm test` lässt dann einen Bot 200-mal fliegen, der nur der leuchtenden Taste folgt, einmal mit normaler und einmal mit langsamer Reaktion. So bleibt jede Mission schaffbar.

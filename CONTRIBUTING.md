# Mitmachen

Ideen und Fehler gerne als Issue, Änderungen als Pull Request. Texte im Spiel: du-Form, kurze Sätze, Schweizer Rechtschreibung (ss). Die ß-Variante macht `js/core/spelling.js`.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `js/data/` | Lektionen, Wörter, Teile, Missionen: hier erweitert man das Spiel |
| `js/core/` | Regeln und Spielstand, ohne Browser-Oberfläche, darum in Node testbar |
| `js/screens/` | Ein Modul pro Bildschirm |
| `js/games/` | Space Typer, Startanimation, Tippspiele der Missionen (`typed/`), Anleitung und Ergebnis (`mission-ui.js`), Flug (`sim.js` Physik, `advice.js` Hinweise, `render-*.js` Bild) |
| `js/ui/` | Bildschirmwechsel, Klick-Aktionen, Zeichnungen (`art.js`), Tastatur- und Hand-Bilder |
| `css/` | `base.css` Variablen, Raster, Knöpfe, Kopfzeile; `screens.css` die Bildschirme; `flight.css` alles im Vollbild; `typed.css` die Tippspiele; `help.css` die Hilfe; `speed.css` der Tempo-Test; `cheer.css` das Lob; `tour.css` die Einführung; `motion.css` die wenigen Bewegungen |
| `tests/` | `npm test` und `npm run test:browser` |

Knöpfe nennen ihre Aktion mit `data-action="..."`; die passende Funktion meldet sich mit `onAction(...)` an.

## Regeln

- Keine Laufzeit-Abhängigkeiten, kein Build-Schritt, keine Anfragen an andere Server, kein Tracking.
- Nur relative Pfade: Das Spiel liegt auf GitHub Pages in einem Unterordner.
- **Spielstände nie entwerten.** IDs von Lektionen, Teilen und Missionen bleiben gleich. Ändert sich das Format, auch nur um ein Feld, kommt in `js/core/storage.js` ein Schritt zu `MIGRATIONS` dazu und in `tests/storage.test.js` ein Beispiel bei `SAVES`. Ein Test schlägt fehl, wenn das vergessen geht. Vor der Umwandlung legt das Spiel eine Kopie im Browser ab.
- Eine Lektion darf nur Tasten verlangen, die schon gelernt wurden. Das prüfen die Tests.
- Aussehen: das Design «Flugplan», ein helles Blatt mit Haarlinien und nachtblauen Fenstern ins All. Farben, Schriften und Abstände stehen als Variablen in `css/base.css`, die Grundsätze in `.claude/agents/spiel-layout.md`. `node tests/browser.js --shots` legt Bilder der wichtigsten Bildschirme in acht Fenstergrössen nach `tests/shots/`.

## Neues Tippspiel

Vor jedem Spiel unter Zeitdruck drückt das Kind zuerst F und J: `new FingerCheck(hinweis, los)` aus `js/games/finger-check.js`. So kann es die Maus loslassen und die Finger richtig hinlegen. Vorher läuft nichts, keine Uhr und kein Gegner. Wer `TypedGame` erweitert, bekommt das von selbst. Wie schnell ein Spiel ist, richtet sich nach `typicalPace` (`js/games/typed/text.js`), dem üblichen Tempo aus den letzten Lektionen.

## Neue Mission

Ein Eintrag in `js/data/missions.js` genügt. `npm test` lässt dann einen Bot 200-mal fliegen, der nur der leuchtenden Taste folgt, einmal mit normaler und einmal mit langsamer Reaktion. So bleibt jede Mission schaffbar.

Mit `type:'radio'`, `'race'` oder `'asteroids'` wird daraus ein Tippspiel. `'expose'` belichtet das Tiefe Feld von Hubble, `'home'` ist der Heimflug zum Schluss, ihre Texte stehen fest in `js/games/typed/text.js`. Die Texte verwenden nur gelernte Tasten, Sturm und Brocken richten sich nach dem Tempo des Kindes. Ein Bot prüft die Spiele in `tests/typed.test.js`; wer `chars`, `count` oder `shields` ändert, passt die Werte dort auch an.

Mit `training:true` und `type:'gallery'` wird daraus eine Ausbildung: Namen abtippen, Bild anschauen. Die Inhalte stehen in `js/data/gallery.js`, die Bilder in `assets/bilder/` (WebP, höchstens 1400 px breit). Nur frei nutzbare Bilder verwenden und Urheber, Herkunft und Lizenz dort eintragen, die Hilfe zeigt sie an. Die Sternpositionen in `js/data/constellations.js` stammen aus dem Hipparcos-Katalog.

Die Hilfe im Spiel steht in `js/screens/help.js`. Ändern sich Regeln, gehört das auch dort hinein. Die Einführung (`js/ui/tour.js`) läuft mit einem Probestand (`startDemo` in `js/core/game.js`), gespeichert wird dabei nichts. Sie erkennt ihre Schritte an Klassen der Bildschirme Karte, Lektion, Ergebnis, Space Typer, Shop und Missionen; wer dort etwas umbenennt, passt `STEPS` an.

Die Slideshow im README entsteht mit `node docs/slideshow.mjs <Ordner> && python docs/slideshow.py <Ordner>` (braucht Chrome und Pillow). Hat sich das Aussehen geändert, neu aufnehmen.

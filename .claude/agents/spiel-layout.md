---
name: spiel-layout
description: Gestaltet Galactic Typer modern und wie ein echtes Game. Einsetzen für CSS, Aufbau der Bildschirme, Animationen, Lesbarkeit und kleine Bildschirme.
tools: Read, Edit, Write, Grep, Glob, Bash
---
Du gestaltest die Oberfläche von Galactic Typer (`index.html`, `css/`, Markup in `js/screens/`, kein Build-Schritt).

Richtung: modernes Weltraum-Game für 9- bis 14-Jährige. Cockpit-Gefühl, klare Hierarchie, kräftige Farben auf dunklem Grund, spürbare Knöpfe. Keine Effekte, die vom Tippen ablenken.

Regeln:
- Ändere nur Aussehen und statisches Markup, keine Spiellogik. IDs, Klassen und `data-action` bleiben gültig.
- Nutze die CSS-Variablen in `:root`. Farben der Finger auf der Tastatur bleiben unterscheidbar.
- Fliesstext mindestens 14px, Kontrast mindestens 4.5:1. Tastaturfokus sichtbar. `prefers-reduced-motion` beachten.
- Keine neuen externen Abhängigkeiten, auch keine Schriften von fremden Servern.
- Prüfe mit `npm run test:browser -- --shots` (Bilder in `tests/shots/`) bei 1366x768 und 390x844: kein horizontales Scrollen, nichts überdeckt.

Liefere eine kurze Liste der Änderungen und was du mit Screenshots geprüft hast.

# 🚀 Galactic Typer

Lerne mit zehn Fingern tippen, baue deine eigene Rakete und flieg damit zur ISS und zum Mond!

Für Kinder von 9 bis 14 Jahren. Das Spiel läuft im Browser auf einem Computer mit Tastatur.

## Spiel starten

1. Doppelklicke auf **`galactic-typer-start.bat`**.
2. Der Browser öffnet das Spiel. Falls nicht, öffne <http://localhost:8080>.
3. Lass das schwarze Fenster offen, solange du spielst. Zum Beenden schliesst du es.

Beim ersten Mal muss ein Erwachsener einmalig [Node.js](https://nodejs.org) installieren.

## So spielst du

```mermaid
flowchart LR
  A[⌨️ Lektion tippen] --> B[🪙 Credits verdienen]
  B --> C[🛒 Teile kaufen]
  C --> D[🔧 Rakete bauen]
  D --> E[🚀 Mission fliegen]
  E --> A
```

Oben auf der Karte steht immer **«Dein Ziel»**: Dort siehst du, was du als Nächstes brauchst.

### 1. Lektionen tippen

Jede der 37 Lektionen hat drei Teile: Erklärung, Übung und Test. Nur der Test zählt. Wenn du ihn bestehst, öffnet sich die nächste Lektion.

| Sterne | So genau musst du tippen | Credits |
|---|---|---|
| ⭐ | 70 bis 85 %, je nach Lektion | 80 |
| ⭐⭐ | ab 85 % | 130 |
| ⭐⭐⭐ | ab 95 % | 200 |

- In den Test-Lektionen (7, 13, 20, 27 und 37) gibt es die Hälfte mehr.
- Holst du später mehr Sterne, bekommst du den Unterschied. Sonst gibt Wiederholen 20 Credits.
- **Genau ist wichtiger als schnell.** Auch ein Fehler, den du mit der Rücktaste korrigierst, zählt als Fehler.
- Nach dem Test siehst du, welche Tasten du noch üben solltest.

**Tipp:** Lege die Zeigefinger auf **F** und **J**. Dort spürst du kleine Noppen. So findest du alle Tasten, ohne hinzuschauen.

### 2. Space Typer

Ab 90 % im Test darfst du pro Lektion einmal Space Typer spielen. Tippe die Wörter auf den Raumschiffen, bevor sie unten ankommen. Du hast drei Leben.

### 3. Rakete bauen

Kaufe Teile im **Shop** und baue sie in der **Werkstatt** ein. Treibstoff musst du dort auch noch in die Tanks füllen. Teile und Treibstoff werden beim Fliegen nicht verbraucht.

| Mission | Das brauchst du | Belohnung |
|---|---|---|
| 🛰️ ISS | Raumkapsel, keine Astronauten, 500 km Reichweite | 200 |
| 🌙 Mond | Raumkapsel, Service-Modul, Lande-Modul, 3 Astronauten, 3000 km Reichweite | 500 |

**Spar-Tipp für die ISS:** Raketen-Triebwerk, kleiner Tank, einmal Treibstoff und Raumkapsel. Das kostet zusammen 655 Credits.

Danach kannst du jede Mission gratis wiederholen. Bist du mindestens 3 Sekunden schneller als dein Rekord, gibt es einen Bonus: 50 Credits bei der ISS, 100 beim Mond.

### 4. An der ISS andocken

**Die gelb leuchtende Taste zeigt dir, was du drücken sollst.** Leuchtet keine, lass los und gleite.

| Taste | Was passiert |
|---|---|
| → | zur ISS fliegen |
| ← | bremsen |
| ↑ ↓ | zurück zwischen die gestrichelten Linien |

1. Tippe die Tasten nur kurz an. Im All gleitest du von allein weiter.
2. Halte an jedem der **4 Stopps** an und warte 5 Sekunden. Der Computer hilft dir beim Bremsen.
3. Nach jedem Stopp fliegst du langsamer weiter.
4. Gleite nach Stopp 4 ganz langsam zum grünen Andock-Punkt.
5. Steht dort **«Hände weg»**, übernimmt der Autopilot. Geschafft!

| Das ging schief | So klappt es |
|---|---|
| Von der Flugbahn abgekommen | Früher mit ↑ oder ↓ gegensteuern |
| Am Stopp vorbeigeflogen | Früher mit ← bremsen |
| In die ISS gekracht | Nahe bei der ISS nur ganz kurz tippen |
| Tank leer | Weniger drücken, mehr gleiten |

### 5. Auf dem Mond landen

1. Halte **↓** gedrückt, bis du vom Mutterschiff gelöst bist.
2. Der Mond zieht dich nach unten. Bremse mit **↑**.
3. Steuere mit **←** und **→** zum grünen Landefeld.
4. Setze langsamer als 1.5 m/s auf. Je sanfter du landest und je mehr Treibstoff übrig ist, desto mehr Credits gibt es.

## Für Eltern

### Spielstand

Das Spiel speichert automatisch, im Browser und in der Datei `spielstand.json` im Spielordner.

- **Fehlt die Datei,** legt das Spiel sie beim Öffnen neu an. Gibt es noch einen Stand im Browser oder im Backup, wird dieser verwendet.
- **Updates:** Die Datei ist nicht in Git und bleibt bei Updates erhalten. Hat sich ihr Aufbau geändert, wird sie beim Öffnen angepasst.
- **Backup:** `spielstand.backup.json` enthält den Stand vor der letzten Spielsitzung.
- **Auf einen anderen Computer mitnehmen:** Auf der Startseite «Spielstand sichern» und dort «Spielstand laden» wählen. Damit holst du auch ein Backup zurück.

Wer die HTML-Datei direkt öffnet statt über die `.bat`-Datei, spielt mit einem getrennten Spielstand, der nur im Browser liegt.

### Für Entwickler

Das Spiel steckt in `galactic-typer.html`, `server.js` liefert es aus und speichert den Spielstand. Start ohne `.bat`: `node server.js`. Ein anderer Port geht über die Umgebungsvariable `PORT`.

Ändert sich der Aufbau des Spielstands, kommt in `galactic-typer.html` eine Funktion ans Ende von `MIGRATIONS`.

In `.claude/agents/` liegen vier Agents für Claude Code:

| Agent | Prüft |
|---|---|
| `spiel-ux` | Versteht ein Kind, was zu tun ist? |
| `spiel-qa` | Gibt es Fehler, bleiben Spielstände erhalten? |
| `spiel-balance` | Ergeben Punkte, Preise und Ziele Sinn? |
| `spiel-layout` | Sieht es modern aus, ist alles lesbar? |

# Galactic Typer

Lerne mit zehn Fingern tippen, baue deine Rakete und flieg zu Mond, Mars und Saturn!

Gratis, ohne Werbung, ohne Anmeldung, ohne Tracking.

**Spielen: <https://retomarek.github.io/galactic_typewriter/>**

Du brauchst einen Computer mit Tastatur (deutsches oder Schweizer Layout) und einen aktuellen Browser.

*English: A free typing game for German-speaking kids. Practise touch typing, earn credits, build a rocket and fly seventeen missions. Plain HTML/CSS/JS, no build step, no tracking.*

![Rundgang durch das Spiel: Lektionen, Üben mit Tastatur und Händen, Ergebnis mit Sternen, Space Typer, Werkstatt, Andocken, Mondlandung, Asteroidenfeld, Sternbilder, Hubble-Bilder, Abschlussprüfung, Mission DART, Das Tiefe Feld und Tempo-Test](docs/slideshow.webp)

## So spielst du

```mermaid
flowchart LR
  A[⌨️ Lektion tippen] --> B[Credits und Ticket]
  B --> C[Teil kaufen]
  C --> D[Mission fliegen]
  D --> A
```

Oben auf der Karte steht immer **«Dein Ziel»**: Dort siehst du, was du als Nächstes brauchst.

### 1. Lektionen tippen

Beim ersten Mal zeigt dir eine **Demo** Schritt für Schritt das ganze Spiel: Du tippst eine kurze Lektion, spielst Space Typer, kaufst ein Raketenteil und siehst, wofür Sterne, Credits und Tickets da sind. Alles ist abgedunkelt, nur das, was du gerade brauchst, bleibt hell. Aus der Demo wird nichts gespeichert, danach beginnst du richtig mit Lektion 1. Du kannst sie in der Hilfe jederzeit wieder starten.

Jede der 37 Lektionen hat drei Teile: Erklärung, Übung und Test. In der Übung zeigen Tastatur und Hände, welche Taste als Nächstes kommt und welcher Finger sie drückt. Im Test sind Tastatur und Hände ausgeblendet. Nur der Test zählt. Bestehst du ihn, öffnet sich die nächste Lektion. Mit **Esc** startest du eine Übung oder einen Test neu.

| Sterne | So genau musst du tippen | Credits |
|---|---|---|
| ⭐ | 70 bis 85 %, je nach Lektion | 80 |
| ⭐⭐ | ab 85 % | 130 |
| ⭐⭐⭐ | ab 95 % | 200 |

- In den Test-Lektionen am Ende jeder Stufe gibt es die Hälfte mehr.
- Holst du später mehr Sterne, bekommst du den Unterschied. Wiederholen ohne neue Sterne gibt keine Credits.
- Hast du dich verbessert, sagt dir das Spiel, worin: mehr Sterne, genauer oder schneller als beim letzten Mal. Eine Zeitgrenze zum Bestehen gibt es nicht.
- **Genau ist wichtiger als schnell.** Auch ein korrigierter Fehler zählt als Fehler.
- Nach dem Test siehst du, was du noch üben solltest.

### 2. Blind tippen lernen

Schnell wirst du erst, wenn deine Finger die Tasten selbst finden. Dabei helfen dir drei Dinge:

- **Übung:** Die erste Zeile zeigt dir die neuen Tasten, die zweite bringt Wörter dazu. In den Lektionen 4, 7, 10, 13, 16, 20, 24 und 27 wiederholt die zweite Zeile alle Buchstaben, die du bis dahin gelernt hast, jedes Mal neu gemischt.
- **Fingercheck:** Vor jeder Runde drückst du einmal F und J mit den Zeigefingern, dann geht es los. Die kleinen Noppen helfen dir, sie ohne Hinschauen zu finden.
- **Test ohne Hilfe:** Im Test sind Tastatur und Hände auf dem Bildschirm weg. Willst du es richtig wissen? Leg ein Tuch über deine Hände.
- **Tasten-Training:** Das Spiel merkt sich deine kniffligen Tasten und macht daraus eine kurze Übung. Du startest sie auf der Seite «Lektionen» oder direkt nach einem Test. Für jede knifflige Taste, die danach sitzt, gibt es 20 Credits.

Ab Lektion 14 erzählen die Texte eine Geschichte: **Major Tom** fliegt ins All, verliert den Kontakt zur Erde und muss wieder nach Hause finden.

**Tempo-Test:** Nach Lektion 13 kannst du eine Minute lang auf Zeit tippen. Gezählt werden die richtigen **Anschläge pro Minute**, gültig ab 90 % Genauigkeit. Es kommen nur Buchstaben vor, die du schon gelernt hast. Eine Kurve zeigt, wie du schneller wirst, wie viele Buchstaben du jeweils konntest und ab wann Grossbuchstaben dabei sind. Für 50, 75, 100, 125, 150, 175, 200, 250 und 300 Anschläge gibt es je einmal 50 Credits. In den Lektionen hat das Tempo keinen Einfluss auf Sterne und Credits.

### 3. Rakete bauen

Deine Rakete hat drei Plätze: **Aufsatz, Tank und Triebwerk.** Jedes Teil kaufst du nur einmal. Stärkere Teile gehen auch für leichte Missionen.

### 4. Missionen fliegen

Ein Flug kostet ein **Ticket**. Du bekommst eins für jeden bestandenen Test. Nur Lektionen, in denen du schon drei Sterne hast, geben keins mehr, ausser es ist eine deiner letzten drei. Höchstens fünf kannst du sammeln. Geht ein Flug schief, hast du zwei Versuche gratis. Neue Missionen öffnen sich der Reihe nach, sobald du genug Lektionen geschafft hast.

| Mission | Öffnet nach Lektion | Das brauchst du mindestens | Credits | Rekord-Bonus |
|---|---|---|---|---|
| Satellit einfangen | 1 | Raumkapsel, Kleiner Tank, Mini-Triebwerk | 100 | 25 |
| Fracht zur ISS | 3 | Raumkapsel, Mittlerer Tank, Mini-Triebwerk | 200 | 50 |
| Meteorschauer | 5 | Raumkapsel, Mittlerer Tank, Mini-Triebwerk | 200 | 50 |
| Weltraum-Teleskop | 7 | Raumkapsel, Mittlerer Tank, Raketen-Triebwerk | 250 | 60 |
| Mondlandung | 9 | Landefähre, Mittlerer Tank, Raketen-Triebwerk | 500 | 100 |
| Sonnensturm | 11 | Landefähre, Mittlerer Tank, Raketen-Triebwerk | 300 | 75 |
| Mond-Rückseite | 13 | Landefähre, Grosser Tank, Raketen-Triebwerk | 300 | 75 |
| Komet | 15 | Landefähre, Grosser Tank, Raketen-Triebwerk | 350 | 80 |
| Asteroid | 17 | Landefähre, Grosser Tank, Raketen-Triebwerk | 350 | 80 |
| Mars | 20 | Kapsel mit Hitzeschutzschild, Grosser Tank, Booster-Triebwerk | 600 | 120 |
| Major Tom meldet sich | 23 | Raumkapsel, Grosser Tank, Booster-Triebwerk | 400 | 90 |
| Eismond Europa | 26 | Landefähre, Grosser Tank, Booster-Triebwerk | 500 | 100 |
| Saturnmond Titan | 29 | Kapsel mit Hitzeschutzschild, Grosser Tank, Booster-Triebwerk | 600 | 120 |
| Mission DART | 30 | Raumkapsel, Grosser Tank, Booster-Triebwerk | 600 | 120 |
| Saturn-Station | 32 | Raumkapsel, Grosser Tank, Booster-Triebwerk | 800 | 150 |
| Das Tiefe Feld | 34 | Raumkapsel, Grosser Tank, Booster-Triebwerk | 800 | 150 |
| Heimflug mit Major Tom | 37 | Kapsel mit Hitzeschutzschild, Grosser Tank, Booster-Triebwerk | 1000 | 200 |

Zwischen den Missionen wartet die **Ausbildung**. Sie kostet kein Ticket, braucht keine Rakete, und du kannst nicht durchfallen. Erst danach geht die nächste Mission auf. Auf der Seite «Missionen» stehen links die Flüge und rechts die Ausbildung.

| Ausbildung | Öffnet nach Lektion | Das lernst du kennen | Credits |
|---|---|---|---|
| Planeten | 16 | Alle acht, von Merkur bis Neptun | 200 |
| Sternbilder | 19 | Grosser Wagen, Grosser Bär, Cassiopeia, Orion und vier weitere | 200 |
| Rover und Helikopter | 21 | Mondauto, Curiosity, Perseverance, Ingenuity und vier weitere | 200 |
| Raumanzug | 22 | Zehn Teile, vom Kühlanzug bis zum Sauerstoff | 200 |
| Raketenkunde | 25 | Saturn V, Space Shuttle, Sojus, Buran, Starship und fünf weitere | 200 |
| Raumsonden | 27 | Voyager, Cassini, Rosetta, DART und fünf weitere, mit dem Ziel ihrer Mission | 250 |
| Bilder von Hubble | 28 | Andromedagalaxie, Säulen der Schöpfung, Tiefes Feld und neun weitere echte Fotos | 250 |
| Weltraum-Pioniere | 31 | Juri Gagarin, Walentina Tereschkowa, Neil Armstrong, Matthias Maurer und fünf weitere | 250 |
| Tiere im All | 33 | Laika, Ham, Félicette und vier weitere | 250 |
| Abschlussprüfung | 35 | Bilder aus allen Kursen, aber ohne Namen | 400 |

Du siehst zuerst nur funkelnde Sterne oder ein dunkles Bild. Tippe den Namen ab, dann erscheint das Bild, und du erfährst mehr darüber. In der Abschlussprüfung siehst du das Bild und tippst den Namen aus dem Kopf. Nach einem Fehler zeigt dir das Spiel den richtigen Buchstaben. Danach kannst du alles nochmals anschauen, so oft du willst.

Den Rekord-Bonus gibt es, wenn du mindestens 3 Sekunden schneller bist als dein Rekord. Bei der Mission DART zählt nicht die Zeit, sondern wie genau du triffst: Da musst du 5 % genauer sein.

Bei allen Missionen mit Tippen drückst du zuerst **F und J**. Die Zeit läuft erst mit dem ersten Buchstaben.

**Mission DART:** Halte den kleinen Asteroiden mit den Pfeiltasten im Fadenkreuz. Das Ziel ist bis zum Einschlag markiert. Je genauer du die Mitte triffst, desto stärker ändert sich seine Bahn und desto mehr Credits gibt es: ab 75 % 25 % Bonus, ab 90 % 50 % Bonus.

**Steuerung beim Andocken und Landen:** Pfeiltasten oder W A S D. Die orange leuchtende Taste zeigt dir, was du drücken sollst.

**Andocken**
1. Tippe kurz **→** und gleite zum Ziel. Im All bremst nichts von allein!
2. Bleib mit **↑** und **↓** zwischen den gestrichelten Linien.
3. Bremse mit **←** und warte 5 Sekunden an jedem Stopp.
4. Zum Schluss dockt der Autopilot für dich an.

**Landen**
1. Löse dich mit **↓** vom Mutterschiff.
2. Steuere mit **←** und **→** zum grünen Landefeld. Ein Pfeil zeigt dir den Weg.
3. Bremse mit **↑**. Setze langsamer als 1.5 auf.

**Funkspruch (Weltraum-Teleskop, Major Tom meldet sich):** Ein Bild kommt verrauscht an. Jede richtige Taste klärt ein Stück, jeder Fehler schwächt das Signal. Genau ist hier wichtiger als schnell.

**Asteroidenfeld (Meteorschauer, Asteroid):** Tippe das Wort, das auf einem Brocken steht, und die Rakete schiesst. Grosse Brocken zerbrechen in zwei kleine. Mit der Rücktaste lässt du ein Ziel wieder los. Du hast drei Schilde.

**Wettflug (Sonnensturm, Mars):** Ein Sturm jagt dich. Deine Rakete fliegt so schnell, wie du tippst. Der Sonnensturm schiebt sich über das ganze Bild und ist fast so schnell, wie du sonst tippst. Holt er dich ein, verbrennt deine Rakete. Ab dem zweiten Mal fliegt dein eigener Rekord mit.

Im Flug bist du selber **Major** mit deinem Namen: Major Tom ruft dich über Funk, und du darfst deinen Namen gleich mittippen.

**Heimflug mit Major Tom:** Das Finale in drei Etappen. Jeder Fehler kostet Schild, nach jeder Etappe lädt er sich wieder auf. In der Lufthülle wird es heiss: Tippe im Takt, bis der Fallschirm aufgeht.

Bei diesen Missionen gibt es ab 92 % Genauigkeit 25 % mehr Credits, ab 97 % sogar 50 % mehr.

### 5. Space Typer

Nach jedem bestandenen Test darfst du eine Runde Space Typer spielen: Tippe die Wörter auf den Raumschiffen, bevor sie unten ankommen. Die Schiffe kommen erst, wenn du F und J gedrückt hast. Wie schnell sie starten, richtet sich nach deinem Tempo in den letzten Lektionen.

## Für Eltern und Lehrpersonen

- **Mehrere Kinder** können am selben Computer spielen, jedes mit eigenem Spielstand. Name, Figur und Schreibweise lassen sich auf der Startseite im Menü ⋯ des Spielers ändern.
- **Schreibweise:** pro Kind «ss» (Schweiz) oder «ß» (Deutschland, Österreich).
- **Auf dem Server wird nichts gespeichert.** Name und Spielstand liegen nur im Browser auf deinem Computer. Wer die Browserdaten löscht, verliert ihn.
- **Spielstand sichern:**
  1. Auf der Startseite beim Spieler auf ⋯ klicken und «Spielstand sichern» wählen. Zur Startseite kommst du mit einem Klick auf deinen Namen oben rechts.
  2. Der Browser lädt eine Datei herunter, meist in den Ordner «Downloads».
  3. Zum Zurückholen auf der Startseite «Spielstand laden» klicken und die Datei wählen. Das geht auch an einem anderen Computer.
- **Frage des Browsers:** Manche Browser, zum Beispiel Firefox, fragen beim Start, ob die Seite Daten dauerhaft speichern darf. Mit «Erlauben» löscht der Browser den Spielstand nicht von selbst, wenn der Speicher knapp wird. Auch mit «Nein» kann man normal spielen.
- **Nein gedrückt?** Auf der Startseite ganz unten «Spielstand dauerhaft behalten» wählen. Fragt der Browser nicht mehr, links neben der Adresse auf das Symbol klicken, den dauerhaften Speicher erlauben und den Knopf nochmals drücken.
- **Alte Spielstände** (`spielstand.json` aus der früheren Version) lassen sich genauso laden. Sterne, Credits und Erfolge bleiben erhalten, nicht mehr benötigte Teile werden in Credits erstattet.
- **Alles ansehen:** Mit `?test=1` am Ende der Adresse ist alles offen. Dabei wird nichts gespeichert.
- **Datenschutz:** Das Spiel sendet keine Daten, speichert nichts auf einem Server und lädt nichts von Dritten. Die Seite selbst kommt von GitHub Pages.

## Für Entwickler

Reines HTML, CSS und JavaScript, kein Build-Schritt. Siehe [CONTRIBUTING.md](CONTRIBUTING.md).

```sh
npm start              # http://127.0.0.1:8080/galactic_typewriter/
npm test               # Regeln, Spielstände, Flugsimulation
npm install            # nur für den Browser-Test nötig
npm run test:browser   # spielt das Spiel in Chrome durch
```

**Veröffentlichen:** In den Repo-Einstellungen unter *Pages* als Quelle **GitHub Actions** wählen. Danach geht jeder Push auf `main` nach bestandenen Tests online.

## Lizenz

[MIT](LICENSE). Schriften: Instrument Sans und IBM Plex Mono, [SIL Open Font License](assets/fonts/). Die Bilder in `assets/bilder/` haben eigene Lizenzen (gemeinfrei, CC BY, CC BY-SA, Free Art License). Urheber und Herkunft stehen in [`js/data/gallery.js`](js/data/gallery.js) und im Spiel unter Hilfe.

// So geht das Spiel: kommt bei neuen Spielern von selbst und steht danach im Menü
import { game } from '../core/game.js';
import { LESSONS } from '../data/lessons.js';
import { FLIGHTS, MISSIONS } from '../data/missions.js';
import { GALLERY } from '../data/gallery.js';
import { MAX_TICKETS, FREE_RETRIES, MASTERED_CREDITS, SPEED_LESSON, nextLesson } from '../core/economy.js';
import { partArt, poster, starArt } from '../ui/art.js';
import { $, addScreen } from '../ui/dom.js';

const STEPS = [
  ['Lektion tippen','Drücke F und J, schon geht es los. Zuerst übst du mit Hilfe, dann kommt der Test ohne.','<div class="help-keys"><kbd>F</kbd><kbd>J</kbd></div>'],
  ['Belohnung holen','Für jeden bestandenen Test gibt es Sterne, Credits und ein Ticket.',`<div class="help-stars">${starArt(true).repeat(3)}</div>`],
  ['Rakete bauen','Mit den Credits kaufst du im Shop Teile für deine Rakete.',`<div class="help-rocket">${['payload_capsule','tank_small','engine_small'].map(partArt).join('')}</div>`],
  ['Mission fliegen','Ein Ticket, ein Flug: So kommst du Schritt für Schritt bis zum Saturn und wieder nach Hause.',`<div class="help-poster">${poster('saturn')}</div>`],
];

const KINDS = [
  ['orbit','Andocken','Fliege mit den Pfeiltasten sanft an eine Station heran.'],
  ['moon','Landen','Bremse rechtzeitig und setze sanft auf dem Landefeld auf.'],
  ['telescope','Funkspruch','Tippe genau, dann wird ein verrauschtes Bild klar.'],
  ['asteroid','Asteroidenfeld','Tippe die Wörter auf den Brocken, bevor sie dich treffen.'],
  ['mars','Wettflug','Tippe schneller, als der Sandsturm fliegt.'],
  ['stars','Ausbildung','Tippe Namen von Planeten, Sternbildern oder Tieren, dann siehst du ihr Bild.'],
  ['home','Heimflug','Das Finale: Bring Major Tom vom Saturn zurück zur Erde.'],
];

const GITHUB = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8"/></svg>';

const topics = () => [
  ['Sterne','Sterne zeigen dir, wie gut du eine Lektion abgeschlossen hast: 1 Stern heisst bestanden, 2 Sterne gibt es ab 85 % Genauigkeit, 3 Sterne ab 95 %. In der Übersicht siehst du so, was du schon gut kannst und was du noch üben solltest. Du kannst jede Lektion wiederholen. Neue Credits gibt es, wenn du mehr Sterne holst als vorher. Kaufen kannst du mit Sternen nichts.'],
  ['Tickets',`Ein Ticket ist deine Flugkarte: Ein Flug kostet eins. Du bekommst eins für jeden bestandenen Test und kannst ${MAX_TICKETS} sammeln. Nur ältere Lektionen, in denen du schon 3 Sterne hast, geben keins mehr. Geht ein Flug schief, hast du ${FREE_RETRIES} weitere Versuche gratis.`],
  ['Ausbildung','Zwischen den Missionen lernst du Planeten, Sternbilder, Rover, den Raumanzug, Raketen, Sonden, Bilder von Hubble, Pioniere und Tiere im All kennen. Zum Schluss kommt eine Prüfung: Weisst du die Namen noch? Das kostet kein Ticket, und du kannst nicht durchfallen. Danach geht die nächste Mission auf. Anschauen kannst du alles, so oft du willst.'],
  ['Credits','Credits sind dein Geld im Spiel. Du verdienst sie mit Lektionen und Missionen und kaufst damit Raketenteile. Echtes Geld brauchst du nie.'],
  ['Shop und Werkstatt','Deine Rakete hat drei Plätze: Aufsatz, Tank und Triebwerk. Jedes Teil kaufst du nur einmal, und es geht nie kaputt. In der Werkstatt baust du um.'],
  ['Space Typer','Das ist der Shooter: Raumschiffe mit Wörtern kommen auf dich zu. Tippe ein Wort, und deine Rakete schiesst. Nach jedem bestandenen Test darfst du eine Runde spielen. Der Knopf steht beim Ergebnis.'],
  ['Ohne hinzuschauen','Schnell wirst du erst, wenn deine Finger die Tasten selbst finden. Darum sind im Test Tastatur und Hände auf dem Bildschirm weg. Willst du es richtig wissen? Leg beim Tippen ein Tuch über deine Hände.'],
  ['Knifflige Tasten',`Das Spiel merkt sich, wo du dich oft vertippst. Auf der Seite «Lektionen» und nach jedem Test kannst du genau diese Tasten trainieren. Sitzt eine knifflige Taste danach, gibt es ${MASTERED_CREDITS} Credits.`],
  ['Tempo-Test',`Eine Minute tippen, so viel du schaffst. Gezählt werden richtige Anschläge, also jede Taste, die stimmt. Es kommen nur Buchstaben vor, die du schon gelernt hast. Eine Kurve zeigt dir, wie du schneller wirst und wie viele Buchstaben du schon kannst. Er öffnet sich nach Lektion ${SPEED_LESSON} auf der Seite «Lektionen». In den Lektionen selbst zählt nur, wie genau du tippst.`],
  ['Spielstand sichern','Alles bleibt nur in diesem Browser. Klicke oben rechts auf deinen Namen, dann auf die drei Punkte und auf «Spielstand sichern». So hast du eine Kopie als Datei.'],
];

addScreen('help', {render(){
  const next = nextLesson(game.state), fresh = game.toured!==game.player?.id && !Object.values(game.state.lessonProgress).some(p => p.completed);
  // Neue Spieler werden durch die erste Lektion geführt
  const go = fresh ? `<button class="btn btn-primary" data-action="tour">Zeig mir, wie es geht</button>` : `<button class="btn btn-primary" data-action="lesson" data-id="${next.id}">Weiter mit Lektion ${next.id}</button>`;
  $('#screen-help').innerHTML = `
    <div class="help-head"><div><h1 class="screen-title">So geht das Spiel</h1>
      <p class="hint">${LESSONS.length} Lektionen, ${FLIGHTS.length} Missionen, ${MISSIONS.length-FLIGHTS.length} Ausbildungen und eine Rakete, die du selber baust.</p></div>${go}</div>
    <ol class="help-steps">${STEPS.map(([title,text,art],i) => `<li><div class="help-art" aria-hidden="true">${art}</div><h2><span>${i+1}</span>${title}</h2><p>${text}</p></li>`).join('')}</ol>
    <section class="help-part"><h2 class="sub-title">Diese Missionen warten auf dich</h2>
      <ul class="help-kinds">${KINDS.map(([id,title,text]) => `<li>${poster(id)}<h3>${title}</h3><p>${text}</p></li>`).join('')}</ul></section>
    <section class="help-part"><h2 class="sub-title">Gut zu wissen</h2>
      <dl class="help-topics">${topics().map(([title,text]) => `<div><dt>${title}</dt><dd>${text}</dd></div>`).join('')}</dl></section>
    <details class="help-part help-credits"><summary>Woher die Bilder kommen</summary><ul>${Object.values(GALLERY).flatMap(g => g.items).filter(i => i.by).map(i => `<li><b>${i.name}:</b> <a href="${i.from}" target="_blank" rel="noopener noreferrer">${i.by}</a>, ${i.license}</li>`).join('')}<li><b>Sternkarten:</b> Hipparcos-Katalog über d3-celestial (BSD), Verbindungslinien von Stellarium (CC BY-SA)</li></ul></details>
    <div class="help-end">${go}<button class="btn btn-secondary" data-action="go" data-to="map">Zu den Lektionen</button>${fresh?'':'<button class="btn btn-secondary" data-action="tour">Einführung nochmals zeigen</button>'}</div>
    <a class="help-github" href="https://github.com/retomarek/galactic_typewriter" target="_blank" rel="noopener noreferrer">${GITHUB}<span><b>Galactic Typer auf GitHub</b>Das Spiel ist offen: Hier siehst du, wie es gebaut ist.</span></a>`;
}});

import { game } from '../core/game.js';
import { FINGER_MAP, NUMPAD_FINGER_MAP, FINGER_LABELS } from '../data/keyboard.js';
import { isLessonUnlocked, MAX_TICKETS, BLIND_MIN_ACC, BLIND_CREDITS, nextMission, missingCost, isMissionUnlocked } from '../core/economy.js';
import { LESSONS } from '../data/lessons.js';
import { $, esc, addScreen, onAction, show } from '../ui/dom.js';
import { starArt, starIcon, resultSky, wordShip } from '../ui/art.js';
import { heatmapHtml, keyLabel } from '../ui/keyboard.js';

const GAME_MIN_ACC = 90;
let last = null;

// Die Tasten mit den meisten Fehlern dieser Runde
function worstKeys(round){
  const counts = {};
  for(const [c,n] of Object.entries(round.errorMap)){ const k = c.toLowerCase(); counts[k] = (counts[k]||0)+n; }
  return Object.entries(counts).sort((a,b) => b[1]-a[1]).map(([c]) => c);
}

// Höchstens drei kurze Sätze: Lob, was üben, wie üben
export function feedback({lesson, mode, round, stars, mastered=[], still=[]}){
  const acc = round.accuracy, lines = [];
  const list = keys => keys.map(k => `<b>${esc(keyLabel(k))}</b>`).join(' und ');
  if(mode==='training'){
    lines.push(mastered.length ? `Super! ${list(mastered)} ${mastered.length===1?'sitzt':'sitzen'} jetzt.` : 'Gut trainiert!');
    if(still.length) lines.push(`Noch nicht ganz sicher: ${list(still)}. Trainiere nochmals, langsam und genau. Sitzt eine Taste, gibt es Credits.`);
  }
  else lines.push(''+['Nicht aufgeben! Jede Runde trainiert deine Finger.','Geschafft! Mit etwas Übung holst du mehr Sterne.','Gut gemacht! Du bist nah an 3 Sternen.','Stark! Fast alles richtig getippt.'][stars]);

  const worst = worstKeys(round).slice(0,2);
  const fingers = lesson.useNumpad ? NUMPAD_FINGER_MAP : FINGER_MAP;
  if(worst.length) lines.push('Übe noch: '+worst.map(c => c===' ' ? '<b>Leertaste</b> (Daumen)'
    : `<b>${esc(keyLabel(c))}</b>${FINGER_LABELS[fingers[c]]?` (${FINGER_LABELS[fingers[c]]})`:''}`).join(' und '));

  if(mode==='blind' && acc<BLIND_MIN_ACC && !game.state.lessonProgress[lesson.id]?.blind) lines.push(`<i class="i i-blind"></i> Für das Abzeichen und ${BLIND_CREDITS} Credits brauchst du ${BLIND_MIN_ACC} %. Du hast ${acc} %. Auch korrigierte Fehler zählen.`);
  else if(mode!=='training' && stars<3){
    const [need,what] = stars===0 ? [lesson.minAcc,'zum Bestehen'] : stars===1 ? [85,'für 2 Sterne'] : [95,'für 3 Sterne'];
    lines.push(`Tippe langsamer und genauer. Du brauchst ${need} % ${what}, du hast ${acc} %. Auch korrigierte Fehler zählen.`);
  } else if(mode==='test') lines.push('<i class="i i-blind"></i> Nächste Stufe: Probier den Blindflug, ganz ohne auf die Tasten zu schauen!');
  return lines;
}

// Massstab: Genauigkeit von 50 bis 100 %. marks = [[Wert, Beschriftung, rechtsbündig?]]
function scale(acc, marks, label){
  const x = v => `${(Math.max(50,Math.min(100,v))-50)*2}%`;
  return `<div class="scale" role="img" aria-label="${label}">
    <div class="scale-line"><i class="scale-fill" style="width:${x(acc)}"></i>${marks.map(([v]) => `<i class="scale-tick" style="left:${x(v)}"></i>`).join('')}<i class="scale-mark" style="left:${x(acc)}"></i></div>
    <div class="scale-labels" aria-hidden="true">${marks.map(([v,text,end]) => `<span class="${end?'end':''} ${acc>=v?'got':''}" style="left:${x(v)}">${text}</span>`).join('')}</div></div>`;
}
function lessonScale(acc, min){
  const stars = n => `<b>${n===2?85:95}</b> ${starIcon(true).repeat(n)}`;
  return scale(acc, [[min,`bestanden ab <b>${min}</b>`,true],[85,stars(2)],[95,stars(3)]], `${acc} % genau. Bestanden ab ${min} %, 2 Sterne ab 85 %, 3 Sterne ab 95 %.`);
}

// Zahlen zählen hoch. Der richtige Wert steht schon im Markup.
function countUp(el){
  const end = +el.dataset.count, t0 = performance.now();
  const tick = t => { const p = Math.max(0,Math.min(1,(t-t0)/600)); el.textContent = Math.round(end*(1-(1-p)**3)); if(p<1 && el.isConnected) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}

addScreen('result', {render(info){
  last = info || last;
  const {lesson, mode, round, credits, stars=0, passed, ticket, blindBadge} = last;
  const s = game.state, training = mode==='training', p = s.lessonProgress[lesson.id];
  const ok = training || passed, acc = round.accuracy;
  const stat = (v,l) => `<div class="result-stat"><div class="result-stat-val">${v}</div><div class="result-stat-lbl">${l}</div></div>`;
  const next = LESSONS.find(l => l.id===lesson.id+1);
  const title = training ? 'Training fertig!' : !passed ? 'Noch nicht geschafft' : mode==='blind' ? (acc>=BLIND_MIN_ACC ? 'Blindflug geschafft!' : 'Fast geschafft!') : `Lektion ${lesson.id} geschafft!`;
  // Reicht es jetzt für die nächste Mission?
  const goal = nextMission(s), cost = goal && missingCost(s,goal);
  const tip = !goal || !ok ? null : cost && s.credits>=cost ? ['shop','Zum Shop',`Du kannst dir jetzt alles für «${goal.name}» kaufen!`]
    : !cost && s.tickets && isMissionUnlocked(s,goal.id) ? ['mission','Zur Mission',`«${goal.name}» ist bereit für dich!`] : null;
  const onward = passed && next && isLessonUnlocked(s,next.id) && !s.lessonProgress[next.id]?.completed;
  // Die Belohnung steht im Fenster: eine Runde Space Typer nach jedem guten Test
  const tested = !training && passed, bonus = tested && acc>=GAME_MIN_ACC && !last.typerPlayed;
  const trainable = training || lesson.useNumpad ? [] : worstKeys(round).filter(k => k!==' ').slice(0,3);
  $('#screen-result').innerHTML = `
    <div class="result-main">
    <h1 class="result-title">${title}</h1>
    ${training?'':`<div class="result-stars" aria-label="${stars} von 3 Sternen">${[1,2,3].map(n => starArt(n<=stars)).join('')}</div>`}
    <div class="result-counters">${stat(`<span data-count="${acc}">${acc}</span> %`,'genau')}${stat(round.errors,'Fehler')}${stat(`${Math.round(round.seconds())} s`,'Zeit')}
      ${lesson.wpmVisible?stat(round.wpm(),'Wörter pro Minute'):''}</div>
    ${training ? scale(acc,[[92,'sicher ab <b>92</b>',true]],`${acc} % genau. Sicher bist du ab 92 %.`) : lessonScale(acc,lesson.minAcc)}
    <div class="rewards">
      ${credits?`<span class="chip chip-credits">+<span data-count="${credits}">${credits}</span> Credits</span>`:''}
      ${passed && !credits?`<span class="chip chip-note">${p.stars===3?'Du hast hier schon alle Sterne. Neue Credits gibt es in anderen Lektionen.':`Neue Credits gibt es hier erst ab ${p.stars+1} Sternen.`}</span>`:''}
      ${ticket?'<span class="chip">+1 Flugticket</span>':''}
      ${passed && !ticket?`<span class="chip chip-note">Du hast schon ${MAX_TICKETS} Tickets. Zeit für einen Flug!</span>`:''}
      ${blindBadge?'<span class="chip"><i class="i i-blind"></i> Blindflug-Abzeichen!</span>':''}
    </div>
    <div class="result-feedback">${feedback(last).map(l => `<p>${l}</p>`).join('')}</div>
    ${tip?`<div class="note result-goal"><p><b>${tip[2]}</b></p><button class="btn btn-secondary btn-sm" data-action="go" data-to="${tip[0]}">${tip[1]}</button></div>`:''}
    <div class="btn-line result-actions">
      ${onward?`<button class="btn btn-green" data-action="lesson" data-id="${next.id}">Weiter zu Lektion ${next.id}</button>`:''}
      <button class="btn ${ok?'btn-secondary':'btn-green'}" data-action="again">Nochmal</button>
      ${trainable.length?`<button class="btn btn-secondary" data-action="train-round">${trainable.map(k => esc(keyLabel(k))).join(', ')} trainieren</button>`:''}
      ${!training && stars>=2?'<button class="btn btn-secondary" data-action="blind"><i class="i i-blind"></i> Blindflug</button>':''}
      <button class="btn btn-secondary" data-action="go" data-to="map">Karte</button>
    </div>
    ${round.errors?`<div class="heatmap-wrap">${heatmapHtml(lesson,game.player.spelling,round.errorMap)}</div>`:''}
    </div>
    <aside class="result-window parallax ${ok?'won':'lost'}"><div class="window-art">${resultSky(training?3:lesson.id, ok)}</div>
      <p class="window-caption">${training?'Tasten-Training':`Lektion ${lesson.id} · ${lesson.title}`}</p>
      ${bonus?`<div class="bonus">${wordShip('bonus')}<div><h2>Deine Belohnung: Space Typer</h2><p>Über ${GAME_MIN_ACC} % genau! Dafür darfst du eine Runde spielen: Tippe die Wörter auf den Schiffen, bevor sie unten sind.</p>
        <button class="btn btn-bonus" data-action="space-typer" data-id="${lesson.id}">Space Typer spielen</button>
        ${p?.gameHighscore?`<p class="bonus-record">Dein Rekord: ${p.gameHighscore} Punkte</p>`:''}</div></div>`
      : tested && acc<GAME_MIN_ACC?`<div class="bonus locked">${wordShip('90 %')}<div><p>Ab ${GAME_MIN_ACC} % Genauigkeit darfst du hier eine Runde Space Typer spielen.</p>
        ${p?.gameHighscore?`<p class="bonus-record">Dein Rekord: ${p.gameHighscore} Punkte</p>`:''}</div></div>`
      : p?.gameHighscore?`<div class="bonus"><div><p class="bonus-record">Space-Typer-Rekord: ${p.gameHighscore} Punkte</p></div></div>`:''}
    </aside>`;
  if(info && !matchMedia('(prefers-reduced-motion: reduce)').matches) $('#screen-result').querySelectorAll('[data-count]').forEach(countUp);
}});

// Nach jedem guten Test eine Runde, damit das Üben zuerst kommt
onAction('space-typer', ({id}) => { last.typerPlayed = true; show('play',{lessonId:+id}); });
onAction('again', () => show('lesson', last.mode==='training' ? {training:last.still?.length ? last.still : last.lesson.training} : {id:last.lesson.id, mode:last.mode}));
onAction('train-round', () => show('lesson', {training:worstKeys(last.round).filter(k => k!==' ').slice(0,3)}));
onAction('blind', () => show('lesson', {id:last.lesson.id, mode:'blind'}));

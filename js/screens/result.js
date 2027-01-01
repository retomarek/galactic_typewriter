import { game } from '../core/game.js';
import { FINGER_MAP, NUMPAD_FINGER_MAP, FINGER_LABELS } from '../data/keyboard.js';
import { isLessonUnlocked, MAX_TICKETS, BLIND_MIN_ACC, BLIND_CREDITS, TRAINING_MIN_ACC, nextMission, missingCost, isMissionUnlocked } from '../core/economy.js';
import { LESSONS } from '../data/lessons.js';
import { $, esc, addScreen, onAction, show, confetti } from '../ui/dom.js';
import { heatmapHtml, keyLabel } from '../ui/keyboard.js';

const GAME_MIN_ACC = 90;
let last = null;

// Höchstens drei kurze Sätze: Lob, was üben, wie üben
export function feedback({lesson, mode, round, stars}){
  const acc = round.accuracy, lines = [];
  if(mode==='training') lines.push('Gut trainiert! Wird eine Taste sicherer, verschwindet sie aus deiner Liste.');
  else lines.push(''+['Nicht aufgeben! Jede Runde trainiert deine Finger.','Geschafft! Mit etwas Übung holst du mehr Sterne.','Gut gemacht! Du bist nah an 3 Sternen.','Stark! Fast alles richtig getippt.'][stars]);

  const counts = {};
  for(const [c,n] of Object.entries(round.errorMap)){ const k = c.toLowerCase(); counts[k] = (counts[k]||0)+n; }
  const worst = Object.entries(counts).sort((a,b) => b[1]-a[1]).slice(0,2).map(([c]) => c);
  const fingers = lesson.useNumpad ? NUMPAD_FINGER_MAP : FINGER_MAP;
  if(worst.length) lines.push('Übe noch: '+worst.map(c => c===' ' ? '<b>Leertaste</b> (Daumen)'
    : `<b>${esc(keyLabel(c))}</b>${FINGER_LABELS[fingers[c]]?` (${FINGER_LABELS[fingers[c]]})`:''}`).join(' und '));

  if(mode==='training' && acc<TRAINING_MIN_ACC) lines.push(`Langsamer! Credits gibt es ab ${TRAINING_MIN_ACC} %, du hast ${acc} %.`);
  if(mode==='blind' && acc<BLIND_MIN_ACC && !game.state.lessonProgress[lesson.id]?.blind) lines.push(`<i class="i i-blind"></i> Für das Abzeichen und ${BLIND_CREDITS} Credits brauchst du ${BLIND_MIN_ACC} %. Du hast ${acc} %. Auch korrigierte Fehler zählen.`);
  else if(mode!=='training' && stars<3){
    const [need,what] = stars===0 ? [lesson.minAcc,'zum Bestehen'] : stars===1 ? [85,'für 2 Sterne'] : [95,'für 3 Sterne'];
    lines.push(`Tippe langsamer und genauer. Du brauchst ${need} % ${what}, du hast ${acc} %. Auch korrigierte Fehler zählen.`);
  } else if(mode==='test') lines.push('<i class="i i-blind"></i> Nächste Stufe: Probier den Blindflug, ganz ohne auf die Tasten zu schauen!');
  return lines;
}

addScreen('result', {render(info){
  last = info || last;
  const {lesson, mode, round, credits, stars=0, passed, ticket, blindBadge} = last;
  const s = game.state, training = mode==='training', p = s.lessonProgress[lesson.id];
  const ok = training || passed;
  const stat = (v,l) => `<div class="result-stat"><div class="result-stat-val">${v}</div><div class="result-stat-lbl">${l}</div></div>`;
  const next = LESSONS.find(l => l.id===lesson.id+1);
  const title = training ? 'Training fertig!' : !passed ? 'Noch nicht geschafft' : mode==='blind' ? (round.accuracy>=BLIND_MIN_ACC ? 'Blindflug geschafft!' : 'Fast geschafft!') : `Lektion ${lesson.id} geschafft!`;
  // Reicht es jetzt für die nächste Mission?
  const goal = nextMission(s), cost = goal && missingCost(s,goal);
  const tip = !goal || !ok ? null : cost && s.credits>=cost ? ['shop','<i class="i i-shop"></i> Zum Shop',`Du kannst dir jetzt alles für «${goal.name}» kaufen!`]
    : !cost && s.tickets && isMissionUnlocked(s,goal.id) ? ['mission','<i class="i i-rocket"></i> Zur Mission',`«${goal.name}» ist bereit für dich!`] : null;
  $('#screen-result').innerHTML = `
    <h1 class="result-title">${title}</h1>
    ${training?'':`<div class="result-stars" aria-label="${stars} von 3 Sternen">${'<i class="i i-star"></i>'.repeat(stars)}${'<i class="i i-star-o"></i>'.repeat(3-stars)}</div>`}
    <div class="rewards">
      ${credits?`<span class="chip chip-credits">+${credits} Credits</span>`:''}
      ${ticket?'<span class="chip chip-ticket">+1 Flugticket</span>':''}
      ${passed && !ticket?`<span class="chip">Du hast schon ${MAX_TICKETS} Tickets. Zeit für einen Flug!</span>`:''}
      ${blindBadge?'<span class="chip"><i class="i i-blind"></i> Blindflug-Abzeichen!</span>':''}
    </div>
    <div class="result-feedback">${feedback(last).map(l => `<p>${l}</p>`).join('')}</div>
    ${tip?`<div class="banner result-goal"><b>${tip[2]}</b><button class="btn btn-orange btn-sm" data-action="go" data-to="${tip[0]}">${tip[1]}</button></div>`:''}
    <div class="result-stats">${stat(`${round.accuracy} %`,'genau')}${stat(round.errors,'Fehler')}${stat(`${Math.round(round.seconds())} s`,'Zeit')}
      ${lesson.wpmVisible?stat(round.wpm(),'Wörter pro Minute'):''}</div>
    <div class="btn-line">
      ${passed && next && isLessonUnlocked(s,next.id) && !s.lessonProgress[next.id]?.completed?`<button class="btn btn-green" data-action="lesson" data-id="${next.id}">Weiter zu Lektion ${next.id}</button>`:''}
      <button class="btn ${ok?'btn-secondary':'btn-green'}" data-action="again"><i class="i i-again"></i> Nochmal</button>
      ${!training && stars>=2?'<button class="btn btn-secondary" data-action="blind"><i class="i i-blind"></i> Blindflug</button>':''}
      ${!training && round.accuracy>=GAME_MIN_ACC && !p?.gamePlayed?`<button class="btn btn-secondary" data-action="space-typer" data-id="${lesson.id}"><i class="i i-game"></i> Space Typer</button>`:''}
      <button class="btn btn-secondary" data-action="go" data-to="map"><i class="i i-map"></i> Karte</button>
    </div>
    ${p?.gameHighscore?`<p class="hint"><i class="i i-trophy"></i> Space-Typer-Rekord: ${p.gameHighscore}</p>`:''}
    ${round.errors?`<div class="heatmap-wrap">${heatmapHtml(lesson,game.player.spelling,round.errorMap)}</div>`:''}`;
  if(info && ok && !(mode==='blind' && round.accuracy<BLIND_MIN_ACC)) confetti();
}});

onAction('again', () => show('lesson', last.mode==='training' ? {training:true} : {id:last.lesson.id, mode:last.mode}));
onAction('blind', () => show('lesson', {id:last.lesson.id, mode:'blind'}));

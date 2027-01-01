import { game } from '../core/game.js';
import { FINGER_MAP, NUMPAD_FINGER_MAP, FINGER_LABELS } from '../data/keyboard.js';
import { isLessonUnlocked, MAX_TICKETS, BLIND_MIN_ACC, BLIND_CREDITS, TRAINING_MIN_ACC, nextMission, missingCost, isMissionUnlocked } from '../core/economy.js';
import { LESSONS } from '../data/lessons.js';
import { $, esc, addScreen, onAction, show, confetti } from '../ui/dom.js';
import { planet, starArt } from '../ui/art.js';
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

// Zeiger-Instrument: Genauigkeit von 50 bis 100 %, mit den Grenzen für 1, 2 und 3 Sterne
function gauge(acc, min){
  const angle = v => (Math.max(50,Math.min(100,v))-75)*3.6, at = (v,r) => { const a = (angle(v)-90)*Math.PI/180; return `${(100+Math.cos(a)*r).toFixed(1)} ${(104+Math.sin(a)*r).toFixed(1)}`; };
  const arc = (a,b,color) => `<path d="M${at(a,78)} A78 78 0 0 1 ${at(b,78)}" fill="none" stroke="${color}" stroke-width="15"/>`;
  return `<svg class="gauge" viewBox="0 0 200 122" role="img" aria-label="${acc} % genau">${arc(50,min,'#b5bab3')}${arc(min,85,'#ffc21a')}${arc(85,95,'#ff8a3c')}${arc(95,100,'#1f9a68')}
    ${Array.from({length:11},(_,i) => `<path d="M${at(50+i*5,66)} L${at(50+i*5,i%2?62:58)}" stroke="#17191c" stroke-width="2"/>`).join('')}
    ${[min,85,95].map(v => { const [x,y] = at(v,94).split(' '); return `<text x="${x}" y="${+y+4}" text-anchor="middle">${v}</text>`; }).join('')}
    <g class="needle" style="--a:${angle(acc)}deg"><path d="M97 104 L99.300 40 H100.700 L103 104Z" fill="#b8250c"/></g><circle cx="100" cy="104" r="10" fill="#17191c"/><circle cx="100" cy="104" r="3.500" fill="#b5bab3"/></svg>`;
}

// Credits zählen hoch. Der richtige Wert steht schon im Markup.
function countUp(el){
  const end = +el.dataset.count, t0 = performance.now()+700;
  const tick = t => { const p = Math.max(0,Math.min(1,(t-t0)/700)); el.textContent = Math.round(end*(1-(1-p)**3)); if(p<1 && el.isConnected) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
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
    <div class="result-hero ${ok?'won':'lost'} parallax"><div class="result-planet near">${planet(training?3:lesson.id)}</div>
    <h1 class="result-title">${title}</h1>
    ${training?'':`<div class="result-stars" aria-label="${stars} von 3 Sternen">${[1,2,3].map(n => starArt(n<=stars)).join('')}</div>`}
    <div class="rewards">
      ${credits?`<span class="chip chip-credits"><span>+<span data-count="${credits}">${credits}</span> Credits</span></span>`:''}
      ${ticket?'<span class="chip chip-ticket">+1 Flugticket</span>':''}
      ${passed && !ticket?`<span class="chip">Du hast schon ${MAX_TICKETS} Tickets. Zeit für einen Flug!</span>`:''}
      ${blindBadge?'<span class="chip"><i class="i i-blind"></i> Blindflug-Abzeichen!</span>':''}
    </div></div>
    <div class="result-body">
    <div class="result-stats case">${gauge(round.accuracy,lesson.minAcc)}
      <div class="result-counters">${stat(`${round.accuracy} %`,'genau')}${stat(round.errors,'Fehler')}${stat(`${Math.round(round.seconds())} s`,'Zeit')}
      ${lesson.wpmVisible?stat(round.wpm(),'Wörter pro Minute'):''}</div></div>
    <div class="result-side"><div class="result-feedback">${feedback(last).map(l => `<p>${l}</p>`).join('')}</div>
    ${tip?`<div class="banner result-goal"><b>${tip[2]}</b><button class="btn btn-secondary btn-sm" data-action="go" data-to="${tip[0]}">${tip[1]}</button></div>`:''}
    <div class="btn-line">
      ${passed && next && isLessonUnlocked(s,next.id) && !s.lessonProgress[next.id]?.completed?`<button class="btn btn-green" data-action="lesson" data-id="${next.id}">Weiter zu Lektion ${next.id}</button>`:''}
      <button class="btn ${ok?'btn-secondary':'btn-green'}" data-action="again"><i class="i i-again"></i> Nochmal</button>
      ${!training && stars>=2?'<button class="btn btn-secondary" data-action="blind"><i class="i i-blind"></i> Blindflug</button>':''}
      ${!training && passed && round.accuracy>=GAME_MIN_ACC && !last.typerPlayed?`<button class="btn btn-secondary" data-action="space-typer" data-id="${lesson.id}"><i class="i i-game"></i> Space Typer</button>`:''}
      <button class="btn btn-secondary" data-action="go" data-to="map"><i class="i i-map"></i> Karte</button>
    </div>
    ${!training && passed && round.accuracy<GAME_MIN_ACC?`<p class="hint">Ab ${GAME_MIN_ACC} % Genauigkeit darfst du hier eine Runde Space Typer spielen.</p>`:''}
    ${p?.gameHighscore?`<p class="hint"><i class="i i-trophy"></i> Space-Typer-Rekord: ${p.gameHighscore}</p>`:''}</div></div>
    ${round.errors?`<div class="heatmap-wrap">${heatmapHtml(lesson,game.player.spelling,round.errorMap)}</div>`:''}`;
  if(info && !matchMedia('(prefers-reduced-motion: reduce)').matches) $('#screen-result').querySelectorAll('[data-count]').forEach(countUp);
  if(info && ok && !(mode==='blind' && round.accuracy<BLIND_MIN_ACC)) confetti();
}});

// Nach jedem guten Test eine Runde, damit das Üben zuerst kommt
onAction('space-typer', ({id}) => { last.typerPlayed = true; show('play',{lessonId:+id}); });
onAction('again', () => show('lesson', last.mode==='training' ? {training:true} : {id:last.lesson.id, mode:last.mode}));
onAction('blind', () => show('lesson', {id:last.lesson.id, mode:'blind'}));

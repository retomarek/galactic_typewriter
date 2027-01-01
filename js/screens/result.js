import { game } from '../core/game.js';
import { FINGER_MAP, NUMPAD_FINGER_MAP, FINGER_LABELS } from '../data/keyboard.js';
import { isLessonUnlocked, MAX_TICKETS, BLIND_MIN_ACC, BLIND_CREDITS, nextMission, missingCost, isMissionUnlocked } from '../core/economy.js';
import { LESSONS } from '../data/lessons.js';
import { $, esc, addScreen, onAction, show } from '../ui/dom.js';
import { starArt, starIcon, resultSky, wordShip } from '../ui/art.js';
import { cheer } from '../ui/cheer.js';
import { heatmapHtml, keyLabel } from '../ui/keyboard.js';

let last = null;

// Die Tasten mit den meisten Fehlern dieser Runde
function worstKeys(round){
  const counts = {};
  for(const [c,n] of Object.entries(round.errorMap)){ const k = c.toLowerCase(); counts[k] = (counts[k]||0)+n; }
  return Object.entries(counts).sort((a,b) => b[1]-a[1]).map(([c]) => c);
}

// Womit man sich verbessert hat, in Worten
function gains({stars, accuracy, apm}, lesson){
  return [stars && `<b>${stars} ${stars===1?'Stern':'Sterne'} mehr</b>`, accuracy && `<b>${accuracy} % genauer</b>`, apm && lesson.wpmVisible && `<b>${apm} Anschläge pro Minute schneller</b>`].filter(Boolean);
}
// Das grosse Lob. Wer nicht bestanden hat, bekommt keines, sondern auf dem Ergebnis den nächsten Schritt.
function praise({lesson, mode, stars, passed, blindBadge, better, mastered=[]}){
  if(mode==='training') return mastered.length && {title:`${mastered.map(k => esc(keyLabel(k))).join(' und ')} ${mastered.length===1?'sitzt':'sitzen'}!`, lines:['Das Training hat sich gelohnt.']};
  if(!passed) return null;
  if(blindBadge) return {title:'Blind geschafft!', lines:['Deine Finger finden die Tasten schon selbst.'], stars};
  const list = better ? gains(better,lesson) : [];
  if(list.length) return {title:'Du hast dich verbessert!', lines:[list.join(' · ')], stars};
  return {title:['','Geschafft!','Gut gemacht!','Sehr gut!'][stars], lines:[['','Lektion bestanden.','Nur noch wenig bis zu 3 Sternen.','Fast ohne Fehler getippt.'][stars]], stars};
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
  // Nach jedem bestandenen Test eine Runde Space Typer. Solange sie wartet, ist sie der Hauptknopf und füllt das Fenster.
  const bonus = !training && passed && !last.typerPlayed;
  const trainable = training || lesson.useNumpad ? [] : worstKeys(round).filter(k => k!==' ').slice(0,3);
  $('#screen-result').innerHTML = `
    <div class="result-main">
    <h1 class="result-title">${title}</h1>
    ${training?'':`<div class="result-stars" aria-label="${stars} von 3 Sternen">${[1,2,3].map(n => starArt(n<=stars)).join('')}</div>`}
    <div class="result-counters">${stat(`<span data-count="${acc}">${acc}</span> %`,'genau')}${stat(round.errors,'Fehler')}${stat(`${Math.round(round.seconds())} s`,'Zeit')}
      ${lesson.wpmVisible?stat(round.apm(),'Anschläge pro Minute'):''}</div>
    ${training ? scale(acc,[[92,'sicher ab <b>92</b>',true]],`${acc} % genau. Sicher bist du ab 92 %.`) : lessonScale(acc,lesson.minAcc)}
    <div class="rewards">
      ${credits?`<span class="chip chip-credits">+<span data-count="${credits}">${credits}</span> Credits</span>`:''}
      ${passed && !credits?`<span class="chip chip-note">${p.stars===3?'Du hast hier schon alle Sterne. Neue Credits gibt es in anderen Lektionen.':`Neue Credits gibt es hier erst ab ${p.stars+1} Sternen.`}</span>`:''}
      ${ticket?'<span class="chip">+1 Flugticket</span>':''}
      ${passed && !ticket?`<span class="chip chip-note">Du hast schon ${MAX_TICKETS} Tickets. Zeit für einen Flug!</span>`:''}
      ${last.better && gains(last.better,lesson).length?`<span class="chip chip-better">Besser als vorher: ${gains(last.better,lesson).join(', ')}</span>`:''}
      ${blindBadge?'<span class="chip"><i class="i i-blind"></i> Blindflug-Abzeichen!</span>':''}
    </div>
    <div class="result-feedback">${feedback(last).map(l => `<p>${l}</p>`).join('')}</div>
    ${tip?`<div class="note result-goal"><p><b>${tip[2]}</b></p><button class="btn btn-secondary btn-sm" data-action="go" data-to="${tip[0]}">${tip[1]}</button></div>`:''}
    <div class="btn-line result-actions">
      ${bonus?`<button class="btn btn-primary btn-typer" data-action="space-typer" data-id="${lesson.id}">Space Typer spielen</button>`:''}
      ${onward?`<button class="btn ${bonus?'btn-secondary':'btn-green'}" data-action="lesson" data-id="${next.id}">Weiter zu Lektion ${next.id}</button>`:''}
      <button class="btn ${ok?'btn-secondary':'btn-green'}" data-action="again">Nochmal</button>
      ${trainable.length?`<button class="btn btn-secondary" data-action="train-round">${trainable.map(k => esc(keyLabel(k))).join(', ')} trainieren</button>`:''}
      ${!training && stars>=2?'<button class="btn btn-secondary" data-action="blind"><i class="i i-blind"></i> Blindflug</button>':''}
      <button class="btn btn-secondary" data-action="go" data-to="map">Karte</button>
    </div>
    ${round.errors?`<div class="heatmap-wrap">${heatmapHtml(lesson,game.player.spelling,round.errorMap)}</div>`:''}
    </div>
    <aside class="result-window parallax ${ok?'won':'lost'} ${bonus?'with-bonus':''}"><div class="window-art">${resultSky(training?3:lesson.id, ok)}</div>
      <p class="window-caption">${training?'Tasten-Training':`Lektion ${lesson.id} · ${lesson.title}`}</p>
      ${bonus?`<div class="bonus"><div class="bonus-ships">${['tippe','das','wort'].map(wordShip).join('')}</div><h2>Space Typer</h2><p>Deine Belohnung für den Test! Tippe die Wörter auf den Schiffen, bevor sie unten sind.</p>
        <button class="btn btn-bonus" data-action="space-typer" data-id="${lesson.id}">Jetzt spielen</button>
        ${p?.gameHighscore?`<p class="bonus-record">Dein Rekord: ${p.gameHighscore} Punkte</p>`:''}</div>`
      : p?.gameHighscore?`<p class="bonus-record bonus-done">Space-Typer-Rekord: ${p.gameHighscore} Punkte</p>`:''}
    </aside>`;
  const lob = info && praise(info);
  if(lob) cheer(lob);
  if(info && !matchMedia('(prefers-reduced-motion: reduce)').matches) $('#screen-result').querySelectorAll('[data-count]').forEach(countUp);
}});

// Nach jedem bestandenen Test eine Runde, damit das Üben zuerst kommt
onAction('space-typer', ({id}) => { last.typerPlayed = true; show('play',{lessonId:+id}); });
onAction('again', () => show('lesson', last.mode==='training' ? {training:last.still?.length ? last.still : last.lesson.training} : {id:last.lesson.id, mode:last.mode}));
onAction('train-round', () => show('lesson', {training:worstKeys(last.round).filter(k => k!==' ').slice(0,3)}));
onAction('blind', () => show('lesson', {id:last.lesson.id, mode:'blind'}));

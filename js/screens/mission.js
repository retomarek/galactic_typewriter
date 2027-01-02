import { game, save } from '../core/game.js';
import { MISSIONS, FLIGHTS, missionById, RECORD_STEP, HIT_STEP } from '../data/missions.js';
import * as E from '../core/economy.js';
import { poster, livePoster } from '../ui/art.js';
import { $, addScreen, onAction, show, toast } from '../ui/dom.js';

export const clock = t => `${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;

function lockReason(s, m){
  const prev = MISSIONS[MISSIONS.indexOf(m)-1];
  return [E.lessonsMissing(s,m) && `Öffnet sich nach Lektion ${m.lesson}.`, prev && !s.missionsCompleted.includes(prev.id) && `Schaffe zuerst${prev.training?' die Ausbildung':''}: ${prev.name}.`].filter(Boolean).join(' ');
}

function card(m, s, goal){
  const main = m===goal, art = mark => `<div class="mission-art">${(main?livePoster:poster)(m.id)}${mark||''}</div>`;
  const open = E.isMissionUnlocked(s,m.id), done = s.missionsCompleted.includes(m.id);
  if(!open) return `<article class="mission-card mission-locked ${main?'mission-main parallax':''}">${art()}<div class="mission-body">${main?'<small class="mission-tag">Dein Ziel</small>':''}<h2 class="mission-name">${m.name}</h2>
    <p class="mission-desc">${lockReason(s,m)}</p></div></article>`;
  const needs = E.missionNeeds(s,m), ready = needs.every(n => n.ok), canMount = needs.every(n => n.state!=='buy');
  const free = E.freeTries(s,m.id), lesson = E.nextLesson(s);
  const hit = m.flight.type==='impact', best = (hit?s.bestHits:s.bestTimes)[m.id], record = best ? `Rekord ${hit?`${best} % genau`:clock(best)}` : '';
  const better = hit && best>100-HIT_STEP ? '' : `+${m.record} Credits, ${hit && !best ? 'wenn du nochmals triffst' : hit ? `wenn du ${HIT_STEP} % genauer triffst` : `wenn du ${RECORD_STEP} s schneller bist`}`;
  const btn = m.training ? `<button class="btn ${main?'btn-orange':'btn-secondary'}" data-action="fly" data-id="${m.id}">${done?'Nochmal anschauen':'Ausbildung starten'}</button>` : !canMount ? `<button class="btn ${main?'btn-orange':'btn-secondary'}" data-action="go" data-to="shop">Zum Shop</button>`
    : free>0 ? `<button class="btn ${main?'btn-green':'btn-secondary'}" data-action="fly" data-id="${m.id}">Gratis nochmal (${free}x)</button>`
    : s.tickets>0 ? `<button class="btn ${main?'btn-orange':'btn-secondary'}" data-action="fly" data-id="${m.id}">Starten (1 Ticket)</button>`
    : `<button class="btn ${main?'btn-orange':'btn-secondary'}" data-action="lesson" data-id="${lesson.id}">Zuerst Lektion ${lesson.id} tippen</button>`;
  const tag = m.training ? 'Ausbildung, ohne Ticket' : 'Dein Ziel';
  return `<article class="mission-card ${done?'mission-done':''} ${ready?'mission-ready':''} ${main?'mission-main parallax':''}">
    ${art()}<div class="mission-body">${main?`<small class="mission-tag">${tag}</small>`:''}
    <h2 class="mission-name">${m.name}</h2>
    ${done && !main?`<p class="mission-done-tag"><i class="i i-check"></i> Geschafft</p>`:`<p class="mission-desc">${m.desc}</p>`}
    ${m.training || done && canMount && !main?'':`<ul class="mission-list">${needs.map(n => `<li class="${n.state==='buy'?'buy':'ok'}">${n.state==='buy'?'':'<i class="i i-check"></i> '}${n.part.name}${n.state==='buy'?` fehlt (${n.part.price} Credits)`:''}</li>`).join('')}</ul>`}
    <p class="mission-reward">${done && m.training?'':done?[record,better].filter(Boolean).join(' · '):`+${m.reward} Credits`}</p>
    ${main?btn:''}</div>${main?'':btn}</article>`;
}

// Rechte Spalte: offene Kurse, dann ein Ausblick auf den nächsten. So wird die Liste mit der Zeit länger.
function courses(s, goal){
  const all = MISSIONS.filter(m => m.training), open = all.filter(m => m!==goal && E.isMissionUnlocked(s,m.id)), later = all.filter(m => !E.isMissionUnlocked(s,m.id));
  const [next] = later, more = later.length-1;
  return `${goal?.training && E.isMissionUnlocked(s,goal.id)?`<p class="course-note">Deine nächste Ausbildung ist «${goal.name}». Du startest sie oben.</p>`
      : open.length?'':'<p class="course-note">Hier lernst du Planeten, Sternbilder, Raketen und Tiere im All kennen. Noch ist nichts offen, aber bald:</p>'}
    ${open.map(m => card(m,s,goal)).join('')}${next?card(next,s):''}
    ${more>0?`<p class="course-note">Danach ${more===1?'kommt noch eine weitere Ausbildung':`kommen noch ${more} weitere Ausbildungen`} dazu.</p>`:''}`;
}

addScreen('mission', {render(){
  const s = game.state, goal = E.nextMission(s), flights = FLIGHTS.filter(m => m!==goal);
  const open = flights.filter(m => E.isMissionUnlocked(s,m.id)), locked = flights.filter(m => !open.includes(m));
  const done = list => list.filter(m => s.missionsCompleted.includes(m.id)).length, trainings = MISSIONS.filter(m => m.training);
  const head = (title, price, list) => `<h2 class="sub-title wall-title"><span>${title} <small>${price}</small></span><small>${done(list)} von ${list.length} geschafft</small></h2>`;
  $('#screen-mission').innerHTML = `<h1 class="screen-title">Missionen</h1>
    <p class="hint">Ein Flug kostet 1 Ticket. Du hast ${s.tickets}. Ein Ticket bekommst du für einen bestandenen Test.</p>
    ${goal?card(goal,s,goal):''}
    <div class="mission-cols"><section>${head('Flüge','1 Ticket',FLIGHTS)}<div class="mission-grid flights">${[...open,...locked].map(m => card(m,s,goal)).join('')}</div></section>
    <section>${head('Ausbildung','gratis',trainings)}<div class="mission-grid courses">${courses(s,goal)}</div></section></div>`;
}});

onAction('fly', ({id}) => {
  const m = missionById(id);
  E.mountFor(game.state,m);
  if(!E.startFlight(game.state,m)){ toast('Dafür brauchst du zuerst ein Flugticket.'); show('mission'); return; }
  save();
  show('play',{mission:m});
});

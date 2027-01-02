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

addScreen('mission', {render(){
  const s = game.state, goal = E.nextMission(s), rest = MISSIONS.filter(m => m!==goal);
  const open = FLIGHTS.filter(m => rest.includes(m) && E.isMissionUnlocked(s,m.id)), courses = rest.filter(m => m.training && E.isMissionUnlocked(s,m.id)), locked = rest.filter(m => !E.isMissionUnlocked(s,m.id));
  const wall = (list, title) => list.length ? `${title?`<h2 class="sub-title wall-title">${title}</h2>`:''}<div class="mission-grid">${list.map(m => card(m,s,goal)).join('')}</div>` : '';
  $('#screen-mission').innerHTML = `<h1 class="screen-title">Missionen</h1>
    <p class="hint">Ein Flug kostet 1 Ticket. Du hast ${s.tickets}. Ein Ticket bekommst du für einen bestandenen Test.</p>
    ${goal?card(goal,s,goal):''}${wall(open,goal?'Nochmal fliegen':'')}${wall(courses,'Ausbildung, ohne Ticket')}${wall(locked,'Später')}`;
}});

onAction('fly', ({id}) => {
  const m = missionById(id);
  E.mountFor(game.state,m);
  if(!E.startFlight(game.state,m)){ toast('Dafür brauchst du zuerst ein Flugticket.'); show('mission'); return; }
  save();
  show('play',{mission:m});
});

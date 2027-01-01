import { game, save } from '../core/game.js';
import { MISSIONS, missionById, RECORD_STEP } from '../data/missions.js';
import * as E from '../core/economy.js';
import { poster } from '../ui/art.js';
import { $, addScreen, onAction, show, toast } from '../ui/dom.js';

export const clock = t => `${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;

function lockReason(s, m){
  const prev = MISSIONS[MISSIONS.indexOf(m)-1];
  return [E.lessonsMissing(s,m) && `Öffnet sich nach Lektion ${m.lesson}.`, prev && !s.missionsCompleted.includes(prev.id) && `Schaffe zuerst: ${prev.name}.`].filter(Boolean).join(' ');
}

function card(m, s){
  const open = E.isMissionUnlocked(s,m.id), done = s.missionsCompleted.includes(m.id);
  if(!open) return `<article class="mission-card mission-locked">${poster(m.id)}<div class="mission-body"><h2 class="mission-name">${m.name}</h2>
    <p class="mission-desc"><i class="i i-lock"></i> ${lockReason(s,m)}</p></div></article>`;
  const needs = E.missionNeeds(s,m), ready = needs.every(n => n.ok), canMount = needs.every(n => n.state!=='buy');
  const free = E.freeTries(s,m.id), lesson = E.nextLesson(s);
  const btn = !canMount ? `<button class="btn btn-secondary" data-action="go" data-to="shop">Zum Shop</button>`
    : free>0 ? `<button class="btn btn-green" data-action="fly" data-id="${m.id}">Gratis nochmal (${free}x)</button>`
    : s.tickets>0 ? `<button class="btn btn-orange" data-action="fly" data-id="${m.id}">Starten (1 Ticket)</button>`
    : `<button class="btn btn-secondary" data-action="lesson" data-id="${lesson.id}">Zuerst Lektion ${lesson.id} tippen</button>`;
  return `<article class="mission-card ${done?'mission-done':''} ${ready?'mission-ready':''}">
    ${poster(m.id)}<div class="mission-body">
    <h2 class="mission-name">${m.name}</h2>
    <p class="mission-desc">${m.desc}</p>
    <ul class="mission-list">${needs.map(n => `<li class="${n.state==='buy'?'':'ok'}">${n.state==='buy'?'<i class="i i-box"></i>':'<i class="i i-check"></i>'} ${n.part.name}${n.state==='buy'?` (${n.part.price} Credits)`:''}</li>`).join('')}</ul>
    <p class="mission-reward">${done?`${s.bestTimes[m.id]?`<i class="i i-trophy"></i> ${clock(s.bestTimes[m.id])} · `:''}+${m.record} Credits, wenn du ${RECORD_STEP} s schneller bist`:`+${m.reward} Credits`}</p>
    ${btn}</div></article>`;
}

addScreen('mission', {render(){
  const s = game.state;
  $('#screen-mission').innerHTML = `<h1 class="screen-title">Missionen</h1>
    <p class="hint">Ein Flug kostet 1 Ticket. Du hast ${s.tickets}. Ein Ticket bekommst du für jeden bestandenen Test.</p>
    <div class="mission-grid">${MISSIONS.map(m => card(m,s)).join('')}</div>`;
}});

onAction('fly', ({id}) => {
  const m = missionById(id);
  E.mountFor(game.state,m);
  if(!E.startFlight(game.state,m)){ toast('Dafür brauchst du zuerst ein Flugticket.'); show('mission'); return; }
  save();
  show('play',{mission:m});
});

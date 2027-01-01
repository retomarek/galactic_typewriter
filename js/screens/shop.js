import { game, save } from '../core/game.js';
import { PARTS, SLOTS, partById } from '../data/parts.js';
import { FLIGHTS } from '../data/missions.js';
import * as E from '../core/economy.js';
import { partArt } from '../ui/art.js';
import { rocketPreview } from './workshop.js';
import { $, addScreen, onAction, refresh, toast } from '../ui/dom.js';

const usedFor = part => FLIGHTS.filter(m => typeof part.level==='number' ? m.need[part.slot]<=part.level : m.need.top===part.level).length;

addScreen('shop', {render(){
  const s = game.state, goal = E.nextMission(s);
  const wanted = new Set(goal ? E.missionNeeds(s,goal).filter(n => n.state==='buy').map(n => n.part.id) : []);
  // Nur ein Knopf ist orange: das erste Teil fürs Ziel, das man sich leisten kann
  const first = PARTS.filter(p => wanted.has(p.id) && p.price<=s.credits).sort((a,b) => SLOTS.findIndex(x => x.id===a.slot)-SLOTS.findIndex(x => x.id===b.slot))[0];
  $('#screen-shop').innerHTML = `<h1 class="screen-title">Raketen-Shop</h1>
    <p class="hint">Jedes Teil kaufst du nur einmal. Es wird gleich eingebaut und geht nie kaputt.</p>
    ${goal && !goal.training && !wanted.size?`<div class="note"><p><b>Du hast alles für «${goal.name}»!</b></p><button class="btn btn-secondary btn-sm" data-action="go" data-to="mission">Zu den Missionen</button></div>`:''}
    <div class="shop"><div class="shop-table">${SLOTS.map(slot => `<section class="shelf"><h2 class="shop-section-title">${slot.name}</h2><div class="shop-grid">${PARTS.filter(p => p.slot===slot.id).map(p => {
      const owned = E.owns(s,p.id), missing = p.price-s.credits;
      return `<article class="shop-item ${owned?'owned':''} ${wanted.has(p.id)?'wanted':''}">
        <div class="shop-icon">${partArt(p.id)}</div>
        <div class="shop-text"><h3 class="shop-name">${p.name}</h3>
        ${wanted.has(p.id)?`<p class="wanted-tag">Brauchst du für: ${goal.name}</p>`:''}
        <p class="shop-desc">${p.desc}</p>
        <p class="shop-use">Passt für ${usedFor(p)} von ${FLIGHTS.length} Missionen</p>
        ${!owned && goal && !goal.training && !wanted.has(p.id)?'<p class="shop-later">Brauchst du erst später</p>':''}
        </div><div class="shop-buy">${owned?'<div class="owned-tag"><i class="i i-check"></i> Gehört dir</div>':`<div class="shop-price">${p.price} Credits</div>
        <button class="btn ${p===first?'btn-orange':'btn-secondary'} btn-sm" data-action="buy" data-id="${p.id}" ${missing>0?'disabled':''}>${missing>0?`Noch ${missing} Credits`:'Kaufen'}</button>`}</div>
      </article>`;
    }).join('')}</div></section>`).join('')}</div>
    <aside class="shop-rocket"><h2 class="sub-title">Deine Rakete</h2>${rocketPreview(s)}</aside></div>`;
}});

onAction('buy', ({id}) => {
  if(!E.buyPart(game.state,id)) return;
  save();
  refresh();
  toast(`${partById(id).name} gekauft und eingebaut!`);
});

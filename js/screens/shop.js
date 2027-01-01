import { game, save } from '../core/game.js';
import { PARTS, SLOTS, partById } from '../data/parts.js';
import { MISSIONS } from '../data/missions.js';
import * as E from '../core/economy.js';
import { partArt } from '../ui/art.js';
import { $, addScreen, onAction, refresh, toast } from '../ui/dom.js';

const usedFor = part => MISSIONS.filter(m => typeof part.level==='number' ? m.need[part.slot]<=part.level : m.need.top===part.level).length;

addScreen('shop', {render(){
  const s = game.state, goal = E.nextMission(s);
  const wanted = new Set(goal ? E.missionNeeds(s,goal).filter(n => n.state==='buy').map(n => n.part.id) : []);
  $('#screen-shop').innerHTML = `<h1 class="screen-title">Raketen-Shop</h1>
    <p class="hint">Jedes Teil kaufst du nur einmal. Es wird gleich eingebaut und geht nie kaputt.</p>
    ${goal && !wanted.size?`<div class="banner"><b><i class="i i-rocket"></i> Du hast alles für «${goal.name}»!</b><button class="btn btn-green btn-sm" data-action="go" data-to="mission">Zu den Missionen</button></div>`:''}
    ${SLOTS.map(slot => `<section class="shelf"><h2 class="shop-section-title">${slot.name}</h2><div class="shop-grid">${PARTS.filter(p => p.slot===slot.id).map(p => {
      const owned = E.owns(s,p.id), missing = p.price-s.credits;
      return `<article class="shop-item ${owned?'owned':''} ${wanted.has(p.id)?'wanted':''}">
        <div class="shop-icon">${partArt(p.id)}</div>
        <div class="shop-text">${wanted.has(p.id)?`<div class="wanted-tag">Brauchst du für: ${goal.name}</div>`:''}
        <h3 class="shop-name">${p.name}</h3>
        <p class="shop-desc">${p.desc}</p>
        <p class="shop-use">Passt für ${usedFor(p)} von ${MISSIONS.length} Missionen</p>
        ${!owned && goal && !wanted.has(p.id)?'<p class="shop-later">Brauchst du erst später</p>':''}
        </div><div class="shop-buy">${owned?'<div class="owned-tag"><i class="i i-check"></i> Gehört dir</div>':`<div class="shop-price">${p.price} Credits</div>
        <button class="btn ${wanted.has(p.id)?'btn-orange':'btn-secondary'} btn-sm" data-action="buy" data-id="${p.id}" ${missing>0?'disabled':''}>${missing>0?`Noch ${missing} Credits`:'Kaufen'}</button>`}</div>
      </article>`;
    }).join('')}</div></section>`).join('')}`;
}});

onAction('buy', ({id}) => {
  if(!E.buyPart(game.state,id)) return;
  save();
  refresh();
  toast(`${partById(id).name} gekauft und eingebaut!`);
});

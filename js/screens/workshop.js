import { game, save } from '../core/game.js';
import { PARTS, SLOTS, partById } from '../data/parts.js';
import { MISSIONS, missionById } from '../data/missions.js';
import * as E from '../core/economy.js';
import { partArt } from '../ui/art.js';
import { $, addScreen, onAction, refresh, show, toast } from '../ui/dom.js';

addScreen('workshop', {render(){
  const s = game.state, mounted = s.parts.mounted;
  const open = MISSIONS.filter(m => E.isMissionUnlocked(s,m.id));
  $('#screen-workshop').innerHTML = `<h1 class="screen-title">Raketen-Werkstatt</h1>
    <p class="hint">Deine Rakete hat drei Plätze. Tippe auf ein Teil, um es einzubauen.</p>
    <div class="workshop">
      <div class="rocket-preview">${SLOTS.map(slot => {
        const p = partById(mounted[slot.id]);
        return `<div class="rocket-slot ${p?'filled':''}" data-slot="${slot.id}">${p?`${partArt(p.id)}<span class="callout"><small>${slot.name}</small>${p.name}</span>`:`<span>${slot.name} fehlt</span>`}</div>`;
      }).join('')}</div>
      <div class="workshop-parts">${SLOTS.map(slot => {
        const mine = PARTS.filter(p => p.slot===slot.id && E.owns(s,p.id));
        return `<h2 class="sub-title">${slot.name}</h2>${mine.length ? mine.map(p => `<button class="part-btn ${mounted[slot.id]===p.id?'selected':''}" data-action="mount" data-id="${p.id}" aria-pressed="${mounted[slot.id]===p.id}">
          ${partArt(p.id)}<span>${p.name}</span>${mounted[slot.id]===p.id?'<b>eingebaut</b>':''}</button>`).join('')
          : '<button class="part-btn empty" data-action="go" data-to="shop">Noch keins. Zum Shop</button>'}`;
      }).join('')}</div>
      <div class="workshop-missions"><h2 class="sub-title">Wohin passt sie?</h2>${open.map(m => {
        const needs = E.missionNeeds(s,m), ready = needs.every(n => n.ok), buy = needs.filter(n => n.state==='buy');
        return `<div class="mission-check ${ready?'can':''}"><span class="lamp" aria-hidden="true"></span><span>${m.name}</span>${ready ? `<button class="btn btn-secondary btn-xs" data-action="go" data-to="mission">Bereit</button>`
          : buy.length ? `<small>Fehlt: ${buy.map(n => n.part.name).join(', ')}</small>`
          : `<button class="btn btn-secondary btn-xs" data-action="mount-for" data-id="${m.id}">Umbauen</button>`}</div>`;
      }).join('')}</div>
    </div>`;
}});

onAction('mount', ({id}) => { if(E.mountPart(game.state,id)){ save(); refresh(); snap([partById(id).slot]); } });
// Neue Teile rasten in der Zeichnung ein
const snap = slots => slots.forEach(s => $(`.rocket-slot[data-slot="${s}"]`)?.classList.add('snap'));
onAction('mount-for', ({id}) => {
  const m = missionById(id), before = {...game.state.parts.mounted};
  E.mountFor(game.state,m);
  save();
  refresh();
  snap(SLOTS.map(x => x.id).filter(x => before[x]!==game.state.parts.mounted[x]));
  toast(`Deine Rakete passt jetzt für: ${m.name}`);
});

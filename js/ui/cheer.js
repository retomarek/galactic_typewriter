// Grosses Lob nach einem Test: ein Nachtband quer über den Bildschirm. Geht von selbst weg, mit Klick, Enter oder Esc sofort.
import { bandSky, miniRocket, starArt } from './art.js';

let timer = null;
export function endCheer(){ clearTimeout(timer); document.querySelector('#cheer')?.remove(); }

// stars: 0 = keine Sterne zeigen. lines: fertiges HTML
export function cheer({title, lines=[], stars=0}){
  endCheer();
  const el = document.createElement('div');
  el.id = 'cheer';
  el.innerHTML = `<div class="cheer-band" role="status">${bandSky()}<span class="cheer-rocket">${miniRocket(45)}</span>
    ${stars?`<div class="cheer-stars" aria-label="${stars} von 3 Sternen">${[1,2,3].map(n => `<span>${starArt(n<=stars)}</span>`).join('')}</div>`:''}
    <p class="cheer-title">${title}</p>${lines.map(l => `<p class="cheer-line">${l}</p>`).join('')}</div>`;
  document.body.append(el);
  el.addEventListener('click', endCheer);
  timer = setTimeout(endCheer, 2400+lines.length*500);
}
addEventListener('keydown', e => {
  if((e.key==='Enter' || e.key==='Escape') && document.querySelector('#cheer')){ e.preventDefault(); e.stopImmediatePropagation(); endCheer(); }
}, true);

// Ausbildung im Browser: links das Bild, rechts was man darüber weiss. Regeln in sim.js (GallerySim), Inhalte in data/gallery.js.
import { game } from '../../core/game.js';
import { spell } from '../../core/spelling.js';
import { CONSTELLATIONS } from '../../data/constellations.js';
import { GALLERY } from '../../data/gallery.js';
import { $, esc, onAction } from '../../ui/dom.js';
import { TypedGame } from './game.js';

const file = name => `assets/bilder/${name}.webp`;
const P = v => Math.round(v*1000);

// Der Grosse Wagen ist Teil des Bären und hat keine eigene Zeichnung: Kasten auf den vier Sternen, Deichsel zu den anderen drei
function cart([a,b,c,d,e,f,g]){
  const wheel = ([x,y]) => `<g transform="translate(${P(x)} ${P(y)+70})"><circle r="74" fill="none" stroke="#9eb2f0" stroke-width="14"/><circle r="16" fill="#9eb2f0"/><path d="M0 -70 V70 M-70 0 H70 M-50 -50 L50 50 M50 -50 L-50 50" stroke="#9eb2f0" stroke-width="7"/></g>`;
  const at = s => `${P(s[0])} ${P(s[1])}`;
  return `<path d="M${at(a)} L${at(b)} L${at(c)} L${at(d)}" fill="none" stroke="#9eb2f0" stroke-width="26" stroke-linejoin="round" stroke-linecap="round" opacity=".55"/>
    <path d="M${at(d)} L${at(e)} L${at(f)} L${at(g)}Z" fill="#9eb2f0" stroke="#9eb2f0" stroke-width="44" stroke-linejoin="round" opacity=".5"/>${wheel(e)}${wheel(f)}`;
}
function skyHtml(key){
  const {stars, lines, near} = CONSTELLATIONS[key], r = m => Math.max(2.5, 13-2.3*m);
  const dot = ([x,y,m], i, cls) => `<circle class="${cls}" cx="${P(x)}" cy="${P(y)}" r="${r(m).toFixed(1)}" style="--d:${-(i*.73%4).toFixed(2)}s"/>`;
  return `<svg class="g-sky" viewBox="-60 -40 1120 1080" role="img" aria-label="Sterne am Nachthimmel">
    <g class="g-art">${key==='wagen' ? cart(stars) : `<image href="${file(key)}" width="1000" height="1000"/>`}</g>
    ${lines.map(l => `<polyline class="g-line" pathLength="1" points="${l.map(i => `${P(stars[i][0])},${P(stars[i][1])}`).join(' ')}"/>`).join('')}
    ${near.map((s,i) => dot(s,i,'g-near')).join('')}${stars.map((s,i) => dot(s,i,'g-star')).join('')}</svg>`;
}

export class GalleryGame extends TypedGame {
  buildUI(){
    this.set = GALLERY[this.mission.flight.set];
    // Alle Bilder gleich am Anfang holen, damit keines erst nach dem Tippen lädt
    this.preload = this.set.items.map(i => Object.assign(new Image(),{src:file(i.img||i.sky==='wagen'&&'baer'||i.sky)}));
    super.buildUI();
    $('#fly-coach').remove();
    $('#play-ui').insertAdjacentHTML('afterbegin','<div id="gallery"><div class="g-pic"></div><div class="g-text" role="status"></div></div>');
    this.updateUI();
  }
  onKey(e){
    if(this.sim.showing && e.key==='Enter' && !this.briefing){ e.preventDefault(); if(!e.repeat) this.next(); return; }
    super.onKey(e);
  }
  next(){ if(this.sim.showing){ this.sim.press(' '); this.updateUI(); } }
  updateUI(){
    super.updateUI();
    const s = this.sim, now = `${s.index}${s.showing}`, pic = $('.g-pic');
    $('#typed-line')?.classList.toggle('waiting',s.showing);
    if(!pic || this.shown===now) return;
    const item = this.set.items[s.index], t = text => esc(spell(text,game.player.spelling)), n = this.set.items.length;
    if(this.shownItem!==s.index){ this.shownItem = s.index; pic.innerHTML = item.sky ? skyHtml(item.sky) : `<img src="${file(item.img)}" alt="">`; }
    this.shown = now;
    pic.classList.toggle('open',s.showing || s.over);
    const img = pic.querySelector('img'); if(img) img.alt = s.showing ? item.name : '';
    $('.g-text').innerHTML = `<small>${this.set.one} ${s.index+1} von ${n}</small>` + (s.showing || s.over
      ? `<h2>${t(item.name)}</h2><p>${t(item.fact)}</p><button class="btn btn-primary" data-action="gallery-next">Weiter (Leertaste)</button>${item.by?`<p class="g-by">${item.img?'Bild: ':''}${esc(item.by)}, ${item.license}</p>`:''}`
      : `<h2>${t(item.hint)}</h2><p>${s.restarted ? 'Das waren viele Fehler. Der Name beginnt nochmals von vorn, tippe ihn ganz in Ruhe.' : item.sky ? 'Tippe den Namen ab. Dann siehst du, was die Sterne zeigen.' : 'Tippe den Namen ab. Dann wird das Bild scharf.'}</p>`);
    current = this;
  }
  finish(){ super.finish(); $('#gallery')?.classList.add('done'); }
}
let current = null;
onAction('gallery-next', () => { document.activeElement?.blur(); current?.next(); });

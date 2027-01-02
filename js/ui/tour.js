// Einführung: eine Demo mit Probestand (startDemo). Kurze Lektion, Space Typer, ein Raketenteil kaufen, Mission ansehen.
// Alles ist abgedunkelt, nur das, was jetzt dran ist, bleibt hell. Der Titel der Karte sagt immer genau, was zu tun ist.
// Der Schritt ergibt sich immer aus dem, was gerade auf dem Bildschirm steht. So stimmt er auch nach Esc, Fehlern oder Zurück.
import { game, startDemo, endDemo } from '../core/game.js';
import { SpaceTyper } from '../games/space-typer.js';
import { $, esc, currentScreen, onAction, show, refresh } from './dom.js';

// when: muss alles da sein. light: bleibt hell, das erste zählt für den Platz der Karte.
// Was das Kind tun soll:
//   click: dieses Ziel anklicken. Nur hier gibt es einen orangen Rahmen und einen Mauszeiger. Enter geht auch.
//   keys:  auf der Tastatur tippen, liefert das Zeichen, das dran ist (wird gross gezeigt)
//   sonst: lesen, weiter mit dem Knopf oder Enter
// quiet: keine Karte, die Seite sagt es selbst. free: nichts abdunkeln. done: Die Demo ist fertig, es geht mit dem echten Stand weiter.
const L = '#screen-lesson.active ', R = '#screen-result.active ', P = '#screen-play.active ', S = '#screen-shop.active ', M = '#screen-mission.active ';
const PRACTICE = `${L}.lesson-deck:not(.deck-off)`, TEST = `${L}.deck-off`, PLAYED = `${R}.result-window.won:not(.with-bonus)`;
const nav = to => `.nav-btns [data-to=${to}]`;

// Das Zeichen, das in der Lektion dran ist. Nach einem Fehler ist es die Rücktaste.
const nextChar = () => { const at = $(`${L}.char-cursor`); return at?.previousElementSibling?.classList.contains('char-wrong') ? '⌫' : at?.textContent; };
const pressTitle = k => k==='⌫' ? 'Vertippt! Lösche mit ⌫' : k===' ' ? 'Eine Lücke: Drücke die Leertaste' : `Drücke ${esc((k||'').toUpperCase())} auf deiner Tastatur`;
const nextShot = () => { const g = SpaceTyper, ship = g.currentTarget || g.ships[0]; return ship?.word[g.currentTarget ? g.typedWord.length : 0]; };

const STEPS = [
  {id:'pick', part:1, when:['#screen-map.active'], light:['#screen-map .lesson-planet[data-id="1"]'], click:true, title:'Klicke auf die erste Lektion', text:'Sie hat die Nummer 01. In der Demo zählt noch nichts.'},
  {id:'start', part:1, when:[`${L}.intro`], light:[`${L}.intro [data-mode=practice]`,`${L}.intro-text`,`${L}.intro-keys`], click:true, title:'Lies kurz, dann klicke auf «Üben»', text:'Hier steht, welche Tasten neu sind und welcher Finger sie drückt.'},
  {id:'check', part:1, when:[PRACTICE,`${L}.finger-check`], light:[`${L}.finger-check`,PRACTICE], keys:() => '', quiet:true},
  {id:'type', part:1, when:[PRACTICE,`${L}.char-cursor`], light:[`${L}.typing-lines`,PRACTICE], keys:nextChar, title:() => pressTitle(nextChar()), text:'Der schwarze Block zeigt, was dran ist. Tippe so weiter bis zum Ende der Zeile.'},
  {id:'test', part:1, when:[`${L}.done-box .btn-green[data-mode=test]`], light:[`${L}.done-box .btn-green`], click:true, title:'Klicke auf «Test starten»', text:'Die Übung ist geschafft. Im Test sind Tastatur und Hände auf dem Bildschirm weg.'},
  {id:'more', part:1, when:[`${L}.done-box .btn-green[data-mode=practice]`], light:[`${L}.done-box .btn-green`], click:true, title:'Klicke auf «Nochmal üben»', text:'Das ist am Anfang ganz normal. Tippe langsam und genau.'},
  {id:'test-check', part:1, when:[TEST,`${L}.finger-check`], light:[`${L}.finger-check`], keys:() => '', quiet:true},
  {id:'test-type', part:1, free:true, when:[TEST,`${L}.char-cursor`], light:[`${L}.typing-lines`], keys:() => ['⌫',' '].includes(nextChar()) ? nextChar() : '', title:() => ['⌫',' '].includes(nextChar()) ? pressTitle(nextChar()) : 'Tippe jetzt die ganze Zeile', text:'Genau ist wichtiger als schnell.'},
  {id:'again', part:1, when:[`${R}.result-window.lost`], light:[`${R}[data-action=again]`], click:true, title:'Fast! Klicke auf «Nochmal»', text:'Du darfst jeden Test so oft machen, wie du willst.'},
  {id:'rewards', part:1, when:[`${R}.won`], light:[`${R}.rewards`,`${R}.result-stars`], title:'Das hast du verdient', text:'<b>Sterne</b> zeigen, wie genau du tippst. Mit <b>Credits</b> kaufst du Teile für deine Rakete. Mit einem <b>Ticket</b> fliegst du eine Mission.'},
  {id:'typer', part:2, when:[`${R}.won.with-bonus`], light:[`${R}.btn-bonus`], click:true, title:'Klicke auf «Jetzt spielen»', text:'Deine Belohnung: Nach jedem bestandenen Test darfst du eine Runde Space Typer spielen.'},
  {id:'typer-check', part:2, when:[`${P}#finger-start`], light:[`${P}#finger-start`], keys:() => '', quiet:true},
  {id:'typer-end', part:2, when:[`${P}.typer-result`], light:[`${P}.typer-result .btn`,`${P}.typer-result`], click:true, title:'Klicke auf «Weiter»', text:'Das war eine kurze Runde. Später kommen mehr Schiffe, und du kannst deinen Rekord schlagen.'},
  {id:'typer-play', part:2, free:true, when:[`${P}#typer-hud`], light:[], keys:nextShot, title:() => nextShot() ? pressTitle(nextShot()) : 'Gleich kommt ein Schiff', text:'Tippe, was auf dem Schiff steht. Jede richtige Taste ist ein Schuss.'},
  {id:'to-shop', part:3, when:[PLAYED], light:[nav('shop')], click:true, title:'Klicke oben auf «Shop»', text:'Mit deinen Credits machen wir jetzt eine Rakete fertig.'},
  {id:'buy', part:3, when:[`${S}.shop-item.wanted`], light:[`${S}.shop-item.wanted .btn`,`${S}.shop-item.wanted`], click:true, title:'Klicke auf «Kaufen»', text:'Dieses Teil fehlt noch. Tank und Triebwerk hast du in der Demo schon.'},
  {id:'to-mission', part:4, when:['#screen-shop.active'], light:[nav('mission')], click:true, title:'Klicke oben auf «Missionen»', text:'Die Raumkapsel ist schon eingebaut, deine Rakete ist fertig. Umbauen kannst du sie später in der Werkstatt.'},
  {id:'mission', part:4, when:[`${M}.mission-main`], light:[`${M}.mission-main .mission-name`,`${M}.mission-main .mission-list`], done:true, title:'Hier starten später deine Flüge', text:'Ein Flug kostet ein Ticket. Schaffst du ihn, bekommst du Credits, und die nächste Mission geht auf.'},
];
const PARTS = 4;
const LAST = {id:'end', light:['#screen-map .lesson-planet.next'], title:'Jetzt bist du dran!', text:'Die Demo ist fertig. Ihre Credits und Teile sind wieder weg, ab jetzt zählt es. Mit der hellen Zeile geht es los. Nachlesen kannst du alles unter «Hilfe».'};

const CURSOR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2v17l4.3-4 2.8 6.6 3.1-1.3-2.8-6.5H18z" fill="#0f1424" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
let seen = null, step = null, frame = 0, box = null, drawn = '', written = '', note = '', noteTimer = 0, finished = false;

export function startTour(){
  close();
  startDemo();
  seen = new Set();
  box = document.createElement('div');
  box.id = 'tour';
  show('map');
  document.body.append(box);
  tick();
}
// Räumt auf und holt den echten Spielstand zurück. Danach muss der Bildschirm neu gezeichnet werden.
function close(){ cancelAnimationFrame(frame); clearTimeout(noteTimer); box?.remove(); seen = step = box = null; drawn = note = ''; finished = false; endDemo(); }
// Aus der Demo heraus geht es immer zu den Lektionen
function stopTour(){ const demo = game.demo; close(); if(demo) show('map'); }
function finish(){
  endDemo();
  game.toured = game.player.id;
  finished = true;
  show('map');
}

function sync(){
  const now = finished ? LAST : $('#cheer') ? null : STEPS.find(s => !seen.has(s.id) && s.when.every($)) || null;
  if(now!==step){ step = now; note = ''; render(); }
}
function tick(){
  if(finished ? currentScreen()!=='map' : !game.demo || !['map','lesson','result','play','shop','mission'].includes(currentScreen())){ close(); return refresh(); }
  sync();
  if(step){ write(); place(); }
  frame = requestAnimationFrame(tick);
}

const reads = s => !s.click && !s.keys;
function render(){
  drawn = ''; written = null;
  box.innerHTML = !step ? '' : `${step.free?'':'<div class="tour-shade"></div>'}${step.click?`<div class="tour-ring"></div><div class="tour-pointer">${CURSOR}</div>`:''}
    ${finished?'':`<div class="tour-bar"><span>Demo, Teil ${step.part} von ${PARTS}</span><button data-action="tour-stop">Demo beenden</button></div>`}
    <div class="tour-card ${step.free?'tour-free':''}" role="status"><div class="tour-do"></div>
      ${reads(step)?`<div class="btn-line"><button class="btn btn-primary" data-action="tour-next">${finished?'Fertig':'Weiter'} (Enter)</button></div>`:''}</div>`;
  const el = step && $(step.light[0]), r = el?.getBoundingClientRect();
  if(r && (r.top<80 || r.bottom>innerHeight-20) && !el.closest('#navbar')) el.scrollIntoView({block:'center'});
}
// Titel und Taste ändern sich beim Tippen laufend
function write(){
  const key = step.keys?.() || '', title = typeof step.title==='function' ? step.title() : step.title;
  const icon = step.click ? `<span class="tour-icon">${CURSOR}</span>` : key ? `<kbd class="tour-icon">${key===' '?'Leertaste':esc(key.toUpperCase())}</kbd>` : '';
  const html = step.quiet ? (note?`<h2>${note}</h2>`:'') : `${icon}<div><h2>${title}</h2><p>${step.text}</p>${note?`<p class="tour-note">${note}</p>`:''}</div>`;
  if(html===written) return;
  written = html; drawn = '';
  box.querySelector('.tour-do').innerHTML = html;
  box.querySelector('.tour-card').hidden = !html;
}
// Antwort, wenn das Kind etwas anderes macht als gefragt
function say(text){
  note = text;
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => { note = ''; }, 6000);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches) box.querySelector('.tour-card').animate([{transform:'none'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:220});
}

// Löcher in die dunkle Fläche schneiden: clip-path lässt dort auch die Klicks durch
function place(){
  const pad = 8, W = innerWidth, H = innerHeight, lit = step.light.map($).map(el => {
    const r = el?.getBoundingClientRect();
    if(!r?.width) return null;
    const x = Math.max(4,r.left-pad), y = Math.max(4,r.top-pad);
    return {x, y, w:Math.min(W-4,r.right+pad)-x, h:Math.min(H-4,r.bottom+pad)-y};
  }).filter(Boolean);
  const key = JSON.stringify([lit,W,H]);
  if(key===drawn) return;
  drawn = key;
  box.dataset.lit = JSON.stringify(lit);   // für die Tests
  // Liegt ein Feld in einem anderen, zählt nur das äussere, sonst würde das innere wieder dunkel
  const inside = (a,b) => a!==b && a.x>=b.x && a.y>=b.y && a.x+a.w<=b.x+b.w && a.y+a.h<=b.y+b.h;
  const shade = box.querySelector('.tour-shade');
  if(shade) shade.style.clipPath = `path(evenodd,"M0 0H${W}V${H}H0Z${lit.filter(a => !lit.some(b => inside(a,b))).map(h => `M${h.x} ${h.y}h${h.w}v${h.h}h${-h.w}Z`).join('')}")`;
  const a = lit[0], ring = box.querySelector('.tour-ring');
  if(ring){
    const pointer = box.querySelector('.tour-pointer');
    ring.hidden = pointer.hidden = !a;
    if(a){
      Object.assign(ring.style, {left:`${a.x}px`, top:`${a.y}px`, width:`${a.w}px`, height:`${a.h}px`});
      Object.assign(pointer.style, {left:`${Math.min(W-44,a.x+a.w-14)}px`, top:`${a.y+a.h/2-4}px`});
    }
  }
  // Die Karte kommt neben das erste helle Feld, dorthin, wo sie am wenigsten verdeckt
  const card = box.querySelector('.tour-card'), w = card.offsetWidth, h = card.offsetHeight, gap = H<640 ? 8 : 16;
  const bar = box.querySelector('.tour-bar')?.getBoundingClientRect(), taken = bar ? [...lit,{x:bar.left,y:bar.top,w:bar.width,h:bar.height}] : lit;
  const spots = (a ? [[a.x,a.y+a.h+gap],[a.x,a.y-h-gap],[a.x+a.w+gap+24,a.y],[a.x-w-gap,a.y],[W-w-gap,a.y],[W-w-gap,H-h-gap],[gap,H-h-gap],[W-w-gap,gap],[gap,gap]] : [[gap,H-h-gap]])
    .map(([x,y]) => [Math.min(Math.max(x,gap),W-w-gap), Math.min(Math.max(y,gap),H-h-gap)]);
  const covers = ([x,y]) => taken.reduce((sum,r) => sum+Math.max(0,Math.min(x+w,r.x+r.w)-Math.max(x,r.x))*Math.max(0,Math.min(y+h,r.y+r.h)-Math.max(y,r.y)),0);
  const [x, y] = spots.reduce((best,s) => covers(s)<covers(best) ? s : best);
  Object.assign(card.style, {left:`${x}px`, top:`${y}px`});
}

const next = () => { if(finished) stopTour(); else if(step?.done) finish(); else if(step && reads(step)) seen.add(step.id); };
onAction('tour', startTour);
onAction('tour-next', next);
onAction('tour-stop', stopTour);

addEventListener('click', e => {
  if(!box || e.target.closest('.tour-card,.tour-bar')) return;
  sync();   // der Bildschirm kann seit dem letzten Bild gewechselt haben
  const block = text => { e.preventDefault(); e.stopPropagation(); if(step) say(text); };
  const menu = e.target.closest('#navbar');
  if(!step) return menu ? block() : undefined;
  if(finished) return e.target.closest('#tour') ? block('Klicke auf «Fertig» oder auf die helle Zeile.') : stopTour();
  if(step.free) return menu ? block('Das Menü ist in der Demo gesperrt. Unten rechts kannst du sie beenden.') : undefined;
  if(step.click) return e.target.closest(step.light[0]) ? undefined : block('Klicke in den orangen Rahmen.');
  block(step.keys ? 'Nimm die echte Tastatur, die vor dir liegt.' : 'Klicke auf «Weiter», wenn du fertig gelesen hast.');
}, true);
addEventListener('keydown', e => {
  if(box) sync();
  if(!step || e.key==='Tab' || e.ctrlKey || e.metaKey || e.altKey) return;
  if(e.target.closest?.('#tour button') && (e.key==='Enter' || e.key===' ')) return e.stopPropagation();
  if(step.keys || step.click && e.key!=='Enter' && e.key.length>1) return;
  e.preventDefault(); e.stopPropagation();
  if(e.repeat) return;
  if(reads(step)){ if(e.key==='Enter') next(); }
  else if(e.key==='Enter') $(step.light[0])?.click();
  else say('Hier brauchst du die Maus: Klicke in den orangen Rahmen.');
}, true);

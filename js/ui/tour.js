// Einführung: führt durch die echte Lektion 1. Alles ist abgedunkelt, nur das, was jetzt dran ist, bleibt hell und anklickbar.
// Der Schritt ergibt sich immer aus dem, was gerade auf dem Bildschirm steht. So stimmt er auch nach Esc, Fehlern oder Zurück.
import { $, currentScreen, onAction, show } from './dom.js';

// when: muss alles da sein. light: bleibt hell. info: nur lesen, weiter mit Enter. last: der Klick ins Helle gehört schon wieder dem Kind.
const L = '#screen-lesson.active ', R = '#screen-result.active ', PRACTICE = `${L}.lesson-deck:not(.deck-off)`, TEST = `${L}.deck-off`;
const STEPS = [
  {id:'pick', when:['#screen-map.active'], light:['#screen-map .lesson-planet[data-id="1"]'], title:'Hier sind deine Lektionen', text:'Klicke auf Lektion 1.'},
  {id:'read', when:[`${L}.intro`], light:[`${L}.intro-text`,`${L}.intro-keys`], info:true, title:'Zuerst kommt die Erklärung', text:'Hier steht, welche Tasten neu sind und welcher Finger sie drückt. Lies es in Ruhe durch.'},
  {id:'parts', when:[`${L}.intro`], light:[`${L}.phase-indicator`], info:true, title:'Jede Lektion hat drei Teile', text:'Erklärung, Übung und Test. Hier siehst du, wo du gerade bist.'},
  {id:'start', when:[`${L}.intro`], light:[`${L}.intro [data-mode=practice]`], title:'Jetzt wird geübt', text:'Klicke auf «Üben» oder drücke Enter.'},
  {id:'check', when:[PRACTICE,`${L}.finger-check`], light:[`${L}.finger-check`,PRACTICE], title:'Finger auf F und J', text:'Lege die Zeigefinger auf F und J und drücke beide Tasten einmal. So beginnt jede Runde.'},
  {id:'type', when:[PRACTICE,`${L}.typing-lines.first .char-cursor:nth-child(-n+4)`], light:[`${L}.typing-lines`,PRACTICE], title:'Jetzt tippen!', text:'Das dunkle Zeichen ist dran. Unten siehst du die Taste und den Finger dazu. Tippe so weiter bis zum Ende. Vertippt? Mit ⌫ löschst du.'},
  {id:'test', when:[`${L}.done-box .btn-green[data-mode=test]`], light:[`${L}.done-box`], title:'Die Übung ist geschafft', text:'Jetzt kommt der Test. Klicke auf «Test starten» oder drücke Enter.'},
  {id:'more', when:[`${L}.done-box .btn-green[data-mode=practice]`], light:[`${L}.done-box`], title:'Noch eine Runde', text:'Das ist am Anfang ganz normal. Übe gleich nochmals, langsam und genau.'},
  {id:'test-check', when:[TEST,`${L}.finger-check`], light:[`${L}.finger-check`], title:'Der Test geht ohne Hilfe', text:'Tastatur und Hände sind jetzt weg. Drücke wieder F und J und tippe dann den ganzen Text. Genau ist wichtiger als schnell.'},
  {id:'again', when:[`${R}.result-window.lost`], light:[`${R}[data-action=again]`], title:'Fast! Versuch es nochmals', text:'Du darfst jeden Test so oft machen, wie du willst. Klicke auf «Nochmal».'},
  {id:'stars', when:[`${R}.won`], light:[`${R}.result-stars`,`${R}.result-counters`], info:true, title:'Das ist dein Ergebnis', text:'Je genauer du tippst, desto mehr Sterne bekommst du. Drei sind das Maximum.'},
  {id:'rewards', when:[`${R}.won`], light:[`${R}.rewards`], info:true, title:'Deine Belohnung', text:'Mit Credits kaufst du Teile für deine Rakete. Mit einem Ticket fliegst du eine Mission.'},
  {id:'areas', when:[`${R}.won`], light:['.nav-btns'], info:true, title:'Hier geht es überallhin', text:'Im Shop kaufst du Teile, in der Werkstatt baust du sie ein, und bei den Missionen fliegst du los. Unter «Hilfe» kannst du alles nachlesen.'},
  {id:'end', when:[`${R}.won`], light:[`${R}.result-actions`], info:true, last:true, title:'Jetzt weisst du, wie es geht', text:'Spiel zur Belohnung eine Runde Space Typer oder mach gleich mit Lektion 2 weiter.'},
];

let seen = null, step = null, frame = 0, box = null, drawn = '';

export function startTour(){
  stopTour();
  seen = new Set();
  box = document.createElement('div');
  box.id = 'tour';
  show('map');
  document.body.append(box);
  tick();
}
export function stopTour(){ cancelAnimationFrame(frame); box?.remove(); seen = step = box = null; drawn = ''; }

function tick(){
  if(!['map','lesson','result'].includes(currentScreen())) return stopTour();
  const now = $('#cheer') ? null : STEPS.find(s => !seen.has(s.id) && s.when.every($)) || null;
  if(now!==step){ step = now; render(); }
  if(step) place();
  frame = requestAnimationFrame(tick);
}

function render(){
  drawn = '';
  box.innerHTML = !step ? '' : `<div class="tour-shade"></div>${step.light.map(() => '<div class="tour-ring"></div>').join('')}
    <div class="tour-card" role="status"><h2>${step.title}</h2><p>${step.text}</p>
      <div class="btn-line">${step.info?`<button class="btn btn-primary" data-action="tour-next">${step.last?'Fertig':'Weiter'} (Enter)</button>`:''}
      ${step.last?'':'<button class="btn btn-quiet" data-action="tour-stop">Einführung beenden</button>'}</div></div>`;
  const el = step && $(step.light[0]), r = el?.getBoundingClientRect();
  if(r && (r.top<80 || r.bottom>innerHeight-20) && !el.closest('#navbar')) el.scrollIntoView({block:'center'});
}

// Löcher in die dunkle Fläche schneiden: clip-path lässt dort auch die Klicks durch
function place(){
  const pad = 8, W = innerWidth, H = innerHeight, holes = step.light.map($).map(el => {
    const r = el?.getBoundingClientRect();
    if(!r?.width) return null;
    const x = Math.max(4,r.left-pad), y = Math.max(4,r.top-pad);
    return {x, y, w:Math.min(W-4,r.right+pad)-x, h:Math.min(H-4,r.bottom+pad)-y};
  });
  const key = JSON.stringify([holes,W,H]);
  if(key===drawn) return;
  drawn = key;
  const lit = holes.filter(Boolean);
  box.querySelector('.tour-shade').style.clipPath = `path(evenodd,"M0 0H${W}V${H}H0Z${lit.map(h => `M${h.x} ${h.y}h${h.w}v${h.h}h${-h.w}Z`).join('')}")`;
  box.querySelectorAll('.tour-ring').forEach((ring,i) => {
    const h = holes[i];
    ring.hidden = !h;
    if(h) Object.assign(ring.style, {left:`${h.x}px`, top:`${h.y}px`, width:`${h.w}px`, height:`${h.h}px`});
  });
  // Die Karte kommt neben das erste helle Feld, dorthin, wo sie am wenigsten verdeckt
  const card = box.querySelector('.tour-card'), w = card.offsetWidth, h = card.offsetHeight, a = lit[0], gap = H<640 ? 8 : 16;
  if(!a) return;
  const spots = [[a.x,a.y+a.h+gap],[a.x,a.y-h-gap],[a.x+a.w+gap,a.y],[a.x-w-gap,a.y],[W-w-gap,a.y],[W-w-gap,H-h-gap],[gap,H-h-gap],[W-w-gap,gap]]
    .map(([x,y]) => [Math.min(Math.max(x,gap),W-w-gap), Math.min(Math.max(y,gap),H-h-gap)]);
  const covers = ([x,y]) => lit.reduce((sum,r) => sum+Math.max(0,Math.min(x+w,r.x+r.w)-Math.max(x,r.x))*Math.max(0,Math.min(y+h,r.y+r.h)-Math.max(y,r.y)),0);
  const [x, y] = spots.reduce((best,s) => covers(s)<covers(best) ? s : best);
  Object.assign(card.style, {left:`${x}px`, top:`${y}px`});
}

const next = () => { if(step?.last) stopTour(); else if(step?.info) seen.add(step.id); };
onAction('tour', startTour);
onAction('tour-next', next);
onAction('tour-stop', stopTour);

addEventListener('click', e => {
  if(!step || e.target.closest('.tour-card')) return;
  if(step.last && !e.target.closest('#tour')) return stopTour();
  if(!step.info && !e.target.closest('#tour')) return;
  // Klick daneben: nichts auslösen, aber auf die Karte aufmerksam machen
  e.preventDefault(); e.stopPropagation();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches) box.querySelector('.tour-card').animate([{transform:'none'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:220});
}, true);
addEventListener('keydown', e => {
  if(!step || e.key==='Tab' || e.ctrlKey || e.metaKey || e.altKey) return;
  if(e.target.closest?.('.tour-card button') && (e.key==='Enter' || e.key===' ')) return e.stopPropagation();
  if(!step.info) return;
  e.preventDefault(); e.stopPropagation();
  if(e.key==='Enter' && !e.repeat) next();
}, true);

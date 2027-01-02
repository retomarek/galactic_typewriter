// Kleine Helfer für die Oberfläche: Bildschirme, Klick-Aktionen, Meldungen
import { game } from '../core/game.js';
import { avatar } from './art.js';
import { endCheer } from './cheer.js';

export const $ = sel => document.querySelector(sel);
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// Jeder Knopf nennt seine Aktion: <button data-action="buy" data-id="...">
const actions = {};
export const onAction = (name, fn) => { actions[name] = fn; };
document.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if(el && !el.disabled) actions[el.dataset.action]?.(el.dataset, el);
});

// screens[name] = {render, leave}
const screens = {};
let current = null;
export const addScreen = (name, screen) => { screens[name] = screen; };
export const currentScreen = () => current;

// Zurück-Knopf des Browsers: Jeder Bereich bekommt einen Eintrag im Verlauf. Lektion, Ergebnis und Flug lassen sich
// nicht fortsetzen: Sie teilen sich einen Eintrag, der zu ihrem Bereich führt, und der nächste Bereich ersetzt ihn.
const PASSING = {lesson:'map', result:'map', play:'mission'};
let place = history.state?.place || 0, restoring = false;
history.scrollRestoration = 'manual';
function remember(name){
  if(restoring || name===current && !PASSING[name]) return;
  const push = current && !PASSING[current];
  if(push) place++;
  history[push?'pushState':'replaceState']({screen:PASSING[name]||name, place, player:game.player?.id}, '');
}
addEventListener('popstate', e => {
  if(!e.state?.screen) return;
  const back = e.state.place<place, name = game.player || game.test ? e.state.screen : 'home';
  place = e.state.place;
  if(name===current) return back ? history.back() : history.forward();   // gleicher Bildschirm: einen Schritt weiter
  restoring = true;
  try { show(name); } finally { restoring = false; }
});

// Nach dem Neuladen geht es dort weiter, wo man war. Aus Lektion oder Flug führt es in ihren Bereich.
// Nur beim selben Spieler: In einem anderen Tab kann inzwischen jemand anders spielen.
export function screenAfterReload(){
  const s = history.state, reloaded = performance.getEntriesByType('navigation')[0]?.type==='reload';
  return reloaded && s && screens[s.screen] && game.player && s.player===game.player.id ? s.screen : null;
}

export function show(name, arg){
  remember(name);
  endCheer();
  if(current) screens[current].leave?.();
  document.activeElement?.blur();   // sonst schluckt der alte Knopf das nächste Enter
  current = name;
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id===`screen-${name}`));
  const nav = $('#navbar');
  nav.hidden = name==='home' || name==='play';
  const area = {lesson:'map', result:'map', speed:'map'}[name] || name;
  nav.querySelectorAll('.nav-btns [data-to]').forEach(b => b.toggleAttribute('aria-current', b.dataset.to===area));
  if(name==='play') $('#toast').classList.remove('show');
  screens[name].render(arg);
  updateWallet();
  window.scrollTo(0,0);
  enter($(`#screen-${name}`));
}
export const refresh = () => { endEnter(); screens[current].render(); updateWallet(); };

// Auftritt: nur eine CSS-Klasse auf dem schon fertigen Bildschirm (css/motion.css).
// View Transitions gehen hier nicht: sie würden erst nach show() rendern.
let enterTimer;
function endEnter(){ clearTimeout(enterTimer); document.querySelectorAll('.enter').forEach(s => s.classList.remove('enter')); }
function enter(screen){
  endEnter();
  screen.classList.add('enter');
  enterTimer = setTimeout(endEnter, 1800);
}

// Parallaxe: Bilder mit der Klasse «parallax» folgen der Maus ein wenig. Auf den Tippseiten gibt es keine.
let mouse = null;
document.addEventListener('pointermove', e => {
  if(mouse===null) requestAnimationFrame(() => {
    const [x, y] = mouse; mouse = null;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('.screen.active .parallax').forEach(el => { el.style.setProperty('--mx',x); el.style.setProperty('--my',y); });
  });
  mouse = [(e.clientX/innerWidth*2-1).toFixed(3), (e.clientY/innerHeight*2-1).toFixed(3)];
});

export function updateWallet(){
  $('#nav-player').hidden = game.test;
  if(game.player) $('#nav-player').innerHTML = `${avatar(game.player.avatar)}<span>${esc(game.player.name)}</span>`;
  setCount($('#nav-credits'), game.state.credits.toLocaleString('de-CH'));
  setCount($('#nav-tickets'), game.state.tickets);
  $('#nav-tickets-word').textContent = game.state.tickets===1 ? 'Ticket' : 'Tickets';
}
// Ändert sich die Zahl, springt sie kurz
function setCount(el, value){
  const old = el.textContent;
  el.textContent = value;
  if(old===el.textContent || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  el.animate([{transform:'translateY(-60%)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'ease-out'});
}

let toastTimer;
export function toast(msg){
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

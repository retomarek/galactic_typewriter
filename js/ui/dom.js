// Kleine Helfer für die Oberfläche: Bildschirme, Klick-Aktionen, Meldungen
import { game } from '../core/game.js';
import { avatar } from './art.js';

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

export function show(name, arg){
  if(current) screens[current].leave?.();
  document.activeElement?.blur();   // sonst schluckt der alte Knopf das nächste Enter
  document.querySelectorAll('.confetti-piece').forEach(c => c.remove());
  current = name;
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id===`screen-${name}`));
  const nav = $('#navbar');
  nav.hidden = name==='home' || name==='play';
  const area = {lesson:'map', result:'map'}[name] || name;
  nav.querySelectorAll('.nav-btns [data-to]').forEach(b => b.toggleAttribute('aria-current', b.dataset.to===area));
  if(name==='play') $('#toast').classList.remove('show');
  screens[name].render(arg);
  updateWallet();
  window.scrollTo(0,0);
}
export const refresh = () => { screens[current].render(); updateWallet(); };

export function updateWallet(){
  $('#nav-player').hidden = game.test;
  if(game.player) $('#nav-player').innerHTML = `${avatar(game.player.avatar)}<span>${esc(game.player.name)}</span>`;
  $('#nav-credits').textContent = game.state.credits.toLocaleString('de-CH');
  $('#nav-tickets').textContent = game.state.tickets;
}

let toastTimer;
export function toast(msg){
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

export function confetti(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#ff4b12','#ffc21a','#2f5bea','#1f9a68','#17191c','#d8577f'];
  for(let i=0; i<40; i++){
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.cssText = `left:${Math.random()*100}vw;top:-20px;background:${colors[i%6]};animation-delay:${Math.random()}s;animation-duration:${1.5+Math.random()}s`;
    document.body.append(el);
    setTimeout(() => el.remove(), 3600);
  }
}

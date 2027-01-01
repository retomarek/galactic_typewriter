// Kleine Helfer für die Oberfläche: Bildschirme, Klick-Aktionen, Meldungen
import { game } from '../core/game.js';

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
  if(game.player) $('#nav-player').innerHTML = `${esc(game.player.avatar)} <span>${esc(game.player.name)}</span>`;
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
  const colors = ['#27d3ff','#ff9a2e','#2ee88a','#ffd94a','#ff6178','#b39ddb'];
  for(let i=0; i<40; i++){
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.cssText = `left:${Math.random()*100}vw;top:-20px;background:${colors[i%6]};animation-delay:${Math.random()}s;animation-duration:${1.5+Math.random()}s`;
    document.body.append(el);
    setTimeout(() => el.remove(), 3600);
  }
}

export function starfield(){
  const canvas = $('#starfield'), c = canvas.getContext('2d');
  let stars = [];
  const resize = () => {
    canvas.width = innerWidth; canvas.height = innerHeight;
    stars = Array.from({length:180}, () => ({x:Math.random()*innerWidth, y:Math.random()*innerHeight, r:Math.random()*1.5+.3, op:Math.random(), spd:Math.random()*.008+.002}));
  };
  const draw = () => {
    requestAnimationFrame(draw);
    if(current==='play') return;
    c.clearRect(0,0,canvas.width,canvas.height);
    c.fillStyle = '#fff';
    for(const s of stars){
      s.op = (s.op+s.spd)%1;
      c.globalAlpha = Math.sin(s.op*Math.PI);
      c.beginPath(); c.arc(s.x,s.y,s.r,0,Math.PI*2); c.fill();
    }
  };
  resize(); addEventListener('resize',resize); draw();
}

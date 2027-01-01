// Flugspiel im Browser: Leinwand, Tasten, Anzeigen und Ergebnis. Physik in sim.js, Tipps in advice.js.
import { game, save } from '../../core/game.js';
import { finishFlight, freeTries, startFlight, nextLesson, nextMission, isMissionUnlocked } from '../../core/economy.js';
import { fitCanvas } from '../../ui/canvas.js';
import { poster } from '../../ui/art.js';
import { $, onAction, show, confetti } from '../../ui/dom.js';
import { clock } from '../../screens/mission.js';
import { createSim, LAND_MAX_SPEED } from './sim.js';
import { advise, speedLimit } from './advice.js';
import { renderDock } from './render-dock.js';
import { renderLand } from './render-land.js';

const KEYS = {ArrowUp:'up', w:'up', ArrowDown:'down', s:'down', ArrowLeft:'left', a:'left', ArrowRight:'right', d:'right'};
const LABELS = [['left','←','links'],['up','↑','hoch'],['down','↓','runter'],['right','→','rechts']];
// Pfeile im Text als Tasten zeigen
const keys = html => html.replace(/(<b>)?([←→↑↓])(<\/b>)?/g,'<kbd>$2</kbd>');
let active = null;

function burst(c, x, y){
  for(const [r,color] of [[40,'#ff4b12'],[22,'#ffc21a']]){
    c.fillStyle = color; c.beginPath();
    for(let i=0; i<18; i++){ const a = i*Math.PI/9, d = i%2 ? r*.55 : r; c.lineTo(x+Math.cos(a)*d, y+Math.sin(a)*d); }
    c.fill();
  }
}

export class FlightGame {
  constructor(mission, briefing){
    active = this;
    this.mission = mission;
    this.sim = createSim(mission.flight);
    this.canvas = $('#play-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.cam = {x:this.sim.x, y:this.sim.y, zoom:1};
    this.particles = [];
    this.shake = this.time = this.coachTimer = 0;
    this.resize = () => {
      Object.assign(this, fitCanvas(this.canvas));
      this.stars = Array.from({length:120}, () => ({x:Math.random()*this.W, y:Math.random()*this.H, r:Math.random()*1.4+.3, b:Math.random()*6}));
    };
    this.resize();
    this.keydown = e => this.onKey(e,true);
    this.keyup = e => this.onKey(e,false);
    this.blur = () => { this.sim.keys = {}; };
    addEventListener('resize',this.resize); addEventListener('keydown',this.keydown);
    addEventListener('keyup',this.keyup); addEventListener('blur',this.blur);
    this.buildUI();
    this.aimCamera(1);
    this.briefing = false;
    if(briefing) this.showBriefing();
    this.last = performance.now();
    this.frame = requestAnimationFrame(t => this.tick(t));
  }

  stop(){
    cancelAnimationFrame(this.frame);
    removeEventListener('resize',this.resize); removeEventListener('keydown',this.keydown);
    removeEventListener('keyup',this.keyup); removeEventListener('blur',this.blur);
    if(active===this) active = null;
  }

  onKey(e, down){
    if(down && e.key==='Escape') return show('mission');
    if(down && e.key==='Enter' && this.briefing){ e.preventDefault(); if(!e.repeat) this.endBriefing(); return; }
    const k = KEYS[e.key.length===1 ? e.key.toLowerCase() : e.key];
    if(!k || this.sim.over) return;
    e.preventDefault();
    if(!this.briefing) this.sim.keys[k] = down;
  }

  // ── Oberfläche ──────────────────────────────
  buildUI(){
    $('#play-ui').innerHTML = `
      <div id="fly-coach" role="status"></div>
      <div id="fly-deck"><button id="fly-exit" class="btn btn-secondary btn-sm" data-action="go" data-to="mission">Abbrechen</button>
      <div id="fly-controls">${LABELS.map(([k,l,n]) => `<button class="fly-btn" data-k="${k}" aria-label="${n}">${l}</button>`).join('')}</div>
      <div id="fly-hud">
        <div><small>Tempo</small><b id="hud-speed"></b></div>
        <div><small id="hud-dist-label"></small><b id="hud-dist"></b></div>
        <div class="hud-tank"><small>Tank</small><b id="hud-fuel"></b></div>
        <div><small>Zeit</small><b id="hud-time"></b></div>
      </div></div>`;
    document.querySelectorAll('.fly-btn').forEach(b => {
      const set = on => { if(!this.briefing) this.sim.keys[b.dataset.k] = on; b.classList.toggle('down',on); };
      b.onpointerdown = e => { e.preventDefault(); set(true); };
      b.onpointerup = b.onpointerleave = b.onpointercancel = () => set(false);
    });
  }

  showBriefing(){
    this.briefing = true;
    const f = this.mission.flight, n = f.stops?.length;
    const steps = f.type==='dock' ? [
      'Dein Ziel ist rechts. Mit <b>→</b> fliegst du hin, mit <b>←</b> bremst du.',
      `Mit <b>↑</b> und <b>↓</b> bleibst du zwischen den gestrichelten Linien.${f.drift?' <b>Achtung:</b> Du wirst immer wieder zur Seite gedrückt!':''}`,
      'Im All bremst nichts von allein. <b>Tippe kurz</b> und gleite dann.',
      `${n===1?'An <b>einem Stopp</b>':`An <b>${n} Stopps</b>`} wartest du 5 Sekunden. Der Computer hilft dir beim Bremsen.`,
      'Ganz am Schluss dockt der Autopilot für dich an.',
    ] : [
      'Löse dich mit <b>↓</b> vom Mutterschiff.',
      f.down ? 'Der Asteroid zieht nur schwach. Schiebe mit <b>↓</b> nach und bremse mit <b>↑</b>.' : `Du wirst nach unten gezogen${f.gravity>.007?', stärker als beim Mond':''}. Mit <b>↑</b> bremst du.`,
      `Mit <b>←</b> und <b>→</b> steuerst du zum <b>grünen Landefeld</b>.${f.wind?' <b>Achtung, Wind!</b>':''}`,
      `Setze langsamer als <b>${LAND_MAX_SPEED}</b> auf. Je sanfter, desto mehr Credits!`,
      'Ab 40 % Treibstoff im Tank gibt es einen Bonus.',
    ];
    const el = document.createElement('div');
    el.id = 'fly-brief';
    el.innerHTML = `<div class="card">${poster(this.mission.id)}<h2>${this.mission.name}</h2><ol>${steps.map(s => `<li>${keys(s)}</li>`).join('')}</ol>
      <p class="brief-tip">Die gelb leuchtende Taste zeigt dir, was du drücken sollst.</p>
      <div class="btn-line"><button class="btn btn-green" data-action="end-briefing">Los geht's! (Enter)</button></div></div>`;
    $('#play-ui').append(el);
  }
  endBriefing(){ this.briefing = false; this.sim.keys = {}; $('#fly-brief')?.remove(); }

  updateCoach(){
    const s = this.sim, a = advise(s,this.mission), el = $('#fly-coach');
    el.className = a.level;
    el.innerHTML = `<div class="fc-step">${a.step}</div><div class="fc-goal">${a.goal}</div><div class="fc-tip">${keys(a.tip)}</div>${a.hold==null?'':`<div class="fc-bar"><i style="width:${a.hold*100}%"></i></div>`}`;
    document.querySelectorAll('.fly-btn').forEach(b => {
      b.classList.toggle('hint', b.dataset.k===a.key);
      b.disabled = s.type==='land' && s.released && b.dataset.k==='down' && !s.cfg.down;
    });
    $('#hud-speed').textContent = s.speed.toFixed(2);
    $('#hud-speed').className = s.speed>speedLimit(s) || a.level==='danger' && a.key==='up' ? 'bad' : s.type==='land' && a.key==='up' ? 'warn' : 'good';
    $('#hud-dist-label').textContent = s.type==='dock' ? 'Abstand' : 'Höhe';
    $('#hud-dist').textContent = `${Math.round(s.type==='dock' ? Math.max(0,s.dist-15) : s.alt)} m`;
    $('#hud-fuel').textContent = `${s.fuelPct} %`;
    $('#hud-fuel').parentNode.style.setProperty('--fuel', s.fuelPct/100);
    $('#hud-fuel').className = s.fuelPct<20 ? 'bad' : '';
    $('#hud-time').textContent = clock(s.elapsed);
  }

  // ── Ablauf ──────────────────────────────────
  tick(now){
    this.frame = requestAnimationFrame(t => this.tick(t));
    const dt = Math.min((now-this.last)/16.67,3);
    this.last = now; this.time = now;
    const s = this.sim;
    if(!this.briefing && !s.over){
      s.update(dt);
      this.spawnFlames();
      if(s.over){ this.updateCoach(); this.finish(); }
    }
    if((this.coachTimer -= dt)<=0 && !s.over){ this.coachTimer = 9; this.updateCoach(); }   // ca. 6x pro Sekunde, sonst flackert es
    this.aimCamera(1-Math.pow(.95,dt));
    for(const p of this.particles){ p.x += p.vx*dt; p.y += p.vy*dt; p.life -= .03*dt; }
    this.particles = this.particles.filter(p => p.life>0);
    this.draw();
  }

  aimCamera(f){
    const s = this.sim, c = this.cam;
    let x, y, zoom;
    if(s.type==='dock'){
      zoom = Math.max(.3, Math.min(this.W*.62/(s.dist+70), this.H/90, 7));
      x = s.x/2+5; y = s.y/2;
    } else if(!s.released){
      zoom = 2; x = (s.x+s.ship.x)/2; y = (s.y+s.ship.y)/2;
      if(Math.abs(c.x-x)>100) c.x = x;
    } else {
      zoom = Math.max(.25, Math.min(this.H*.55/(s.alt+50), this.W*.8/(Math.abs(s.padDx)*2+60), 2.6));
      x = (s.x+s.pad.x)/2; y = s.y/2;
    }
    c.x += (x-c.x)*f; c.y += (y-c.y)*f; c.zoom += (zoom-c.zoom)*f;
  }
  // Welt → Bildschirm; etwas nach unten gerückt, weil oben die Hilfe steht
  toScreen(x, y){ return {x:this.W/2+(x-this.cam.x)*this.cam.zoom, y:this.H*.54+(y-this.cam.y)*this.cam.zoom}; }

  spawnFlames(){
    const s = this.sim, k = s.keys;
    if(s.fuel<=0 || s.auto) return;
    const dx = (k.right?1:0)-(k.left?1:0), dy = (k.down?1:0)-(k.up?1:0);
    if(!dx && !dy) return;
    const r = 10/this.cam.zoom+4;
    for(let i=0; i<2; i++) this.particles.push({x:s.x-dx*r, y:s.y-dy*r, vx:s.vx-dx*(1+Math.random())/this.cam.zoom+(Math.random()-.5), vy:s.vy-dy*(1+Math.random())/this.cam.zoom+(Math.random()-.5), life:1, color:Math.random()>.5?'#ff4b12':'#ffc21a'});
  }

  draw(){
    const c = this.ctx, s = this.sim;
    c.save();
    if(this.shake>0){ c.translate((Math.random()-.5)*this.shake,(Math.random()-.5)*this.shake); this.shake--; }
    c.fillStyle = this.mission.look.sky || '#17191c';
    c.fillRect(-20,-20,this.W+40,this.H+40);
    c.fillStyle = '#fff';
    for(const st of this.stars){ c.globalAlpha = .35+Math.sin(this.time*.002+st.b)*.25; c.beginPath(); c.arc(st.x,st.y,st.r,0,7); c.fill(); }
    c.globalAlpha = 1;
    (s.type==='dock' ? renderDock : renderLand)(c, this);
    for(const p of this.particles){ const q = this.toScreen(p.x,p.y); c.globalAlpha = p.life; c.fillStyle = p.color; c.beginPath(); c.arc(q.x,q.y,4*p.life,0,7); c.fill(); }
    c.globalAlpha = 1;
    if(s.crashed){ const q = this.toScreen(s.x,s.y); burst(c,q.x,q.y); }
    c.restore();
  }

  finish(){
    const s = this.sim, m = this.mission, st = game.state;
    $('#fly-controls').remove(); $('#fly-coach').remove(); $('#fly-exit').remove();
    let html;
    if(s.success){
      const r = finishFlight(st,m,{time:s.elapsed, speed:s.touchdownSpeed, fuelPct:s.fuelPct});
      save();
      if(r.credits) confetti();
      html = `<h2 class="good">Geschafft: ${m.name}!</h2>
        <p>${clock(s.elapsed)}${r.first?'':r.isRecord?` · <i class="i i-trophy"></i> Neuer Rekord! Vorher ${clock(r.best)}`:` · Dein Rekord: ${clock(r.best)}`}</p>
        ${r.lines.map(l => `<p>${l}</p>`).join('')}
        ${r.credits?`<p class="chip chip-credits">+${r.credits} Credits</p>`:'<p>Werde 3 Sekunden schneller und hol dir Credits!</p>'}`;
    } else {
      if(s.crashed){
        this.shake = 18;
        for(let i=0; i<30; i++) this.particles.push({x:s.x, y:s.y, vx:(Math.random()-.5)*6/this.cam.zoom, vy:(Math.random()-.5)*6/this.cam.zoom, life:1, color:['#d8577f','#ff4b12','#ffc21a'][i%3]});
      }
      html = `<h2 class="bad">${s.crashed?'':''}${s.failReason}</h2><p class="fail-tip">${s.failTip}</p>`;
    }
    const free = freeTries(st,m.id), lesson = nextLesson(st);
    const again = free>0 ? `<button class="btn btn-orange" data-action="fly-again">Gratis nochmal (${free}x)</button>`
      : st.tickets>0 ? `<button class="btn ${s.success?'btn-secondary':'btn-orange'}" data-action="fly-again">${s.success?'Rekord verbessern':'Nochmal'} (1 Ticket)</button>` : '';
    const learn = `<button class="btn btn-green" data-action="lesson" data-id="${lesson.id}">Lektion ${lesson.id} tippen für ein Ticket</button>`;
    const goal = nextMission(st), open = goal && isMissionUnlocked(st,goal.id);
    const next = open ? `<button class="btn btn-green" data-action="go" data-to="mission">Weiter: ${goal.name}</button>` : learn;
    const buttons = s.success ? next+again : again||learn;
    const all = `<button class="btn btn-secondary" data-action="go" data-to="mission">Zu den Missionen</button>`;
    const el = document.createElement('div');
    el.className = 'fly-result';
    el.innerHTML = `${html}<div class="btn-line">${buttons}${s.success && open?'':all}</div>`;
    $('#play-ui').append(el);
  }
}

onAction('end-briefing', () => active?.endBriefing());
onAction('fly-again', () => {
  const m = active.mission;
  if(!startFlight(game.state,m)) return show('mission');
  save();
  show('play',{mission:m, again:true});
});

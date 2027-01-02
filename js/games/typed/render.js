// Zeichnung der Tippspiele, der Heimflug steht in render-home.js. g = TypedGame (W, H, top/floor = freier Bereich zwischen Hinweis und Leiste, sim, fx …)
import { drawRocket } from '../rocket.js';

const NIGHT = '#0d1230', PAPER = '#f5f6f8', MUTED = '#aab1c8', SIGNAL = '#ff6a3d', GOLD = '#f5b921', INK = '#0f1424', GREEN = '#6cdc9c';

export function sky(c, g, color=NIGHT){
  c.fillStyle = color; c.fillRect(-30,-30,g.W+60,g.H+60);
  c.fillStyle = PAPER;
  for(const s of g.stars){ c.globalAlpha = s.b; c.beginPath(); c.arc(s.x*g.W,s.y*g.H,s.r,0,7); c.fill(); }
  c.globalAlpha = 1;
}

// ── Asteroidenfeld ────────────────────────────
const ROCK = [['#b9a58f','#8a6a4f'],['#c9c3b8','#8f8a80'],['#a9b4c4','#6b7382']];
export function rockPos(g, r){
  // Auf einer Ellipse, damit die Brocken am Bildrand starten und überall gleich lang unterwegs sind
  const cx = g.W/2, cy = (g.top+g.floor)/2;
  return {x:cx+Math.cos(r.a)*r.d*(g.W/2-100), y:cy+Math.sin(r.a)*r.d*((g.floor-g.top)/2-80)};
}
export const rockSize = r => Math.max(r.big?70:46, r.word.length*6.4+20);

export function renderAsteroids(c, g){
  const s = g.sim, cx = g.W/2, cy = (g.top+g.floor)/2;
  sky(c,g);
  // Ein Ring je Schild
  c.strokeStyle = GREEN; c.lineWidth = 1.5;
  for(let i=0; i<s.shields; i++){ c.globalAlpha = .75-i*.2; c.beginPath(); c.arc(cx,cy,64+i*9,0,7); c.stroke(); }
  c.globalAlpha = 1;
  const target = s.target && rockPos(g,s.target), want = target ? Math.atan2(target.x-cx,cy-target.y) : g.angle;
  g.angle += Math.atan2(Math.sin(want-g.angle),Math.cos(want-g.angle))*.25;
  drawRocket(c,cx,cy,.95,{angle:g.angle});
  for(const r of s.rocks){
    const {x,y} = rockPos(g,r), R = rockSize(r), [light,dark] = ROCK[r.id%3], on = r===s.target;
    const shape = (k, color) => { c.fillStyle = color; c.beginPath(); for(let i=0;i<9;i++){ const a = r.spin+i*.698, q = R*k*(.9+.16*Math.sin(r.id*7+i*2.4)); c.lineTo(Math.cos(a)*q,Math.sin(a)*q*.86); } c.closePath(); c.fill(); };
    c.save(); c.translate(x,y);
    shape(1,dark); c.translate(-R*.05,-R*.06); shape(.9,light);
    c.fillStyle = dark; c.globalAlpha = .35;
    for(const [a,d,q] of [[r.spin,.62,.13],[r.spin+2.3,.6,.1],[r.spin+4.1,.66,.08]]){ c.beginPath(); c.arc(Math.cos(a)*R*d,Math.sin(a)*R*d*.8,R*q,0,7); c.fill(); }
    c.restore();
    if(on){ c.strokeStyle = PAPER; c.lineWidth = 2; c.beginPath(); c.arc(x,y,R+9,0,7); c.stroke(); }
    c.font = '500 20px "IBM Plex Mono",monospace'; c.textAlign = 'left'; c.textBaseline = 'middle';
    const w = c.measureText(r.word).width, done = r.word.slice(0,r.typed);
    c.fillStyle = PAPER; c.beginPath(); c.roundRect(x-w/2-7,y-15,w+14,30,4); c.fill();
    c.fillStyle = '#8b92a5'; c.fillText(done,x-w/2,y+1);
    const at = x-w/2+c.measureText(done).width;
    c.fillStyle = INK; c.fillText(r.word.slice(r.typed),at,y+1);
    // Das nächste Zeichen steht im Blockcursor wie in der Lektion, am Anfang schon vor dem ersten Schuss
    if(on || !s.started){ const ch = r.word[r.typed], cw = c.measureText(ch).width; c.fillRect(at-1,y-13,cw+2,26); c.fillStyle = PAPER; c.fillText(ch,at,y+1); }
  }
  for(const f of g.fx){
    const p = f.t/f.life;
    c.globalAlpha = 1-p;
    if(f.type==='shot'){ c.strokeStyle = SIGNAL; c.lineWidth = 2; c.beginPath(); c.moveTo(cx+Math.sin(g.angle)*48,cy-Math.cos(g.angle)*48); c.lineTo(f.x,f.y); c.stroke(); }
    else if(f.type==='miss'){ c.strokeStyle = MUTED; c.lineWidth = 1.5; const a = g.angle; c.beginPath(); c.moveTo(cx+Math.sin(a)*(40+p*120),cy-Math.cos(a)*(40+p*120)); c.lineTo(cx+Math.sin(a)*(60+p*120),cy-Math.cos(a)*(60+p*120)); c.stroke(); }
    else for(let i=0;i<10;i++){ const a = i*.628+f.x, d = f.r*(.5+p*1.3); c.fillStyle = f.type==='hit' ? (i%2?SIGNAL:GOLD) : f.color; c.beginPath(); c.arc(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,f.r*.16*(1-p)+1,0,7); c.fill(); }
  }
  c.globalAlpha = 1;
}

// ── Funkspruch ────────────────────────────────
const COLS = 15, ROWS = 5;
export function renderRadio(c, g){
  const s = g.sim, top = g.top+16, bottom = g.floor-16;
  sky(c,g);
  const h = Math.min(bottom-top,(g.W-120)*9/16), w = h*400/220, x = (g.W-w)/2+g.aside*Math.max(0,(g.W-w)/2-60), y = top+(bottom-top-h)/2;
  c.save(); c.beginPath(); c.roundRect(x,y,w,h,14); c.clip();
  c.fillStyle = '#1a2047'; c.fillRect(x,y,w,h);
  // Das ganze Bild zeichnen und verdecken, was noch fehlt: so gibt es keine Nähte zwischen den Kacheln
  const cells = COLS*ROWS, tw = w/COLS, th = h/ROWS, pic = g.picture?.complete && g.picture.naturalWidth ? g.picture : null;
  if(pic) c.drawImage(pic,x,y,w,h);
  for(let i=0; i<cells; i++){
    const col = i%COLS, row = Math.floor(i/COLS), px = x+col*tw, py = y+row*th, at = Math.floor(i*s.text.length/cells);
    const shown = at<s.pos, noisy = s.noisy.has(at);
    if(!shown) c.fillRect(px,py,tw+.6,th+.6);
    if(!shown || noisy){
      c.globalAlpha = shown ? .6 : .55;
      const k = (i*37+g.noiseStep*61)%128;
      c.drawImage(g.noise, k,(k*3)%128,64,48, px,py,tw+.6,th+.6);
      c.globalAlpha = 1;
    }
  }
  c.restore();
  // Signalstärke als Balken rechts neben dem Bild
  const bars = 12, bh = h/bars;
  for(let i=0; i<bars; i++){ c.fillStyle = i<Math.ceil(s.signal/100*bars) ? (s.signal<30?SIGNAL:GREEN) : '#2a3160'; c.fillRect(x+w+18,y+h-(i+1)*bh+2,10,bh-4); }
}

// ── Wettflug ──────────────────────────────────
const MARS = {sky:'#3a1a24', sun:'#f0b48a', hills:['#6d2a25','#9c3c26'], ground:['#c9532f','#a8401f'], storm:['#e08a52','#c76a3a','#8f3f22']};
export function renderRace(c, g){
  if(g.sim.cfg.burn) return renderBurn(c,g);
  const look = g.mission.look || MARS;
  const s = g.sim, ground = g.floor-(g.H<600?50:100), unit = 15, px = g.W*.46, lane = ground-(g.H<600?70:130);
  g.x += (s.pos-g.x)*.12;
  const at = v => px+(v-g.x)*unit;
  sky(c,g,look.sky);
  c.fillStyle = look.sun; c.beginPath(); c.arc(g.W*.8,ground-210,26,0,7); c.fill();
  // Zwei Hügelketten, die hintere langsamer
  for(const [speed,base,amp,color] of [[3,46,30,look.hills[0]],[8,12,20,look.hills[1]]]){
    c.fillStyle = color; c.beginPath(); c.moveTo(0,g.H);
    for(let i=0; i<=g.W+20; i+=20){ const q = (i+g.x*speed)/150; c.lineTo(i,ground-base-amp*(Math.sin(q)+.6*Math.sin(q*2.3+1))); }
    c.lineTo(g.W,g.H); c.fill();
  }
  c.fillStyle = look.ground[0]; c.fillRect(0,ground,g.W,g.H-ground);
  c.fillStyle = look.ground[1];
  for(let i=Math.floor(g.x/6)-10; i<g.x/6+14; i++){ const q = at(i*6+((i*i*7)%5)); c.beginPath(); c.ellipse(q,ground+26+((i*i*13)%70),18+((i*i)%3)*7,5,0,0,7); c.fill(); }
  // Ziel
  const goal = at(s.text.length);
  c.fillStyle = PAPER; c.fillRect(goal-2,ground-190,4,190);
  for(let r=0;r<4;r++) for(let k=0;k<6;k++){ c.fillStyle = (r+k)%2 ? INK : PAPER; c.fillRect(goal+2+k*13,ground-190+r*13,13,13); }
  // Eigener Rekord als Umriss
  if(s.ghost!=null){
    const x = at(s.ghost);
    c.globalAlpha = .4; drawRocket(c,x,lane-64,.55,{angle:Math.PI/2}); c.globalAlpha = 1;
    c.fillStyle = PAPER; c.font = '400 14px "Instrument Sans",sans-serif'; c.textAlign = 'center'; c.fillText('Dein Rekord',x,lane-94);
  }
  drawRocket(c,px+(s.pos-g.x)*unit*.2,lane+Math.sin(g.time/500)*3,.95,{angle:Math.PI/2,flame:s.started && !s.over});
  // Der Sturm: gestaffelte Wolkenwand von links
  const front = at(s.started ? s.storm : -14);
  for(const [back,color,r] of [[0,look.storm[0],58],[46,look.storm[1],66],[100,look.storm[2],74]]){
    c.fillStyle = color; c.beginPath(); c.rect(-40,-40,Math.max(0,front-back-r+40),g.H+80); c.fill();
    for(let y=-20,i=0; y<g.H+60; y+=r*.9,i++){ c.beginPath(); c.arc(front-back-r+Math.sin(g.time/700+i*1.7+back)*9,y,r*(.85+.2*Math.sin(i*2.1+back)),0,7); c.fill(); }
  }
}

// ── Sonnensturm: Die ganze Strecke ist im Bild, der Sturm schiebt sich von links nach rechts über sie ──
const FIRE = ['#8f2a08','#d9480f','#f5a021','#ffe08a'];
export function renderBurn(c, g){
  const s = g.sim, look = g.mission.look, ground = g.floor-(g.H<600?40:80), lane = (g.top+ground)/2+10, unit = (g.W-210)/(s.text.length+14), at = v => 50+(v+14)*unit;
  g.x += (s.pos-g.x)*.15;
  const burnt = s.over && !s.success, x = at(g.x), heat = s.started ? Math.max(0,Math.min(1,1-s.lead/12)) : 0;
  sky(c,g,look.sky);
  c.fillStyle = look.ground[0]; c.fillRect(0,ground,g.W,g.H-ground);
  c.fillStyle = look.ground[1];
  for(let i=0; i<g.W/90+1; i++){ c.beginPath(); c.ellipse(i*90+((i*i*29)%50),ground+18+((i*i*13)%40),16+((i*i)%3)*7,5,0,0,7); c.fill(); }
  // Strecke und Ziel
  c.strokeStyle = 'rgba(245,246,248,.25)'; c.lineWidth = 2; c.setLineDash([2,10]); c.beginPath(); c.moveTo(at(0),lane); c.lineTo(at(s.text.length)+40,lane); c.stroke(); c.setLineDash([]);
  const goal = at(s.text.length)+48;
  c.fillStyle = PAPER; c.fillRect(goal-2,lane-90,4,ground-lane+90);
  for(let r=0;r<4;r++) for(let k=0;k<5;k++){ c.fillStyle = (r+k)%2 ? INK : PAPER; c.fillRect(goal+2+k*12,lane-90+r*12,12,12); }
  if(s.ghost!=null){
    c.globalAlpha = .4; drawRocket(c,at(s.ghost),lane-74,.5,{angle:Math.PI/2}); c.globalAlpha = 1;
    c.fillStyle = PAPER; c.font = '400 14px "Instrument Sans",sans-serif'; c.textAlign = 'center'; c.fillText('Dein Rekord',Math.max(50,at(s.ghost)),lane-102);
  }
  if(!burnt){
    if(heat){ c.globalAlpha = heat*.55; c.fillStyle = FIRE[1]; c.beginPath(); c.arc(x,lane,62,0,7); c.fill(); c.globalAlpha = 1; }
    drawRocket(c,x,lane+Math.sin(g.time/500)*3,.95,{angle:Math.PI/2,flame:s.started && !s.over});
  }
  // Feuerwand in vier Lagen, die hellste zuvorderst. Hat sie die Rakete erwischt, rollt sie noch ein Stück weiter
  const front = at(s.storm)-32+(burnt?Math.min(1,g.after||1)*130:0);
  FIRE.forEach((color,n) => {
    const edge = front+48-n*42, k = FIRE.length-1-n;
    c.fillStyle = FIRE[k]; c.beginPath(); c.moveTo(-40,-40);
    for(let y=-40; y<=g.H+40; y+=10) c.lineTo(edge-48+Math.sin(y/(38+n*9)+g.time/(420+n*90))*13+Math.max(0,Math.sin(y/(17+n*4)-g.time/(260+n*50)))*18,y);
    c.lineTo(-40,g.H+40); c.fill();
  });
  // Verbrannt: dunkle Rakete in Flammen, sie kippt weg
  if(burnt){
    const t = Math.min(1,g.after||1), y = lane+t*26;
    for(let i=0; i<9; i++){ const a = i*.7+g.time/300, h = 34+14*Math.sin(a*2); c.fillStyle = i%2?FIRE[2]:FIRE[3]; c.beginPath(); c.moveTo(x-46+i*11-9,y+16); c.quadraticCurveTo(x-46+i*11,y-h-10,x-46+i*11+Math.sin(a)*6,y-h-22); c.quadraticCurveTo(x-46+i*11+12,y-h/2,x-46+i*11+11,y+16); c.fill(); }
    c.save(); c.filter = 'brightness(.18)'; drawRocket(c,x,y,.95,{angle:Math.PI/2+t*.35}); c.restore();
  }
}

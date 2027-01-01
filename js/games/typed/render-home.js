// Zeichnung des Heimflugs: vom Saturn an Mars und Mond vorbei zur Erde, durch die Lufthülle bis ins Meer.
// Alles hängt an k = Etappe + Anteil darin (0 Saturn, 1 halber Weg, 2 Lufthülle, 3 im Wasser).
import { drawRocket } from '../rocket.js';
import { sky } from './render.js';

const PAPER = '#f5f6f8', INK = '#0d1230', ORANGE = '#ff4b12', YELLOW = '#ffc21a', BLUE = '#2f5bea', GREEN = '#6cc287', GLASS = '#7accd8', STEEL = '#8b92a5';
const clamp = v => Math.max(0,Math.min(1,v)), ease = v => { v = clamp(v); return v*v*(3-2*v); }, mix = (a,b,t) => a+(b-a)*t;

function disc(c, x, y, r, color, inside){
  c.save(); c.translate(x,y); c.fillStyle = color; c.beginPath(); c.arc(0,0,r,0,7); c.fill();
  if(inside){ c.clip(); c.scale(r,r); inside(); }
  c.restore();
}
const blobs = (c, color, list) => { c.fillStyle = color; for(const [x,y,a,b,t=0] of list){ c.beginPath(); c.ellipse(x,y,a,b,t,0,7); c.fill(); } };

function saturn(c, x, y, r){
  const ring = (from,to) => { c.strokeStyle = PAPER; c.lineWidth = r*.16; c.beginPath(); c.ellipse(0,0,r*1.9,r*.4,0,from,to); c.stroke(); };
  c.save(); c.translate(x,y); c.rotate(-.25);
  ring(Math.PI,Math.PI*2);
  disc(c,0,0,r,'#e6c067',() => { c.fillStyle = '#cf9f45'; c.fillRect(-1,-.35,2,.2); c.fillRect(-1,.3,2,.24); });
  ring(0,Math.PI);
  c.restore();
}

// Major Toms Kapsel: Spitze nach oben, im Fenster sein Helm
function capsule(c, x, y, size, angle){
  c.save(); c.translate(x,y); c.rotate(angle); c.scale(size,size);
  c.fillStyle = PAPER; c.beginPath(); c.moveTo(-11,-26); c.lineTo(11,-26); c.lineTo(27,18); c.lineTo(-27,18); c.fill();
  c.fillStyle = ORANGE; c.beginPath(); c.moveTo(-27,18); c.lineTo(27,18); c.lineTo(20,28); c.lineTo(-20,28); c.fill();
  c.fillStyle = INK; c.beginPath(); c.arc(0,-1,11,0,7); c.fill();
  c.fillStyle = GLASS; c.beginPath(); c.arc(0,-1,8,0,7); c.fill();
  c.fillStyle = PAPER; c.beginPath(); c.arc(0,1,5.5,0,7); c.fill();
  c.fillStyle = INK; c.fillRect(-3.5,-1,7,3.5);
  c.restore();
}
function chute(c, x, y, size, open){
  if(open<=0) return;
  const w = 56*size*open, h = 42*size*open, top = y-92*size;
  c.strokeStyle = PAPER; c.lineWidth = 1.5;
  for(const q of [-1,-.35,.35,1]){ c.beginPath(); c.moveTo(x+q*w,top); c.lineTo(x,y-26*size); c.stroke(); }
  for(let i=0;i<4;i++){ c.fillStyle = i%2 ? PAPER : ORANGE; const a = Math.PI*(1+i/4); c.beginPath(); c.moveTo(x,top); c.ellipse(x,top,w,h,0,a,a+Math.PI/4); c.fill(); }
}
// Glut vor dem Hitzeschild, in Flugrichtung
function glow(c, x, y, r, angle, heat, time){
  if(heat<=0) return;
  c.save(); c.translate(x,y); c.rotate(angle);
  for(const [q,color] of [[1,ORANGE],[.72,YELLOW]]){
    c.globalAlpha = heat*.85; c.fillStyle = color; c.beginPath();
    c.arc(0,0,r*q,Math.PI,0); c.quadraticCurveTo(r*q*.9,r*q,r*.35*q,r*(2.1+Math.sin(time/70)*.15)*q); c.lineTo(0,r*1.2*q); c.lineTo(-r*.35*q,r*(2+Math.sin(time/55+1)*.15)*q); c.quadraticCurveTo(-r*q*.9,r*q,-r*q,0); c.fill();
  }
  c.restore(); c.globalAlpha = 1;
}

// Das Boot mit der winkenden Tochter
function boat(c, x, y, time){
  const arm = Math.sin(time/180)*.35;
  c.fillStyle = '#d8577f'; c.beginPath(); c.roundRect(x-9,y-46,18,28,7); c.fill();
  c.strokeStyle = '#d8577f'; c.lineWidth = 6; c.lineCap = 'round';
  for(const side of [-1,1]){ const a = side*(.55+arm); c.beginPath(); c.moveTo(x+side*6,y-40); c.lineTo(x+side*6+Math.sin(a)*26,y-40-Math.cos(a)*26); c.stroke(); }
  c.lineCap = 'butt';
  c.fillStyle = '#4a2f20'; c.beginPath(); c.arc(x,y-58,12,0,7); c.fill();
  c.fillStyle = '#e9b48c'; c.beginPath(); c.arc(x,y-55,9.5,0,7); c.fill();
  c.fillStyle = PAPER; c.beginPath(); c.moveTo(x-48,y-20); c.lineTo(x+54,y-20); c.lineTo(x+38,y+10); c.lineTo(x-36,y+10); c.fill();
  c.fillStyle = ORANGE; c.fillRect(x-45,y-14,95,5);
}

export function renderHome(c, g){
  const s = g.sim, {W,H} = g;
  g.x += (s.pos-g.x)*.08;
  const i = s.ends.findIndex(end => g.x<end-.01), stage = i<0 ? 2 : i, from = stage ? s.ends[stage-1] : 0;
  const k = stage+clamp((g.x-from)/(s.ends[stage]-from)), open = ease((g.x-s.chuteAt+2)/5), air = ease((k-1.85)/.3), t = g.time;
  const mid = (g.top+g.floor)/2, high = g.floor-g.top, size = Math.min(1,high/330), sea = g.floor-Math.min(70,high*.2);
  const cx = W*.5+g.aside*Math.min(W*.2,300);

  sky(c,g);
  if(air<1){
    saturn(c, W*(.2-k*.55), mid-high*.05, 95*size);
    disc(c, W*(1.75-k*.85), mid-high*.22, 46*size, '#c9532f', () => blobs(c,'#a8401f',[[-.3,-.2,.35,.16],[.35,.3,.4,.18],[-.2,.6,.3,.12]]));
    const grow = clamp((k-.5)/1.5)**2;
    disc(c, W*mix(.93,.86,grow), mid+high*mix(0,.55,grow), mix(5,Math.max(W*.3,high*.8),grow), BLUE,
      () => { blobs(c,GREEN,[[-.45,-.3,.38,.24,-.4],[.25,-.5,.34,.18,.3],[.1,.25,.3,.42,.3]]); blobs(c,PAPER,[[-.1,-.72,.4,.06],[-.5,.1,.32,.05],[.45,-.1,.28,.05]]); });
    disc(c, W*(2.1-k*.95), mid-high*.3, 34*size, '#d9dcd6', () => blobs(c,'#b5bab3',[[-.3,-.2,.22,.2],[.3,.25,.28,.26],[.25,-.45,.14,.13]]));
  }
  if(air>0){
    c.globalAlpha = air; c.fillStyle = '#4f7fe0'; c.fillRect(-30,-30,W+60,H+60);
    // Wolken ziehen nach oben weg, also sinkt die Kapsel
    const fall = (k-2)*1500+t/(open?60:25);
    for(let n=0;n<7;n++){
      const span = H+240, y = span-120-((fall*(.5+n%3*.25)+n*197)%span), x = W*((n*.37+.08)%1), r = 26+n%3*9;
      c.globalAlpha = air*.55; blobs(c,PAPER,[[x,y,r*2.4,r*.5],[x-r*.6,y-r*.4,r,r*.7],[x+r*.7,y-r*.3,r*.85,r*.55]]);
    }
    c.globalAlpha = 1;
  }

  // Beide fliegen nebeneinander, am Schluss sinken sie aufs Wasser
  const down = ease((k-2.6)/.4), tilt = mix(Math.PI/2,Math.PI*.8,air), bob = Math.sin(t/500)*3, land = sea+6;
  const tomX = cx-mix(95,70,air)*size, tomY = mix(mid+34*size+bob, land-14*size+bob*.6, down), meX = cx+mix(40,80,air)*size, meY = mix(mid-24*size-bob, land-22*size-bob*.6, down);
  const heat = s.hot || g.x<s.chuteAt ? ease((k-2.02)/.12)*(1-open) : 0, turn = mix(tilt,0,open);
  const surface = ease((k-2.55)/.35);
  if(surface>0) boat(c, cx+220*size, mix(H+90,sea+8,surface)+Math.sin(t/600+1)*2, t);
  glow(c,tomX,tomY,40*size,turn,heat,t); glow(c,meX,meY,46*size,turn,heat,t);
  const canopy = open*(1-ease((k-2.9)/.08));   // im Wasser fällt der Schirm zusammen
  chute(c,tomX,tomY,.95*size,canopy); chute(c,meX,meY-10*size,1.05*size,canopy);
  if(air<1 && s.started){ c.globalAlpha = 1-air; c.strokeStyle = STEEL; c.lineWidth = 1.5; c.beginPath(); c.moveTo(tomX+26*size,tomY); c.quadraticCurveTo((tomX+meX)/2,tomY+14,meX-28*size,meY); c.stroke(); c.globalAlpha = 1; }
  capsule(c,tomX,tomY,.95*size,turn);
  drawRocket(c,meX,meY,1.05*size,{angle:turn,flame:s.started && !s.over && open<.5});

  // Das Meer liegt vor den beiden, damit sie darin schwimmen
  if(surface>0) for(const [n,color] of [[0,'#2f5bea'],[1,'#1f3fae']]){
    const y0 = mix(H+40,sea+10+n*22,surface);
    c.fillStyle = color; c.beginPath(); c.moveTo(-30,H+40);
    for(let x=-30;x<=W+40;x+=14) c.lineTo(x,y0+Math.sin(x/46+t/(620+n*200)+n*2)*4);
    c.lineTo(W+40,H+40); c.fill();
  }
}

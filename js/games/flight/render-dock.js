// Zeichnet das Andocken. g = FlightGame (g.sim, g.toScreen, g.cam, g.W, g.H)
import { CORRIDOR, PORT_X } from './sim.js';

const PLANETS = {
  earth:['#2f5bea','#2f5bea','#2f5bea','rgba(122,204,216,'],
  saturn:['#e6c067','#e6c067','#cf9f45','rgba(242,220,160,'],
};

export function renderDock(c, g){
  const {sim:s, mission:{look}} = g, z = g.cam.zoom;
  planet(c, g, look.planet);

  const port = g.toScreen(PORT_X,0), w = CORRIDOR*z, left = Math.min(0, g.toScreen(s.x,0).x-200);

  // Flugbahn: wird rot, wenn man an den Rand kommt
  const edge = Math.max(0, (Math.abs(s.y)-CORRIDOR*.5)/(CORRIDOR*.5));
  c.fillStyle = edge ? `rgba(255,106,61,${edge*.14})` : 'rgba(245,246,248,.05)';
  c.fillRect(left, port.y-w, port.x-left, w*2);
  c.strokeStyle = edge ? '#ff6a3d' : 'rgba(245,246,248,.75)';
  c.lineWidth = 2; c.setLineDash([10,8]);
  for(const y of [port.y-w, port.y+w]){ c.beginPath(); c.moveTo(left,y); c.lineTo(port.x,y); c.stroke(); }
  c.setLineDash([3,9]); c.strokeStyle = 'rgba(255,255,255,.35)';
  c.beginPath(); c.moveTo(left,port.y); c.lineTo(port.x,port.y); c.stroke();
  c.setLineDash([]);

  // Stopps als Tore quer zur Flugbahn
  s.stops.forEach((st,i) => {
    const done = i<s.stopIndex, now = i===s.stopIndex, x = g.toScreen(-st.at-6,0).x;
    const color = done ? '#6cdc9c' : now ? '#f5b921' : 'rgba(170,177,200,.6)';
    if(now){
      const a = g.toScreen(-st.zone[1]-6,0).x, b = g.toScreen(-st.zone[0]-6,0).x;
      c.fillStyle = `rgba(245,185,33,${s.holding ? .2+.08*Math.sin(g.time*.006) : .1})`;
      c.fillRect(a, port.y-w, b-a, w*2);
    }
    c.strokeStyle = color; c.lineWidth = now ? 4 : 2;
    c.beginPath(); c.moveTo(x,port.y-w-8); c.lineTo(x,port.y+w+8); c.stroke();
    c.fillStyle = color; c.font = '500 15px "Instrument Sans",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.fillText(done ? '✓' : s.stops.length>1 ? `Stopp ${i+1}` : 'Stopp', x, port.y+w+26);
  });

  const t = g.toScreen(0,0);
  c.save(); c.translate(t.x,t.y); c.scale(z,z);
  TARGETS[look.target](c);
  c.restore();

  // Andock-Punkt
  const pulse = .6+.4*Math.sin(g.time*.005), r = Math.max(7,4*z);
  c.strokeStyle = `rgba(108,220,156,${pulse})`; c.lineWidth = 3;
  c.beginPath(); c.arc(port.x,port.y,r,0,7); c.stroke();

  if(!s.crashed) capsule(c, g);
}

function planet(c, g, name){
  const [hi,mid,low,glow] = PLANETS[name], R = Math.max(2200,g.W*1.6), x = g.W/2, y = g.H+R-g.H*.17;
  const grad = c.createRadialGradient(x,y,R*.9,x,y,R);
  grad.addColorStop(0,low); grad.addColorStop(.6,mid); grad.addColorStop(1,hi);
  for(let i=3; i>=1; i--){ c.fillStyle = `${glow}${.05*i})`; c.beginPath(); c.arc(x,y,R+(4-i)*9,0,7); c.fill(); }
  c.fillStyle = grad; c.beginPath(); c.arc(x,y,R,0,7); c.fill();
  if(name==='saturn'){
    c.save(); c.translate(g.W*.8,g.H*.3); c.rotate(-.35);
    for(const [r,a] of [[150,.5],[172,.3],[196,.4]]){ c.strokeStyle = `rgba(245,246,248,${a})`; c.lineWidth = 12; c.beginPath(); c.ellipse(0,0,r,r*.2,0,0,7); c.stroke(); }
    c.fillStyle = '#e6c067'; c.beginPath(); c.arc(0,0,72,0,7); c.fill();
    c.fillStyle = '#cf9f45'; c.fillRect(-69,-22,138,7); c.fillRect(-60,-42,120,5);
    for(const [r,a] of [[150,.9],[172,.6],[196,.8]]){ c.strokeStyle = `rgba(245,246,248,${a})`; c.lineWidth = 12; c.beginPath(); c.ellipse(0,0,r,r*.2,0,0,Math.PI); c.stroke(); }
    c.restore();
  } else {
    c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 7; c.lineCap = 'round';
    for(let i=0; i<7; i++){ const a = -Math.PI/2+(i-3)*.09+Math.sin(g.time*.00003+i)*.02; c.beginPath(); c.arc(x,y,R-22-(i%3)*24,a,a+.05); c.stroke(); }
    c.lineCap = 'butt';
  }
}

const box = (c,x,y,w,h,f) => { c.fillStyle = f; c.fillRect(x,y,w,h); };
function solar(c,x,y,w,h){
  box(c,x,y,w,h,'#2f5bea');
  c.strokeStyle = '#a9bbf5'; c.lineWidth = .4; c.strokeRect(x,y,w,h);
  for(let i=1;i<5;i++){ c.beginPath(); c.moveTo(x,y+h*i/5); c.lineTo(x+w,y+h*i/5); c.stroke(); }
}
// Alle Ziele: Andock-Stutzen links bei x = -15, Körper rechts davon. Masse in Metern.
const TARGETS = {
  satellite(c){
    box(c,-15,-1.5,6,3,'#aab6c6'); box(c,-9,-7,16,14,'#eef0eb'); box(c,-9,-7,16,3,'#ff4b12');
    box(c,-2,-14,2,28,'#8d99ab'); solar(c,-6,-34,10,20); solar(c,-6,14,10,20);
    c.strokeStyle = '#dfe7f2'; c.lineWidth = 1.5; c.beginPath(); c.arc(13,0,7,Math.PI*.6,Math.PI*1.4); c.stroke(); box(c,7,-.6,5,1.2,'#8d99ab');
  },
  station(c){
    box(c,-15,-3,6,6,'#aab6c6'); box(c,-9,-6,20,12,'#e3e9f1'); box(c,-9,-6,20,3,'#fff'); box(c,11,-4.5,16,9,'#c3ccd8'); box(c,27,-6,14,12,'#e3e9f1');
    box(c,12,-46,4,92,'#8d99ab');
    for(const y of [-46,-29,17,34]){ solar(c,-7,y,17,12); solar(c,18,y,17,12); }
    box(c,0,-12,7,6,'#c3ccd8'); c.fillStyle = '#6fe0ff'; for(const x of [-4,1,6,31,36]){ c.beginPath(); c.arc(x,1,1.4,0,7); c.fill(); }
  },
  telescope(c){
    box(c,-15,-2.5,6,5,'#aab6c6'); box(c,-9,-8,14,16,'#9fb0c4'); box(c,5,-6.5,26,13,'#d5dde8'); box(c,5,-6.5,26,3,'#f3f7fc');
    c.fillStyle = '#14233f'; c.beginPath(); c.ellipse(31,0,2.4,6.5,0,0,7); c.fill();
    c.fillStyle = '#9fb0c4'; c.beginPath(); c.moveTo(31,-6.5); c.lineTo(38,-13); c.lineTo(39,-11); c.lineTo(33,-5); c.fill();
    solar(c,8,-30,13,21); solar(c,8,9,13,21);
  },
};

function capsule(c, g){
  const s = g.sim, p = g.toScreen(s.x,s.y), k = Math.max(1.5, g.cam.zoom*.55);
  c.save(); c.translate(p.x,p.y); c.scale(k,k);
  box(c,-16,-7,9,14,'#8a97a9'); solar(c,-16,-18,8,10); solar(c,-16,8,8,10);
  c.fillStyle = '#f2f5fa'; c.beginPath(); c.moveTo(-7,-8); c.lineTo(7,-5); c.lineTo(7,5); c.lineTo(-7,8); c.closePath(); c.fill();
  c.fillStyle = '#ff4b12'; c.fillRect(-7,-8,2.5,16);
  c.fillStyle = '#7accd8'; c.beginPath(); c.arc(1,0,2.4,0,7); c.fill();
  box(c,7,-3,3.5,6,'#5c6a7e');
  c.restore();
}

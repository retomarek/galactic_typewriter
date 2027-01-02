// Mission DART: Blick durch die Kamera der Sonde auf den kleinen Asteroiden Dimorphos, dahinter der grosse Didymos. Nach dem Treffer sieht man von aussen die neue Bahn.
import { sky } from '../typed/render.js';

const PAPER = '#f5f6f8', SIGNAL = '#ff6a3d', GOLD = '#f5b921', GREEN = '#6cdc9c';

function rock(c, x, y, R, seed, turn, light, dark){
  const outline = k => { c.beginPath(); for(let i=0;i<14;i++){ const a = turn+i*.4488, q = R*k*(.93+.09*Math.sin(seed+i*2.4)); c.lineTo(Math.cos(a)*q,Math.sin(a)*q*.92); } c.closePath(); };
  c.save(); c.translate(x,y);
  outline(1); c.fillStyle = dark; c.fill(); c.clip();
  c.translate(-R*.13,-R*.12); outline(.92); c.fillStyle = light; c.fill();
  c.fillStyle = dark; c.globalAlpha = .4;
  for(const [a,d,q] of [[.4,.55,.15],[1.9,.5,.11],[3.3,.6,.17],[4.5,.35,.09],[5.4,.7,.1]]){ c.beginPath(); c.arc(Math.cos(a+turn)*R*d,Math.sin(a+turn)*R*d,R*q,0,7); c.fill(); }
  c.restore();
}

export function renderImpact(c, g){
  const s = g.sim, t = g.after||0;
  if(s.over && s.success && t>FLASH) return renderOrbit(c,g,t-FLASH);
  const cx = g.W/2, cy = (g.top+g.floor)/2, unit = (g.floor-g.top)/2, q = s.over ? Math.min(1,t/(s.success?FLASH:1.2)) : 0;
  // Nach dem Ende weiterzoomen: dort hinein, wo das Fadenkreuz steht, oder knapp vorbei
  const grow = 1+q*(s.success?2.6:1.8), out = s.success ? grow : 1+q*q*7, R = s.size*unit*grow, x = cx+s.x*unit*out, y = cy+s.y*unit*out;
  c.fillStyle = '#0d1230'; c.fillRect(-30,-30,g.W+60,g.H+60);
  // Die Sterne wandern beim Steuern ein wenig mit
  c.fillStyle = PAPER;
  for(const p of g.stars){ c.globalAlpha = p.b; c.beginPath(); c.arc(((p.x*g.W+s.x*unit*.35)%g.W+g.W)%g.W,((p.y*g.H+s.y*unit*.35)%g.H+g.H)%g.H,p.r,0,7); c.fill(); }
  c.globalAlpha = 1;
  c.save(); c.beginPath(); c.rect(-30,-30,g.W+60,g.floor+30); c.clip();
  const turn = g.time/9000;
  rock(c,x-R*8.5,y-R*3.4,R*4.9,2,turn*.3,'#a79d90','#6d655b');
  rock(c,x,y,R,5,.4,'#c9c3b8','#8f8a80');
  // Von nahem sieht man, dass er ein Haufen aus Steinen ist
  if(R>34){ c.globalAlpha = Math.min(1,(R-34)/50); for(let i=0;i<26;i++){ const a = i*2.4, d = R*.82*Math.sqrt((i+.5)/26), z = R*(.035+((i*7)%5)*.014); c.fillStyle = '#8f8a80'; c.beginPath(); c.arc(x+Math.cos(a)*d+z*.25,y+Math.sin(a)*d*.9+z*.3,z,0,7); c.fill(); c.fillStyle = '#ddd8cd'; c.beginPath(); c.arc(x+Math.cos(a)*d,y+Math.sin(a)*d*.9,z*.85,0,7); c.fill(); } c.globalAlpha = 1; }
  c.restore();
  if(s.over && !s.success) return;
  // Fadenkreuz, grün wenn der Asteroid darin liegt. Ein Kreis um das Ziel, solange es winzig ist
  const ring = .3*unit, on = s.off<.3;
  c.strokeStyle = on ? GREEN : SIGNAL; c.lineWidth = 2.5;
  c.beginPath(); c.arc(cx,cy,ring,0,7); c.stroke();
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ c.beginPath(); c.moveTo(cx+a*ring*.72,cy+b*ring*.72); c.lineTo(cx+a*ring*1.22,cy+b*ring*1.22); c.stroke(); }
  c.beginPath(); c.arc(cx,cy,2.5,0,7); c.stroke();
  // Das Ziel bleibt bis zum Einschlag markiert: erst ein Kreis um den winzigen Asteroiden, dann eine Zielscheibe auf seiner Mitte
  const mark = Math.max(18,Math.min(R+10,unit*.13)), line = (w, color) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.arc(x,y,mark,0,7); c.stroke(); };
  line(6,'rgba(13,18,48,.75)'); line(2.5,GOLD);
  if(R>mark){ c.fillStyle = '#0d1230'; c.beginPath(); c.arc(x,y,7,0,7); c.fill(); c.fillStyle = GOLD; c.beginPath(); c.arc(x,y,4.5,0,7); c.fill(); }
  c.font = '600 15px "Instrument Sans",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  c.strokeStyle = 'rgba(13,18,48,.85)'; c.lineWidth = 5; c.strokeText('Ziel',x,y+mark+19); c.fillStyle = GOLD; c.fillText('Ziel',x,y+mark+19);
  if(s.over){ c.globalAlpha = q*q; c.fillStyle = PAPER; c.fillRect(-30,-30,g.W+60,g.H+60); c.globalAlpha = 1; }
}
const FLASH = .45;

// Von aussen: Staub fliegt weg, der Asteroid kreist auf einer engeren Bahn weiter. Je genauer der Treffer, desto enger
function renderOrbit(c, g, t){
  const h = g.floor-g.top, y0 = (g.top+g.floor)/2, big = Math.min(h*.23,g.W*.095), R = big*.42, cx = g.W*.75, orbit = big*2.25, after = orbit*(1-.06-.2*Math.max(0,g.sim.accuracy-50)/50), flat = .36, k = Math.max(.7,Math.min(1.5,h/480));
  sky(c,g);
  const ring = (a, color, dash) => { c.strokeStyle = color; c.lineWidth = 2; c.setLineDash(dash); c.beginPath(); c.ellipse(cx,y0,a,a*flat,0,0,7); c.stroke(); c.setLineDash([]); };
  ring(orbit,'rgba(245,246,248,.3)',[3,9]);
  c.globalAlpha = Math.min(1,Math.max(0,t-.5)*1.5); ring(after,GREEN,[]);
  if(g.H>=600){ c.fillStyle = GREEN; c.font = '500 16px "Instrument Sans",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('Neue Bahn',cx,y0+big+34); }
  c.globalAlpha = 1;
  const a = Math.PI-t*.55, r = orbit+(after-orbit)*Math.min(1,t/1.6), mx = cx+Math.cos(a)*r, my = y0+Math.sin(a)*r*flat;
  const didymos = () => rock(c,cx,y0,big,2,.4,'#a79d90','#6d655b'), moon = () => rock(c,mx,my,R,5,a,'#c9c3b8','#8f8a80');
  if(Math.sin(a)>=0){ didymos(); moon(); } else { moon(); didymos(); }
  if(t<2.6){
    const q = t/2.6, ex = cx-orbit-R*.8;
    for(let i=0;i<46;i++){ const b = Math.PI+Math.sin(i*12.9)*.95, d = (40+((i*53)%100)*3.1)*(1-(1-q)**2)*k; c.globalAlpha = (1-q)*.9; c.fillStyle = i%4?'#d8d2c6':i%8?GOLD:SIGNAL; c.beginPath(); c.arc(ex+Math.cos(b)*d,y0+Math.sin(b)*d,(2+(i%5))*k*(1-q*.6),0,7); c.fill(); }
  }
  if(t<.5 && !g.calm){ c.globalAlpha = 1-t/.5; c.fillStyle = PAPER; c.fillRect(-30,-30,g.W+60,g.H+60); }
  c.globalAlpha = 1;
}

// Zeichnet die Landung. g = FlightGame (g.sim, g.toScreen, g.cam, g.W, g.H)
export function renderLand(c, g){
  const s = g.sim, look = g.mission.look;
  far(c, look.far, g.W*.84, g.H*.3);
  if(!s.released) orbit(c,g,look); else surface(c,g,look);
  if(!s.crashed) lander(c,g);
}

// Himmelskörper in der Ferne
function far(c, what, x, y){
  const disc = (r, color, dx=0, dy=0) => { c.fillStyle = color; c.beginPath(); c.arc(x+dx,y+dy,r,0,7); c.fill(); };
  if(what==='earth'){ disc(30,'#2f5bea'); disc(12,'#6cc287',-8,-6); disc(8,'#6cc287',11,9); }
  if(what==='sun') disc(26,'#ffc21a');
  if(what==='jupiter'){
    disc(58,'#e39a5b');
    c.save(); c.beginPath(); c.arc(x,y,58,0,7); c.clip(); c.fillStyle = '#b8643a';
    for(const [dy,h] of [[-26,8],[-4,12],[22,7]]) c.fillRect(x-58,y+dy,116,h);
    c.restore(); disc(8,'#c9330a',22,16);
  }
}

function ball(c, x, y, R, [hi,mid,low]){
  const grad = c.createLinearGradient(0,y-R,0,y-R+Math.min(R,600));
  grad.addColorStop(0,hi); grad.addColorStop(.35,mid); grad.addColorStop(1,low);
  c.fillStyle = grad; c.beginPath(); c.arc(x,y,R,0,7); c.fill();
}

function orbit(c, g, look){
  const s = g.sim, R = Math.max(900,g.W), y = g.H*.8+R;
  ball(c, g.W/2, y, R, look.ground);
  c.fillStyle = 'rgba(0,0,0,.16)';
  for(let i=0; i<9; i++){       // Krater ziehen vorbei
    const a = -Math.PI/2+(((i*.09-g.time*.00001)%.8+.8)%.8-.4);
    c.beginPath(); c.ellipse(g.W/2+Math.cos(a)*(R-40-(i%3)*30), y+Math.sin(a)*(R-40-(i%3)*30), 34+(i%4)*12, 9+(i%3)*3, a+Math.PI/2, 0, 7); c.fill();
  }
  const p = g.toScreen(s.ship.x,s.ship.y);
  c.save(); c.translate(p.x,p.y-34); c.scale(2,2);
  c.fillStyle = '#d5dde8'; c.fillRect(-20,-7,30,14); c.fillStyle = '#9fb0c4'; c.fillRect(-28,-4,8,8);
  c.beginPath(); c.moveTo(10,-7); c.lineTo(22,-3); c.lineTo(22,3); c.lineTo(10,7); c.fillStyle = '#f3f7fc'; c.fill();
  c.fillStyle = '#2f5bea'; c.fillRect(-14,-24,16,16); c.fillRect(-14,8,16,16);
  c.restore();
}

function surface(c, g, look){
  const s = g.sim, z = g.cam.zoom, R = 5000*z, mid = g.toScreen(0,5000-12);
  ball(c, mid.x, mid.y, R, look.ground);

  c.beginPath();
  s.terrain.forEach((p,i) => { const q = g.toScreen(p.x,p.y); i ? c.lineTo(q.x,q.y) : c.moveTo(q.x,q.y); });
  const a = g.toScreen(s.terrain[0].x,0), b = g.toScreen(s.terrain.at(-1).x,0);
  c.lineTo(Math.max(b.x,g.W+50),b.y); c.lineTo(Math.max(b.x,g.W+50),g.H+50); c.lineTo(Math.min(a.x,-50),g.H+50); c.lineTo(Math.min(a.x,-50),a.y); c.closePath();
  const grad = c.createLinearGradient(0,a.y-20*z,0,Math.max(a.y+60,g.H));
  grad.addColorStop(0,look.ground[0]); grad.addColorStop(.3,look.ground[1]); grad.addColorStop(1,look.ground[2]);
  c.fillStyle = grad; c.fill();

  // Landefeld mit Lichtern
  const p = g.toScreen(s.pad.x,0), w = s.pad.w*z;
  c.fillStyle = '#6ce0a0'; c.fillRect(p.x-w/2,p.y-2,w,Math.max(6,4*z));
  c.fillStyle = `rgba(108,224,160,${.12+.06*Math.sin(g.time*.005)})`;
  c.beginPath(); c.moveTo(p.x-w/2,p.y); c.lineTo(p.x-w/2-10,p.y-90); c.lineTo(p.x+w/2+10,p.y-90); c.lineTo(p.x+w/2,p.y); c.fill();
  c.fillStyle = '#17191c'; c.font = '600 15px "Instrument Sans",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'top';
  c.fillText('▲ Landefeld', p.x, p.y+10);

  // Pfeil zum Landefeld, solange man daneben ist
  if(!s.over && Math.abs(s.padDx)>s.pad.w*.35){
    const q = g.toScreen(s.x,s.y), dir = Math.sign(s.padDx), m = Math.round(Math.abs(s.padDx));
    c.fillStyle = '#6ce0a0'; c.font = '600 17px "Instrument Sans",sans-serif'; c.textBaseline = 'middle'; c.textAlign = dir>0 ? 'left' : 'right';
    c.fillText(dir>0 ? `${m} m →` : `← ${m} m`, q.x+dir*36, q.y);
  }
}

function lander(c, g){
  const s = g.sim, p = g.toScreen(s.x,s.y), k = Math.max(1.1, Math.min(2.4,g.cam.zoom*.9)), heat = g.mission.need.top==='heat';
  c.save(); c.translate(p.x,p.y+(s.released ? 8*g.cam.zoom-16*k : 0)); c.scale(k,k);
  if(s.keys.up && s.fuel>0 && !s.over){
    const h = 26+Math.random()*12, grad = c.createLinearGradient(0,10,0,h);
    grad.addColorStop(0,'#ffe680'); grad.addColorStop(.5,'#ff4b12'); grad.addColorStop(1,'rgba(255,60,0,0)');
    c.fillStyle = grad; c.beginPath(); c.moveTo(-5,9); c.lineTo(0,h); c.lineTo(5,9); c.fill();
  }
  c.strokeStyle = '#9fb0c4'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(-7,7); c.lineTo(-13,15); c.moveTo(7,7); c.lineTo(13,15); c.moveTo(-16,16); c.lineTo(-10,16); c.moveTo(10,16); c.lineTo(16,16); c.stroke();
  c.fillStyle = heat ? '#ff4b12' : '#ffc21a'; c.fillRect(-10,0,20,8);
  c.fillStyle = '#eef3f9'; c.beginPath(); c.moveTo(-8,0); c.lineTo(-6,-10); c.lineTo(0,-14); c.lineTo(6,-10); c.lineTo(8,0); c.fill();
  c.fillStyle = '#7accd8'; c.beginPath(); c.arc(0,-6,3.2,0,7); c.fill();
  c.restore();
}

// Startanimation vor einer Mission: kurzer Countdown, die Rakete hebt ab, dann beginnt der Flug
import { fitCanvas } from '../ui/canvas.js';
import { drawRocket } from './rocket.js';

const COUNT = 500;      // ms pro Zahl
const LIFTOFF = 1900;   // ms, bis die Rakete oben aus dem Bild ist

export const LaunchAnimator = {
  canvas:null, ctx:null, animId:null, timers:[], particles:[], stars:[],

  start(mission, done){
    this.canvas = document.getElementById('play-canvas');
    this.ctx = this.canvas.getContext('2d');
    Object.assign(this, fitCanvas(this.canvas));
    this.particles = [];
    this.stars = Array.from({length:120}, () => ({x:Math.random()*this.W, y:Math.random()*this.H, z:Math.random()*3+.5}));
    this.drawLiftoff(0, this.W, this.H);
    const status = document.getElementById('launch-status');
    status.textContent = '3';
    this.timers = [2,1].map((n,i) => setTimeout(() => { status.textContent = n; }, (i+1)*COUNT));
    this.timers.push(setTimeout(() => {
      status.textContent = '';
      const began = performance.now(), tick = now => {
        const p = Math.min(Math.max(0,now-began)/LIFTOFF, 1);
        this.ctx.clearRect(0,0,this.W,this.H);
        this.drawLiftoff(p, this.W, this.H);
        if(p<1) this.animId = requestAnimationFrame(tick); else done();
      };
      this.animId = requestAnimationFrame(tick);
    }, 3*COUNT));
  },

  stop(){
    this.timers.forEach(clearTimeout);
    this.timers = [];
    cancelAnimationFrame(this.animId);
  },

  drawLiftoff(p, W, H){
    const c = this.ctx;
    // Blaue Stunde in Bändern, die beim Steigen zur Nacht wird
    const mix = (a, b) => `rgb(${a.map((v,i) => Math.round(v+(b[i]-v)*Math.min(1,p*1.3)))})`, space = [13,18,48];
    [[22,32,84],[32,48,120],[46,68,158],[66,94,196]].forEach((color,i) => { c.fillStyle = mix(color,space); c.fillRect(0,H*i/4,W,H/4+1); });

    // Stars appear as sky darkens
    if(p > 0.3){
      const starAlpha = (p - 0.3) / 0.7;
      this.stars.forEach(s=>{
        c.globalAlpha = starAlpha * 0.8;
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(s.x, s.y, s.z * 0.5, 0, Math.PI*2);
        c.fill();
      });
      c.globalAlpha = 1;
    }

    // Boden mit Startturm bleibt zurück
    if(p < 0.6){
      const y = H*.83+p*H*.9;
      c.fillStyle = '#0d1230';
      c.beginPath(); c.moveTo(0,y+30); c.quadraticCurveTo(W*.25,y-50,W*.5,y+6); c.quadraticCurveTo(W*.8,y+50,W,y-20); c.lineTo(W,H+60); c.lineTo(0,H+60); c.fill();
      c.fillRect(W/2+62,y-190,16,210); c.fillRect(W/2+44,y-170,20,6); c.fillRect(W/2+44,y-90,20,6);
      c.fillRect(W/2-60,y-4,150,16);
    }

    // Rocket
    const rocketY = H*.7 - p*p*(H*.7+220);   // wird schneller und verlässt oben das Bild
    drawRocket(c, W/2, rocketY, 1.7-p*.5, {flame:p>0});

    // Flame particles
    for(let i=0;i<3 && p>0;i++){
      this.particles.push({
        x: W/2 + (Math.random()-0.5)*16,
        y: rocketY + 80,
        vx: (Math.random()-0.5)*3,
        vy: Math.random()*5+3,
        life: 1,
        size: Math.random()*6+3,
        color: Math.random()>0.5 ? '#ff4b12' : '#ffc21a'
      });
    }
    this.updateParticles();
  },

  updateParticles(){
    const c = this.ctx;
    this.particles = this.particles.filter(p=>{
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.03;
      if(p.life <= 0) return false;
      c.globalAlpha = p.life;
      c.fillStyle = p.color;
      c.beginPath();
      c.arc(p.x, p.y, p.size * p.life, 0, Math.PI*2);
      c.fill();
      return true;
    });
    c.globalAlpha = 1;
  },
};

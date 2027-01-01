// Startanimation: Countdown, Abheben, Reise, Ankunft
const EVENTS = [
  ['🌍','Erdatmosphäre verlassen!'], ['🧑‍🚀','Du bist schwerelos!'], ['☀️','Sonnenpanels ausgerichtet!'],
  ['📡','Funkverbindung stabil!'], ['🌍','Die Erde wird immer kleiner …'],
];

export const LaunchAnimator = {
  canvas:null, ctx:null, animId:null,
  phase:0, phaseStart:0, mission:null, callback:null,
  particles:[], stars:[], events:[], eventShown:0,
  phaseDurations:[4000,0,4000,2500], // liftoff, travel(dynamic), approach, arrival

  start(mission, cb){
    this.canvas = document.getElementById('play-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.mission = mission;
    this.callback = cb;
    this.phase = -1; // countdown phase
    this.phaseStart = performance.now();
    this.particles = [];
    this.eventShown = 0;
    this.phaseDurations = [3500, 4500, 1500, 700];
    this.events = [...EVENTS].sort(()=>Math.random()-0.5).slice(0,2);
    // Generate stars
    this.stars = [];
    for(let i=0;i<120;i++){
      this.stars.push({
        x: Math.random()*this.canvas.width,
        y: Math.random()*this.canvas.height,
        z: Math.random()*3+0.5,
        speed: Math.random()*2+1
      });
    }
    // Show countdown first
    this.runCountdown();
  },

  runCountdown(){
    const ls = document.getElementById('launch-status');
    const steps = [
      [0,'🔧 Systeme prüfen ...'],
      [900,'3'],
      [1600,'2'],
      [2300,'1'],
      [3000,'🔥 ZÜNDUNG!'],
    ];
    this.timers = steps.map(([delay,msg])=>setTimeout(()=>{ls.textContent=msg;},delay));
    this.timers.push(setTimeout(()=>{
      this.phase = 0;
      this.phaseStart = performance.now();
      ls.textContent = '';
      this.tick(performance.now());
    }, 3600));
  },

  stop(){
    (this.timers||[]).forEach(clearTimeout);
    this.timers = [];
    if(this.animId) cancelAnimationFrame(this.animId);
    this.animId = null;
    this.phase = -2;
  },

  tick(ts){
    if(this.phase < 0 || this.phase > 3) return;
    const elapsed = ts - this.phaseStart;
    const dur = this.phaseDurations[this.phase];
    const progress = Math.min(elapsed / dur, 1);

    const c = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    c.clearRect(0,0,W,H);

    if(this.phase===0) this.drawLiftoff(progress, W, H);
    else if(this.phase===1) this.drawTravel(progress, W, H);
    else if(this.phase===2) this.drawApproach(progress, W, H);
    else if(this.phase===3) this.drawArrival(progress, W, H);

    if(progress >= 1){
      this.phase++;
      this.phaseStart = ts;
      if(this.phase > 3){
        if(this.callback) this.callback();
        return;
      }
    }

    // Show events during travel phase
    if(this.phase===1) this.showEvents(progress);

    this.animId = requestAnimationFrame(t=>this.tick(t));
  },

  drawLiftoff(p, W, H){
    const c = this.ctx;
    // Sky gradient: blue at bottom -> dark blue -> black at top based on progress
    const grad = c.createLinearGradient(0,0,0,H);
    const darkness = p;
    grad.addColorStop(0, `rgba(0,0,${Math.round(15*(1-darkness))},1)`);
    grad.addColorStop(0.5, `rgba(${Math.round(10*(1-darkness))},${Math.round(30*(1-darkness))},${Math.round(80*(1-darkness))},1)`);
    grad.addColorStop(1, `rgba(${Math.round(40*(1-darkness))},${Math.round(100*(1-darkness))},${Math.round(200*(1-darkness))},1)`);
    c.fillStyle = grad;
    c.fillRect(0,0,W,H);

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

    // Ground scrolls down
    if(p < 0.6){
      const groundY = H - 60 + p * H * 0.8;
      c.fillStyle = '#1a3a1a';
      c.fillRect(0, groundY, W, H - groundY + 100);
      c.fillStyle = '#2a5a2a';
      c.fillRect(0, groundY, W, 4);
    }

    // Rocket
    const rocketY = H * 0.7 - p * H * 0.4;
    this.drawRocket(W/2, rocketY, 1.0 - p*0.2, true);

    // Flame particles
    for(let i=0;i<3;i++){
      this.particles.push({
        x: W/2 + (Math.random()-0.5)*16,
        y: rocketY + 40,
        vx: (Math.random()-0.5)*3,
        vy: Math.random()*5+3,
        life: 1,
        size: Math.random()*6+3,
        color: Math.random()>0.5 ? '#ff6600' : '#ffcc00'
      });
    }
    this.updateParticles();
  },

  drawTravel(p, W, H){
    const c = this.ctx;
    c.fillStyle = '#000';
    c.fillRect(0,0,W,H);

    // Warp star effect - lines from center outward
    const cx = W/2, cy = H/2;
    const warpSpeed = 2 + p * 8;
    this.stars.forEach(s=>{
      const dx = s.x - cx;
      const dy = s.y - cy;
      const dist = Math.sqrt(dx*dx+dy*dy);
      const angle = Math.atan2(dy, dx);
      const lineLen = Math.min(dist * 0.15 * warpSpeed, 60);

      c.strokeStyle = `rgba(255,255,255,${Math.min(0.9, dist/300)})`;
      c.lineWidth = s.z * 0.5;
      c.beginPath();
      c.moveTo(s.x, s.y);
      c.lineTo(s.x - Math.cos(angle)*lineLen, s.y - Math.sin(angle)*lineLen);
      c.stroke();

      // Move stars outward
      s.x += Math.cos(angle) * s.speed * warpSpeed;
      s.y += Math.sin(angle) * s.speed * warpSpeed;
      // Wrap around
      if(s.x<-10||s.x>W+10||s.y<-10||s.y>H+10){
        s.x = cx + (Math.random()-0.5)*100;
        s.y = cy + (Math.random()-0.5)*100;
      }
    });

    // Earth shrinking in background
    const earthSize = Math.max(3, 40 * (1-p));
    const earthAlpha = Math.max(0, 1-p*1.5);
    if(earthAlpha > 0){
      c.globalAlpha = earthAlpha;
      c.fillStyle = '#4488ff';
      c.beginPath();
      c.arc(W*0.3, H*0.7, earthSize, 0, Math.PI*2);
      c.fill();
      c.fillStyle = '#22aa44';
      c.beginPath();
      c.arc(W*0.3-earthSize*0.2, H*0.7-earthSize*0.1, earthSize*0.4, 0, Math.PI*2);
      c.fill();
      c.globalAlpha = 1;
    }

    // Small rocket in center
    this.drawRocket(cx, cy, 0.5, false);
  },

  drawApproach(p, W, H){
    const c = this.ctx;
    c.fillStyle = '#000';
    c.fillRect(0,0,W,H);

    // Stars slow down
    const warpSpeed = Math.max(0.5, 3 * (1-p));
    const cx = W/2, cy = H/2;
    this.stars.forEach(s=>{
      c.fillStyle = '#fff';
      c.globalAlpha = 0.8;
      c.beginPath();
      c.arc(s.x, s.y, s.z*0.5, 0, Math.PI*2);
      c.fill();
      const dx = s.x-cx, dy = s.y-cy;
      const angle = Math.atan2(dy,dx);
      s.x += Math.cos(angle)*s.speed*warpSpeed;
      s.y += Math.sin(angle)*s.speed*warpSpeed;
      if(s.x<-10||s.x>W+10||s.y<-10||s.y>H+10){
        s.x = cx+(Math.random()-0.5)*200;
        s.y = cy+(Math.random()-0.5)*200;
      }
    });
    c.globalAlpha = 1;

    // Rocket getting smaller (approaching destination)
    const rocketScale = 0.5 - p * 0.3;
    const rocketY = cy - 100 + p * 150;
    if(rocketScale > 0.05) this.drawRocket(cx, rocketY, rocketScale, true);
  },

  drawArrival(p, W, H){
    const c = this.ctx;
    c.fillStyle = '#000';
    c.fillRect(0,0,W,H);

    // Stars fade out
    this.stars.forEach(s=>{
      c.fillStyle='#fff';c.globalAlpha=0.6*(1-p);
      c.beginPath();c.arc(s.x,s.y,s.z*0.4,0,Math.PI*2);c.fill();
    });
    c.globalAlpha = 1;

    // Fade to white — transitions into the game
    c.fillStyle = `rgba(255,255,255,${p * 0.7})`;
    c.fillRect(0,0,W,H);
  },

  drawRocket(x, y, scale, showFlame){
    const c = this.ctx;
    const s = scale * 40;
    c.save();
    c.translate(x, y);

    // Body
    c.fillStyle = '#ddd';
    c.beginPath();
    c.moveTo(0, -s*1.2);
    c.lineTo(s*0.35, -s*0.3);
    c.lineTo(s*0.35, s*0.6);
    c.lineTo(-s*0.35, s*0.6);
    c.lineTo(-s*0.35, -s*0.3);
    c.closePath();
    c.fill();

    // Nose cone
    c.fillStyle = '#ff3333';
    c.beginPath();
    c.moveTo(0, -s*1.2);
    c.lineTo(s*0.25, -s*0.5);
    c.lineTo(-s*0.25, -s*0.5);
    c.closePath();
    c.fill();

    // Window
    c.fillStyle = '#00ccff';
    c.beginPath();
    c.arc(0, -s*0.2, s*0.12, 0, Math.PI*2);
    c.fill();

    // Fins
    c.fillStyle = '#ff3333';
    c.beginPath();
    c.moveTo(-s*0.35, s*0.3);
    c.lineTo(-s*0.6, s*0.8);
    c.lineTo(-s*0.35, s*0.6);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(s*0.35, s*0.3);
    c.lineTo(s*0.6, s*0.8);
    c.lineTo(s*0.35, s*0.6);
    c.closePath();
    c.fill();

    // Flame
    if(showFlame){
      const flicker = Math.random()*0.3;
      const flameH = s*0.6 + flicker*s;
      const grad = c.createLinearGradient(0,s*0.6,0,s*0.6+flameH);
      grad.addColorStop(0,'#ffcc00');
      grad.addColorStop(0.5,'#ff6600');
      grad.addColorStop(1,'rgba(255,0,0,0)');
      c.fillStyle = grad;
      c.beginPath();
      c.moveTo(-s*0.25, s*0.6);
      c.quadraticCurveTo(0, s*0.6+flameH, s*0.25, s*0.6);
      c.closePath();
      c.fill();
    }

    c.restore();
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

  showEvents(progress){
    if(this.events.length === 0) return;
    const eventEl = document.getElementById('launch-event');
    const interval = 1 / (this.events.length + 1);
    const idx = Math.floor(progress / interval) - 1;
    if(idx >= 0 && idx < this.events.length && idx >= this.eventShown){
      const ev = this.events[idx];
      eventEl.textContent = ev.join(' ');
      eventEl.classList.add('visible');
      this.eventShown = idx + 1;
      setTimeout(()=>eventEl.classList.remove('visible'), 2500);
    }
  }
};

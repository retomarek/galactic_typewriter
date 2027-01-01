// Space Typer: Wörter auf Raumschiffen abtippen, bevor sie unten ankommen
import { game, save } from '../core/game.js';
import { gameWords } from '../core/typing.js';

export const SpaceTyper = {
  canvas:null, ctx:null, active:false, animId:null,
  lessonId:0, wordPool:[],
  // Game state
  score:0, lives:3, round:1, wordsLeft:0, gameOver:false,
  ships:[], lasers:[], explosions:[], stars:[],
  currentTarget:null, typedWord:'',
  usedFirstLetters:null,
  spawnTimer:0, spawnInterval:2200,
  W:0, H:0,
  rocketAngle:0, // current rotation angle (0 = up)
  targetAngle:0, // desired angle toward target

  start(lessonId, onQuit){
    this.onQuit = onQuit;
    this.lessonId = lessonId;
    this.wordPool = gameWords(lessonId, game.player.spelling);
    this.canvas = document.getElementById('play-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.W = this.canvas.width = window.innerWidth;
    this.H = this.canvas.height = window.innerHeight;
    this.score=0; this.lives=3; this.round=1; this.gameOver=false;
    this.wordsLeft=8;
    this.ships=[]; this.lasers=[]; this.explosions=[];
    this.currentTarget=null; this.typedWord='';
    this.usedFirstLetters=new Set();
    this.spawnTimer=0; this.spawnInterval=2200;
    this.rocketAngle=0; this.targetAngle=0;

    // Stars
    this.stars=[];
    for(let i=0;i<100;i++){
      this.stars.push({x:Math.random()*this.W, y:Math.random()*this.H, s:Math.random()*1.5+0.5, sp:Math.random()*0.3+0.1});
    }

    this.active=true;
    this._onKey = e=>{
      if(!this.active) return;
      if(e.key==='Escape' || (this.gameOver && e.key==='Enter')){ this.quit(); return; }
      if(this.gameOver || e.ctrlKey || e.metaKey) return;
      const key=e.key;
      if(!/^[a-zA-ZäöüßÄÖÜ0-9,.\-!?:; ]$/.test(key)) return;
      e.preventDefault();
      this.handleTyping(key);
    };
    window.addEventListener('keydown',this._onKey);

    document.getElementById('play-ui').innerHTML=`
      <div id="typer-hud">
        <span id="typer-score">🏆 0</span>
        <span id="typer-lives" aria-label="Leben"></span>
        <span id="typer-lesson">Tippe die Wörter, bevor die Schiffe unten sind!</span>
        <button class="btn btn-secondary btn-sm" data-action="quit-typer">Beenden (Esc)</button>
      </div><div id="typer-flash"></div>`;
    this.updateHUD();
    this.lastTime=performance.now();
    this.tick();
  },

  quit(){
    this.saveHighscore();
    const p=game.state.lessonProgress[this.lessonId];
    if(p){ p.gamePlayed=true; save(); }
    this.onQuit();
  },

  stop(){
    this.active=false;
    if(this.animId) cancelAnimationFrame(this.animId);
    this.animId=null;
    if(this._onKey) window.removeEventListener('keydown',this._onKey);
  },

  updateHUD(){
    const se=document.getElementById('typer-score');
    const le=document.getElementById('typer-lives');
    if(se) se.textContent='🏆 '+this.score;
    if(le){
      let h='';
      for(let i=0;i<3;i++) h+=`<span style="color:${i<this.lives?'#ff3d5a':'#333'}">\u2665</span>`;
      le.innerHTML=h;
    }
  },

  loseLifeAnim(){
    // Big heart pulse
    const le=document.getElementById('typer-lives');
    if(le){
      le.style.transition='none';
      le.style.transform='scale(2.5)';
      le.style.filter='brightness(3) drop-shadow(0 0 12px #ff0000)';
      setTimeout(()=>{le.style.transition='transform 0.6s ease-out, filter 0.6s ease-out';le.style.transform='scale(1)';le.style.filter='';},60);
    }
    // Full-screen red flash overlay
    const flash=document.getElementById('typer-flash');
    flash.style.transition='none';
    flash.style.background='radial-gradient(circle,rgba(255,0,0,0.5) 0%,rgba(255,0,0,0.3) 50%,rgba(255,0,0,0) 100%)';
    flash.style.opacity='1';
    setTimeout(()=>{flash.style.transition='opacity 0.8s ease-out';flash.style.opacity='0';},30);
    // Heavy screen shake
    const cv=this.canvas;
    if(cv){
      cv.animate([
        {transform:'translate(0,0)'},
        {transform:'translate(-12px,8px)'},
        {transform:'translate(10px,-6px)'},
        {transform:'translate(-8px,10px)'},
        {transform:'translate(8px,-4px)'},
        {transform:'translate(-4px,6px)'},
        {transform:'translate(4px,-2px)'},
        {transform:'translate(0,0)'}
      ],{duration:500,easing:'ease-out'});
    }
    // Shake HUD too
    const hud=document.getElementById('typer-hud');
    if(hud){
      hud.animate([
        {transform:'translateX(0)'},
        {transform:'translateX(-10px)'},
        {transform:'translateX(10px)'},
        {transform:'translateX(-8px)'},
        {transform:'translateX(8px)'},
        {transform:'translateX(-4px)'},
        {transform:'translateX(0)'}
      ],{duration:400,easing:'ease-out'});
    }
  },

  saveHighscore(){
    if(!game.state.lessonProgress[this.lessonId]) return;
    const prev = game.state.lessonProgress[this.lessonId].gameHighscore||0;
    if(this.score>prev){
      game.state.lessonProgress[this.lessonId].gameHighscore=this.score;
      save();
    }
  },

  tick(){
    if(!this.active) return;
    const now=performance.now();
    const dt=Math.min(now-this.lastTime,50);
    this.lastTime=now;
    this.update(dt);
    this.render();
    this.updateHUD();
    this.animId=requestAnimationFrame(()=>this.tick());
  },

  selectWord(){
    const pool=this.wordPool;
    for(let i=0;i<30;i++){
      const w=pool[Math.floor(Math.random()*pool.length)];
      if(!this.usedFirstLetters.has(w[0].toLowerCase())) return w;
    }
    return pool[Math.floor(Math.random()*pool.length)];
  },

  spawnShip(){
    if(this.wordsLeft<=0||this.ships.length>=Math.min(4,2+Math.floor(this.round/3))) return;
    const word=this.selectWord();
    this.usedFirstLetters.add(word[0].toLowerCase());
    const w=Math.max(40,word.length*14+20);
    this.ships.push({
      word, x:Math.random()*(this.W-w-100)+w/2+50, y:-20,
      w, h:30+Math.min(word.length*2,20)
    });
    this.wordsLeft--;
  },

  handleTyping(key){
    if(!this.currentTarget){
      // Lock onto ship whose word starts with this key
      for(const ship of this.ships){
        if(ship.word[0]===key){
          this.currentTarget=ship;
          this.typedWord=key;
          this.fireLaser(ship);
          if(this.typedWord.length===ship.word.length) this.destroyShip(ship);
          return;
        }
      }
      // Miss — fire straight up
      this.fireMiss();
    } else {
      const next=this.currentTarget.word[this.typedWord.length];
      if(key===next){
        this.typedWord+=key;
        this.fireLaser(this.currentTarget);
        if(this.typedWord.length===this.currentTarget.word.length) this.destroyShip(this.currentTarget);
      } else {
        // Wrong letter — fire straight up, lose lock
        this.fireMiss();
        this.currentTarget=null;
        this.typedWord='';
      }
    }
  },

  fireMiss(){
    const s=0.6*40;
    const noseDist=s*1.2;
    const sx=this.W/2+Math.sin(this.rocketAngle)*noseDist;
    const sy=(this.H-45)-Math.cos(this.rocketAngle)*noseDist;
    this.lasers.push({sx, sy, tx:this.W/2, ty:-20, progress:0, miss:true});
  },

  fireLaser(ship){
    // Laser originates from rocket nose (rotated)
    const s=0.6*40;
    const noseDist=s*1.2;
    const sx=this.W/2+Math.sin(this.rocketAngle)*noseDist;
    const sy=(this.H-45)-Math.cos(this.rocketAngle)*noseDist;
    this.lasers.push({
      sx, sy,
      tx:ship.x, ty:ship.y,
      progress:0
    });
  },

  destroyShip(ship){
    const idx=this.ships.indexOf(ship);
    if(idx!==-1) this.ships.splice(idx,1);
    this.usedFirstLetters.delete(ship.word[0].toLowerCase());
    this.explosions.push({x:ship.x,y:ship.y,r:15+ship.word.length*4,t:0,d:30});
    this.score+=ship.word.length*10;
    this.currentTarget=null;
    this.typedWord='';
    // Round check
    if(this.wordsLeft<=0&&this.ships.length===0) this.nextRound();
  },

  nextRound(){
    this.round++;
    this.wordsLeft=8;
    this.spawnInterval=Math.max(800,2200-this.round*150);
    this.usedFirstLetters.clear();
    this.spawnTimer=1500; // brief pause
  },

  update(dt){
    if(this.gameOver) return;
    // Stars
    this.stars.forEach(s=>{s.y+=s.sp*dt/16;if(s.y>this.H){s.y=0;s.x=Math.random()*this.W;}});
    // Spawn timer
    this.spawnTimer-=dt;
    if(this.spawnTimer<=0){this.spawnShip();this.spawnTimer=this.spawnInterval;}
    // Ships move down
    const speed=(0.5+this.round*0.08)*dt/16;
    for(let i=this.ships.length-1;i>=0;i--){
      const s=this.ships[i];
      s.y+=speed;
      if(s.y>this.H-60){
        this.explosions.push({x:s.x,y:s.y,r:25+s.word.length*3,t:0,d:40});
        this.usedFirstLetters.delete(s.word[0].toLowerCase());
        this.ships.splice(i,1);
        if(this.currentTarget===s){this.currentTarget=null;this.typedWord='';}
        this.lives--;
        this.loseLifeAnim();
        if(this.lives<=0){this.gameOver=true;this.saveHighscore();}
        if(this.wordsLeft<=0&&this.ships.length===0&&!this.gameOver) this.nextRound();
      }
    }
    // Rocket rotation toward current target
    if(this.currentTarget){
      const dx=this.currentTarget.x-this.W/2;
      const dy=this.currentTarget.y-(this.H-45);
      this.targetAngle=Math.atan2(dx,-(dy));
    } else {
      this.targetAngle=0;
    }
    // Smooth rotation
    let diff=this.targetAngle-this.rocketAngle;
    while(diff>Math.PI) diff-=Math.PI*2;
    while(diff<-Math.PI) diff+=Math.PI*2;
    this.rocketAngle+=diff*Math.min(1,0.15*dt/16);

    // Lasers
    this.lasers=this.lasers.filter(l=>{l.progress+=0.12*dt/16;return l.progress<1;});
    // Explosions
    this.explosions=this.explosions.filter(e=>{e.t+=dt/16;return e.t<e.d;});
  },

  render(){
    const c=this.ctx, W=this.W, H=this.H;
    c.fillStyle='#03080f';
    c.fillRect(0,0,W,H);

    // Stars
    c.fillStyle='#fff';
    this.stars.forEach(s=>{c.globalAlpha=0.5;c.beginPath();c.arc(s.x,s.y,s.s,0,Math.PI*2);c.fill();});
    c.globalAlpha=1;

    // Thruster flame (drawn first so it's behind the rocket)
    const px=W/2, py=H-45;
    if(!this.gameOver){
      c.save();
      c.translate(px,py);
      c.rotate(this.rocketAngle);
      const fs=0.6*40;
      const flicker=Math.random()*0.3;
      const flameH=fs*0.4+flicker*fs*0.3;
      const fgrad=c.createLinearGradient(0,fs*0.6,0,fs*0.6+flameH);
      fgrad.addColorStop(0,'#ffcc00');
      fgrad.addColorStop(0.5,'#ff6600');
      fgrad.addColorStop(1,'rgba(255,0,0,0)');
      c.fillStyle=fgrad;
      c.beginPath();
      c.moveTo(-fs*0.2,fs*0.6);
      c.quadraticCurveTo(0,fs*0.6+flameH,fs*0.2,fs*0.6);
      c.closePath();c.fill();
      c.restore();
    }

    // Player rocket (same design as LaunchAnimator)
    this.drawPlayerRocket(c, px, py, 0.6, this.rocketAngle);

    // Lasers
    c.lineWidth=2;
    this.lasers.forEach(l=>{
      const cx=l.sx+(l.tx-l.sx)*l.progress;
      const cy=l.sy+(l.ty-l.sy)*l.progress;
      const col=l.miss?'#ff3d5a':'#00e676';
      c.strokeStyle=col;
      c.beginPath();c.moveTo(l.sx,l.sy);c.lineTo(cx,cy);c.stroke();
      c.fillStyle=col;
      c.beginPath();c.arc(cx,cy,3,0,Math.PI*2);c.fill();
    });

    // Enemy ships
    this.ships.forEach(ship=>{
      // Color by length
      let col='#8E1616';
      if(ship.word.length>=4) col='#843C00';
      if(ship.word.length>=6) col='#311B92';
      // Targeted highlight
      if(ship===this.currentTarget){
        c.strokeStyle='#00e676';c.lineWidth=2;
        c.strokeRect(ship.x-ship.w/2-4,ship.y-ship.h/2-4,ship.w+8,ship.h+8);
      }
      // Ship body
      c.fillStyle=col;
      c.beginPath();
      c.moveTo(ship.x,ship.y-ship.h/2);
      c.lineTo(ship.x-ship.w/2,ship.y);
      c.lineTo(ship.x-ship.w/2,ship.y+ship.h/2);
      c.lineTo(ship.x+ship.w/2,ship.y+ship.h/2);
      c.lineTo(ship.x+ship.w/2,ship.y);
      c.closePath();c.fill();
      // Word
      c.font='bold 18px Nunito,sans-serif';
      c.textAlign='center';c.textBaseline='middle';
      if(ship===this.currentTarget&&this.typedWord.length>0){
        const typed=ship.word.substring(0,this.typedWord.length);
        const rest=ship.word.substring(this.typedWord.length);
        const tw=c.measureText(typed).width;
        const fw=c.measureText(ship.word).width;
        c.fillStyle='#00e676';
        c.fillText(typed,ship.x-(fw-tw)/2,ship.y);
        c.fillStyle='#fff';
        c.fillText(rest,ship.x+tw/2,ship.y);
      } else {
        c.fillStyle='#fff';
        c.fillText(ship.word,ship.x,ship.y);
      }
    });

    // Explosions
    this.explosions.forEach(e=>{
      const p=e.t/e.d;
      const r=e.r*Math.sin(p*Math.PI);
      if(r<=0) return;
      const grad=c.createRadialGradient(e.x,e.y,0,e.x,e.y,r);
      grad.addColorStop(0,'rgba(255,255,255,0.8)');
      grad.addColorStop(0.4,'rgba(255,200,0,0.7)');
      grad.addColorStop(0.7,'rgba(255,100,0,0.5)');
      grad.addColorStop(1,'rgba(255,0,0,0)');
      c.fillStyle=grad;
      c.beginPath();c.arc(e.x,e.y,r,0,Math.PI*2);c.fill();
    });

    // Game over
    if(this.gameOver){
      c.fillStyle='rgba(0,0,0,0.65)';
      c.fillRect(0,H*0.25,W,H*0.45);
      c.textAlign='center';c.textBaseline='middle';
      c.fillStyle='#ff3d5a';
      c.font='bold 36px Orbitron,sans-serif';
      c.fillText('GAME OVER',W/2,H*0.35);
      c.fillStyle='#ffd600';
      c.font='bold 22px Nunito,sans-serif';
      c.fillText(`Punkte: ${this.score}`,W/2,H*0.43);
      const oldHS=game.state.lessonProgress[this.lessonId]?.gameHighscore||0;
      if(this.score>=oldHS&&this.score>0){
        c.fillStyle='#00e676';
        c.font='bold 18px Nunito,sans-serif';
        c.fillText('🏆 NEUER HIGHSCORE!',W/2,H*0.50);
      }
      c.fillStyle='#cce8ff';
      c.font='14px Nunito,sans-serif';
      c.fillText('Drücke Enter für Zurück',W/2,H*0.58);
    }
  },

  drawPlayerRocket(c, x, y, scale, angle){
    const s = scale * 40;
    c.save();
    c.translate(x, y);
    c.rotate(angle);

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

    c.restore();
  }
};

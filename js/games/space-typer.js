// Space Typer: Wörter auf Raumschiffen abtippen, bevor sie unten ankommen
import { game, save } from '../core/game.js';
import { fitCanvas } from '../ui/canvas.js';
import { drawRocket } from './rocket.js';
import { gameWords } from '../core/typing.js';

// Farben wie im übrigen Spiel (css/base.css): Nacht, Papier, Signal. Die Schiffe tragen die Farben der Zeichnungen.
const NIGHT = '#0d1230', PAPER = '#f5f6f8', INK = '#0f1424', DONE = '#8b92a5', DIM = '#aab1c8', SIGNAL = '#ff6a3d', STEEL = '#8b92a5';
const ORANGE = '#ff4b12', YELLOW = '#ffc21a', BLUE = '#7e9bef';
const FONT = '500 20px "IBM Plex Mono",monospace';
const HUD = 56;        // Höhe der Kopfzeile (3.5rem) in Einheiten der Leinwand
const START = -20;     // Von hier aus ist die Flugzeit gerechnet, auch wenn das Schiff erst unter der Kopfzeile erscheint

export const SpaceTyper = {
  canvas:null, ctx:null, active:false, animId:null,
  lessonId:0, wordPool:[],
  score:0, lives:3, round:1, wordsLeft:0, gameOver:false,
  ships:[], lasers:[], explosions:[], stars:[],
  currentTarget:null, typedWord:'',
  usedFirstLetters:null,
  spawnTimer:0, spawnInterval:2200,
  W:0, H:0,
  rocketAngle:0, // 0 zeigt nach oben
  targetAngle:0,
  check:null,    // Fingercheck: schon gedrückte Heimtasten, null = das Spiel läuft
  hit:0,         // > 0: gerade ist ein Schiff unten angekommen, die Linie leuchtet

  start(lessonId, onQuit){
    this.onQuit = onQuit;
    this.lessonId = lessonId;
    this.wordPool = gameWords(lessonId, game.player.spelling);
    this.canvas = document.getElementById('play-canvas');
    this.ctx = this.canvas.getContext('2d');
    Object.assign(this, fitCanvas(this.canvas));
    this.score = 0; this.lives = 3; this.round = 1; this.gameOver = false;
    this.wordsLeft = 8;
    this.ships = []; this.lasers = []; this.explosions = [];
    this.currentTarget = null; this.typedWord = '';
    this.usedFirstLetters = new Set();
    this.spawnTimer = 0; this.spawnInterval = 2200;
    this.rocketAngle = 0; this.targetAngle = 0; this.hit = 0;
    this.stars = Array.from({length:100}, () => ({x:Math.random()*this.W, y:Math.random()*this.H, s:Math.random()*1.2+.4, sp:Math.random()*.3+.1}));

    this.active = true;
    this._onKey = e => {
      if(!this.active) return;
      if(e.key==='Escape' || (this.gameOver && e.key==='Enter')){ this.quit(); return; }
      if(this.gameOver || e.ctrlKey || e.metaKey) return;
      const key = e.key;
      if(this.check){ e.preventDefault(); if(!e.repeat) this.pressHome(key.toLowerCase()); return; }
      if(!/^[a-zA-ZäöüßÄÖÜ0-9,.\-!?:; ]$/.test(key)) return;
      e.preventDefault();
      this.handleTyping(key);
    };
    window.addEventListener('keydown',this._onKey);

    document.getElementById('play-ui').innerHTML = `
      <div id="typer-hud">
        <span id="typer-score"></span>
        <span id="typer-lives"></span>
        <span id="typer-lesson">Tippe die Wörter, bevor die Schiffe unten sind!</span>
        <button class="btn btn-secondary btn-sm" data-action="quit-typer">Beenden (Esc)</button>
      </div>`;
    this.check = new Set();
    this.showCheck();
    this.hudKey = '';
    this.updateHUD();
    this.lastTime = performance.now();
    this.tick();
  },

  // Zuerst die Finger auf F und J, wie in der Lektion: Erst dann kommen die Schiffe
  showCheck(){
    const left = ['f','j'].filter(k => !this.check.has(k)).map(k => k.toUpperCase());
    let el = document.getElementById('typer-check');
    if(!el){
      el = Object.assign(document.createElement('div'),{id:'typer-check', className:'typer-result finger-check'});
      el.setAttribute('role','status');
      document.getElementById('play-ui').append(el);
    }
    el.innerHTML = `<h2>${!left.length ? "Los geht's!" : left.length===1 ? `Gut! Drücke jetzt noch ${left[0]}` : 'Drücke F und J, dann geht es los'}</h2>
      <div>${['f','j'].map(k => `<kbd class="${this.check.has(k)?'ok':''}">${k.toUpperCase()}</kbd>`).join('')}</div>
      <p>Lege die Zeigefinger auf F und J. Dort spürst du kleine Noppen. Die Schiffe warten, bis du bereit bist.</p>`;
  },
  pressHome(key){
    if(this.check.size===2 || key!=='f' && key!=='j') return;
    this.check.add(key);
    this.showCheck();
    if(this.check.size===2) this.startTimer = setTimeout(() => { document.getElementById('typer-check')?.remove(); this.check = null; }, 500);
  },

  quit(){
    this.saveHighscore();
    const p = game.state.lessonProgress[this.lessonId];
    if(p){ p.gamePlayed = true; save(); }
    this.onQuit();
  },

  stop(){
    this.active = false;
    clearTimeout(this.startTimer);
    if(this.animId) cancelAnimationFrame(this.animId);
    this.animId = null;
    if(this._onKey) window.removeEventListener('keydown',this._onKey);
  },

  // Nur schreiben, wenn sich etwas geändert hat
  updateHUD(){
    const key = `${this.score}/${this.lives}`;
    if(key===this.hudKey) return;
    this.hudKey = key;
    const score = document.getElementById('typer-score'), lives = document.getElementById('typer-lives');
    if(score) score.textContent = `${this.score} Punkte`;
    if(lives){
      lives.setAttribute('aria-label', `${this.lives} von 3 Leben`);
      lives.innerHTML = [0,1,2].map(i => `<i class="i i-rocket ${i<this.lives?'':'lost'}"></i>`).join('');
    }
  },

  saveHighscore(){
    if(!game.state.lessonProgress[this.lessonId]) return;
    const prev = game.state.lessonProgress[this.lessonId].gameHighscore||0;
    if(this.score>prev){
      game.state.lessonProgress[this.lessonId].gameHighscore = this.score;
      save();
    }
  },

  // Schlussbild als Tafel, wie nach einem Flug
  showEnd(){
    const best = game.state.lessonProgress[this.lessonId]?.gameHighscore||0;
    const el = document.createElement('div');
    el.className = 'typer-result';
    el.innerHTML = `<h2>Geschafft für heute!</h2><p class="typer-points"><b>${this.score}</b> Punkte</p>
      ${this.score>=best && this.score>0?'<p class="typer-record">Neuer Rekord!</p>':best?`<p>Dein Rekord: ${best} Punkte</p>`:''}
      <div class="btn-line"><button class="btn btn-green" data-action="quit-typer">Zurück (Enter)</button></div>`;
    document.getElementById('play-ui').append(el);
  },

  tick(){
    if(!this.active) return;
    const now = performance.now();
    const dt = Math.min(now-this.lastTime,50);
    this.lastTime = now;
    this.update(dt);
    this.render();
    this.updateHUD();
    this.animId = requestAnimationFrame(() => this.tick());
  },

  selectWord(){
    const pool = this.wordPool;
    for(let i=0;i<30;i++){
      const w = pool[Math.floor(Math.random()*pool.length)];
      if(!this.usedFirstLetters.has(w[0].toLowerCase())) return w;
    }
    return pool[Math.floor(Math.random()*pool.length)];
  },

  spawnShip(){
    if(this.wordsLeft<=0 || this.ships.length>=Math.min(4,2+Math.floor(this.round/3))) return;
    const word = this.selectWord();
    this.usedFirstLetters.add(word[0].toLowerCase());
    const w = Math.max(56,word.length*16+32), h = 40+Math.min(word.length*2,12);
    // Das Schiff erscheint gleich unter der Kopfzeile. Es fliegt die kürzere Strecke entsprechend langsamer:
    // Bis unten bleibt genau so viel Zeit, wie wenn es oben ausserhalb des Bildes gestartet wäre.
    const y = HUD+24+h/2, end = this.H-60;
    this.ships.push({word, x:Math.random()*(this.W-w-100)+w/2+50, y, w, h, pace:(end-y)/(end-START), age:0});
    this.wordsLeft--;
  },

  handleTyping(key){
    if(!this.currentTarget){
      // Das Schiff anpeilen, dessen Wort mit dieser Taste beginnt
      for(const ship of this.ships){
        if(ship.word[0]===key){
          this.currentTarget = ship;
          this.typedWord = key;
          this.fireLaser(ship);
          if(this.typedWord.length===ship.word.length) this.destroyShip(ship);
          return;
        }
      }
      this.fireMiss();
    } else {
      const next = this.currentTarget.word[this.typedWord.length];
      if(key===next){
        this.typedWord += key;
        this.fireLaser(this.currentTarget);
        if(this.typedWord.length===this.currentTarget.word.length) this.destroyShip(this.currentTarget);
      } else {
        // Falscher Buchstabe: Schuss geht daneben, das Ziel ist verloren
        this.fireMiss();
        this.currentTarget = null;
        this.typedWord = '';
      }
    }
  },

  // Der Schuss kommt aus der Spitze der gedrehten Rakete
  nose(){
    const d = .6*40*1.2;
    return {sx:this.W/2+Math.sin(this.rocketAngle)*d, sy:(this.H-45)-Math.cos(this.rocketAngle)*d};
  },
  fireMiss(){ this.lasers.push({...this.nose(), tx:this.W/2, ty:-20, progress:0, miss:true}); },
  fireLaser(ship){ this.lasers.push({...this.nose(), tx:ship.x, ty:ship.y, progress:0}); },

  destroyShip(ship){
    const idx = this.ships.indexOf(ship);
    if(idx!==-1) this.ships.splice(idx,1);
    this.usedFirstLetters.delete(ship.word[0].toLowerCase());
    this.explosions.push({x:ship.x, y:ship.y, r:15+ship.word.length*4, t:0, d:30});
    this.score += ship.word.length*10;
    this.currentTarget = null;
    this.typedWord = '';
    if(this.wordsLeft<=0 && this.ships.length===0) this.nextRound();
  },

  nextRound(){
    this.round++;
    this.wordsLeft = 8;
    this.spawnInterval = Math.max(800,2200-this.round*150);
    this.usedFirstLetters.clear();
    this.spawnTimer = 1500; // kurze Pause
  },

  update(dt){
    if(this.gameOver) return;
    this.stars.forEach(s => { s.y += s.sp*dt/16; if(s.y>this.H){ s.y = 0; s.x = Math.random()*this.W; } });
    if(this.check) return;
    this.hit = Math.max(0,this.hit-dt);
    this.spawnTimer -= dt;
    if(this.spawnTimer<=0){ this.spawnShip(); this.spawnTimer = this.spawnInterval; }
    const speed = (0.5+this.round*0.08)*dt/16;
    for(let i=this.ships.length-1;i>=0;i--){
      const s = this.ships[i];
      s.y += speed*s.pace;
      s.age += dt;
      if(s.y>this.H-60){
        this.explosions.push({x:s.x, y:s.y, r:25+s.word.length*3, t:0, d:40});
        this.usedFirstLetters.delete(s.word[0].toLowerCase());
        this.ships.splice(i,1);
        if(this.currentTarget===s){ this.currentTarget = null; this.typedWord = ''; }
        this.lives--;
        this.hit = 600;
        if(this.lives<=0){ this.gameOver = true; this.saveHighscore(); this.showEnd(); }
        if(this.wordsLeft<=0 && this.ships.length===0 && !this.gameOver) this.nextRound();
      }
    }
    // Die Rakete dreht sich zum Ziel
    if(this.currentTarget){
      const dx = this.currentTarget.x-this.W/2;
      const dy = this.currentTarget.y-(this.H-45);
      this.targetAngle = Math.atan2(dx,-dy);
    } else {
      this.targetAngle = 0;
    }
    let diff = this.targetAngle-this.rocketAngle;
    while(diff>Math.PI) diff -= Math.PI*2;
    while(diff<-Math.PI) diff += Math.PI*2;
    this.rocketAngle += diff*Math.min(1,0.15*dt/16);

    this.lasers = this.lasers.filter(l => { l.progress += 0.12*dt/16; return l.progress<1; });
    this.explosions = this.explosions.filter(e => { e.t += dt/16; return e.t<e.d; });
  },

  // Ein Schiff fliegt mit der Nase nach unten: oben zwei Düsen, in der Mitte das Wort auf hellem Rumpf
  drawShip(c, ship){
    const target = ship===this.currentTarget, l = ship.x-ship.w/2, top = ship.y-ship.h/2, r = l+ship.w, bottom = top+ship.h;
    const color = ship.word.length>=6 ? BLUE : ship.word.length>=4 ? YELLOW : ORANGE;
    c.globalAlpha = Math.min(1,ship.age/250);
    c.fillStyle = STEEL;
    for(const x of [l+ship.w*.26, r-ship.w*.26]){ c.beginPath(); c.moveTo(x-7,top); c.lineTo(x-4,top-9); c.lineTo(x+4,top-9); c.lineTo(x+7,top); c.fill(); }
    c.fillStyle = color;
    c.beginPath(); c.moveTo(l+10,bottom); c.lineTo(r-10,bottom); c.lineTo(r-24,bottom+11); c.lineTo(l+24,bottom+11); c.fill();
    c.fillStyle = PAPER;
    c.beginPath(); c.roundRect(l,top,ship.w,ship.h,5); c.fill();
    if(target){
      c.strokeStyle = SIGNAL; c.lineWidth = 2;
      c.beginPath(); c.roundRect(l-6,top-15,ship.w+12,ship.h+32,8); c.stroke();
    }
    // Getippt ist grau, das nächste Zeichen steht im Blockcursor wie in der Lektion
    c.font = FONT; c.textAlign = 'left'; c.textBaseline = 'middle';
    const cw = c.measureText('m').width, done = target ? this.typedWord.length : 0;
    let x = ship.x-cw*ship.word.length/2;
    [...ship.word].forEach((ch,i) => {
      if(target && i===done){ c.fillStyle = INK; c.fillRect(x-1,ship.y-14,cw+2,28); }
      c.fillStyle = i<done ? DONE : target && i===done ? PAPER : INK;
      c.fillText(ch,x,ship.y+1);
      x += cw;
    });
    c.globalAlpha = 1;
  },

  render(){
    const c = this.ctx, W = this.W, H = this.H;
    c.fillStyle = NIGHT;
    c.fillRect(0,0,W,H);
    c.fillStyle = DIM;
    c.globalAlpha = .6;
    this.stars.forEach(s => { c.beginPath(); c.arc(s.x,s.y,s.s,0,7); c.fill(); });
    c.globalAlpha = 1;

    // Bis hierher dürfen die Schiffe kommen
    c.strokeStyle = this.hit ? SIGNAL : 'rgba(245,246,248,.18)';
    c.lineWidth = this.hit ? 2 : 1;
    c.beginPath(); c.moveTo(0,H-60); c.lineTo(W,H-60); c.stroke();

    drawRocket(c, W/2, H-45, .8, {angle:this.rocketAngle, flame:!this.gameOver});

    c.lineWidth = 1.5;
    this.lasers.forEach(l => {
      const x = l.sx+(l.tx-l.sx)*l.progress, y = l.sy+(l.ty-l.sy)*l.progress;
      c.strokeStyle = c.fillStyle = l.miss ? SIGNAL : PAPER;
      c.beginPath(); c.moveTo(l.sx,l.sy); c.lineTo(x,y); c.stroke();
      c.beginPath(); c.arc(x,y,2.5,0,7); c.fill();
    });

    this.ships.forEach(ship => this.drawShip(c,ship));

    // Treffer: ein gezackter Stern, wie beim Flug
    this.explosions.forEach(e => {
      const r = e.r*Math.sin(e.t/e.d*Math.PI);
      if(r<=0) return;
      for(const [size,color] of [[r,ORANGE],[r*.55,YELLOW]]){
        c.fillStyle = color; c.beginPath();
        for(let i=0; i<18; i++){ const a = i*Math.PI/9, d = i%2 ? size*.55 : size; c.lineTo(e.x+Math.cos(a)*d, e.y+Math.sin(a)*d); }
        c.fill();
      }
    });
  }
};

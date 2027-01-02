// Regeln der Tippspiele ohne DOM. dt in Sekunden. Läuft auch in Node (siehe tests/typed.test.js).
//
// Gemeinsam: press(zeichen) → true (richtig) oder false (daneben). Weiter geht es erst mit der richtigen Taste.
// over, success, failReason, failTip, elapsed, accuracy wie bei den Flügen.
import { CHUTE } from './text.js';
import { ImpactSim } from '../dart/sim.js';

class TypedSim {
  constructor(cfg, {pace=10, rnd=Math.random}={}){
    Object.assign(this, {cfg, pace, rnd, elapsed:0, hits:0, misses:0, over:false, success:false, failReason:'', failTip:''});
  }
  get accuracy(){ const n = this.hits+this.misses; return n ? Math.round(this.hits/n*100) : 100; }
  count(ok){ ok ? this.hits++ : this.misses++; return ok; }
  win(){ this.over = this.success = true; }
  fail(reason, tip){ this.over = true; this.failReason = reason; this.failTip = tip; }
  // Die Uhr startet mit dem ersten Tastendruck, damit man in Ruhe schauen kann
  get started(){ return this.hits+this.misses>0; }
}

class LineSim extends TypedSim {
  constructor(cfg, opts){ super(cfg,opts); this.text = opts.text; this.pos = 0; }
  get next(){ return this.text[this.pos]; }
  get progress(){ return this.pos/this.text.length; }
}

// ── Funkspruch: Jedes Zeichen klärt ein Stück Bild, Fehler schwächen das Signal ──
export const SIGNAL = {start:60, hit:1.5, miss:7};
export class RadioSim extends LineSim {
  constructor(cfg, opts){ super(cfg,opts); this.signal = SIGNAL.start; this.noisy = new Set(); }   // noisy: Stellen mit Fehler bleiben verrauscht
  press(key){
    if(this.over) return null;
    const ok = this.count(key===this.next);
    this.signal = Math.max(0, Math.min(100, this.signal+(ok?SIGNAL.hit:-SIGNAL.miss)));
    if(ok) this.pos++; else this.noisy.add(this.pos);
    if(this.pos>=this.text.length) this.win();
    else if(this.signal<=0) this.fail('Der Funk ist abgerissen','Jeder Fehler schwächt das Signal. Tippe langsamer, dafür genau.');
    return ok;
  }
  update(dt){ if(this.started && !this.over) this.elapsed += dt; }
}

// ── Belichtung: Jede richtige Taste sammelt Licht, Fehler wackeln am Teleskop. Keine Zeitnot ──
export const STEADY = {start:70, hit:1.5, miss:7};
export class ExposeSim extends LineSim {
  constructor(cfg, opts){
    super(cfg,{...opts, text:opts.text.join('')});
    this.ends = opts.text.reduce((list,t) => [...list,(list.at(-1)||0)+t.length],[]);
    this.steady = STEADY.start;
  }
  get line(){ const i = this.ends.findIndex(end => this.pos<end), n = i<0 ? this.ends.length-1 : i; return [this.ends[n-1]||0, this.ends[n]]; }
  press(key){
    if(this.over) return null;
    const ok = this.count(key===this.next);
    this.steady = Math.max(0, Math.min(100, this.steady+(ok?STEADY.hit:-STEADY.miss)));
    if(ok && ++this.pos>=this.text.length) this.win();
    else if(this.steady<=0) this.fail('Das Bild ist verwackelt','Jeder Fehler stösst ans Teleskop. Tippe langsamer, dafür genau.');
    return ok;
  }
  update(dt){ if(this.started && !this.over) this.elapsed += dt; }
}

// ── Wettflug: Wer zu langsam tippt, den holt der Sandsturm ein ──
export const STORM = {head:14, share:.62};   // Vorsprung in Zeichen, Anteil am üblichen Tempo
export class RaceSim extends LineSim {
  constructor(cfg, opts){ super(cfg,opts); this.storm = -STORM.head; this.record = opts.record||0; this.stormPace = this.pace*(cfg.share||STORM.share); }
  get lead(){ return this.pos-this.storm; }
  // Wo man beim eigenen Rekord jetzt wäre
  get ghost(){ return this.record ? Math.min(this.text.length, this.elapsed/this.record*this.text.length) : null; }
  press(key){
    if(this.over) return null;
    const ok = this.count(key===this.next);
    if(ok && ++this.pos>=this.text.length) this.win();
    return ok;
  }
  update(dt){
    if(!this.started || this.over) return;
    this.elapsed += dt;
    this.storm += this.stormPace*5/60*dt;
    if(this.lead<=0) this.cfg.burn ? this.fail('Deine Rakete ist verbrannt','Der Sturm ist fast so schnell, wie du sonst tippst. Bleib im Takt, dann schaffst du es.') : this.fail(`Der ${this.cfg.chaser||'Sandsturm'} hat dich eingeholt`,'Bleib im Takt und schau auf den Text, nicht auf die Tasten.');
  }
}

// ── Heimflug: drei Etappen. Fehler kosten Schild, in der Lufthülle auch die Hitze, bis der Fallschirm offen ist ──
export const HOME = {start:70, hit:1.5, miss:7, rest:80, heat:.9};   // rest: so voll ist der Schild nach jeder Etappe mindestens, heat: Anteil am üblichen Tempo
export class HomeSim extends LineSim {
  // text: je Etappe ein Text, in der letzten endet die Hitze nach `chute`
  constructor(cfg, opts){
    super(cfg,{...opts, text:opts.text.join('')});
    this.ends = opts.text.reduce((list,t) => [...list,(list.at(-1)||0)+t.length],[]);
    this.chuteAt = this.text.indexOf(CHUTE)+CHUTE.length;
    this.shield = HOME.start;
  }
  get stage(){ return Math.min(this.ends.length-1, this.ends.findIndex(end => this.pos<end)+(this.pos>=this.text.length?this.ends.length:0)); }
  get line(){ return [this.stage ? this.ends[this.stage-1] : 0, this.ends[this.stage]]; }   // nur diese Etappe wird gezeigt
  get hot(){ return this.stage===2 && this.pos<this.chuteAt; }
  press(key){
    if(this.over) return null;
    const ok = this.count(key===this.next);
    if(ok) this.pos++;
    this.shield = Math.max(0, Math.min(100, this.shield+(ok?HOME.hit:-HOME.miss)));
    if(this.pos>=this.text.length) this.win();
    else if(ok && this.ends.includes(this.pos)) this.shield = Math.max(this.shield,HOME.rest);
    this.check();
    return ok;
  }
  update(dt){
    if(!this.started || this.over) return;
    this.elapsed += dt;
    if(this.hot){ this.shield = Math.max(0, this.shield-this.pace*5/60*HOME.hit*HOME.heat*dt); this.check(); }
  }
  check(){
    if(this.over || this.shield>0) return;
    this.fail('Der Schild ist weg', this.hot ? 'In der Lufthülle wird es heiss. Tippe im Takt weiter, dann kühlt der Schild.' : 'Jeder Fehler kostet Schild. Tippe langsamer, dafür genau.');
  }
}

// ── Asteroidenfeld: Brocken treiben auf die Rakete zu, grosse zerbrechen in zwei kleine ──
export const HIT_AT = .13;
export class AsteroidSim extends TypedSim {
  constructor(cfg, opts){
    super(cfg,opts);
    const byLength = [...opts.words].sort((a,b) => a.length-b.length), cut = f => byLength.slice(...f);
    const n = byLength.length, long = byLength.filter(w => w.length>=5 && w.length<=9), short = byLength.filter(w => w.length<=4);
    this.long = long.length>=8 ? long : cut([Math.floor(n/2)]);
    this.short = short.length>=8 ? short : cut([0,Math.ceil(n/2)]);
    this.slow = Math.min(1.4, Math.max(.6, 12/this.pace));   // wer schneller tippt, hat weniger Zeit
    this.rocks = []; this.target = null; this.spawned = this.broken = 0; this.shields = cfg.shields; this.wait = 0; this.nextId = 1;
    this.events = [];   // {type:'shot'|'miss'|'break'|'hit', rock} für die Zeichnung
    this.spawn();
  }
  get left(){ return this.cfg.count-this.spawned+this.rocks.filter(r => r.big).length; }
  word(list){
    const used = new Set(this.rocks.map(r => r.word[0].toLowerCase()));
    const free = list.filter(w => !used.has(w[0].toLowerCase()));
    return (free.length ? free : list)[Math.floor(this.rnd()*(free.length||list.length))];
  }
  add(rock){ this.rocks.push({id:this.nextId++, typed:0, spin:this.rnd()*6.28, ...rock}); }
  spawn(){
    // Richtung mit dem grössten Abstand zu den anderen, damit sich die Wörter nicht überdecken
    const gap = a => Math.min(7, ...this.rocks.map(r => Math.abs(Math.atan2(Math.sin(a-r.a),Math.cos(a-r.a)))));
    const a = Array.from({length:10}, () => this.rnd()*Math.PI*2).sort((x,y) => gap(y)-gap(x))[0];
    this.add({big:true, a, d:1, speed:1/(50*this.slow), word:this.word(this.long)});
    this.spawned++;
    this.wait = 20*this.slow;
  }
  press(key){
    if(this.over) return null;
    if(!this.target){
      const r = this.rocks.filter(r => r.word[0]===key).sort((a,b) => a.d-b.d)[0];
      if(!r){ this.events.push({type:'miss'}); return this.count(false); }
      this.target = r;
    } else if(this.target.word[this.target.typed]!==key){ this.events.push({type:'miss'}); return this.count(false); }
    const r = this.target;
    r.typed++;
    this.events.push({type:'shot', rock:r});
    if(r.typed>=r.word.length) this.breakRock(r);
    return this.count(true);
  }
  // Rücktaste: Ziel loslassen
  release(){ if(this.target){ this.target.typed = 0; this.target = null; } }
  remove(r){ this.rocks.splice(this.rocks.indexOf(r),1); if(this.target===r) this.target = null; }
  breakRock(r){
    this.remove(r);
    this.events.push({type:'break', rock:r});
    if(r.big){
      this.broken++;
      for(const side of [-1,1]) this.add({big:false, a:r.a+side*.55, d:Math.min(1,r.d+.18), speed:1/(44*this.slow), word:this.word(this.short)});
    }
    this.check();
  }
  check(){
    if(this.over) return;
    if(!this.rocks.length && this.spawned>=this.cfg.count) this.win();
  }
  update(dt){
    if(!this.started || this.over) return;
    this.elapsed += dt;
    for(const r of [...this.rocks]){
      r.d -= r.speed*dt;
      if(r.d>HIT_AT) continue;
      this.remove(r);
      this.shields--;
      this.events.push({type:'hit', rock:r});
      if(this.shields<=0) return this.fail('Die Schilde sind weg','Nimm zuerst die Brocken, die am nächsten sind.');
    }
    this.wait -= dt;
    if(this.spawned<this.cfg.count && (!this.rocks.length || this.wait<=0 && this.rocks.length<4)) this.spawn();
    this.check();
  }
}

// ── Ausbildung: ein Name nach dem anderen. Ist er getippt, erscheint das Bild, und die Uhr steht, bis man weitergeht ──
export const NAME_ERRORS = 5;   // so viele Fehler in einem Namen, dann beginnt er von vorn. Durchfallen kann man nicht.
export class GallerySim extends LineSim {
  constructor(cfg, opts){
    super(cfg,{...opts, text:opts.text.join('')});
    this.ends = opts.text.reduce((list,t) => [...list,(list.at(-1)||0)+t.length],[]);
    Object.assign(this, {index:0, showing:false, wrong:0, restarted:false, peek:!!cfg.quiz});
  }
  get line(){ return [this.ends[this.index-1]||0, this.ends[this.index]]; }
  get next(){ return this.showing ? ' ' : this.text[this.pos]; }
  press(key){
    if(this.over) return null;
    if(this.showing){
      if(key!==' ') return null;
      this.showing = false;
      if(this.index===this.ends.length-1) this.win(); else { this.index++; this.peek = !!this.cfg.quiz; }
      return true;
    }
    const ok = this.count(key===this.next);
    // Quiz: nach einem Fehler sieht man den richtigen Buchstaben. Der erste jedes Namens steht immer da.
    if(this.cfg.quiz){ this.peek = !ok; if(ok) this.pos++; }
    else if(ok) this.pos++;
    else if(++this.wrong>=NAME_ERRORS){ this.pos = this.line[0]; this.wrong = 0; this.restarted = true; }
    if(this.pos>=this.ends[this.index]){ this.showing = true; this.wrong = 0; this.restarted = false; }
    return ok;
  }
  update(dt){ if(this.started && !this.over && !this.showing) this.elapsed += dt; }
}

export const TYPED = {gallery:GallerySim, radio:RadioSim, race:RaceSim, expose:ExposeSim, impact:ImpactSim, asteroids:AsteroidSim, home:HomeSim};

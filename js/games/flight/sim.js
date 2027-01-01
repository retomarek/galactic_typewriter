// Flugphysik ohne DOM. 1 Einheit = 1 m, dt = 1 entspricht 1/60 s. Läuft auch in Node (siehe tests/flight.test.js).

// Halte-Stopps beim Andocken. zone = erlaubter Bereich, max = Tempo zum Halten,
// fail = näher dran ohne Halt: Fehlversuch (0 = hier regelt es die Kollision)
export const STOPS = {
  400:{at:400, zone:[300,500], max:.3,  fail:200},
  220:{at:220, zone:[170,280], max:.2,  fail:140},
  100:{at:100, zone:[75,125],  max:.15, fail:45},
  25: {at:25,  zone:[15,38],   max:.1,  fail:0},
};
export const HOLD_SECONDS = 5;
export const CORRIDOR = 20;       // halbe Breite der Flugbahn in m
export const PORT_X = -15;        // Andock-Punkt links am Ziel
export const NOSE = 6;            // Nase der Kapsel vor ihrem Mittelpunkt
export const LAND_MAX_SPEED = 1.5;
const LAND_START = 1200;

class Sim {
  constructor(flight, rnd=Math.random){
    this.cfg = flight;
    this.rnd = rnd;
    this.keys = {};
    this.elapsed = 0;
    this.emptyTime = 0;
    this.fuel = flight.fuel;
    this.success = this.failed = false;
    this.failReason = this.failTip = '';
  }
  get speed(){ return Math.hypot(this.vx, this.vy); }
  get fuelPct(){ return Math.round(this.fuel/this.cfg.fuel*100); }
  get over(){ return this.success || this.failed; }

  fail(reason, tip, crash=false){
    this.failed = true; this.failReason = reason; this.failTip = tip; this.crashed = crash;
  }
  thrust(key, dvx, dvy, cost, dt){
    if(!this.keys[key] || this.fuel<=0) return;
    this.vx += dvx*dt; this.vy += dvy*dt;
    this.fuel = Math.max(0, this.fuel-cost*dt);
  }
  // Böen, die langsam die Richtung wechseln
  gust(force){ return force*Math.sin(this.elapsed*.7+this.gustPhase); }

  update(dt){
    if(this.over) return;
    if(this.released!==false) this.elapsed += dt/60;   // Landung: Die Uhr läuft erst ab dem Ablösen
    this.step(dt);
  }
}

// ── ANDOCKEN ──────────────────────────────────
export class DockSim extends Sim {
  constructor(flight, rnd){
    super(flight, rnd);
    this.type = 'dock';
    this.stops = flight.stops.map(d => STOPS[d]);
    this.x = -flight.start - this.rnd()*30;
    this.y = (8+this.rnd()*8) * (this.rnd()>.5 ? 1 : -1);
    this.vx = .3+this.rnd()*.4;
    this.vy = 0;
    this.gustPhase = this.rnd()*6;
    this.stopIndex = 0;   // nächster oder aktueller Stopp; = stops.length im Endanflug
    this.holding = false;
    this.holdTime = 0;
    this.auto = 0;        // 0 = selber fliegen, 1 = Autopilot, 2 = Kontakt, 3 = verriegelt
    this.autoTime = 0;
  }
  get noseX(){ return this.x+NOSE; }
  get dist(){ return Math.hypot(this.noseX, this.y); }
  get stop(){ return this.stops[this.stopIndex]; }

  step(dt){
    const d = this.dist, k = this.keys;
    if(this.auto) return this.autopilot(dt);
    const p = d<25 ? .008 : d<100 ? .018 : d<250 ? .025 : .035;
    const q = Math.min(p,.018); // seitlich immer fein
    this.thrust('up',0,-q,.12,dt); this.thrust('down',0,q,.12,dt);
    this.thrust('left',-p,0,.12,dt); this.thrust('right',p,0,.12,dt);
    // Vorwärts gleitet die Kapsel ungebremst (wie im All). Zwei Assistenten helfen:
    // seitliches Abdriften wird gedämpft, und an den Stopps und kurz vor dem Ziel bremst der Computer mit.
    this.vy += this.gust(this.cfg.drift)*dt;
    if(!k.up && !k.down) this.vy *= Math.pow(.96,dt);
    const slowZone = d<70 && this.vx>.2; // kurz vor dem Ziel
    if((this.holding || slowZone) && !k.left && !k.right) this.vx *= Math.pow(.965,dt);
    this.x += this.vx*dt; this.y += this.vy*dt;
    this.check(dt);
  }

  check(dt){
    const d = this.dist, v = this.speed;
    if(Math.abs(this.y)>CORRIDOR)
      return this.fail('Du bist von der Flugbahn abgekommen.', 'Bleib zwischen den gestrichelten Linien. Steuere früh mit ↑ und ↓ dagegen.');

    const s = this.stop;
    if(s){
      if(!this.holding && d<s.at){ this.holding = true; this.holdTime = 0; }
      if(this.holding){
        const calm = v<s.max && d>=s.zone[0] && d<=s.zone[1];
        this.holdTime = Math.max(0, this.holdTime+(calm ? dt/60 : -dt/180));
        if(this.holdTime>=HOLD_SECONDS){ this.holding = false; this.stopIndex++; }
        else if(d<s.fail) return this.fail(`Du bist an Stopp ${this.stopIndex+1} vorbeigeflogen.`, 'Bremse früher mit ← und warte 5 Sekunden.');
      }
    } else {
      const toPort = Math.hypot(this.noseX-PORT_X, this.y);
      if(toPort<10 && v<.15 && Math.abs(this.y)<8){ this.auto = 1; this.autoTime = 0; return; }
    }

    if(d<25 && v>.5) return this.fail('Zu schnell! Du bist ins Ziel gekracht.', 'Ganz nah am Ziel nur kurz antippen, nie lange drücken.', true);
    const atPort = Math.abs(this.noseX-PORT_X)<10 && Math.abs(this.y)<10;
    if(d<12 && !atPort) return this.fail('Du hast das Ziel neben dem Andock-Punkt getroffen.', 'Bleib genau auf der Mittellinie und bremse früher mit ←.', true);
    if(d>this.cfg.start+500) return this.fail('Du bist zu weit weg.', 'Fliege mit → zum Ziel hin.');
    if(this.fuel<=0 && (this.emptyTime += dt/60)>10)
      this.fail('Der Tank ist leer.', 'Tippe die Tasten nur kurz an. Im All gleitest du von allein weiter.');
  }

  autopilot(dt){
    this.autoTime += dt/60;
    if(this.auto===1){
      const dx = PORT_X-this.noseX, dy = -this.y, d = Math.hypot(dx,dy);
      this.vx += (dx/(d||1)*.2-this.vx)*.03*dt; this.vy += (dy/(d||1)*.2-this.vy)*.03*dt;
      this.x += this.vx*dt; this.y += this.vy*dt;
      // nach 12 s in jedem Fall fest: der Autopilot darf nie um den Punkt kreisen
      if(d<2 || this.autoTime>12){ this.auto = 2; this.autoTime = 0; }
    } else {
      this.vx = this.vy = 0; this.x = PORT_X-NOSE; this.y = 0;
      if(this.auto===2 && this.autoTime>=2){ this.auto = 3; this.autoTime = 0; }
      else if(this.auto===3 && this.autoTime>=1.5) this.success = true;
    }
  }
}

// ── LANDEN ────────────────────────────────────
// Der Boden liegt bei y = 0, darüber ist y negativ.
export class LandSim extends Sim {
  constructor(flight, rnd){
    super(flight, rnd);
    this.type = 'land';
    this.orbitVx = -1.2-this.rnd()*.3;
    this.ship = {x:400, y:-LAND_START};        // Mutterschiff
    this.x = 400+(this.rnd()-.5)*60; this.y = -LAND_START+(this.rnd()-.5)*40;
    this.vx = this.orbitVx; this.vy = 0;
    this.gustPhase = this.rnd()*6;
    this.released = false;
    this.pad = {x:-50+this.rnd()*100, w:flight.pad};
    this.terrain = [];
    for(let i=0; i<=160; i++){
      const x = -1200+i*15;
      const onPad = Math.abs(x-this.pad.x)<=this.pad.w/2+8;
      this.terrain.push({x, y:onPad ? 0 : Math.sin(i*.5)*15+Math.sin(i*1.3)*10+Math.sin(i*3.1)*5});
    }
  }
  get alt(){ return Math.max(0,-this.y); }
  get padDx(){ return this.pad.x-this.x; }

  groundAt(x){
    const i = this.terrain.findIndex(p => p.x>x);
    if(i<=0) return 0;
    const a = this.terrain[i-1], b = this.terrain[i];
    return a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x);
  }

  step(dt){
    if(!this.released){
      this.ship.x += this.orbitVx*dt;
      this.thrust('up',0,-.03,.05,dt); this.thrust('down',0,.03,.05,dt);
      this.thrust('left',-.03,0,.05,dt); this.thrust('right',.03,0,.05,dt);
      // Bis zum ersten Tastendruck kreisen beide am Ort: wer zuerst liest, verliert nichts
      if(this.ship.x<250){ this.ship.x += 150; this.x += 150; }
      this.x += this.vx*dt; this.y += this.vy*dt;
      if(Math.hypot(this.x-this.ship.x, this.y-this.ship.y)>50){
        this.released = true; this.vx = this.orbitVx*.5; this.vy = .6;
      }
      return;
    }
    const k = this.keys;
    this.thrust('up',0,-.04,.15,dt);
    this.thrust('left',-.03,0,.08,dt); this.thrust('right',.03,0,.08,dt);
    if(this.cfg.down) this.thrust('down',0,.03,.08,dt);
    this.vy += this.cfg.gravity*dt;
    this.vx += this.gust(this.cfg.wind)*dt;
    this.vx *= Math.pow(.998,dt); this.vy *= Math.pow(.998,dt);
    // Über dem Landefeld hält der Computer die Fähre seitlich ruhig
    if(!k.left && !k.right && Math.abs(this.padDx)<this.pad.w*.35) this.vx *= Math.pow(.95,dt);
    this.x += this.vx*dt; this.y += this.vy*dt;

    const ground = this.groundAt(this.x)-8;
    if(this.y>=ground){
      const v = this.speed;
      this.y = ground;
      this.touchdownSpeed = v;
      this.vx = this.vy = 0;
      if(Math.abs(this.padDx)>this.pad.w/2) this.fail('Du hast das grüne Landefeld verfehlt.', 'Steuere früh mit ← und → zum grünen Landefeld.', true);
      else if(v>=LAND_MAX_SPEED) this.fail(`Zu hart gelandet! Dein Tempo war ${v.toFixed(1)}, erlaubt ist ${LAND_MAX_SPEED}.`, 'Bremse früher mit ↑.', true);
      else this.success = true;
      return;
    }
    if(Math.abs(this.x)>800) this.fail('Du bist zu weit vom Landefeld weggeflogen.', 'Steuere mit ← und → zum grünen Landefeld.');
    else if(this.y<-LAND_START-400) this.fail('Du bist zu hoch hinaus geflogen.', 'Drücke ↑ nur zum Bremsen.');
  }
}

export const createSim = (flight, rnd) => flight.type==='dock' ? new DockSim(flight,rnd) : new LandSim(flight,rnd);

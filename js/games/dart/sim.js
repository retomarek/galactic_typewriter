// Regeln der Mission DART ohne DOM. dt in Sekunden.
//
// x, y:  wo der Asteroid im Kamerabild steht, 0/0 ist das Fadenkreuz, 1 die halbe Bildhöhe (y nach unten)
// d:     Weg bis zum Einschlag, von 1 bis 0
// keys:  {left, right, up, down, boost}. Die Sonde dreht zur gedrückten Seite, der Asteroid wandert darum entgegen.
export const DART = {time:26, boost:1.7, hit:.42, steer:.55, drift:.1};

export class ImpactSim {
  constructor(cfg, {rnd=Math.random}={}){
    const a = rnd()*Math.PI*2;
    Object.assign(this, {cfg, rnd, x:Math.cos(a)*.6, y:Math.sin(a)*.6, vx:0, vy:0, d:1, keys:{}, drift:a, turn:0, elapsed:0, started:false, over:false, success:false, failReason:'', failTip:''});
  }
  get off(){ return Math.hypot(this.x,this.y); }
  get size(){ return .028/(.05+Math.max(0,this.d)*.95); }   // Radius des Asteroiden im Bild, wächst erst ganz am Schluss stark
  get accuracy(){ return Math.max(0, Math.round(100-this.off/DART.hit*25)); }   // 100 % = genau in die Mitte
  // Welche Taste bringt ihn zurück in die Mitte?
  get hint(){
    if(this.off<.07) return null;
    return Math.abs(this.x)>Math.abs(this.y) ? (this.x>0?'right':'left') : (this.y>0?'down':'up');
  }
  update(dt){
    if(this.over) return;
    const k = this.keys;
    // Die Uhr startet mit der ersten Taste, damit man in Ruhe schauen kann
    if(!this.started){ if(!Object.values(k).some(Boolean)) return; this.started = true; }
    const speed = k.boost ? DART.boost : 1;
    this.elapsed += dt; this.d -= dt*speed/DART.time;
    // Der Asteroid kreist und driftet deshalb immer wieder aus der Mitte
    if((this.turn -= dt)<=0){ this.turn = 2+this.rnd()*2; this.drift = Math.atan2(this.y,this.x)+(this.rnd()-.5)*2.2; }
    const go = Math.min(1,dt*6);
    this.vx += (((k.left?1:0)-(k.right?1:0))*DART.steer-this.vx)*go;
    this.vy += (((k.up?1:0)-(k.down?1:0))*DART.steer-this.vy)*go;
    this.x += (this.vx+Math.cos(this.drift)*DART.drift*speed)*dt;
    this.y += (this.vy+Math.sin(this.drift)*DART.drift*speed)*dt;
    const far = this.off/1.1;
    if(far>1){ this.x /= far; this.y /= far; }
    if(this.d>0) return;
    this.d = 0; this.over = true; this.success = this.off<DART.hit;
    if(!this.success) Object.assign(this,{failReason:'DART ist vorbeigeflogen', failTip:'Ist der Asteroid rechts vom Fadenkreuz, drücke →. Ist er oben, drücke ↑. Tippe die Tasten kurz an.'});
  }
}

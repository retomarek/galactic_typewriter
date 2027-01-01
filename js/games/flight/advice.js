// Flug-Hilfe: sagt dem Spieler, welche Taste er jetzt drücken soll. Ohne DOM.
// Liefert {step, goal, tip, key, level, hold}: level 'ok' | 'act' | 'danger', hold = 0..1 oder null
import { HOLD_SECONDS, CORRIDOR } from './sim.js';

const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
// Anflugtempo je nach Abstand: [mindestens, höchstens]
const approach = d => d>250 ? [.5,1.5] : d>130 ? [.35,1] : d>60 ? [.22,.42] : d>32 ? [.12,.3] : [.08,.1];

// Tempo, ab dem die Anzeige rot wird
export function speedLimit(s){
  if(s.type==='dock') return s.auto ? 1 : s.holding ? s.stop.max : s.stop||s.dist>32 ? approach(s.dist)[1]*1.4 : .15;
  return !s.released ? 9 : clamp(.6+s.alt*.006, 1.4, 2.7);
}

export function advise(s, mission){
  return s.type==='dock' ? adviseDock(s, mission) : adviseLand(s, mission);
}

function adviseDock(s, mission){
  const n = s.stops.length, nr = s.stopIndex+1;
  const step = s.stop ? (n===1 ? 'Der Stopp' : `Stopp ${nr} von ${n}`) : 'Letzter Schritt: Andocken';
  if(s.auto===1) return {step, goal:'Der Autopilot steuert jetzt.', tip:'✋ Hände weg von den Tasten!', key:null, level:'ok', hold:null};
  if(s.auto===2) return {step, goal:'Kontakt!', tip:'🔒 Die Haken greifen …', key:null, level:'ok', hold:null};
  if(s.auto===3) return {step, goal:'Fest verriegelt!', tip:'🎉 Geschafft!', key:null, level:'ok', hold:null};

  const d = s.dist, near = d<100;
  let goal, wantVx, max;
  if(s.holding){
    const [lo,hi] = s.stop.zone; max = s.stop.max;
    goal = `Anhalten und ${HOLD_SECONDS} Sekunden warten`;
    wantVx = d<lo+2 ? -max*1.2 : d>hi-2 ? max*1.2 : clamp(s.vx,-max*.5,max*.5); // in der Zone genügt: ruhig sein
  } else {
    const [lo,hi] = approach(d), gate = s.stop ? s.stop.at : 20;
    max = hi*1.4;
    wantVx = Math.min(hi, lo+Math.max(0,d-gate)*.01);
    goal = s.stop ? (n===1 ? 'Fliege zum Stopp' : `Fliege zu Stopp ${nr}`)+' und bleib zwischen den Linien' : 'Gleite ganz langsam zum grünen Andock-Punkt';
  }
  const maxVy = s.holding ? s.stop.max*.5 : near ? .1 : .3;
  const wantVy = Math.abs(s.y)<(near?3:4) ? 0 : clamp(-s.y*.02,-maxVy,maxVy);
  const tol = Math.min(max*.5, near ? .05 : .12);
  const ex = wantVx-s.vx, ey = wantVy-s.vy;
  const offTrack = Math.abs(s.y)>CORRIDOR*.5;

  let key = null;
  if(offTrack && Math.abs(ey)>tol*.5) key = ey>0 ? 'down' : 'up';
  else if(Math.max(Math.abs(ex),Math.abs(ey))>tol) key = Math.abs(ex)>=Math.abs(ey) ? (ex>0?'right':'left') : (ey>0?'down':'up');
  const calm = s.holding && s.speed<s.stop.max && d>=s.stop.zone[0] && d<=s.stop.zone[1];
  if(calm && !offTrack) key = null;

  let tip, level = key ? 'act' : 'ok';
  if(key==='left')       tip = s.vx>0 ? 'Bremsen! Tippe ←' : 'Zu nah! Tippe ← und flieg etwas zurück';
  else if(key==='right') tip = s.vx<-.02 ? 'Du fliegst rückwärts! Tippe →' : 'Tippe → und gleite zum Ziel';
  else if(key==='up')    tip = s.y>1.5 ? 'Du bist zu tief. Tippe ↑' : 'Du sinkst. Tippe kurz ↑';
  else if(key==='down')  tip = s.y<-1.5 ? 'Du bist zu hoch. Tippe ↓' : 'Du steigst. Tippe kurz ↓';
  else if(calm)          tip = `Super, stillhalten! Noch ${Math.max(1,Math.ceil(HOLD_SECONDS-s.holdTime))} s`;
  else                   tip = s.holding ? 'Gut so, gleich stehst du' : 'Gut so! Tasten loslassen und gleiten';
  if(offTrack || (key==='left' && s.speed>max*1.2)) level = 'danger';
  if(s.fuel<=0){ key = null; tip = 'Der Tank ist leer!'; level = 'danger'; }
  return {step, goal, tip, key, level, hold:s.holding ? clamp(s.holdTime/HOLD_SECONDS,0,1) : null};
}

function adviseLand(s){
  if(!s.released) return {step:'Schritt 1 von 3: Ablösen', goal:'Flieg vom Mutterschiff weg', tip:'Halte ↓ gedrückt', key:'down', level:'act', hold:null};
  const {alt, padDx:dx} = s, last = alt<200;
  const step = last ? 'Schritt 3 von 3: Landen' : 'Schritt 2 von 3: Abstieg';
  const goal = last ? 'Setze sanft auf dem grünen Landefeld auf' : 'Sinke langsam und steuere zum grünen Landefeld';
  if(s.fuel<=0) return {step, goal, tip:'Der Tank ist leer!', key:null, level:'danger', hold:null};
  const wantVy = clamp(.2+alt*.006, .25, 1.7);
  const t = alt/Math.max(s.vy,.5)+20;
  const over = Math.abs(dx)<s.pad.w*.25;
  const wantVx = over ? 0 : clamp(dx*.002/(1-Math.pow(.998,t)),-1.2,1.2);
  const ex = wantVx-s.vx;
  let key = null, tip = 'Gut so! Lass dich sinken', level = 'ok';
  if(s.vy>wantVy+(alt<60?.08:.2)){
    key = 'up'; level = s.vy>wantVy*1.6 ? 'danger' : 'act';
    tip = level==='danger' ? 'Zu schnell! Bremse mit ↑' : 'Etwas langsamer: Tippe ↑';
  }
  else if(Math.abs(ex)>(Math.abs(dx)<s.pad.w*.33 ? .3 : .12)){
    key = ex>0 ? 'right' : 'left'; level = 'act';
    tip = over ? (ex>0 ? 'Du treibst nach links. Tippe →' : 'Du treibst nach rechts. Tippe ←') : (ex>0 ? 'Steuere nach rechts: →' : 'Steuere nach links: ←');
  }
  else if(s.cfg.down && alt>60 && s.vy<wantVy*.4){ key = 'down'; tip = 'Zu langsam. Schiebe mit ↓ nach'; level = 'act'; }
  else if(s.vy<-.05) tip = 'Du steigst! Lass ↑ los';
  return {step, goal, tip, key, level, hold:null};
}

// Hände als Strichzeichnung von oben, wie auf einer Sicherheitskarte. Die Nägel tragen die Fingerfarbe der Tastatur.
// Jeder Finger ist ein <g data-f="li">: css färbt ihn mit .on (getönt) oder .bad (rot umrandet), siehe setHands().
import { FINGER_MAP, FINGER_COLORS_CSS as COLORS, NUMPAD_ROWS, NUMPAD_FINGER_MAP } from '../data/keyboard.js';

// Linke Hand, die rechte ist gespiegelt. Pro Finger: Ansatz x/y, Spitze x/y, Breite am Ansatz, an der Spitze
const FINGERS = {p:[56,150,45,88,25,20.5], r:[85,136,79,50,27.5,23], m:[116,130,116,34,28,24], i:[147,136,155,52,28,23.5]};
const THUMB = [157,228,213,168,31,24];
const W = 240, TOP = -22, BOTTOM = 266, CAP = 30;
const n1 = v => Math.round(v*10)/10;

// Punkt im Finger: t = 0 am Ansatz, 1 an der Spitze (Mitte der Kuppe); v = quer, nach rechts positiv
function frame([bx,by,tx,ty,wb,wt]){
  const len = Math.hypot(tx-bx,ty-by), dx = (tx-bx)/len, dy = (ty-by)/len;
  const at = (t, v=0) => `${n1(bx+dx*len*t-dy*v)} ${n1(by+dy*len*t+dx*v)}`;
  return {at, len, w:t => wb+(wt-wb)*t, r:wt/2};
}
// Seiten leicht gewölbt, Kuppe als Halbkreis: von links unten über die Spitze nach rechts unten
function sides(f, from=0){
  const {at, w, r} = frame(f), a = w(from)/2, mid = (from+1)/2, b = w(mid)/2+.5*(1-from);
  return `M${at(from,-a)} Q${at(mid,-b)} ${at(1,-r)} A${r} ${r} 0 0 1 ${at(1,r)} Q${at(mid,b)} ${at(from,a)}`;
}
const nail = (f, long) => { const {at, w, len} = frame(f), nw = w(.9)*.33, n0 = 1-long/len, n1t = 1-2.5/len;
  return `<path class="h-nail" d="M${at(n0,-nw)} L${at(n1t,-nw)} A${n1(nw)} ${n1(nw)} 0 0 1 ${at(n1t,nw)} L${at(n0,nw)} Q${at(n0-2.5/len,0)} ${at(n0,-nw)}Z"/>`; };
const crease = (f, t, part=.27) => { const {at, w, len} = frame(f), a = w(t)*part; return `<path class="h-crease" d="M${at(t,-a)} Q${at(t+3/len,0)} ${at(t,a)}"/>`; };
// Getönte Fläche und kräftiger Rand liegen genau auf dem Umriss; am Ansatz schliesst ein Bogen
const tint = (f, from, round=.09) => { const {at, w} = frame(f); return `<path class="f-fill" d="${sides(f,from)} Q${at(from-round,0)} ${at(from,-w(from)/2)}Z"/><path class="f-edge" d="${sides(f,from)}"/>`; };
const fingerParts = f => tint(f,0)+crease(f,.42)+crease(f,.7)+nail(f,14.5);
const thumbParts = () => tint(THUMB,.36,.16)+crease(THUMB,.6)+nail(THUMB,16);

// Umriss in einem Zug: Handkante, vier Finger mit runden Zwischenräumen, Daumenbogen, Daumen, Ballen. Unten offen.
function outline(){
  const fr = f => frame(f), list = ['p','r','m','i'].map(k => FINGERS[k]), T = fr(THUMB);
  const xy = s => s.split(' ').map(Number);
  const up = f => { const {at, w, r} = fr(f), b = w(.5)/2+.5; return ` Q${at(.5,-b)} ${at(1,-r)} A${r} ${r} 0 0 1 ${at(1,r)} Q${at(.5,b)} ${at(0,w(0)/2)}`; };
  const web = (a, b, drop) => { const A = fr(a), B = fr(b), [ax,ay] = xy(A.at(0,A.w(0)/2)), [bx,by] = xy(B.at(0,-B.w(0)/2));
    return ` C${n1(ax+.3)} ${n1(ay+drop)} ${n1(bx-.3)} ${n1(by+drop)} ${bx} ${by}`; };
  const P = fr(list[0]), I = fr(list[3]);
  return `M55 ${BOTTOM+10} C54 270 44.5 250 42.5 222 C41 200 ${P.at(-.4,-list[0][4]/2)} ${P.at(0,-list[0][4]/2)}`
    +up(list[0])+web(list[0],list[1],6)+up(list[1])+web(list[1],list[2],5)+up(list[2])+web(list[2],list[3],5)+up(list[3])
    +` C${I.at(-.5,I.w(0)/2+1)} ${T.at(.08,-T.w(.08)/2-7)} ${T.at(.36,-T.w(.36)/2)} Q${T.at(.68,-T.w(.68)/2-.5)} ${T.at(1,-T.r)} A${T.r} ${T.r} 0 0 1 ${T.at(1,T.r)} Q${T.at(.5,T.w(.5)/2+1)} ${T.at(.02,T.w(0)/2)}`
    +` C${T.at(-.18,T.w(0)/2+2)} 159 254 158 ${BOTTOM+10}`;
}
const OUTLINE = outline();

// on: Finger, die von Anfang an getönt sind ('li', 'rp', 'thumb' …). keys: {Finger: ['f']} schweben als Taste über der Fingerspitze.
export function renderHandSVG(side, on=[], keys={}){
  const s = side[0], mirror = side==='right' ? ` transform="translate(${W} 0) scale(-1 1)"` : '', mx = x => side==='right' ? W-x : x;
  const fingers = Object.entries(FINGERS).map(([k,f]) => `<g class="finger ${on.includes(s+k)?'on':''}" data-f="${s+k}" style="--f:${COLORS[s+k]}">${fingerParts(f)}</g>`).join('');
  const caps = Object.entries(FINGERS).flatMap(([k,f]) => (keys[s+k]||[]).map((key,n) => {
    const label = key==='Shift' ? 'Shift' : key==='ß' ? key : key.toUpperCase(), w = label.length>1 ? 50 : CAP;
    const tipY = f[3]-f[5]/2, x = Math.max(1,Math.min(W-w-1,mx(f[2])-w/2)), y = tipY-9-CAP-n*(CAP+4);
    return `<path class="h-lead" d="M${mx(f[2])} ${tipY-2} V${y+CAP}"/><g style="--f:${COLORS[s+k]}"><rect class="h-cap" x="${n1(x)}" y="${n1(y)}" width="${w}" height="${CAP}" rx="3"/>
      <text class="h-cap-text" x="${n1(x+w/2)}" y="${n1(y+CAP/2)}" dy=".36em" text-anchor="middle">${label}</text></g>`;
  })).join('');
  return `<svg class="hand" viewBox="0 ${TOP} ${W} ${BOTTOM-TOP}" aria-hidden="true"><g${mirror}><path class="h-skin" d="${OUTLINE}"/>${fingers}
    <g class="finger ${on.includes('thumb')?'on':''}" data-f="thumb">${thumbParts()}</g></g>${caps}</svg>`;
}

// Färbt die Finger aller Hände in einem Element: states = {li:'on', rp:'bad', thumb:'on'}
export function setHands(root, states={}){
  root?.querySelectorAll('.finger').forEach(g => { const st = states[g.dataset.f]; g.classList.toggle('on', st==='on'); g.classList.toggle('bad', st==='bad'); });
}

// Welche Finger die neuen Tasten einer Lektion tippen: {keys, on}
export function lessonFingers(lesson){
  const keys = {};
  const add = (f, k) => { (keys[f] ||= []).push(k); };
  if(lesson.useNumpad) NUMPAD_ROWS.flat().forEach(k => add(NUMPAD_FINGER_MAP[k],k));
  else for(const k of lesson.newKeys||[]){
    if(k==='Shift'){ add('lp',k); add('rp',k); }
    else if(FINGER_MAP[k.toLowerCase()]) add(FINGER_MAP[k.toLowerCase()],k);
  }
  const on = [...Object.keys(keys), ...(lesson.newKeys?.includes(' ') ? ['thumb'] : [])];
  // Über der Fingerspitze ist Platz für eine Taste. Der Nummernblock zeigt seine Tasten selbst.
  return {on, keys:Object.values(keys).some(list => list.length>1) ? {} : keys};
}

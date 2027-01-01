// Hände als Astronautenhandschuhe. Der passende Finger ist farbig, darüber schwebt die Taste, die er tippt.
import { FINGER_MAP, FINGER_COLORS_CSS as COLORS, NUMPAD_ROWS, NUMPAD_FINGER_MAP } from '../data/keyboard.js';

const INK = '#17191c', GLOVE = '#fafbf8', SHADE = '#d3d7d0', ORANGE = '#ff4b12';
// Linke Hand von oben, die rechte ist gespiegelt: [Finger, Ansatz x/y, Spitze x/y, Breite]
const FINGERS = [['p',66,196,34,120,31],['r',94,180,76,74,34],['m',125,176,124,54,35],['i',155,182,172,76,34]];
const THUMB = 'M158 246 Q196 236 222 198';
const PALM = 'M68 202 L94 190 L125 186 L153 192 L164 240 L146 276 H86 L68 244Z';
const CAP = 34;   // Tastenhöhe

const stroke = (d, color, w, cap='round') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round"/>`;
const part = ([,x,y,tx,ty], from, to=1) => `M${x+(tx-x)*from} ${y+(ty-y)*from} L${x+(tx-x)*to} ${y+(ty-y)*to}`;

// active: Liste der farbigen Finger ('li', 'rp', 'thumb' …), null = alle. keys: {Finger: ['f','r']}
export function renderHandSVG(side, active, keys={}, top=20){
  const s = side[0], on = f => active?.includes(f==='thumb' ? f : s+f);
  const shape = (color, more) => FINGERS.map(f => stroke(part(f,0),color,f[5]+more)).join('')+stroke(THUMB,color,38+more)
    +`<path d="${PALM}" fill="${color}" stroke="${color}" stroke-width="${34+more}" stroke-linejoin="round"/>`;
  const cuff = `<rect x="58" y="282" width="116" height="40" rx="9" fill="${ORANGE}" stroke="${INK}" stroke-width="4"/><path d="M58 300 H174" stroke="${INK}" stroke-width="4"/>`;
  const fingers = FINGERS.map(f => {
    const color = COLORS[s+f[0]], lit = on(f[0]);
    return (lit ? stroke(part(f,.22),color,f[5]) : stroke(part(f,.66),active ? SHADE : color,f[5]))
      +[.34,.6].map(t => { const [,x,y,tx,ty,w] = f, px = x+(tx-x)*t, py = y+(ty-y)*t, l = Math.hypot(tx-x,ty-y), nx = (ty-y)/l*w*.3, ny = -(tx-x)/l*w*.3;
        return stroke(`M${px-nx} ${py-ny} Q${px+(tx-x)/l*4} ${py+(ty-y)/l*4} ${px+nx} ${py+ny}`,INK,2.5); }).join('');
  }).join('');
  const thumb = (on('thumb') ? stroke('M184 236 Q206 222 222 198',ORANGE,38) : '')+stroke('M190 217 Q199 222 204 232',INK,2.5);
  const mirror = side==='right' ? 'transform="translate(256 0) scale(-1 1)"' : '', mx = x => side==='right' ? 256-x : x;
  const caps = FINGERS.flatMap(([f,,,tx,ty,w]) => (keys[s+f]||[]).map((k,i,all) => {
    const label = k==='Shift' ? '⇧' : k==='ß' ? k : k.toUpperCase(), y = ty-w/2-12-CAP-(all.length-1-i)*(CAP+8), x = mx(tx)-CAP/2;
    return `<rect x="${x}" y="${y+5}" width="${CAP}" height="${CAP}" rx="7" fill="${INK}"/><rect x="${x}" y="${y}" width="${CAP}" height="${CAP}" rx="7" fill="${COLORS[s+f]}" stroke="${INK}" stroke-width="3"/>
      <text x="${x+CAP/2}" y="${y+CAP/2+7}" text-anchor="middle" font-size="20" font-weight="800" fill="${INK}">${label}</text>`;
  })).join('');
  return `<svg viewBox="0 ${top} 256 ${326-top}" aria-hidden="true"><g ${mirror}>${cuff}${shape(INK,8)}${shape(GLOVE,0)}${fingers}${thumb}
    <path d="M84 214 Q114 200 146 214" fill="none" stroke="${SHADE}" stroke-width="5" stroke-linecap="round"/></g>
    <circle cx="${mx(115)}" cy="246" r="19" fill="${INK}"/><text x="${mx(115)}" y="253" text-anchor="middle" font-size="20" font-weight="800" fill="${GLOVE}">${side==='left'?'L':'R'}</text>${caps}</svg>`;
}

export function renderHandDiagram(lesson){
  const keys = {};
  const add = (f, k) => { (keys[f] ||= []).push(k); };
  if(lesson.useNumpad) NUMPAD_ROWS.flat().forEach(k => add(NUMPAD_FINGER_MAP[k],k));
  else for(const k of lesson.newKeys||[]){
    if(k==='Shift'){ add('lp',k); add('rp',k); }
    else if(FINGER_MAP[k.toLowerCase()]) add(FINGER_MAP[k.toLowerCase()],k);
  }
  const active = [...Object.keys(keys), ...(lesson.newKeys?.includes(' ') ? ['thumb'] : [])];
  // Platz für die höchste Tastenreihe, bei beiden Händen gleich, damit sie auf einer Linie liegen
  const top = Math.min(20, ...FINGERS.flatMap(([f,,,,ty,w]) => ['l','r'].map(s => keys[s+f] ? ty-w/2-16-keys[s+f].length*(CAP+8) : 20)));
  const hand = (side, label) => `<figure class="hand-diagram">${renderHandSVG(side, active.length ? active : null, keys, top)}<figcaption>${label}</figcaption></figure>`;
  return `<div class="hands-wrap">${lesson.useNumpad ? '' : hand('left','Linke Hand')}${hand('right','Rechte Hand')}</div>`;
}

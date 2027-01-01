import { FINGER_MAP, KEYBOARD_ROWS, NUMPAD_ROWS, NUMPAD_FINGER_MAP, NUMBER_ROW, SIGN_FINGERS } from '../data/keyboard.js';
import { LESSONS } from '../data/lessons.js';

export const keyLabel = k => k==='ß' ? k : k.toUpperCase();

function rows(lesson, variant){
  if(lesson.useNumpad) return NUMPAD_ROWS.map(r => r.map(k => k==='.' && variant==='de' ? ',' : k));
  const sharp = variant==='de' && lesson.id>=19;
  if(variant!=='de' && lesson.id>=31) return [[...NUMBER_ROW,'?'], [...KEYBOARD_ROWS[0],'!'], ...KEYBOARD_ROWS.slice(1)];
  return sharp || lesson.id>=29 ? [[...NUMBER_ROW, ...(sharp?['ß']:[])], ...KEYBOARD_ROWS] : KEYBOARD_ROWS;
}
// Der Reihenversatz steht im CSS: mit Zahlenreihe rückt alles eine halbe Taste nach rechts
const ROWS = ['row-num','row-top','row-home','row-bottom'];
const rowClass = (list, i) => list.length===4 && list[0].length<=3 ? '' : ROWS[i+4-list.length];

// Gelernt sind die neuen Tasten aller Lektionen bis zu dieser, in der Reihenfolge von LESSONS. So wächst die Tastatur sichtbar mit.
function knownKeys(lesson){
  const known = new Set(lesson.id>=19 ? ['ß'] : []);
  for(const l of LESSONS){
    for(const k of l.newKeys||[]) known.add(k.toLowerCase());
    if(l.id===lesson.id) break;
  }
  return known;
}

// marks: {taste: 'new' | 'ok' | 'bad'}. Shift heisst beide Shift-Tasten, ShiftL und ShiftR nur eine.
export function keyboardHtml(lesson, variant, marks={}){
  const fingers = lesson.useNumpad ? NUMPAD_FINGER_MAP : {...FINGER_MAP, ...SIGN_FINGERS};
  const home = lesson.useNumpad ? ['5'] : ['f','j'], known = knownKeys(lesson);
  const key = (k, label=k, cls='') => `<div class="key ${fingers[k]?`finger-${fingers[k]}`:''} ${lesson.useNumpad || known.has(k.toLowerCase())?'key-known':''} ${marks[k]?`mark-${marks[k]}`:''} ${home.includes(k)?'key-home':''} ${cls}">${label==='ß'?'<i>ß</i>':label}</div>`;
  const shift = side => `<div class="key key-shift ${side==='ShiftL'?'':'key-shift-r'} ${known.has('shift')?'key-known':''} ${marks[side]||marks.Shift?`mark-${marks[side]||marks.Shift}`:''}">Shift</div>`;
  const list = rows(lesson,variant);
  // Shift steht wie in echt links und rechts in der untersten Buchstabenreihe, zwischen Shift und Y liegt noch die Taste <
  const row = r => r.map(k => key(k,k,lesson.useNumpad && k==='0'?'key-zero':'')).join('');
  const html = lesson.useNumpad ? list.map(r => `<div class="key-row">${row(r)}</div>`).join('')
    : list.map((r,i) => `<div class="key-row ${rowClass(list,i)}">${i===list.length-1 ? shift('ShiftL')+'<div class="key">&lt;</div>'+row(r)+shift('ShiftR') : row(r)}</div>`).join('')
      +`<div class="key-row row-space">${key(' ','Leertaste','key-space')}</div>`;
  return `<div class="keyboard ${lesson.useNumpad?'numpad':'full'} ${list.length===4 && !lesson.useNumpad?'has-num':''}" aria-hidden="true">${html}</div>`;
}

// Fehler-Karte: je mehr Fehler, desto röter
export function heatmapHtml(lesson, variant, errorMap){
  const errs = {};
  for(const [c,n] of Object.entries(errorMap)){ const k = c.toLowerCase(); errs[k] = (errs[k]||0)+n; }
  const max = Math.max(1,...Object.values(errs));
  const cell = k => {
    const n = errs[k]||0, heat = !n ? '' : n/max>.6 ? 'hot' : n/max>.3 ? 'warm' : 'mild';
    return `<div class="key heat ${heat} ${lesson.useNumpad && k==='0'?'key-zero':''}">${k==='ß'?'<i>ß</i>':k}${n?`<small>${n}</small>`:''}</div>`;
  };
  const list = rows(lesson,variant);
  return `<h2 class="sub-title">Hier waren die Fehler</h2><div class="keyboard ${lesson.useNumpad?'numpad':''} ${list.length===4 && !lesson.useNumpad?'has-num':''}">${list.map((r,i) => `<div class="key-row ${rowClass(list,i)}">${r.map(cell).join('')}</div>`).join('')}</div>`;
}

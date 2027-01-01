import { FINGER_MAP, KEYBOARD_ROWS, NUMPAD_ROWS, NUMPAD_FINGER_MAP, NUMBER_ROW } from '../data/keyboard.js';

export const keyLabel = k => k==='ß' ? k : k.toUpperCase();

function rows(lesson, variant){
  if(lesson.useNumpad) return NUMPAD_ROWS.map(r => r.map(k => k==='.' && variant==='de' ? ',' : k));
  const sharp = variant==='de' && lesson.id>=19;
  return sharp || lesson.id>=29 ? [[...NUMBER_ROW, ...(sharp?['ß']:[])], ...KEYBOARD_ROWS] : KEYBOARD_ROWS;
}

// marks: {taste: 'new' | 'ok' | 'bad'}
export function keyboardHtml(lesson, variant, marks={}){
  const fingers = lesson.useNumpad ? NUMPAD_FINGER_MAP : FINGER_MAP;
  const home = lesson.useNumpad ? ['5'] : ['f','j'];
  const key = (k, label=k, cls='') => `<div class="key finger-${fingers[k]||''} ${marks[k]?`mark-${marks[k]}`:''} ${home.includes(k)?'key-home':''} ${cls}">${label==='ß'?'<i>ß</i>':label}</div>`;
  let html = rows(lesson,variant).map(r => `<div class="key-row">${r.map(k => key(k)).join('')}</div>`).join('');
  if(!lesson.useNumpad) html += `<div class="key-row">${key('Shift','⇧ Shift','key-wide')}${key(' ','Leertaste','key-space')}${key('Shift','⇧ Shift','key-wide')}</div>`;
  return `<div class="keyboard ${lesson.useNumpad?'numpad':''}" aria-hidden="true">${html}</div>`;
}

// Fehler-Karte: je mehr Fehler, desto röter
export function heatmapHtml(lesson, variant, errorMap){
  const errs = {};
  for(const [c,n] of Object.entries(errorMap)){ const k = c.toLowerCase(); errs[k] = (errs[k]||0)+n; }
  const max = Math.max(1,...Object.values(errs));
  const cell = k => {
    const n = errs[k]||0, heat = !n ? '' : n/max>.6 ? 'hot' : n/max>.3 ? 'warm' : 'mild';
    return `<div class="key heat ${heat}">${k==='ß'?'<i>ß</i>':k}${n?`<small>${n}</small>`:''}</div>`;
  };
  return `<h2 class="sub-title">🔥 Hier waren die Fehler</h2><div class="keyboard ${lesson.useNumpad?'numpad':''}">${rows(lesson,variant).map(r => `<div class="key-row">${r.map(cell).join('')}</div>`).join('')}</div>`;
}

// Tipp-Runde ohne DOM: was getippt wurde, Fehler, Genauigkeit, Tempo. Dazu Problemtasten und Trainingstexte.
import { LESSONS } from '../data/lessons.js';
import { WORD_POOL } from '../data/words.js';
import { spell, localizeLesson } from './spelling.js';

export class TypingRound {
  constructor(target){
    this.target = target;
    this.typed = '';
    this.keystrokes = 0;
    this.errors = 0;
    this.errorMap = {};
    this.hits = {};
    this.startTime = null;
    this.endTime = null;
  }
  get next(){ return this.target[this.typed.length]; }
  get done(){ return this.typed.length>=this.target.length; }
  // Korrigierte Fehler zählen mit: gerechnet wird mit jedem Tastendruck
  get accuracy(){ return this.keystrokes ? Math.round((this.keystrokes-this.errors)/this.keystrokes*100) : 100; }
  seconds(now=Date.now()){ return this.startTime ? ((this.endTime||now)-this.startTime)/1000 : 0; }
  wpm(now){ const s = this.seconds(now); return s>0 ? Math.round(this.typed.length/5/(s/60)) : 0; }

  // Richtige Anschläge pro Minute
  apm(now){ const s = this.seconds(now); return s>0 ? Math.round([...this.typed].filter((c,i) => c===this.target[i]).length/(s/60)) : 0; }

  press(key, now=Date.now()){
    if(this.done) return null;
    this.startTime ??= now;
    const want = this.next, ok = key===want;
    this.typed += key;
    this.keystrokes++;
    const map = ok ? this.hits : this.errorMap;
    map[want] = (map[want]||0)+1;
    if(!ok) this.errors++;
    if(this.done) this.endTime = now;
    return ok;
  }
  backspace(){ if(!this.done) this.typed = this.typed.slice(0,-1); }
}

// ── Problemtasten ─────────────────────────────
// Ältere Runden verblassen, damit eine gelernte Taste wieder verschwindet
export function updateKeyStats(stats, round){
  const seen = new Set([...Object.keys(round.hits), ...Object.keys(round.errorMap)].map(c => c.toLowerCase()));
  for(const c of seen){
    if(c===' ') continue;
    const sum = map => (map[c]||0) + (c.toUpperCase()!==c ? map[c.toUpperCase()]||0 : 0);
    const [hit,miss] = stats[c] || [0,0];
    stats[c] = [hit*.7+sum(round.hits), miss*.7+sum(round.errorMap)].map(n => Math.round(n*100)/100);
  }
}
// Knifflig: mehrmals daneben und mindestens jeder zwölfte Anschlag falsch
export const isWeak = ([hit,miss]=[0,0]) => miss>=1.5 && miss/(hit+miss)>=.08;
export function weakKeys(stats, max=3){
  return Object.entries(stats)
    .filter(([,stat]) => isWeak(stat))
    .sort((a,b) => b[1][1]/(b[1][0]+b[1][1]) - a[1][1]/(a[1][0]+a[1][1]))
    .slice(0,max).map(([c]) => c);
}

// ── Wörter ────────────────────────────────────
// Alle Tasten, die bis und mit dieser Lektion gelernt sind
export function learnedKeys(lessonId, variant='ch'){
  const keys = new Set([' ']);
  LESSONS.filter(l => l.id<=lessonId).forEach(l => localizeLesson(l,variant).newKeys.forEach(k => keys.add(k)));
  if(lessonId>=30) keys.add(variant==='de' ? ',' : '.');
  return keys;
}
// Wie viele Buchstaben man bis und mit dieser Lektion gelernt hat
export const learnedLetters = (lessonId, variant) => [...learnedKeys(lessonId,variant)].filter(k => /^\p{L}$/u.test(k)).length;
export function canType(text, keys){
  return [...text].every(c => keys.has(c) || (keys.has('Shift') && c!==c.toLowerCase() && keys.has(c.toLowerCase())));
}
export function wordsFor(lessonId, variant='ch'){
  const keys = learnedKeys(lessonId, variant);
  const words = WORD_POOL.map(w => variant==='de' ? spell(w,variant).replace(/(\d)\.(\d)/,'$1,$2') : w).filter(w => canType(w,keys));
  return words.length>=3 ? words : ['fj','jf','ff','jj'];
}
// Wörter mit den neuen Tasten der Lektion kommen doppelt so oft
export function gameWords(lessonId, variant){
  const words = wordsFor(lessonId, variant), fresh = LESSONS.find(l => l.id===lessonId)?.newKeys || [];
  return words.concat(words.filter(w => fresh.some(k => w.toLowerCase().includes(k))));
}

// Kurzer Übungstext: erst die Problemtasten allein, dann in Wörtern
export function trainingText(keys, lessonId, variant='ch', rnd=Math.random){
  const learned = learnedKeys(lessonId, variant);
  const pool = wordsFor(lessonId, variant);
  const parts = [];
  keys.forEach(k => parts.push(k.repeat(3), `f${k}j${k}`));
  const withKey = pool.filter(w => keys.some(k => w.toLowerCase().includes(k)));
  const source = withKey.length>=4 ? withKey : withKey.concat(pool);
  for(let i=0; i<9; i++) parts.push(source[Math.floor(rnd()*source.length)]);
  return parts.filter(p => canType(p,learned)).join(' ');
}

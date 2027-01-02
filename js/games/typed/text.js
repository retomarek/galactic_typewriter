// Texte und Tempo für die Tippspiele in den Missionen. Ohne DOM.
import { learnedKeys, canType, wordsFor } from '../../core/typing.js';
import { majorTyped } from '../../core/rank.js';
import { spell } from '../../core/spelling.js';

// Funksprüche vom Teleskop und von Major Tom. Gezeigt wird nur, was mit den gelernten Tasten tippbar ist.
const MESSAGES = [
  'hallo erde hier ist major tom ich sehe einen stern',
  'major tom ruft die erde drei ferne sterne leuchten',
  'alles klar das licht kommt aus der ferne zu uns',
  'major tom winkt dem teleskop und macht ein foto',
  'ein komet zieht vorbei und sein schweif leuchtet blau',
  'wir haben einen planeten mit zwei kleinen monden entdeckt',
  'Hallo Erde, hier ist Major Tom. Ich sehe einen Planeten.',
  'Die Galaxie ist weit weg. Ihr Licht war lange unterwegs.',
  'Ein Komet fliegt vorbei. Sein Schweif zeigt von der Sonne weg.',
  'Der Saturn hat Ringe aus Eis und Staub. Major Tom staunt.',
  'Major Tom an Erde. Das Bild ist da, und mir geht es gut!',
  'Auf dem Jupiter tobt ein Sturm. Er ist riesig und rot.',
];

// Heimflug: je Etappe ein Satz, im ersten ruft Major Tom den Spieler. Für jeden Spieler immer gleich, damit Rekorde vergleichbar sind. Mit CHUTE geht der Fallschirm auf.
export const CHUTE = 'Fallschirm auf!';
const HOMEWARD = [
  'Hallo {name}! Hier ist Major Tom. Bring mich bitte heim.',
  'Da ist der Mars! Bald sehen wir den Mond und die blaue Erde.',
  `Achtung, jetzt wird es warm! ${CHUTE} Willkommen daheim, Major Tom!`,
];
export const homeText = (variant, name) => HOMEWARD.map(t => spell(t,variant).replace('{name}',majorTyped(name,variant)));
// Das Tiefe Feld: Der Text erzählt, was auf dem Bild gerade passiert. Immer gleich, damit Rekorde vergleichbar sind.
const DEEP = [
  'Hubble schaut auf ein Stück Himmel, wo nichts zu sein scheint.',
  'Tag um Tag sammelt es Licht. Da, die ersten Galaxien!',
  'Am Ende sind es rund zehntausend, jede voller Sterne.',
];
export const deepText = variant => DEEP.map(t => spell(t,variant));
// Major Toms erster Funkspruch, noch ohne Satzzeichen (die kommen erst in Lektion 31)
export const helloText = (variant, name) => `Hallo ${majorTyped(name,variant)} hier ist Major Tom ich sehe den Saturn`;

// Namen der Ausbildung. Solange die Shift-Taste nicht gelernt ist, klein geschrieben.
export function galleryNames(items, lessonId, variant='ch'){
  const names = items.map(i => spell(i.name,variant));
  return learnedKeys(lessonId,variant).has('Shift') ? names : names.map(n => n.toLowerCase());
}

const pick = (list, rnd) => list[Math.floor(rnd()*list.length)];

// Weiteste bestandene Lektion: Ihre Tasten kennt das Kind
export const reachedLesson = s => Math.max(1, ...Object.entries(s.lessonProgress).filter(([,p]) => p.completed).map(([id]) => +id));

// Übliches Tempo in Wörtern pro Minute, aus den letzten Lektionen. Davon hängt ab, wie streng die Spiele sind.
export function typicalPace(s){
  const last = Object.entries(s.lessonProgress).filter(([,p]) => p.completed && p.wpm>0).sort((a,b) => b[0]-a[0]).slice(0,5).map(([,p]) => p.wpm).sort((a,b) => a-b);
  return Math.min(45, Math.max(8, last[Math.floor(last.length/2)] || 10));
}

export function missionWords(lessonId, variant='ch'){
  const words = [...new Set(wordsFor(lessonId,variant))];
  // Ohne Übungssilben wie «fjdk»: mindestens drei Buchstaben, Selbstlaut und höchstens zwei Mitlaute am Anfang (oder «sch…»)
  const real = words.filter(w => /^(sch|str|spr|[^aeiouäöü]{0,2})[lmrnw]?[aeiouäöüy]\p{L}+$/iu.test(w) && w.length>=3 && !/^(\p{L})\1|[fjdk]{2}[fjdk]|dsl|sdl|ghf|jhg|jkl|fkd/iu.test(w));
  return real.length>=12 ? real : words;
}

// Hängt Wörter an, bis der Text genau `length` Zeichen hat. So sind Rekorde vergleichbar.
export function fillWords(start, length, words, rnd=Math.random){
  const shortest = Math.min(...words.map(w => w.length));
  let best = null;
  for(let attempt=0; attempt<300; attempt++){
    let text = start, last = '';
    while(true){
      const left = length-text.length-(text?1:0);
      const fit = words.filter(w => w!==last && (w.length===left || w.length<left-shortest));
      const word = fit.find(w => w.length===left && rnd()<.5) || (fit.length ? pick(fit,rnd) : null);
      if(!word) break;
      text += (text?' ':'')+word; last = word;
    }
    if(text.length===length) return text;
    if(!best || text.length>best.length) best = text;
  }
  return best;
}

// Lange Wortfolge für den Tempo-Test, mehr als man in einer Minute schafft
export function speedText(lessonId, variant='ch', rnd=Math.random, length=1200){
  const words = missionWords(lessonId,variant), recent = [], list = [];
  for(let n=0; n<length;){
    const word = pick(words.filter(w => !recent.includes(w)),rnd);
    recent.push(word); if(recent.length>Math.min(8,words.length-1)) recent.shift();
    list.push(word); n += word.length+1;
  }
  return list.join(' ');
}

export function radioText(length, lessonId, variant='ch', rnd=Math.random, hello=''){
  const keys = learnedKeys(lessonId,variant), words = missionWords(lessonId,variant);
  if(hello && canType(hello,keys)) return fillWords(hello, length, words, rnd);
  const known = MESSAGES.map(m => spell(m,variant)).filter(m => canType(m,keys));
  const capitals = known.filter(m => /\p{Lu}/u.test(m));
  const list = capitals.length ? capitals : known;
  return fillWords(list.length ? pick(list,rnd) : '', length, words, rnd);
}
export const raceText = (length, lessonId, variant='ch', rnd=Math.random) => fillWords('', length, missionWords(lessonId,variant), rnd);

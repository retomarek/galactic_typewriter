// Schweizer Schreibweise (ss) → Deutschland/Österreich (ß). Alle Texte im Spiel sind in der Schweizer Form.
const RULES = [
  ['gross','groß'], ['gröss','größ'], ['süss','süß'], ['heiss','heiß'], ['weiss','weiß'], ['strasse','straße'],
  ['fuss','fuß'], ['füss','füß'], ['fliessen','fließen'], ['aussen','außen'], ['ausserdem','außerdem'], ['spass','spaß'],
].map(([a,b]) => [new RegExp(a,'gi'), b]);

export function spell(text, variant){
  if(variant!=='de') return text;
  return RULES.reduce((t,[re,to]) => t.replace(re, m => m[0]===m[0].toUpperCase() ? to[0].toUpperCase()+to.slice(1) : to), text);
}

// Lektion in der Schreibweise des Spielers. `de` in einer Lektion überschreibt einzelne Felder.
export function localizeLesson(lesson, variant){
  if(variant!=='de') return lesson;
  const l = {...lesson, ...lesson.de};
  for(const k of ['title','subtitle','intro','practiceText','testText']) l[k] = spell(l[k], variant);
  return l;
}

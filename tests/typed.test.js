// Ein Bot tippt die Tippspiele in kindlichem Tempo und mit Fehlern. So bleibt jedes schaffbar, aber Drauflostippen reicht nicht.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RadioSim, RaceSim, ExposeSim, AsteroidSim, HomeSim, GallerySim, NAME_ERRORS } from '../js/games/typed/sim.js';
import { ImpactSim, DART } from '../js/games/dart/sim.js';
import { radioText, raceText, missionWords, typicalPace, reachedLesson, homeText, helloText, deepText, galleryNames } from '../js/games/typed/text.js';
import { MISSIONS } from '../js/data/missions.js';
import { GALLERY, quizItems } from '../js/data/gallery.js';
import { CONSTELLATIONS } from '../js/data/constellations.js';
import { typerLevel } from '../js/games/typer-level.js';
import { existsSync } from 'node:fs';
import { major, majorTyped } from '../js/core/rank.js';
import { learnedKeys, canType } from '../js/core/typing.js';

const random = seed => () => { seed = (seed*1664525+1013904223)>>>0; return seed/4294967296; };
const LENGTH = {radio:75, race:80};
const make = (type, lesson, pace, rnd, variant='ch', cfg={count:5,shields:3}) => type==='asteroids'
  ? new AsteroidSim(cfg,{words:missionWords(lesson,variant),pace,rnd})
  : type==='gallery' ? new GallerySim(cfg,{text:galleryNames(cfg.quiz?quizItems(rnd):GALLERY[cfg.set].items,lesson,variant),pace,rnd})
  : type==='home' ? new HomeSim({},{text:homeText(variant),pace,rnd})
  : type==='expose' ? new ExposeSim(cfg,{text:deepText(variant),pace,rnd})
  : type==='race' ? new RaceSim(cfg,{text:raceText(cfg.chars||LENGTH.race,lesson,variant,rnd),pace,rnd}) : new RadioSim({},{text:radioText(cfg.chars||LENGTH.radio,lesson,variant,rnd),pace,rnd});

// wpm: Tempo des Bots, miss: Anteil Fehlgriffe, react: Sekunden bis zum nächsten Ziel
function play(s, {wpm, miss, react=.8, mash=false}, rnd){
  let wait = 1;
  for(let t=0; t<1200 && !s.over; t+=.05){
    s.update(.05);
    if((wait -= .05)>0 || s.over) continue;
    wait = 60/(wpm*5)*(.6+rnd()*.8);
    let want;
    if(s.rocks){
      if(!s.target) wait += react;
      const r = s.target || [...s.rocks].sort((a,b) => a.d-b.d)[0];
      want = r ? r.word[s.target?r.typed:0] : null;
    } else want = s.next;
    if(mash) s.press('abcdefghijklmnopqrstuvwxyz '[Math.floor(rnd()*27)]);
    else if(want) s.press(rnd()<miss ? '#' : want);
  }
  return s;
}
const rate = (type, lesson, pace, bot, cfg, n=150) => {
  const rnd = random(11); let wins = 0, time = 0;
  for(let i=0; i<n; i++){ const s = play(make(type,lesson,pace,rnd,'ch',cfg),bot,rnd); if(s.success){ wins++; time += s.elapsed; } }
  return {wins:Math.round(wins/n*100), time:Math.round(time/wins)};
};

for(const {name,lesson,flight} of MISSIONS.filter(m => ['radio','asteroids','race','expose','home','gallery'].includes(m.flight.type))){
  const type = flight.type;
  test(`${name}: schaffbar, aber nicht durch Drauflostippen`, t => {
    for(const pace of [8,12,25,45]) for(const l of [lesson,37]){
      const normal = rate(type,l,pace,{wpm:pace,miss:.06},flight), slow = rate(type,l,pace,{wpm:pace*.8,miss:.12,react:1.3},flight);
      t.diagnostic(`Lektion ${l}, ${pace} W/min: normal ${normal.wins} % in ${normal.time} s, langsam ${slow.wins} % in ${slow.time} s`);
      assert.ok(normal.wins>=95, `normal nur ${normal.wins} %`);
      assert.ok(slow.wins>=70, `langsam nur ${slow.wins} %`);
    }
    if(!flight.quiz) assert.ok(rate(type,lesson,12,{wpm:40,mash:true},flight).wins<=5, 'Drauflostippen');   // im Quiz darf man raten
  });
}

test('Texte: nur gelernte Tasten, immer gleich lang', () => {
  const rnd = random(5);
  for(const variant of ['ch','de']) for(let l=7; l<=37; l++){
    const keys = learnedKeys(l,variant);
    for(let i=0; i<5; i++) for(const [text,len] of [[radioText(75,l,variant,rnd),75],[raceText(80,l,variant,rnd),80]]){
      assert.ok(canType(text,keys), `L${l}: ${text}`);
      assert.equal(text.length, len, `L${l}: ${text}`);
    }
  }
});

test('Sonnensturm: wer sehr langsam tippt, verbrennt. Das übliche Tempo gibt den Takt vor', () => {
  const f = MISSIONS.find(m => m.id==='sunstorm').flight;
  for(const pace of [8,12,25,45]) assert.ok(rate('race',11,pace,{wpm:pace*.5,miss:.06},f).wins<=5, `halbes Tempo bei ${pace}`);
  assert.ok(rate('race',11,8,{wpm:4,miss:.05},f).wins<=5, 'sehr langsam');
  const s = make('race',11,12,random(3),'ch',f); s.press(s.next); for(let i=0;i<600;i++) s.update(.1);
  assert.match(s.failReason,/verbrannt/);
});

test('Ausbildung: Namen sind tippbar, Bilder sind da, viele Fehler beginnen den Namen neu', () => {
  const courses = MISSIONS.filter(m => m.training);
  assert.deepEqual(courses.filter(m => !m.flight.quiz).map(m => m.flight.set).sort(), Object.keys(GALLERY).sort());
  for(const m of courses) for(const variant of ['ch','de']) for(const l of [m.lesson,37]) assert.ok(canType(galleryNames(m.flight.quiz?courses.filter(x => !x.flight.quiz).flatMap(x => GALLERY[x.flight.set].items):GALLERY[m.flight.set].items,l,variant).join(''),learnedKeys(l,variant)), m.id);
  for(const i of Object.values(GALLERY).flatMap(g => g.items)){
    if(i.sky) assert.ok(CONSTELLATIONS[i.sky], i.name);
    if(GALLERY.suit.items.includes(i) || i.name==='Felicette') continue;   // selbst gezeichnet
    if(i.sky!=='wagen') assert.ok(existsSync(new URL(`../assets/bilder/${i.img||i.sky}.webp`,import.meta.url)) && i.by && i.from && i.license, i.name);
  }
  // Quiz: jede Aufgabe gibt es, ein Fehler zeigt den Buchstaben, der Name beginnt nie von vorn
  for(let i=0;i<50;i++) assert.ok(quizItems().every(x => x.name && x.fact && x.hint));
  const q = make('gallery',35,12,random(2),'ch',{quiz:true}); assert.ok(q.peek); q.press(q.next); assert.ok(!q.peek && q.pos===1);
  for(let i=0;i<9;i++) q.press('#'); assert.ok(q.peek && q.pos===1);
  const s = make('gallery',19,12,random(2),'ch',{set:'stars'});
  s.press('g'); for(let i=0;i<NAME_ERRORS;i++) s.press('#');
  assert.ok(s.pos===0 && s.restarted);
  while(!s.showing) s.press(s.next);
  const before = s.elapsed; s.update(30); assert.equal(s.elapsed,before,'beim Anschauen steht die Uhr');
  assert.equal(s.press('x'),null); s.press(' '); assert.deepEqual([s.index,s.showing],[1,false]);
});

test('Space Typer: startet schneller, wenn das Kind schneller tippt, und wird jede Runde schneller', () => {
  const at = [5,8,12,20,45].map(p => typerLevel(p,1));
  assert.equal(at[0].speed, at[1].speed, 'nie langsamer als das Grundtempo');
  for(let i=2;i<5;i++) assert.ok(at[i].speed>at[i-1].speed && at[i].interval<at[i-1].interval);
  assert.ok(typerLevel(20,4).speed>typerLevel(20,1).speed);
  // In der ersten Runde reicht die Zeit für alle Schiffe, die gleichzeitig da sind (700 Einheiten Weg, Wörter mit 6 Zeichen, 1 s zum Suchen)
  for(const p of [8,12,15,20,30,45]){ const l = typerLevel(p,1), fall = 700/(l.speed*62.5); assert.ok(l.ships*(6/(p*5/60)+1)<fall*1.15, `${p} W/min: ${fall.toFixed(1)} s`); }
});

test('nichts läuft vor dem ersten Tastendruck, Rücktaste lässt das Ziel los', () => {
  for(const type of ['radio','asteroids','race','expose','home']){ const s = make(type,20,12,random(2)); for(let i=0;i<600;i++) s.update(.1); assert.ok(!s.over && s.elapsed===0, type); }
  const s = make('asteroids',20,12,random(2)), r = s.rocks[0];
  s.press(r.word[0]); assert.equal(s.target,r);
  s.release(); assert.deepEqual([s.target,r.typed],[null,0]);
});

test('DART: mit den Pfeiltasten schaffbar, ohne Steuern geht sie vorbei', t => {
  // Der Bot schaut alle `react` Sekunden hin und hält dann kurz die Taste, auf deren Seite der Asteroid ist
  const fly = (rnd, react, boost=false, steer=true) => {
    const s = new ImpactSim({},{rnd}); let wait = react, held = 0;
    for(let i=0; i<4000 && !s.over; i++){
      if((wait -= .02)<=0){ wait = react*(.7+rnd()*.6); s.keys = steer && s.hint ? {[s.hint]:true} : {}; held = Math.min(.6,Math.max(Math.abs(s.x),Math.abs(s.y))/DART.steer*(.7+rnd()*.5)); }
      if((held -= .02)<=0) s.keys = {};
      if(boost || !steer) s.keys = {...s.keys, boost:boost||!s.started};
      s.update(.02);
    }
    return s;
  };
  const rate = (...bot) => { const rnd = random(7), list = Array.from({length:200}, () => fly(rnd,...bot)), wins = list.filter(s => s.success); return [wins.length/2, Math.round(wins.reduce((n,s) => n+s.accuracy,0)/wins.length), Math.round(wins.reduce((n,s) => n+s.elapsed,0)/wins.length)]; };
  const normal = rate(.5), slow = rate(1.1), fast = rate(.5,true), idle = rate(.5,false,false);
  t.diagnostic(`normal ${normal}, langsam ${slow}, mit Leertaste ${fast}, ohne Steuern ${idle[0]} (Treffer %, Genauigkeit %, Sekunden)`);
  assert.ok(normal[0]>=95 && slow[0]>=80 && fast[0]>=90 && idle[0]<=5);
  assert.ok(fast[2]<normal[2]-6, 'mit der Leertaste deutlich schneller');
  const s = new ImpactSim({}); for(let i=0;i<600;i++) s.update(.1); assert.ok(!s.over && s.elapsed===0, 'startet mit der ersten Taste');
});

test('Das Tiefe Feld: tippbar, immer nur eine Zeile, ohne Zeitnot', () => {
  for(const variant of ['ch','de']) assert.ok(canType(deepText(variant).join(''),learnedKeys(34,variant)), variant);
  const s = make('expose',34,12,random(3)); assert.deepEqual(s.line,[0,s.ends[0]]);
  while(s.pos<s.ends[0]) s.press(s.next); assert.deepEqual(s.line,[s.ends[0],s.ends[1]]);
  s.update(900); assert.ok(!s.over); while(!s.over) s.press(s.next); assert.ok(s.success && s.line[1]===s.text.length);
});

test('Heimflug: drei Etappen, Hitze nur bis zum Fallschirm', () => {
  for(const variant of ['ch','de']) assert.ok(canType(homeText(variant).join(''),learnedKeys(37,variant)), variant);
  const s = make('home',37,12,random(2)), go = n => { while(s.pos<n) s.press(s.next); };
  assert.equal(s.stage,0); go(s.ends[0]-1); assert.equal(s.stage,0);
  for(let i=0;i<3;i++) s.press('#');
  go(s.ends[0]); assert.ok(s.stage===1 && s.shield>=80, 'neue Etappe, Schild geladen');
  let before = s.shield; s.update(5); assert.equal(s.shield,before,'im All keine Hitze');
  go(s.ends[1]); before = s.shield; s.update(5); assert.ok(s.stage===2 && s.shield<before);
  go(s.chuteAt); before = s.shield; s.update(60); assert.equal(s.shield,before,'am Fallschirm hat man Zeit');
  go(s.text.length); assert.ok(s.success && s.stage===2);
});

test('der Spieler heisst im Flug Major, sein Name ist immer tippbar', () => {
  assert.deepEqual(['Andri','Spieler 1','','Major Reto'].map(major), ['Major Andri','Major','Major','Major Reto']);
  assert.deepEqual(['zoé-lia','Jürg','Mia <b>','Łucja 7','李'].map(n => majorTyped(n)), ['Major Zoe Lia','Major Jürg','Major Mia B','Major Ucja','Major']);
  assert.deepEqual([majorTyped('Strauß','ch'),majorTyped('Strauß','de')], ['Major Strauss','Major Strauß']);
  const rnd = random(4);
  for(const variant of ['ch','de']) for(const name of ['Andri','zoé-lia','Strauß','Wwwwwwwwwwwwwwww','','Ç!?']){
    assert.ok(canType(homeText(variant,name).join(''),learnedKeys(37,variant)), name);
    for(const l of [23,37]){ const t = radioText(90,l,variant,rnd,helloText(variant,name)); assert.ok(t.includes(majorTyped(name,variant)) && canType(t,learnedKeys(l,variant)) && t.length===90, t); }
  }
});

test('Tempo und Stand kommen aus den Lektionen', () => {
  const s = {lessonProgress:{1:{completed:true,wpm:null},5:{completed:true,wpm:14},6:{completed:true,wpm:20},7:{completed:false,wpm:3}}};
  assert.deepEqual([reachedLesson(s),typicalPace(s)],[6,20]);
  assert.equal(typicalPace({lessonProgress:{}}),10);
});

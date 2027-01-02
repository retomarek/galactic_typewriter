import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import * as E from '../js/core/economy.js';
import * as S from '../js/core/storage.js';
import { TypingRound, learnedKeys, learnedLetters, canType, updateKeyStats, weakKeys, trainingText, gameWords, practiceLines, reviewText, REVIEW_LESSONS } from '../js/core/typing.js';
import { localizeLesson, spell } from '../js/core/spelling.js';
import { speedText } from '../js/games/typed/text.js';
import { LESSONS } from '../js/data/lessons.js';
import { WORD_POOL } from '../js/data/words.js';
import { MISSIONS, missionById } from '../js/data/missions.js';
import { PARTS } from '../js/data/parts.js';
import { FINGER_MAP, NUMPAD_FINGER_MAP } from '../js/data/keyboard.js';

// Echter Spielstand der ersten Version (ohne Versionsnummer)
const OLD = {"credits":740,"lessonProgress":{"1":{"stars":3,"accuracy":100,"wpm":null,"completed":true,"gameHighscore":1030,"gamePlayed":true},"2":{"stars":3,"accuracy":95,"wpm":null,"completed":true,"gameHighscore":430,"gamePlayed":true}},"inventory":{"engine_medium":1,"tank_medium":1,"fuel":240,"payload_capsule":1,"astronaut":3,"tank_large":3,"service_module":1,"lander_module":1},"rocket":{"engine":"engine_medium","tanks":["tank_large","tank_large","tank_large"],"payload":"payload_capsule","crew":3,"fuel":240,"modules":["service_module","lander_module"]},"missionsCompleted":["orbit","moon"],"gamePlays":{"orbit":7,"moon":3},"bestTimes":{"orbit":96.5,"moon":20.4}};

const memory = new Map();
globalThis.localStorage = {getItem:k => memory.get(k) ?? null, setItem:(k,v) => memory.set(k,String(v)), removeItem:k => memory.delete(k)};

test('alter Spielstand: Fortschritt bleibt, Teile werden umgerechnet', () => {
  const s = S.migrate(structuredClone(OLD));
  assert.equal(s.version, S.SAVE_VERSION);
  for(const id of [1,2]) assert.deepEqual(s.lessonProgress[id], {...OLD.lessonProgress[id], blind:false, apm:0});
  assert.deepEqual(s.missionsCompleted, ['orbit','moon']);
  assert.deepEqual(s.parts.owned.sort(), ['engine_medium','lander_module','payload_capsule','tank_large','tank_medium']);
  // 240 Treibstoff, 3 Astronauten, Service-Modul, 2 überzählige Tanks
  assert.equal(s.credits, 740+600+420+350+640);
  assert.equal(s.tickets, 2);
  assert.deepEqual([s.bestTimes, s.oldBestTimes], [{moon:20.4}, {orbit:96.5}]);
  assert.ok(E.isReady(s, missionById('orbit')) && E.isMissionUnlocked(s,'telescope') && E.isMissionUnlocked(s,'satellite') && !E.isMissionUnlocked(s,'farside'));
  assert.ok(!('inventory' in s) && !('rocket' in s));
  assert.deepEqual(S.migrate(structuredClone(s)), s, 'zweites Öffnen ändert nichts');
});

test('lückenhafte und neuere Spielstände', () => {
  const s = S.migrate({lessonProgress:{}});
  assert.equal(s.credits, 150);
  assert.ok(MISSIONS.every(m => E.missionNeeds(s,m).length===(m.training?0:3)));
  const future = S.migrate({version:99, credits:7, lessonProgress:{}, neuesFeld:1});
  assert.deepEqual([future.version, future.credits, future.neuesFeld], [99,7,1]);
  for(const bad of ['', 'null', '[]', '{"credits":1}', '{kaputt']) assert.equal(S.parseImport(bad), null);
});

test('Speicher: alter Stand wird Spieler 1, kaputter Stand kommt aus der Sicherung', () => {
  memory.clear();
  memory.set('galacticTyper', JSON.stringify(OLD));
  const players = S.loadPlayers(), id = players.list[0].id;
  assert.equal(players.list.length, 1);
  assert.equal(S.loadSave(id).credits, 2750);
  assert.equal(JSON.parse(memory.get('galacticTyper')).credits, 740, 'Original bleibt liegen');
  const second = S.addPlayer(players, {name:'B', avatar:'🐙', spelling:'de'});
  assert.equal(S.loadSave(second.id).credits, 150);
  S.backupSave(id);
  memory.set(`galacticTyper.save.${id}`, '{kaputt');
  assert.equal(S.loadSave(id).credits, 2750);
  S.removePlayer(S.loadPlayers(), second.id);
  assert.equal(S.loadPlayers().list.length, 1);
});

test('Lektion: Credits für Verbesserung, Ticket, Durchfallen', () => {
  const s = S.newSave(), l = LESSONS[2], run = accuracy => E.finishLesson(s,l,{accuracy,wpm:10});
  assert.deepEqual([run(40).credits, run(40).passed, E.isLessonUnlocked({...s},4)], [0,false,false]);
  assert.equal(run(80).credits, 80);
  s.lessonProgress[3].gameHighscore = 500;
  assert.equal(run(90).credits, 50);
  assert.equal(run(100).credits, 70);
  assert.deepEqual([run(100).credits, run(80).credits], [0,0], 'Wiederholen ohne neue Sterne gibt nichts');
  assert.equal(run(30).credits, 0);
  assert.deepEqual([s.lessonProgress[3].stars, s.lessonProgress[3].completed, s.lessonProgress[3].gameHighscore], [3,true,500]);
  assert.equal(s.tickets, E.MAX_TICKETS);
});

test('die leichteste Lektion immer wieder: kein Ticket und keine Credits', () => {
  const s = S.newSave(), run = (id,accuracy) => { s.tickets = 0; const r = E.finishLesson(s,LESSONS[id-1],{accuracy,wpm:10}); return [r.ticket,r.tooEasy]; };
  assert.deepEqual(run(1,100), [true,false]);
  assert.deepEqual(run(1,100), [true,false], 'am Anfang darf man wiederholen');
  run(2,80); run(3,100);
  assert.deepEqual(run(1,100), [true,false], 'eine der letzten drei');
  run(4,100); const before = s.credits;
  assert.deepEqual([run(1,100), s.credits], [[false,true],before]);
  run(5,100); run(6,100);
  assert.deepEqual(run(2,80), [true,false], 'noch nicht perfekt: Üben lohnt sich');
  for(const l of LESSONS) s.lessonProgress[l.id] = {stars:3,completed:true};
  assert.ok(E.givesTicket(s,E.nextLesson(s)), 'auch am Schluss kommt man zu Tickets');
});

test('Tasten-Training: Lohn nur, wenn eine knifflige Taste danach sitzt', () => {
  const s = S.newSave(), start = s.credits; s.keyStats = {s:[10,3], d:[20,0]};
  const clean = {hits:{s:8,d:8}, errorMap:{}}, messy = {hits:{s:2}, errorMap:{s:6}};
  assert.deepEqual(E.finishTraining(s,['d'],clean), {credits:0, mastered:[], still:[]}, 'sichere Taste bringt nichts');
  s.keyStats.s = [10,3];
  assert.deepEqual(E.finishTraining(s,['s'],messy).still, ['s']);
  let rounds = 0, r;
  do { r = E.finishTraining(s,['s'],clean); rounds++; } while(!r.mastered.length && rounds<20);
  assert.ok(rounds<=6, `${rounds} Runden`);
  assert.equal(s.credits, start+E.MASTERED_CREDITS);
  assert.equal(E.finishTraining(s,['s'],clean).credits, 0, 'nur einmal');
});

test('Lob: verbessert heisst mehr Sterne, genauer oder schneller als man selbst', () => {
  const s = S.newSave(), l = LESSONS[2], run = (accuracy,apm) => E.finishLesson(s,l,{accuracy,apm,wpm:10}).better;
  assert.equal(run(80,60), null, 'beim ersten Mal kein Vergleich');
  assert.deepEqual(run(90,70), {stars:1, accuracy:10, apm:0});
  assert.equal(run(88,70), null);
  assert.deepEqual(run(90,85), {stars:0, accuracy:0, apm:15});
  assert.equal(run(78,200), null, 'Hetzen wird nicht gelobt');
  assert.equal(s.lessonProgress[3].apm, 85);
  assert.equal(run(50,300), null);
});

test('Tempo-Test: zählt ab 90 %, jeder Meilenstein zahlt einmal', () => {
  const s = S.newSave(), c = s.credits;
  assert.equal(E.isSpeedOpen(s), false);
  assert.deepEqual([E.finishSpeed(s,{apm:200,accuracy:89}).valid, s.speed.best, s.speed.runs.length, s.credits], [false,0,0,c]);
  assert.equal(E.finishSpeed(s,{apm:80,accuracy:95}).credits, 2*E.SPEED_CREDITS);
  assert.equal(E.finishSpeed(s,{apm:80,accuracy:95}).credits, 0);
  assert.deepEqual(E.finishSpeed(s,{apm:90,accuracy:95}), {valid:true, record:true, old:80, credits:0});
  assert.equal(E.finishSpeed(s,{apm:100,accuracy:95}).credits, E.SPEED_CREDITS);
  for(let i=0; i<150; i++) E.finishSpeed(s,{apm:60,accuracy:95});
  assert.deepEqual([s.speed.best, s.speed.runs.length], [100,S.SPEED_RUNS]);
});

test('gelernte Buchstaben zählen', () => {
  assert.deepEqual([1,13,19,37].map(l => learnedLetters(l,'ch')), [2,21,29,29]);
  assert.equal(learnedLetters(37,'de'), 30);
  const s = S.newSave(); E.finishSpeed(s,{apm:60,accuracy:95,lesson:15},7); assert.deepEqual(s.speed.runs, [[7,60,95,15]]);
});

test('Tempo-Text: nur gelernte Tasten, lang genug', () => {
  for(const variant of ['ch','de']) for(let l=13; l<=37; l++){
    const text = speedText(l,variant); assert.ok(text.length>=1100 && canType(text,learnedKeys(l,variant)), `Lektion ${l} ${variant}`);
  }
  const r = new TypingRound('abc'); r.press('a',1000); r.press('x',2000); r.press('c',61000);
  assert.equal(r.apm(), 2, 'nur richtige Anschläge');
});

test('Tickets: ein Flug kostet eins, danach zwei Gratis-Versuche, nach Erfolg keine', () => {
  const s = S.newSave(), m = MISSIONS[0];
  s.lessonProgress[1] = {stars:1, completed:true};
  s.parts.owned = PARTS.map(p => p.id); E.mountFor(s,m);
  assert.equal(E.startFlight(s,m), false);
  s.tickets = 1;
  assert.ok(E.startFlight(s,m) && E.startFlight(s,m) && E.startFlight(s,m));
  assert.equal(E.startFlight(s,m), false);
  s.tickets = 1; E.startFlight(s,m);
  const r = E.finishFlight(s,m,{time:30});
  assert.deepEqual([r.credits, r.first, E.canFly(s,m)], [m.reward,true,false]);
  s.tickets = 2; E.startFlight(s,m);
  assert.equal(E.finishFlight(s,m,{time:29}).credits, 0, 'zu kleine Verbesserung');
  E.startFlight(s,m);
  assert.equal(E.finishFlight(s,m,{time:20}).credits, m.record);
});

test('DART: Die Genauigkeit zählt für Credits und Rekord, nicht die Zeit', () => {
  const s = S.newSave(), m = missionById('dart'), fly = accuracy => E.finishFlight(s,m,{time:26,accuracy});
  assert.equal(fly(60).credits, m.reward, 'gestreift: kein Bonus');
  assert.equal(fly(63).credits, 0, 'zu kleine Verbesserung');
  assert.equal(fly(80).credits, Math.round(m.record*1.25));
  const r = fly(95); assert.deepEqual([r.credits,r.isRecord,r.best], [Math.round(m.record*1.5),true,80]);
  assert.ok(!fly(90).isRecord && s.bestHits.dart===95 && !('dart' in s.bestTimes));
});

test('Ausbildung: gratis, ohne Rakete, Credits einmal, und sie öffnet die nächste Mission', () => {
  const s = S.newSave(), i = MISSIONS.findIndex(m => m.training), m = MISSIONS[i];
  for(let l=1; l<=MISSIONS[i+1].lesson; l++) s.lessonProgress[l] = {stars:1, completed:true};
  s.missionsCompleted = MISSIONS.slice(0,i).map(x => x.id);
  assert.ok(!E.isMissionUnlocked(s,MISSIONS[i+1].id) && E.startFlight(s,m) && s.tickets===0);
  const before = s.credits; assert.equal(E.finishFlight(s,m,{time:30,accuracy:90}).credits, m.reward);
  assert.ok(E.isMissionUnlocked(s,MISSIONS[i+1].id) && E.startFlight(s,m));
  assert.equal(E.finishFlight(s,m,{time:5,accuracy:100}).credits, 0);
  assert.deepEqual([s.credits-before, s.bestTimes[m.id]], [m.reward,undefined]);
  // Wer schon weiter ist, verliert nichts
  const far = S.newSave(); far.missionsCompleted = ['mars'];
  assert.ok(E.isMissionUnlocked(far,'mars') && E.nextMission({...far,missionsCompleted:MISSIONS.filter(x => !x.training).map(x => x.id)})===m);
});

test('stärkere Teile sind immer erlaubt', () => {
  const s = S.newSave(); s.credits = 99999;
  PARTS.forEach(p => E.buyPart(s,p.id));
  assert.equal(E.buyPart(s,'engine_large'), false, 'nur einmal kaufen');
  for(const m of MISSIONS) assert.ok(E.mountFor(s,m), m.id);
});

test('jede Mission ist beim Öffnen auch mit nur 1 Stern pro Lektion bezahlbar', () => {
  const s = S.newSave(); let lessons = 0;
  for(const m of MISSIONS){
    while(lessons<m.lesson){
      assert.ok(lessons>=m.lesson || !E.isMissionUnlocked(s,m.id), `${m.id} zu früh offen`);
      E.finishLesson(s,LESSONS[lessons],{accuracy:LESSONS[lessons].minAcc}); lessons++;
    }
    assert.ok(E.isMissionUnlocked(s,m.id), `${m.id} nach Lektion ${m.lesson} noch zu`);
    E.missionNeeds(s,m).filter(n => n.state==='buy').forEach(n => assert.ok(E.buyPart(s,n.part.id)));
    assert.ok(E.mountFor(s,m), m.id);
    s.tickets = 1; E.startFlight(s,m);
    E.finishFlight(s,m,{time:30, speed:1, fuelPct:10});
  }
});

test('zwischen zwei neuen Missionen liegen höchstens drei Lektionen, am Anfang zwei. Das Finale kommt nach der letzten', () => {
  assert.deepEqual([MISSIONS.at(-1).id, MISSIONS.at(-1).lesson], ['home',LESSONS.at(-1).id]);
  MISSIONS.slice(1,-1).forEach((m,i) => assert.ok(m.lesson-MISSIONS[i].lesson<=(m.lesson<=17?2:3), m.id));
});

test('Lektionen verlangen nur gelernte Tasten', () => {
  const shown = new Set();   // auch die Leertaste muss eingeführt sein, bevor ein Text sie braucht
  for(const l of LESSONS){ l.newKeys.forEach(k => shown.add(k)); assert.ok(shown.has(' ') || !(l.practiceText+l.testText).includes(' '), `Leertaste in Lektion ${l.id}`); }
  const problems = [];
  for(const variant of ['ch','de']) for(const base of LESSONS){
    const l = localizeLesson(base,variant), keys = learnedKeys(l.id,variant);
    for(const k of ['practiceText','testText']) for(const w of l[k].split(' '))
      if(!canType(w,keys)) problems.push(`${variant} L${l.id} ${k}: ${w}`);
    const fingers = l.useNumpad ? NUMPAD_FINGER_MAP : FINGER_MAP;
    l.newKeys.filter(k => !['Shift',' ','!','?'].includes(k)).forEach(k => assert.ok(fingers[k], `${l.id} ${k}`));
    assert.ok(gameWords(l.id,variant).length>=3);
  }
  assert.deepEqual(problems, []);
});

test('neue Buchstaben werden wirklich geübt, und der Wortschatz kennt alle', () => {
  const count = (text, k) => text.toLowerCase().split(k).length-1;
  for(const variant of ['ch','de']) for(const base of LESSONS){
    const l = localizeLesson(base,variant);
    for(const k of l.newKeys.filter(k => /^\p{L}$/u.test(k))) assert.ok(count(l.practiceText,k)>=3 && count(l.testText,k)>=2, `${variant} L${l.id}: «${k}» kommt zu selten vor`);
  }
  for(const k of 'abcdefghijklmnopqrstuvwxyzäöü') assert.ok(WORD_POOL.filter(w => w.toLowerCase().includes(k)).length>=3, `Wortschatz: «${k}»`);
});

test('Übung: zweite Zeile mit den neuen Tasten, ab und zu alle Buchstaben', () => {
  for(const variant of ['ch','de']) for(const base of LESSONS) for(let i=0; i<20; i++){
    const l = localizeLesson(base,variant), keys = learnedKeys(l.id,variant), {lines,review} = practiceLines(l,variant), letters = [...keys].filter(k => /^\p{L}$/u.test(k));
    const name = `${variant} L${l.id}: ${lines[1]}`;
    if(!review && !l.newKeys.some(k => /^\p{L}$/u.test(k))){ assert.equal(lines.length,1,name); continue; }
    assert.ok(canType(lines[1],keys) && lines[1].length>=20 && lines[1].length<=63, name);
    for(const k of review ? letters : l.newKeys.filter(k => letters.includes(k))) assert.ok(lines[1].toLowerCase().includes(k), `${name} ohne «${k}»`);
  }
  assert.ok(REVIEW_LESSONS.every((id,i) => !i || id-REVIEW_LESSONS[i-1]<=4));
  assert.ok(new Set(Array.from({length:10},() => reviewText(20))).size>5, 'jedes Mal neu gemischt');
  // «Test: Alle Buchstaben» hält, was der Titel verspricht
  for(const variant of ['ch','de']){
    const text = localizeLesson(LESSONS.find(l => l.id===20),variant).testText;
    assert.deepEqual([...learnedKeys(20,variant)].filter(k => !text.includes(k)), [], variant);
  }
});

test('ß-Variante', () => {
  assert.equal(spell('Grosse Füsse, heisse Strasse, weiss, aber Wasser und müssen','de'), 'Große Füße, heiße Straße, weiß, aber Wasser und müssen');
  assert.equal(spell('gross','ch'), 'gross');
  assert.ok(localizeLesson(LESSONS[18],'de').testText.includes('ß'));
  assert.ok(!JSON.stringify(LESSONS.map(({de,...l}) => l)).includes('ß'));
});

test('Tipp-Runde und Problemtasten', () => {
  const r = new TypingRound('fj fj');
  r.press('f',1000); r.press('k',2000); r.backspace(); [...'j fj'].forEach((c,i) => r.press(c,3000+i*1000));
  assert.deepEqual([r.done, r.errors, r.accuracy, r.seconds()], [true,1,83,5]);
  const stats = {};
  for(let i=0;i<2;i++){ const q = new TypingRound('sls'); ['x','l','s'].forEach(k => q.press(k)); updateKeyStats(stats,q); }
  assert.deepEqual(weakKeys(stats), ['s']);
  const text = trainingText(['s'],3);
  assert.ok(text.includes('sss') && canType(text.replaceAll(' ',''),learnedKeys(3)));
  for(let i=0;i<9;i++){ const q = new TypingRound('ssss'); [...'ssss'].forEach(k => q.press(k)); updateKeyStats(stats,q); }
  assert.deepEqual(weakKeys(stats), [], 'gelernte Tasten verschwinden');
});

test('Vorschaubild für geteilte Links: vollständige Adresse, vorhanden und klein genug für WhatsApp', () => {
  const image = readFileSync('index.html','utf8').match(/og:image" content="https:\/\/retomarek\.github\.io\/galactic_typewriter\/([^"]+)"/)?.[1];
  assert.ok(image && statSync(image).size<300000);
});

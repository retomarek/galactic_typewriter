// Spielstände dürfen nie verloren gehen: mehrere Tabs, kaputte Daten, voller Speicher, seltsame Dateien
import test from 'node:test';
import assert from 'node:assert/strict';

const data = {};
let full = false;
// Object.keys(localStorage) liefert wie im Browser die Schlüssel
globalThis.localStorage = new Proxy(data, {get:(t,k) => ({
  getItem:key => key in t ? t[key] : null,
  setItem:(key,v) => { if(full) throw new Error('QuotaExceededError'); t[key] = String(v); },
  removeItem:key => { delete t[key]; },
})[k]});
const S = await import('../js/core/storage.js');
const reset = () => { full = false; Object.keys(data).forEach(k => delete data[k]); };
const kid = name => ({name, avatar:'👽', spelling:'ch'});
const names = () => S.loadPlayers().list.map(p => p.name);

test('zwei Tabs löschen sich keine Spieler', () => {
  reset();
  const a = S.loadPlayers(), b = S.loadPlayers();
  const anna = S.addPlayer(a,kid('Anna'));
  S.addPlayer(b,kid('Ben'));
  assert.deepEqual(names(), ['Anna','Ben']);
  S.removePlayer(b,anna.id);
  S.setCurrent(a,anna.id);
  assert.deepEqual(names(), ['Ben'], 'gelöschte kommen nicht zurück');
});

test('kaputte Spielerliste wird aus den Spielständen wiederhergestellt', () => {
  reset();
  const p = S.addPlayer(S.loadPlayers(),kid('Anna'),{...S.newSave(),credits:777});
  data['galacticTyper.players'] = '{kaputt';
  const players = S.loadPlayers();
  assert.equal(S.loadSave(players.list[0].id).credits, 777);
  S.addPlayer(players,kid('Ben'));
  assert.equal(S.loadSave(p.id).credits, 777);
  assert.equal(names().length, 2);
});

test('voller Speicher: weiterspielen und warnen', () => {
  reset();
  const players = S.loadPlayers(), p = S.addPlayer(players,kid('Anna'));
  full = true;
  S.writeSave(p.id,{...S.newSave(),credits:777});
  assert.ok(S.storageBroken());
  assert.equal(S.loadSave(p.id).credits, 777);
  full = false;
  S.writeSave(p.id,{...S.newSave(),credits:778});
  assert.ok(!S.storageBroken());
});

test('alter Stand unter galacticTyper wird übernommen, das Original bleibt', () => {
  reset();
  const old = JSON.stringify({credits:10,lessonProgress:{1:{stars:2,completed:true}},inventory:{astronaut:1}});
  data.galacticTyper = old;
  const [p] = S.loadPlayers().list;
  assert.equal(S.loadSave(p.id).credits, 150);
  S.backupSave(p.id);
  assert.equal(data.galacticTyper, old);
  assert.equal(JSON.parse(data[`galacticTyper.backup.${p.id}.v0`]).credits, 10, 'Kopie vor der Umwandlung bleibt');
  S.removePlayer(S.loadPlayers(),p.id);
  assert.deepEqual(names(), []);
  assert.deepEqual(Object.keys(data).filter(k => k.includes(p.id)), []);
});

test('Dateien mit Unsinn machen nichts kaputt und schmuggeln kein HTML ein', () => {
  const html = '<img onerror=x>';
  for(const version of [1.5,-1,'2',null,2]){
    const s = S.parseImport(JSON.stringify({version, credits:html, tickets:-3, refund:html, lastExport:html, parts:{owned:['gibtsnicht','tank_small','tank_small'],mounted:{tank:'engine_large'}},
      lessonProgress:{1:null,2:{stars:7,gameHighscore:html},3:{stars:-1,completed:true},x:{stars:1}}, keyStats:{a:null,b:[1,2]}, bestTimes:{moon:html}, missionsCompleted:[html,1]}));
    assert.ok(s, `Version ${version}`);
    assert.ok(!JSON.stringify({...s,missionsCompleted:[]}).includes('<img'));
    assert.deepEqual([Object.keys(s.lessonProgress), s.lessonProgress[2].stars, s.lessonProgress[3].stars, s.keyStats], [['2','3'],3,0,{b:[1,2]}]);
  }
  for(const t of ['','[]','null','{"lessonProgress":[]}','{"credits":1}']) assert.equal(S.parseImport(t), null);
});

// Ein voller Spielstand je Version, so wie er bei Kindern im Browser liegt. Bestehende Einträge nie ändern.
// Neue Version: Schritt an MIGRATIONS anhängen und hier den neuen Stand ergänzen.
const SAVES = [
  {credits:500, lessonProgress:{1:{stars:3,completed:true}}, inventory:{engine_small:2,astronaut:1}, missionsCompleted:['orbit'], bestTimes:{orbit:50,moon:40}},
  {version:1, credits:500, lessonProgress:{1:{stars:3,completed:true}}, inventory:{engine_small:2,astronaut:1}, missionsCompleted:['orbit'], bestTimes:{orbit:50,moon:40}},
  {version:2, credits:740, tickets:2, refund:0, lastExport:5, remindedAt:6,
    lessonProgress:{1:{stars:3,accuracy:97,wpm:21,completed:true,gameHighscore:120,gamePlayed:true,blind:true}},
    parts:{owned:['engine_small'],mounted:{engine:'engine_small',tank:null,top:null}},
    missionsCompleted:['orbit'], gamePlays:{1:2}, bestTimes:{moon:40}, freeTries:{moon:1}, keyStats:{f:[9,1]}},
  {version:3, credits:740, tickets:2, refund:0, lastExport:5, remindedAt:6,
    lessonProgress:{1:{stars:3,accuracy:97,wpm:21,completed:true,gameHighscore:120,gamePlayed:true,blind:true}},
    parts:{owned:['engine_small'],mounted:{engine:'engine_small',tank:null,top:null}},
    missionsCompleted:['orbit'], gamePlays:{1:2}, bestTimes:{moon:40}, oldBestTimes:{orbit:50,mars:31}, freeTries:{moon:1}, keyStats:{f:[9,1]}},
  {version:4, credits:740, tickets:2, refund:0, lastExport:5, remindedAt:6,
    lessonProgress:{1:{stars:3,accuracy:97,wpm:21,apm:118,completed:true,gameHighscore:120,gamePlayed:true,blind:true}},
    parts:{owned:['engine_small'],mounted:{engine:'engine_small',tank:null,top:null}},
    missionsCompleted:['orbit'], gamePlays:{1:2}, bestTimes:{moon:40}, oldBestTimes:{orbit:50,mars:31}, freeTries:{moon:1}, keyStats:{f:[9,1]},
    speed:{best:112, runs:[[1798800000000,98,93],[1798900000000,112,95]]}},
  {version:5, credits:740, tickets:2, refund:0, lastExport:5, remindedAt:6,
    lessonProgress:{1:{stars:3,accuracy:97,wpm:21,apm:118,completed:true,gameHighscore:120,gamePlayed:true,blind:true}},
    parts:{owned:['engine_small'],mounted:{engine:'engine_small',tank:null,top:null}},
    missionsCompleted:['orbit'], gamePlays:{1:2}, bestTimes:{moon:40}, oldBestTimes:{orbit:50,mars:31}, freeTries:{moon:1}, keyStats:{f:[9,1]},
    speed:{best:112, runs:[[1798800000000,98,93,13],[1798900000000,112,95,0]]}},
  {version:6, credits:740, tickets:2, refund:0, lastExport:5, remindedAt:6,
    lessonProgress:{1:{stars:3,accuracy:97,wpm:21,apm:118,completed:true,gameHighscore:120,gamePlayed:true,blind:true}},
    parts:{owned:['engine_small'],mounted:{engine:'engine_small',tank:null,top:null}},
    missionsCompleted:['orbit'], gamePlays:{1:2}, bestTimes:{moon:40}, bestHits:{dart:88}, oldBestTimes:{orbit:50,mars:31}, freeTries:{moon:1}, keyStats:{f:[9,1]},
    speed:{best:112, runs:[[1798800000000,98,93,13],[1798900000000,112,95,0]]}},
];
const shape = s => [Object.keys(s).sort(), Object.keys(s.lessonProgress[1]).sort(), Object.keys(s.parts).sort(), Object.keys(s.parts.mounted).sort()];

test('Format geändert? Dann braucht es eine neue Version mit Umwandlung', () => {
  const hint = 'Das Format des Spielstands hat sich geändert: MIGRATIONS in js/core/storage.js und SAVES in diesem Test ergänzen.';
  assert.equal(SAVES.length, S.SAVE_VERSION+1, hint);
  const now = SAVES.at(-1);
  assert.deepEqual(shape(S.normalize({version:S.SAVE_VERSION, lessonProgress:{1:{}}})), shape(now), hint);
  assert.deepEqual(S.normalize(now), now, hint);
});

test('Stände aller früheren Versionen werden im Browser umgewandelt und behalten ihren Fortschritt', () => {
  SAVES.forEach((old,v) => {
    reset();
    const p = S.addPlayer(S.loadPlayers(),kid('Anna'),old), s = S.loadSave(p.id);
    assert.deepEqual([s.version,s.credits,s.lessonProgress[1].stars,s.parts.owned,s.missionsCompleted,s.bestTimes], [S.SAVE_VERSION,740,3,['engine_small'],['orbit'],{moon:40}], `Version ${v}`);
    assert.equal(JSON.parse(data[`galacticTyper.save.${p.id}`]).version, S.SAVE_VERSION, 'umgewandelt gespeichert');
    if(v<S.SAVE_VERSION) assert.deepEqual(JSON.parse(data[`galacticTyper.backup.${p.id}.v${v}`]), old, 'Kopie des alten Stands');
    assert.deepEqual(S.loadSave(p.id).credits, 740, 'nur einmal umgewandelt');
  });
});

test('Version 3: Rekorde der neuen Tippspiele beginnen neu, Erfolge und die übrigen Rekorde bleiben', () => {
  const done = ['telescope','asteroid','mars','moon'];
  const s = S.parseImport(JSON.stringify({version:2, credits:5, tickets:3, lessonProgress:{}, missionsCompleted:done, bestTimes:{telescope:60,asteroid:30,mars:25,moon:20}, oldBestTimes:{orbit:96}}));
  assert.deepEqual([s.bestTimes, s.oldBestTimes, s.missionsCompleted, s.credits, s.tickets], [{moon:20}, {orbit:96,telescope:60,asteroid:30,mars:25}, done, 5, 3]);
});

test('Version 4: bestes Tempo pro Lektion kommt aus den bisherigen Wörtern pro Minute', () => {
  const s = S.parseImport(JSON.stringify({version:3, lessonProgress:{7:{stars:2,completed:true,wpm:18},8:{stars:1,completed:true,wpm:null}}}));
  assert.deepEqual([s.lessonProgress[7].apm, s.lessonProgress[8].apm, s.speed], [90,0,{best:0,runs:[]}]);
});

test('Version 5: frühere Tempo-Tests bleiben, ihre Lektion ist unbekannt', () => {
  const s = S.parseImport(JSON.stringify({version:4, lessonProgress:{}, speed:{best:112, runs:[[1,98,93],[2,112,95],'kaputt']}}));
  assert.deepEqual(s.speed, {best:112, runs:[[1,98,93,0],[2,112,95,0]]});
});

test('Version 6: bei DART zählt die Genauigkeit, der Zeitrekord bleibt aufgehoben', () => {
  const s = S.parseImport(JSON.stringify({version:5, lessonProgress:{}, missionsCompleted:['dart'], bestTimes:{dart:24,moon:20}, oldBestTimes:{orbit:96}}));
  assert.deepEqual([s.bestTimes, s.oldBestTimes, s.bestHits, s.missionsCompleted], [{moon:20}, {orbit:96,dart:24}, {}, ['dart']]);
});

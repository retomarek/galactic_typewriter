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

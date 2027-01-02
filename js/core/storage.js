// Spielstände und Spieler im localStorage. Alles bleibt im Browser.
//
// Ändert sich die Struktur des Spielstands: hinten eine Funktion an MIGRATIONS anhängen, bestehende nie ändern,
// und in tests/storage.test.js den neuen Stand bei SAVES ergänzen (der Test schlägt sonst fehl).
// MIGRATIONS[n] macht aus Version n die Version n+1. Neue Felder brauchen zudem einen Standardwert in normalize().
import { PARTS, partById } from '../data/parts.js';

const PLAYERS_KEY = 'galacticTyper.players';
const LEGACY_KEY = 'galacticTyper';            // Ein-Spieler-Version
const saveKey = id => `galacticTyper.save.${id}`;
const backupKey = id => `galacticTyper.backup.${id}`;

const obj = v => (v && typeof v==='object' && !Array.isArray(v)) ? v : {};
const arr = v => Array.isArray(v) ? v : [];
const num = (v, d) => Number.isFinite(v) ? v : d;

// Preise der alten Version, für die Erstattung in 1 → 2
const OLD_PRICES = {engine_small:100, engine_medium:280, engine_large:650, tank_small:50, tank_medium:130, tank_large:320,
  payload_capsule:300, service_module:350, lander_module:400, astronaut:140};
const OLD_FUEL_PRICE = 2.5; // pro Einheit

export const MIGRATIONS = [
  // 0 → 1: Versionsnummer eingeführt
  s => s,
  // 1 → 2: drei Plätze statt Inventar. Doppelte und weggefallene Teile werden voll erstattet.
  ({inventory, rocket, ...s}) => {
    const inv = obj(inventory), owned = [];
    let refund = Math.round(num(inv.fuel,0)*OLD_FUEL_PRICE);
    for(const [id,price] of Object.entries(OLD_PRICES)){
      const n = num(inv[id],0);
      if(n<=0) continue;
      const keep = partById(id) ? 1 : 0;
      if(keep) owned.push(id);
      refund += (n-keep)*price;
    }
    const strongest = slot => PARTS.filter(p => p.slot===slot && owned.includes(p.id)).pop()?.id || null;
    const {orbit, ...bestTimes} = obj(s.bestTimes); // ISS-Strecke ist neu, alter Rekord bleibt aufgehoben
    return {...s, credits:num(s.credits,150)+refund, refund, tickets:2,
      parts:{owned, mounted:{engine:strongest('engine'), tank:strongest('tank'), top:owned.includes('payload_capsule')?'payload_capsule':strongest('top')}},
      bestTimes, oldBestTimes:orbit ? {orbit} : {}};
  },
  // 2 → 3: Teleskop, Asteroid und Mars sind neu Tippspiele. Ihre alten Rekorde bleiben aufgehoben.
  s => {
    const bestTimes = {...obj(s.bestTimes)}, oldBestTimes = {...obj(s.oldBestTimes)};
    for(const id of ['telescope','asteroid','mars']) if(id in bestTimes){ oldBestTimes[id] = bestTimes[id]; delete bestTimes[id]; }
    return {...s, bestTimes, oldBestTimes};
  },
  // 3 → 4: Tempo-Test mit Rekord und Verlauf, dazu das beste Tempo pro Lektion in Anschlägen (bisher nur Wörter pro Minute)
  s => ({...s, speed:{best:0, runs:[]},
    lessonProgress:Object.fromEntries(Object.entries(obj(s.lessonProgress)).map(([id,p]) => [id, p===obj(p) ? {...p, apm:num(p.wpm,0)*5} : p]))}),
  // 4 → 5: Jeder Tempo-Test merkt sich die weiteste Lektion, damit die Kurve die gelernten Buchstaben zeigen kann (0 = unbekannt)
  s => ({...s, speed:{...obj(s.speed), runs:arr(obj(s.speed).runs).filter(Array.isArray).map(r => [...r.slice(0,3), 0])}}),
  // 5 → 6: Bei der Mission DART zählt die Genauigkeit statt der Zeit. Der alte Zeitrekord bleibt aufgehoben.
  s => {
    const {dart, ...bestTimes} = obj(s.bestTimes);
    return {...s, bestTimes, oldBestTimes:{...obj(s.oldBestTimes), ...(dart===undefined ? {} : {dart})}, bestHits:{}};
  },
];
export const SPEED_RUNS = 100;   // so viele Tempo-Tests bleiben im Verlauf
export const SAVE_VERSION = MIGRATIONS.length;

const int = (v, min, max, d) => Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : d;
const filterMap = (o, ok) => Object.fromEntries(Object.entries(obj(o)).filter(([,v]) => ok(v)));
const numbers = o => filterMap(o, v => Number.isFinite(v) && v>=0);

// blind: Abzeichen des früheren Blindflugs. Wird nicht mehr gebraucht, bleibt aber erhalten.
const lessonEntry = e => ({...e, stars:int(e.stars,0,3,0), accuracy:int(e.accuracy,0,100,0), wpm:int(e.wpm,0,999,null), apm:int(e.apm,0,5000,0),
  completed:!!e.completed, gameHighscore:int(e.gameHighscore,0,1e9,0), gamePlayed:!!e.gamePlayed, blind:!!e.blind});

// Ergänzt fehlende Felder und verwirft Unbrauchbares. Geladene Dateien können alles Mögliche enthalten,
// und diese Werte landen in der Oberfläche: darum sind es hier garantiert Zahlen und bekannte IDs.
export function normalize(s){
  const parts = obj(s.parts), mounted = obj(parts.mounted);
  const owned = [...new Set(arr(parts.owned))].filter(id => partById(id));
  const slot = name => partById(mounted[name])?.slot===name && owned.includes(mounted[name]) ? mounted[name] : null;
  return {
    ...s,
    credits: int(s.credits,0,1e9,150),
    tickets: int(s.tickets,0,99,0),
    refund: int(s.refund,0,1e9,0),
    lastExport: int(s.lastExport,0,1e15,0),
    remindedAt: int(s.remindedAt,0,1e15,0),
    lessonProgress: Object.fromEntries(Object.entries(filterMap(s.lessonProgress, v => v===obj(v))).filter(([id]) => /^\d+$/.test(id)).map(([id,e]) => [id,lessonEntry(e)])),
    parts: {owned, mounted:{engine:slot('engine'), tank:slot('tank'), top:slot('top')}},
    missionsCompleted: [...new Set(arr(s.missionsCompleted))].filter(id => typeof id==='string'),
    gamePlays: numbers(s.gamePlays),
    bestTimes: numbers(s.bestTimes),
    bestHits: Object.fromEntries(Object.entries(numbers(s.bestHits)).map(([id,v]) => [id,int(v,0,100,0)])),   // Rekorde in % genau getroffen
    oldBestTimes: numbers(s.oldBestTimes),   // Rekorde von Missionen, die später anders wurden
    freeTries: numbers(s.freeTries),
    speed: {best:int(obj(s.speed).best,0,2000,0),   // runs: [[Zeitpunkt, Anschläge pro Minute, Genauigkeit, weiteste Lektion]]
      runs:arr(obj(s.speed).runs).filter(r => Array.isArray(r) && r.length===4 && r.every(v => Number.isFinite(v) && v>=0)).slice(-SPEED_RUNS)},
    keyStats: filterMap(s.keyStats, v => Array.isArray(v) && v.length===2 && v.every(Number.isFinite)),   // {taste: [richtig, falsch]}
  };
}

export const newSave = () => normalize({version:SAVE_VERSION, credits:150, tickets:0});

export const isSaveData = s => !!s && typeof s==='object' && !!s.lessonProgress && typeof s.lessonProgress==='object' && !Array.isArray(s.lessonProgress);

const versionOf = s => Number.isInteger(s.version) && s.version>=0 ? s.version : s.parts ? SAVE_VERSION : 0;

export function migrate(s){
  const from = versionOf(s);
  for(let v=from; v<SAVE_VERSION; v++) s = MIGRATIONS[v](s);
  return normalize({...s, version:Math.max(from, SAVE_VERSION)});
}

// ── Lesen und Schreiben ───────────────────────
// Ist der Browser-Speicher voll oder gesperrt, spielt man im Arbeitsspeicher weiter und wird gewarnt.
const memory = new Map();
let readOnly = false;
export const setReadOnly = () => { readOnly = true; };
export const storageBroken = () => memory.size>0;

function read(key){
  try { return JSON.parse(memory.has(key) ? memory.get(key) : localStorage.getItem(key)); } catch(e){ return null; }
}
function write(key, value){
  if(readOnly) return;
  const text = JSON.stringify(value);
  try { localStorage.setItem(key, text); memory.delete(key); } catch(e){ memory.set(key, text); }
}
function remove(key){
  if(readOnly) return;
  memory.delete(key);
  try { localStorage.removeItem(key); } catch(e){ /* gesperrt */ }
}
function keys(prefix){
  let all = [];
  try { all = Object.keys(localStorage); } catch(e){ /* gesperrt */ }
  return [...new Set([...all, ...memory.keys()])].filter(k => k.startsWith(prefix));
}

const newId = () => Date.now().toString(36)+Math.random().toString(36).slice(2,6);

export function loadPlayers(){
  const data = read(PLAYERS_KEY);
  if(Array.isArray(data?.list)) return {...data, list:data.list.filter(p => typeof p?.id==='string')};
  // Liste fehlt oder ist kaputt: aus den Spielständen wiederherstellen
  const list = keys(saveKey('')).map((k,i) => ({id:k.slice(saveKey('').length), name:`Spieler ${i+1}`, avatar:'🧑‍🚀', spelling:'ch'}));
  // Stand der alten Ein-Spieler-Version übernehmen (das Original bleibt liegen)
  const old = read(LEGACY_KEY);
  if(!list.length && isSaveData(old)){
    list.push({id:newId(), name:'Spieler 1', avatar:'🧑‍🚀', spelling:'ch'});
    write(saveKey(list[0].id), old);
  }
  const players = {list, current:list[0]?.id || null};
  if(list.length) write(PLAYERS_KEY, players);
  return players;
}

// Ändert die Liste immer auf dem neusten Stand, damit zwei offene Tabs sich nichts löschen
function changePlayers(players, change){
  const fresh = loadPlayers();
  if(readOnly) fresh.list = players.list;
  change(fresh);
  Object.assign(players, fresh);
  write(PLAYERS_KEY, fresh);
}
export const setCurrent = (players, id) => changePlayers(players, p => { p.current = id; });
export const updatePlayer = (players, id, values) => changePlayers(players, p => { Object.assign(p.list.find(x => x.id===id)||{}, values); });

export function addPlayer(players, {name, avatar, spelling}, save){
  const player = {id:newId(), name, avatar, spelling};
  // Zuerst die Liste: Ein Spielstand ohne Eintrag gilt in loadPlayers als verlorener Spieler
  changePlayers(players, p => { p.list.push(player); p.current = player.id; });
  write(saveKey(player.id), save || newSave());
  return player;
}
export function removePlayer(players, id){
  changePlayers(players, p => { p.list = p.list.filter(x => x.id!==id); if(p.current===id) p.current = null; });
  [saveKey(id), ...keys(backupKey(id))].forEach(remove);
}

export function loadSave(id){
  const raw = read(saveKey(id));
  if(isSaveData(raw)){
    if(raw.version===SAVE_VERSION) return normalize(raw);
    write(`${backupKey(id)}.v${versionOf(raw)}`, raw); // Stand vor der Umstellung aufheben, eigener Schlüssel pro Version
    const s = migrate(raw);
    writeSave(id, s);
    return s;
  }
  // Fehlt oder ist kaputt: neuste Sicherungskopie, sonst neu
  const backup = [backupKey(id), ...keys(`${backupKey(id)}.v`).sort().reverse()].map(read).find(isSaveData);
  return backup ? migrate(backup) : newSave();
}
export const writeSave = (id, s) => write(saveKey(id), {...s, savedAt:Date.now()});
export const isSaveKey = (key, id) => key===saveKey(id);
export const isPlayersKey = key => key===PLAYERS_KEY;
// Beim Start jeder Sitzung
export function backupSave(id){
  const raw = read(saveKey(id));
  if(isSaveData(raw)) write(backupKey(id), raw);
}

// ── Datei ─────────────────────────────────────
export function parseImport(text){
  let data;
  try { data = JSON.parse(text); } catch(e){ return null; }
  return isSaveData(data) ? migrate(data) : null;
}

// Spielstände und Spieler im localStorage. Alles bleibt im Browser.
//
// Ändert sich die Struktur des Spielstands: hinten eine Funktion an MIGRATIONS anhängen, bestehende nie ändern.
// MIGRATIONS[n] macht aus Version n die Version n+1. Neue Felder brauchen nur einen Standardwert in normalize().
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
];
export const SAVE_VERSION = MIGRATIONS.length;

// Ergänzt fehlende Felder, ohne vorhandene Werte zu ändern
export function normalize(s){
  const parts = obj(s.parts), mounted = obj(parts.mounted);
  return {
    ...s,
    credits: num(s.credits,150),
    tickets: num(s.tickets,0),
    lessonProgress: obj(s.lessonProgress),
    parts: {owned:arr(parts.owned), mounted:{engine:mounted.engine||null, tank:mounted.tank||null, top:mounted.top||null}},
    missionsCompleted: arr(s.missionsCompleted),
    gamePlays: obj(s.gamePlays),
    bestTimes: obj(s.bestTimes),
    freeTries: obj(s.freeTries),
    keyStats: obj(s.keyStats),   // {taste: [richtig, falsch]}
  };
}

export const newSave = () => normalize({version:SAVE_VERSION, credits:150, tickets:0});

export const isSaveData = s => !!s && typeof s==='object' && !!s.lessonProgress && typeof s.lessonProgress==='object' && !Array.isArray(s.lessonProgress);

export function migrate(s){
  for(let v=num(s.version,0); v<SAVE_VERSION; v++) s = MIGRATIONS[v](s);
  return normalize({...s, version:Math.max(num(s.version,0), SAVE_VERSION)});
}

// ── Lesen und Schreiben ───────────────────────
function read(key){
  try { return JSON.parse(localStorage.getItem(key)); } catch(e){ return null; }
}
function write(key, value){
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch(e){ return false; }
}

export function loadPlayers(){
  const data = read(PLAYERS_KEY);
  if(data && Array.isArray(data.list)) return data;
  const players = {list:[], current:null};
  // Stand der alten Ein-Spieler-Version übernehmen (das Original bleibt liegen)
  const old = read(LEGACY_KEY);
  if(isSaveData(old)) addPlayer(players, {name:'Spieler 1', avatar:'🧑‍🚀', spelling:'ch'}, old);
  return players;
}
export const savePlayers = players => write(PLAYERS_KEY, players);

export function addPlayer(players, {name, avatar, spelling}, save){
  const player = {id:Date.now().toString(36)+Math.random().toString(36).slice(2,6), name, avatar, spelling};
  write(saveKey(player.id), save || newSave());
  players.list.push(player);
  players.current = player.id;
  savePlayers(players);
  return player;
}
export function removePlayer(players, id){
  players.list = players.list.filter(p => p.id!==id);
  if(players.current===id) players.current = null;
  savePlayers(players);
  try { localStorage.removeItem(saveKey(id)); localStorage.removeItem(backupKey(id)); } catch(e){ /* gesperrt */ }
}

export function loadSave(id){
  const raw = read(saveKey(id));
  if(isSaveData(raw)){
    if(raw.version===SAVE_VERSION) return normalize(raw);
    write(backupKey(id), raw); // Stand vor der Umstellung aufheben
    const s = migrate(raw);
    writeSave(id, s);
    return s;
  }
  // Fehlt oder ist kaputt: Sicherungskopie, sonst neu
  const backup = read(backupKey(id));
  return isSaveData(backup) ? migrate(backup) : newSave();
}
export const writeSave = (id, s) => write(saveKey(id), {...s, savedAt:Date.now()});
// Beim Start jeder Sitzung und vor dem Import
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

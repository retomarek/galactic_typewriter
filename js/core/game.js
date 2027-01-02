// Der laufende Zustand: wer spielt und mit welchem Spielstand
import * as storage from './storage.js';
import { PARTS } from '../data/parts.js';
import { LESSONS } from '../data/lessons.js';
import { MISSIONS } from '../data/missions.js';

export const game = {
  players: {list:[], current:null},
  player: null,
  state: storage.newSave(),
  test: false,       // ?test=1: alles offen, nichts wird gespeichert
  demo: false,       // Einführung: Es läuft ein Probestand, der echte wartet
  toured: null,      // wer die Einführung seit dem Laden fertig gemacht hat
};

// Für die Einführung: Lektion, Space Typer und Shop laufen mit einem Probestand. Nichts davon wird gespeichert.
// Die 100 Credits reichen zusammen mit Tank und Triebwerk auch bei nur einem Stern für die Raumkapsel.
let real = null;
export function startDemo(){
  if(!game.demo) real = game.state;
  game.demo = true;
  game.state = storage.newSave();
  Object.assign(game.state, {credits:100, tickets:0});
  game.state.parts.owned = ['engine_small','tank_small'];
  Object.assign(game.state.parts.mounted, {engine:'engine_small', tank:'tank_small'});
}
export function endDemo(){
  if(!game.demo) return;
  game.demo = false;
  game.state = real;
  real = null;
}

export function initGame(){
  game.test = new URLSearchParams(location.search).has('test');
  if(game.test){
    storage.setReadOnly();
    game.player = {id:'test', name:'Test', avatar:'🔧', spelling:'ch'};
    Object.assign(game.state, {credits:50000, tickets:5});
    LESSONS.forEach(l => game.state.lessonProgress[l.id] = {stars:2, accuracy:90, wpm:20, completed:true});
    game.state.parts.owned = PARTS.map(p => p.id);
    game.state.missionsCompleted = MISSIONS.slice(0,-1).map(m => m.id);
    return;
  }
  game.players = storage.loadPlayers();
  const p = game.players.list.find(x => x.id===game.players.current);
  if(p) selectPlayer(p.id);
}

export function selectPlayer(id){
  endDemo();
  storage.setCurrent(game.players, id);
  game.player = game.players.list.find(p => p.id===id) || null;   // null: in einem anderen Tab gelöscht
  if(!game.player) return;
  game.state = storage.loadSave(id);
  storage.backupSave(id);
}

export function save(){
  if(!game.test && !game.demo && game.player) storage.writeSave(game.player.id, game.state);
}

// Ein anderer Tab hat gespeichert: übernehmen, sonst überschreibt dieser Tab den neueren Stand
export function syncFromOtherTab(key){
  if(game.test) return false;
  if(storage.isPlayersKey(key)){
    const {list} = storage.loadPlayers();
    game.players.list = list;
    if(game.player) game.player = list.find(p => p.id===game.player.id) || null;
    return true;
  }
  if(!game.player || !storage.isSaveKey(key, game.player.id)) return false;
  const s = storage.loadSave(game.player.id);
  if(game.demo){ real = s; return false; }
  game.state = s;
  return true;
}

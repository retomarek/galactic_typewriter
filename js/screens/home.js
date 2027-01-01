import { game, selectPlayer, save } from '../core/game.js';
import * as storage from '../core/storage.js';
import { totalStars } from '../core/economy.js';
import { askPersist, showPersist } from '../ui/persist.js';
import { AVATARS, avatar, hero } from '../ui/art.js';
import { $, esc, addScreen, onAction, show, refresh, toast } from '../ui/dom.js';

let creating = false;

function playerCard(p){
  const s = storage.loadSave(p.id);
  return `<div class="player-card">
    <button class="player-main" data-action="play" data-id="${p.id}">
      <span class="player-avatar">${avatar(p.avatar)}</span>
      <b>${esc(p.name)}</b>
      <span><i class="i i-star"></i> ${totalStars(s)} · ${s.credits} Credits</span>
    </button>
    <details class="player-menu"><summary aria-label="Mehr zu ${esc(p.name)}"><i class="i i-gear"></i></summary><div>
      <button data-action="spelling" data-id="${p.id}">${p.spelling==='de'?'Schreibweise: ß (ändern)':'Schreibweise: ss (ändern)'}</button>
      <button data-action="export" data-id="${p.id}"><i class="i i-save"></i> Spielstand sichern</button>
      <button data-action="remove" data-id="${p.id}"><i class="i i-trash"></i> Spieler löschen</button>
    </div></details>
  </div>`;
}

const form = () => `<form id="new-player" class="card new-player">
  <h2 class="sub-title">Neuer Spieler</h2>
  <label>Wie heisst du? <input name="name" maxlength="16" required autocomplete="off" placeholder="Dein Vorname oder ein Spitzname"></label>
  <fieldset><legend>Wähle deine Figur</legend><div class="avatars">${AVATARS.map((a,i) => `<label><input type="radio" name="avatar" value="${a}" ${i?'':'checked'}><span>${avatar(a)}</span></label>`).join('')}</div></fieldset>
  <fieldset><legend>Wie schreibst du?</legend>
    <label class="choice"><input type="radio" name="spelling" value="ch" checked> «gross» mit ss (Schweiz)</label>
    <label class="choice"><input type="radio" name="spelling" value="de"> «groß» mit ß (Deutschland, Österreich)</label></fieldset>
  <div class="btn-line"><button class="btn btn-green">Los geht's!</button>
    ${game.players.list.length?'<button type="button" class="btn btn-secondary" data-action="cancel-new">Abbrechen</button>':''}</div>
</form>`;

addScreen('home', {render(){
  const list = game.players.list;
  const open = creating || !list.length;
  $('#screen-home').innerHTML = `
    <div class="home-main">
    <h1 class="home-logo">Galactic Typer</h1>
    <p class="home-sub">Lerne tippen, baue deine Rakete und flieg bis zum Saturn.</p>
    ${open ? form() : `<h2 class="sub-title">Wer spielt?</h2>
      <div class="players">${list.map(playerCard).join('')}
        <button class="player-card player-new" data-action="new-player"><span class="player-avatar"><i class="i i-plus"></i></span>Neuer Spieler</button></div>`}
    <div class="home-foot">
      <button class="btn btn-secondary btn-sm" data-action="import"><i class="i i-folder"></i> Spielstand laden</button>
      <input type="file" id="import-file" accept=".json,application/json" hidden>
      <p><i class="i i-lock"></i> <b>Auf dem Server wird nichts gespeichert.</b> Name und Spielstand bleiben nur in diesem Browser. Löschst du die Browserdaten, ist alles weg. Sichere deinen Spielstand darum ab und zu!</p>
      <div id="persist" hidden>
        <p>Dein Browser darf den Spielstand löschen, wenn der Speicher knapp wird.</p>
        <button class="btn btn-secondary btn-sm" data-action="persist">Spielstand dauerhaft behalten</button>
        <p id="persist-help" hidden>Der Browser hat noch nicht zugestimmt. Hast du vorher Nein gewählt? Klicke links neben der Adresse auf das Symbol, erlaube dort den dauerhaften Speicher und versuche es nochmals. Gibt es dort nichts zu erlauben, entscheidet dein Browser selbst: Spiel weiter und versuche es später wieder.</p>
      </div>
    </div>
    </div>${hero()}`;
  showPersist();
  $('#new-player')?.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(e.target), name = d.get('name').trim();
    if(!name) return;
    const p = storage.addPlayer(game.players, {name, avatar:d.get('avatar'), spelling:d.get('spelling')});
    creating = false;
    askPersist();
    selectPlayer(p.id);
    show('map');
  });
  $('#import-file').addEventListener('change', importFile);
}, leave(){ creating = false; }});

const find = id => game.players.list.find(p => p.id===id);
onAction('play', ({id}) => { askPersist(); selectPlayer(id); game.player ? show('map') : refresh(); });
onAction('new-player', () => { creating = true; refresh(); $('#new-player input').focus(); });
onAction('cancel-new', () => { creating = false; refresh(); });
onAction('spelling', ({id}) => { storage.updatePlayer(game.players, id, {spelling:find(id).spelling==='de'?'ch':'de'});
  if(game.player) game.player = find(game.player.id);
  refresh(); });
onAction('remove', ({id}) => {
  const p = find(id);
  if(!confirm(`«${p.name}» mit allen Sternen und Credits löschen? Das lässt sich nicht rückgängig machen.`)) return;
  storage.removePlayer(game.players, id);
  if(game.player?.id===id) game.player = null;
  refresh();
});
onAction('export', ({id}) => exportPlayer(find(id)));
onAction('import', () => $('#import-file').click());

export function exportPlayer(p){
  const s = p.id===game.player?.id ? game.state : storage.loadSave(p.id);
  const data = {...s, player:{name:p.name, avatar:p.avatar, spelling:p.spelling}};
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)], {type:'application/json'}));
  a.download = `galactic-typer-${p.name.toLowerCase().replace(/[^a-z0-9äöüß]+/g,'-')}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  if(p.id===game.player?.id){ game.state.lastExport = Date.now(); save(); }
  toast('Spielstand gesichert!');
}

// Ein geladener Stand wird immer ein eigener Spieler, so wird nie etwas überschrieben
async function importFile(e){
  const file = e.target.files[0];
  e.target.value = '';
  if(!file) return;
  const data = storage.parseImport(await file.text());
  if(!data){ toast('Das ist kein Spielstand von Galactic Typer.'); return; }
  const {player, ...state} = data;
  const text = (v,d,n) => typeof v==='string' && v.trim() ? v.trim().slice(0,n) : d;
  const p = storage.addPlayer(game.players, {
    name:text(player?.name,`Spieler ${game.players.list.length+1}`,16),
    avatar:AVATARS.includes(player?.avatar) ? player.avatar : AVATARS[0],
    spelling:player?.spelling==='de' ? 'de' : 'ch'}, state);
  selectPlayer(p.id);
  refresh();
  toast(`Spielstand geladen: ${p.name}`);
}

import { game, selectPlayer, save } from '../core/game.js';
import * as storage from '../core/storage.js';
import { totalStars } from '../core/economy.js';
import { askPersist, showPersist } from '../ui/persist.js';
import { AVATARS, avatar, hero } from '../ui/art.js';
import { $, esc, addScreen, onAction, show, refresh, toast } from '../ui/dom.js';

let creating = false;
let editing = null;   // id des Spielers, der gerade geändert wird

const LEAD = 'Lerne tippen, baue deine Rakete und flieg bis zum Saturn.';
const count = (n, one, many) => `${n.toLocaleString('de-CH')} ${n===1?one:many}`;

// Spieler als Zeile: Figur, Name, Stand, Menü
function playerCard(p){
  const s = storage.loadSave(p.id);
  return `<div class="player-card">
    <button class="player-main" data-action="play" data-id="${p.id}">
      <span class="player-avatar">${avatar(p.avatar)}</span>
      <b>${esc(p.name)}</b>
      <span class="player-stats"><span>${count(totalStars(s),'Stern','Sterne')}</span><span>${count(s.credits,'Credit','Credits')}</span></span>
    </button>
    <details class="player-menu"><summary aria-label="Mehr zu ${esc(p.name)}"><i class="i i-gear"></i></summary><div>
      <button data-action="edit-player" data-id="${p.id}">Name und Figur ändern</button>
      <button data-action="export" data-id="${p.id}">Spielstand sichern</button>
      <button data-action="remove" data-id="${p.id}">Spieler löschen</button>
    </div></details>
  </div>`;
}

// Für neue Spieler und zum Ändern (dann ist p der Spieler)
const form = p => `<form id="new-player" class="new-player">
  <label class="field-name"><span>Wie heisst du?</span> <input name="name" maxlength="16" required autocomplete="off" spellcheck="false" placeholder="Dein Vorname oder ein Spitzname" value="${p ? esc(p.name) : ''}"></label>
  <fieldset><legend>Wähle deine Figur</legend><div class="avatars">${AVATARS.map(a => `<label><input type="radio" name="avatar" value="${a}" ${a===(AVATARS.includes(p?.avatar) ? p.avatar : AVATARS[0])?'checked':''}><span>${avatar(a)}</span></label>`).join('')}</div></fieldset>
  <fieldset><legend>Wie schreibst du?</legend><div class="choices">
    <label class="choice"><input type="radio" name="spelling" value="ch" ${p?.spelling==='de'?'':'checked'}> «gross» mit ss (Schweiz)</label>
    <label class="choice"><input type="radio" name="spelling" value="de" ${p?.spelling==='de'?'checked':''}> «groß» mit ß (Deutschland, Österreich)</label></div></fieldset>
  <div class="btn-line"><button class="btn btn-green">${p ? 'Speichern' : "Los geht's!"}</button>
    ${game.players.list.length?'<button type="button" class="btn btn-secondary" data-action="cancel-new">Abbrechen</button>':''}</div>
</form>`;

addScreen('home', {render(){
  const list = game.players.list;
  const edited = find(editing), open = creating || edited || !list.length;
  $('#screen-home').innerHTML = `
    <div class="home-main">
    <p class="wordmark">Galactic Typer</p>
    <div class="home-body">
    <h1 class="home-lead">${!list.length ? LEAD : edited ? `${esc(edited.name)} ändern` : creating ? 'Neuer Spieler' : 'Wer spielt?'}</h1>
    ${list.length && !open ? `<p class="home-sub">${LEAD}</p>` : ''}
    ${open ? form(edited) : `<div class="players">${list.map(playerCard).join('')}
        <button class="player-card player-new" data-action="new-player"><span class="player-avatar"><i class="i i-plus"></i></span>Neuer Spieler</button></div>`}
    </div>
    <div class="home-foot">
      <div class="save-info"><h2>Dein Spielstand bleibt auf diesem Computer</h2>
        <p>Du brauchst kein Konto, und nichts wird ins Internet geschickt. Nur wenn jemand im Browser den <b>Cache und die Websitedaten löscht</b>, ist auch der Spielstand weg.</p>
        <p><b>Tipp:</b> Speichere ihn ab und zu als Datei. Klicke dafür auf dieser Seite neben deinem Namen auf <kbd aria-label="die drei Punkte"><i class="i i-gear"></i></kbd> und dann auf «Spielstand sichern». Mit der Datei holst du ihn zurück, auch an einem anderen Computer.</p></div>
      <div class="foot-line"><button class="btn btn-quiet" data-action="import">Spielstand laden</button>
      <input type="file" id="import-file" accept=".json,application/json" hidden>
      <details class="save-help"><summary>So speicherst du ihn als Datei</summary>
        <ol><li>Klicke oben bei deinem Namen auf <kbd aria-label="Mehr"><i class="i i-gear"></i></kbd> und dann auf «Spielstand sichern».</li>
        <li>Dein Browser lädt eine Datei herunter, meist in den Ordner «Downloads». Bewahre sie gut auf.</li>
        <li>Willst du ihn zurückholen, klicke auf «Spielstand laden» und wähle die Datei. Das geht auch an einem anderen Computer.</li></ol></details>
      <div id="persist" hidden>
        <button class="btn btn-quiet" data-action="persist">Spielstand dauerhaft behalten</button>
        <p id="persist-help" hidden>Der Browser hat noch nicht zugestimmt. Hast du vorher Nein gewählt? Klicke links neben der Adresse auf das Symbol, erlaube dort den dauerhaften Speicher und versuche es nochmals. Gibt es dort nichts zu erlauben, entscheidet dein Browser selbst: Spiel weiter und versuche es später wieder.</p>
      </div></div>
    </div>
    </div><div class="hero-window parallax">${hero()}<p class="hero-caption">Saturn · 1,4 Milliarden Kilometer von der Sonne</p></div>`;
  showPersist();
  $('#new-player')?.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(e.target), name = d.get('name').trim();
    if(!name) return;
    const values = {name, avatar:d.get('avatar'), spelling:d.get('spelling')};
    if(edited){
      storage.updatePlayer(game.players, edited.id, values);
      if(game.player) game.player = find(game.player.id) || null;
      editing = null;
      refresh();
      toast('Gespeichert!');
      return;
    }
    const p = storage.addPlayer(game.players, values);
    creating = false;
    askPersist();
    selectPlayer(p.id);
    show('help');   // neue Spieler lesen zuerst, wie das Spiel geht
  });
  $('#import-file').addEventListener('change', importFile);
}, leave(){ creating = false; editing = null; }});

const find = id => game.players.list.find(p => p.id===id);
onAction('play', ({id}) => { askPersist(); selectPlayer(id); game.player ? show('map') : refresh(); });
onAction('new-player', () => { creating = true; refresh(); $('#new-player input').focus(); });
onAction('edit-player', ({id}) => { editing = id; refresh(); $('#new-player input').select(); });
onAction('cancel-new', () => { creating = false; editing = null; refresh(); });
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
  toast('Gesichert! Die Datei liegt meist im Ordner «Downloads».');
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

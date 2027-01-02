import { game, save } from '../core/game.js';
import { LESSONS } from '../data/lessons.js';
import { localizeLesson } from '../core/spelling.js';
import { keyLabel } from '../ui/keyboard.js';
import { FINGER_MAP, SIGN_FINGERS } from '../data/keyboard.js';
import { storageBroken } from '../core/storage.js';
import { weakKeys } from '../core/typing.js';
import * as E from '../core/economy.js';
import { major } from '../core/rank.js';
import { MISSIONS, FLIGHTS } from '../data/missions.js';
import { planet, miniRocket, starIcon, tripEarth, tripSaturn, bandSky } from '../ui/art.js';
import { $, esc, addScreen, onAction, show, refresh } from '../ui/dom.js';
import { exportPlayer } from './home.js';

// «Dein Ziel»: der eine nächste Schritt zur nächsten Mission, daneben die ganze Reise
function goalBanner(s){
  const goal = E.nextMission(s);
  const box = (title, text, btn='') => `<section class="goal">${bandSky()}<div class="goal-text"><small>Dein Ziel</small><h2>${title}</h2><p>${text}</p>${btn}</div>${trip(s,goal)}</section>`;
  const go = (to, label, cls='orange') => `<button class="btn btn-${cls} btn-sm" data-action="go" data-to="${to}">${label}</button>`;
  const lesson = E.nextLesson(s);
  const learn = `<button class="btn btn-green btn-sm" data-action="lesson" data-id="${lesson.id}">Lektion ${lesson.id} tippen</button>`;
  const m = goal;
  if(!m) return box('Alle Sterne holen', `Alle Missionen geschafft! Du hast <i class="i i-star"></i> ${E.totalStars(s)} von ${LESSONS.length*3}.`, learn);
  const title = m.name;
  const missing = E.lessonsMissing(s,m);
  if(missing && !E.isMissionUnlocked(s,m.id)) return box(title, `Öffnet sich nach Lektion ${m.lesson}. Noch ${missing} ${missing===1?'Lektion':'Lektionen'}!${s.tickets && s.missionsCompleted.length?' Hol dir bis dahin mit deinen Tickets neue Rekorde.':''}`, learn);
  if(m.training) return box(`Ausbildung: ${title}`, 'Bevor es weitergeht, lernst du etwas dazu. Das kostet kein Ticket.', go('mission','Zur Ausbildung','green'));
  const needs = E.missionNeeds(s,m), buy = needs.filter(n => n.state==='buy'), cost = E.missingCost(s,m);
  if(buy.length){
    const names = buy.map(n => n.part.name).join(', ');
    return s.credits>=buy[0].part.price ? box(title, `Du kannst dir etwas leisten! Dir fehlt: ${names}.`, go('shop','Zum Shop'))
      : box(title, `Dir fehlt: ${names}. Dafür brauchst du noch ${cost-s.credits} Credits. Die verdienst du mit Lektionen.`, learn);
  }
  if(!needs.every(n => n.ok)) return box(title, 'Du hast alle Teile. Bau sie jetzt ein!', go('workshop','Zur Werkstatt'));
  if(!E.canFly(s,m)) return box(title, 'Deine Rakete ist bereit! Für den Flug brauchst du ein Ticket: Bestehe einen Test.', learn);
  return box(title, 'Deine Rakete ist startklar!', go('mission','Zur Mission','green'));
}

// Reiseband: von der Erde zum Saturn, ein Stopp pro Mission. Beim Heimflug steht die Rakete am Saturn und schaut zurück, danach ist sie wieder bei der Erde.
// Die Rakete steht vor dem Ziel, bis dorthin ist die Linie geflogen.
function trip(s, goal){
  if(goal?.training) goal = MISSIONS.slice(MISSIONS.indexOf(goal)).find(m => !m.training);   // die Ausbildung ist kein Halt auf der Reise
  const stops = FLIGHTS.filter(m => m.flight.type!=='home'), back = !goal || !stops.includes(goal);
  const at = !goal ? .02 : back ? .985 : stops.indexOf(goal)/stops.length, done = m => s.missionsCompleted.includes(m.id);
  return `<button class="trip ${back?'trip-back':''}" data-action="go" data-to="mission" style="--at:${at.toFixed(4)}" aria-label="Deine Reise: ${FLIGHTS.filter(done).length} von ${FLIGHTS.length} Missionen geschafft. Zu den Missionen">
    ${tripEarth()}<span class="trip-track"><span class="trip-flown"></span>
    ${stops.map(m => `<span class="trip-stop ${done(m)?'done':m===goal?'target':''}"><i></i><span>${m.name}</span></span>`).join('')}
    <span class="trip-fly">${miniRocket(back?270:90)}</span></span>${tripSaturn()}</button>`;
}

// Die neuen Tasten einer Lektion, in der Farbe ihres Fingers wie auf der Tastatur
function newKeys(l){
  const comma = game.player.spelling==='de' ? ',' : '.';
  const keys = l.newKeys.includes('0') ? ['0–9'] : l.id===30 ? [comma] : l.newKeys;
  if(!keys.length) return '';
  const label = k => k===' ' ? 'Leertaste' : k.length>1 ? k : keyLabel(k);
  return `<span class="planet-keys" aria-label="Neue Tasten: ${keys.map(label).join(' ')}" title="Neue Tasten">${keys.map(k => `<kbd class="${l.useNumpad?'':`finger-${FINGER_MAP[k]||SIGN_FINGERS[k]||'none'}`}">${label(k)}</kbd>`).join('')}</span>`;
}

// Heisst die Lektion wie ihre Tasten, stehen die farbigen Tasten anstelle des Namens
const namedByKeys = l => l.newKeys.length>0 && l.title.split(/, | und /).every(w => l.newKeys.some(k => w===(k===' ' ? 'Leertaste' : keyLabel(k))));

const stars = n => starIcon(true).repeat(n)+starIcon(false).repeat(3-n);
function lessonRow(l, s, next){
  const p = s.lessonProgress[l.id], got = p?.stars||0, open = E.isLessonUnlocked(s,l.id);
  const left = E.lessonCredits(l,3)-E.lessonCredits(l,got);
  const note = !open ? '' : got<3 ? `bis ${left} Credits` : p.gameHighscore ? `<i class="i i-trophy"></i> ${p.gameHighscore}` : '';
  return `<button class="lesson-planet ${open?'':'locked'} ${l.id===next?'next':''} ${got===3?'perfect':''}" data-action="lesson" data-id="${l.id}" ${open?'':'disabled'}${open && got<3?` title="Hier gibt es noch bis ${left} Credits"`:''}>
    <span class="planet-icon">${open ? planet(l.id,true) : ''}${l.id===next?miniRocket():''}</span>
    <span class="planet-no">${String(l.id).padStart(2,'0')}</span>
    <span class="planet-name"><span>${namedByKeys(l)?'Neu':l.title}</span>${newKeys(l)}</span>
    ${!open ? '' : l.id===next && !got ? '<span class="planet-next">Als Nächstes</span>'
      : `<span class="planet-stars" aria-label="${got} von 3 Sternen">${stars(got)}</span>`}
    <span class="planet-credits">${note}</span>
  </button>`;
}

addScreen('map', {render(){
  const s = game.state, v = game.player.spelling;
  const weak = weakKeys(s.keyStats);
  const day = 864e5, remind = !game.test && E.totalStars(s)>=9 && Date.now()-Math.max(s.lastExport||0, s.remindedAt||0)>14*day;
  const next = E.nextLesson(s).id;
  const reached = Math.max(...LESSONS.filter(l => E.isLessonUnlocked(s,l.id)).map(l => l.id));
  const stages = [...new Set(LESSONS.map(l => l.stage))];
  const note = s.refund ? `<div class="note"><p><b>Der Shop ist neu und einfacher!</b> Treibstoff, Astronauten und doppelte Teile brauchst du nicht mehr. Du hast dafür ${s.refund} Credits zurückbekommen.</p>
    <button class="btn btn-secondary btn-sm" data-action="seen-refund">Super!</button></div>` : '';
  $('#screen-map').innerHTML = `
    <header class="map-head"><h1 class="screen-title">Hallo ${esc(major(game.player.name))}!</h1><p class="map-stars"><b>${E.totalStars(s)}</b> von <b>${LESSONS.length*3}</b> Sternen</p></header>
    ${storageBroken()?'<div class="note warn-note"><p><b>Dein Browser kann gerade nicht speichern.</b> Sichere deinen Spielstand als Datei, bevor du das Fenster schliesst.</p><button class="btn btn-orange btn-sm" data-action="remind-save">Jetzt sichern</button></div>':''}
    ${note}${goalBanner(s)}
    ${game.demo || game.toured===game.player.id || Object.keys(s.lessonProgress).length?'':'<div class="note tour-note"><p><b>Neu hier?</b> Die Einführung zeigt dir Schritt für Schritt, wie es geht.</p><button class="btn btn-secondary btn-sm" data-action="tour">Einführung starten</button></div>'}
    ${weak.length?`<div class="note trainer"><p><b>Tasten-Training:</b> Hier vertippst du dich oft: ${weak.map(k => `<kbd>${esc(keyLabel(k))}</kbd>`).join(' ')} Für jede Taste, die danach sitzt, gibt es ${E.MASTERED_CREDITS} Credits.</p>
      <button class="btn btn-secondary btn-sm" data-action="training">Diese Tasten trainieren</button></div>`
      : Object.keys(s.keyStats).length?'<div class="note trainer"><p><b>Tasten-Training:</b> Im Moment hast du keine kniffligen Tasten. Vertippst du dich bei einer Taste öfter, kannst du sie hier üben.</p></div>':''}
    ${E.isSpeedOpen(s)?`<div class="note speed-note"><p><b>Tempo-Test:</b> ${s.speed.best?`Dein Rekord sind ${s.speed.best} Anschläge pro Minute.`:'Wie viele Anschläge schaffst du in einer Minute?'}</p>
      <button class="btn btn-secondary btn-sm" data-action="go" data-to="speed">Zum Tempo-Test</button></div>`:''}
    ${remind?`<div class="note"><p>Sichere deinen Spielstand als Datei, damit er nicht verloren geht.</p>
      <div class="btn-line"><button class="btn btn-secondary btn-sm" data-action="remind-save">Jetzt sichern</button><button class="btn btn-secondary btn-sm" data-action="remind-later">Später</button></div></div>`:''}
    <div class="stages">${stages.map((stage,n) => {
      const list = LESSONS.filter(l => l.stage===stage), got = list.reduce((sum,l) => sum+(s.lessonProgress[l.id]?.stars||0),0);
      return `<section class="stage ${list[0].id>reached?'stage-locked':''}"><div class="stage-head"><span class="stage-no" aria-hidden="true">${n+1}</span><h2><small>Etappe ${n+1}: </small>${stage}</h2>
        <p class="stage-stars" aria-label="${got} von ${list.length*3} Sternen">${got}/${list.length*3} ${starIcon(got>0)}</p></div>
        ${list.map(l => lessonRow(localizeLesson(l,v),s,next)).join('')}</section>`;
    }).join('')}</div>`;
}});

onAction('lesson', ({id}) => { if(E.isLessonUnlocked(game.state,+id)) show('lesson',{id:+id}); });
onAction('training', () => show('lesson',{training:true}));
onAction('seen-refund', () => { delete game.state.refund; save(); refresh(); });
onAction('remind-save', () => { exportPlayer(game.player); refresh(); });
onAction('remind-later', () => { game.state.remindedAt = Date.now(); save(); refresh(); });

import { game, save } from '../core/game.js';
import { LESSONS } from '../data/lessons.js';
import { localizeLesson } from '../core/spelling.js';
import { keyLabel } from '../ui/keyboard.js';
import { storageBroken } from '../core/storage.js';
import { weakKeys } from '../core/typing.js';
import * as E from '../core/economy.js';
import { planet, livePoster, miniRocket } from '../ui/art.js';
import { $, esc, addScreen, onAction, show, refresh } from '../ui/dom.js';
import { exportPlayer } from './home.js';

// «Dein Ziel»: der eine nächste Schritt zur nächsten Mission
function goalBanner(s){
  const goal = E.nextMission(s);
  const box = (title, text, btn='') => `<div class="goal parallax">${goal?`<div class="goal-art">${livePoster(goal.id)}</div>`:''}<div class="goal-text"><small>Dein Ziel</small><h2>${title}</h2><p>${text}</p>${btn}</div></div>`;
  const go = (to, label, cls='orange') => `<button class="btn btn-${cls} btn-sm" data-action="go" data-to="${to}">${label}</button>`;
  const lesson = E.nextLesson(s);
  const learn = `<button class="btn btn-green btn-sm" data-action="lesson" data-id="${lesson.id}">Lektion ${lesson.id} tippen</button>`;
  const m = goal;
  if(!m) return box('Alle Sterne holen', `Alle Missionen geschafft! Du hast <i class="i i-star"></i> ${E.totalStars(s)} von ${LESSONS.length*3}.`, learn);
  const title = m.name;
  const missing = E.lessonsMissing(s,m);
  if(missing && !E.isMissionUnlocked(s,m.id)) return box(title, `Öffnet sich nach Lektion ${m.lesson}. Noch ${missing} ${missing===1?'Lektion':'Lektionen'}!${s.tickets && s.missionsCompleted.length?' Hol dir bis dahin mit deinen Tickets neue Rekorde.':''}`, learn);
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

// Flugroute: Die Planeten liegen verschieden hoch, eine Kurve verbindet sie. Masse in rem, x in Spalten zu 100.
const WAVE = [1.5,.2,1.2,2.2,.7,1.9,.1], ICON = 5.625, ROUTE_H = 8.25;
function routeLine(row, cols, first, last, reached){
  const y = i => ((WAVE[i]+ICON/2)*10).toFixed(1), x = i => 50+i*100;
  const line = (to, out) => `M${first?x(0):0} ${y(0)} H${x(0)}`+row.slice(1,to).map((_,i) => ` C${x(i)+50} ${y(i)} ${x(i+1)-50} ${y(i+1)} ${x(i+1)} ${y(i+1)}`).join('')+(out?` H${cols*100}`:'');
  const n = row.filter(l => l.id<=reached).length, full = row.length===cols && !last;
  return `<svg class="route-line" viewBox="0 0 ${cols*100} ${ROUTE_H*10}" preserveAspectRatio="none" aria-hidden="true"><path class="ahead" d="${line(row.length,full)}"/>${n?`<path class="flown" pathLength="1" d="${line(n,full && row.at(-1).id<reached)}"/>`:''}</svg>`;
}

function lessonStop(l, s, next, i){
  const p = s.lessonProgress[l.id], stars = p?.stars||0, open = E.isLessonUnlocked(s,l.id);
  const left = E.lessonCredits(l,3)-E.lessonCredits(l,stars);
  const note = !open ? '' : stars<3 ? `bis ${left} <i class="i i-coin"></i>` : p.gameHighscore ? `<i class="i i-trophy"></i> ${p.gameHighscore}` : '';
  return `<button class="lesson-planet ${open?'':'locked'} ${l.id===next?'next':''} ${stars===3?'perfect':''}" style="--y:${WAVE[i]}rem;--n:${i}" data-action="lesson" data-id="${l.id}" ${open?'':'disabled'}>
    <span class="planet-icon">${open ? planet(l.id) : '<i class="i i-lock"></i>'}<b>${l.id}</b>${l.id===next?miniRocket():''}</span>
    <span class="planet-name">${l.title}</span>
    ${open?`<span class="planet-stars" aria-label="${stars} von 3 Sternen">${'<i class="i i-star"></i>'.repeat(stars)}${'<i class="i i-star-o"></i>'.repeat(3-stars)}${p?.blind?'<i class="i i-blind"></i>':''}</span>`:''}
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
    <h1 class="screen-title">Hallo ${esc(game.player.name)}!</h1>
    ${storageBroken()?'<div class="note warn-note"><p><b>Dein Browser kann gerade nicht speichern.</b> Sichere deinen Spielstand als Datei, bevor du das Fenster schliesst.</p><button class="btn btn-orange btn-sm" data-action="remind-save">Jetzt sichern</button></div>':''}
    ${note}${goalBanner(s)}
    ${weak.length?`<div class="note"><p><b>Deine kniffligen Tasten:</b> ${weak.map(k => `<kbd>${esc(keyLabel(k))}</kbd>`).join(' ')}</p>
      <button class="btn btn-secondary btn-sm" data-action="training">Kurz trainieren</button></div>`:''}
    ${remind?`<div class="note"><p><i class="i i-save"></i> Sichere deinen Spielstand als Datei, damit er nicht verloren geht.</p>
      <div class="btn-line"><button class="btn btn-secondary btn-sm" data-action="remind-save">Jetzt sichern</button><button class="btn btn-secondary btn-sm" data-action="remind-later">Später</button></div></div>`:''}
    ${stages.map((stage,n) => {
      const list = LESSONS.filter(l => l.stage===stage);
      const rows = Array.from({length:Math.ceil(list.length/7)}, (_,r) => list.slice(r*7,r*7+7)), got = list.reduce((sum,l) => sum+(s.lessonProgress[l.id]?.stars||0),0);
      return `<section class="stage ${list[0].id>reached?'stage-locked':''}"><div class="stage-head"><span class="stage-no" aria-hidden="true">${n+1}</span><h2><small>Etappe ${n+1}</small>${stage}</h2>
        <p class="stage-stars"><i class="i i-star"></i> ${got} von ${list.length*3}</p></div>
        <div class="routes">${rows.map(row => `<div class="route" style="--cols:${rows[0].length}">${routeLine(row,rows[0].length,row[0].id===1,row.at(-1)===LESSONS.at(-1),reached)}${row.map((l,i) => lessonStop(localizeLesson(l,v),s,next,i)).join('')}</div>`).join('')}</div></section>`;
    }).join('')}`;
}});

onAction('lesson', ({id}) => { if(E.isLessonUnlocked(game.state,+id)) show('lesson',{id:+id}); });
onAction('training', () => show('lesson',{training:true}));
onAction('seen-refund', () => { delete game.state.refund; save(); refresh(); });
onAction('remind-save', () => { exportPlayer(game.player); refresh(); });
onAction('remind-later', () => { game.state.remindedAt = Date.now(); save(); refresh(); });

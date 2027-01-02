// Anleitung vor dem Flug und Ergebnis danach, für alle Missionsspiele gleich
import { game, save } from '../core/game.js';
import { finishFlight, freeTries, startFlight, nextLesson, nextMission, isMissionUnlocked } from '../core/economy.js';
import { major } from '../core/rank.js';
import { RECORD_STEP, HIT_STEP } from '../data/missions.js';
import { poster } from '../ui/art.js';
import { $, esc, onAction, show } from '../ui/dom.js';
import { clock } from '../screens/mission.js';

let endBriefing = null, mission = null;

export function showBriefing(m, steps, tip, onEnd){
  const el = document.createElement('div');
  el.id = 'fly-brief';
  el.innerHTML = `<div class="card">${poster(m.id)}<h2>${m.name}</h2><ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol>
    <p class="brief-tip">${tip}</p>
    <div class="btn-line"><button class="btn btn-green" data-action="end-briefing">Los geht's! (Enter)</button></div></div>`;
  $('#play-ui').append(el);
  endBriefing = () => { endBriefing = null; el.remove(); onEnd(); };
}
export const closeBriefing = () => endBriefing?.();
onAction('end-briefing', closeBriefing);

// result: {success, time, failReason, failTip} und je nach Spiel speed/fuelPct oder accuracy
export function showOutcome(m, result){
  const st = game.state, name = major(game.player.name);
  mission = m;
  let html;
  const hit = m.flight.type==='impact', shown = v => hit ? `${v} %` : clock(v);   // DART: getroffen in %, sonst Flugzeit
  if(result.success){
    const r = finishFlight(st,m,result);
    save();
    html = `<h2 class="good">Geschafft: ${m.name}!</h2>
      ${m.training?'':`<p class="fly-time"><b>${shown(hit?result.accuracy:result.time)}</b>${hit?'&nbsp;genau getroffen':''}${r.first?'':r.isRecord && r.best?` · Neuer Rekord! Vorher ${shown(r.best)}`:r.best?` · Dein Rekord: ${shown(r.best)}`:''}</p>`}
      <p>${m.outro ? m.outro.replace('{name}',() => name==='Major' ? 'seine Crew' : esc(name)) : `Stark geflogen, ${esc(name)}!`}</p>${m.story?`<div class="story">${m.story.map(t => `<p>${t}</p>`).join('')}</div>`:''}${r.lines.map(l => `<p>${l}</p>`).join('')}
      ${r.credits?`<p class="chip chip-credits">+${r.credits} Credits</p>`:m.training?'':hit && r.best>100-HIT_STEP ? '<p>Noch genauer geht es kaum!</p>' : `<p>${hit?`Triff ${HIT_STEP} % genauer`:`Werde ${RECORD_STEP} Sekunden schneller`} und hol dir Credits!</p>`}`;
  } else html = `<h2 class="bad">${result.failReason}</h2><p class="fail-tip">${result.failTip}</p>`;
  const free = freeTries(st,m.id), lesson = nextLesson(st);
  const again = m.training ? `<button class="btn btn-secondary" data-action="fly-again">Nochmal anschauen</button>` : free>0 ? `<button class="btn btn-orange" data-action="fly-again">Gratis nochmal (${free}x)</button>`
    : st.tickets>0 ? `<button class="btn ${result.success?'btn-secondary':'btn-orange'}" data-action="fly-again">${result.success?'Rekord verbessern':'Nochmal'} (1 Ticket)</button>` : '';
  const learn = `<button class="btn btn-green" data-action="lesson" data-id="${lesson.id}">Lektion ${lesson.id} tippen für ein Ticket</button>`;
  const goal = nextMission(st), open = goal && isMissionUnlocked(st,goal.id);
  // Wartet schon die nächste Mission, ist «Zurück» zur Missionsliste der Hauptknopf, sonst die nächste Lektion
  const ready = result.success && open, back = `<button class="btn ${ready?'btn-green':'btn-secondary'}" data-action="go" data-to="mission">Zurück</button>`;
  const el = document.createElement('div');
  el.className = `fly-result ${result.success && m.story?'has-story':''}`;
  el.innerHTML = `${html}<div class="btn-line">${ready ? back+again : (result.success ? learn+again : again||learn)+back}</div>`;
  $('#play-ui').append(el);
}
onAction('fly-again', () => {
  if(!startFlight(game.state,mission)) return show('mission');
  save();
  show('play',{mission, again:true});
});

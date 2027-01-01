// Tempo-Test: eine Minute tippen. Gemessen werden richtige Anschläge pro Minute, verglichen wird nur mit sich selbst.
import { game, save } from '../core/game.js';
import { SPEED_MIN_ACC, SPEED_LESSON, SPEED_STEPS, SPEED_CREDITS, isSpeedOpen, finishSpeed } from '../core/economy.js';
import { LESSONS } from '../data/lessons.js';
import { TypingRound, updateKeyStats, learnedLetters } from '../core/typing.js';
import { reachedLesson, speedText } from '../games/typed/text.js';
import { cheer } from '../ui/cheer.js';
import { $, esc, addScreen, onAction, refresh } from '../ui/dom.js';

const SECONDS = 60, LINE = 40, SHOWN = 20;
let phase = 'idle', round = null, lines = [], checked = null, timer = null, last = null, lesson = 0;

const SHIFT_LESSON = LESSONS.find(l => l.newKeys.includes('Shift')).id;
const letters = run => run[3] ? learnedLetters(run[3],game.player.spelling) : 0;   // 0: aus der Zeit, als das noch nicht gespeichert wurde

const day = t => new Date(t).toLocaleDateString('de-CH',{day:'numeric',month:'long'});
const readout = run => `${day(run[0])}: <b>${run[1]}</b> Anschläge, ${run[2]} % genau${letters(run)?`, mit ${letters(run)} Buchstaben`:''}`;

// ── Übersicht mit Kurve ───────────────────────
function chart(runs, best){
  const W = 720, H = 272, L = 92, R = 14, T = 32, B = 58, n = runs.length;
  const top = Math.ceil(Math.max(best,40)*1.1/40)*40;
  const x = i => n===1 ? (L+W-R)/2 : L+10+i*(W-R-L-20)/(n-1), y = v => H-B-v/top*(H-T-B);
  const grid = [0,top/2,top].map(v => `<path class="c-grid" d="M${L} ${y(v)}H${W-R}"/><text class="c-text" x="${L-8}" y="${y(v)+4}" text-anchor="end">${v}</text>`).join('');
  // Unter der Kurve: wie viele Buchstaben man kannte. Steht nur da, wo es mehr werden.
  const known = runs.map((r,i) => letters(r) && letters(r)!==(i && letters(runs[i-1])) ? `<text class="c-text c-letters" x="${x(i).toFixed(1)}" y="${H-32}" text-anchor="middle">${letters(r)}</text>` : '').join('');
  const caps = runs.findIndex((r,i) => i && r[3]>=SHIFT_LESSON && runs[i-1][3] && runs[i-1][3]<SHIFT_LESSON), cx = caps>0 ? (x(caps)+x(caps-1))/2 : 0;
  const shift = caps>0 ? `<path class="c-caps" d="M${cx.toFixed(1)} 6V${H-B}"/><text class="c-text c-caps-text" x="${(cx+(cx<W/2?8:-8)).toFixed(1)}" y="16" ${cx<W/2?'':'text-anchor="end"'}>ab hier mit Grossbuchstaben</text>` : '';
  const step = (W-R-L)/Math.max(1,n-1);
  return `<figure class="speed-chart"><figcaption><b>${n===1?'Dein erster Tempo-Test':`Deine letzten ${n} Tempo-Tests`}</b><span id="speed-readout">${readout(runs.at(-1))}</span></figcaption>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Anschläge pro Minute: ${runs.map(r => r[1]).join(', ')}">${grid}${shift}
      ${known?`<text class="c-text" x="${L-8}" y="${H-32}" text-anchor="end">Buchstaben</text>${known}`:''}
      <path class="c-best" d="M${L} ${y(best)}H${W-R}"/><text class="c-text c-best-text" x="${L+4}" y="${y(best)-7}">Rekord ${best}</text>
      <path class="c-line" d="${runs.map((r,i) => `${i?'L':'M'}${x(i).toFixed(1)} ${y(r[1]).toFixed(1)}`).join('')}"/>
      ${runs.map((r,i) => `<g class="c-point" data-run="${i}"><rect x="${(x(i)-Math.min(step,80)/2).toFixed(1)}" y="0" width="${Math.min(step,80).toFixed(1)}" height="${H}"/><circle cx="${x(i).toFixed(1)}" cy="${y(r[1]).toFixed(1)}" r="4.5"/></g>`).join('')}
      <text class="c-text" x="${n===1?x(0):L}" y="${H-6}" ${n===1?'text-anchor="middle"':''}>${day(runs[0][0])}</text>${n>1?`<text class="c-text" x="${W-R}" y="${H-6}" text-anchor="end">${day(runs.at(-1)[0])}</text>`:''}</svg></figure>`;
}

function outcome(){
  if(!last) return '';
  const {apm, accuracy, valid, record, old, credits} = last;
  return `<section class="speed-result"><p class="speed-number"><b>${apm}</b> Anschläge pro Minute</p>
    <p>${accuracy} % genau. ${!valid ? `Es zählt erst ab ${SPEED_MIN_ACC} %. Tippe etwas langsamer, dafür genauer.`
      : record ? (old ? `<b>Neuer Rekord!</b> Das sind ${apm-old} mehr als vorher.` : '<b>Dein erster Rekord!</b> Mal sehen, wie er wächst.')
      : `Dein Rekord bleibt bei ${old}. Jeder Versuch macht deine Finger sicherer.`}</p>
    ${credits?`<p class="chip chip-credits">+${credits} Credits</p>`:''}</section>`;
}

function overview(){
  const {best, runs} = game.state.speed, shown = runs.slice(-SHOWN), first = runs[0];
  const open = isSpeedOpen(game.state), next = SPEED_STEPS.find(v => v>best);
  $('#screen-speed').innerHTML = `
    <h1 class="screen-title">Tempo-Test</h1>
    <p class="hint">Tippe eine Minute lang, so viel du schaffst. Jede richtige Taste zählt als Anschlag. Es zählt ab ${SPEED_MIN_ACC} % Genauigkeit.</p>
    <div class="speed-grid"><div>${outcome()}
      ${!last && best?`<p class="speed-number"><b>${best}</b> Anschläge pro Minute ist dein Rekord</p>`:''}
      ${first && best>first[1]?`<p class="speed-growth">Am ${day(first[0])} waren es ${first[1]}. Seither bist du um <b>${best-first[1]} Anschläge</b> schneller geworden!</p>`:''}
      <div class="btn-line">${open?`<button class="btn btn-primary" data-action="speed-start">${last?'Nochmal':'Tempo-Test starten'} (Enter)</button>`:`<p><b>Öffnet sich nach Lektion ${SPEED_LESSON}.</b></p>`}
        <button class="btn btn-secondary" data-action="go" data-to="map">Zu den Lektionen</button></div></div>
      ${shown.length?chart(shown,best):'<p class="speed-empty">Nach deinem ersten Tempo-Test siehst du hier eine Kurve. Sie zeigt dir, wie du schneller wirst.</p>'}</div>
    <section class="speed-steps"><h2 class="sub-title">Meilensteine</h2><p class="hint">Jeder bringt dir einmal ${SPEED_CREDITS} Credits.${next?` Dein nächster: ${next} Anschläge pro Minute.`:' Du hast alle geschafft!'}</p>
      <ol>${SPEED_STEPS.map(v => `<li class="${v<=best?'got':v===next?'next':''}"><b>${v}</b><span>${v<=best?'<i class="i i-check"></i> geschafft':v===next?`noch ${v-best}`:''}</span></li>`).join('')}</ol></section>`;
  const svg = $('.speed-chart svg');
  svg?.addEventListener('pointerover', e => { const p = e.target.closest('.c-point'); if(p) $('#speed-readout').innerHTML = readout(shown[p.dataset.run]); });
  svg?.addEventListener('pointerleave', () => { $('#speed-readout').innerHTML = readout(shown.at(-1)); });
}

// ── Runde ─────────────────────────────────────
function start(){
  if(!isSpeedOpen(game.state)) return;
  clearInterval(timer);
  phase = 'check'; checked = new Set();
  lesson = reachedLesson(game.state);
  const text = speedText(lesson, game.player.spelling);
  round = new TypingRound(text);
  lines = [];
  for(let from=0; from<text.length;){
    let to = Math.min(text.length, from+LINE);
    if(to<text.length) to = text.lastIndexOf(' ',to-1)+1;
    lines.push([from,to]); from = to;
  }
  $('#screen-speed').innerHTML = `<header class="lesson-header"><h1 class="lesson-title">Tempo-Test</h1><p class="phase-label">1 Minute</p></header>
    <div class="lesson-meter"><div class="progress-bar-wrap"><div class="progress-bar-fill" id="speed-bar" style="width:0"></div></div>
      <div class="stats-bar"><span class="stat-item"><span class="stat-val" id="speed-acc">100 %</span> <span class="stat-lbl">genau</span></span><span class="stat-item"><span class="stat-val" id="speed-time">${SECONDS} s</span></span></div></div>
    <div class="lesson-stage"><div class="typing-display speed-text" id="speed-text" aria-label="Zu tippender Text"></div>
      <p class="caps-warning" id="speed-caps" hidden>Die Feststelltaste ist an. Drücke sie einmal, dann schreibst du wieder klein.</p></div>
    <div class="btn-line lesson-tools"><button class="btn btn-quiet" data-action="speed-start">Neu starten (Esc)</button><button class="btn btn-quiet" data-action="speed-stop">Abbrechen</button></div>`;
  drawCheck();
}
function drawCheck(){
  const left = ['f','j'].filter(k => !checked.has(k)).map(k => k.toUpperCase());
  $('#speed-text').innerHTML = `<div class="finger-check" role="status"><h2>${checked.size?`Gut! Drücke jetzt noch ${left[0]}`:'Drücke F und J'}</h2>
    <div>${['f','j'].map(k => `<kbd class="${checked.has(k)?'ok':''}">${k.toUpperCase()}</kbd>`).join('')}</div><p>Dann erscheint der Text. Die Uhr läuft erst, wenn du zu tippen beginnst.</p></div>`;
}
function drawText(){
  const at = round.typed.length, now = Math.max(0,lines.findIndex(([,to]) => at<to));
  $('#speed-text').innerHTML = lines.slice(now,now+3).map(([from,to]) => `<div>${[...round.target.slice(from,to)].map((ch,i) => {
    const n = from+i; return `<span class="char ${n<at ? (round.typed[n]===ch?'char-correct':'char-wrong') : n===at?'char-cursor':'char-pending'}">${esc(ch)}</span>`; }).join('')}</div>`).join('');
  $('#speed-acc').textContent = `${round.accuracy} %`;
}
function tick(){
  const s = round.seconds();
  $('#speed-time').textContent = `${Math.max(0,Math.ceil(SECONDS-s))} s`;
  $('#speed-bar').style.width = `${Math.min(100,s/SECONDS*100)}%`;
  if(s>=SECONDS) finish();
}
function finish(){
  clearInterval(timer);
  phase = 'done';                        // wer noch weitertippt, löst nichts aus
  round.endTime = round.startTime+SECONDS*1000;
  const apm = round.apm(), accuracy = round.accuracy;
  updateKeyStats(game.state.keyStats, round);
  last = {apm, accuracy, ...finishSpeed(game.state,{apm,accuracy,lesson})};
  save();
  $('#speed-text').innerHTML = '<div class="finger-check"><h2>Die Zeit ist um!</h2></div>';
  timer = setTimeout(() => { phase = 'idle'; refresh();
    if(last.record) cheer({title:'Neuer Rekord!', lines:[`<b>${last.apm} Anschläge</b> pro Minute${last.old?`, ${last.apm-last.old} mehr als vorher`:''}`]}); }, 1200);
}
function stop(){ clearInterval(timer); clearTimeout(timer); phase = 'idle'; }

addScreen('speed', {
  render(){ if(phase==='idle') overview(); },
  leave(){ stop(); last = null; },
});
onAction('speed-start', start);
onAction('speed-stop', () => { stop(); refresh(); });

document.addEventListener('keydown', e => {
  if(!$('#screen-speed').classList.contains('active') || e.ctrlKey || e.metaKey || e.altKey && !e.getModifierState('AltGraph')) return;
  if(phase==='idle'){ if(e.key==='Enter' && !e.repeat && !e.target.closest('button')) start(); return; }
  if(phase==='done') return;
  if(e.key==='Escape'){ e.preventDefault(); start(); return; }
  $('#speed-caps').hidden = !e.getModifierState('CapsLock');
  if(e.key==='Backspace' && phase==='run'){ e.preventDefault(); round.backspace(); drawText(); return; }
  if(e.key.length!==1 || e.repeat) return;
  e.preventDefault();
  document.activeElement?.blur();
  if(phase==='check'){
    const k = e.key.toLowerCase();
    if(k==='f' || k==='j') checked.add(k);
    if(checked.size===2){ phase = 'run'; drawText(); } else drawCheck();
    return;
  }
  if(round.seconds()>=SECONDS) return finish();
  if(!round.startTime) timer = setInterval(tick,100);
  round.press(e.key);
  if(round.done) round.endTime = null;   // die Minute läuft in jedem Fall zu Ende
  drawText();
});

// Lektion: Erklärung → Übung → Test. Dazu Blindflug (Test ohne Bildschirm-Tastatur) und Problemtasten-Training.
import { game, save } from '../core/game.js';
import { LESSONS } from '../data/lessons.js';
import { FINGER_MAP, FINGER_LABELS, FINGER_COLORS_CSS, NUMPAD_FINGER_MAP } from '../data/keyboard.js';
import { localizeLesson } from '../core/spelling.js';
import { TypingRound, updateKeyStats, weakKeys, trainingText } from '../core/typing.js';
import { finishLesson, REPEAT_CREDITS, BLIND_CREDITS, BLIND_MIN_ACC } from '../core/economy.js';
import { $, esc, addScreen, onAction, show } from '../ui/dom.js';
import { keyboardHtml } from '../ui/keyboard.js';
import { renderHandDiagram, renderHandSVG } from '../ui/hands.js';

let lesson = null;     // in der Schreibweise des Spielers
let mode = null;       // 'intro' | 'practice' | 'test' | 'blind' | 'training'
let phase = null;      // 'check' | 'type' | 'done'
let round = null;
let checked = null;    // Fingercheck: schon gedrückte Heimtasten
let clock = null, markTimer = null, endTimer = null;

const MODES = {
  practice:{label:'🟡 Übung', again:'Übung neu starten'},
  test:    {label:'🔴 Test', again:'Test neu starten'},
  blind:   {label:'🙈 Blindflug', again:'Blindflug neu starten'},
  training:{label:'💪 Tasten-Training', again:'Training neu starten'},
};
const root = () => $('#screen-lesson');
const fingerOf = c => c===' ' ? 'thumb' : (lesson.useNumpad ? NUMPAD_FINGER_MAP : FINGER_MAP)[c.toLowerCase()];
const homeKeys = () => lesson.useNumpad ? ['5'] : ['f','j'];

function stopTimers(){ clearInterval(clock); clock = null; clearTimeout(markTimer); clearTimeout(endTimer); }

addScreen('lesson', {
  render(arg){
    if(arg?.training){
      const done = Math.max(1,...Object.keys(game.state.lessonProgress).map(Number));
      const keys = weakKeys(game.state.keyStats);
      lesson = {...localizeLesson(LESSONS[done-1],game.player.spelling), useNumpad:false, title:'Tasten-Training', training:keys,
        subtitle:`Heute üben wir: ${keys.map(k => k.toUpperCase()).join(', ')}`};
      start('training');
    } else {
      if(arg?.id) lesson = localizeLesson(LESSONS.find(l => l.id===arg.id),game.player.spelling);
      arg?.mode ? start(arg.mode) : intro();
    }
  },
  leave(){ stopTimers(); mode = phase = null; },
});

function head(){
  const steps = ['intro','practice','test'], at = steps.indexOf(mode);
  return `<header class="lesson-header">
    <h1 class="lesson-title">${lesson.training?'':`Lektion ${lesson.id}: `}${lesson.title}</h1>
    <p class="lesson-subtitle">${esc(lesson.subtitle)}</p>
    ${at>=0?`<div class="phase-indicator" aria-label="Schritt ${at+1} von 3">${steps.map((_,i) => `<span class="phase-dot ${i===at?'active':i<at?'done':''}"></span>`).join('')}</div>`:''}
  </header>`;
}

// ── Erklärung ─────────────────────────────────
function intro(){
  stopTimers(); mode = 'intro'; phase = null;
  const p = game.state.lessonProgress[lesson.id];
  const keys = lesson.useNumpad ? [] : lesson.newKeys.filter(k => k!==' ' && k!=='Shift');
  const marks = Object.fromEntries(lesson.newKeys.map(k => [k,'new']));
  root().innerHTML = `${head()}
    <div class="panel">
      ${keys.length?`<div class="intro-keys">${keys.map(k => {
        const f = FINGER_MAP[k];
        return `<div class="intro-key-card" style="color:${FINGER_COLORS_CSS[f]||'var(--accent)'}"><div class="intro-key-letter">${k==='ß'?'ß':k.toUpperCase()}</div><div class="intro-key-finger">${FINGER_LABELS[f]||'mit Shift'}</div></div>`;
      }).join('')}</div>`:''}
      <div class="intro-text">${lesson.intro}</div>
      <div class="btn-line">
        <button class="btn btn-primary" data-action="start" data-mode="practice">Üben (Enter)</button>
        ${p?.completed?'<button class="btn btn-secondary" data-action="start" data-mode="test">Direkt zum Test</button>':''}
        ${p?.stars>=2?'<button class="btn btn-secondary" data-action="start" data-mode="blind">🙈 Blindflug</button>':''}
      </div>
      <p class="hint">3 Sterne gibt es ab 95 % Genauigkeit, 2 Sterne ab 85 %, bestanden ist ab ${lesson.minAcc} %.</p>
      ${keyboardHtml(lesson,game.player.spelling,marks)}
      ${renderHandDiagram(lesson)}
    </div>`;
}

// ── Runde ─────────────────────────────────────
function start(m){
  stopTimers(); mode = m; phase = 'check'; checked = new Set();
  const text = m==='practice' ? lesson.practiceText : m==='training' ? trainingText(lesson.training,lesson.id,game.player.spelling) : lesson.testText;
  round = new TypingRound(text);
  root().innerHTML = `${head()}
    <div class="panel">
      <div class="phase-title-bar">
        <span class="phase-label">${MODES[m].label}</span>
        <div class="stats-bar">
          <div class="stat-item"><span class="stat-val" id="acc">100 %</span><span class="stat-lbl">Genau</span></div>
          ${m!=='practice'?'<div class="stat-item"><span class="stat-val" id="time">0 s</span><span class="stat-lbl">Zeit</span></div>':''}
        </div>
      </div>
      <div class="progress-bar-wrap"><div class="progress-bar-fill" id="progress" style="width:0"></div></div>
      <div class="typing-display" id="display" aria-label="Zu tippender Text"></div>
      <div id="below"></div>
      <div class="btn-line lesson-tools">
        <button class="btn btn-secondary btn-sm" data-action="restart">↺ ${MODES[m].again} (Esc)</button>
        <button class="btn btn-secondary btn-sm" data-action="go" data-to="map">🗺️ Zur Karte</button>
      </div>
    </div>`;
  drawCheck();
}

// Fingercheck: bringt die Hände in Position und die Augen auf den Bildschirm
function drawCheck(){
  const keys = homeKeys();
  $('#display').innerHTML = `<div class="finger-check">
    <p><b>Fingercheck!</b> ${lesson.useNumpad?'Spürst du die Noppe auf der 5? Leg den Mittelfinger darauf.':'Spürst du die kleinen Noppen auf F und J? Leg die Zeigefinger darauf.'}</p>
    <div>${keys.map(k => `<kbd class="${checked.has(k)?'ok':''}">${k.toUpperCase()}</kbd>`).join('')}</div>
    <p>👀 Augen auf den Bildschirm. Drücke ${keys.map(k => k.toUpperCase()).join(' und ')}, dann geht es los.</p></div>`;
  $('#below').innerHTML = mode==='blind' ? `<div class="blind-tip">🙈 Im Blindflug ist die Tastatur weg. Leg ein Tuch über deine Hände, wenn du magst!<br>
    Ab ${BLIND_MIN_ACC} % bekommst du beim ersten Mal ein Abzeichen und ${BLIND_CREDITS} 🪙.</div>` : keyboardHtml(lesson,game.player.spelling,Object.fromEntries(keys.map(k => [k,checked.has(k)?'ok':'new'])));
}

function drawText(){
  const typed = round.typed;
  $('#display').innerHTML = [...round.target].map((ch,i) =>
    `<span class="char ${i<typed.length ? (typed[i]===ch?'char-correct':'char-wrong') : i===typed.length?'char-cursor':'char-pending'}">${esc(ch)}</span>`).join('');
  $('#progress').style.width = `${typed.length/round.target.length*100}%`;
  $('#acc').textContent = `${round.accuracy} %`;
  if(mode==='blind') drawFinger();
}
function drawKeyboard(marks){ if(mode!=='blind') $('#below').innerHTML = keyboardHtml(lesson,game.player.spelling,marks); }

// Blindflug: nur der Finger, nicht die Taste
function drawFinger(){
  if(round.done) return;
  const f = fingerOf(round.next);
  const name = f==='thumb' ? 'Daumen' : FINGER_LABELS[f] || 'mit Shift';
  const shift = round.next!==round.next.toLowerCase() ? ' + Shift mit der anderen Hand' : '';
  $('#below').innerHTML = `<div class="blind-finger"><p>${name}${shift}</p>
    <div class="hands-wrap">${renderHandSVG('left',f==='thumb'?['thumb']:[f],false)}${renderHandSVG('right',f==='thumb'?['thumb']:[f],false)}</div></div>`;
}

document.addEventListener('keydown', e => {
  if(!mode || e.ctrlKey || e.metaKey || e.altKey && !e.getModifierState('AltGraph')) return;
  if(mode==='intro'){
    if(e.key==='Enter' && !e.target.closest('button')) start('practice');
    return;
  }
  if(e.key==='Escape'){ e.preventDefault(); start(mode); return; }
  if(phase==='done'){
    if(e.key==='Enter' && mode==='practice' && !e.target.closest('button')) start('test');
    return;
  }
  if(e.key==='Backspace' && phase==='type'){ e.preventDefault(); round.backspace(); drawText(); return; }
  if(e.key.length!==1 || e.repeat) return;
  e.preventDefault();            // Leertaste soll keinen Knopf drücken und nicht scrollen
  document.activeElement?.blur();
  if(phase==='check'){
    const k = e.key.toLowerCase();
    if(!homeKeys().includes(k)) return;
    checked.add(k);
    drawCheck();
    if(checked.size===homeKeys().length){ phase = 'type'; endTimer = setTimeout(() => { drawText(); drawKeyboard({}); }, 250); }
    return;
  }
  press(e.key);
});

function press(key){
  clearTimeout(endTimer);
  const ok = round.press(key), k = key.toLowerCase();
  if(mode!=='practice') clock ||= setInterval(() => { const t = $('#time'); if(t) t.textContent = `${Math.round(round.seconds())} s`; }, 500);
  drawText();
  // Gezeigt wird die gedrückte Taste, nicht die nächste: sonst schaut man nur noch auf das Bild
  drawKeyboard({[k]:ok?'ok':'bad', ...(key!==k?{Shift:ok?'ok':'bad'}:{})});
  clearTimeout(markTimer);
  markTimer = setTimeout(() => { if(phase==='type') drawKeyboard({}); }, 300);
  if(round.done) finish();
}

function finish(){
  phase = 'done';
  stopTimers();
  const s = game.state;
  updateKeyStats(s.keyStats, round);
  if(mode==='practice'){
    save();
    $('#below').innerHTML = `<div class="done-box"><h2>👍 Gut geübt! ${round.accuracy} % genau</h2>
      <p>${round.accuracy>=lesson.minAcc?'Du bist bereit für den Test.':'Übe ruhig nochmal. Langsam und genau ist besser als schnell.'}</p>
      <div class="btn-line"><button class="btn btn-green" data-action="start" data-mode="test">Test starten (Enter)</button></div></div>`;
    return;
  }
  const info = {lesson, mode, round};
  if(mode==='training'){ s.credits += REPEAT_CREDITS; info.credits = REPEAT_CREDITS; }
  else Object.assign(info, finishLesson(s,lesson,{accuracy:round.accuracy, wpm:round.wpm(), blind:mode==='blind'}));
  save();
  endTimer = setTimeout(() => show('result',info), 500);
}

onAction('start', ({mode:m}) => start(m));
onAction('restart', () => start(mode));

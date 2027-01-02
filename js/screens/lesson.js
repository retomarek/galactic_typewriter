// Lektion: Erklärung → Übung → Test. Dazu das Tasten-Training für knifflige Tasten.
import { game, save } from '../core/game.js';
import { LESSONS } from '../data/lessons.js';
import { FINGER_MAP, FINGER_LABELS, FINGER_COLORS_CSS, NUMPAD_FINGER_MAP, SIGN_FINGERS, strokeOf } from '../data/keyboard.js';
import { localizeLesson } from '../core/spelling.js';
import { TypingRound, updateKeyStats, weakKeys, trainingText, practiceLines } from '../core/typing.js';
import { finishLesson, finishTraining, isLessonUnlocked } from '../core/economy.js';
import { $, esc, addScreen, onAction, show } from '../ui/dom.js';
import { keyboardHtml, keyLabel } from '../ui/keyboard.js';
import { renderHandSVG, setHands, lessonFingers } from '../ui/hands.js';

let lesson = null;     // in der Schreibweise des Spielers
let mode = null;       // 'intro' | 'practice' | 'test' | 'training'
let phase = null;      // 'check' | 'type' | 'done'
let round = null;
let lines = [];        // [[von, bis], …]: gezeigt wird nur die Zeile, in der man gerade ist
let review = false;    // letzte Zeile der Übung wiederholt alle Buchstaben
let checked = null;    // Fingercheck: schon gedrückte Heimtasten
let clock = null, markTimer = null, endTimer = null;

// In der Einführung: eine kurze Probelektion mit F, J und Leertaste
const demoLesson = l => ({...l, title:'So läuft eine Lektion', subtitle:'Nur zum Ausprobieren', practiceText:'fff jjj fj fj', testText:'fj jf fff jjj'});

const MODES = {
  practice:{label:'Übung', again:'Übung neu starten'},
  test:    {label:'Test', again:'Test neu starten'},
  training:{label:'Tasten-Training', again:'Training neu starten'},
};
const root = () => $('#screen-lesson');
const fingerOf = c => c===' ' ? 'thumb' : (lesson.useNumpad ? NUMPAD_FINGER_MAP : {...FINGER_MAP, ...SIGN_FINGERS})[c.toLowerCase()];
const homeKeys = () => lesson.useNumpad ? ['5'] : ['f','j'];

function stopTimers(){ clearInterval(clock); clock = null; clearTimeout(markTimer); clearTimeout(endTimer); }

addScreen('lesson', {
  render(arg){
    if(arg?.training){
      const open = LESSONS.filter(l => isLessonUnlocked(game.state,l.id)).length;
      // entweder bestimmte Tasten (vom Ergebnis her) oder die kniffligsten
      const keys = Array.isArray(arg.training) ? arg.training : weakKeys(game.state.keyStats);
      lesson = {...localizeLesson(LESSONS[open-1],game.player.spelling), useNumpad:false, title:'Tasten-Training', training:keys,
        subtitle:`Heute üben wir: ${keys.map(keyLabel).join(', ')}`};
      start('training');
    } else {
      if(arg?.id) lesson = localizeLesson(LESSONS.find(l => l.id===arg.id),game.player.spelling);
      if(arg?.id && game.demo) lesson = demoLesson(lesson);
      arg?.mode ? start(arg.mode) : intro();
    }
  },
  leave(){ stopTimers(); mode = phase = null; },
});

function head(){
  const steps = ['intro','practice','test'], at = steps.indexOf(mode);
  return `<header class="lesson-header">
    <h1 class="lesson-title">${lesson.training?'':`<span>${game.demo?'Demo':`Lektion ${lesson.id}`}</span> `}${lesson.title}</h1>
    <p class="lesson-subtitle">${esc(lesson.subtitle)}</p>
    ${at>=0?`<ol class="phase-indicator" aria-label="Schritt ${at+1} von 3">${steps.map((m,i) => `<li class="phase-dot ${i===at?`active ${at?'phase-label':''}`:i<at?'done':''}">${['Erklärung','Übung','Test'][i]}</li>`).join('')}</ol>`
      : `<p class="phase-label">${MODES[mode].label}</p>`}
  </header>`;
}

// Unten stehen in jedem Schritt am selben Ort: linke Hand, Tastatur (#below), rechte Hand
const hand = (side, label, on, keys) => `<figure class="hand-slot"><figcaption>${label}</figcaption>${renderHandSVG(side,on,keys)}</figure>`;
const deck = (inner, on, keys, cls='') => `<div class="lesson-deck ${cls} ${lesson.useNumpad?'deck-numpad':''}">${lesson.useNumpad?'':hand('left','Links',on,keys)}<div id="below">${inner}</div>${hand('right','Rechts',on,keys)}</div>`;

// Die Hände zeigen dasselbe wie die Tastatur: marks = {taste: 'new' | 'ok' | 'bad'}
function handStates(marks){
  const st = {};
  for(const [k,m] of Object.entries(marks)){
    const f = k==='ShiftL' ? 'lp' : k==='ShiftR' ? 'rp' : fingerOf(k);
    if(f && st[f]!=='bad') st[f] = m==='bad' ? 'bad' : 'on';
  }
  return st;
}
// Markiert die Taste eines Zeichens. Shift drückt der kleine Finger der anderen Hand.
function strokeMarks(ch, mark){
  const {key, shift} = strokeOf(ch,game.player.spelling), f = fingerOf(key);
  return {[key]:mark, ...(shift?{[f?.[0]==='l'?'ShiftR':'ShiftL']:mark}:{})};
}

// ── Erklärung ─────────────────────────────────
function intro(){
  stopTimers(); mode = 'intro'; phase = null;
  const p = game.state.lessonProgress[lesson.id];
  const keys = lesson.useNumpad ? [] : lesson.newKeys.filter(k => k!==' ' && k!=='Shift');
  const marks = Object.fromEntries(lesson.newKeys.map(k => [k,'new']));
  const fingers = lessonFingers(lesson);
  // Ohne neue Tasten steht rechts ein Blick auf den Text der Übung
  const words = lesson.practiceText.slice(0,96).split(' '), preview = lesson.practiceText.length>96 ? words.slice(0,-1).join(' ')+' …' : lesson.practiceText;
  root().innerHTML = `${head()}
    <div class="lesson-meter"><div class="progress-bar-wrap"></div></div>
    <div class="lesson-stage intro"><div class="intro-side">
      <div class="intro-text">${lesson.intro}</div>
      <div class="btn-line">
        <button class="btn btn-primary" data-action="start" data-mode="practice">Üben (Enter)</button>
        ${p?.completed?'<button class="btn btn-secondary" data-action="start" data-mode="test">Direkt zum Test</button>':''}
      </div></div>
      ${keys.length?`<div class="intro-keys">${keys.map(k => {
        const f = FINGER_MAP[k];
        return `<div class="intro-key-card" style="--f:${FINGER_COLORS_CSS[f]||'#fff'}"><div class="intro-key-letter">${keyLabel(k)}</div><div class="intro-key-finger">${FINGER_LABELS[f]||'mit Shift'}</div></div>`;
      }).join('')}</div>`:`<div class="intro-preview"><p>Das tippst du gleich</p><p class="intro-preview-text">${esc(preview)}</p></div>`}
    </div>
    ${deck(keyboardHtml(lesson,game.player.spelling,marks),fingers.on,fingers.keys)}
    <div class="lesson-tools"><p class="hint">3 Sterne gibt es ab 95 % Genauigkeit, 2 Sterne ab 85 %, bestanden ist ab ${lesson.minAcc} %.</p></div>`;
}

// ── Runde ─────────────────────────────────────
function start(m){
  stopTimers(); mode = m; phase = 'check'; checked = new Set();
  const practice = m==='practice' && !game.demo ? practiceLines(lesson,game.player.spelling) : null;
  const text = practice ? practice.lines.join(' ') : m==='practice' ? lesson.practiceText : m==='training' ? trainingText(lesson.training,lesson.id,game.player.spelling) : lesson.testText;
  round = new TypingRound(text);
  // Das Leerzeichen zwischen zwei Zeilen gehört zur oberen
  lines = practice?.lines.length===2 ? [[0,practice.lines[0].length+1],[practice.lines[0].length+1,text.length]] : [[0,text.length]];
  review = !!practice?.review;
  root().innerHTML = `${head()}
    <div class="lesson-meter"><div class="progress-bar-wrap"><div class="progress-bar-fill" id="progress" style="width:0"></div></div>
      <div class="stats-bar">
        <span class="stat-item"><span class="stat-val" id="acc">100 %</span> <span class="stat-lbl">genau</span></span>
        ${m!=='practice'?'<span class="stat-item"><span class="stat-val" id="time">0 s</span></span>':lines.length>1?'<span class="stat-item" id="line-note"></span>':''}
      </div></div>
    <div class="lesson-stage">
      <div class="typing-display" id="display" aria-label="Zu tippender Text"></div>
      <p class="caps-warning" id="caps" hidden>Die Feststelltaste ist an. Drücke sie einmal, dann schreibst du wieder klein.</p>
    </div>
    ${m==='test' ? deck(keyboardHtml(lesson,game.player.spelling,{}),undefined,undefined,'deck-off') : deck('')}
    <div class="btn-line lesson-tools">
      <button class="btn btn-quiet" data-action="restart">${MODES[m].again} (Esc)</button>
      <button class="btn btn-quiet" data-action="go" data-to="map">Zur Karte</button>
      ${GUIDED.includes(m)?'<p class="hint">Die dunkle Taste ist die nächste. Vertippt? Mit <kbd>⌫</kbd> löschst du.</p>':''}
    </div>`;
  drawCheck();
}

// Fingercheck: bringt die Hände in Position und die Augen auf den Bildschirm. Der Titel sagt immer, was jetzt zu drücken ist.
function drawCheck(wrong){
  const keys = homeKeys(), marks = Object.fromEntries(keys.map(k => [k,checked.has(k)?'ok':'new']));
  const left = keys.filter(k => !checked.has(k)).map(k => k.toUpperCase());
  const title = !left.length ? 'Los geht\'s!' : checked.size ? `Gut! Drücke jetzt noch ${left[0]}` : wrong ? `Drücke zuerst ${left.join(' und ')}` : `Drücke ${left.join(' und ')} auf deiner Tastatur`;
  $('#display').innerHTML = `<div class="finger-check" role="status">
    <h2>${title}</h2>
    <div>${keys.map(k => `<kbd class="${checked.has(k)?'ok':''}">${k.toUpperCase()}</kbd>`).join('')}</div>
    <p>${lesson.useNumpad?'Nimm den Mittelfinger. Auf der 5 spürst du eine kleine Noppe, so findest du sie ohne hinzuschauen.':'Nimm die beiden Zeigefinger. Auf F und J spürst du kleine Noppen, so findest du sie ohne hinzuschauen.'}</p>
    ${mode==='test' && game.demo?'<p>Jetzt kommt der Test, ohne Hilfe auf dem Bildschirm.</p>':mode==='test' && !lesson.useNumpad?'<p class="small">Für Profis: Leg ein Tuch über deine Hände.</p>':''}
    ${lesson.useNumpad?'<p class="small">Passiert nichts? Drücke einmal die Taste <b>Num</b>. Kein Nummernblock? Nimm die Zahlen oben auf der Tastatur.</p>':''}</div>`;
  if(mode==='test') return;   // im Test sind Tastatur und Hände unsichtbar, ihr Platz bleibt frei: so steht der Text gleich hoch wie in der Übung
  $('#below').innerHTML = keyboardHtml(lesson,game.player.spelling,marks);
  setHands(root(), handStates(marks));
}

function drawText(){
  const typed = round.typed, at = Math.max(0,round.done ? lines.length-1 : lines.findIndex(([,to]) => typed.length<to)), [from,to] = lines[at];
  $('#display').innerHTML = `<div class="typing-lines ${at?'':'first'}">${[...round.target].slice(from,to).map((ch,n) => [ch,from+n]).map(([ch,i]) =>
    `<span class="char ${i<typed.length ? (typed[i]===ch?'char-correct':'char-wrong') : i===typed.length?'char-cursor':'char-pending'}">${esc(ch)}</span>`).join('')}</div>`;
  const note = $('#line-note');
  if(note) note.textContent = at && review ? 'Zeile 2 von 2: Wiederholung mit allen Buchstaben' : `Zeile ${at+1} von ${lines.length}`;
  $('#progress').style.width = `${typed.length/round.target.length*100}%`;
  $('#acc').textContent = `${round.accuracy} %`;
}
// Tastatur und Hände antworten zusammen
function drawKeyboard(marks){
  if(mode==='test') return;
  $('#below').innerHTML = keyboardHtml(lesson,game.player.spelling,marks);
  setHands(root(), handStates(marks));
}

// Beim Üben zeigen Tastatur und Hände, was als Nächstes kommt. Im Test fehlen sie ganz.
const GUIDED = ['practice','training'];
const guide = () => GUIDED.includes(mode) && !round.done ? strokeMarks(round.next,'new') : {};

document.addEventListener('keydown', e => {
  if(!mode || e.ctrlKey || e.metaKey || e.altKey && !e.getModifierState('AltGraph')) return;
  if(mode==='intro'){
    if(e.key==='Enter' && !e.repeat && !e.target.closest('button')) start('practice');
    return;
  }
  const caps = $('#caps');
  if(caps) caps.hidden = !e.getModifierState('CapsLock');
  if(e.key==='Escape'){ e.preventDefault(); restart(); return; }
  if(phase==='done'){
    if(e.key==='Enter' && !e.repeat && mode==='practice' && !e.target.closest('button')) start(round.accuracy>=lesson.minAcc ? 'test' : 'practice');
    return;
  }
  if(e.key==='Backspace' && phase==='type'){ e.preventDefault(); round.backspace(); drawText(); return; }
  if(e.key.length!==1 || e.repeat) return;
  e.preventDefault();            // Leertaste soll keinen Knopf drücken und nicht scrollen
  document.activeElement?.blur();
  if(phase==='check'){
    const k = e.key.toLowerCase();
    if(!homeKeys().includes(k)) return drawCheck(true);
    checked.add(k);
    drawCheck();
    if(checked.size===homeKeys().length){ phase = 'type'; endTimer = setTimeout(() => { drawText(); drawKeyboard(guide()); }, 250); }
    return;
  }
  press(e.key);
});

function press(key){
  clearTimeout(endTimer);
  const ok = round.press(key);
  if(mode!=='practice') clock ||= setInterval(() => { const t = $('#time'); if(t) t.textContent = `${Math.round(round.seconds())} s`; }, 500);
  drawText();
  // Beim Üben geht es gleich zur nächsten, ausser sie ist dieselbe: dann blinkt sie kurz.
  const pressed = strokeMarks(key,ok?'ok':'bad'), next = guide(), same = Object.keys(next).some(k => pressed[k]);
  drawKeyboard(ok && !round.done && !same ? next : {...next, ...pressed});
  clearTimeout(markTimer);
  markTimer = setTimeout(() => { if(phase==='type') drawKeyboard(guide()); }, ok ? 120 : 900);
  if(round.done) finish();
}

// Nach dem Test ist das Ergebnis schon verbucht, da wird nicht mehr neu gestartet
function restart(){ if(phase!=='done' || mode==='practice') start(mode); }

function finish(){
  phase = 'done';
  stopTimers();
  const s = game.state;
  if(mode!=='training') updateKeyStats(s.keyStats, round);
  if(mode==='practice'){
    save();
    setHands(root());
    const ready = round.accuracy>=lesson.minAcc, btn = (m,cls,label) => `<button class="btn ${cls}" data-action="start" data-mode="${m}">${label}</button>`;
    $('#below').innerHTML = ready ? `<div class="done-box"><h2>Gut geübt! ${round.accuracy} % genau</h2><p>Du bist bereit für den Test. Dort sind Tastatur und Hände auf dem Bildschirm weg.</p>
        <div class="btn-line">${btn('test','btn-green','Test starten (Enter)')}</div></div>`
      : `<div class="done-box"><h2>Das war noch schwierig: ${round.accuracy} % genau</h2><p>Tippe langsam und genau. Für den Test brauchst du ${lesson.minAcc} %.</p>
        <div class="btn-line">${btn('practice','btn-green','Nochmal üben (Enter)')}${btn('test','btn-secondary','Trotzdem zum Test')}</div></div>`;
    return;
  }
  const info = {lesson, mode, round};
  if(mode==='training') Object.assign(info, finishTraining(s,lesson.training,round));
  else Object.assign(info, finishLesson(s,lesson,{accuracy:round.accuracy, wpm:round.wpm(), apm:round.apm()}));
  save();
  endTimer = setTimeout(() => show('result',info), 500);
}

onAction('start', ({mode:m}) => start(m));
onAction('restart', restart);

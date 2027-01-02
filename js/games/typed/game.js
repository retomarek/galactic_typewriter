// Die Tippspiele der Missionen im Browser: Tasten, Anzeigen, Ablauf. Regeln in sim.js, Zeichnung in render.js.
import { game } from '../../core/game.js';
import { major } from '../../core/rank.js';
import { fitCanvas } from '../../ui/canvas.js';
import { poster } from '../../ui/art.js';
import { $, esc, show } from '../../ui/dom.js';
import { clock } from '../../screens/mission.js';
import { MISSIONS } from '../../data/missions.js';
import { GALLERY, quizItems } from '../../data/gallery.js';
import { closeBriefing, showBriefing, showOutcome } from '../mission-ui.js';
import { FingerCheck } from '../finger-check.js';
import { TYPED } from './sim.js';
import { radioText, raceText, missionWords, typicalPace, reachedLesson, homeText, helloText, deepText, galleryNames } from './text.js';
import { renderHome } from './render-home.js';
import { renderExpose, loadExposure } from './render-deep.js';
import { renderImpact } from '../dart/render.js';
import { sky, renderAsteroids, renderRadio, renderRace, rockPos, rockSize } from './render.js';

const KINDS = {
  radio: {
    render:renderRadio, text:(chars,lesson,variant,m) => radioText(chars,lesson,variant,Math.random,m.hello?helloText(variant,game.player.name):''), label:'Signal', value:s => `${Math.round(s.signal)} %`, bad:s => s.signal<30,
    tip:s => !s.started ? ['Das Bild kommt verrauscht an','Tippe den Funkspruch, dann wird es klar'] : s.signal<30 ? ['Das Signal wird schwach!','Langsamer, dafür genau'] : ['Jede richtige Taste klärt ein Stück Bild','Genau tippen ist wichtiger als schnell'],
    steps:['Das Teleskop schickt ein Bild zur Erde, doch der Funk rauscht.','Tippe den Funkspruch ab. <b>Jede richtige Taste</b> klärt ein Stück Bild. Am Schluss folgen ein paar Codewörter.','<b>Jeder Fehler</b> schwächt das Signal. Bei 0 % reisst der Funk ab.','Je genauer du tippst, desto mehr Credits gibt es.'],
    brief:'Hier zählt Genauigkeit. Lass dir Zeit!'},
  race: {
    render:renderRace, text:(chars,lesson,variant) => raceText(chars,lesson,variant), label:'Vorsprung', value:s => `${Math.max(0,Math.round(s.lead))}`, bad:s => s.started && s.lead<8,
    tip:s => !s.started ? [`Hinter dir zieht ein ${s.cfg.chaser||'Sandsturm'} auf`,'Tippe los, dann startet deine Rakete'] : s.lead<8 ? [s.cfg.burn?'Heiss! Der Sturm ist gleich da':'Der Sturm ist dicht hinter dir!','Ruhig im Takt weitertippen'] : ['Der Sturm jagt dich bis zum Ziel','Bleib im Takt'],
    linger:s => s.cfg.burn && !s.success ? 1.3 : 0,
    steps:['Auf dem Mars zieht ein Sandsturm auf. Flieg ihm davon!','Deine Rakete fliegt so schnell, <b>wie du tippst</b>.','Bei einem Fehler bleibst du stehen, bis die richtige Taste kommt.','Beim nächsten Mal fliegt dein eigener Rekord neben dir mit.'],
    brief:'Ein ruhiger Takt ist schneller als Hetzen.'},
  expose: {
    render:renderExpose, text:(chars,lesson,variant) => deepText(variant), label:'Ruhe', value:s => `${Math.round(s.steady)} %`, bad:s => s.steady<30, jolt:9,
    linger:s => s.success ? 1.2 : 0,
    tip:s => !s.started ? ['Hubble zeigt auf eine leere Stelle','Tippe den Text, dann sammelt es Licht'] : s.steady<30 ? ['Das Teleskop wackelt!','Langsamer, dafür genau'] : ['Jede richtige Taste sammelt Licht',s.progress<.45 ? 'Zuerst siehst du nur die hellsten Punkte' : 'Jetzt siehst du auch schwache Galaxien'],
    steps:['Hubble zeigt auf ein dunkles Stück Himmel. Zuerst siehst du <b>nichts</b>.','Tippe den Text ab. <b>Jede richtige Taste</b> sammelt Licht, und das Bild wird heller.','<b>Jeder Fehler</b> stösst ans Teleskop. Bei 0 % ist das Bild verwackelt.','Am Schluss erfährst du, was auf dem Bild zu sehen ist.'],
    brief:'Hier zählt Genauigkeit. Lass dir Zeit!'},
  impact: {
    render:renderImpact, fixed:true, label:'Abstand', value:s => `${Math.round(s.d*180)} km`, bad:s => s.started && s.accuracy<50,
    linger:s => s.success ? 3.8 : 1.3,
    tip:s => !s.started ? ['Der kleine Asteroid ist dein Ziel','Drücke die leuchtende Pfeiltaste, dann geht es los'] : s.off>.3 ? ['Der Asteroid ist nicht im Fadenkreuz',`Drücke ${{left:'←',right:'→',up:'↑',down:'↓'}[s.hint]}`] : ['Gut so, halte ihn in der Mitte!','Je näher das Ziel in der Mitte ist, desto besser der Treffer'],
    steps:['Du steuerst die Sonde DART und siehst durch ihre Kamera. Sie fliegt von allein vorwärts.','Dein Ziel ist der <b>kleine</b> Asteroid. Halte ihn mit <kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd> im Fadenkreuz.','Er driftet immer wieder weg. <b>Tippe die Tasten kurz an.</b>','Es zählt der Moment des Einschlags: <b>Je genauer du die Mitte triffst</b>, desto stärker wird er abgelenkt und desto mehr Credits gibt es.'],
    brief:'Der Asteroid ist für die Erde nicht gefährlich. Ihr übt nur für den Notfall.'},
  home: {
    render:renderHome, text:(chars,lesson,variant) => homeText(variant,game.player.name), label:'Schild', value:s => `${Math.round(s.shield)} %`, bad:s => s.shield<30,
    tip:s => !s.started ? [`Major Tom ruft ${major(game.player.name)}`,'Tippe los, dann fliegt ihr zusammen nach Hause'] : s.hot ? ['Etappe 3 von 3: Die Lufthülle ist heiss!','Im Takt weitertippen, das kühlt den Schild']
      : s.stage===2 ? ['Der Fallschirm ist offen!','Jetzt habt ihr Zeit. Tippe in Ruhe fertig'] : s.stage===1 ? ['Etappe 2 von 3: vorbei an Mars und Mond','Jeder Fehler kostet Schild'] : ['Etappe 1 von 3: weg vom Saturn','Jede richtige Taste bringt euch näher zur Erde'],
    steps:['Major Tom wartet beim Saturn auf dich. Bring ihn in <b>drei Etappen</b> nach Hause.','Tippe den Text ab. Jede richtige Taste bringt euch näher zur Erde.','<b>Jeder Fehler</b> kostet Schild. Nach jeder Etappe lädt er sich auf.','In der Lufthülle wird es heiss. Tippe <b>im Takt</b>, bis der Fallschirm aufgeht.'],
    brief:() => `${esc(major(game.player.name))}, du kannst alle Tasten. Ihr schafft das!`},
  gallery: {
    render:sky, text:(chars,lesson,variant,m) => galleryNames(m.items,lesson,variant), label:'Geschafft', value:s => `${s.index+(s.showing||s.over?1:0)} von ${s.ends.length}`, bad:() => false,
    tip:() => ['',''],
    steps:['Du siehst zuerst nur Sterne oder ein dunkles Bild.','Tippe den Namen ab, der unten steht.','Ist er richtig, <b>erscheint das Bild</b>, und du erfährst mehr darüber.','Schau es dir in Ruhe an. Mit der Leertaste geht es weiter.'],
    quiz:['Du siehst ein Bild, das du schon kennst. Der Name fehlt.','Der erste Buchstabe steht da. <b>Tippe den Namen aus dem Kopf.</b>','Vergessen? Tippe einfach etwas. Nach einem Fehler siehst du den richtigen Buchstaben.'],
    brief:'Die Ausbildung kostet kein Ticket, und du kannst nicht durchfallen.'},
  asteroids: {
    render:renderAsteroids, label:'Schilde', value:s => `${s.shields} von ${s.cfg.shields}`, bad:s => s.shields<2,
    tip:s => !s.started ? ['Ein Brocken treibt auf dich zu',`Tippe das Wort, das darauf steht: «${s.rocks[0].word}»`] : s.target ? ['Ziel erfasst',`Tippe «${s.target.word}» zu Ende`] : [`Noch ${s.left} ${s.left===1?'grosser Brocken':'grosse Brocken'}`,'Tippe das Wort auf dem Brocken, der dir am nächsten ist'],
    steps:['Deine Rakete steckt mitten in einem Asteroidenfeld.','Auf jedem Brocken steht ein Wort. <b>Tippe genau dieses Wort</b>, und die Rakete schiesst.','Grosse Brocken zerbrechen in <b>zwei kleine</b>.','Du hast drei Schilde. Jeder Treffer kostet einen.'],
    brief:'Falsches Ziel? Mit der Rücktaste lässt du es los.'},
};

export class TypedGame {
  constructor(mission, briefing){
    const f = mission.flight, variant = game.player.spelling, lesson = Math.max(mission.lesson, reachedLesson(game.state));
    this.mission = mission;
    this.kind = KINDS[f.type];
    if(mission.training) mission = {...mission, items:f.quiz ? quizItems() : GALLERY[f.set].items};
    this.items = mission.items;
    this.sim = new TYPED[f.type](f, {pace:typicalPace(game.state), record:game.state.bestTimes[mission.id]||0,
      text:this.kind.text?.(f.chars,lesson,variant,mission), words:missionWords(lesson,variant)});
    this.canvas = $('#play-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    Object.assign(this, {fx:[], time:0, angle:0, x:0, shake:0, noiseStep:0, aside:0, top:0});
    this.stars = Array.from({length:130}, () => ({x:Math.random(), y:Math.random(), r:Math.random()*1.3+.3, b:.25+Math.random()*.5}));
    if(f.type==='radio') this.preparePicture();
    if(f.type==='expose') loadExposure(this);
    this.resize = () => { Object.assign(this, fitCanvas(this.canvas)); this.measure(); };
    this.keydown = e => this.onKey(e);
    addEventListener('resize',this.resize); addEventListener('keydown',this.keydown);
    this.buildUI();
    this.resize();
    this.briefing = !!briefing;
    const steps = mission.intro ? [mission.intro, ...this.kind.steps.slice(1)] : [...(f.quiz ? this.kind.quiz : this.kind.steps)];
    if(f.burn) steps[3] = 'Der Sturm ist fast so schnell, <b>wie du sonst tippst</b>. Holt er dich ein, verbrennt deine Rakete.';
    if(briefing) showBriefing(mission, steps, typeof this.kind.brief==='function' ? this.kind.brief() : this.kind.brief, () => { this.briefing = false; this.ready(); });
    else this.ready();
    this.last = performance.now();
    this.frame = requestAnimationFrame(t => this.tick(t));
  }
  // Zeit, die Maus loszulassen: Zuerst F und J. Die Uhr startet auch danach erst mit dem ersten Buchstaben
  ready(){ if(!this.mission.training) this.check = new FingerCheck('Es passiert nichts, bis du den ersten Buchstaben tippst.', () => { this.check = null; }); }
  stop(){
    this.check?.stop();
    cancelAnimationFrame(this.frame);
    removeEventListener('resize',this.resize); removeEventListener('keydown',this.keydown);
  }

  // Das gesendete Bild ist eines der Missionsbilder, das Rauschen eine kleine Zufallsfläche
  preparePicture(){
    const pics = MISSIONS.filter(m => m!==this.mission && m.flight.type!=='home');   // das Finale bleibt eine Überraschung
    const svg = new DOMParser().parseFromString(poster(pics[Math.floor(Math.random()*pics.length)].id),'text/html').querySelector('svg');
    svg.setAttribute('xmlns','http://www.w3.org/2000/svg'); svg.setAttribute('width',1200); svg.setAttribute('height',660);
    this.picture = new Image();
    this.picture.src = 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));
    this.noise = Object.assign(document.createElement('canvas'),{width:192,height:192});
    const c = this.noise.getContext('2d'), tones = ['#2a3160','#3b4377','#5a6397','#8b92b8','#151b40'];
    for(let y=0;y<192;y+=4) for(let x=0;x<192;x+=4){ c.fillStyle = tones[Math.floor(Math.random()*5)]; c.fillRect(x,y,4,4); }
  }

  onKey(e){
    if(e.key==='Escape') return show('mission');
    if(this.briefing){ if(e.key==='Enter'){ e.preventDefault(); if(!e.repeat) closeBriefing(); } return; }
    if(this.sim.over || e.repeat || (e.ctrlKey && !e.altKey) || e.metaKey) return;
    if(this.check){ if(e.key.length===1){ e.preventDefault(); this.check.press(e.key); } return; }
    if(e.key==='Backspace'){ e.preventDefault(); this.sim.release?.(); return; }
    if(e.key.length!==1) return;
    e.preventDefault();
    const ok = this.sim.press(e.key);
    if(ok===false){ this.flash(); if(this.kind.jolt && !this.calm) this.shake = this.kind.jolt; }
    this.updateUI();
  }
  flash(){
    const el = $('#typed-line .char-cursor');
    if(el){ el.classList.add('miss'); clearTimeout(this.flashTimer); this.flashTimer = setTimeout(() => el.classList.remove('miss'), 220); }
  }

  buildUI(){
    $('#play-ui').innerHTML = `
      <div id="fly-coach" role="status"><div class="fc-goal"></div><div class="fc-tip"></div></div>
      ${this.sim.text?'<div id="typed-line" aria-label="Zu tippender Text"></div>':''}
      <div id="fly-deck"><button id="fly-exit" class="btn btn-secondary btn-sm" data-action="go" data-to="mission">Abbrechen</button>
      <div id="fly-hud" class="hud-typed"><div><small>${this.kind.label}</small><b id="hud-main"></b></div><div><small>Genau</small><b id="hud-acc"></b></div>${this.kind.fixed?'':'<div><small>Zeit</small><b id="hud-time"></b></div>'}</div></div>`;
    this.updateUI();
  }
  // Gezeichnet wird zwischen dem Hinweis oben und der Textzeile oder Leiste unten. Beide wachsen mit der Schrift.
  measure(){
    const coach = $('#fly-coach'), k = this.H/innerHeight;   // Bildschirm- in Leinwandmass
    if(coach) this.top = coach.getBoundingClientRect().bottom*k;
    this.floor = $('#typed-line, #fly-deck').getBoundingClientRect().top*k;
  }
  veil(c){ return c; }   // im Quiz verdeckt
  updateUI(){
    const s = this.sim, line = $('#typed-line');
    const [from,to] = s.line || [0,s.text?.length], state = `${from}/${s.pos}/${!!s.peek}`;
    if(line && this.shownLine!==state){   // auch beim Wechsel der Zeile neu zeichnen, nicht erst beim nächsten Buchstaben
      this.shownLine = state;
      const show = [...s.text.slice(s.pos,to)].map((c,i) => this.veil(c,i)).join(''), at = show[0];
      line.innerHTML = `<span class="char-correct">${esc(s.text.slice(from,s.pos))}</span>${s.next===undefined?'':`<span class="char-cursor">${!at || at===' '?'&nbsp;':esc(at)}</span>`}<span>${esc(show.slice(1))}</span>`;
    }
    const set = (sel, text) => { const el = $(sel); if(el && el.textContent!==text) el.textContent = text; };
    const [goal,tip] = this.kind.tip(s), bad = this.kind.bad(s);
    set('#fly-coach .fc-goal',goal); set('#fly-coach .fc-tip',tip);
    $('#fly-coach')?.classList.toggle('danger',bad);
    set('#hud-main',this.kind.value(s)); $('#hud-main')?.classList.toggle('bad',bad);
    set('#hud-acc',`${s.accuracy} %`); set('#hud-time',clock(s.elapsed));
  }

  collectFx(){
    for(const e of this.sim.events?.splice(0)||[]){
      const r = e.rock, at = r ? rockPos(this,r) : {};
      this.fx.push({type:e.type, ...at, r:r?rockSize(r):0, color:'#c9c3b8', t:0, life:e.type==='shot'?.14:e.type==='miss'?.25:.5});
      if(e.type==='hit' && !this.calm) this.shake = 12;
    }
  }
  tick(now){
    this.frame = requestAnimationFrame(t => this.tick(t));
    const dt = Math.min((now-this.last)/1000,.05);
    this.last = now; this.time = this.calm ? 0 : now;
    this.noiseStep = this.calm ? 0 : Math.floor(now/90);
    const s = this.sim;
    if(!this.briefing && !s.over) s.update(dt);
    if(s.over) this.after = this.calm ? 9 : (this.after||0)+dt;   // seit dem Ende, für Brand und Einschlag
    if(this.done) this.aside += (1-this.aside)*(this.calm?1:.08);   // das Bild macht der Ergebnistafel Platz
    this.collectFx();
    this.fx = this.fx.filter(f => (f.t += dt)<f.life);
    const c = this.ctx;
    c.save();
    if(this.shake>0){ c.translate((Math.random()-.5)*this.shake,(Math.random()-.5)*this.shake); this.shake--; }
    this.kind.render(c,this);
    c.restore();
    this.updateUI();
    // Brand und Einschlag soll man noch sehen, bevor die Tafel kommt
    if(s.over && !this.done && this.after>(this.kind.linger?.(s)||0)) this.finish();
  }
  finish(){
    const s = this.sim;
    this.done = true;
    $('#fly-coach')?.remove(); $('#fly-exit')?.remove();
    showOutcome(this.mission,{success:s.success, time:s.elapsed, accuracy:s.accuracy, failReason:s.failReason, failTip:s.failTip});
  }
}

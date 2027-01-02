// Spielregeln: Credits, Tickets, Teile und Missionen. Ohne DOM, arbeitet nur auf dem Spielstand `s`.
import { PARTS, partById } from '../data/parts.js';
import { MISSIONS, RECORD_STEP, HIT_STEP } from '../data/missions.js';
import { LESSONS } from '../data/lessons.js';
import { isWeak, updateKeyStats } from './typing.js';
import { SPEED_RUNS } from './storage.js';

export const MAX_TICKETS = 5;
export const FREE_RETRIES = 2;
export const RECENT_LESSONS = 3;
export const MASTERED_CREDITS = 20;   // pro kniffliger Taste, die nach dem Training sitzt
export const PRAISE_SPEED_ACC = 85;

// ── Lektionen ─────────────────────────────────
export function starsFor(lesson, accuracy){
  return accuracy>=95 ? 3 : accuracy>=85 ? 2 : accuracy>=lesson.minAcc ? 1 : 0;
}
export function lessonCredits(lesson, stars){
  return Math.round([0,80,130,200][stars] * (lesson.isTest ? 1.5 : 1));
}
export function isLessonUnlocked(s, id){
  return id===1 || !!s.lessonProgress[id-1]?.completed || !!s.lessonProgress[id]?.completed;
}
export function nextLesson(s){
  return LESSONS.find(l => isLessonUnlocked(s,l.id) && !s.lessonProgress[l.id]?.completed) || LESSONS.find(l => (s.lessonProgress[l.id]?.stars||0)<3) || LESSONS.at(-1);
}
export function totalStars(s){
  return Object.values(s.lessonProgress).reduce((n,p) => n+(p.stars||0), 0);
}

// Was man schon perfekt kann (3 Sterne), gibt kein Ticket mehr, ausser bei den letzten paar Lektionen.
// Sonst wäre die leichteste Lektion der bequemste Weg zu Flügen.
export function givesTicket(s, lesson){
  const reached = Math.max(0, ...LESSONS.filter(l => s.lessonProgress[l.id]?.completed).map(l => l.id));
  return (s.lessonProgress[lesson.id]?.stars||0)<3 || lesson.id>reached-RECENT_LESSONS;
}

// Verbucht einen Test. Bezahlt wird nur die Verbesserung.
export function finishLesson(s, lesson, {accuracy, wpm, apm=0}){
  const prev = s.lessonProgress[lesson.id], earns = givesTicket(s,lesson);
  const stars = starsFor(lesson, accuracy), passed = stars>0;
  let credits = passed ? Math.max(0, lessonCredits(lesson,stars)-lessonCredits(lesson,prev?.stars||0)) : 0;
  const entry = {gameHighscore:0, ...prev};
  if(!prev || stars>prev.stars) Object.assign(entry, {stars, accuracy, wpm});
  // Besser als man selbst: Tempo zählt nur, wenn genau getippt wurde, sonst würde Hetzen gelobt
  const fast = accuracy>=PRAISE_SPEED_ACC ? apm : 0, more = (now, before) => Math.max(0,now-(before||0));
  const gain = {stars:more(stars,prev?.stars), accuracy:prev?.accuracy ? more(accuracy,prev.accuracy) : 0, apm:prev?.apm ? more(fast,prev.apm) : 0};
  const better = passed && prev?.completed && (gain.stars || gain.accuracy || gain.apm) ? gain : null;
  if(passed) Object.assign(entry, {accuracy:Math.max(accuracy,entry.accuracy||0), apm:Math.max(fast,entry.apm||0)});
  entry.completed = passed || !!prev?.completed;
  s.lessonProgress[lesson.id] = entry;
  s.credits += credits;
  const ticket = passed && earns && s.tickets<MAX_TICKETS;
  if(ticket) s.tickets++;
  return {stars, passed, credits, ticket, tooEasy:passed && !earns, better};
}

// Verbucht ein Tasten-Training. Lohn gibt es für jede Taste, die vorher knifflig war und jetzt sitzt.
export function finishTraining(s, keys, round){
  const weak = keys.filter(k => isWeak(s.keyStats[k]));
  updateKeyStats(s.keyStats, round);
  const mastered = weak.filter(k => !isWeak(s.keyStats[k])), credits = mastered.length*MASTERED_CREDITS;
  s.credits += credits;
  return {credits, mastered, still:weak.filter(k => !mastered.includes(k))};
}

// ── Tempo-Test ────────────────────────────────
export const SPEED_LESSON = 13;
export const SPEED_MIN_ACC = 90;
export const SPEED_STEPS = [50,75,100,125,150,175,200,250,300];   // Anschläge pro Minute
export const SPEED_CREDITS = 50;
export const isSpeedOpen = s => !!s.lessonProgress[SPEED_LESSON]?.completed;

// Verbucht einen Tempo-Test. Credits gibt es einmal pro Meilenstein, damit absichtlich langsame Starts nichts bringen.
export function finishSpeed(s, {apm, accuracy, lesson=0}, now=Date.now()){
  const old = s.speed.best, valid = accuracy>=SPEED_MIN_ACC && apm>0, record = valid && apm>old;
  const credits = record ? SPEED_STEPS.filter(v => v>old && v<=apm).length*SPEED_CREDITS : 0;
  if(valid) s.speed.runs = [...s.speed.runs, [now,apm,accuracy,lesson]].slice(-SPEED_RUNS);
  if(record) s.speed.best = apm;
  s.credits += credits;
  return {valid, record, old, credits};
}

// ── Teile ─────────────────────────────────────
export const owns = (s, id) => s.parts.owned.includes(id);

export function buyPart(s, id){
  const part = partById(id);
  if(!part || owns(s,id) || s.credits<part.price) return false;
  s.credits -= part.price;
  s.parts.owned.push(id);
  // Gekauft = eingebaut, ausser es steckt schon etwas Stärkeres
  const now = partById(s.parts.mounted[part.slot]);
  if(!now || part.slot==='top' || part.level>now.level) s.parts.mounted[part.slot] = id;
  return true;
}
export function mountPart(s, id){
  const part = partById(id);
  if(!part || !owns(s,id)) return false;
  s.parts.mounted[part.slot] = id;
  return true;
}

const fits = (part, want) => typeof want==='number' ? part.level>=want : part.level===want;
const SLOT_ORDER = ['top','tank','engine'];

// Pro Platz: {slot, ok, part, state:'ok'|'mount'|'buy'}; part = passendes Teil
export function missionNeeds(s, mission){
  return SLOT_ORDER.filter(slot => mission.need[slot]).map(slot => {
    const want = mission.need[slot];
    const mounted = partById(s.parts.mounted[slot]);
    if(mounted && fits(mounted,want)) return {slot, ok:true, part:mounted, state:'ok'};
    const options = PARTS.filter(p => p.slot===slot && fits(p,want));
    const mine = options.find(p => owns(s,p.id));
    return {slot, ok:false, part:mine||options[0], state:mine?'mount':'buy'};
  });
}
export const isReady = (s, mission) => missionNeeds(s,mission).every(n => n.ok);
export const missingCost = (s, mission) => missionNeeds(s,mission).filter(n => n.state==='buy').reduce((sum,n) => sum+n.part.price, 0);

// «Umbauen»: baut alles ein, was man schon hat
export function mountFor(s, mission){
  missionNeeds(s,mission).filter(n => n.state==='mount').forEach(n => mountPart(s,n.part.id));
  return isReady(s,mission);
}

// ── Missionen und Tickets ─────────────────────
export function isMissionUnlocked(s, id){
  const i = MISSIONS.findIndex(m => m.id===id);
  // Wer diese oder eine spätere schon geschafft hat, behält sie
  if(MISSIONS.slice(i).some(m => s.missionsCompleted.includes(m.id))) return true;
  return (i===0 || s.missionsCompleted.includes(MISSIONS[i-1].id)) && !lessonsMissing(s,MISSIONS[i]);
}
// Wie viele Lektionen fehlen noch, bis sich die Mission öffnet?
export function lessonsMissing(s, mission){
  return LESSONS.filter(l => l.id<=mission.lesson && !s.lessonProgress[l.id]?.completed).length;
}
export const nextMission = s => MISSIONS.find(m => !s.missionsCompleted.includes(m.id));
export const freeTries = (s, id) => s.freeTries[id] || 0;
export const canFly = (s, mission) => isMissionUnlocked(s,mission.id) && isReady(s,mission) && (mission.training || freeTries(s,mission.id)>0 || s.tickets>0);

// Zieht ein Ticket oder einen Gratis-Versuch ab. Der Versuch gilt als missglückt, bis finishFlight kommt.
export function startFlight(s, mission){
  if(!canFly(s,mission)) return false;
  if(mission.training) return true;   // kostet nichts
  if(freeTries(s,mission.id)>0) s.freeTries[mission.id]--;
  else { s.tickets--; s.freeTries[mission.id] = FREE_RETRIES; }
  return true;
}

// Landebonus: sanft und mit viel Resttreibstoff
export function landingBonus(speed, fuelPct){
  const soft = speed<.3 ? {f:1.5, text:'Butterweiche Landung! +50 %'} : speed<.6 ? {f:1.25, text:'Sanfte Landung! +25 %'} : {f:1, text:'Gute Landung'};
  const fuel = fuelPct>=40 ? {f:1.2, text:`Noch ${fuelPct} % Treibstoff! +20 %`} : {f:1, text:`Noch ${fuelPct} % Treibstoff`};
  return {factor:soft.f*fuel.f, lines:[soft.text, fuel.text]};
}

// Tippspiele: genaues Tippen lohnt sich
function typingBonus(accuracy){
  if(accuracy>=97) return {factor:1.5, lines:[`${accuracy} % genau: 50 % Bonus!`]};
  if(accuracy>=92) return {factor:1.25, lines:[`${accuracy} % genau: 25 % Bonus!`]};
  return {factor:1, lines:[`${accuracy} % genau. Ab 92 % gibt es einen Bonus.`]};
}

// Mission DART: Es kommt darauf an, wie genau man die Mitte trifft
function hitBonus(accuracy){
  if(accuracy>=90) return {factor:1.5, lines:['Volltreffer, mitten ins Ziel: 50 % Bonus!']};
  if(accuracy>=75) return {factor:1.25, lines:['Guter Treffer: 25 % Bonus!']};
  return {factor:1, lines:['Am Rand getroffen, darum hat sich die Bahn nur wenig geändert. Ab 75 % gibt es einen Bonus.']};
}

// Ausbildung: kein Rekord, Credits nur beim ersten Mal
function finishTrainingCourse(s, mission, accuracy){
  const first = !s.missionsCompleted.includes(mission.id), bonus = typingBonus(accuracy), credits = first ? Math.round(mission.reward*bonus.factor) : 0;
  if(first) s.missionsCompleted.push(mission.id);
  s.gamePlays[mission.id] = (s.gamePlays[mission.id]||0)+1;
  s.credits += credits;
  return {credits, first, isRecord:false, best:0, lines:first ? bonus.lines : [`${accuracy} % genau.`]};
}

export function finishFlight(s, mission, {time, speed, fuelPct, accuracy}){
  if(mission.training) return finishTrainingCourse(s, mission, accuracy);
  const hit = mission.flight.type==='impact', records = hit ? s.bestHits : s.bestTimes, value = hit ? accuracy : time;
  const best = records[mission.id] || 0;
  const first = !s.missionsCompleted.includes(mission.id);
  const isRecord = !best || (hit ? value>best : value<best);
  const bonus = mission.flight.type==='land' ? landingBonus(speed,fuelPct)
    : mission.flight.type==='dock' ? {factor:1, lines:[]}  : hit ? hitBonus(accuracy) : typingBonus(accuracy);
  let credits = 0;
  if(first) credits = Math.round(mission.reward*bonus.factor);
  else if(!best || (hit ? value>=best+HIT_STEP : value<=best-RECORD_STEP)) credits = Math.round(mission.record*bonus.factor);
  if(first) s.missionsCompleted.push(mission.id);
  if(isRecord) records[mission.id] = value;
  s.gamePlays[mission.id] = (s.gamePlays[mission.id]||0)+1;
  s.freeTries[mission.id] = 0;
  s.credits += credits;
  return {credits, first, isRecord, best, lines:bonus.lines};
}

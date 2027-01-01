// Ein Bot fliegt jede Mission und drückt nur die Taste, die im Spiel leuchtet, mit kindlicher Reaktionszeit.
// So ist sicher, dass die Hilfe stimmt und jede Mission zu schaffen ist.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSIONS } from '../js/data/missions.js';
import { createSim } from '../js/games/flight/sim.js';
import { advise } from '../js/games/flight/advice.js';

function random(seed){ return () => { seed = (seed*1664525+1013904223)>>>0; return seed/4294967296; }; }

export function fly(mission, react, rnd){
  const s = createSim(mission.flight, rnd), dock = s.type==='dock';
  let held = null, changeAt = 0, nextTap = 0, tapEnd = 0, shown = null;
  for(let f=0; f<36000 && !s.over; f++){
    if(f%9===0) shown = advise(s,mission).key;
    const delay = react*(.6+rnd()*.8);
    if(dock){                                   // kurz antippen
      if(f>=tapEnd) s.keys = {};
      if(f>=nextTap && shown){ s.keys = {[shown]:true}; tapEnd = f+4+rnd()*8; nextTap = tapEnd+delay; }
    } else if(shown!==held){                    // halten, bis das Licht ausgeht
      changeAt ||= f+delay;
      if(f>=changeAt){ held = shown; changeAt = 0; s.keys = held ? {[held]:true} : {}; }
    } else changeAt = 0;
    s.update(1);
  }
  return s;
}

// Dazu Regeln, die neue Missionen nutzen können, auch wenn gerade keine sie braucht: Wind, schwache Anziehung, Drift
const FLIGHTS = [...MISSIONS.filter(m => ['dock','land'].includes(m.flight.type)),
  {id:'wind', name:'Landen mit Wind', flight:{type:'land', gravity:.009, wind:.0012, pad:130, fuel:100}},
  {id:'down', name:'Landen mit schwacher Anziehung', flight:{type:'land', gravity:.0015, wind:0, pad:130, fuel:110, down:true}},
  {id:'drift', name:'Andocken mit Drift', flight:{type:'dock', start:420, stops:[220,100,25], fuel:80, drift:.0008}}];

const SPEEDS = {flink:12, normal:25, langsam:40};
for(const m of FLIGHTS){
  test(`${m.name}: mit der Hilfe zu schaffen`, t => {
    for(const [name,react] of Object.entries(SPEEDS)){
      const rnd = random(7), fails = {};
      let wins = 0, time = 0, fuel = 0;
      for(let i=0; i<200; i++){
        const s = fly(m, react, rnd);
        if(s.success){ wins++; time += s.elapsed; fuel += s.fuelPct; } else fails[s.failReason||'endlos'] = (fails[s.failReason||'endlos']||0)+1;
      }
      t.diagnostic(`${name}: ${wins/2} %, ${Math.round(time/wins)} s, Tank ${Math.round(fuel/wins)} % ${wins<200?JSON.stringify(fails):''}`);
      const hard = ['europa','saturn'].includes(m.id);
      const min = name==='langsam' ? (hard?50:70) : (hard?85:95);
      assert.ok(wins/2>=min, `${name}: nur ${wins/2} % geschafft, erwartet ${min} %`);
    }
  });
}

test('Andocken: mit leerem Tank endet der Flug', () => {
  for(const m of FLIGHTS.filter(x => x.flight.type==='dock')){
    const s = createSim(m.flight, random(3));
    s.keys = {left:true, right:true, up:true, down:true}; // verbraucht nur Treibstoff
    for(let f=0; f<3600 && !s.over; f++) s.update(1);
    assert.ok(s.failed, m.id);
  }
});

test('Landen: wer zuerst die Anleitung liest, verliert nichts', () => {
  const s = createSim(MISSIONS.find(m => m.id==='moon').flight, random(3));
  for(let f=0; f<7200; f++) s.update(1);
  assert.ok(!s.over && !s.released);
});

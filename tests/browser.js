// Ein Kind spielt von Anfang an: Spieler anlegen, Lektion, Ticket, Kauf, Flug. Mit echten Tasten in Chrome.
// Aufruf: npm run test:browser [-- --shots]   (--shots legt Bilder in tests/shots/ ab)
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { serve } from './serve.js';
import { MISSIONS, missionById } from '../js/data/missions.js';

const SHOTS = process.argv.includes('--shots');
const {server, url} = await serve(0);
const browser = await chromium.launch({channel:'chrome'});
const tmp = await mkdtemp(path.join(os.tmpdir(),'galactic-typer-'));
const problems = [];
async function open(size={width:1366,height:768}, path=''){
  const page = await (await browser.newContext({viewport:size, acceptDownloads:true})).newPage();
  page.setDefaultTimeout(6000);
  page.setDefaultNavigationTimeout(20000);   // viele Seiten laden gleichzeitig
  page.on('pageerror', e => problems.push(`Fehler: ${e.message}`));
  page.on('console', m => m.type()==='error' && problems.push(`Konsole: ${m.text()}`));
  page.on('request', r => { if(!/^(blob|data):/.test(r.url()) && !r.url().startsWith(new URL(url).origin)) problems.push(`Fremde Anfrage: ${r.url()}`); });
  page.on('dialog', d => d.accept());
  await page.goto(url+path);
  return page;
}
const ONLY = process.argv.find(a => a.startsWith('--only='))?.slice(7).split(',');   // z. B. --only=Einführung,dart
const step = async (name, fn) => {
  if(ONLY && !ONLY.some(o => name.includes(o))) return;
  try { await fn(); console.log('✔', name); }
  catch(e){ e.message = `${name}: ${e.message}`; throw e; }
};
const shot = async (p, name) => {
  const over = await p.evaluate(() => document.documentElement.scrollWidth-innerWidth);
  if(over>0) problems.push(`${name}: ${over} px zu breit`);
  if(SHOTS) await p.screenshot({path:`tests/shots/${name}.png`, fullPage:!/flug|start|space/.test(name), animations:'disabled'});
};
if(SHOTS) await mkdir('tests/shots',{recursive:true});

const text = p => p.locator('#display').evaluate(d => [...d.querySelectorAll('.char')].map(c => c.textContent).join(''));
async function type(p, wrong=0){
  for(const k of await p.locator('.finger-check kbd').allTextContents()) await p.keyboard.press(k.toLowerCase());
  await p.waitForSelector('.char-cursor');
  // Eine Übung kann zwei Zeilen haben, sichtbar ist immer nur die aktuelle
  for(let done=0; await p.locator('.char-cursor').count();){
    const t = await text(p);
    for(const c of t){
      const k = done++<wrong ? 'q' : c;
      // Playwright kennt nur US-Tasten, Umlaute und ß gehen als Ereignis
      if(/[^ -~]/.test(k)) await p.evaluate(key => document.body.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true})), k);
      else await p.keyboard.press(k===' ' ? 'Space' : k);
    }
  }
}
const state = p => p.evaluate(async () => (await import('./js/core/game.js')).game.state);

// Lädt einen Spielstand über die Startseite, wie ein Kind es täte
async function withSave(save){
  const p = await open(), file = path.join(tmp,`${Math.random().toString(36).slice(2)}.json`);
  await writeFile(file, JSON.stringify(save));
  await p.setInputFiles('#import-file', file);
  await p.click('.player-main');
  return p;
}
async function journey(){
  const p = await open();
  await step('Spieler anlegen', async () => {
    await shot(p,'01-start');
    await p.fill('input[name=name]','Mia <b>');
    await p.click('text=Los geht');
    assert.match(await p.textContent('#screen-help'), /So geht das Spiel[^]*Ticket[^]*Space Typer/, 'neue Spieler sehen zuerst die Hilfe');
    await shot(p,'02-hilfe');
    await p.click('.nav-btns >> text=Lektionen');
    assert.match(await p.textContent('#screen-map h1'), /Hallo Major Mia <b>!/);
    await shot(p,'02-karte');
  });
  await step('Lektion: Neustart mit Esc, Übung, Test, Ticket', async () => {
    await p.click('[data-action=lesson][data-id="1"]');
    await shot(p,'03-erklaerung');
    await p.keyboard.press('Enter');
    await shot(p,'04-fingercheck');
    const title = () => p.textContent('.finger-check h2');
    assert.equal(await title(), 'Drücke F und J auf deiner Tastatur');
    await p.keyboard.press('x'); assert.equal(await title(), 'Drücke zuerst F und J');
    await p.keyboard.press('f'); assert.equal(await title(), 'Gut! Drücke jetzt noch J');
    await shot(p,'04-fingercheck-f'); await p.keyboard.press('j');
    await p.waitForSelector('.char-cursor');
    await p.keyboard.press('f'); await p.keyboard.press('x');
    await shot(p,'05-uebung');
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('.finger-check').count(), 1);
    await type(p);
    await p.waitForSelector('text=Gut geübt');
    await shot(p,'06-uebung-fertig');
    await p.keyboard.press('Enter');
    await type(p);
    await p.waitForSelector('#screen-result.active');
    await shot(p,'07-ergebnis');
    const s = await state(p);
    assert.deepEqual([s.credits, s.tickets, s.lessonProgress[1].stars], [350,1,3]);
  });
  await step('Durchfallen öffnet nichts und sagt, was zu üben ist', async () => {
    await p.click('text=Weiter zu Lektion 2');
    await p.keyboard.press('Enter'); await type(p); await p.waitForSelector('text=Gut geübt'); await p.keyboard.press('Enter'); await type(p,30);
    await p.waitForSelector('text=Noch nicht geschafft');
    assert.match(await p.textContent('.result-feedback'), /Übe noch/);
    await shot(p,'08-durchgefallen');
    await p.click('.nav-btns >> text=Lektionen');
    assert.ok(await p.isDisabled('[data-action=lesson][data-id="3"]'));
    await p.click('text=Diese Tasten trainieren');
    await type(p);
    await p.waitForSelector('text=Training fertig');
  });
  await step('Teile kaufen', async () => {
    await p.click('.nav-btns >> text=Shop');
    await shot(p,'11-shop');
    for(const id of ['engine_small','tank_small','payload_capsule']) await p.click(`[data-action=buy][data-id=${id}]`);
    await p.click('.nav-btns >> text=Werkstatt');
    await shot(p,'12-werkstatt');
    await p.click('.nav-btns >> text=Missionen');
    await shot(p,'13-missionen');
  });
}
const realFlight = () => step('Flug in Echtzeit: nur der leuchtenden Taste folgen', async () => {
    const p = await withSave({version:2, credits:90, tickets:2, lessonProgress:{1:{stars:3,completed:true}},
      parts:{owned:['engine_small','tank_small','payload_capsule'], mounted:{}}});
    await p.click('.nav-btns >> text=Missionen');
    const before = await state(p);
    await p.click('[data-action=fly][data-id=satellite]');
    await p.waitForTimeout(600); await shot(p,'14-start');
    await p.waitForSelector('#fly-brief');   // der Start läuft von selbst durch await shot(p,'15-flug-anleitung');
    await p.keyboard.press('Enter');
    const arrow = {left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown'};
    for(let i=0; i<300 && !problems.length && !await p.locator('.fly-result').count(); i++){
      const k = await p.evaluate(() => document.querySelector('.fly-btn.hint')?.dataset.k);
      if(k) await p.keyboard.press(arrow[k],{delay:110});
      if(i===12) await shot(p,'16-flug-andocken');
      await p.waitForTimeout(250);
    }
    await shot(p,'17-flug-ergebnis');
    assert.match(await p.textContent('.fly-result'), /Geschafft/);
    const s = await state(p);
    assert.deepEqual([s.credits-before.credits, s.tickets-before.tickets, s.missionsCompleted], [100,-1,['satellite']]);
});
const saves = () => step('Stand übersteht Neuladen, Sichern und Laden', async () => {
    const p = await withSave({version:2, credits:321, tickets:3, lessonProgress:{1:{stars:3,completed:true},2:{stars:1,completed:true}},
      parts:{owned:['engine_small','tank_small'], mounted:{engine:'engine_small'}}, missionsCompleted:['satellite'], bestTimes:{satellite:19}});
    const s = await state(p);
    await p.reload(); await p.click('#nav-player');
    assert.match(await p.textContent('.save-help'), /So speicherst du ihn als Datei/);
    await shot(p,'55-sichern');
    await p.click('.player-menu summary');
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-action=export]')]);
    await p.setInputFiles('#import-file', await dl.path());
    await p.waitForSelector('.player-main >> nth=1');
    await p.click('.player-main >> nth=1');
    const t = await state(p);
    assert.deepEqual([t.credits,t.parts,t.lessonProgress,t.missionsCompleted], [s.credits,s.parts,s.lessonProgress,s.missionsCompleted]);
});
const oldSave = () => step('Spielstand der alten Version laden', async () => {
    const old = {credits:740,lessonProgress:{1:{stars:3,completed:true},2:{stars:3,completed:true}},inventory:{engine_medium:1,tank_medium:1,fuel:240,payload_capsule:1,astronaut:3,tank_large:3,service_module:1,lander_module:1},rocket:{},missionsCompleted:['orbit','moon'],bestTimes:{orbit:96}};
    const p = await withSave(old);
    assert.equal((await state(p)).credits, 2750);
    await shot(p,'18-alter-stand');
});
const flight = (i,id) => step(`Flug ${id} läuft, Abbrechen geht`, async () => {
    const q = await open(undefined,'?test=1');
    {
      await q.evaluate(async id => { const {show} = await import('./js/ui/dom.js'), {missionById} = await import('./js/data/missions.js'); show('play',{mission:missionById(id),again:true}); }, id);
      await q.waitForTimeout(900);
      await shot(q,`2${i}-flug-${id}`);
      assert.ok(await q.evaluate(async () => { const g = (await import('./js/screens/play.js')).currentFlight(); if(!g?.toScreen) return true; const p = g.toScreen(g.sim.x,g.sim.y); return p.y>0 && p.y<g.H; }), 'Rakete ist im Bild');
      if(['moon','europa','comet','titan'].includes(id)){ await q.keyboard.down('ArrowDown'); await q.waitForTimeout(1500); await q.keyboard.up('ArrowDown'); await q.waitForTimeout(6500); await shot(q,`2${i}-flug-${id}-tief`); }
      await q.keyboard.press('Escape');
      assert.ok(await q.isVisible('#screen-mission'));
    }
});
// Tippspiele der Missionen: mit Ticket starten, Anleitung, fertig tippen, Ergebnis im Spielstand
const typed = id => step(`Tippspiel ${id}: spielen und gewinnen`, async () => {
    const before = MISSIONS.slice(0,MISSIONS.findIndex(m => m.id===id)).map(m => m.id), changed = ['telescope','asteroid','mars'].includes(id);
    const q = await withSave({version:2, credits:0, tickets:1, missionsCompleted:before, bestTimes:changed?{[id]:5}:{},
      lessonProgress:Object.fromEntries(Array.from({length:Math.max(20,missionById(id).lesson)},(_,i) => [i+1,{stars:2,completed:true,wpm:20}])),
      parts:{owned:['engine_large','tank_large','payload_capsule','lander_module','heat_lander'], mounted:{}}});
    assert.deepEqual((await state(q)).bestTimes, {}, 'alter Rekord zählt nicht mehr');
    await q.click('.nav-btns >> text=Missionen'); await q.click(`[data-action=fly][data-id=${id}]`);
    const course = missionById(id).training, steer = id==='dart'; let near = false;
    if(!course){ await q.waitForTimeout(300); await q.keyboard.press('Enter'); }
    await q.waitForSelector('#fly-brief'); await shot(q,`25-flug-${id}-anleitung`);
    await q.keyboard.press('Enter');
    assert.equal(await q.locator('#fly-brief').count(), 0);
    const key = k => q.evaluate(key => document.body.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true})), k);
    if(!course && !steer){
      await key('x'); await key('f'); assert.match(await q.textContent('#finger-start h2'), /noch J/); await shot(q,`25-flug-${id}-finger`); await key('j');
      await q.waitForSelector('#finger-start',{state:'detached'});
      assert.ok(await q.evaluate(async () => { const s = (await import('./js/screens/play.js')).currentFlight().sim; return !s.started && s.elapsed===0; }), 'F und J zählen nicht als Tippen');
    }
    if(id==='meteors'){ const word = await q.evaluate(async () => (await import('./js/screens/play.js')).currentFlight().sim.rocks[0].word); assert.match(await q.textContent('#fly-coach'), new RegExp(`darauf steht: «${word}»`)); await shot(q,'25-flug-meteors-los'); }
    // DART wird mit echten Pfeiltasten gesteuert, immer der leuchtenden nach
    if(steer) for(let i=0; i<2000 && !await q.locator('.fly-result').count(); i++){
      const k = await q.evaluate(() => document.querySelector('.fly-btn.hint')?.dataset.k);
      if(k) await q.keyboard.press({left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown'}[k],{delay:90}); else await q.waitForTimeout(40);
      if(i===12) await shot(q,`25-flug-${id}`);
      if(!near && await q.evaluate(async () => (await import('./js/screens/play.js')).currentFlight().sim.d<.05)){ near = true; await shot(q,`25-flug-${id}-nah`); }
    }
    for(let i=0; i<900 && !await q.locator('.fly-result').count(); i++){
      const next = await q.evaluate(async () => { const s = (await import('./js/screens/play.js')).currentFlight()?.sim; if(!s) return null; if(!s.rocks) return s.next; const r = s.target || [...s.rocks].sort((a,b) => a.d-b.d)[0]; return r?.word[s.target?r.typed:0]; });
      if(i===12) await key('#');
      if(course && next===' ' && await q.locator('.g-text .btn').count()){ const n = (await q.textContent('.g-text small')).match(/\d+/)[0]; assert.ok(await q.evaluate(async () => { const i = document.querySelector('.g-pic img'); return !i || (await i.decode(), i.naturalWidth>300); }), 'Bild lädt'); if(n<4){ await q.waitForTimeout(1700); await shot(q,`28-${id}-${n}`); } }
      const wasOpen = course && await q.locator('.g-text .btn').count();
      if(next) await key(next);
      if(wasOpen && id!=='quiz' && !await q.evaluate(async () => (await import('./js/screens/play.js')).currentFlight().sim.over)) assert.equal(await q.textContent('#typed-line'), await q.evaluate(async () => { const s = (await import('./js/screens/play.js')).currentFlight().sim; return s.text.slice(...s.line); }), 'nach dem Weitergehen steht der neue Name da');
      if(!next) await q.waitForTimeout(40);
      if(i===(course?4:26)) await shot(q,`25-flug-${id}`);
      if(id==='home' && [85,100,140,168].includes(i)){ await q.waitForTimeout(900); await shot(q,`26-heimflug-${i}`); }
    }
    await q.waitForSelector('.fly-result'); await shot(q,`25-flug-${id}-ergebnis`);
    assert.match(await q.textContent('.fly-result'), id==='home' ? /Tochter von Major Tom winkt/ : id==='dart' ? /neuen Bahn/ : id==='meteors' ? /Sternschnuppe[^]*Meteorit/ : id==='deepfield' ? /Was man lernte/ : course ? /Jetzt kennst|echt|jedes Teil/ : /Stark geflogen, Major/);
    assert.match(await q.textContent('.fly-result'), /Geschafft[^]*Bonus/);
    assert.equal(await q.textContent('.fly-result [data-to=mission]'), 'Zurück');
    const s = await state(q);
    assert.ok(s.missionsCompleted.includes(id) && (course ? s.tickets===1 : (steer?s.bestHits:s.bestTimes)[id]>0 && s.tickets===0) && s.credits>0);
    if(id==='home'){ await q.click('.fly-result [data-to=mission]'); await q.click('.nav-btns >> text=Lektionen'); await q.waitForSelector('.trip-back'); assert.match(await q.textContent('.goal'), /Alle Missionen geschafft/); await shot(q,'27-nach-heimflug'); }
});
const columns = () => step('Missionen: Ausbildung steht neben den Flügen und wird länger', async () => {
    const page = async (lessons, upTo) => { const q = await withSave({version:6, credits:0, tickets:0, lessonProgress:Object.fromEntries(Array.from({length:lessons},(_,i) => [i+1,{stars:2,completed:true}])), missionsCompleted:MISSIONS.slice(0,MISSIONS.findIndex(m => m.id===upTo)).map(m => m.id)}); await q.click('.nav-btns >> text=Missionen');
      const [a,b] = await q.evaluate(() => ['.flights','.courses'].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left,Math.round(r.top)]; })); assert.ok(a[1]===b[1] && b[0]>a[0]+300, 'nebeneinander');
      return {text:await q.textContent('.courses'), names:await q.locator('.courses .mission-name').allTextContents()}; };
    const first = await page(1,'satellite'); assert.deepEqual(first.names, ['Planeten']); assert.match(first.text, /Noch ist nichts offen[^]*Öffnet sich nach Lektion 16[^]*noch 9 weitere/);
    assert.deepEqual((await page(17,'stars')).names, ['Planeten','Sternbilder'], 'die nächste ist da, auch wenn sie das Ziel ist');
    const ready = await page(19,'stars'); assert.deepEqual(ready.names, ['Planeten','Rover und Helikopter']); assert.match(ready.text, /«Sternbilder». Du startest sie oben/);
});
const backButton = () => step('Zurück-Knopf des Browsers', async () => {
    const q = await withSave({version:2, credits:10, tickets:1, lessonProgress:{1:{stars:3,completed:true}}});
    const at = name => q.waitForSelector(`#screen-${name}.active`);
    const nav = async (text,name) => { await q.click(`.nav-btns >> text=${text}`); await at(name); };
    const back = async name => { await q.evaluate(() => history.back()); await at(name); };
    await at('map'); await nav('Shop','shop'); await nav('Shop','shop'); await nav('Missionen','mission');
    await back('shop'); await back('map');
    await q.evaluate(() => history.forward()); await at('shop'); await back('map');
    await q.click('[data-action=lesson][data-id="1"]'); await at('lesson'); await q.keyboard.press('Enter'); await q.waitForSelector('.finger-check');
    await back('map');
    await q.click('[data-action=lesson][data-id="1"]'); await at('lesson'); await nav('Lektionen','map');
    await back('home');
    await q.click('.player-main'); await at('map'); await nav('Shop','shop'); await back('map'); await back('home');
    // Neu laden: gleicher Bereich, und der Zurück-Knopf geht weiter. Aus der Lektion geht es zu den Lektionen
    await q.reload(); await at('home'); await q.click('.player-main'); await at('map');
    for(const [text,name] of [['Shop','shop'],['Werkstatt','workshop'],['Missionen','mission'],['Hilfe','help']]){ await nav(text,name); await q.reload(); await at(name); }
    await back('mission'); await q.reload(); await at('mission'); await back('workshop');
    await nav('Lektionen','map'); await q.click('[data-action=lesson][data-id="1"]'); await at('lesson'); await q.reload(); await at('map');
    await nav('Missionen','mission'); await q.evaluate(() => history.replaceState({...history.state,player:'jemand anders'},'')); await q.reload(); await at('home');
});
const typer = () => step('Space Typer läuft', async () => {
    const q = await open(undefined,'?test=1');
    await q.evaluate(async () => (await import('./js/ui/dom.js')).show('play',{lessonId:10}));
    const ships = () => q.evaluate(async () => (await import('./js/games/space-typer.js')).SpaceTyper.ships.length);
    await q.waitForTimeout(2600); assert.equal(await ships(), 0, 'vor F und J kommt kein Schiff'); await shot(q,'30-space-typer-start');
    await q.keyboard.press('x'); await q.keyboard.press('f'); assert.match(await q.textContent('#finger-start h2'), /noch J/);
    await q.keyboard.press('j'); await q.waitForSelector('#finger-start',{state:'detached'});
    await q.waitForTimeout(3000); assert.ok(await ships()>0); await shot(q,'30-space-typer');
  });
const menu = () => step('Menü markiert den sichtbaren Bereich, Space Typer kommt nach jedem guten Test', async () => {
    const q = await open({width:1366,height:768},'?test=1');
    const marked = () => q.evaluate(() => [...document.querySelectorAll('.nav-link[aria-current]')].map(b => b.dataset.to).join());
    const visible = () => q.evaluate(() => [...document.querySelectorAll('.screen')].filter(s => s.offsetHeight).map(s => s.id.slice(7)).join());
    for(const [text,name] of [['Missionen','mission'],['Shop','shop'],['Werkstatt','workshop'],['Missionen','mission'],['Hilfe','help'],['Lektionen','map']]){
      await q.click(`.nav-btns >> text=${text}`);
      assert.deepEqual([await visible(), await marked()], [name,name]);
    }
    await q.evaluate(async () => { const {show} = await import('./js/ui/dom.js'), {missionById} = await import('./js/data/missions.js'); show('play',{mission:missionById('orbit'),again:true}); });
    await q.click('#fly-exit');
    assert.deepEqual([await visible(), await marked()], ['mission','mission'], 'nach dem Flug');
    const result = gamePlayed => q.evaluate(async gamePlayed => {
      const {show} = await import('./js/ui/dom.js'), {TypingRound} = await import('./js/core/typing.js'), {LESSONS} = await import('./js/data/lessons.js'), {game} = await import('./js/core/game.js');
      game.state.lessonProgress[1].gamePlayed = gamePlayed;
      const round = new TypingRound('ab'); round.press?.('a'); round.press?.('b');
      show('result',{lesson:LESSONS[0], mode:'test', round, credits:20, stars:3, passed:true, ticket:true});
    }, gamePlayed);
    await result(true);
    assert.equal(await marked(), 'map');
    await q.click('[data-action=space-typer]'); await q.waitForSelector('#typer-hud'); await q.keyboard.press('Escape');
    await q.waitForSelector('#screen-result.active');
    assert.equal(await q.locator('[data-action=space-typer]').count(), 0, 'eine Runde pro Test');
    await result(true);
    assert.equal(await q.locator('[data-action=space-typer]').count(), 2, 'nach dem nächsten Test wieder');
});
const sharpS = () => step('ß-Variante', async () => {
    const q = await open(undefined,'?test=1');
    await q.evaluate(async () => { (await import('./js/core/game.js')).game.player.spelling = 'de'; (await import('./js/ui/dom.js')).show('lesson',{id:19}); });
    assert.match(await q.textContent('#screen-lesson'), /ß/);
    await q.evaluate(async () => (await import('./js/ui/dom.js')).show('lesson',{id:19,mode:'practice'}));
    await type(q);
    await q.waitForSelector('text=100 % genau');
    await shot(q,'40-scharfes-s');
});

const persist = () => step('Dauerhafter Speicher: nach einem Nein nochmals wählbar', async () => {
    const q = await open();
    // Browser-Antwort nachstellen: zuerst Nein, dann Ja
    await q.addInitScript(() => {
      let yes = false; window.allow = () => { yes = true; };
      let stored = false;
      navigator.storage.persist = async () => stored = yes;
      navigator.storage.persisted = async () => stored;
    });
    await q.reload();
    assert.match(await q.textContent('.home-foot'), /bleibt auf diesem Computer[^]*kein Konto[^]*Cache und die Websitedaten löscht[^]*neben deinem Namen[^]*Spielstand sichern/);
    await q.click('[data-action=persist]');
    await q.waitForSelector('#persist-help', {state:'visible'});
    await shot(q,'53-speicher-nein');
    await q.evaluate(() => window.allow());
    await q.click('[data-action=persist]');
    await q.waitForSelector('#persist', {state:'hidden'});
});
const rename = () => step('Name, Figur und Schreibweise ändern, Spielstand bleibt', async () => {
    const q = await withSave({version:2, credits:321, tickets:1, lessonProgress:{1:{stars:3,completed:true}}});
    const edit = async () => { await q.click('#nav-player'); await q.click('.player-menu summary'); await q.click('[data-action=edit-player]'); };
    await edit();
    assert.equal(await q.inputValue('input[name=name]'), 'Spieler 1');
    await q.fill('input[name=name]','Falsch'); await q.click('[data-action=cancel-new]');
    assert.equal(await q.textContent('.player-main b'), 'Spieler 1');
    await q.click('.player-menu summary'); await q.click('[data-action=edit-player]');
    await q.fill('input[name=name]','Zoë <i>'); await q.click('.avatars label >> nth=3'); await q.click('.choice >> nth=1');
    await shot(q,'54-name-aendern');
    await q.keyboard.press('Enter');
    await q.waitForSelector('.player-main');
    await q.reload(); await q.click('.player-main');
    assert.match(await q.textContent('#screen-map h1'), /Hallo Major Zoë <i>!/);
    assert.match(await q.textContent('#nav-player'), /Zoë <i>/);
    assert.deepEqual(await q.evaluate(async () => { const {game} = await import('./js/core/game.js'); return [game.players.list.length, game.player.avatar, game.player.spelling, game.state.credits]; }), [1,'🦊','de',321]);
});
const menus = () => step('⋯-Menü schliesst beim Klick daneben, nach der Wahl und mit Esc', async () => {
    const q = await withSave({version:2, credits:10, tickets:1, lessonProgress:{1:{stars:3,completed:true}}});
    await q.evaluate(async () => { const s = await import('./js/core/storage.js'), {game} = await import('./js/core/game.js'), {refresh} = await import('./js/ui/dom.js'); s.addPlayer(game.players,{name:'Zwei',avatar:'👽',spelling:'ch'}); refresh(); });
    await q.click('#nav-player');
    const dots = q.locator('.player-menu summary'), open = () => q.locator('.player-menu[open]').count();
    await dots.nth(0).click(); assert.equal(await open(), 1);
    await q.mouse.click(300,20); assert.equal(await open(), 0, 'Klick daneben');
    await dots.nth(0).click(); await dots.nth(0).click(); assert.equal(await open(), 0, 'nochmals auf die Punkte');
    await dots.nth(1).click(); await dots.nth(0).focus(); assert.equal(await open(), 0, 'Fokus woanders');
    await dots.nth(0).click(); await q.keyboard.press('Escape'); assert.equal(await open(), 0, 'Esc');
    await dots.nth(0).click(); await Promise.all([q.waitForEvent('download'), q.click('.player-menu[open] [data-action=export]')]); assert.equal(await open(), 0, 'nach der Wahl');
    await dots.nth(0).click(); await q.click('.player-menu[open] [data-action=edit-player]'); assert.equal(await q.locator('#new-player').count(), 1);
    await q.keyboard.press('Escape'); assert.equal(await q.locator('#new-player').count(), 0, 'Formular schliesst mit Esc');
});
const tabs = () => step('Zwei Tabs und Testmodus überschreiben nichts', async () => {
    const p = await withSave({version:2, credits:500, tickets:3, lessonProgress:{1:{stars:3,completed:true}}});
    const q = await p.context().newPage();
    await q.goto(url); await q.click('.player-main'); await q.click('.nav-btns >> text=Shop');
    await q.click('[data-action=buy][data-id=tank_small]');
    await p.waitForFunction(() => document.querySelector('#nav-credits').textContent==='450');
    const r = await p.context().newPage();
    const before = await p.evaluate(() => JSON.stringify(localStorage));
    await r.goto(url+'?test=1');
    await r.click('.nav-btns >> text=Werkstatt'); await r.click('[data-action=mount]');
    assert.equal(await r.isVisible('#nav-player'), false);
    assert.equal(await p.evaluate(() => JSON.stringify(localStorage)), before);
});
const guide = () => step('Übung zeigt die nächste Taste und den Finger, der Test nicht', async () => {
    const q = await open(undefined,'?test=1');
    const at = async (id,mode,spelling='ch') => {
      await q.evaluate(async ([id,mode,spelling]) => { (await import('./js/core/game.js')).game.player.spelling = spelling; (await import('./js/ui/dom.js')).show('lesson',{id,mode}); }, [id,mode,spelling]);
      await q.keyboard.press('f'); await q.keyboard.press('j'); await q.waitForSelector('.char-cursor');
    };
    const marks = () => q.evaluate(() => [...document.querySelectorAll('.key')].filter(k => k.classList.contains('mark-new')).map(k => k.textContent).join());
    const fingers = () => q.evaluate(() => [...document.querySelectorAll('.finger.on')].map(f => f.dataset.f).join());
    const key = k => q.evaluate(key => document.body.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true})), k);
    await at(2,'practice'); assert.deepEqual([await marks(), await fingers()], ['d','lm']);
    await key('d'); await q.waitForTimeout(200); assert.equal(await marks(), 'd', 'Doppelbuchstabe bleibt markiert');
    for(const k of 'dd') await key(k); await q.waitForTimeout(200); assert.deepEqual([await marks(), await fingers()], ['Leertaste','thumb,thumb']);
    await at(26,'practice'); for(const k of 'der ') await key(k); await q.waitForTimeout(200);
    assert.deepEqual([await marks(), await fingers()], ['Shift,m','lp,ri'], 'Grossbuchstabe mit Shift der anderen Hand');
    await shot(q,'53-naechste-taste');
    for(const [spelling,want] of [['ch','!,Shift'],['de','1,Shift']]){
      await at(31,'practice',spelling); for(const k of 'Hallo Erde') await key(k); await q.waitForTimeout(200);
      assert.equal(await marks(), want); if(spelling==='ch') await shot(q,'54-satzzeichen');
    }
    const top = () => q.locator('#display').evaluate(e => [e, e.querySelector('.char')].map(x => Math.round(x.getBoundingClientRect().top)));
    for(const id of [2,26,31,29]){   // 29: Nummernblock
      const line = async mode => { await q.evaluate(async ([id,mode]) => (await import('./js/ui/dom.js')).show('lesson',{id,mode}), [id,mode]); for(const k of id===29?'5':'fj') await q.keyboard.press(k); await q.waitForSelector('.char-cursor'); return top(); };
      const a = await line('practice'), b = await line('test');
      assert.equal(a[1], b[1], `Lektion ${id}: Text im Test gleich hoch wie in der Übung`);
    }
    await at(2,'test'); assert.equal(await q.locator('.keyboard:visible, .hand:visible').count(), 0, 'im Test keine Tastatur und keine Hände'); await shot(q,'58-test');
    assert.equal(await marks(), ''); await key('d'); await q.waitForTimeout(50); assert.equal(await marks(), '');
});
const secondLine = () => step('Übung hat eine zweite Zeile, ab und zu mit allen Buchstaben', async () => {
    const q = await open({width:911,height:512},'?test=1');
    for(const [id,want] of [[10,/Zeile 2 von 2: Wiederholung/],[8,/^Zeile 2 von 2$/]]){
      await q.evaluate(async id => (await import('./js/ui/dom.js')).show('lesson',{id,mode:'practice'}), id);
      await q.keyboard.press('f'); await q.keyboard.press('j'); await q.waitForSelector('.char-cursor');
      const first = await text(q); assert.equal(await q.textContent('#line-note'), 'Zeile 1 von 2');
      for(const c of first) await q.keyboard.press(c===' ' ? 'Space' : c);
      assert.match(await q.textContent('#line-note'), want); assert.notEqual(await text(q), first);
      assert.equal(await q.locator('.typing-lines').evaluate(e => new Set([...e.children].map(c => c.offsetTop)).size), 1, 'zweite Zeile bleibt auf einer Zeile');
    }
});
const tooEasy = () => step('Perfekte alte Lektion gibt kein Ticket und sagt warum', async () => {
    const q = await withSave({version:4, credits:100, tickets:0, lessonProgress:Object.fromEntries([1,2,3,4,5].map(i => [i,{stars:3,completed:true,accuracy:100}]))});
    await q.evaluate(async () => (await import('./js/ui/dom.js')).show('lesson',{id:1,mode:'test'})); await type(q);
    await q.waitForSelector('#cheer'); await q.keyboard.press('Enter');
    assert.match(await q.textContent('.rewards'), /schon perfekt/); await shot(q,'64-zu-leicht');
    const s = await state(q); assert.deepEqual([s.tickets, s.credits], [0,100]);
});
const oneLine = () => step('Kurze Lektionen stehen auf einer Zeile', async () => {
    const q = await open(undefined,'?test=1');
    for(const id of [1,2,3,4,5,6,7,8,9,10,11,12]) for(const mode of ['practice','test']){
      await q.evaluate(async a => (await import('./js/ui/dom.js')).show('lesson',a), {id,mode});
      await q.keyboard.press('f'); await q.keyboard.press('j'); await q.waitForSelector('.char-cursor');
      assert.equal(await q.locator('.typing-lines').evaluate(e => new Set([...e.children].map(c => c.offsetTop)).size), 1, `Lektion ${id} (${mode}) passt auf eine Zeile`);
      if(id===6 && mode==='test') await shot(q,'59-lektion-6');
    }
});
const trainer = () => step('Tasten-Training, neue Tasten in der Übersicht, kein Geld fürs Wiederholen', async () => {
    const q = await withSave({version:3, credits:100, tickets:0, lessonProgress:{1:{stars:3,completed:true},2:{stars:3,completed:true}}, keyStats:{k:[4,2],d:[20,0]}});
    assert.match(await q.textContent('.trainer'), /K/);
    assert.deepEqual(await q.locator('.lesson-planet[data-id="1"] .planet-keys kbd').allTextContents(), ['F','J','Leertaste']);
    await shot(q,'55-karte-training');
    await q.click('[data-action=training]'); await type(q); await q.waitForSelector('#screen-result.active');
    await shot(q,'56-training-ergebnis');
    assert.match(await q.textContent('.result-feedback'), /sitzt jetzt|Noch nicht ganz sicher/);
    await q.evaluate(async () => (await import('./js/ui/dom.js')).show('lesson',{id:2,mode:'test'}));
    const before = (await state(q)).credits;
    await type(q,3); await q.waitForSelector('#screen-result.active');
    assert.match(await q.textContent('#cheer'), /Sehr gut!|Gut gemacht!/); await q.waitForTimeout(1400); await shot(q,'59-lob');
    await q.keyboard.press('Enter'); assert.equal(await q.locator('#cheer').count(), 0, 'Enter schliesst das Lob'); assert.ok(await q.isVisible('#screen-result'));
    assert.match(await q.textContent('.rewards'), /schon alle Sterne/);
    const s = await state(q); assert.deepEqual([s.credits, s.tickets], [before,1]);
    await shot(q,'57-wiederholt');
    await q.evaluate(async () => { const {game} = await import('./js/core/game.js'); Object.assign(game.state.lessonProgress[8] = {}, {stars:1,accuracy:80,apm:50,completed:true}); (await import('./js/ui/dom.js')).show('lesson',{id:8,mode:'test'}); });
    await type(q); await q.waitForSelector('#cheer'); assert.match(await q.textContent('#cheer'), /verbessert[^]*2 Sterne mehr[^]*20 % genauer[^]*schneller/);
    await q.waitForTimeout(1400); await shot(q,'59-lob-besser'); await q.keyboard.press('Enter');
    await q.evaluate(async () => (await import('./js/ui/dom.js')).show('lesson',{id:2,mode:'test'})); await type(q,3); await q.waitForSelector('#cheer'); await q.keyboard.press('Enter');
    await q.click('[data-action=train-round]');
    assert.match(await q.textContent('#screen-lesson h1'), /Tasten-Training/);
});
const speed = () => step('Tempo-Test: eine Minute tippen, Rekord, Kurve', async () => {
    const runs = [72,80,78,91,88,97].map((a,i) => [Date.now()-(40-i*6)*864e5,a,94,[0,13,14,16,19,23][i]]);
    const q = await withSave({version:5, credits:100, tickets:0, lessonProgress:Object.fromEntries(Array.from({length:23},(_,i) => [i+1,{stars:2,completed:true,wpm:18}])), speed:{best:97,runs}});
    await q.click('[data-action=go][data-to=speed]'); await q.waitForSelector('.speed-chart'); assert.deepEqual(await q.locator('.c-letters').allTextContents(), ['21','25','29']); assert.equal(await q.locator('.c-caps').count(), 1); await shot(q,'60-tempo');
    await q.clock.install(); await q.keyboard.press('Enter');
    await q.keyboard.press('f'); await q.keyboard.press('j'); await q.waitForSelector('#speed-text .char-cursor'); await shot(q,'61-tempo-tippen');
    const key = k => q.evaluate(key => document.body.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true})), k);
    for(let i=0; i<130; i++) await key(i===5 ? '#' : await q.evaluate(() => document.querySelector('#speed-text .char-cursor').textContent));
    await q.clock.runFor(61000); await q.clock.runFor(2000);
    await q.waitForSelector('.speed-result');
    assert.match(await q.textContent('.speed-result'), /129[^]*Neuer Rekord[^]*32 mehr[^]*100 Credits/);
    await shot(q,'62-tempo-ergebnis');
    const s = await state(q); assert.deepEqual([s.speed.best, s.speed.runs.length, s.credits], [129,7,200]);
    await q.click('.nav-btns >> text=Lektionen'); assert.match(await q.textContent('.speed-note'), /129/);
    await q.setViewportSize({width:911,height:512}); await q.click('.speed-note button'); await shot(q,'63-tempo-911');
});
const hints = () => step('Hilfe nach Fehlern: richtige Taste, Feststelltaste, schwache Übung', async () => {
    const q = await open({width:1366,height:720},'?test=1');
    const go = arg => q.evaluate(async a => (await import('./js/ui/dom.js')).show('lesson',a), arg);
    await go({id:1,mode:'practice'});
    await q.keyboard.press('f'); await q.keyboard.press('j'); await q.waitForSelector('.char-cursor');
    await q.keyboard.press('x');
    assert.deepEqual([await q.textContent('.mark-bad'), await q.textContent('.mark-new')], ['x','f']);
    await q.evaluate(() => document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'F',modifierCapsLock:true,bubbles:true})));
    assert.ok(await q.isVisible('#caps'));
    await q.keyboard.press('Escape'); await type(q,40);
    await q.waitForSelector('text=Das war noch schwierig');
    await q.keyboard.press('Enter');
    assert.match(await q.textContent('.phase-label'), /Übung/);
    await go({id:37,mode:'practice'});
    await q.keyboard.press('f'); await q.keyboard.press('j'); await q.waitForSelector('.char-cursor');
    assert.ok(await q.locator('.lesson-tools').evaluate(e => e.getBoundingClientRect().bottom<=innerHeight), 'Lektion 37 passt auf 720 px');
    await shot(q,'50-lektion-37');
    await go({id:29,mode:'practice'}); await shot(q,'51-nummernblock');
    await q.setViewportSize({width:911,height:512}); await q.click('.nav-btns >> text=Missionen'); await shot(q,'52-zoom-150');
});

// Nur mit --shots: die Bildschirme in allen Fenstergrössen
const sizes = () => step('Bilder in acht Fenstergrössen', async () => {
  if(!SHOTS) return;
  const show = (q, ...a) => q.evaluate(async a => (await import('./js/ui/dom.js')).show(...a), a);
  await Promise.all([[1366,768],[1440,900],[1920,1080],[2560,1440],[3440,1440],[911,512],[1280,1024],[1024,768]].map(async ([width,height]) => {
    const home = await open({width,height}); await shot(home,`w${width}-start`); await home.close();
    const q = await open({width,height},'?test=1');
    await shot(q,`w${width}-karte`);
    for(const s of ['help','shop','workshop','mission']){ await show(q,s); await shot(q,`w${width}-${s}`); }
    await show(q,'lesson',{id:10}); await shot(q,`w${width}-erklaerung`);
    await show(q,'lesson',{id:10,mode:'practice'}); await q.keyboard.press('f'); await q.keyboard.press('j'); await q.waitForSelector('.char-cursor'); await q.keyboard.press('f'); await q.keyboard.press('x');
    await shot(q,`w${width}-uebung`);
    const clash = await q.evaluate(() => { const k = document.querySelector('.keyboard').getBoundingClientRect(); return k.left<0 || k.right>innerWidth || [...document.querySelectorAll('.hand')].filter(h => h.getBoundingClientRect().width).some(h => { const r = h.getBoundingClientRect(); return r.right>k.left+1 && r.left<k.right-1; }); });
    if(clash) problems.push(`w${width}: Tastatur und Hände überlappen`);
    await q.close();
  }));
});

const tour = (width, height) => step(`Einführung zeigt das Spiel als Demo (${width}x${height})`, async () => {
  const q = await open({width,height});
  let n = 0;
  const title = t => q.waitForFunction(t => document.querySelector('.tour-card h2')?.textContent.includes(t), t);
  const at = async t => {
    await title(t); await q.waitForTimeout(350);
    const bad = await q.evaluate(() => {
      const c = document.querySelector('.tour-card').getBoundingClientRect(), lit = JSON.parse(document.querySelector('#tour').dataset.lit);
      const hit = r => Math.min(c.right,r.x+r.w)-Math.max(c.left,r.x)>1 && Math.min(c.bottom,r.y+r.h)-Math.max(c.top,r.y)>1;
      const ring = document.querySelector('.tour-ring');
      return ring && ring.getBoundingClientRect().width<20 ? 'kein Rahmen' : c.left<0 || c.top<0 || c.right>innerWidth || c.bottom>innerHeight ? 'Karte ragt hinaus' : lit[0] && hit(lit[0]) ? 'Karte verdeckt das Ziel' : '';
    });
    if(bad) problems.push(`Einführung ${width}, «${t}»: ${bad}`);
    await pic();
  };
  const pic = async () => { if(SHOTS) await q.screenshot({path:`tests/shots/t${width}-${String(++n).padStart(2,'0')}.png`}); };
  const enter = () => q.keyboard.press('Enter'), fj = async () => { await q.keyboard.press('f'); await q.keyboard.press('j'); };
  const said = async t => { await q.waitForFunction(t => document.querySelector('.tour-do')?.textContent.includes(t), t); };
  await q.fill('input[name=name]','Lia'); await q.click('text=Los geht'); await q.click('.help-head [data-action=tour]');
  await at('Klicke auf die erste Lektion');
  await q.mouse.click(...await q.locator('.nav-btns >> text=Shop').evaluate(e => { const r = e.getBoundingClientRect(); return [r.x+5,r.y+5]; }));
  assert.ok(await q.isVisible('#screen-map'), 'daneben klicken löst nichts aus'); await said('orangen Rahmen');
  await q.keyboard.press('x'); await said('brauchst du die Maus'); await pic();
  await enter();   // Enter geht auch, wo geklickt werden soll
  await at('klicke auf «Üben»'); assert.match(await q.textContent('.lesson-title'), /Demo/); await q.click('.intro [data-mode=practice]');
  await q.waitForSelector('.finger-check'); await q.waitForTimeout(350); assert.ok(!await q.isVisible('.tour-card')); await pic();
  await q.click('#below'); await said('echte Tastatur'); await pic(); await fj();
  await at('Drücke F auf'); await q.keyboard.press('x'); await at('Lösche mit ⌫'); await q.keyboard.press('Backspace');
  for(const c of 'fff') await q.keyboard.press(c);
  await at('Drücke die Leertaste'); await q.keyboard.press('Escape'); await q.waitForSelector('.finger-check');
  await type(q); await at('Klicke auf «Test starten»'); await enter();
  await q.waitForSelector('.deck-off',{state:'attached'}); await q.waitForTimeout(350); await pic(); await type(q,40);
  await at('Klicke auf «Nochmal»'); await q.click('[data-action=again]'); await q.waitForSelector('.finger-check'); await fj();
  await at('Tippe jetzt die ganze Zeile'); assert.equal(await q.locator('.tour-shade').count(), 0, 'beim Tippen im Test ist nichts abgedunkelt');
  await q.click('.nav-btns >> text=Shop'); await said('Menü ist in der Demo gesperrt'); assert.ok(await q.isVisible('#screen-lesson'));
  await q.keyboard.press('Escape'); await type(q);
  await q.waitForSelector('#cheer'); await enter();
  await at('Das hast du verdient'); await enter(); await at('Klicke auf «Jetzt spielen»'); await q.click('.btn-bonus');
  await q.waitForSelector('#finger-start'); await q.waitForTimeout(350); await pic(); await fj();
  await at('Drücke');
  const typer = fn => q.evaluate(`import('./js/games/space-typer.js').then(({SpaceTyper:g}) => (${fn})(g))`);
  await typer(g => { for(let i=0;i<2000;i++) g.update(50); }); assert.deepEqual(await typer(g => [g.lives,g.ships.length]), [3,1], 'das erste Schiff wartet');
  await typer(g => { const bot = setInterval(() => {
    if(g.gameOver || !g.active) return clearInterval(bot);
    const ship = g.currentTarget || g.ships[0];
    if(ship) dispatchEvent(new KeyboardEvent('keydown',{key:ship.word[g.currentTarget?g.typedWord.length:0]}));
  }, 60); });
  await at('Klicke auf «Weiter»'); await enter();
  await at('Klicke oben auf «Shop»'); await q.click('.nav-btns [data-to=shop]');
  await at('Klicke auf «Kaufen»'); await q.click('.shop-item.wanted .shop-icon'); await said('orangen Rahmen'); await q.click('.shop-item.wanted [data-action=buy]');
  await at('Klicke oben auf «Missionen»'); await q.click('.nav-btns [data-to=mission]');
  await at('Hier starten später'); assert.match(await q.textContent('.mission-main'), /Starten \(1 Ticket\)/); await enter();
  await at('Jetzt bist du dran');
  // Nichts aus der Demo bleibt, weder auf dem Bildschirm noch im Speicher
  const clean = async () => { const s = await state(q); assert.deepEqual([s.credits,s.tickets,s.parts.owned,Object.keys(s.lessonProgress),Object.keys(s.keyStats)], [150,0,[],[],[]]); };
  await clean(); assert.equal(await q.textContent('#nav-credits'), '150');
  await enter(); assert.equal(await q.locator('#tour').count(), 0); assert.ok(await q.isVisible('#screen-map'));
  await q.click('.lesson-planet[data-id="1"]'); assert.match(await q.textContent('.lesson-title'), /Lektion 1 /);
  // Abbrechen, auch mitten im Tippen: wieder der echte Stand
  const again = async () => { await q.click('.nav-btns >> text=Hilfe'); await q.click('text=Einführung nochmals zeigen'); await title('erste Lektion'); };
  const stop = async () => { await q.click('[data-action=tour-stop]'); assert.equal(await q.locator('#tour').count(), 0); assert.ok(await q.isVisible('#screen-map')); assert.equal(await q.textContent('#nav-credits'), '150'); await clean(); };
  await again(); await stop();
  await again(); await enter(); await title('«Üben»'); await enter(); await q.waitForSelector('.finger-check'); await fj(); await title('Drücke F'); await q.keyboard.press('f'); await stop();
});

const results = await Promise.allSettled([journey(), realFlight(), saves(), oldSave(), tabs(), rename(), persist(), hints(), typer(), menu(), menus(), columns(), backButton(), guide(), trainer(), speed(), sharpS(),
  ...['meteors','telescope','sunstorm','asteroid','mars','signal','dart','deepfield','home','stars','rockets','hubble','pioneers','planets','suit','animals','quiz','probes','rovers'].map(typed),
  ...['orbit','comet','moon','asteroid','mars','europa','saturn','titan'].map((id,i) => flight(i,id))]);
// Erst danach, sonst bremsen sich die Seiten gegenseitig und der Flug in Echtzeit läuft ins Zeitlimit
results.push(...await Promise.allSettled([sizes(), tour(1366,768), tour(911,512), oneLine(), tooEasy(), secondLine()]));
const failed = results.filter(r => r.status==='rejected').map(r => r.reason.message).concat(problems);
if(failed.length){ console.error('✖ '+failed.join('\n✖ ')); process.exitCode = 1; } else console.log('Alles in Ordnung.');
await browser.close();
await rm(tmp,{recursive:true});
server.close();

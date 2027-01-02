// Nimmt die Bilder für die Slideshow im README auf. Danach setzt slideshow.py sie zusammen:
//   node docs/slideshow.mjs <Ordner> && python docs/slideshow.py <Ordner>      (braucht Chrome und Pillow)
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { serve } from '../tests/serve.js';

const out = path.resolve(process.argv[2]), W = 1366, H = 768, BAR = 72;
await mkdir(out,{recursive:true});
const {server, url} = await serve(0), browser = await chromium.launch({channel:'chrome'});
const sleep = ms => new Promise(r => setTimeout(r,ms));

// Mia ist mitten in der Reise (lessons = geschaffte Lektionen, upTo = nächste Mission)
async function open(lessons, upTo, extra={}){
  const p = await (await browser.newContext({viewport:{width:W,height:H}})).newPage();
  p.on('pageerror', e => { throw e; });
  await p.goto(url); await p.fill('input[name=name]','Mia'); await p.click('text=Los geht');
  await p.evaluate(async ([lessons,upTo,extra]) => {
    const {game} = await import('./js/core/game.js'), {MISSIONS} = await import('./js/data/missions.js'), {show} = await import('./js/ui/dom.js');
    for(let i=1;i<=lessons;i++) game.state.lessonProgress[i] = {stars:i%4?3:2, accuracy:95, wpm:16, apm:80, completed:true};
    Object.assign(game.state,{credits:640, tickets:3, remindedAt:Date.now(), missionsCompleted:MISSIONS.slice(0,MISSIONS.findIndex(m => m.id===upTo)).map(m => m.id)},extra);
    window.go = (...a) => show(...a);
    window.fly = async id => { const {missionById} = await import('./js/data/missions.js'); show('play',{mission:missionById(id),again:true}); window.g = (await import('./js/screens/play.js')).currentFlight(); };
    show('map');
  },[lessons,upTo,extra]);
  await p.mouse.move(W/2,4);
  return p;
}
const ALL = {owned:['engine_large','tank_large','payload_capsule','lander_module','heat_lander'], mounted:{engine:'engine_large',tank:'tank_large',top:'heat_lander'}};
const keys = async (p, text, ms=25) => { for(const c of text){ await p.keyboard.press(c===' '?'Space':c); await sleep(ms); } };
const fj = async p => { await keys(p,'fj'); await sleep(900); };
const press = (p, n) => p.evaluate(async n => { for(let i=0;i<n && !g.sim.over;i++){ g.sim.press(g.sim.next); g.updateUI(); if(i%3===0) await new Promise(r => setTimeout(r,15)); } },n);

const SLIDES = {
  karte:['37 Lektionen, von F und J bis zum Diktat', async () => { const p = await open(9,'moon',{parts:{owned:['engine_small','tank_small','payload_capsule'],mounted:{}}}); await sleep(2200); return p; }],
  ueben:['Üben: Tastatur und Hände zeigen dir den Weg', async () => { const p = await open(9,'moon'); await p.evaluate(() => go('lesson',{id:10,mode:'practice'})); await fj(p); await keys(p,(await p.textContent('.typing-lines')).slice(0,20)); await sleep(400); return p; }],
  ergebnis:['Sterne, Credits und Tickets für jeden Test', async () => { const p = await open(9,'moon'); await p.evaluate(() => go('lesson',{id:10,mode:'test'})); await fj(p); await keys(p,await p.textContent('.typing-lines'),200); await p.waitForSelector('#cheer'); await p.keyboard.press('Enter'); await sleep(1800); return p; }],
  typer:['Space Typer: Tippe, bevor die Schiffe landen', async () => { const p = await open(13,'asteroid'); await p.evaluate(() => go('play',{lessonId:13})); await fj(p);
    await p.evaluate(async () => { const {SpaceTyper:t} = await import('./js/games/space-typer.js'); t.level.ships = 5; t.level.interval = 900;
      for(const [word,x,y] of [['rakete',.2,.42],['der',.42,.22],['stern',.63,.5],['gut',.8,.25]]){ t.ships.push({word,x:t.W*x,y:t.H*y,w:Math.max(56,word.length*16+32),h:40+Math.min(word.length*2,12),pace:.3,age:900}); t.usedFirstLetters.add(word[0]); }
      t.ships.splice(0,t.ships.length-4); t.wordsLeft = 0; t.score = 480; t.explosions.push({x:t.W*.36,y:t.H*.58,r:42,t:3,d:60}); });
    await keys(p,'ste',60); await sleep(130); return p; }],
  rakete:['Baue deine eigene Rakete', async () => { const p = await open(20,'titan',{parts:ALL}); await p.evaluate(() => go('workshop')); await sleep(2200); return p; }],
  andocken:['Andocken an der Raumstation', async () => { const p = await open(9,'moon',{parts:ALL}); await p.evaluate(() => fly('orbit')); await sleep(300); await p.evaluate(() => Object.assign(g.sim,{x:-95,y:3,vx:.1,vy:0,stopIndex:2,elapsed:41,fuel:g.sim.fuel*.6})); await p.keyboard.down('ArrowRight'); await sleep(150); await p.keyboard.up('ArrowRight'); await sleep(500); await p.keyboard.press("ArrowRight",{delay:60}); return p; }],
  landen:['Sanft auf dem Mond landen', async () => { const p = await open(9,'moon',{parts:ALL}); await p.evaluate(() => fly('moon')); await p.keyboard.down('ArrowDown'); await sleep(1500); await p.keyboard.up('ArrowDown'); await sleep(1500); await p.evaluate(() => { const s = g.sim; s.y += s.alt-150; s.x = s.pad.x+28; s.vx = -.1; s.vy = .7; }); await sleep(900); await p.keyboard.down('ArrowUp'); await sleep(350); return p; }],
  asteroiden:['Tipp dir den Weg durchs Asteroidenfeld frei', async () => { const p = await open(15,'asteroid',{parts:ALL}); await p.evaluate(() => fly('asteroid')); await fj(p); await p.evaluate(() => { const s = g.sim; s.started = true; while(s.rocks.length<4) s.spawn(); s.rocks.forEach((r,i) => r.d = .5+i*.13); s.add({big:false,a:s.rocks[0].a+.8,d:.62,speed:.01,word:s.word(s.short)}); s.right = 42; s.elapsed = 31; for(const c of s.rocks[0].word.slice(0,3)) s.press(c); });  await sleep(70); return p; }],
  sternbild:['Ausbildung: Tippe den Namen, dann erscheint das Bild', async () => { const p = await open(17,'stars'); await p.evaluate(() => fly('stars')); await sleep(400); await p.evaluate(async () => { const at = g.items.findIndex(i => i.name==='Orion'); while(g.sim.index<at || !g.sim.showing){ g.sim.press(g.sim.next); g.updateUI(); } }); await sleep(3200); return p; }],
  hubble:['Echte Bilder von Hubble, mit Erklärung', async () => { const p = await open(28,'hubble'); await p.evaluate(() => fly('hubble')); await sleep(500);
    await p.evaluate(async () => { const at = g.items.findIndex(i => /Säulen/.test(i.name)); while(g.sim.index<at || !g.sim.showing){ g.sim.press(g.sim.next); g.updateUI(); } }); await sleep(2600); return p; }],
  quiz:['Abschlussprüfung: Weisst du den Namen noch?', async () => { const p = await open(35,'quiz'); await p.evaluate(() => fly('quiz')); await sleep(900);
    await p.evaluate(() => { for(let i=0;i<20 && !g.items[g.sim.index].img;i++) do { g.sim.press(g.sim.next); g.updateUI(); } while(g.sim.showing || g.sim.pos>(g.sim.index?g.sim.ends[g.sim.index-1]+1:0)); }); await press(p,2); await sleep(1800); return p; }],
  dart:['Mission DART: Triff den Asteroiden genau', async () => { const p = await open(30,'dart',{parts:ALL}); await p.evaluate(() => fly('dart')); await p.keyboard.press('ArrowLeft',{delay:150}); await p.evaluate(() => Object.assign(g.sim,{d:.055,x:.1,y:-.06,vx:0,vy:0,elapsed:24})); await sleep(250); return p; }],
  tiefesfeld:['Das Tiefe Feld: Jede Taste sammelt Licht', async () => { const p = await open(34,'deepfield',{parts:ALL}); await p.evaluate(() => fly('deepfield')); await fj(p); const n = await p.evaluate(() => g.sim.text.length); await press(p,Math.round(n*.72)); await sleep(1500); return p; }],
  tempo:['Im Tempo-Test siehst du, wie du schneller wirst', async () => { const day = 864e5, now = Date.now(); const runs = [62,70,68,79,88,85,97,104,112,121].map((v,i) => [now-(10-i)*3*day,v,93+i%5,13+Math.floor(i*1.4)]);
    const p = await open(26,'probes',{speed:{best:121,runs}}); await p.evaluate(() => go('speed')); await sleep(2200); return p; }],
};

const only = process.argv[3]?.split(','), names = Object.keys(SLIDES);
const font = (await readFile(new URL('../css/base.css',import.meta.url),'utf8')).match(/@font-face\{[^}]*Instrument Sans[^}]*\}/)?.[0].replace(/url\(["']?\.\.\//,`url(${url}`).replace(/(\.woff2)["']/,'$1') || '';
// Je drei Bilder gleichzeitig, damit sich die Seiten nicht gegenseitig bremsen
for(let i=0;i<names.length;i+=3) await Promise.all(names.slice(i,i+3).filter(n => !only || only.includes(n)).map(async name => {
  const [caption,make] = SLIDES[name], p = await make(), n = names.indexOf(name);
  const shot = (await p.screenshot()).toString('base64'); await p.context().close();
  const c = await (await browser.newContext({viewport:{width:W,height:H+BAR}})).newPage();
  await c.goto(url); await c.setContent(`<style>${font}*{margin:0;box-sizing:border-box}body{background:#0d1230;font:600 26px "Instrument Sans",sans-serif;color:#f5f6f8}img{display:block;width:${W}px;height:${H}px}
    div{height:${BAR}px;padding:0 32px;display:flex;align-items:center;justify-content:space-between;border-top:3px solid #d93c0f}nav{display:flex;gap:8px}i{width:9px;height:9px;border-radius:9px;background:#4b5580}i.on{background:#ff6a3d;width:24px}</style>
    <img src="data:image/png;base64,${shot}"><div>${caption}<nav>${names.map((_,k) => `<i class="${k===n?'on':''}"></i>`).join('')}</nav></div>`);
  await c.evaluate(() => document.fonts.ready); await sleep(150);
  await c.screenshot({path:path.join(out,`${String(n+1).padStart(2,'0')}-${name}.png`)}); await c.context().close();
}));
await browser.close(); server.close();

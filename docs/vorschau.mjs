// Vorschaubild für WhatsApp und andere, wenn jemand den Link teilt: node docs/vorschau.mjs
// Wichtiges steht in der Mitte, weil manche Apps das Bild quadratisch zuschneiden. Unter 300 KB bleiben, sonst zeigt WhatsApp es nicht immer.
import { chromium } from 'playwright-core';
import { serve } from '../tests/serve.js';

const {server, url} = await serve(0), browser = await chromium.launch({channel:'chrome'});
const p = await (await browser.newContext({viewport:{width:1200,height:630}, reducedMotion:'reduce'})).newPage();
await p.goto(url);
await p.evaluate(async () => {
  const a = await import('./js/ui/art.js');
  const at = (html, style) => `<div style="position:absolute;${style}">${html}</div>`;
  const dots = Array.from({length:90}, (_,i) => `<circle cx="${(i*397)%1200}" cy="${(i*223+i*i*7)%630}" r="${.8+(i%5)*.45}" opacity="${.35+(i%4)*.18}"/>`).join('');
  const key = (c, color) => `<span style="display:grid;place-items:center;width:84px;height:84px;border-radius:14px;background:#f5f6f8;color:#0f1424;border-bottom:8px solid ${color};font:500 42px 'IBM Plex Mono',monospace">${c}</span>`;
  document.body.innerHTML = `<style>#og svg{display:block;width:100%;height:auto;animation:none}#og .mini-rocket,#og .trip-earth,#og .trip-saturn{position:static;margin:0}</style>
    <div id="og" style="position:fixed;inset:0;overflow:hidden;background:#0d1230;color:#f5f6f8;text-align:center">
    <svg viewBox="0 0 1200 630" style="position:absolute;inset:0" fill="#f5f6f8">${dots}</svg>
    ${at(a.tripSaturn(),'width:440px;right:-40px;top:-10px')}${at(a.tripEarth(),'width:640px;left:-230px;top:395px')}
    ${at(a.miniRocket(48),'width:210px;left:150px;top:300px')}
    ${at(a.wordShip('tippe'),'width:170px;left:90px;top:60px')}${at(a.wordShip('stern'),'width:170px;right:110px;top:330px')}${at(a.wordShip('mond'),'width:150px;right:250px;top:500px')}
    ${at('Galactic Typer','left:0;right:0;top:165px;font:700 116px/1 \'Instrument Sans\',sans-serif;letter-spacing:-.03em')}
    ${at('Tippen lernen im Weltraum','left:0;right:0;top:300px;font:500 42px/1.2 \'Instrument Sans\',sans-serif;color:#cdd3e6')}
    ${at(key('F','#6fbf87')+key('J','#5fb9cc'),'left:0;right:0;top:405px;display:flex;justify-content:center;gap:20px')}</div>`;
  await Promise.all(["500 42px 'IBM Plex Mono'","700 116px 'Instrument Sans'"].map(f => document.fonts.load(f)));
});
await p.waitForTimeout(300);
await p.screenshot({path:'assets/vorschau.jpg', type:'jpeg', quality:88});
await browser.close(); server.close();

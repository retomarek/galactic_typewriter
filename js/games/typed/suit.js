// Der Raumanzug als Zeichnung: ein Teil nach dem anderen, in der Reihenfolge der Ausbildung (data/gallery.js, suit).
const PAPER = '#f5f6f8', SHADE = '#c9cede', STEEL = '#8b92a5', DARK = '#3b4260', ORANGE = '#ff4b12', BLUE = '#7accd8', SKIN = '#e0ac82', HAIR = '#4b2f16', INK = '#0f1424', GOLD = '#f5b921';
const p = (d, fill, more='') => `<path d="${d}" fill="${fill}" ${more}/>`;
const s = (d, color, w) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const r = (x, y, w, h, fill, rx=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
// Rechte Hälfte zeichnen, linke spiegeln (Mitte bei x = 300)
const both = half => half+`<g transform="translate(601 0) scale(-1 1)">${half}</g>`;

const BODY = both(p('M300 250 H352 Q380 254 388 290 L436 462 Q440 480 424 486 Q410 490 404 474 L362 350 V520 H300Z',SKIN)+p('M304 500 H362 L356 812 H316Z',SKIN)+p('M314 800 H356 L376 830 H312Z',SKIN))
  +both(p('M300 250 H352 Q378 254 386 286 L400 336 L368 346 L362 330 V500 H300Z','#5a6a9a')+p('M300 480 H362 L362 580 H312 L300 530Z',DARK))
  +r(276,214,48,46,SKIN,12)+p('M240 150 Q240 90 300 90 Q360 90 360 150 Q360 228 300 232 Q240 228 240 150Z',SKIN)+p('M238 150 Q232 78 300 76 Q368 78 362 150 Q352 112 300 114 Q248 112 238 150Z',HAIR)
  +both(`<circle cx="322" cy="158" r="6" fill="${INK}"/>`)+s('M280 192 Q300 208 320 192',INK,5);

// back: liegt hinter dem Körper
const PARTS = [
  both(p('M300 462 H368 V528 Q340 540 322 590 H300Z',PAPER)+p('M346 474 H372 V496 H346Z',BLUE))+s('M268 590 Q300 560 332 590',SHADE,4),
  both(p('M300 240 H354 Q384 246 392 288 L432 446 L398 456 L366 346 L366 560 L358 806 H312 L304 560 H300Z','#dfe6f5')+s('M318 270 V540 M336 270 V800 M354 280 V540 M322 560 V800 M372 290 L412 444 M384 290 L424 440',BLUE,4)),
  both(p('M296 470 H374 Q384 520 378 600 L372 790 H306 L302 590 H296Z',PAPER)+p('M352 480 H374 Q384 520 378 600 L372 790 H354Z',SHADE)+p('M308 628 H377 L376 650 H308Z',ORANGE)+s('M312 690 H368 M312 704 H368',SHADE,4))+r(226,462,148,18,STEEL,6),
  both(p('M302 774 H376 V816 Q404 824 406 852 H302Z',PAPER)+p('M302 842 H408 V862 H302Z',DARK)+r(300,768,78,14,STEEL,5)),
  both(p('M300 244 H360 Q396 250 404 292 L440 440 L392 454 L376 380 V470 H300Z',PAPER)+p('M388 262 Q400 274 404 292 L440 440 L418 446Z',SHADE)+p('M406 340 L424 336 L430 358 L411 363Z',ORANGE))+r(252,318,96,74,STEEL,8)+r(264,330,30,20,INK,3)+`<circle cx="318" cy="340" r="9" fill="${ORANGE}"/><circle cx="318" cy="368" r="9" fill="${PAPER}"/>`+r(264,360,30,16,PAPER,3)+s('M252 244 H348',STEEL,14),
  p('M232 160 Q222 72 300 70 Q378 72 368 160 L360 210 Q350 226 338 224 L346 150 Q344 112 300 112 Q256 112 254 150 L262 224 Q250 226 240 210Z',PAPER)+p('M268 74 Q300 62 332 74 L328 112 H272Z','#6d4a30')+both(`<circle cx="360" cy="164" r="17" fill="#6d4a30"/>`)+s('M244 178 Q252 222 284 212',INK,5),
  both(p('M396 440 L442 428 L456 486 Q462 520 436 524 Q412 524 408 500Z',PAPER)+p('M408 482 Q392 484 392 502 Q396 516 412 508Z',PAPER)+p('M391 438 L441 424 L446 440 L396 454Z',STEEL)+s('M424 494 L428 520 M438 490 L444 518',SHADE,4)),
  `<circle cx="300" cy="156" r="106" fill="${PAPER}"/>`+p('M218 158 Q218 82 300 82 Q382 82 382 158 Q380 226 300 230 Q220 226 218 158Z',INK)+p('M224 158 Q224 90 300 90 Q376 90 376 158 Q374 218 300 222 Q226 218 224 158Z',GOLD,'opacity=".8"')+s('M244 142 Q250 110 284 104',PAPER,8)+r(240,236,120,20,STEEL,8)+both(r(398,126,22,44,STEEL,5)),
  both(p('M300 226 H392 Q410 228 410 250 V500 Q408 516 392 516 H300Z',STEEL)+p('M384 226 H392 Q410 228 410 250 V500 Q408 516 392 516 H384Z',DARK)),
  p('M224 158 Q224 90 300 90 Q376 90 376 158 Q374 218 300 222 Q226 218 224 158Z',BLUE,'opacity=".35"')+s('M346 330 Q374 304 364 262',ORANGE,8)+both(s('M468 190 Q496 240 486 300 M500 166 Q538 240 524 320',BLUE,5)),
];
const BACK = 8;   // der Rucksack

// Teile vor `count` sitzen schon, das nächste erscheint, sobald sein Name getippt ist
export function suitHtml(count){
  const part = n => n>count ? '' : `<g class="${n===count?'su-new':''}">${PARTS[n]}</g>`;
  return `<svg class="g-suit" viewBox="40 30 520 850" role="img" aria-label="Astronaut beim Anziehen">${part(BACK)}${BODY}${PARTS.map((_,n) => n===BACK ? '' : part(n)).join('')}</svg>`;
}

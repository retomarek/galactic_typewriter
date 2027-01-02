// Alle Zeichnungen des Spiels als SVG: Planeten, Figuren, Raketenteile und die Plakate der Missionen.
// Flächig, ohne Verläufe. Die Klassen (float, near, flame) bewegt css/motion.css. Farben stehen hier, damit die Bilder zusammenpassen.
// INK ist die Farbe des Himmels: Was vor dem Himmel steht (Beine, Gestänge, Düsen), ist darum STEEL und nie INK.
const INK = '#0d1230', PAPER = '#f5f6f8', ORANGE = '#ff4b12', YELLOW = '#ffc21a', BLUE = '#2f5bea', GREY = '#b5bab3', STEEL = '#8b92a5', STEEL_DARK = '#5d6479';
let uid = 0;

const svg = (w, h, body, cls='', slice=false) => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true"${slice?' preserveAspectRatio="xMidYMid slice"':''}>${body}</svg>`;
const circle = (x, y, r, fill, more='') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const rect = (x, y, w, h, fill, rx=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const path = (d, fill, more='') => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, stroke, w=3) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const at = (x, y, s, body, rot=0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${body}</g>`;

// ── Planeten der Lektionen ────────────────────
const PLANET_COLORS = [['#ff4b12','#c9330a','#ff8a5c'],['#2f5bea','#1f3fae','#7e9bef'],['#1f9a68','#13704a','#6cc287'],['#ffc21a','#d99a00','#ffe08a'],['#d8577f','#a93a5e','#f08bb0'],['#2b8c9e','#1b6472','#7accd8'],['#8a6a4f','#644a35','#b8977a']];
// klein: für die Zeilen des Flugplans, ohne Ring und Feinmuster
export function planet(id, small){
  const [base, dark, light] = PLANET_COLORS[id*3%7], clip = `p${++uid}`;
  if(small){
    // Eine Scheibe, höchstens ein Band, ein Schatten: bei 1.75rem wird alles Feinere fleckig
    const band = [rect(0,43,100,14,light), '', rect(0,36,100,10,dark)+rect(0,54,100,10,dark), '', rect(0,30,100,12,light)][id%5];
    return svg(100,100,`<clipPath id="${clip}"><circle cx="50" cy="50" r="46"/></clipPath>${circle(50,50,46,base)}<g clip-path="url(#${clip})">${band}${path('M50 0 A50 50 0 0 1 50 100 A74 74 0 0 0 76 50 A74 74 0 0 0 50 0Z',dark,'opacity=".6"')}</g>`,'planet');
  }
  const marks = [
    rect(0,30,100,9,light)+rect(0,46,100,15,dark)+rect(0,68,100,6,light),
    circle(34,36,10,dark)+circle(62,60,14,dark)+circle(66,28,6,dark)+circle(32,68,6,dark),
    path('M0 44 Q25 30 50 44 T100 40 V62 Q75 74 50 60 T0 66Z',light),
    circle(60,40,19,light)+circle(60,40,10,dark)+rect(0,72,100,7,dark),
    path('M10 20 L46 32 L38 58 L14 56Z M58 44 L92 50 L78 82 L54 74Z',light),
  ][id%5];
  const ring = id%4===3 ? `<ellipse cx="50" cy="50" rx="49" ry="12" fill="none" stroke="${PAPER}" stroke-width="4" transform="rotate(-18 50 50)" ` : '';
  return svg(100,100,`<clipPath id="${clip}"><circle cx="50" cy="50" r="36"/></clipPath>
    ${ring && ring+'/>'}${circle(50,50,36,base)}<g clip-path="url(#${clip})"><g class="marks">${marks}<g transform="translate(100 0)">${marks}</g></g>${path('M50 10 A40 40 0 0 1 50 90 A52 52 0 0 0 74 50 A52 52 0 0 0 50 10Z',dark,'opacity=".55"')}</g>
    ${ring && ring+'stroke-dasharray="78 200" stroke-dashoffset="-6"/>'}`,'planet');
}

// ── Figuren ───────────────────────────────────
const eyes = (c=INK, y=52) => circle(40,y,4.5,c)+circle(60,y,4.5,c);
const FACES = {
  '🧑‍🚀':['#ff4b12', circle(50,54,21,'#e9b48c')+path('M29 50 Q34 30 50 32 Q66 30 71 50 Q58 42 50 42 Q40 42 29 50Z','#4a2f20')+eyes()+line('M43 63 Q50 68 57 63',INK)],
  '👽':['#2f5bea', path('M50 28 C70 28 74 46 68 58 C63 70 56 76 50 76 C44 76 37 70 32 58 C26 46 30 28 50 28Z','#7ed08f')+path('M36 48 Q46 48 47 58 Q37 58 36 48Z M64 48 Q54 48 53 58 Q63 58 64 48Z',INK)],
  '🤖':['#ffc21a', rect(31,36,38,34,'#8fa0ad',5)+rect(36,44,28,11,INK,3)+circle(43,49.5,3,'#6cf0a0')+circle(57,49.5,3,'#6cf0a0')+rect(42,61,16,3,INK)],
  '🦊':['#1f9a68', path('M28 32 L43 40 H57 L72 32 L70 56 L50 76 L30 56Z','#f0772b')+path('M30 56 L44 56 L50 76Z M70 56 L56 56 L50 76Z','#fff')+eyes(INK,50)+circle(50,72,4,INK)],
  '🐙':['#eef0eb', circle(50,48,20,'#d8577f')+path('M31 54 Q30 74 36 74 Q42 74 42 64 Q44 76 50 76 Q56 76 58 64 Q58 74 64 74 Q70 74 69 54Z','#d8577f')+eyes('#fff',48)+circle(40,49,2.2,INK)+circle(60,49,2.2,INK)],
  '🦄':['#d8577f', path('M50 22 L55 40 H45Z',YELLOW)+path('M34 40 Q50 32 66 40 L62 70 Q50 78 38 70Z','#fff')+path('M34 40 Q26 54 34 68 L39 50Z','#2f5bea')+eyes(INK,50)+circle(46,66,1.8,INK)+circle(54,66,1.8,INK)],
  '🐼':['#2b8c9e', circle(33,37,8,INK)+circle(67,37,8,INK)+circle(50,54,22,'#fff')+`<ellipse cx="40" cy="51" rx="6" ry="8" fill="${INK}"/><ellipse cx="60" cy="51" rx="6" ry="8" fill="${INK}"/>`+circle(41,51,2,'#fff')+circle(59,51,2,'#fff')+circle(50,62,3,INK)],
  '🦖':['#8a6a4f', path('M32 36 H62 Q72 36 72 48 V54 H54 L70 60 V66 H44 Q32 66 32 54Z','#1f9a68')+circle(46,45,4.5,'#fff')+circle(47,45,2.2,INK)+path('M56 54 l3 5 l3 -5z M64 54 l3 5 l3 -5z','#fff')],
};
export const AVATARS = Object.keys(FACES);   // Im Spielstand steht das Zeichen, gezeigt wird die Zeichnung
export function avatar(id){
  const [suit, face] = FACES[id] || FACES[AVATARS[0]], clip = `a${++uid}`;
  return svg(100,100,`${rect(22,74,56,26,suit,12)}${circle(50,50,40,suit)}<clipPath id="${clip}"><circle cx="50" cy="52" r="30"/></clipPath>
    ${circle(50,52,30,'#232a33')}<g clip-path="url(#${clip})">${face}</g>${circle(50,52,30,'none',`stroke="${INK}" stroke-width="3"`)}${line('M28 40 Q32 30 41 26','#fff',4)}`,'avatar');
}

// ── Raketenteile ──────────────────────────────
// Alle 120 breit und oben/unten bündig, damit sie in der Werkstatt zu einer Rakete zusammenpassen.
const HULL = '#fff';
const TOPS = {
  payload_capsule:path('M60 6 C78 24 88 52 90 100 H30 C32 52 42 24 60 6Z',HULL)+path('M60 6 C69 15 76 27 81 42 H39 C44 27 51 15 60 6Z',ORANGE)+circle(60,68,12,INK)+circle(60,68,8,'#7accd8'),
  // Die Landefähre steckt beim Start in einer Hülle, durch das Fenster sieht man sie
  lander_module:path('M60 4 C80 18 92 38 92 58 V100 H28 V58 C28 38 40 18 60 4Z',HULL)+path('M60 4 C71 12 80 21 85.5 32 H34.5 C40 21 49 12 60 4Z',ORANGE)+rect(37,38,46,54,INK,8)+at(60,66,.42,`<g transform="translate(-60 -56)">${path('M44 24 H76 L88 50 V74 H32 V50Z',YELLOW)+circle(60,44,9,INK)+rect(32,60,56,6,'#d99a00')+line('M34 74 L20 98 M86 74 L100 98 M12 99 H28 M92 99 H108',STEEL,4)+rect(50,74,20,26,GREY)+line('M60 24 V8 M52 8 H68',STEEL,3)}</g>`),
  heat_lander:rect(50,16,20,8,STEEL,2)+path('M44 22 H76 L95 80 H25Z',HULL)+circle(60,52,12,INK)+circle(60,52,8,'#7accd8')+path('M18 80 H102 L99 95 Q98 100 92 100 H28 Q22 100 21 95Z',ORANGE)+path('M18 80 H102 L101 86 H19Z','#c9330a'),
};
const tank = (w, stripes) => { const x = 60-w/2; return rect(x,0,w,100,HULL)+rect(x+w*.72,0,w*.28,100,'#d9dce3')+stripes.map(y => rect(x,y,w,8,INK)).join('')+rect(x,40,w,20,ORANGE); };
const engine = (w, bells) => path(`M${60-w/2} 0 H${60+w/2} L${60+w/2-5} 34 H${60-w/2+5}Z`,STEEL)+bells.map(x => path(`M${x-7} 34 H${x+7} L${x+15} 66 H${x-15}Z`,STEEL_DARK)+`<g class="flame">${path(`M${x-11} 68 H${x+11} L${x} 98Z`,ORANGE)+path(`M${x-5} 68 H${x+5} L${x} 84Z`,YELLOW)}</g>`).join('');
const fins = w => path(`M${60-w/2} 0 L${60-w/2-20} 46 H${60-w/2+6}Z M${60+w/2} 0 L${60+w/2+20} 46 H${60+w/2-6}Z`,ORANGE);
const PARTS = {...TOPS,
  tank_small:tank(44,[14]), tank_medium:tank(60,[12,80]), tank_large:tank(76,[10,24,82]),
  engine_small:engine(40,[60]), engine_medium:fins(52)+engine(54,[60]), engine_large:fins(70)+engine(76,[38,82])+engine(1,[60]),
};
export const partArt = id => svg(120,100,PARTS[id]||'','part-art');


// ── Plakate der Missionen ─────────────────────
const solar = (x, y, w, h) => rect(x,y,w,h,'#1f3fae')+line(`M${x} ${y+h/2} H${x+w} M${x+w/3} ${y} V${y+h} M${x+w*2/3} ${y} V${y+h}`,'#7e9bef',1.5);
const satellite = solar(-78,-15,46,30)+solar(32,-15,46,30)+rect(-34,-3,68,6,STEEL)+rect(-20,-24,40,48,PAPER)+rect(-20,-24,40,14,ORANGE)+path('M-16 30 A16 16 0 0 0 16 30Z',STEEL)+line('M0 30 V46',STEEL,3)+circle(0,47,3.5,ORANGE);
const station = [-92,-62,42,72].map(x => solar(x,-50,20,42)+solar(x,8,20,42)).join('')+rect(-96,-4,192,8,STEEL)+rect(-44,-16,88,32,PAPER,8)+rect(-14,-40,28,80,PAPER,8)+rect(-14,-26,28,8,ORANGE)+[-30,-4,22].map(x => rect(x,-5,9,9,INK,2)).join('');
const telescope = solar(-26,-66,44,30)+solar(-26,36,44,30)+rect(-7,-38,6,76,GREY)+rect(-62,-24,48,48,'#8fa0ad',4)+rect(-16,-19,74,38,PAPER)+rect(20,-19,10,38,ORANGE)+`<ellipse cx="58" cy="0" rx="8" ry="19" fill="${INK}"/>`+path('M58 -19 L82 -38 L86 -33 L64 -12Z',GREY);
const lander = body => path('M-16 -40 H16 L26 -14 V10 H-26 V-14Z',body)+circle(0,-20,8,INK)+rect(-26,-2,52,5,STEEL_DARK)+line('M-22 10 L-36 34 M22 10 L36 34 M-44 35 H-28 M28 35 H44',STEEL,4)+path('M-8 10 H8 L12 20 H-12Z',STEEL_DARK);
const stars = (list, c=PAPER) => list.map(([x,y,r=2]) => circle(x,y,r,c)).join('');
const S = [[40,30],[90,70,1.5],[150,24,2.5],[230,46],[300,22,1.5],[352,60,2.5],[372,120,1.5],[24,110,1.5],[196,90,1.5]];
const crater = (x, y, w, c) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w*.3}" fill="${c}"/>`;
const flame = path('M-7 22 H7 L0 56Z',YELLOW);

const rocketArt = path('M0 -44 C14 -30 18 -10 16 18 H-16 C-18 -10 -14 -30 0 -44Z',PAPER)+path('M0 -44 C6 -38 10 -31 13 -22 H-13 C-10 -31 -6 -38 0 -44Z',ORANGE)+circle(0,-8,7,INK)+path('M-16 4 L-28 24 L-14 18Z M16 4 L28 24 L14 18Z',ORANGE)+path('M-8 20 H8 L0 48Z',YELLOW);

// [Hintergrund, Landschaft, Hauptsache]. Die Hauptsache liegt vorn und schwebt auf den grossen Plakaten.
const SCENES = {
  satellite:[INK, stars(S)+circle(200,420,260,BLUE)+path('M70 210 Q120 176 180 190 T270 178 L300 240 H60Z','#6cc287'), at(210,92,1.05,satellite,-16)],
  orbit:[INK, stars(S)+circle(60,330,190,'#7accd8')+circle(60,330,176,PAPER), at(226,98,1.05,station,-8)],
  telescope:[INK, stars(S)+circle(318,62,26,'#d8577f')+`<ellipse cx="318" cy="62" rx="46" ry="9" fill="none" stroke="#f08bb0" stroke-width="4" transform="rotate(-20 318 62)"/>`, at(170,118,1.15,telescope,-14)],
  meteors:[INK, stars(S)+circle(200,470,300,BLUE)+path('M70 226 Q110 184 180 196 T290 190 L330 226Z','#6cc287')+[[70,52,1],[300,40,.8],[338,120,1.1],[40,140,.7]].map(([x,y,k]) => at(x,y,k,path('M0 0 L64 -40 L10 -14Z',YELLOW)+path('M0 0 L44 -27 L8 -8Z',ORANGE)+path('M-16 -4 L-4 -14 L10 -10 L12 4 L0 14 L-14 8Z','#8a6a4f'))).join(''), at(190,108,1,rocketArt,40)],
  sunstorm:[INK, stars(S)+circle(0,90,118,'#c9660a')+circle(-6,90,98,'#f5a021')+circle(-14,90,76,YELLOW)+line('M112 20 Q146 50 138 92 T112 168 M152 30 Q182 60 174 98 T152 160',YELLOW,5)+circle(260,560,372,'#8d95a3')+crater(220,206,26,'#6b7382')+crater(330,210,22,'#6b7382'), at(272,96,1,rocketArt,90)],
  comet:[INK, stars(S)+path('M150 150 L400 10 V96Z','#7accd8')+path('M160 160 L400 50 V84Z',PAPER)+path('M40 226 L56 172 L104 138 L170 134 L220 168 L236 226Z','#8fa9b8')+path('M170 134 L220 168 L236 226 H170Z','#54697a')+crater(104,178,22,'#54697a')+crater(150,206,16,'#54697a'), at(124,104,.75,lander(YELLOW))],
  signal:[INK, stars(S)+circle(346,186,70,'#7a5bd0')+circle(326,166,14,'#9c83e0')+line('M222 62 A40 40 0 0 1 262 102 M222 36 A66 66 0 0 1 288 102 M222 10 A92 92 0 0 1 314 102','#6cdc9c',5), at(168,126,1.05,rocketArt,-30)],
  titan:[INK, rect(0,0,400,220,'#7d4a1c')+`<g transform="translate(300 60) rotate(-14)"><ellipse rx="74" ry="14" fill="none" stroke="#f2dca0" stroke-width="6"/>${circle(0,0,36,'#e6c067')}<path d="M-74 0 A74 14 0 0 0 74 0" fill="none" stroke="#f2dca0" stroke-width="6"/></g>`+path('M0 96 Q60 78 120 96 T240 96 T400 90 V120 H0Z','#a8662a')+path('M0 176 Q80 150 170 172 T400 160 V220 H0Z','#e8b35c')+path('M210 196 Q270 180 340 196 T400 200 V220 H190Z','#4b2f16'), at(132,126,1,lander(PAPER)+path('M-26 2 H26 L18 14 H-18Z',ORANGE))],
  home:[INK, stars(S)+`<g transform="translate(58 52) rotate(-14)"><ellipse rx="44" ry="9" fill="none" stroke="${PAPER}" stroke-width="4"/>${circle(0,0,22,'#e6c067')}<path d="M-44 0 A44 9 0 0 0 44 0" fill="none" stroke="${PAPER}" stroke-width="4"/></g>`+circle(372,196,132,BLUE)+path('M262 168 Q300 116 346 122 T392 160 Q372 204 318 190 T256 196Z M330 220 Q352 196 400 206 V220Z','#6cc287')+line('M178 90 Q190 96 202 100','#aab1c8',2), at(232,112,.9,rocketArt,112)+at(164,84,.6,path('M-14 -26 H14 L30 22 H-30Z',PAPER)+path('M-30 22 H30 L24 32 H-24Z',ORANGE)+circle(0,0,10,INK)+circle(0,0,7,'#7accd8'),112)],
  moon:[INK, stars(S)+circle(322,58,28,BLUE)+path('M302 50 Q318 40 330 52 T348 62 Q340 82 318 84Z','#6cc287')+circle(190,560,400,'#d9dcd6')+crater(80,196,30,GREY)+crater(300,190,38,GREY)+crater(210,210,20,GREY), at(160,132,1,lander(YELLOW))],
  farside:[INK, stars(S)+circle(220,520,370,'#8d95a3')+crater(90,200,34,'#6b7382')+crater(210,182,26,'#6b7382')+crater(330,196,30,'#6b7382')+line('M110 172 V112',PAPER,4)+path('M112 112 H152 L142 124 L152 136 H112Z',ORANGE), at(262,126,.8,lander(YELLOW))],
  asteroid:[INK, stars(S)+path('M60 236 L84 168 L140 132 L214 142 L286 128 L340 176 L352 236Z','#8a6a4f')+path('M214 142 L286 128 L340 176 L352 236 H250Z','#644a35')+crater(150,176,24,'#644a35')+crater(212,206,18,'#4b3626')+path('M350 24 l14 8 l-4 14 l-16 2 l-6 -14z','#8a6a4f'), at(196,100,.85,lander(YELLOW))],
  mars:[INK, stars(S)+circle(310,64,13,'#f2dca0')+path('M0 168 L60 120 L104 150 L150 104 L214 168Z','#d9643d')+path('M230 170 L300 118 L346 146 L400 110 V180Z','#d9643d')+rect(0,160,400,60,'#b93a20')+crater(90,192,34,'#8f2a16')+crater(318,196,26,'#8f2a16'), at(208,118,1,flame+lander(PAPER)+path('M-26 2 H26 L18 14 H-18Z',ORANGE))],
  europa:[INK, stars(S)+circle(318,66,62,'#e39a5b')+`<path d="M258 50 H378 M256 70 H380 M264 92 H372" stroke="#b8643a" stroke-width="8"/>`+circle(340,82,9,'#c9330a')+path('M0 168 L70 150 L150 166 L240 148 L320 164 L400 150 V220 H0Z','#dff1f7')+line('M30 220 L90 182 L170 190 L240 168 M90 182 L110 156 M170 190 L210 220 M260 220 L330 184 L400 190','#7accd8',4), at(140,122,.9,lander(ORANGE))],
  planets:[INK, stars(S)+circle(-60,110,110,YELLOW)+[72,112,160].map(r => `<ellipse cx="-60" cy="110" rx="${r*2.6}" ry="${r*1.1}" fill="none" stroke="#3b4260" stroke-width="2"/>`).join('')+circle(118,142,12,'#aab1c8')+circle(190,60,18,'#e39a5b')+circle(222,164,20,BLUE)+path('M206 158 Q220 146 232 156 T240 170 Q226 180 212 172Z','#6cc287')+circle(366,132,10,'#d9643d'), at(306,92,1,circle(0,0,38,'#e6c067')+`<path d="M-36 -12 H36 M-37 8 H37" stroke="#cf9f45" stroke-width="7"/><ellipse rx="66" ry="13" fill="none" stroke="${PAPER}" stroke-width="5"/>`+path('M-38 0 A38 38 0 0 1 38 0 Z','#e6c067'),-14)],
  suit:[INK, stars(S)+rect(0,200,400,20,'#3b4260')+line('M60 44 H340 M200 30 V44','#8b92a5',4)+[104,296].map(x => line(`M${x} 44 V62`,'#8b92a5',3)).join(''), at(104,62,1,path('M-26 0 H26 L50 62 L32 70 L22 40 V76 H-22 V40 L-32 70 L-50 62Z',PAPER)+rect(-14,18,28,20,STEEL,3)+circle(6,28,3.5,ORANGE)+path('M-22 80 H22 L26 136 H4 L0 98 L-4 136 H-26Z',PAPER)+rect(-24,108,20,6,ORANGE)+rect(4,108,20,6,ORANGE))+at(296,62,1,circle(0,46,42,PAPER)+path('M-30 48 C-30 20 -15 14 0 14 C15 14 30 20 30 48 C30 66 15 72 0 72 C-15 72 -30 66 -30 48Z','#c99a22')+line('M-20 40 Q-16 26 -4 24',PAPER,4)+rect(-24,84,48,8,STEEL,4))+at(200,160,1,path('M-40 -8 H-12 V24 H-48 V14 H-40Z M12 -8 H40 V14 H48 V24 H12Z',PAPER)+rect(-48,22,36,8,'#3b4260')+rect(12,22,36,8,'#3b4260'))],
  animals:[INK, stars(S)+circle(200,470,290,BLUE)+path('M60 232 Q110 186 180 198 T300 194 L340 232Z','#6cc287'), at(200,104,1,circle(0,0,80,'#aab1c8')+circle(0,0,70,'#1f2750')+path('M-44 -14 L-62 -44 L-22 -40Z M44 -14 L62 -44 L22 -40Z','#8a5a34')+path('M-42 -18 Q-40 -46 0 -46 Q40 -46 42 -18 Q40 16 22 34 Q0 50 -22 34 Q-40 16 -42 -18Z','#b47b48')+path('M0 -46 Q8 -20 18 2 Q28 24 16 36 Q0 46 -16 36 Q-28 24 -18 2 Q-8 -20 0 -46Z',PAPER)+circle(-20,-10,6,INK)+circle(20,-10,6,INK)+path('M-9 12 H9 L0 23Z',INK)+line('M0 23 V29 M0 29 Q-7 36 -14 31 M0 29 Q7 36 14 31',INK,3)+line('M-52 -30 Q-44 -52 -24 -60',PAPER,5))],
  quiz:[INK, stars(S), at(200,112,1,rect(-112,-74,224,148,PAPER,8)+rect(-102,-64,204,128,'#1f2750',4)+stars([[-80,-40],[70,-46],[88,20],[-70,36],[-30,-52,1.5],[40,46,1.5]])+line('M-24 -18 Q-24 -46 2 -46 Q28 -46 28 -20 Q28 -2 2 6 V18',YELLOW,13)+circle(2,42,8.5,YELLOW))],
  stars:[INK, stars(S)+path('M0 220 L0 196 Q60 176 130 190 T260 184 T400 196 V220Z','#1f2750')+line('M70 62 L134 74 L176 100 L226 122 L222 164 L306 176 L322 122 L226 122','#f5b921',2.5), stars([[70,62,5],[134,74,5],[176,100,5],[226,122,4],[222,164,5],[306,176,5],[322,122,6]])],
  probes:[INK, stars(S)+circle(332,150,64,'#e6c067')+`<ellipse cx="332" cy="150" rx="112" ry="22" fill="none" stroke="${PAPER}" stroke-width="7" transform="rotate(-14 332 150)"/>`+path('M270 166 A64 64 0 0 1 394 135 Z','#e6c067'), at(150,96,1,line('M10 6 L92 54 M-6 10 L-58 74',STEEL,4)+circle(94,55,5,ORANGE)+rect(-20,-8,40,30,'#d9a032',3)+rect(-20,12,40,10,'#a87718')+path('M-50 -14 Q0 26 50 -14 Z',PAPER)+`<ellipse cx="0" cy="-14" rx="50" ry="11" fill="#d9dce3"/>`+line('M-18 -14 L0 -42 L18 -14',STEEL,3)+circle(0,-43,5,ORANGE),-22)],
  rovers:['#3a1a24', stars(S)+path('M0 150 Q70 112 140 146 T290 138 T400 150 V220 H0Z','#9c3c26')+rect(0,176,400,44,'#c9532f')+[[40,196,16],[350,204,20],[210,208,12]].map(([x,y,r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="4" fill="#a8401f"/>`).join(''), at(150,136,1,line('M-40 20 L-14 4 L38 20 M-14 4 L0 -4',STEEL,5)+[-42,0,42].map(x => circle(x,32,15,'#3b4260')+circle(x,32,6,STEEL)).join('')+rect(-46,-16,88,20,PAPER,3)+rect(-46,-2,88,6,ORANGE)+line('M22 -16 V-54',STEEL,5)+rect(8,-70,30,18,PAPER,3)+circle(30,-61,5,INK)+line('M-46 -10 L-68 -26 L-78 -4',STEEL,5))+at(306,70,1,line('M-44 -20 H44 M-40 -10 H40',PAPER,4)+line('M0 -24 V4',STEEL,4)+rect(-11,2,22,18,'#d9a032',3)+line('M-8 20 L-26 40 M8 20 L26 40',STEEL,3))],
  deepfield:['#05070f', stars([[40,40],[90,170],[150,30],[230,190],[300,30],[362,190],[60,110],[346,80],[190,70],[262,140],[120,200],[20,190]],'#aab1c8')+[[112,88,20,7,-24,'#f0d9a8'],[284,76,17,6,32,'#9fb8f5'],[196,150,24,8,12,PAPER],[318,150,12,5,-40,'#f0a878'],[70,150,10,4,20,'#9fb8f5'],[236,44,9,4,-12,'#f0a878'],[160,120,7,3,60,'#9fb8f5']].map(([x,y,a,b,r,color]) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="${a}" ry="${b}" fill="${color}" opacity=".45"/><ellipse rx="${a*.5}" ry="${b*.55}" fill="${color}"/></g>`).join('')+line('M24 48 V22 H50 M350 22 H376 V48 M376 172 V198 H350 M50 198 H24 V172',PAPER,4)],
  dart:[INK, stars(S)+circle(352,92,58,'#a79d90')+crater(334,76,12,'#6d655b')+crater(370,110,16,'#6d655b')+crater(360,58,7,'#6d655b')+circle(252,120,25,'#c9c3b8')+crater(258,114,6,'#8f8a80')+crater(246,130,5,'#8f8a80')+path('M226 116 L200 90 L216 112 L190 118 L216 126 L202 150Z',YELLOW), at(150,120,.9,path('M-18 -6 L-48 0 L-18 6Z','#7accd8')+[-76,20].map(y => rect(-8,y,16,56,'#1f3fae')+line(`M-8 ${y+14} H8 M-8 ${y+28} H8 M-8 ${y+42} H8`,'#7e9bef',1.5)).join('')+rect(-3,-20,6,40,STEEL)+rect(-16,-14,32,28,'#d9a032',3)+rect(-16,6,32,8,'#a87718')+circle(4,-4,6,PAPER)+rect(16,-5,7,10,STEEL))],
  rockets:[INK, stars(S)+rect(0,196,400,24,'#3b4260')+[[70,.7],[330,.85]].map(([x,k]) => at(x,196-44*k,k,path('M0 -60 C10 -46 12 -30 12 -14 V34 H-12 V-14 C-12 -30 -10 -46 0 -60Z','#aab1c8')+path('M-12 14 L-24 44 H-12Z M12 14 L24 44 H12Z','#6b7382'))).join(''), at(200,112,1.5,rocketArt)],
  hubble:[INK, stars(S)+`<g transform="translate(286 84) rotate(-24)"><ellipse rx="96" ry="34" fill="#3b2f78"/><ellipse rx="70" ry="23" fill="#7a5bd0"/><ellipse rx="40" ry="13" fill="#d8a5e8"/><ellipse rx="16" ry="8" fill="${PAPER}"/></g>`, at(116,136,1,telescope,-24)],
  pioneers:[INK, stars(S)+circle(330,250,120,BLUE)+path('M262 168 Q300 140 346 150 T400 176 V204 Q350 186 300 200Z','#6cc287'), at(176,112,1,path('M-46 108 C-50 60 -34 44 0 44 C34 44 50 60 46 108Z',PAPER)+rect(-20,64,40,22,STEEL,4)+circle(0,0,50,PAPER)+path('M-36 2 C-36 -28 -18 -36 0 -36 C18 -36 36 -28 36 2 C36 24 18 32 0 32 C-18 32 -36 24 -36 2Z','#1f2750')+path('M-26 -4 C-26 -20 -14 -27 -2 -27',YELLOW,`stroke="${YELLOW}" stroke-width="5" stroke-linecap="round" fill-opacity="0"`)+rect(-28,42,56,9,ORANGE,4))],
  saturn:[INK, stars(S)+`<g transform="translate(232 112) rotate(-14)"><ellipse rx="136" ry="27" fill="none" stroke="${PAPER}" stroke-width="11"/>${circle(0,0,70,'#e6c067')}<path d="M-65 -26 H65 M-70 2 H70 M-62 32 H62" stroke="#cf9f45" stroke-width="9"/><path d="M-136 0 A136 27 0 0 0 136 0" fill="none" stroke="${PAPER}" stroke-width="11"/></g>`, at(78,62,.5,station,-14)],
};
export const poster = id => { const [bg, body, main] = SCENES[id]; return svg(400,220,rect(0,0,400,220,bg)+body+main,'poster',true); };
// Grosses Plakat in zwei Ebenen: So verschiebt der Browser nur fertige Bilder, statt dauernd neu zu zeichnen
export const livePoster = id => { const [bg, body, main] = SCENES[id]; return svg(400,220,rect(0,0,400,220,bg)+body,'poster',true)+`<div class="near">${svg(400,220,main,'poster float',true)}</div>`; };

// Kleine Rakete auf der Karte: «Hier bist du»
// turn: Flugrichtung in Grad, 0 zeigt nach oben
export const miniRocket = (turn=38) => `<svg class="mini-rocket" viewBox="-32 -32 64 64" aria-hidden="true"><g transform="rotate(${turn}) translate(-20 -30)">${`<g class="flame">${path('M14 44 H26 L20 60Z',YELLOW)}</g>${path('M12 28 L3 46 L13 42Z M28 28 L37 46 L27 42Z',ORANGE)}${path('M20 2 C28 12 30 26 28 44 H12 C10 26 12 12 20 2Z',PAPER)}${path('M20 2 C24 7 27 13 28 20 H12 C13 13 16 7 20 2Z',ORANGE)}${circle(20,28,4.5,INK)}`}</g></svg>`;

// Sterne: an ist Gold mit feiner Kante, aus ist ein Umriss
const STAR = 'M50 6 L63 35 L95 39 L71 61 L78 93 L50 77 L22 93 L29 61 L5 39 L37 35Z';
export const starArt = on => svg(100,100,path(STAR,on?'#e8a400':'none',`stroke="${on?'#9a6a00':'#8b92a5'}" stroke-width="${on?3:4}" stroke-linejoin="round"`),`star-art ${on?'on':'off'}`);
export const starIcon = on => svg(100,100,path(STAR,on?'#e8a400':'none',`stroke="${on?'#9a6a00':'#8b92a5'}" stroke-width="7" stroke-linejoin="round"`),`star ${on?'on':''}`);

// ── Saturn: gross im Fenster der Startseite, klein am Ende des Reisebands ──
const SAND = '#e6c067', SAND_DARK = '#cf9f45', SAND_LIGHT = '#f2dca0', RING = '#f5f6f8', RING_DIM = '#aab1c8';
const arcFront = (rx, ry) => `M${-rx} 0 A${rx} ${ry} 0 0 0 ${rx} 0`;
function saturn(r, tilt, extra=''){
  const clip = `s${++uid}`, e = (rx, ry, color, w, more='') => `<ellipse rx="${rx}" ry="${ry}" fill="none" stroke="${color}" stroke-width="${w}" ${more}/>`;
  const f = (rx, ry, color, w, more='') => `<path d="${arcFront(rx,ry)}" fill="none" stroke="${color}" stroke-width="${w}" ${more}/>`;
  const rings = draw => draw(r*1.5,r*.36,RING_DIM,r*.11)+draw(r*1.84,r*.45,RING,r*.2)+draw(r*2.14,r*.53,RING_DIM,r*.035);
  return `<g transform="rotate(${tilt})">${rings(e)}<clipPath id="${clip}"><circle r="${r}"/></clipPath>${circle(0,0,r,SAND)}
    <g clip-path="url(#${clip})">${rect(-r,-r*.62,r*2,r*.16,SAND_LIGHT)}${rect(-r,-r*.3,r*2,r*.24,SAND_DARK)}${rect(-r,r*.12,r*2,r*.1,SAND_LIGHT)}${rect(-r,r*.4,r*2,r*.2,SAND_DARK)}${rect(-r,r*.74,r*2,r*.1,SAND_LIGHT)}
    ${path(`M0 ${-r} A${r} ${r} 0 0 1 0 ${r} A${r*1.7} ${r*1.7} 0 0 0 0 ${-r}Z`,INK,'opacity=".2"')}</g>${rings(f)}${extra}</g>`;
}
const EARTH = circle(0,0,50,'#2f5bea')+`<clipPath id="earth"><circle r="50"/></clipPath><g clip-path="url(#earth)">${path('M-44 -18 Q-20 -40 2 -26 T30 -10 Q22 12 -2 8 T-40 14Z M8 26 Q28 14 44 30 L30 52 H10Z','#6cc287')}${path('M0 -50 A50 50 0 0 1 0 50 A72 72 0 0 0 28 0 A72 72 0 0 0 0 -50Z',INK,'opacity=".25"')}</g>`;
// Fenster im Ergebnis: der Planet der Lektion. near: geschafft, er füllt das Fenster. Sonst steht er noch klein in der Ferne.
const WSTARS = [[70,90,2.2],[190,40,1.4],[320,150,1.8],[520,60,1.3],[660,170,2],[740,70,1.2],[90,300,1.3],[250,420,1.8],[610,360,1.2],[730,520,1.6],[60,640,1.8],[330,700,1.2],[560,660,1.5],[700,820,1.2],[150,860,1.4],[420,930,1.8],[640,950,1.1],[40,960,1.1],[470,300,1],[380,540,1]];
export const resultSky = (id, near) => `<div class="mid">${hsvg(stars(WSTARS,'#aab1c8')+spark(610,250,11)+spark(140,520,8))}</div>
  <div class="near">${hsvg(`<svg x="${near?150:430}" y="${near?170:150}" width="${near?860:230}" height="${near?860:230}" viewBox="0 0 100 100">${planet(id).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg>`)}</div>`;
// Ein Wort-Schiff wie im Space Typer, als Bild zur Belohnung
export const wordShip = word => `<svg class="word-ship" viewBox="0 0 120 64" aria-hidden="true">${path('M28 8 H40 L37 0 H31Z M80 8 H92 L89 0 H83Z',STEEL)}${rect(14,8,92,34,PAPER,5)}${path('M26 42 H94 L80 56 H40Z',ORANGE)}<text x="60" y="26" dy=".35em" text-anchor="middle" font-family="'IBM Plex Mono',monospace" font-weight="500" font-size="17" fill="${INK}">${word}</text></svg>`;

// Dünn gesäte Sterne für das Reiseband
export const bandSky = () => `<svg class="goal-sky" viewBox="0 0 1600 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${stars([[40,30,1.6],[180,150,1.2],[330,60,1],[470,170,1.5],[610,24,1.2],[700,120,.9],[840,40,1.4],[930,165,1],[1060,20,1.1],[1150,110,.9],[1290,160,1.5],[1380,36,1.1],[1500,90,1.4],[1570,170,1],[260,100,.8],[760,70,.8],[1230,70,.8]],'#aab1c8')}</svg>`;
export const tripEarth = () => `<svg class="trip-earth" viewBox="-50 -50 100 100" aria-hidden="true">${EARTH.replaceAll('earth',`e${++uid}`)}</svg>`;
export const tripSaturn = () => `<svg class="trip-saturn" viewBox="-110 -60 220 120" aria-hidden="true">${saturn(44,-16)}</svg>`;

// Startseite: Fenster ins All. Die Zeichnung hängt an der linken Fensterkante (xMin), damit die Umlaufbahn genau dort
// vom Fenster aufs Papier wechselt: innen hell (im Fenster), aussen dunkel (eigenes SVG, links der Kante sichtbar).
const HSTARS = [[60,80,2.4],[150,190,1.4],[250,60,1.8],[345,150,1.2],[455,70,2.2],[560,130,1.3],[690,80,1.8],[760,210,1.2],[40,330,1.3],[120,430,2.2],[215,330,1.2],[70,560,1.6],[30,700,1.2],[120,640,1.1],[330,840,1.6],[430,760,1.2],[520,900,2.2],[640,800,1.3],[735,900,1.7],[770,640,1.2],[600,960,1.1],[250,950,1.3],[90,900,1.8],[700,330,1.1],[300,250,1.1],[180,120,1.1],[400,950,1.1],[770,480,1.5],[20,200,1.1],[480,240,1]];
const spark = (x, y, r) => path(`M${x} ${y-r} Q${x} ${y} ${x+r} ${y} Q${x} ${y} ${x} ${y+r} Q${x} ${y} ${x-r} ${y} Q${x} ${y} ${x} ${y-r}Z`,PAPER);
const hsvg = (body, cls='') => `<svg class="${cls}" viewBox="0 0 800 1000" preserveAspectRatio="xMinYMid slice" aria-hidden="true">${body}</svg>`;
const ORBIT = [600,168], SAT = 'translate(470 470)', TILT = 18;
const orbit = (color, more='') => `<g transform="${SAT} rotate(${TILT})"><ellipse rx="${ORBIT[0]}" ry="${ORBIT[1]}" fill="none" stroke="${color}" stroke-width="1.5" vector-effect="non-scaling-stroke"/>${more}</g>`;
export const hero = () => `<div class="hero-art">
  <div class="mid">${hsvg(stars(HSTARS)+spark(206,246,13)+spark(668,560,10)+spark(96,792,8))}</div>
  ${hsvg(orbit(RING_DIM)+`<g transform="${SAT}">${saturn(178,TILT,`<path d="${arcFront(...ORBIT)}" fill="none" stroke="${RING_DIM}" stroke-width="1.5" vector-effect="non-scaling-stroke"/>${circle(-262,152,9,PAPER)}`)}</g>`)}
  <div class="near"><div class="hero-rocket">${hsvg(`<g transform="translate(196 742) rotate(34) scale(.92) translate(-60 -150)">${PARTS.payload_capsule}<g transform="translate(0 100)">${PARTS.tank_medium}</g><g transform="translate(0 200)">${PARTS.engine_medium}</g></g>`)}</div></div></div>
  ${hsvg(orbit('#0f1424',circle(-594,-24,8,'#0f1424')),'hero-orbit')}`;

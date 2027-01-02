// Missionen in der Reihenfolge, in der sie sich öffnen. Eine neue Mission braucht nur einen Eintrag hier.
//
// lesson: öffnet sich, wenn diese Lektion bestanden ist. So reichen die Missionen bis zum Schluss.
// need:   Mindeststufe für Triebwerk und Tank, dazu der passende Aufsatz (level aus parts.js)
// reward: Credits beim ersten Erfolg, record: Credits, wenn man RECORD_STEP Sekunden schneller ist
//
// flight.type 'dock' (Andocken): start = Abstand in m, stops = Halteabstände (siehe STOPS),
//   drift = seitlicher Schub, der die Kapsel von der Bahn drückt
// flight.type 'land' (Landen): gravity, wind = Kraft pro Schritt, pad = Breite des Landefelds in m,
//   down = schwache Anziehung, man schiebt mit ↓ nach
// flight.type 'impact' (js/games/dart/): mit den Pfeiltasten auf den Asteroiden zielen
// Tippspiele (js/games/typed/): 'radio' (Funkspruch) und 'race' (Wettflug) mit chars = Länge des Texts,
//   'expose' (Bild belichten) mit festem Text in drei Zeilen,
//   'home' (Heimflug, der Abschluss) mit festem Text in drei Etappen,
//   'asteroids' (Asteroidenfeld) mit count = grosse Brocken, shields = erlaubte Treffer
// intro:  eigener erster Satz der Anleitung bei Tippspielen, chaser = wer beim Wettflug hinterherjagt
// outro:  Schlusssatz nach jedem Erfolg, {name} ist der Spieler («Major Andri»)
//   share = Tempo des Sturms als Anteil am üblichen Tempo des Kindes, burn = ganze Strecke im Bild, wer eingeholt wird, verbrennt
// Ausbildung (training:true, flight.type 'gallery'): Namen abtippen, Bilder anschauen (set aus gallery.js, quiz = Bild ist da, der Name fehlt). Ohne Ticket und ohne Rakete,
//   aber sie muss bestanden sein, bevor die nächste Mission aufgeht. Credits gibt es einmal.
// story: Absätze unter dem Schlusssatz, für alle, die es genau wissen wollen
// look: Aussehen, siehe js/games/flight/render-*.js
export const RECORD_STEP = 3;
export const HIT_STEP = 5;   // Mission DART dauert immer gleich lang: Der Rekord ist die Genauigkeit, verbessern muss man sie um so viele %

export const MISSIONS = [
  {id:'satellite', name:'Satellit einfangen', desc:'Ein Satellit ist defekt. Docke an und bring ihn in Ordnung!',
   lesson:1, need:{engine:1, tank:1, top:'dock'}, reward:100, record:25,
   flight:{type:'dock', start:330, stops:[100], fuel:80, drift:0}, look:{target:'satellite', planet:'earth'}},
  {id:'orbit', name:'Fracht zur ISS', desc:'Die Crew der Internationalen Raumstation wartet auf Essen und Werkzeug.',
   lesson:3, need:{engine:1, tank:2, top:'dock'}, reward:200, record:50,
   flight:{type:'dock', start:420, stops:[220,25], fuel:80, drift:0}, look:{target:'station', planet:'earth'}},
  {id:'meteors', name:'Meteorschauer', desc:'Die Erde fliegt durch die Spur eines Kometen. Tippe die Wörter auf den Gesteinsbrocken und mach den Weg frei!',
   intro:'Deine Rakete ist mitten in die Gesteinsbrocken eines Meteorschauers geraten.',
   outro:'Der Weg ist frei! Im All heissen solche Brocken Meteoroide. Leuchtet einer in der Lufthülle auf, ist das ein Meteor, also eine Sternschnuppe. Was davon am Boden ankommt, heisst Meteorit.',
   lesson:5, need:{engine:1, tank:2, top:'dock'}, reward:200, record:50,
   flight:{type:'asteroids', count:3, shields:3}},
  {id:'telescope', name:'Weltraum-Teleskop', desc:'Ein Bild aus dem All kommt verrauscht an. Tippe den Funkspruch, dann wird es klar.',
   lesson:7, need:{engine:2, tank:2, top:'dock'}, reward:250, record:60,
   flight:{type:'radio', chars:75}},
  {id:'moon', name:'Mondlandung', desc:'Lande wie die Apollo-Astronauten auf dem Mond!',
   lesson:9, need:{engine:2, tank:2, top:'land'}, reward:500, record:100,
   flight:{type:'land', gravity:.006, wind:0, pad:130, fuel:90}, look:{ground:['#d9dcd6','#b5bab3','#8d928c'], far:'earth'}},
  {id:'sunstorm', name:'Sonnensturm', desc:'Die Sonne schleudert einen Sturm ins All. Tippe, sonst verbrennt deine Rakete!',
   intro:'Beim Mond zieht ein Sonnensturm auf. Flieg ihm davon!',
   lesson:11, need:{engine:2, tank:2, top:'land'}, reward:300, record:75,
   flight:{type:'race', chars:70, chaser:'Sonnensturm', share:.74, burn:true},
   look:{sky:'#0d1230', sun:'#ffc21a', hills:['#3b4260','#59617c'], ground:['#8d95a3','#6b7382'], storm:['#ffd25a','#f5a021','#c9660a']}},
  {id:'farside', name:'Mond-Rückseite', desc:'Hier war noch fast niemand. Das Landefeld ist kleiner.',
   lesson:13, need:{engine:2, tank:3, top:'land'}, reward:300, record:75,
   flight:{type:'land', gravity:.006, wind:0, pad:100, fuel:90}, look:{ground:['#8d95a3','#6b7382','#4b5261'], far:'none'}},
  {id:'comet', name:'Komet', desc:'Ein Komet aus Eis und Staub. Er zieht dich kaum an, darum hilfst du mit ↓ nach.',
   lesson:15, need:{engine:2, tank:3, top:'land'}, reward:350, record:80,
   flight:{type:'land', gravity:.0015, wind:0, pad:150, fuel:125, down:true}, look:{ground:['#cfe3ea','#8fa9b8','#54697a'], far:'sun'}},
  {id:'planets', name:'Planeten', desc:'Acht Planeten kreisen um die Sonne. Tippe ihre Namen, dann siehst du sie.', training:true,
   outro:'Jetzt kennst du alle acht Planeten!',
   lesson:16, need:{}, reward:200, record:0, flight:{type:'gallery', set:'planets'}},
  {id:'asteroid', name:'Asteroid', desc:'Du steckst mitten im Asteroidenfeld. Tippe die Wörter, bevor dich die Brocken treffen.',
   lesson:17, need:{engine:2, tank:3, top:'land'}, reward:350, record:80,
   flight:{type:'asteroids', count:5, shields:3}},
  {id:'stars', name:'Sternbilder', desc:'Bevor du weiter hinausfliegst: Lerne den Himmel kennen, damit du dich nicht verirrst.', training:true,
   outro:'Jetzt kennst du acht Sternbilder. Such sie am Abend am Himmel!',
   lesson:19, need:{}, reward:200, record:0, flight:{type:'gallery', set:'stars'}},
  {id:'mars', name:'Mars', desc:'Ein Sandsturm jagt dich über den Mars. Tippe, so fliegst du ihm davon!',
   lesson:20, need:{engine:3, tank:3, top:'heat'}, reward:600, record:120,
   flight:{type:'race', chars:80}},
  {id:'rovers', name:'Rover und Helikopter', desc:'Auf Mond und Mars sind Roboter unterwegs. Lerne sie kennen, vom ersten Rover bis zum Helikopter!', training:true,
   outro:'Jetzt kennst du acht Fahrzeuge für fremde Welten.',
   lesson:21, need:{}, reward:200, record:0, flight:{type:'gallery', set:'rovers'}},
  {id:'suit', name:'Raumanzug', desc:'Ohne Anzug überlebst du draussen keine zwei Minuten. Zieh ihn Teil für Teil an!', training:true,
   outro:'Der Anzug sitzt. Jetzt kennst du jedes Teil!',
   lesson:22, need:{}, reward:200, record:0, flight:{type:'gallery', set:'suit'}},
  {id:'signal', name:'Major Tom meldet sich', desc:'Ein schwaches Signal von weit draussen. Ist das Major Tom? Tippe den Funkspruch.',
   intro:'Major Tom schickt ein Bild zur Erde, doch der Funk rauscht.',
   hello:true,   // der Funkspruch begrüsst den Spieler mit Namen
   lesson:23, need:{engine:3, tank:3, top:'dock'}, reward:400, record:90,
   flight:{type:'radio', chars:90}},
  {id:'rockets', name:'Raketenkunde', desc:'Welche Raketen gibt es wirklich? Das muss ein Major wissen.', training:true,
   outro:'Jetzt kennst du zehn echte Raketen.',
   lesson:25, need:{}, reward:200, record:0, flight:{type:'gallery', set:'rockets'}},
  {id:'europa', name:'Eismond Europa', desc:'Unter dem Eis liegt ein Ozean. Das Feld ist klein, der Tank auch.',
   lesson:26, need:{engine:3, tank:3, top:'land'}, reward:500, record:100,
   flight:{type:'land', gravity:.005, wind:0, pad:84, fuel:80}, look:{ground:['#dff1f7','#b9dde8','#7accd8'], far:'jupiter'}},
  {id:'probes', name:'Raumsonden', desc:'Sonden fliegen dorthin, wo noch nie ein Mensch war. Was ist ihr Ziel?', training:true,
   outro:'Jetzt kennst du neun berühmte Sonden und ihre Ziele.',
   lesson:27, need:{}, reward:250, record:0, flight:{type:'gallery', set:'probes'}},
  {id:'hubble', name:'Bilder von Hubble', desc:'Das Hubble-Teleskop hat Galaxien und Nebel fotografiert. Tippe ihren Namen, dann siehst du sie.', training:true,
   outro:'Diese Bilder sind echt. Alles davon gibt es da draussen wirklich!',
   lesson:28, need:{}, reward:250, record:0, flight:{type:'gallery', set:'hubble'}},
  {id:'titan', name:'Saturnmond Titan', desc:'Dicke Wolken und Wind: Der Hitzeschutzschild schützt dich, landen musst du selber.',
   lesson:29, need:{engine:3, tank:3, top:'heat'}, reward:600, record:120,
   flight:{type:'land', gravity:.006, wind:.0008, pad:120, fuel:95}, look:{ground:['#e8b35c','#c07f33','#7d4a1c'], far:'none'}},
  {id:'dart', name:'Mission DART', desc:'Ein Asteroid soll auf eine neue Bahn. Steuere die Sonde DART mit den Pfeiltasten möglichst genau in die Mitte!',
   outro:'Der Asteroid fliegt auf einer neuen Bahn. Das hat DART im September 2022 wirklich geschafft.',
   lesson:30, need:{engine:3, tank:3, top:'dock'}, reward:600, record:120,
   flight:{type:'impact'}},
  {id:'pioneers', name:'Weltraum-Pioniere', desc:'Wer war zuerst im All? Lerne neun Menschen kennen, die vor dir geflogen sind.', training:true,
   outro:'Jetzt kennst du neun Menschen, die wirklich im All waren.',
   lesson:31, need:{}, reward:250, record:0, flight:{type:'gallery', set:'pioneers'}},
  {id:'saturn', name:'Saturn-Station', desc:'Die Meisterprüfung: vier Stopps und starke Drift bei den Ringen.',
   lesson:32, need:{engine:3, tank:3, top:'dock'}, reward:800, record:150,
   flight:{type:'dock', start:600, stops:[400,220,100,25], fuel:80, drift:.0012}, look:{target:'station', planet:'saturn'}},
  {id:'animals', name:'Tiere im All', desc:'Vor den Menschen flogen Hunde, Affen und eine Katze. Lerne sie kennen!', training:true,
   outro:'Jetzt kennst du sieben tierische Astronauten.',
   lesson:33, need:{}, reward:250, record:0, flight:{type:'gallery', set:'animals'}},
  {id:'deepfield', name:'Das Tiefe Feld', desc:'Richte Hubble auf eine leere Stelle am Himmel und sammle Licht. Ist da wirklich nichts?',
   outro:'Das Bild ist fertig! Fast jeder Fleck ist eine ganze Galaxie.',
   story:['<b>Wie es dazu kam:</b> 1995 richtete Robert Williams, der Chef des Hubble-Instituts, das Teleskop zehn Tage lang auf eine leere Stelle. Manche rieten ihm ab, denn vielleicht wäre gar nichts zu sehen. Es waren rund 3000 Galaxien!',
     '<b>Dieses Bild:</b> 2003 und 2004 schaute Hubble noch genauer hin und sammelte über elf Tage lang Licht. Das Stück Himmel ist winzig, wie ein Sandkorn am ausgestreckten Arm. Darin stecken rund 10000 Galaxien.',
     '<b>Was man lernte:</b> Auch wo es dunkel aussieht, ist das All voller Galaxien. Das Licht der fernsten war rund 13 Milliarden Jahre unterwegs. Wir sehen sie so, wie sie damals waren: jung, klein und oft noch ohne schöne Form.'],
   lesson:34, need:{engine:3, tank:3, top:'dock'}, reward:800, record:150,
   flight:{type:'expose'}},
  {id:'quiz', name:'Abschlussprüfung', desc:'Du siehst ein Bild, aber der Name fehlt. Weisst du noch, wie es heisst?', training:true,
   outro:'Prüfung bestanden! Jetzt kennst du dich im All richtig gut aus.',
   lesson:35, need:{}, reward:400, record:0, flight:{type:'gallery', set:'quiz', quiz:true}},
  {id:'home', name:'Heimflug mit Major Tom', desc:'Das grosse Finale: Hol Major Tom beim Saturn ab und bring ihn in drei Etappen zur Erde.',
   outro:'Major Tom und {name} sind zu Hause, und die Tochter von Major Tom winkt!',
   lesson:37, need:{engine:3, tank:3, top:'heat'}, reward:1000, record:200,
   flight:{type:'home'}},
];

export const FLIGHTS = MISSIONS.filter(m => !m.training);   // ohne Ausbildung
export const missionById = id => MISSIONS.find(m => m.id === id);

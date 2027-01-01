// Missionen in der Reihenfolge, in der sie sich öffnen. Eine neue Mission braucht nur einen Eintrag hier.
//
// lesson: öffnet sich, wenn diese Lektion bestanden ist. So reichen die Missionen bis zum Schluss.
// need:   Mindeststufe für Triebwerk und Tank, dazu der passende Aufsatz (level aus parts.js)
// reward: Credits beim ersten Erfolg, record: Credits, wenn man RECORD_STEP Sekunden schneller ist
//
// flight.type 'dock' (Andocken): start = Abstand in m, stops = Halteabstände (siehe STOPS),
//   drift = seitlicher Schub, der die Kapsel von der Bahn drückt
// flight.type 'land' (Landen): gravity, wind = Kraft pro Schritt, pad = Breite des Landefelds in m
// look: Aussehen, siehe js/games/flight/render-*.js
export const RECORD_STEP = 3;

export const MISSIONS = [
  {id:'satellite', name:'Satellit einfangen', icon:'📡', desc:'Ein Satellit ist defekt. Docke an und bring ihn in Ordnung!',
   lesson:1, need:{engine:1, tank:1, top:'dock'}, reward:100, record:25,
   flight:{type:'dock', start:330, stops:[100], fuel:80, drift:0}, look:{target:'satellite', planet:'earth'}},
  {id:'orbit', name:'Fracht zur ISS', icon:'🛰️', desc:'Die Crew der Internationalen Raumstation wartet auf Essen und Werkzeug.',
   lesson:4, need:{engine:1, tank:2, top:'dock'}, reward:200, record:50,
   flight:{type:'dock', start:420, stops:[220,25], fuel:80, drift:0}, look:{target:'station', planet:'earth'}},
  {id:'telescope', name:'Weltraum-Teleskop', icon:'🔭', desc:'Das Teleskop braucht eine neue Kamera. Achtung, du driftest leicht ab!',
   lesson:7, need:{engine:2, tank:2, top:'dock'}, reward:250, record:60,
   flight:{type:'dock', start:420, stops:[220,100,25], fuel:80, drift:.0008}, look:{target:'telescope', planet:'earth'}},
  {id:'moon', name:'Mondlandung', icon:'🌙', desc:'Lande wie die Apollo-Astronauten auf dem Mond!',
   lesson:10, need:{engine:2, tank:2, top:'land'}, reward:500, record:100,
   flight:{type:'land', gravity:.006, wind:0, pad:130, fuel:90}, look:{ground:['#bbbbbb','#999999','#555555'], sky:'#03080f', far:'🌍'}},
  {id:'farside', name:'Mond-Rückseite', icon:'🌑', desc:'Hier war noch fast niemand. Das Landefeld ist kleiner.',
   lesson:13, need:{engine:2, tank:3, top:'land'}, reward:300, record:75,
   flight:{type:'land', gravity:.006, wind:0, pad:100, fuel:90}, look:{ground:['#8d93a8','#656b80','#34384a'], sky:'#02040a', far:'✨'}},
  {id:'asteroid', name:'Asteroid', icon:'☄️', desc:'Ein Asteroid zieht dich kaum an. Hier musst du mit ↓ nachhelfen.',
   lesson:17, need:{engine:2, tank:3, top:'land'}, reward:350, record:80,
   flight:{type:'land', gravity:.0015, wind:0, pad:130, fuel:110, down:true}, look:{ground:['#b08a68','#806046','#453224'], sky:'#05060f', far:'☀️'}},
  {id:'mars', name:'Mars', icon:'🔴', desc:'Der Mars zieht stärker als der Mond, und es weht Wind.',
   lesson:20, need:{engine:3, tank:3, top:'heat'}, reward:600, record:120,
   flight:{type:'land', gravity:.009, wind:.0012, pad:130, fuel:100}, look:{ground:['#e0895a','#b9582f','#6b2c17'], sky:'#3a1a14', far:'🌍'}},
  {id:'europa', name:'Eismond Europa', icon:'🧊', desc:'Unter dem Eis liegt ein Ozean. Das Feld ist klein, der Tank auch.',
   lesson:27, need:{engine:3, tank:3, top:'land'}, reward:500, record:100,
   flight:{type:'land', gravity:.005, wind:0, pad:84, fuel:80}, look:{ground:['#e6f6ff','#a9d3ea','#4f7f9e'], sky:'#061225', far:'🟠'}},
  {id:'saturn', name:'Saturn-Station', icon:'🪐', desc:'Die Meisterprüfung: vier Stopps und starke Drift bei den Ringen.',
   lesson:32, need:{engine:3, tank:3, top:'dock'}, reward:800, record:150,
   flight:{type:'dock', start:600, stops:[400,220,100,25], fuel:80, drift:.0012}, look:{target:'station', planet:'saturn'}},
];

export const missionById = id => MISSIONS.find(m => m.id === id);

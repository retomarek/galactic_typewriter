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
// Tippspiele (js/games/typed/): 'radio' (Funkspruch) und 'race' (Wettflug) mit chars = Länge des Texts,
//   'asteroids' (Asteroidenfeld) mit count = grosse Brocken, shields = erlaubte Treffer
// look: Aussehen, siehe js/games/flight/render-*.js
export const RECORD_STEP = 3;

export const MISSIONS = [
  {id:'satellite', name:'Satellit einfangen', desc:'Ein Satellit ist defekt. Docke an und bring ihn in Ordnung!',
   lesson:1, need:{engine:1, tank:1, top:'dock'}, reward:100, record:25,
   flight:{type:'dock', start:330, stops:[100], fuel:80, drift:0}, look:{target:'satellite', planet:'earth'}},
  {id:'orbit', name:'Fracht zur ISS', desc:'Die Crew der Internationalen Raumstation wartet auf Essen und Werkzeug.',
   lesson:4, need:{engine:1, tank:2, top:'dock'}, reward:200, record:50,
   flight:{type:'dock', start:420, stops:[220,25], fuel:80, drift:0}, look:{target:'station', planet:'earth'}},
  {id:'telescope', name:'Weltraum-Teleskop', desc:'Ein Bild aus dem All kommt verrauscht an. Tippe den Funkspruch, dann wird es klar.',
   lesson:7, need:{engine:2, tank:2, top:'dock'}, reward:250, record:60,
   flight:{type:'radio', chars:75}},
  {id:'moon', name:'Mondlandung', desc:'Lande wie die Apollo-Astronauten auf dem Mond!',
   lesson:10, need:{engine:2, tank:2, top:'land'}, reward:500, record:100,
   flight:{type:'land', gravity:.006, wind:0, pad:130, fuel:90}, look:{ground:['#d9dcd6','#b5bab3','#8d928c'], far:'earth'}},
  {id:'farside', name:'Mond-Rückseite', desc:'Hier war noch fast niemand. Das Landefeld ist kleiner.',
   lesson:13, need:{engine:2, tank:3, top:'land'}, reward:300, record:75,
   flight:{type:'land', gravity:.006, wind:0, pad:100, fuel:90}, look:{ground:['#8d95a3','#6b7382','#4b5261'], far:'none'}},
  {id:'asteroid', name:'Asteroid', desc:'Du steckst mitten im Asteroidenfeld. Tippe die Wörter, bevor dich die Brocken treffen.',
   lesson:17, need:{engine:2, tank:3, top:'land'}, reward:350, record:80,
   flight:{type:'asteroids', count:5, shields:3}},
  {id:'mars', name:'Mars', desc:'Ein Sandsturm jagt dich über den Mars. Tippe, so fliegst du ihm davon!',
   lesson:20, need:{engine:3, tank:3, top:'heat'}, reward:600, record:120,
   flight:{type:'race', chars:80}},
  {id:'europa', name:'Eismond Europa', desc:'Unter dem Eis liegt ein Ozean. Das Feld ist klein, der Tank auch.',
   lesson:27, need:{engine:3, tank:3, top:'land'}, reward:500, record:100,
   flight:{type:'land', gravity:.005, wind:0, pad:84, fuel:80}, look:{ground:['#dff1f7','#b9dde8','#7accd8'], far:'jupiter'}},
  {id:'saturn', name:'Saturn-Station', desc:'Die Meisterprüfung: vier Stopps und starke Drift bei den Ringen.',
   lesson:32, need:{engine:3, tank:3, top:'dock'}, reward:800, record:150,
   flight:{type:'dock', start:600, stops:[400,220,100,25], fuel:80, drift:.0012}, look:{target:'station', planet:'saturn'}},
];

export const missionById = id => MISSIONS.find(m => m.id === id);

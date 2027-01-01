// Die Rakete hat drei Plätze. Jedes Teil kauft man nur einmal.
// \u00ad im Namen ist eine Trennstelle, falls der Platz nicht reicht.
// level: bei Triebwerk und Tank die Stufe, beim Aufsatz die Art (dock, land, heat).
export const SLOTS = [
  {id:'top', name:'Aufsatz'},
  {id:'tank', name:'Tank'},
  {id:'engine', name:'Triebwerk'},
];

export const PARTS = [
  {id:'engine_small', slot:'engine', level:1, name:'Mini-Triebwerk', price:80, desc:'Reicht für Flüge nahe bei der Erde.'},
  {id:'engine_medium', slot:'engine', level:2, name:'Raketen-Triebwerk', price:280, desc:'Stark genug für den Mond.'},
  {id:'engine_large', slot:'engine', level:3, name:'Booster-Triebwerk', price:650, desc:'Das stärkste. Damit fliegst du zu anderen Planeten.'},
  {id:'tank_small', slot:'tank', level:1, name:'Kleiner Tank', price:50, desc:'Für kurze Flüge.'},
  {id:'tank_medium', slot:'tank', level:2, name:'Mittlerer Tank', price:130, desc:'Für den Flug bis zum Mond.'},
  {id:'tank_large', slot:'tank', level:3, name:'Grosser Tank', price:320, desc:'Für die ganz weiten Reisen.'},
  {id:'payload_capsule', slot:'top', level:'dock', name:'Raumkapsel', price:100, desc:'Damit dockst du im All an.'},
  {id:'lander_module', slot:'top', level:'land', name:'Landefähre', price:400, desc:'Damit landest du auf Monden und Asteroiden. Beim Start schützt sie eine Hülle.'},
  {id:'heat_lander', slot:'top', level:'heat', name:'Kapsel mit Hitzeschutz\u00adschild', price:900, desc:'Der Schild unten hält die Hitze aus, wenn du durch eine Lufthülle fliegst.'},
];

export const partById = id => PARTS.find(p => p.id === id);

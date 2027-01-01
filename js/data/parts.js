// Die Rakete hat drei Plätze. Jedes Teil kauft man nur einmal.
// level: bei Triebwerk und Tank die Stufe, beim Aufsatz die Art (dock, land, heat).
export const SLOTS = [
  {id:'top', name:'Aufsatz', icon:'🛰️'},
  {id:'tank', name:'Tank', icon:'🛢️'},
  {id:'engine', name:'Triebwerk', icon:'🔥'},
];

export const PARTS = [
  {id:'engine_small', slot:'engine', level:1, name:'Mini-Triebwerk', price:100, desc:'Reicht für Flüge nahe bei der Erde.',
   icon:`<svg viewBox="0 0 32 40" width="1.3em" height="1.6em" style="vertical-align:middle"><rect x="10" y="2" width="12" height="16" rx="3" fill="#8899aa"/><path d="M8 18h16l-2 12H10z" fill="#667788"/><path d="M12 30l4 6 4-6" fill="#ff8800"/></svg>`},
  {id:'engine_medium', slot:'engine', level:2, name:'Raketen-Triebwerk', price:280, desc:'Stark genug für den Mond.',
   icon:`<svg viewBox="0 0 32 40" width="1.3em" height="1.6em" style="vertical-align:middle"><rect x="8" y="1" width="16" height="18" rx="3" fill="#8899aa"/><circle cx="16" cy="10" r="4" fill="#667788"/><path d="M6 19h20l-3 12H9z" fill="#667788"/><path d="M10 31l6 8 6-8" fill="#ff6600"/></svg>`},
  {id:'engine_large', slot:'engine', level:3, name:'Booster-Triebwerk', price:650, desc:'Das stärkste. Damit fliegst du zu anderen Planeten.',
   icon:`<svg viewBox="0 0 32 40" width="1.3em" height="1.6em" style="vertical-align:middle"><rect x="6" y="0" width="20" height="18" rx="4" fill="#8899aa"/><circle cx="16" cy="9" r="5" fill="#667788"/><path d="M4 18h24l-4 13H8z" fill="#667788"/><path d="M9 31l7 9 7-9" fill="#ff4400"/><path d="M4 31l4 5 3-5" fill="#ff8800" opacity=".8"/><path d="M21 31l3 5 4-5" fill="#ff8800" opacity=".8"/></svg>`},
  {id:'tank_small', slot:'tank', level:1, name:'Kleiner Tank', price:50, desc:'Für kurze Flüge.',
   icon:`<svg viewBox="0 0 32 32" width="1.3em" height="1.3em" style="vertical-align:middle"><rect x="10" y="4" width="12" height="24" rx="6" fill="#4a90d9"/><line x1="10" y1="10" x2="22" y2="10" stroke="#3a7bc8" stroke-width="1"/><line x1="10" y1="22" x2="22" y2="22" stroke="#3a7bc8" stroke-width="1"/></svg>`},
  {id:'tank_medium', slot:'tank', level:2, name:'Mittlerer Tank', price:130, desc:'Für den Flug bis zum Mond.',
   icon:`<svg viewBox="0 0 32 32" width="1.3em" height="1.3em" style="vertical-align:middle"><rect x="7" y="3" width="18" height="26" rx="7" fill="#4a90d9"/><line x1="7" y1="10" x2="25" y2="10" stroke="#3a7bc8" stroke-width="1"/><line x1="7" y1="16" x2="25" y2="16" stroke="#3a7bc8" stroke-width=".7" opacity=".5"/><line x1="7" y1="22" x2="25" y2="22" stroke="#3a7bc8" stroke-width="1"/></svg>`},
  {id:'tank_large', slot:'tank', level:3, name:'Grosser Tank', price:320, desc:'Für die ganz weiten Reisen.',
   icon:`<svg viewBox="0 0 32 32" width="1.3em" height="1.3em" style="vertical-align:middle"><rect x="5" y="2" width="22" height="28" rx="8" fill="#4a90d9"/><line x1="5" y1="9" x2="27" y2="9" stroke="#3a7bc8" stroke-width="1"/><line x1="5" y1="16" x2="27" y2="16" stroke="#3a7bc8" stroke-width=".7" opacity=".5"/><line x1="5" y1="23" x2="27" y2="23" stroke="#3a7bc8" stroke-width="1"/></svg>`},
  {id:'payload_capsule', slot:'top', level:'dock', name:'Raumkapsel', price:200, desc:'Damit dockst du im All an.',
   icon:`<svg viewBox="0 0 32 36" width="1.3em" height="1.5em" style="vertical-align:middle"><path d="M16 1L9 14v14a5 5 0 005 5h4a5 5 0 005-5V14z" fill="#c0c8d0"/><ellipse cx="16" cy="20" rx="3.5" ry="4" fill="#4ad" opacity=".7"/></svg>`},
  {id:'lander_module', slot:'top', level:'land', name:'Landefähre', price:400, desc:'Damit landest du auf Monden und Asteroiden.',
   icon:`<svg viewBox="0 0 32 32" width="1.3em" height="1.3em" style="vertical-align:middle"><rect x="10" y="6" width="12" height="14" rx="3" fill="#d4aa00"/><ellipse cx="16" cy="12" rx="3" ry="3.5" fill="#332200" opacity=".4"/><path d="M10 20l-5 8h4l3-5" fill="#b09000" stroke="#998200" stroke-width=".5"/><path d="M22 20l5 8h-4l-3-5" fill="#b09000" stroke="#998200" stroke-width=".5"/><circle cx="4" cy="29" r="2" fill="#888"/><circle cx="28" cy="29" r="2" fill="#888"/></svg>`},
  {id:'heat_lander', slot:'top', level:'heat', name:'Hitzeschild-Fähre', price:900, desc:'Hält die Hitze beim Mars aus.',
   icon:`<svg viewBox="0 0 32 32" width="1.3em" height="1.3em" style="vertical-align:middle"><rect x="10" y="6" width="12" height="14" rx="3" fill="#e0562e"/><ellipse cx="16" cy="12" rx="3" ry="3.5" fill="#332200" opacity=".4"/><path d="M10 20l-5 8h4l3-5" fill="#a83a18" stroke="#7d2a10" stroke-width=".5"/><path d="M22 20l5 8h-4l-3-5" fill="#a83a18" stroke="#7d2a10" stroke-width=".5"/><circle cx="4" cy="29" r="2" fill="#888"/><circle cx="28" cy="29" r="2" fill="#888"/></svg>`},
];

export const partById = id => PARTS.find(p => p.id === id);

// Der Spieler als Astronaut: «Major Andri». Namen ungeprüft, für HTML also noch esc() anwenden.
export function major(name=''){
  const n = name.trim();
  if(!n || /^Spieler \d+$/.test(n)) return 'Major';   // Platzhalter, niemand heisst so
  return /^major\b/i.test(n) ? n : `Major ${n}`;
}

// Zum Abtippen: nur Buchstaben, die auf der Tastatur gelernt sind. Aus «zoé-lia» wird «Major Zoe Lia».
export function majorTyped(name='', variant='ch'){
  const n = [...major(name).normalize('NFC')].map(c => /[a-zäöü]/i.test(c) ? c : c==='ß' ? (variant==='de'?'ß':'ss') : /\p{L}/u.test(c) ? c.normalize('NFD').replace(/[^a-z]/gi,'') : ' ').join('');
  return n.split(' ').filter(Boolean).map(w => w[0].toUpperCase()+w.slice(1)).join(' ');
}

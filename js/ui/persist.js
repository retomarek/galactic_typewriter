// Bittet den Browser, den Spielstand nicht von selbst aufzuräumen. Manche Browser (Firefox) fragen dafür nach.
// Wer dort Nein sagt, kann trotzdem spielen und es auf der Startseite nochmals wählen.
import { $, onAction, toast } from './dom.js';

export const askPersist = async () => {
  try { return await navigator.storage.persist(); } catch(e){ return false; }
};

// Auf der Startseite: Knopf nur zeigen, solange der Browser nicht zugestimmt hat
export async function showPersist(){
  if(!navigator.storage?.persist) return;
  let ok = false;
  try { ok = await navigator.storage.persisted(); } catch(e){ /* gesperrt */ }
  const box = $('#persist');
  if(box) box.hidden = ok;
}

onAction('persist', async () => {
  const ok = await askPersist();
  if(ok) toast('✅ Dein Browser behält den Spielstand jetzt dauerhaft.');
  const help = $('#persist-help');
  if(help) help.hidden = ok;
  showPersist();
});

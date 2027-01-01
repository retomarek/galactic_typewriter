// Aufklappmenüs (<details class="player-menu">) verhalten sich wie gewohnt: Sie schliessen beim Klick daneben,
// nach einer Auswahl, mit Esc, beim Weitertabben und wenn ein anderes aufgeht.
const MENU = 'details.player-menu';
const close = except => document.querySelectorAll(`${MENU}[open]`).forEach(m => { if(m!==except) m.open = false; });

// Beim Drücken statt beim Loslassen, sonst stört ein Klick, der den Bildschirm wechselt
document.addEventListener('pointerdown', e => close(e.target.closest(MENU)));
document.addEventListener('click', e => { const menu = e.target.closest(MENU); if(menu && !e.target.closest('summary')) menu.open = false; });
document.addEventListener('focusin', e => close(e.target.closest(MENU)));

document.addEventListener('keydown', e => {
  if(e.key!=='Escape') return;
  const menu = document.querySelector(`${MENU}[open]`);
  if(menu){ menu.open = false; menu.querySelector('summary').focus(); }
  else if(document.querySelector('#screen-home.active')) document.querySelector('[data-action=cancel-new]')?.click();
});

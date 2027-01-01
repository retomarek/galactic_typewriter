import { initGame, game, syncFromOtherTab } from './core/game.js';
import { show, refresh, currentScreen, onAction, starfield } from './ui/dom.js';
import './screens/home.js';
import './screens/map.js';
import './screens/lesson.js';
import './screens/result.js';
import './screens/shop.js';
import './screens/workshop.js';
import './screens/mission.js';
import './screens/play.js';

onAction('go', ({to}) => show(to));

addEventListener('storage', e => {
  if(!e.newValue || !syncFromOtherTab(e.key)) return;
  const now = currentScreen();
  if(!game.player && now!=='home') show('home');
  else if(['map','shop','workshop','mission'].includes(now) || now==='home' && !document.querySelector('#new-player')) refresh();
});

initGame();
starfield();
show(game.test ? 'map' : 'home');
// Der Browser soll den Spielstand nicht von selbst aufräumen
navigator.storage?.persist?.();

import { initGame, game } from './core/game.js';
import { show, onAction, starfield } from './ui/dom.js';
import './screens/home.js';
import './screens/map.js';
import './screens/lesson.js';
import './screens/result.js';
import './screens/shop.js';
import './screens/workshop.js';
import './screens/mission.js';
import './screens/play.js';

onAction('go', ({to}) => show(to));

initGame();
starfield();
show(game.test ? 'map' : 'home');
// Der Browser soll den Spielstand nicht von selbst aufräumen
navigator.storage?.persist?.();

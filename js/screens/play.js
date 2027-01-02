// Vollbild-Bildschirm für alles auf der Leinwand: Start, Flug und Space Typer
import { $, addScreen, onAction, show } from '../ui/dom.js';
import { LaunchAnimator } from '../games/launch.js';
import { FlightGame } from '../games/flight/game.js';
import { TypedGame } from '../games/typed/game.js';
import { GalleryGame } from '../games/typed/gallery.js';
import { DartGame } from '../games/dart/game.js';
import { SpaceTyper } from '../games/space-typer.js';

let flight = null, skip = null;

function stopAll(){
  LaunchAnimator.stop();
  SpaceTyper.stop();
  flight?.stop();
  flight = skip = null;
}
function fly(mission, briefing){
  LaunchAnimator.stop();
  skip = null;
  flight?.stop();
  flight = new (['dock','land'].includes(mission.flight.type) ? FlightGame : mission.flight.type==='impact' ? DartGame : mission.training ? GalleryGame : TypedGame)(mission, briefing);
}

export const currentFlight = () => flight;   // für die Tests

addScreen('play', {
  render({mission, lessonId, again}){
    stopAll();
    if(lessonId) return SpaceTyper.start(lessonId, () => show('result'));
    if(again || mission.training) return fly(mission, !again);   // die Ausbildung findet am Boden statt
    $('#play-ui').innerHTML = `<div id="launch-status" class="launch-status"></div>
      <button class="btn btn-secondary btn-sm skip" data-action="skip-launch">Überspringen (Enter)</button>`;
    skip = () => fly(mission, true);
    LaunchAnimator.start(mission, skip);
  },
  leave(){ stopAll(); $('#play-ui').innerHTML = ''; },
});

onAction('skip-launch', () => skip?.());
onAction('quit-typer', () => SpaceTyper.quit());
document.addEventListener('keydown', e => {
  if(skip && e.key==='Enter'){ e.preventDefault(); e.stopImmediatePropagation(); if(!e.repeat) skip(); }
});

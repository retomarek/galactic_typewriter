// Wie schnell der Space Typer ist: nach dem üblichen Tempo des Kindes (Wörter pro Minute, siehe typicalPace) und der Runde. Ohne DOM.
// Bei 8 W/min ist es das Grundtempo. Wer schneller tippt, startet schneller, aber nicht im gleichen Verhältnis, damit es machbar bleibt.
export function typerLevel(pace, round){
  const quick = Math.max(1,pace/8)**.6;
  return {
    speed: (.5+round*.08)*quick,                              // Einheiten der Leinwand pro 16 ms
    interval: Math.max(700, (2350-round*150)/quick),          // ms bis zum nächsten Schiff
    ships: Math.min(4, 2+Math.floor(round/3)),   // so viele gleichzeitig
  };
}

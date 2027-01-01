// Leinwand scharf auf jedem Bildschirm und im gleichen Massstab wie die übrige Oberfläche (Schriftgrösse von <html>).
// Gezeichnet wird in Einheiten, die bei normaler Grösse Pixeln entsprechen.
export function fitCanvas(canvas){
  const scale = parseFloat(getComputedStyle(document.documentElement).fontSize)/16, dpr = window.devicePixelRatio||1;
  canvas.width = Math.round(innerWidth*dpr);
  canvas.height = Math.round(innerHeight*dpr);
  canvas.getContext('2d').setTransform(dpr*scale,0,0,dpr*scale,0,0);
  return {W:innerWidth/scale, H:innerHeight/scale};
}

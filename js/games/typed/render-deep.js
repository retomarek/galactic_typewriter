// Das Tiefe Feld: Das Foto wird beim Tippen belichtet. Zuerst kommen nur die hellsten Punkte durch, dann immer schwächere, dazu das Rauschen der Kamera.
import { sky } from './render.js';

const W = 1120, H = 840;

export function loadExposure(g){
  const img = new Image();
  img.onload = () => {
    const canvas = Object.assign(document.createElement('canvas'),{width:W,height:H}), c = canvas.getContext('2d',{willReadFrequently:true});
    c.drawImage(img,0,0,W,H);
    const full = c.getImageData(0,0,W,H).data;
    g.exposure = {canvas, c, full, out:c.createImageData(W,H), grain:Uint8Array.from({length:4099}, () => Math.random()**3*255), shown:-1};
  };
  img.src = 'assets/bilder/tiefesfeld.webp';
}
function expose(e, p){
  const limit = .8*(1-p)**1.7, light = new Uint8ClampedArray(256), noise = 46*Math.min(1,p*6)*(1-p)**1.5/255, {full, grain} = e, out = e.out.data;
  for(let v=0; v<256; v++) light[v] = 255*Math.min(1,p*5)*Math.max(0,v/255-limit)/(1-limit);
  const from = Math.floor(Math.random()*4099);
  for(let i=0,n=from; i<full.length; i+=4,n++){
    const k = grain[(n*7)%4099]*noise;
    out[i] = light[full[i]]+k; out[i+1] = light[full[i+1]]+k; out[i+2] = light[full[i+2]]+k*1.3; out[i+3] = 255;
  }
  e.c.putImageData(e.out,0,0);
}
export function renderExpose(c, g){
  const s = g.sim, top = g.top+16, bottom = g.floor-16, h = Math.min(bottom-top,(g.W-120)*.75), w = h*4/3, e = g.exposure;
  const x = (g.W-w)/2+g.aside*Math.max(0,(g.W-w)/2-32), y = top+(bottom-top-h)/2;
  sky(c,g);
  if(e && e.shown!==s.pos){ e.shown = s.pos; expose(e,s.progress); }
  c.save(); c.beginPath(); c.roundRect(x,y,w,h,14); c.clip();
  c.fillStyle = '#000'; c.fillRect(x,y,w,h);
  if(e) c.drawImage(e.canvas,x,y,w,h);
  c.restore();
  // Sucher, bis das Bild fertig ist
  if(!s.over){
    c.strokeStyle = 'rgba(245,246,248,.6)'; c.lineWidth = 2;
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){ const q = x+18+a*(w-36), r = y+18+b*(h-36), i = a?-1:1, j = b?-1:1; c.beginPath(); c.moveTo(q+i*26,r); c.lineTo(q,r); c.lineTo(q,r+j*26); c.stroke(); }
  }
}

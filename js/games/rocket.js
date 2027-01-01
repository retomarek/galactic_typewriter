// Die Rakete auf der Leinwand: für Startanimation und Space Typer. Höhe bei scale 1: rund 90 px.
export function drawRocket(c, x, y, scale, {angle=0, flame=false}={}){
  const shape = (color, ...pts) => { c.fillStyle = color; c.beginPath(); pts.forEach(([a,b]) => c.lineTo(a,b)); c.fill(); };
  c.save(); c.translate(x,y); c.rotate(angle); c.scale(scale,scale);
  if(flame){
    const h = 52+Math.random()*16;
    shape('#ff4b12',[-10,30],[10,30],[0,h]); shape('#ffc21a',[-5,30],[5,30],[0,h*.75]);
  }
  shape('#ff4b12',[-13,2],[-27,32],[-10,28]); shape('#ff4b12',[13,2],[27,32],[10,28]);
  c.fillStyle = '#eef0eb'; c.beginPath(); c.moveTo(0,-50); c.bezierCurveTo(14,-34,16,-12,13,28); c.lineTo(-13,28); c.bezierCurveTo(-16,-12,-14,-34,0,-50); c.fill();
  c.fillStyle = '#ff4b12'; c.beginPath(); c.moveTo(0,-50); c.quadraticCurveTo(9,-40,12,-27); c.lineTo(-12,-27); c.quadraticCurveTo(-9,-40,0,-50); c.fill();
  c.fillStyle = '#17191c'; c.beginPath(); c.arc(0,-10,6.5,0,7); c.fill();
  c.fillStyle = '#7accd8'; c.beginPath(); c.arc(0,-10,4,0,7); c.fill();
  c.fillStyle = '#17191c'; c.fillRect(-13,12,26,4); c.fillRect(-9,28,18,4);
  c.restore();
}

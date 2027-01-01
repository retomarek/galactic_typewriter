import { FINGER_MAP } from '../data/keyboard.js';

export function renderHandSVG(side, highlightFingers, showKeys=true){
  const isLeft = side==='left';
  const leftColors = {lp:'#ff8a80',lr:'#ffb74d',lm:'#fff176',li:'#69f0ae'};
  const rightColors = {rp:'#ff8a65',rr:'#f48fb1',rm:'#b39ddb',ri:'#4dd0e1'};
  const colors = isLeft ? leftColors : rightColors;
  const dim = '#2a3a4a';
  function fc(code){
    if(code==='thumb') return highlightFingers && highlightFingers.includes('thumb') ? '#ffffff' : '#e8b896';
    if(!highlightFingers) return colors[code];
    return highlightFingers.includes(code) ? colors[code] : dim;
  }
  const W=160, H=220, fw=24, rx=12; // finger width, radius
  // Finger positions: [code, x, tipY, baseY]
  // Left hand: pinky(left) → index(right), thumb goes right-down
  // Right hand: index(left) → pinky(right), thumb goes left-down
  const leftFingers = [
    ['lp', 12, 68, 125],  // pinky
    ['lr', 39, 42, 125],  // ring
    ['lm', 66, 26, 125],  // middle
    ['li', 93, 38, 125],  // index
  ];
  const rightFingers = [
    ['ri', 43, 38, 125],  // index
    ['rm', 70, 26, 125],  // middle
    ['rr', 97, 42, 125],  // ring
    ['rp',124, 68, 125],  // pinky
  ];
  const fingers = isLeft ? leftFingers : rightFingers;

  // Key labels per finger (each line separate)
  const leftLabels = {
    lp:['Q','A','Y'], lr:['W','S','X'], lm:['E','D','C'], li:['R T','F G','V B']
  };
  const rightLabels = {
    ri:['Z U','H J','N M'], rm:['I','K',','], rr:['O','L','.'], rp:['P Ü','Ö Ä','−']
  };
  const labels = isLeft ? leftLabels : rightLabels;

  let svg = `<svg viewBox="0 0 ${W} ${H}" width="150" height="206">`;

  // Palm
  if(isLeft){
    // Palm with thumb bump on right side
    svg+=`<path d="M16,125 C6,125 2,135 2,150 L2,180 C2,200 14,210 32,210 L118,210 C130,210 136,200 136,185 L136,125 Z" fill="#e8b896" stroke="#c89878" stroke-width="1.5"/>`;
    // Thumb: from right-mid of palm, going right and slightly down
    svg+=`<path d="M126,155 C130,148 140,140 152,138 C160,137 164,142 164,150 C164,158 158,166 148,168 C138,170 130,168 126,165 Z" fill="${fc('thumb')}" stroke="#0003" stroke-width="1"/>`;
  } else {
    // Palm with thumb bump on left side
    svg+=`<path d="M24,125 C24,125 ${W-2},125 ${W-2},125 L${W-2},185 C${W-2},200 ${W-12},210 ${W-30},210 L42,210 C28,210 24,200 24,180 L24,150 C24,135 24,125 24,125 Z" fill="#e8b896" stroke="#c89878" stroke-width="1.5"/>`;
    // Thumb: from left-mid of palm, going left and slightly down
    svg+=`<path d="M34,155 C30,148 20,140 8,138 C0,137 -4,142 -4,150 C-4,158 2,166 12,168 C22,170 30,168 34,165 Z" fill="${fc('thumb')}" stroke="#0003" stroke-width="1"/>`;
  }

  // Fingers + labels
  fingers.forEach(([code, x, tipY, baseY])=>{
    const h = baseY - tipY;
    svg+=`<rect x="${x}" y="${tipY}" width="${fw}" height="${h}" rx="${rx}" fill="${fc(code)}" stroke="#0003" stroke-width="1"/>`;
    // Labels: vertically stacked, centered on finger
    const cx = x + fw/2;
    const lines = showKeys ? labels[code] || [] : [];
    const startY = tipY + 16;
    const lineH = 13;
    lines.forEach((txt,i)=>{
      svg+=`<text x="${cx}" y="${startY + i*lineH}" text-anchor="middle" fill="${fc(code)===dim?'#cfe0f5':'#04101f'}" font-size="10" font-weight="800" font-family="Nunito,sans-serif">${txt}</text>`;
    });
  });

  // L / R label on palm
  const labelX = isLeft ? 72 : 88;
  svg+=`<text x="${labelX}" y="185" text-anchor="middle" fill="#543" font-weight="900" font-size="32" font-family="Orbitron,sans-serif">${isLeft?'L':'R'}</text>`;
  svg+=`</svg>`;
  return svg;
}

export function renderHandDiagram(lesson){
  const isNumpad = !!lesson.useNumpad;

  if(isNumpad){
    const W=160, H=220, fw=24, rx=12;
    return `<div class="hands-wrap">
      <div class="hand-diagram">
        <div class="hand-label">Rechte Hand – Nummernblock</div>
        <svg viewBox="0 0 ${W} ${H}" width="150" height="206">
          <!-- Palm -->
          <path d="M24,125 C24,125 ${W-2},125 ${W-2},125 L${W-2},185 C${W-2},200 ${W-12},210 ${W-30},210 L42,210 C28,210 24,200 24,180 L24,150 C24,135 24,125 24,125 Z" fill="#e8b896" stroke="#c89878" stroke-width="1.5"/>
          <!-- Thumb (dimmed, from left side of palm) -->
          <path d="M34,155 C30,148 20,140 8,138 C0,137 -4,142 -4,150 C-4,158 2,166 12,168 C22,170 30,168 34,165 Z" fill="#2a3a4a" stroke="#0003" stroke-width="1"/>
          <!-- Index (ri) - 7,4,1 -->
          <rect x="43" y="38" width="${fw}" height="87" rx="${rx}" fill="#4dd0e1" stroke="#0003" stroke-width="1"/>
          <!-- Middle (rm) - 8,5●,2,0 -->
          <rect x="70" y="26" width="${fw}" height="99" rx="${rx}" fill="#b39ddb" stroke="#0003" stroke-width="1"/>
          <!-- Ring (rr) - 9,6,3,. -->
          <rect x="97" y="42" width="${fw}" height="83" rx="${rx}" fill="#f48fb1" stroke="#0003" stroke-width="1"/>
          <!-- Pinky (dimmed) -->
          <rect x="124" y="68" width="${fw}" height="57" rx="${rx}" fill="#2a3a4a" stroke="#0003" stroke-width="1"/>
          <!-- R label -->
          <text x="88" y="185" text-anchor="middle" fill="#543" font-weight="900" font-size="32" font-family="Orbitron,sans-serif">R</text>
          <!-- Numpad labels on fingers -->
          <text x="55" y="58" text-anchor="middle" fill="#000a" font-size="11" font-weight="800" font-family="Nunito,sans-serif">7</text>
          <text x="55" y="72" text-anchor="middle" fill="#000a" font-size="11" font-weight="800" font-family="Nunito,sans-serif">4</text>
          <text x="55" y="86" text-anchor="middle" fill="#000a" font-size="11" font-weight="800" font-family="Nunito,sans-serif">1</text>
          <text x="82" y="46" text-anchor="middle" fill="#000a" font-size="11" font-weight="800" font-family="Nunito,sans-serif">8</text>
          <text x="82" y="60" text-anchor="middle" fill="#000a" font-size="11" font-weight="800" font-family="Nunito,sans-serif">5 ●</text>
          <text x="82" y="74" text-anchor="middle" fill="#000a" font-size="11" font-weight="800" font-family="Nunito,sans-serif">2</text>
          <text x="82" y="88" text-anchor="middle" fill="#000a" font-size="11" font-weight="800" font-family="Nunito,sans-serif">0</text>
          <text x="109" y="62" text-anchor="middle" fill="#000a" font-size="11" font-weight="800" font-family="Nunito,sans-serif">9</text>
          <text x="109" y="76" text-anchor="middle" fill="#000a" font-size="11" font-weight="800" font-family="Nunito,sans-serif">6</text>
          <text x="109" y="90" text-anchor="middle" fill="#000a" font-size="11" font-weight="800" font-family="Nunito,sans-serif">3</text>
          <text x="109" y="104" text-anchor="middle" fill="#000a" font-size="11" font-weight="800" font-family="Nunito,sans-serif">.</text>
        </svg>
      </div>
    </div>`;
  }

  // Determine which fingers to highlight based on newKeys
  let hlLeft=null, hlRight=null;
  if(lesson.newKeys && lesson.newKeys.length>0){
    hlLeft=[]; hlRight=[];
    lesson.newKeys.forEach(k=>{
      if(k===' '){ hlLeft.push('thumb'); hlRight.push('thumb'); return; }
      const f = FINGER_MAP[k.toLowerCase()];
      if(f && f.startsWith('l') && !hlLeft.includes(f)) hlLeft.push(f);
      if(f && f.startsWith('r') && !hlRight.includes(f)) hlRight.push(f);
    });
    // If no keys for a hand, show all dimmed → pass empty array
  } else {
    hlLeft=null; hlRight=null; // null = show all colored
  }

  return `<div class="hands-wrap">
    <div class="hand-diagram">
      <div class="hand-label">Linke Hand</div>
      ${renderHandSVG('left', hlLeft)}
    </div>
    <div class="hand-diagram">
      <div class="hand-label">Rechte Hand</div>
      ${renderHandSVG('right', hlRight)}
    </div>
  </div>`;
}

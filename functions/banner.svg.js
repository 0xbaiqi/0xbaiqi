export async function onRequest() {
  return new Response(generateSVG(), {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'no-cache, no-store',
      'Access-Control-Allow-Origin': '*',
    }
  });
}

function generateSVG() {
  const W = 800, H = 200;
  const nodes = [
    {x:60,  y:60,  r:3.2, c:'#58a6ff', d:0},
    {x:160, y:110, r:2.8, c:'#3fb950', d:0.3},
    {x:240, y:45,  r:3.5, c:'#d2a8ff', d:0.6},
    {x:330, y:130, r:2.5, c:'#f78166', d:0.9},
    {x:400, y:55,  r:3.8, c:'#58a6ff', d:1.2},
    {x:480, y:140, r:2.9, c:'#3fb950', d:0.4},
    {x:550, y:70,  r:3.1, c:'#ffa657', d:0.8},
    {x:620, y:120, r:2.6, c:'#d2a8ff', d:1.5},
    {x:700, y:50,  r:3.4, c:'#56d364', d:0.2},
    {x:760, y:140, r:2.7, c:'#58a6ff', d:1.0},
    {x:120, y:160, r:2.3, c:'#ffa657', d:1.8},
    {x:290, y:170, r:2.5, c:'#56d364', d:0.7},
    {x:460, y:30,  r:2.2, c:'#f78166', d:1.3},
    {x:590, y:170, r:2.8, c:'#3fb950', d:0.5},
    {x:730, y:90,  r:2.4, c:'#d2a8ff', d:1.1},
  ];
  const CON = 200;
  const edges = [];
  for (let i = 0; i < nodes.length; i++)
    for (let j = i+1; j < nodes.length; j++) {
      const dx=nodes[j].x-nodes[i].x, dy=nodes[j].y-nodes[i].y;
      const d=Math.sqrt(dx*dx+dy*dy);
      if (d < CON) edges.push({a:nodes[i], b:nodes[j], d, idx:edges.length});
    }

  const motions = nodes.map((n,i) => {
    const amp=8+(i%4)*3, dur=3+(i%5)*.8;
    return {
      dx:(i%3===0)?amp:(i%3===1)?-amp*.6:amp*.4,
      dy:(i%2===0)?-amp*.8:amp*.6,
      dur, del:n.d
    };
  });

  // edges with flowing dash animation
  const edgeSVG = edges.map(e => {
    const al = (1 - e.d/CON) * 0.55;
    const dash = 5, gap = 13;
    const dur = (1.2 + e.d / 180).toFixed(1);
    const del = ((e.idx * 0.17) % 1.5).toFixed(2);
    return `<line x1="${e.a.x}" y1="${e.a.y}" x2="${e.b.x}" y2="${e.b.y}" stroke="url(#g${e.idx%5})" stroke-width="${(al*1.8).toFixed(2)}" opacity="${al.toFixed(2)}" stroke-dasharray="${dash} ${gap}"><animate attributeName="stroke-dashoffset" values="${dash+gap};0" dur="${dur}s" begin="${del}s" repeatCount="indefinite"/></line>`;
  }).join('');

  // nodes with bloom filter
  const nodeSVG = nodes.map((n,i) => {
    const m=motions[i], ksp="0.45 0 0.55 1;0.45 0 0.55 1";
    const tv=`0,0;${m.dx},${m.dy};0,0`;
    return `<g filter="url(#bloom)">
<circle cx="${n.x}" cy="${n.y}" r="${n.r*5}" fill="${n.c}" opacity="0">
<animate attributeName="opacity" values="0;0.22;0" dur="${m.dur}s" begin="${m.del}s" repeatCount="indefinite"/>
<animateTransform attributeName="transform" type="translate" values="${tv}" dur="${m.dur}s" begin="${m.del}s" repeatCount="indefinite" calcMode="spline" keySplines="${ksp}"/>
</circle>
<circle cx="${n.x}" cy="${n.y}" r="${n.r}" fill="${n.c}">
<animateTransform attributeName="transform" type="translate" values="${tv}" dur="${m.dur}s" begin="${m.del}s" repeatCount="indefinite" calcMode="spline" keySplines="${ksp}"/>
<animate attributeName="r" values="${n.r};${n.r+1.2};${n.r}" dur="${m.dur}s" begin="${m.del}s" repeatCount="indefinite"/>
</circle>
</g>`;
  }).join('');

  // text with glow
  const textSVG = 'baiqi'.split('').map((ch,i) => {
    const x=350+i*28, t=(0.8+i*.12).toFixed(2);
    return `<text x="${x}" y="106" font-family="ui-monospace,'SF Mono',monospace" font-size="32" font-weight="600" fill="#c9d1d9" opacity="0" text-anchor="middle" filter="url(#textglow)">${ch}<animate attributeName="opacity" values="0;1" dur="0.3s" begin="${t}s" fill="freeze"/><animateTransform attributeName="transform" type="translate" values="0,10;0,0" dur="0.4s" begin="${t}s" fill="freeze" calcMode="spline" keySplines="0.34 1.56 0.64 1"/></text>`;
  }).join('');

  // scanline sweep every 5s
  const scanline = `<rect x="0" y="-2" width="${W}" height="2" fill="#58a6ff" opacity="0">
<animate attributeName="y" values="-2;${H+2}" dur="5s" begin="2.5s" repeatCount="indefinite" calcMode="linear"/>
<animate attributeName="opacity" values="0;0.45;0.45;0" dur="5s" begin="2.5s" repeatCount="indefinite" keyTimes="0;0.02;0.98;1"/>
</rect>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
<linearGradient id="g0"><stop offset="0%" stop-color="#58a6ff"/><stop offset="100%" stop-color="#3fb950"/></linearGradient>
<linearGradient id="g1"><stop offset="0%" stop-color="#d2a8ff"/><stop offset="100%" stop-color="#58a6ff"/></linearGradient>
<linearGradient id="g2"><stop offset="0%" stop-color="#3fb950"/><stop offset="100%" stop-color="#56d364"/></linearGradient>
<linearGradient id="g3"><stop offset="0%" stop-color="#f78166"/><stop offset="100%" stop-color="#ffa657"/></linearGradient>
<linearGradient id="g4"><stop offset="0%" stop-color="#ffa657"/><stop offset="100%" stop-color="#d2a8ff"/></linearGradient>
<filter id="bloom" x="-40%" y="-40%" width="180%" height="180%">
<feGaussianBlur stdDeviation="2.5" result="blur"/>
<feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
<filter id="textglow" x="-15%" y="-40%" width="130%" height="180%">
<feGaussianBlur stdDeviation="5" result="blur"/>
<feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
</defs>
<rect width="${W}" height="${H}" fill="#0d1117" rx="12"/>
${edgeSVG}
${nodeSVG}
${textSVG}
${scanline}
</svg>`;
}

gsap.registerPlugin(MotionPathPlugin);

const NS    = 'http://www.w3.org/2000/svg';
const SPEED = 120;

// ── Palette & slides ──────────────────────────────────────────
const SLIDES = [
  {
    title:   'Système solaire',
    ease:    'none',
    palette: { bg: '#04040d', path: '#38bdf8', stars: '#ffffff', accent: '#38bdf8' },
    getPlanets(W, H) {
      const s = Math.min(W, H);
      return [
        { cx: W*0.25, cy: H*0.50, r: s*0.09,  fill:'#0c2340', stroke:'#38bdf8', bands:true,  orb:s*0.16 },
        { cx: W*0.60, cy: H*0.32, r: s*0.055, fill:'#200a00', stroke:'#fb923c', bands:false, orb:s*0.10 },
        { cx: W*0.78, cy: H*0.68, r: s*0.04,  fill:'#0a1f0a', stroke:'#4ade80', bands:false, orb:s*0.08 },
      ];
    }
  },
  {
    title:   'Nébuleuse violette',
    ease:    'sine.inOut',
    palette: { bg: '#08041a', path: '#a78bfa', stars: '#d4bbff', accent: '#a78bfa' },
    getPlanets(W, H) {
      const s = Math.min(W, H);
      return [
        { cx: W*0.22, cy: H*0.48, r: s*0.07,  fill:'#150828', stroke:'#8b5cf6', bands:true,  orb:s*0.13 },
        { cx: W*0.55, cy: H*0.25, r: s*0.045, fill:'#280a28', stroke:'#e879f9', bands:false, orb:s*0.09 },
        { cx: W*0.75, cy: H*0.58, r: s*0.05,  fill:'#0c1e3a', stroke:'#818cf8', bands:false, orb:s*0.095 },
        { cx: W*0.44, cy: H*0.75, r: s*0.03,  fill:'#0a1f0a', stroke:'#86efac', bands:false, orb:s*0.07 },
      ];
    }
  },
  {
    title:   'Géante gazeuse',
    ease:    'power2.inOut',
    palette: { bg: '#010d18', path: '#00e5c8', stars: '#b0f0ff', accent: '#00e5c8' },
    getPlanets(W, H) {
      const s = Math.min(W, H);
      return [
        { cx: W*0.50, cy: H*0.50, r: s*0.13,  fill:'#0a1e30', stroke:'#38bdf8', bands:true,  orb:s*0.22 },
        { cx: W*0.18, cy: H*0.28, r: s*0.04,  fill:'#200a00', stroke:'#fb923c', bands:false, orb:s*0.08 },
        { cx: W*0.82, cy: H*0.30, r: s*0.035, fill:'#1a0a30', stroke:'#a78bfa', bands:false, orb:s*0.075 },
        { cx: W*0.78, cy: H*0.74, r: s*0.028, fill:'#001a10', stroke:'#34d399', bands:false, orb:s*0.065 },
      ];
    }
  },
  {
    title:   'Zone de guerre',
    ease:    'bounce.out',
    palette: { bg: '#120404', path: '#f87171', stars: '#ffc5c5', accent: '#f87171' },
    getPlanets(W, H) {
      const s = Math.min(W, H);
      return [
        { cx: W*0.18, cy: H*0.32, r: s*0.05,  fill:'#2a0a0a', stroke:'#f87171', bands:false, orb:s*0.09 },
        { cx: W*0.48, cy: H*0.18, r: s*0.035, fill:'#0a0a2a', stroke:'#818cf8', bands:false, orb:s*0.075 },
        { cx: W*0.80, cy: H*0.35, r: s*0.06,  fill:'#0a2010', stroke:'#4ade80', bands:false, orb:s*0.105 },
        { cx: W*0.66, cy: H*0.74, r: s*0.045, fill:'#1a0a2a', stroke:'#c084fc', bands:false, orb:s*0.085 },
        { cx: W*0.28, cy: H*0.74, r: s*0.032, fill:'#2a1800', stroke:'#fbbf24', bands:false, orb:s*0.072 },
      ];
    }
  },
  {
    title:   'Grand tour',
    ease:    'expo.inOut',
    palette: { bg: '#0a0410', path: '#f472b6', stars: '#ffd6ee', accent: '#f472b6' },
    getPlanets(W, H) {
      const s = Math.min(W, H);
      return [
        { cx: W*0.18, cy: H*0.50, r: s*0.08,  fill:'#200a0a', stroke:'#f87171', bands:true,  orb:s*0.14 },
        { cx: W*0.47, cy: H*0.20, r: s*0.055, fill:'#0a1828', stroke:'#38bdf8', bands:false, orb:s*0.10 },
        { cx: W*0.80, cy: H*0.50, r: s*0.065, fill:'#180a28', stroke:'#e879f9', bands:true,  orb:s*0.115 },
        { cx: W*0.64, cy: H*0.80, r: s*0.038, fill:'#0a2010', stroke:'#4ade80', bands:false, orb:s*0.08 },
        { cx: W*0.30, cy: H*0.80, r: s*0.030, fill:'#281600', stroke:'#fbbf24', bands:false, orb:s*0.068 },
      ];
    }
  },
];

// ── Helpers géométrie ─────────────────────────────────────────
function el(tag, attrs) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

function sampleArc(cx, cy, r, startAngle, stepPx) {
  const total = Math.PI * 2;
  const n     = Math.max(4, Math.round((r * total) / stepPx));
  const pts   = [];
  for (let i = 0; i <= n; i++) {
    const a = startAngle + total * (i / n);
    pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
  return pts;
}

function sampleHermite(p0x, p0y, t0x, t0y, p1x, p1y, t1x, t1y, tension, stepPx) {
  const d = Math.hypot(p1x-p0x, p1y-p0y);
  const n = Math.max(4, Math.round((d + tension*0.5) / stepPx));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t=i/n, t2=t*t, t3=t2*t;
    pts.push({
      x:(2*t3-3*t2+1)*p0x+(t3-2*t2+t)*t0x*tension+(-2*t3+3*t2)*p1x+(t3-t2)*t1x*tension,
      y:(2*t3-3*t2+1)*p0y+(t3-2*t2+t)*t0y*tension+(-2*t3+3*t2)*p1y+(t3-t2)*t1y*tension,
    });
  }
  return pts;
}

function polylineLen(pts) {
  let l=0;
  for (let i=1;i<pts.length;i++) l+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);
  return l;
}

function ptsToD(pts) {
  return pts.map((p,i)=>`${i===0?'M':'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ');
}

// ── Dessin ────────────────────────────────────────────────────
function makeStars(svg, n, seed, W, H, color) {
  for (let i=0;i<n;i++){
    const x=((seed*137+i*79)%(W-40))+20;
    const y=((seed*61+i*113)%(H-40))+20;
    const r=i%5===0?1.8:i%3===0?1.2:0.7;
    svg.appendChild(el('circle',{cx:x,cy:y,r,fill:color,opacity:(0.06+(i%7)*0.07).toFixed(2)}));
  }
}

function makePlanet(svg, cx, cy, r, fill, stroke, bands) {
  if (bands) {
    const cid='cp'+Math.random().toString(36).slice(2,7);
    const cp=document.createElementNS(NS,'clipPath'); cp.id=cid;
    cp.appendChild(el('circle',{cx,cy,r})); svg.appendChild(cp);
    svg.appendChild(el('circle',{cx,cy,r,fill,stroke,'stroke-width':'2'}));
    [-0.38,-0.05,0.28].forEach(oy=>{
      svg.appendChild(el('rect',{x:cx-r,y:cy+r*oy-r*0.1,width:r*2,height:r*0.22,fill:stroke,opacity:0.15,'clip-path':`url(#${cid})`}));
    });
  } else {
    svg.appendChild(el('circle',{cx,cy,r,fill,stroke,'stroke-width':'2'}));
    [[-0.3,-0.28,0.17],[0.32,0.22,0.12],[0.08,-0.38,0.09]].forEach(([dx,dy,cr])=>{
      svg.appendChild(el('circle',{cx:cx+r*dx,cy:cy+r*dy,r:r*cr,fill:'none',stroke,opacity:0.3,'stroke-width':1.2}));
    });
  }
  svg.appendChild(el('circle',{cx:cx-r*0.28,cy:cy-r*0.28,r:r*0.36,fill:'white',opacity:0.07}));
}

function makeVisiblePath(svg, pts, color) {
  const p=document.createElementNS(NS,'path');
  p.setAttribute('d',ptsToD(pts));
  p.setAttribute('fill','none');
  p.setAttribute('stroke',color);
  p.setAttribute('stroke-width','1.5');
  p.setAttribute('stroke-dasharray','6 7');
  p.setAttribute('opacity','0.3');
  svg.appendChild(p);
}

function makeRocket(svg, id) {
  const g=document.createElementNS(NS,'g'); g.id=id;
  g.innerHTML=`
    <ellipse cx="-22" cy="0" rx="7" ry="3.5" fill="#ff6a00" opacity="0.9"/>
    <ellipse cx="-26" cy="0" rx="5" ry="2.2" fill="#ffb347" opacity="0.8"/>
    <ellipse cx="-29" cy="0" rx="2.5" ry="1.2" fill="#fff5aa" opacity="0.7"/>
    <path d="M -9 -4.5 Q -9 -5.5 -6 -5.5 L 8 -4 L 12 0 L 8 4 L -6 5.5 Q -9 5.5 -9 4.5 Z" fill="#e8ecf8"/>
    <path d="M -9 0 L -6 5.5 Q -9 5.5 -9 4.5 Z" fill="#b0b8d8" opacity="0.4"/>
    <path d="M 8 -4 Q 11 -2 12 0 Q 11 2 8 4 Z" fill="#e63030"/>
    <circle cx="4" cy="-1" r="2.8" fill="#1a2a50" stroke="#4a7aaa" stroke-width="0.6"/>
    <circle cx="4" cy="-1" r="1.8" fill="#1e3a6e"/>
    <ellipse cx="3" cy="-1.8" rx="1" ry="0.7" fill="#5ab0ff" opacity="0.5"/>
    <path d="M -7 -4.5 L -11 -12 L -5 -10 L -4 -5.5" fill="#cc2222" stroke="#991a1a" stroke-width="0.4"/>
    <path d="M -7 4.5 L -11 12 L -5 10 L -4 5.5" fill="#cc2222" stroke="#991a1a" stroke-width="0.4"/>
    <path d="M 3 -4 L 2 -8 L 5 -7 L 5 -4" fill="#cc2222" stroke="#991a1a" stroke-width="0.4"/>
    <path d="M 3 4 L 2 8 L 5 7 L 5 4" fill="#cc2222" stroke="#991a1a" stroke-width="0.4"/>
    <path d="M -9 -3.5 L -12 -2.5 L -12 2.5 L -9 3.5 Z" fill="#5a6070" stroke="#3a4050" stroke-width="0.4"/>
    <ellipse cx="-12" cy="0" rx="1.2" ry="2.5" fill="#3a4050"/>
    <line x1="-5" y1="-5" x2="7" y2="-3.5" stroke="#9aaacf" stroke-width="0.4" opacity="0.35"/>
    <line x1="-5" y1="5" x2="7" y2="3.5" stroke="#9aaacf" stroke-width="0.4" opacity="0.35"/>
  `;
  svg.appendChild(g); return g;
}

// ── Build scène ───────────────────────────────────────────────
function buildScene(svg, slideData, slideIdx, W, H) {
  svg.style.background = slideData.palette.bg;
  const planets = slideData.getPlanets(W, H);
  const n=planets.length, STEP=2;

  makeStars(svg, 180, slideIdx*17+3, W, H, slideData.palette.stars);

  const toNext = planets.map((p,i)=>{
    const nx=planets[(i+1)%n];
    return Math.atan2(nx.cy-p.cy,nx.cx-p.cx);
  });
  const arrivalAngle = planets.map((_,i)=>toNext[(i-1+n)%n]);

  planets.forEach(p=>makePlanet(svg,p.cx,p.cy,p.r,p.fill,p.stroke,p.bands));

  let allPts=[];
  for(let i=0;i<n;i++){
    const p=planets[i], next=planets[(i+1)%n];
    const aIn=arrivalAngle[i], aInNext=arrivalAngle[(i+1)%n];
    const arcPts=sampleArc(p.cx,p.cy,p.orb,aIn,STEP);
    arcPts.pop();
    allPts=allPts.length===0?arcPts:allPts.concat(arcPts.slice(1));
    const p0x=p.cx+Math.cos(aIn)*p.orb, p0y=p.cy+Math.sin(aIn)*p.orb;
    const p1x=next.cx+Math.cos(aInNext)*next.orb, p1y=next.cy+Math.sin(aInNext)*next.orb;
    const t0x=-Math.sin(aIn), t0y=Math.cos(aIn);
    const t1x=-Math.sin(aInNext), t1y=Math.cos(aInNext);
    const tension=Math.hypot(p1x-p0x,p1y-p0y)*0.5;
    const trPts=sampleHermite(p0x,p0y,t0x,t0y,p1x,p1y,t1x,t1y,tension,STEP);
    allPts=allPts.concat(trPts.slice(1,trPts.length-1));
  }
  allPts.push(allPts[0]);

  makeVisiblePath(svg, allPts, slideData.palette.path);

  const mpId=`mp_${slideIdx}`;
  const mpEl=document.createElementNS(NS,'path');
  mpEl.id=mpId;
  mpEl.setAttribute('d',ptsToD(allPts));
  mpEl.setAttribute('fill','none'); mpEl.setAttribute('stroke','none');
  svg.appendChild(mpEl);

  makeRocket(svg,`rocket_${slideIdx}`);

  gsap.to(`#rocket_${slideIdx}`,{
    duration:polylineLen(allPts)/SPEED,
    ease:slideData.ease,
    repeat:-1,
    motionPath:{path:`#${mpId}`,align:`#${mpId}`,autoRotate:true,alignOrigin:[0.5,0.5]}
  });
}

// ── Init ──────────────────────────────────────────────────────
const W=window.innerWidth, H=window.innerHeight;
const wrapper=document.getElementById('slides-wrapper');

SLIDES.forEach((s,i)=>{
  const slide=document.createElement('div');
  slide.className='swiper-slide';

  const svg=document.createElementNS(NS,'svg');
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  svg.setAttribute('xmlns',NS);
  slide.appendChild(svg);
  wrapper.appendChild(slide);

  buildScene(svg,s,i,W,H);
});

const titleEl = document.getElementById('slide-title');
function updateTitle(index) {
  titleEl.textContent = SLIDES[index].title.toUpperCase();
  titleEl.style.color = SLIDES[index].palette.accent;
}
updateTitle(0);

new Swiper('.main-swiper', {
  loop: false,
  speed: 700,
  navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
  on: {
    slideChange(swiper) { updateTitle(swiper.activeIndex); }
  },
  pagination: {
    el: '.swiper-pagination',
    clickable: true,
    renderBullet(index, className) {
      return `<span class="${className}" style="background:${SLIDES[index].palette.accent}"></span>`;
    }
  },
});

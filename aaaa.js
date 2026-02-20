'use strict';
/* ═══════════════════════════════════════════
   ADITYA CHOUDHARY — PORTFOLIO SCRIPT v3
   Cinematic loader · Slide nav · Three.js ·
   Hand gesture particle system
═══════════════════════════════════════════ */

/* ── globals ── */
const NAV = [
  'overview','experience','projects','dustbin',
  'speed','ecoreso','skills','education',
  'certifications','handgesture','contact'
];
let cur       = 'overview';
let bgRaf     = null;
let sceneMap  = {};
let gestureOn = false;
let hasRun    = {};

/* ══════════════════════════════════
   BOOT
══════════════════════════════════ */
window.addEventListener('DOMContentLoaded', () => {
  startGlobalBg();
  runLoader();
});

/* ══════════════════════════════════
   ★ CINEMATIC LOADER ★
══════════════════════════════════ */
function runLoader() {
  const fill   = document.getElementById('ld-fill');
  const pct    = document.getElementById('ld-pct');
  const log    = document.querySelectorAll('.ll');
  const loader = document.getElementById('loader');

  // Show log lines on schedule
  log.forEach(el => {
    setTimeout(() => el.classList.add('show'),
      parseInt(el.getAttribute('data-d')) || 0);
  });

  // Smooth progress bar
  let p = 0;
  const iv = setInterval(() => {
    p = Math.min(p + (Math.random() * 3 + 1), 95);
    fill.style.width = p + '%';
    pct.textContent  = Math.floor(p) + '%';
  }, 60);

  // Finish at 3.2s
  setTimeout(() => {
    clearInterval(iv);
    fill.style.width = '100%';
    pct.textContent  = '100%';

    setTimeout(() => {
      loader.classList.add('out');
      loader.addEventListener('animationend', () => {
        loader.style.display = 'none';
        document.getElementById('app').classList.add('ready');
        initApp();
      }, { once: true });
    }, 400);
  }, 3200);
}

/* ══════════════════════════════════
   APP INIT
══════════════════════════════════ */
function initApp() {
  bindSidebar();
  bindTopbar();
  bindDrawer();
  startTypewriter();
  navigateTo('overview', false);
}

/* ══════════════════════════════════
   NAVIGATION — slide left / right
══════════════════════════════════ */
window.navigateTo = function navigateTo(target, anim = true) {
  if (target === cur && anim) return;

  const prev  = NAV.indexOf(cur);
  const next  = NAV.indexOf(target);
  const dir   = next >= prev ? 'right' : 'left';
  const prevEl = document.getElementById(cur);
  const nextEl = document.getElementById(target);

  if (!nextEl) return;

  // Update nav active states everywhere
  document.querySelectorAll('[data-sec]').forEach(el => {
    const sec = el.getAttribute('data-sec');
    el.classList.toggle('active', sec === target);
  });

  // Hide previous
  if (prevEl && prevEl !== nextEl) {
    prevEl.classList.remove('active','enter-right','enter-left');
    prevEl.style.display = 'none';
  }

  // Show + animate next
  nextEl.style.display = '';
  nextEl.classList.add('active');

  if (anim) {
    nextEl.classList.remove('enter-right','enter-left');
    void nextEl.offsetWidth; // force reflow
    nextEl.classList.add(dir === 'right' ? 'enter-right' : 'enter-left');
  }

  cur = target;

  // Lazy section tasks
  setTimeout(() => lazySection(target), 80);

  // Gesture init
  if (target === 'handgesture' && !gestureOn) {
    gestureOn = true;
    setTimeout(initGesture, 200);
  }

  // Close drawer on mobile
  closeMobileDrawer();
};

function lazySection(id) {
  initSectionCanvas(id);
  if (id === 'overview'  && !hasRun.counters)   { hasRun.counters = true; animateStats(); startTypewriter(); }
  if (id === 'education' && !hasRun.edu)         { hasRun.edu = true; animateEdu(); }
  if (id === 'skills')                            { bindSkillTips(); }
}

/* ══════════════════════════════════
   SIDEBAR
══════════════════════════════════ */
function bindSidebar() {
  document.querySelectorAll('#sb-nav .sbn').forEach(li => {
    li.addEventListener('click', () => navigateTo(li.getAttribute('data-sec')));
  });
}

/* ══════════════════════════════════
   TOPBAR
══════════════════════════════════ */
function bindTopbar() {
  document.querySelectorAll('#tb-links .tbl').forEach(a => {
    a.addEventListener('click', () => navigateTo(a.getAttribute('data-sec')));
  });
}

/* ══════════════════════════════════
   MOBILE DRAWER
══════════════════════════════════ */
function bindDrawer() {
  const btn      = document.getElementById('menu-btn');
  const drawer   = document.getElementById('drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const drClose  = document.getElementById('dr-close');

  if (btn)      btn.addEventListener('click', openMobileDrawer);
  if (drClose)  drClose.addEventListener('click', closeMobileDrawer);
  if (backdrop) backdrop.addEventListener('click', closeMobileDrawer);

  document.querySelectorAll('#drawer .drn').forEach(a => {
    a.addEventListener('click', () => navigateTo(a.getAttribute('data-sec')));
  });
}

function openMobileDrawer() {
  document.getElementById('drawer').classList.add('open');
  document.getElementById('drawer-backdrop').classList.add('on');
  document.getElementById('menu-btn').classList.add('open');
}
function closeMobileDrawer() {
  document.getElementById('drawer')?.classList.remove('open');
  document.getElementById('drawer-backdrop')?.classList.remove('on');
  document.getElementById('menu-btn')?.classList.remove('open');
}

/* ── keyboard nav ── */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeMobileDrawer(); closeCert(); }
  if (document.getElementById('cert-modal').classList.contains('open')) return;
  const idx = NAV.indexOf(cur);
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); navigateTo(NAV[Math.min(idx+1,NAV.length-1)]); }
  if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   { e.preventDefault(); navigateTo(NAV[Math.max(idx-1,0)]); }
});

/* ══════════════════════════════════
   TYPEWRITER
══════════════════════════════════ */
function startTypewriter() {
  const el    = document.getElementById('ov-type');
  if (!el) return;
  const words = ['Software Engineer','MERN Developer','ML Engineer','IoT Enthusiast','Problem Solver'];
  let wi = 0, ci = 0, del = false;

  function tick() {
    const word = words[wi];
    if (!del) {
      el.textContent = word.slice(0, ++ci);
      if (ci === word.length) { del = true; setTimeout(tick, 1600); return; }
      setTimeout(tick, 80);
    } else {
      el.textContent = word.slice(0, --ci);
      if (ci === 0) { del = false; wi = (wi + 1) % words.length; setTimeout(tick, 300); return; }
      setTimeout(tick, 45);
    }
  }
  el.textContent = '';
  setTimeout(tick, 500);
}

/* ══════════════════════════════════
   STAT COUNTERS
══════════════════════════════════ */
function animateStats() {
  document.querySelectorAll('.stat-n').forEach(el => {
    const to  = parseInt(el.getAttribute('data-to')) || 0;
    const suf = el.getAttribute('data-suf') || '';
    const t0  = performance.now();
    const dur = 1300;
    (function tick(now) {
      const p = Math.min((now - t0) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(e * to) + suf;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  });
}

/* ══════════════════════════════════
   EDUCATION SCROLL IN
══════════════════════════════════ */
function animateEdu() {
  const rows = document.querySelectorAll('.edu-row');
  rows.forEach((r, i) => {
    setTimeout(() => r.classList.add('vis'), i * 150);
  });
}

/* ══════════════════════════════════
   SKILL TIPS
══════════════════════════════════ */
function bindSkillTips() {
  const tip = document.getElementById('sk-tip');
  if (!tip) return;
  document.querySelectorAll('.sk-chip').forEach(chip => {
    chip.addEventListener('mouseenter', e => {
      const proj = chip.getAttribute('data-proj');
      if (!proj) return;
      tip.innerHTML = `Used in: <strong>${proj}</strong>`;
      tip.classList.add('show');
    });
    chip.addEventListener('mousemove', e => {
      tip.style.left = (e.clientX + 14) + 'px';
      tip.style.top  = (e.clientY - 10) + 'px';
    });
    chip.addEventListener('mouseleave', () => tip.classList.remove('show'));
  });
}

/* ══════════════════════════════════
   CERT MODAL
══════════════════════════════════ */
window.openCert = function(title, inst, score, yr) {
  const m = document.getElementById('cert-modal');
  document.getElementById('cm-inst').textContent   = inst;
  document.getElementById('cm-ttl').textContent    = title;
  document.getElementById('cm-score').textContent  = score;
  document.getElementById('cm-yr').textContent     = yr;
  document.getElementById('cm-course').textContent = title;
  m.classList.add('open');
  document.body.style.overflow = 'hidden';
};
window.closeCert = function() {
  document.getElementById('cert-modal').classList.remove('open');
  document.body.style.overflow = '';
};

/* ══════════════════════════════════
   THREE.JS GLOBAL BG
══════════════════════════════════ */
function startGlobalBg() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const rend = new THREE.WebGLRenderer({ canvas, antialias:false, alpha:true });
  rend.setClearColor(0x000000, 0);
  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
  camera.position.z = 8;

  const N   = 220;
  const pos = new Float32Array(N * 3);
  const vel = [];
  for (let i = 0; i < N; i++) {
    pos[i*3]   = (Math.random()-0.5)*24;
    pos[i*3+1] = (Math.random()-0.5)*18;
    pos[i*3+2] = (Math.random()-0.5)*4;
    vel.push({ x:(Math.random()-.5)*.003, y:(Math.random()-.5)*.003 });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo,
    new THREE.PointsMaterial({ color:0x00d4ff, size:.04, transparent:true, opacity:.35 }));
  scene.add(pts);

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    rend.setSize(w, h);
    rend.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  (function loop() {
    bgRaf = requestAnimationFrame(loop);
    const p = geo.attributes.position.array;
    for (let i = 0; i < N; i++) {
      p[i*3]   += vel[i].x;
      p[i*3+1] += vel[i].y;
      if (p[i*3]   >  12) p[i*3]   = -12;
      if (p[i*3]   < -12) p[i*3]   =  12;
      if (p[i*3+1] >   9) p[i*3+1] = -9;
      if (p[i*3+1] <  -9) p[i*3+1] =  9;
    }
    geo.attributes.position.needsUpdate = true;
    pts.rotation.z += 0.0001;
    rend.render(scene, camera);
  })();
}

/* ══════════════════════════════════
   THREE.JS PER-SECTION CANVASES
══════════════════════════════════ */
const SC_CFG = {
  overview:       { t:'network'  },
  experience:     { t:'rings'    },
  projects:       { t:'grid'     },
  dustbin:        { t:'waves'    },
  speed:          { t:'spiral'   },
  ecoreso:        { t:'leaves',  col:0x22d472 },
  skills:         { t:'stars'    },
  education:      { t:'orbit'    },
  certifications: { t:'helix'    },
  contact:        { t:'grid'     },
};
const CYN = 0x00d4ff;

function initSectionCanvas(id) {
  const cfg = SC_CFG[id];
  if (!cfg || sceneMap[id]) return;
  const canvas = document.getElementById(`sc-${id}`);
  if (!canvas) return;

  const parent = canvas.parentElement;
  const rend   = new THREE.WebGLRenderer({ canvas, antialias:false, alpha:true });
  rend.setClearColor(0,0);
  rend.setPixelRatio(Math.min(devicePixelRatio, 1.5));

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, 1, .1, 500);
  camera.position.z = 6;
  const col = cfg.col || CYN;

  function resize() {
    const w = parent.clientWidth||800, h = parent.clientHeight||600;
    rend.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  new ResizeObserver(resize).observe(parent);

  /* ─ NETWORK (overview) ─ */
  if (cfg.t === 'network') {
    const nodes = [], ng = new THREE.Group(), eg = new THREE.Group();
    const geos  = new THREE.SphereGeometry(.05, 8, 8);
    for (let i = 0; i < 30; i++) {
      const m = new THREE.Mesh(geos,
        new THREE.MeshBasicMaterial({ color:i<5?CYN:0x1a2a40, transparent:true, opacity:i<5?.9:.45 }));
      const t = Math.random()*Math.PI*2, p = Math.acos(Math.random()*2-1), r = 1.5+Math.random()*1.2;
      m.position.set(r*Math.sin(p)*Math.cos(t), r*Math.sin(p)*Math.sin(t), r*Math.cos(p));
      nodes.push({ m, vx:(Math.random()-.5)*.003, vy:(Math.random()-.5)*.003, vz:(Math.random()-.5)*.003 });
      ng.add(m);
    }
    scene.add(ng, eg);
    let fr = 0;
    (function loop(){
      requestAnimationFrame(loop); fr++;
      ng.rotation.y += .002; ng.rotation.x += .0005;
      nodes.forEach(n=>{n.m.position.x+=n.vx;n.m.position.y+=n.vy;n.m.position.z+=n.vz;const l=n.m.position.length();if(l>2.8||l<1.2){n.vx*=-1;n.vy*=-1;n.vz*=-1;}});
      if(fr%4===0){while(eg.children.length){eg.children[0].geometry.dispose();eg.remove(eg.children[0]);}for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){const d=nodes[i].m.position.distanceTo(nodes[j].m.position);if(d<1.6){const g=new THREE.BufferGeometry().setFromPoints([nodes[i].m.position.clone(),nodes[j].m.position.clone()]);eg.add(new THREE.Line(g,new THREE.LineBasicMaterial({color:CYN,transparent:true,opacity:(1-d/1.6)*.18})));}}eg.rotation.copy(ng.rotation);}
      rend.render(scene,camera);
    })();
  }

  /* ─ RINGS ─ */
  if (cfg.t === 'rings') {
    const g = new THREE.Group();
    for (let i=0;i<5;i++){const r=1+i*.7;const m=new THREE.Mesh(new THREE.RingGeometry(r,r+.012,64),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.05+i*.012,side:THREE.DoubleSide}));m.rotation.x=Math.random()*Math.PI;m.rotation.y=Math.random()*Math.PI;g.add(m);}
    scene.add(g);
    (function loop(){requestAnimationFrame(loop);g.children.forEach((r,i)=>{r.rotation.z+=.003*(i%2?-1:1);r.rotation.x+=.001;});rend.render(scene,camera);})();
  }

  /* ─ GRID ─ */
  if (cfg.t === 'grid') {
    const m=new THREE.Mesh(new THREE.PlaneGeometry(16,16,20,20),new THREE.MeshBasicMaterial({color:col,wireframe:true,transparent:true,opacity:.045}));
    m.rotation.x=-Math.PI/2.5;m.position.y=-2;scene.add(m);
    let z=0;
    (function loop(){requestAnimationFrame(loop);z=(z+.015)%.8;m.position.z=-z;rend.render(scene,camera);})();
  }

  /* ─ WAVES ─ */
  if (cfg.t === 'waves') {
    const geo=new THREE.PlaneGeometry(40,20,60,30);
    const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:col,wireframe:true,transparent:true,opacity:.06}));
    m.rotation.x=-.6;m.position.y=-1;scene.add(m);
    let t=0;
    (function loop(){requestAnimationFrame(loop);t+=.02;const pos=geo.attributes.position;for(let i=0;i<pos.count;i++)pos.setZ(i,Math.sin(pos.getX(i)*.4+t)*.3+Math.cos(pos.getY(i)*.4+t*.7)*.25);pos.needsUpdate=true;rend.render(scene,camera);})();
  }

  /* ─ SPIRAL ─ */
  if (cfg.t === 'spiral') {
    const N=300,p=new Float32Array(N*3);for(let i=0;i<N;i++){const t=(i/N)*Math.PI*8;p[i*3]=Math.cos(t)*(t/8);p[i*3+1]=Math.sin(t)*(t/8);p[i*3+2]=(i/N)*6-3;}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(p,3));
    const pts=new THREE.Points(geo,new THREE.PointsMaterial({color:col,size:.04,transparent:true,opacity:.4}));scene.add(pts);
    (function loop(){requestAnimationFrame(loop);pts.rotation.z+=.004;pts.rotation.x+=.001;rend.render(scene,camera);})();
  }

  /* ─ LEAVES ─ */
  if (cfg.t === 'leaves') {
    const g=new THREE.Group();for(let i=0;i<60;i++){const m=new THREE.Mesh(new THREE.CircleGeometry(.08+Math.random()*.12,6),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.1+Math.random()*.15,side:THREE.DoubleSide}));m.position.set((Math.random()-.5)*14,(Math.random()-.5)*10,(Math.random()-.5)*4);m.rotation.set(Math.random()*Math.PI,Math.random()*Math.PI,Math.random()*Math.PI);m.userData.s=(Math.random()-.5)*.005;g.add(m);}scene.add(g);
    (function loop(){requestAnimationFrame(loop);g.children.forEach(m=>{m.rotation.z+=m.userData.s;m.position.y+=.002;if(m.position.y>6)m.position.y=-6;});rend.render(scene,camera);})();
  }

  /* ─ STARS ─ */
  if (cfg.t === 'stars') {
    const N=400,p=new Float32Array(N*3);for(let i=0;i<N;i++){p[i*3]=(Math.random()-.5)*20;p[i*3+1]=(Math.random()-.5)*14;p[i*3+2]=(Math.random()-.5)*6;}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(p,3));
    const pts=new THREE.Points(geo,new THREE.PointsMaterial({color:col,size:.04,transparent:true,opacity:.3}));scene.add(pts);
    (function loop(){requestAnimationFrame(loop);pts.rotation.y+=.0005;rend.render(scene,camera);})();
  }

  /* ─ ORBIT ─ */
  if (cfg.t === 'orbit') {
    const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.SphereGeometry(.18,16,16),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.4})));
    const od=[];for(let i=0;i<3;i++){const r=1.2+i*.9;const ring=new THREE.Mesh(new THREE.RingGeometry(r,r+.008,64),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.1,side:THREE.DoubleSide}));ring.rotation.x=.3+i*.4;ring.rotation.y=i*.7;const dot=new THREE.Mesh(new THREE.SphereGeometry(.06,8,8),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.6}));od.push({dot,ring,r,speed:.01+i*.005,angle:Math.random()*Math.PI*2});g.add(ring,dot);}scene.add(g);
    (function loop(){requestAnimationFrame(loop);g.rotation.y+=.003;od.forEach(o=>{o.angle+=o.speed;const v=new THREE.Vector3(Math.cos(o.angle)*o.r,Math.sin(o.angle)*o.r,0);v.applyEuler(o.ring.rotation);o.dot.position.copy(v);});rend.render(scene,camera);})();
  }

  /* ─ HELIX ─ */
  if (cfg.t === 'helix') {
    const N=200,p1=new Float32Array(N*3),p2=new Float32Array(N*3);for(let i=0;i<N;i++){const t=(i/N)*Math.PI*6-Math.PI*3;p1[i*3]=Math.cos(t)*2;p1[i*3+1]=t/1.8;p1[i*3+2]=Math.sin(t)*2;p2[i*3]=Math.cos(t+Math.PI)*2;p2[i*3+1]=t/1.8;p2[i*3+2]=Math.sin(t+Math.PI)*2;}
    const g1=new THREE.BufferGeometry();g1.setAttribute('position',new THREE.BufferAttribute(p1,3));const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.BufferAttribute(p2,3));
    const mat=new THREE.PointsMaterial({color:col,size:.05,transparent:true,opacity:.4});const g=new THREE.Group();g.add(new THREE.Points(g1,mat.clone()),new THREE.Points(g2,mat.clone()));scene.add(g);
    (function loop(){requestAnimationFrame(loop);g.rotation.y+=.005;rend.render(scene,camera);})();
  }

  sceneMap[id] = rend;
}

/* ══════════════════════════════════
   ✋ GESTURE SYSTEM — FULL
   Particles + Swipe to browse projects
══════════════════════════════════ */

/* ── DECK CONTROLLER (global so HTML onclick works) ── */
let deckIdx     = 0;
const DECK_TOTAL = 4;

window.deckStep = function(dir) {
  deckIdx = (deckIdx + dir + DECK_TOTAL) % DECK_TOTAL;
  renderDeck();
};

function renderDeck() {
  const cards = document.querySelectorAll('.gp-card');
  const dots  = document.querySelectorAll('.dd');

  cards.forEach(c => {
    const i   = parseInt(c.getAttribute('data-idx'));
    const rel = ((i - deckIdx) % DECK_TOTAL + DECK_TOTAL) % DECK_TOTAL;
    // 0=active, 1=next, 2=bg-right, 3=prev (DECK-1)
    if      (rel === 0)            c.setAttribute('data-state','active');
    else if (rel === 1)            c.setAttribute('data-state','next');
    else if (rel === DECK_TOTAL-1) c.setAttribute('data-state','prev');
    else if (rel === 2)            c.setAttribute('data-state','bg-right');
    else                           c.setAttribute('data-state','bg-left');
  });

  dots.forEach(d => {
    d.classList.toggle('active', parseInt(d.getAttribute('data-i')) === deckIdx);
  });
}

window.showDeck = function showDeck() {
  const deck = document.getElementById('proj-deck');
  if (!deck) return;
  deck.classList.remove('hidden');
  deck.classList.add('visible');
  renderDeck();
};

window.hideDeck = function() {
  const deck = document.getElementById('proj-deck');
  if (!deck) return;
  deck.classList.remove('visible');
  deck.classList.add('hidden');
};

// Dot clicks
document.querySelectorAll('.dd').forEach(d => {
  d.addEventListener('click', () => { deckIdx = parseInt(d.getAttribute('data-i')); renderDeck(); });
});

/* ── MAIN GESTURE INIT ── */
function initGesture() {
  const section    = document.getElementById('handgesture');
  const gCanvas    = document.getElementById('g-canvas');
  const gVideo     = document.getElementById('g-video');
  const gOver      = document.getElementById('g-overlay');
  const trailCanvas= document.getElementById('g-swipe-trail');
  if (!gCanvas) return;

  const ctx   = gCanvas.getContext('2d');
  const oCtx  = gOver        ? gOver.getContext('2d')        : null;
  const tCtx  = trailCanvas  ? trailCanvas.getContext('2d')  : null;

  /* ── State ── */
  const PC     = 1200;
  let particles= [], targets = [];
  let mode     = 'float';
  let handX    = 0.5, handY = 0.5, handVis = false;

  /* ── Swipe detection state ── */
  const SWIPE_HISTORY   = 12;   // frames to track
  const SWIPE_THRESHOLD = 0.18; // fraction of screen width
  const SWIPE_COOLDOWN  = 900;  // ms between swipes
  let   xHistory  = [];
  let   lastSwipe = 0;
  let   swipeDir  = 0;          // -1 left, 1 right, 0 none

  /* trail drawing state */
  const TRAIL_LIFE = 30; // frames
  let   trailPts   = []; // {x,y,age,col}

  /* ── Status helper ── */
  function setStatus(msg, cls) {
    const s = document.getElementById('g-status');
    const d = document.getElementById('g-dot');
    if (s) s.textContent = msg;
    if (d) d.className   = 'g-dot' + (cls ? ' ' + cls : '');
  }

  /* ════════════════════════════════
     BUILD TEXT TARGETS
  ════════════════════════════════ */
  function buildTargets(W, H) {
    const oc = document.createElement('canvas');
    oc.width = W; oc.height = H;
    const c  = oc.getContext('2d');
    c.fillStyle = '#000'; c.fillRect(0,0,W,H);
    c.fillStyle = '#fff';
    c.textAlign = 'center'; c.textBaseline = 'middle';

    const fs1 = Math.min(W*0.15, H*0.24, 110);
    const fs2 = Math.min(W*0.065, H*0.10, 48);

    c.font = `900 ${fs1}px Outfit,Arial,sans-serif`;
    c.fillText('Aditya', W/2, H*0.37);
    c.font = `400 ${fs2}px Outfit,Arial,sans-serif`;
    c.fillText('Software Developer', W/2, H*0.60);

    const data = c.getImageData(0,0,W,H).data;
    const pts  = [];
    const step = Math.max(3, (Math.min(W,H)/120)|0);

    for (let y=0; y<H; y+=step)
      for (let x=0; x<W; x+=step)
        if (data[(y*W+x)*4] > 100) pts.push({x,y});

    for (let i=pts.length-1; i>0; i--) {
      const j = (Math.random()*(i+1))|0;
      [pts[i],pts[j]] = [pts[j],pts[i]];
    }
    return pts;
  }

  /* ════════════════════════════════
     PARTICLE CLASS
  ════════════════════════════════ */
  class P {
    constructor(i) {
      const W = gCanvas.width, H = gCanvas.height;
      this.x  = Math.random()*W; this.y = Math.random()*H;
      this.vx = (Math.random()-.5)*6; this.vy = (Math.random()-.5)*6;
      const t = targets[i % (targets.length||1)];
      this.tx = t?t.x:W*.5; this.ty = t?t.y:H*.5;
      this.r  = Math.random()*2+0.5;
      this.a  = Math.random()*.5+0.2;
      const h = 185+(Math.random()*28|0), l = 58+(Math.random()*18|0);
      this.col = `hsl(${h},100%,${l}%)`;
    }

    tick() {
      const W = gCanvas.width, H = gCanvas.height;
      const px = handX*W, py = handY*H;

      if (mode === 'formText') {
        this.vx = this.vx*.70 + (this.tx-this.x)*.10;
        this.vy = this.vy*.70 + (this.ty-this.y)*.10;
        this.a  = Math.min(1, this.a+.05);

      } else if (mode === 'scatter') {
        const dx = this.x-px, dy = this.y-py;
        const d  = Math.hypot(dx,dy)||1;
        const f  = Math.min(8000/(d*d+1),20);
        this.vx += dx/d*f; this.vy += dy/d*f;
        this.vx *= .86; this.vy *= .86;
        this.a   = Math.max(.07, this.a-.012);

      } else if (mode === 'freeze') {
        this.vx *= .76; this.vy *= .76;

      } else {
        if (handVis) {
          const dx = px-this.x, dy = py-this.y;
          const d  = Math.hypot(dx,dy)+1;
          if (d < 200) { this.vx += dx/d*.07; this.vy += dy/d*.07; }
        }
        this.vx += (Math.random()-.5)*.09; this.vy += (Math.random()-.5)*.09;
        this.vx *= .96; this.vy *= .96;
        this.a   = .16+Math.random()*.2;
      }

      this.x += this.vx; this.y += this.vy;
      if (this.x<0){this.x=0;this.vx*=-.5}
      if (this.x>W){this.x=W;this.vx*=-.5}
      if (this.y<0){this.y=0;this.vy*=-.5}
      if (this.y>H){this.y=H;this.vy*=-.5}
    }

    draw() {
      ctx.globalAlpha = Math.max(0,Math.min(1,this.a));
      ctx.fillStyle   = this.col;
      ctx.beginPath(); ctx.arc(this.x,this.y,this.r,0,Math.PI*2); ctx.fill();
    }
  }

  /* ── Resize ── */
  function resize() {
    const W = section.clientWidth  || (window.innerWidth-220);
    const H = section.clientHeight || window.innerHeight;
    gCanvas.width = W; gCanvas.height = H;
    if (trailCanvas) { trailCanvas.width = W; trailCanvas.height = H; }
    targets   = buildTargets(W,H);
    particles = [];
    for (let i=0; i<PC; i++) particles.push(new P(i));
  }

  /* ════════════════════════════════
     SWIPE TRAIL DRAW
  ════════════════════════════════ */
  function drawTrail() {
    if (!tCtx || !trailCanvas) return;
    tCtx.clearRect(0,0,trailCanvas.width,trailCanvas.height);

    // age + remove dead points
    trailPts = trailPts.filter(p => { p.age++; return p.age < TRAIL_LIFE; });

    // draw connected line segments with fade
    if (trailPts.length < 2) return;
    for (let i=1; i<trailPts.length; i++) {
      const a = trailPts[i-1], b = trailPts[i];
      const alpha = (1 - b.age/TRAIL_LIFE) * 0.75;
      const thick = (1 - b.age/TRAIL_LIFE) * 5;
      tCtx.globalAlpha  = alpha;
      tCtx.strokeStyle  = swipeDir>0 ? '#00d4ff' : '#c084fc';
      tCtx.lineWidth    = thick;
      tCtx.lineCap      = 'round';
      tCtx.lineJoin     = 'round';
      tCtx.beginPath(); tCtx.moveTo(a.x,a.y); tCtx.lineTo(b.x,b.y); tCtx.stroke();
    }
    tCtx.globalAlpha = 1;
  }

  /* ════════════════════════════════
     RENDER LOOP
  ════════════════════════════════ */
  function render() {
    requestAnimationFrame(render);
    const W = gCanvas.width, H = gCanvas.height;

    ctx.fillStyle = 'rgba(5,5,8,0.17)';
    ctx.fillRect(0,0,W,H);

    particles.forEach(p => { p.tick(); p.draw(); });
    ctx.globalAlpha = 1;

    // Ghost text
    if (mode === 'formText') {
      ctx.globalAlpha  = 0.04; ctx.fillStyle = '#00d4ff';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.min(W*.15,H*.24,110)}px Outfit,Arial,sans-serif`;
      ctx.fillText('Aditya',W/2,H*.37);
      ctx.font = `400 ${Math.min(W*.065,H*.10,48)}px Outfit,Arial,sans-serif`;
      ctx.fillText('Software Developer',W/2,H*.60);
      ctx.globalAlpha = 1;
    }

    // Swipe direction arrow watermark
    if (swipeDir !== 0) {
      const now = Date.now();
      const age = now - lastSwipe;
      const alpha = Math.max(0, 1 - age/600) * 0.3;
      ctx.globalAlpha  = alpha;
      ctx.fillStyle    = swipeDir>0 ? '#00d4ff' : '#c084fc';
      ctx.font = `bold ${H*.25}px Arial`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(swipeDir>0 ? '→' : '←', W/2, H/2);
      ctx.globalAlpha = 1;
      if (age > 600) swipeDir = 0;
    }

    // Hand cursor ring
    if (handVis) {
      const hx = handX*W, hy = handY*H;
      ctx.globalAlpha = .6; ctx.strokeStyle = '#00d4ff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(hx,hy,22,0,Math.PI*2); ctx.stroke();
      ctx.globalAlpha = .4; ctx.fillStyle = '#00d4ff';
      ctx.beginPath(); ctx.arc(hx,hy,5,0,Math.PI*2); ctx.fill();
      ctx.globalAlpha = 1;
    }

    drawTrail();
  }

  /* ════════════════════════════════
     SWIPE DETECTOR
     Called every frame with new hand X position
  ════════════════════════════════ */
  function checkSwipe(nx, ny) {
    // Keep rolling history of X positions
    xHistory.push(nx);
    if (xHistory.length > SWIPE_HISTORY) xHistory.shift();

    // Add trail point
    trailPts.push({
      x: nx * gCanvas.width,
      y: ny * gCanvas.height,
      age: 0
    });

    if (xHistory.length < SWIPE_HISTORY) return;

    const now  = Date.now();
    if (now - lastSwipe < SWIPE_COOLDOWN) return;

    const delta = xHistory[xHistory.length-1] - xHistory[0];

    if (Math.abs(delta) > SWIPE_THRESHOLD) {
      lastSwipe = now;
      xHistory  = [];
      trailPts  = [];
      swipeDir  = delta > 0 ? 1 : -1;

      // Trigger deck swipe!
      const deckVisible = !document.getElementById('proj-deck').classList.contains('hidden');
      if (!deckVisible) {
        // First swipe — open deck
        showDeck();
        setStatus(delta>0 ? '👉 Swiped right — showing projects!' : '👈 Swiped left — showing projects!', 'green');
      } else {
        // Subsequent swipes — navigate cards
        // Right swipe = previous card (natural feel), Left = next
        deckStep(delta>0 ? -1 : 1);
        setStatus(delta>0 ? '👈 Previous project' : '👉 Next project', 'green');
      }
    }
  }

  /* ════════════════════════════════
     SKELETON DRAW
  ════════════════════════════════ */
  function drawSkeleton(lms) {
    if (!oCtx || !gOver) return;
    const W = gOver.width, H = gOver.height;
    oCtx.clearRect(0,0,W,H);
    const conn = [
      [0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],
      [0,9],[9,10],[10,11],[11,12],[0,13],[13,14],[14,15],[15,16],
      [0,17],[17,18],[18,19],[19,20],[5,9],[9,13],[13,17]
    ];
    oCtx.strokeStyle='rgba(0,212,255,.7)'; oCtx.lineWidth=2;
    conn.forEach(([a,b])=>{
      const pa=lms[a],pb=lms[b];
      oCtx.beginPath(); oCtx.moveTo((1-pa.x)*W,pa.y*H); oCtx.lineTo((1-pb.x)*W,pb.y*H); oCtx.stroke();
    });
    lms.forEach(lm=>{
      oCtx.beginPath(); oCtx.arc((1-lm.x)*W,lm.y*H,4,0,Math.PI*2);
      oCtx.fillStyle='#00d4ff'; oCtx.fill();
    });
  }

  /* ════════════════════════════════
     GESTURE CLASSIFIER
  ════════════════════════════════ */
  function classify(lms) {
    const tips=[8,12,16,20], base=[5,9,13,17];
    const up  = tips.map((t,i)=>lms[t].y<lms[base[i]].y);
    const n   = up.filter(Boolean).length;
    if (n>=4)                              return 'scatter';
    if (up[0]&&!up[1]&&!up[2]&&!up[3])   return 'freeze';
    if (n===0)                             return 'formText';
    return 'float';
  }

  /* ════════════════════════════════
     MOUSE / TOUCH FALLBACK
  ════════════════════════════════ */
  let mouseSwipeStartX = null;

  gCanvas.addEventListener('mousemove', e => {
    const r = gCanvas.getBoundingClientRect();
    handX = (e.clientX-r.left)/r.width;
    handY = (e.clientY-r.top)/r.height;
    handVis = true;

    // Mouse swipe detection (hold + drag)
    if (e.buttons === 1) {
      xHistory.push(handX);
      if (xHistory.length > SWIPE_HISTORY) xHistory.shift();
      trailPts.push({ x:e.clientX-r.left, y:e.clientY-r.top, age:0 });
      const now = Date.now();
      if (xHistory.length >= SWIPE_HISTORY && now-lastSwipe > SWIPE_COOLDOWN) {
        const delta = xHistory[xHistory.length-1]-xHistory[0];
        if (Math.abs(delta) > SWIPE_THRESHOLD) {
          lastSwipe = now; xHistory = []; trailPts = [];
          swipeDir = delta>0?1:-1;
          const vis = !document.getElementById('proj-deck').classList.contains('hidden');
          if (!vis) showDeck();
          else deckStep(delta>0?-1:1);
        }
      }
    }
  });
  gCanvas.addEventListener('mouseleave', ()=>{ handVis=false; });

  // Touch swipe on canvas
  let touchStartX = null;
  gCanvas.addEventListener('touchstart', e=>{
    touchStartX = e.touches[0].clientX;
  }, {passive:true});
  gCanvas.addEventListener('touchmove', e=>{
    e.preventDefault();
    const r=gCanvas.getBoundingClientRect(), t=e.touches[0];
    handX=(t.clientX-r.left)/r.width; handY=(t.clientY-r.top)/r.height; handVis=true;
    trailPts.push({x:t.clientX-r.left, y:t.clientY-r.top, age:0});
  },{passive:false});
  gCanvas.addEventListener('touchend', e=>{
    handVis=false;
    if (touchStartX===null) return;
    const dx = (e.changedTouches[0].clientX - touchStartX) / gCanvas.width;
    if (Math.abs(dx)>0.15) {
      swipeDir = dx>0?1:-1;
      const vis=!document.getElementById('proj-deck').classList.contains('hidden');
      if (!vis) showDeck(); else deckStep(dx>0?-1:1);
    }
    touchStartX=null; trailPts=[];
  });

  /* ════════════════════════════════
     CAMERA + MEDIAPIPE
  ════════════════════════════════ */
  async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('⚠ Camera not available',''); return;
    }
    setStatus('Requesting camera…','amber');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:640,height:480}});
      gVideo.srcObject = stream;
      gVideo.classList.add('on');
      if (gOver) gOver.classList.add('on');
      await gVideo.play().catch(()=>{});
      setStatus('Loading hand model…','amber');
      loadModel();
    } catch {
      setStatus('⚠ Camera denied — use mouse drag or buttons','');
    }
  }

  function loadModel() {
    const s = document.createElement('script');
    s.type  = 'module';
    s.textContent = `
      try {
        const { FilesetResolver, HandLandmarker } =
          await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs');
        const v = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
        const hl = await HandLandmarker.createFromOptions(v, {
          baseOptions:{
            modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate:'GPU'
          },
          runningMode:'VIDEO', numHands:1
        });
        window.__hl = hl;
        document.dispatchEvent(new Event('hlReady'));
      } catch(e) { document.dispatchEvent(new CustomEvent('hlFail',{detail:e.message})); }
    `;
    document.head.appendChild(s);
    document.addEventListener('hlReady',()=>{
      setStatus('✅ Ready — swipe or show gestures!','green');
      detectLoop();
    },{once:true});
    document.addEventListener('hlFail',e=>{
      setStatus('⚠ Model failed — use mouse drag','amber');
      console.warn('[Gesture]',e.detail);
    },{once:true});
    setTimeout(()=>{ if(!window.__hl) setStatus('⚠ Timed out — use mouse drag',''); },22000);
  }

  function detectLoop() {
    let lastTs=-1;
    const LABELS={
      scatter:'🖐️ Open — Scattering!',
      formText:'✊ Fist — Forming name!',
      freeze:'☝️ Frozen',
      float:'✋ Tracking — swipe to browse!'
    };
    if (gOver&&gVideo){gOver.width=gVideo.videoWidth||640;gOver.height=gVideo.videoHeight||480;}

    (function detect(ts){
      requestAnimationFrame(detect);
      if (!window.__hl||gVideo.paused||gVideo.ended) return;
      if (ts===lastTs) return;
      lastTs=ts;

      const res=window.__hl.detectForVideo(gVideo,ts);
      if (res.landmarks?.length>0) {
        const lms=res.landmarks[0];
        const mx=1-lms[0].x, my=lms[0].y;
        handVis=true; handX=mx; handY=my;

        const g=classify(lms);
        // Only switch mode if not currently swiping
        const deckVis=!document.getElementById('proj-deck').classList.contains('hidden');

        // Fist gesture: if deck visible → close it
        if (g==='formText' && deckVis) {
          hideDeck();
          setStatus('✊ Closed — deck dismissed','green');
        } else {
          mode=g;
        }

        // Always feed into swipe detector (using index finger tip pos)
        const fx=1-lms[8].x, fy=lms[8].y;
        checkSwipe(fx,fy);

        drawSkeleton(lms);
        setStatus(LABELS[g]||'Tracking…','green');
      } else {
        handVis=false;
        if (mode!=='freeze') mode='float';
        if (oCtx&&gOver) oCtx.clearRect(0,0,gOver.width,gOver.height);
        setStatus('👋 Show your hand — swipe to browse projects!','green');
      }
    })(0);
  }

  /* ── Buttons ── */
  document.getElementById('g-btn-cam')?.addEventListener('click', startCamera);

  document.getElementById('g-btn-projects')?.addEventListener('click', () => {
    showDeck();
    setStatus('📂 Projects shown — use arrows or swipe','green');
  });

  document.getElementById('g-btn-text')?.addEventListener('click', () => {
    hideDeck(); mode='formText';
    setStatus('✨ Forming "Aditya · Software Developer"…','green');
  });

  document.getElementById('g-btn-scatter')?.addEventListener('click', () => {
    hideDeck(); mode='scatter'; handX=0.5; handY=0.5; handVis=true;
    setStatus('💥 Scattering!','amber');
    setTimeout(()=>{ if(mode==='scatter'){mode='float';handVis=false;setStatus('Move mouse or enable camera','');} },2400);
  });

  document.getElementById('g-btn-float')?.addEventListener('click', () => {
    hideDeck(); mode='float'; setStatus('Floating… move mouse over screen','');
  });

  /* ── Boot ── */
  resize();
  window.addEventListener('resize', resize);
  render();
  setStatus('Move mouse · drag to swipe · or click Enable Camera','');
}
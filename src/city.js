// Cyberpunk city — edge-to-edge sprawl, scroll zoom, drag pan
// Massive skyscrapers, neon accents, atmospheric haze

const NS = 'http://www.w3.org/2000/svg';

function createEl(tag, attrs = {}) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

// ─── Isometric projection ───
function iso(x, y, z) {
  return [
    (x - y) * 0.866,
    -(z * 0.85) + (x + y) * 0.5
  ];
}

function polyPoints(pts) {
  return pts.map(p => iso(...p).join(',')).join(' ');
}

// Seeded pseudo-random
function seeded(seed) {
  let s = seed;
  return () => { s = (s * 16807 + 0) % 2147483647; return (s - 1) / 2147483646; };
}

// ─── Building ───
function drawBuilding(x, y, w, d, h, isHero = false, seed = 0) {
  const g = createEl('g');
  if (isHero) {
    g.setAttribute('id', 'hero-building');
    g.style.cursor = 'pointer';
  }

  const rng = seeded(seed + x * 7 + y * 13);
  // Floor colors matching detail view: G=cyan, 1=orange, 2=yellow, R=magenta
  const heroFloorColors = [
    { stroke: '#00f0ff', fill: 'rgba(0, 240, 255,' },   // Ground
    { stroke: '#ff6600', fill: 'rgba(255, 102, 0,' },    // Floor 1
    { stroke: '#f0e800', fill: 'rgba(240, 232, 0,' },    // Floor 2
    { stroke: '#ff00aa', fill: 'rgba(255, 0, 170,' },    // Rooftop
  ];

  // Neon accent color for non-hero buildings
  const accentColors = ['#ff004d', '#ff6600', '#aa00ff', '#f0e800', '#00ff88', '#ff00aa'];
  const accent = accentColors[Math.abs(seed) % accentColors.length];
  const hasNeonSign = !isHero && rng() > 0.7;
  const hasRoofLight = !isHero && rng() > 0.5;

  // Non-hero face fills
  const topFill = 'rgba(25, 25, 45, 0.95)';
  const leftFill = 'rgba(18, 18, 35, 0.95)';
  const rightFill = 'rgba(12, 12, 25, 0.95)';

  const strokeColor = isHero ? '#00f0ff' : 'rgba(55, 55, 85, 0.8)';
  const strokeW = isHero ? '1.5' : '0.5';

  const heroColor = '#00f0ff';

  // Right face
  g.appendChild(createEl('polygon', {
    points: polyPoints([[x + w, y, 0], [x + w, y + d, 0], [x + w, y + d, h], [x + w, y, h]]),
    fill: isHero ? 'rgba(0, 240, 255, 0.025)' : rightFill, stroke: isHero ? heroColor : strokeColor, 'stroke-width': strokeW, 'stroke-linejoin': 'round',
  }));
  // Left face
  g.appendChild(createEl('polygon', {
    points: polyPoints([[x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, h], [x, y + d, h]]),
    fill: isHero ? 'rgba(0, 240, 255, 0.04)' : leftFill, stroke: isHero ? heroColor : strokeColor, 'stroke-width': strokeW, 'stroke-linejoin': 'round',
  }));
  // Top face
  g.appendChild(createEl('polygon', {
    points: polyPoints([[x, y, h], [x + w, y, h], [x + w, y + d, h], [x, y + d, h]]),
    fill: isHero ? 'rgba(0, 240, 255, 0.08)' : topFill, stroke: isHero ? heroColor : strokeColor, 'stroke-width': strokeW, 'stroke-linejoin': 'round',
  }));

  // ── Windows ──
  if (isHero) {
    const floors = Math.floor(h / 16);
    for (let f = 0; f < floors; f++) {
      const wz = 3 + f * 16;
      for (let wy = y + 3; wy + 5 < y + d; wy += 9) {
        g.appendChild(createEl('polygon', {
          points: polyPoints([[x + w, wy, wz], [x + w, wy + 5, wz], [x + w, wy + 5, wz + 8], [x + w, wy, wz + 8]]),
          fill: heroColor, 'fill-opacity': '0.12', stroke: heroColor, 'stroke-width': '0.5',
        }));
      }
      for (let wx = x + 3; wx + 5 < x + w; wx += 9) {
        g.appendChild(createEl('polygon', {
          points: polyPoints([[wx, y + d, wz], [wx + 5, y + d, wz], [wx + 5, y + d, wz + 8], [wx, y + d, wz + 8]]),
          fill: heroColor, 'fill-opacity': '0.12', stroke: heroColor, 'stroke-width': '0.5',
        }));
      }
    }
  } else {
    // Random lit windows — warm amber or blue-white
    const floors = Math.floor(h / 12);
    for (let f = 0; f < floors; f++) {
      const wz = 2 + f * 12;
      for (let wy = y + 2; wy + 3 < y + d; wy += 6) {
        const lit = rng() < 0.35;
        const color = lit ? (rng() > 0.6 ? 'rgba(120, 200, 255, 0.3)' : 'rgba(255, 220, 140, 0.25)') : 'rgba(30, 30, 50, 0.3)';
        g.appendChild(createEl('polygon', {
          points: polyPoints([[x + w, wy, wz], [x + w, wy + 3, wz], [x + w, wy + 3, wz + 4], [x + w, wy, wz + 4]]),
          fill: color, stroke: 'none',
        }));
      }
      for (let wx = x + 2; wx + 3 < x + w; wx += 6) {
        const lit = rng() < 0.35;
        const color = lit ? (rng() > 0.6 ? 'rgba(120, 200, 255, 0.25)' : 'rgba(255, 220, 140, 0.2)') : 'rgba(30, 30, 50, 0.25)';
        g.appendChild(createEl('polygon', {
          points: polyPoints([[wx, y + d, wz], [wx + 3, y + d, wz], [wx + 3, y + d, wz + 4], [wx, y + d, wz + 4]]),
          fill: color, stroke: 'none',
        }));
      }
    }
  }

  // ── Neon sign on right face ──
  if (hasNeonSign) {
    const signZ = h * 0.4 + rng() * h * 0.3;
    const signY = y + 2;
    const signW = Math.min(d - 4, 12);
    g.appendChild(createEl('polygon', {
      points: polyPoints([[x + w, signY, signZ], [x + w, signY + signW, signZ], [x + w, signY + signW, signZ + 5], [x + w, signY, signZ + 5]]),
      fill: accent, 'fill-opacity': '0.25', stroke: accent, 'stroke-width': '0.8', 'stroke-opacity': '0.7',
    }));
  }

  // ── Roof light ──
  if (hasRoofLight) {
    const [lx, ly] = iso(x + w / 2, y + d / 2, h + 1);
    g.appendChild(createEl('circle', {
      cx: lx, cy: ly, r: 1.2,
      fill: rng() > 0.5 ? '#ff004d' : '#ff6600', 'fill-opacity': '0.5',
    }));
  }

  return g;
}

// ─── Road ───
function drawRoad(x, y, w, d) {
  const g = createEl('g');

  g.appendChild(createEl('polygon', {
    points: polyPoints([[x, y, 0], [x + w, y, 0], [x + w, y + d, 0], [x, y + d, 0]]),
    fill: 'rgba(18, 18, 26, 0.95)', stroke: 'none',
  }));

  // Curb lines (brighter)
  const edges = [
    [[x, y, 0], [x + w, y, 0]],
    [[x + w, y, 0], [x + w, y + d, 0]],
    [[x + w, y + d, 0], [x, y + d, 0]],
    [[x, y + d, 0], [x, y, 0]],
  ];
  for (const [p1, p2] of edges) {
    const [x1, y1] = iso(...p1);
    const [x2, y2] = iso(...p2);
    g.appendChild(createEl('line', {
      x1, y1, x2, y2, stroke: 'rgba(70, 70, 95, 0.5)', 'stroke-width': '0.6',
    }));
  }

  // Dashed center — horizontal
  if (w > d) {
    const mid = y + d / 2;
    const steps = Math.ceil(w / 10);
    for (let i = 0; i < steps; i++) {
      const t1 = x + (i / steps) * w;
      const t2 = x + ((i + 0.4) / steps) * w;
      const [lx1, ly1] = iso(t1, mid, 0);
      const [lx2, ly2] = iso(t2, mid, 0);
      g.appendChild(createEl('line', {
        x1: lx1, y1: ly1, x2: lx2, y2: ly2,
        stroke: 'rgba(120, 120, 140, 0.18)', 'stroke-width': '0.5',
      }));
    }
  } else {
    // Vertical road
    const mid = x + w / 2;
    const steps = Math.ceil(d / 10);
    for (let i = 0; i < steps; i++) {
      const t1 = y + (i / steps) * d;
      const t2 = y + ((i + 0.4) / steps) * d;
      const [lx1, ly1] = iso(mid, t1, 0);
      const [lx2, ly2] = iso(mid, t2, 0);
      g.appendChild(createEl('line', {
        x1: lx1, y1: ly1, x2: lx2, y2: ly2,
        stroke: 'rgba(120, 120, 140, 0.15)', 'stroke-width': '0.5',
      }));
    }
  }

  return g;
}

// ─── Glow filter ───
function createHeroGlow(defs) {
  const filter = createEl('filter', {
    id: 'hero-glow', x: '-80%', y: '-80%', width: '260%', height: '260%',
  });
  const layers = [
    { std: '3', alpha: '1' },
    { std: '10', alpha: '0.4' },
    { std: '25', alpha: '0.15' },
  ];
  layers.forEach((l, i) => {
    filter.appendChild(createEl('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: l.std, result: `b${i}` }));
    filter.appendChild(createEl('feColorMatrix', { in: `b${i}`, type: 'matrix', result: `c${i}`,
      values: `0 0 0 0 0  0 0 0 0 0.94  0 0 0 0 1  0 0 0 ${l.alpha} 0` }));
  });
  const merge = createEl('feMerge');
  for (let i = layers.length - 1; i >= 0; i--) merge.appendChild(createEl('feMergeNode', { in: `c${i}` }));
  merge.appendChild(createEl('feMergeNode', { in: 'SourceGraphic' }));
  filter.appendChild(merge);
  defs.appendChild(filter);
}

// ─── Atmospheric haze gradient ───
function createHaze(defs) {
  const grad = createEl('linearGradient', { id: 'haze', x1: '0', y1: '0', x2: '0', y2: '1' });
  grad.appendChild(createEl('stop', { offset: '0%', 'stop-color': '#050508', 'stop-opacity': '0' }));
  grad.appendChild(createEl('stop', { offset: '65%', 'stop-color': '#050508', 'stop-opacity': '0' }));
  grad.appendChild(createEl('stop', { offset: '100%', 'stop-color': '#0a0a15', 'stop-opacity': '0.6' }));
  defs.appendChild(grad);
}

// ─── Particles ───
function createParticles() {
  const g = createEl('g');
  for (let i = 0; i < 15; i++) {
    const px = -600 + Math.random() * 1200;
    const py = -200 + Math.random() * 800;
    const r = 0.4 + Math.random() * 0.8;
    const dur = (5 + Math.random() * 8).toFixed(1) + 's';
    const range = 15 + Math.random() * 35;
    const op = 0.05 + Math.random() * 0.15;
    const c = createEl('circle', { cx: px, cy: py, r, fill: '#00f0ff', opacity: op });
    c.appendChild(createEl('animate', { attributeName: 'cy', from: py, to: py - range, dur, repeatCount: 'indefinite' }));
    c.appendChild(createEl('animate', { attributeName: 'opacity', values: `${op};${op * 0.05};${op}`, dur, repeatCount: 'indefinite' }));
    g.appendChild(c);
  }
  return g;
}

// ─── City generation ───
function generateCity() {
  const blockSize = 65;
  const roadWidth = 20;
  const cols = 13;
  const rows = 11;
  const heroCol = Math.floor(cols / 2);
  const heroRow = Math.floor(rows / 2);

  // Total step includes road
  const step = blockSize + roadWidth;

  // Offset so hero block is at origin
  const ox = -heroCol * step;
  const oy = -heroRow * step;

  const buildings = [];
  const roads = [];
  const streetLights = [];

  // Roads run between blocks:
  // Horizontal roads at y = oy + row * step + blockSize  (bottom edge of each row of blocks)
  // Vertical roads at x = ox + col * step + blockSize    (right edge of each col of blocks)

  const totalW = cols * step + roadWidth;
  const totalH = rows * step + roadWidth;
  const startX = ox;
  const startY = oy;

  // Horizontal roads (between rows)
  for (let r = 0; r <= rows; r++) {
    const ry = oy + r * step - roadWidth;
    roads.push({ x: startX - roadWidth, y: ry, w: totalW + roadWidth, d: roadWidth });
  }
  // Vertical roads (between cols)
  for (let c = 0; c <= cols; c++) {
    const rx = ox + c * step - roadWidth;
    roads.push({ x: rx, y: startY - roadWidth, w: roadWidth, d: totalH + roadWidth });
  }

  // Street lights at intersection centers + signal positions at block corners
  const signalCorners = [];
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      // Intersection center (for street lights)
      const lx = ox + c * step - roadWidth / 2;
      const ly = oy + r * step - roadWidth / 2;
      streetLights.push({ x: lx, y: ly });

      // Signal positions: block corners around this intersection
      // Each intersection touches up to 4 block corners
      // Place signal on corner just inside the block (offset 2 units from road)
      if (r > 0 && c > 0) {
        // Bottom-right corner of block (row-1, col-1)
        signalCorners.push({ x: ox + c * step - 3, y: oy + r * step - 3, seed: r * 100 + c });
      }
      if (r > 0 && c < cols) {
        // Bottom-left corner of block (row-1, col)
        signalCorners.push({ x: ox + c * step + roadWidth + 1, y: oy + r * step - 3, seed: r * 100 + c + 50 });
      }
    }
  }

  // Buildings — 2-4 per block, tightly packed like a real city
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const bx = ox + col * step;
      const by = oy + row * step;
      const seed = col * 31 + row * 47;
      const rng = seeded(seed);

      if (col === heroCol && row === heroRow) {
        const hw = 44, hd = 38;
        buildings.push({
          x: bx + (blockSize - hw) / 2,
          y: by + (blockSize - hd) / 2,
          w: hw, d: hd, h: 110, isHero: true, seed,
        });
        continue;
      }

      const dc = Math.sqrt((col - heroCol) ** 2 + (row - heroRow) ** 2);
      const maxH = dc < 2 ? 150 : dc < 3 ? 110 : dc < 5 ? 80 : 50;
      const minH = dc < 3 ? 30 : 12;

      // Pack 2-4 buildings per block in a 2x2 grid layout
      const half = blockSize / 2;
      const gap = 3;
      const slots = [
        { x: bx + 2, y: by + 2, mw: half - gap, md: half - gap },
        { x: bx + half + 1, y: by + 2, mw: half - gap, md: half - gap },
        { x: bx + 2, y: by + half + 1, mw: half - gap, md: half - gap },
        { x: bx + half + 1, y: by + half + 1, mw: half - gap, md: half - gap },
      ];

      // How many slots to fill: 2-4
      const fill = 2 + Math.floor(rng() * 3); // 2, 3, or 4
      const usedSlots = slots.slice(0, fill);
      // Shuffle slightly
      if (rng() > 0.5 && usedSlots.length > 2) {
        usedSlots[1] = slots[2];
        if (usedSlots.length > 2) usedSlots[2] = slots[1];
      }

      for (let si = 0; si < usedSlots.length; si++) {
        const s = usedSlots[si];
        const bw = 10 + Math.floor(rng() * (s.mw - 10));
        const bd = 10 + Math.floor(rng() * (s.md - 10));
        const bh = minH + Math.floor(rng() * (maxH - minH));
        buildings.push({
          x: s.x + Math.floor((s.mw - bw) / 2),
          y: s.y + Math.floor((s.md - bd) / 2),
          w: bw, d: bd, h: bh, isHero: false, seed: seed + si,
        });
      }
    }
  }

  return { buildings, roads, streetLights, signalCorners, roadWidth, step, ox, oy, cols, rows };
}

// ─── Street light at intersection ───
function drawStreetLight(x, y) {
  const g = createEl('g');
  const [sx, sy] = iso(x, y, 0);

  // Glow on ground
  g.appendChild(createEl('circle', {
    cx: sx, cy: sy, r: 8,
    fill: 'rgba(255, 200, 100, 0.06)', stroke: 'none',
  }));

  // Light dot
  g.appendChild(createEl('circle', {
    cx: sx, cy: sy - 2, r: 1,
    fill: 'rgba(255, 220, 140, 0.5)', stroke: 'none',
  }));

  return g;
}

// ─── Traffic signal — placed on sidewalk corner ───
function drawTrafficSignal(cornerX, cornerY, seed) {
  const g = createEl('g');
  // Position on the sidewalk corner (3D coords, slightly above ground)
  const [sx, sy] = iso(cornerX, cornerY, 0);
  const poleH = 7;

  // Pole
  g.appendChild(createEl('line', {
    x1: sx, y1: sy, x2: sx, y2: sy - poleH,
    stroke: 'rgba(90, 90, 110, 0.7)', 'stroke-width': '0.6',
  }));

  // Housing box
  g.appendChild(createEl('rect', {
    x: sx - 1.5, y: sy - poleH - 5, width: 3, height: 5,
    fill: 'rgba(25, 25, 35, 0.95)', stroke: 'rgba(70, 70, 90, 0.5)', 'stroke-width': '0.3', rx: '0.5',
  }));

  // Red light (top)
  const red = createEl('circle', { cx: sx, cy: sy - poleH - 3.5, r: 0.8, fill: '#ff2200' });
  // Green light (bottom)
  const green = createEl('circle', { cx: sx, cy: sy - poleH - 1.2, r: 0.8, fill: '#00ff44' });

  const dur = '5s';
  const offset = ((seed * 7) % 5) + 's';
  red.appendChild(createEl('animate', {
    attributeName: 'fill-opacity', values: '0.85;0.85;0.1;0.1', dur, repeatCount: 'indefinite', begin: offset,
  }));
  green.appendChild(createEl('animate', {
    attributeName: 'fill-opacity', values: '0.1;0.1;0.7;0.7', dur, repeatCount: 'indefinite', begin: offset,
  }));

  g.appendChild(red);
  g.appendChild(green);

  // Ground glow from signal
  g.appendChild(createEl('circle', {
    cx: sx, cy: sy, r: 4,
    fill: 'rgba(255, 50, 0, 0.04)', stroke: 'none',
  }));

  return g;
}

// ─── Isometric car shape (static, no animation) ───
function isoOff(dx, dy, dz) {
  return [(dx - dy) * 0.866, -(dz * 0.85) + (dx + dy) * 0.5];
}

function createCarShape(bodyColor, axis) {
  const g = createEl('g');
  const H = 2.5;
  let corners;
  if (axis === 'x+' || axis === 'x-') {
    const L = 8, W = 4, flip = axis === 'x-';
    corners = { fl: [flip?0:L,0], fr: [flip?0:L,W], bl: [flip?L:0,0], br: [flip?L:0,W] };
  } else {
    const L = 8, W = 4, flip = axis === 'y-';
    corners = { fl: [0,flip?0:L], fr: [W,flip?0:L], bl: [0,flip?L:0], br: [W,flip?L:0] };
  }
  const p = (x,y,z) => isoOff(x,y,z);
  const { fl, fr, bl, br } = corners;
  const gfl=p(fl[0],fl[1],0), gfr=p(fr[0],fr[1],0), gbl=p(bl[0],bl[1],0), gbr=p(br[0],br[1],0);
  const rfl=p(fl[0],fl[1],H), rfr=p(fr[0],fr[1],H), rbl=p(bl[0],bl[1],H), rbr=p(br[0],br[1],H);
  const pts = (...a) => a.map(c=>c.join(',')).join(' ');

  g.appendChild(createEl('polygon',{points:pts(gbl,gbr,rbr,rbl),fill:bodyColor,stroke:'rgba(255,255,255,0.08)','stroke-width':'0.2'}));
  g.appendChild(createEl('polygon',{points:pts(gfr,gbr,rbr,rfr),fill:bodyColor,stroke:'rgba(255,255,255,0.12)','stroke-width':'0.25'}));
  g.appendChild(createEl('polygon',{points:pts(gfl,gbl,rbl,rfl),fill:bodyColor,stroke:'rgba(255,255,255,0.06)','stroke-width':'0.2'}));
  g.appendChild(createEl('polygon',{points:pts(gfl,gfr,rfr,rfl),fill:bodyColor,stroke:'rgba(255,255,255,0.15)','stroke-width':'0.25'}));
  g.appendChild(createEl('polygon',{points:pts(rfl,rfr,rbr,rbl),fill:bodyColor,stroke:'rgba(255,255,255,0.1)','stroke-width':'0.2'}));

  const ho = 0.25;
  const h1=p(fl[0]+(fr[0]-fl[0])*ho,fl[1]+(fr[1]-fl[1])*ho,0.8);
  const h2=p(fl[0]+(fr[0]-fl[0])*(1-ho),fl[1]+(fr[1]-fl[1])*(1-ho),0.8);
  g.appendChild(createEl('circle',{cx:h1[0],cy:h1[1],r:0.7,fill:'rgba(255,255,200,0.85)'}));
  g.appendChild(createEl('circle',{cx:h2[0],cy:h2[1],r:0.7,fill:'rgba(255,255,200,0.85)'}));
  g.appendChild(createEl('circle',{cx:h1[0],cy:h1[1],r:2.5,fill:'rgba(255,255,200,0.08)'}));
  g.appendChild(createEl('circle',{cx:h2[0],cy:h2[1],r:2.5,fill:'rgba(255,255,200,0.08)'}));

  const t1=p(bl[0]+(br[0]-bl[0])*ho,bl[1]+(br[1]-bl[1])*ho,0.8);
  const t2=p(bl[0]+(br[0]-bl[0])*(1-ho),bl[1]+(br[1]-bl[1])*(1-ho),0.8);
  g.appendChild(createEl('circle',{cx:t1[0],cy:t1[1],r:0.5,fill:'rgba(255,30,30,0.8)'}));
  g.appendChild(createEl('circle',{cx:t2[0],cy:t2[1],r:0.5,fill:'rgba(255,30,30,0.8)'}));

  return g;
}

// ─── Traffic Simulation Engine ───
export class TrafficSim {
  constructor(roads, roadWidth, step, ox, oy, cols, rows) {
    this.roads = roads;
    this.rw = roadWidth;
    this.step = step;
    this.ox = ox;
    this.oy = oy;
    this.cols = cols;
    this.rows = rows;
    this.cars = [];
    this.lanes = {};
    this.carGroup = createEl('g');
    this.lastTime = 0;
    this.running = false;
    this.spawnCars();
    this.tick = this.tick.bind(this);
  }

  getSignalState(seed, time, isHTraffic) {
    const offset = ((seed * 7) % 5);
    const phase = (((time - offset) % 5) + 5) % 5;
    const greenForH = phase >= 2.5;
    return isHTraffic ? (greenForH ? 'go' : 'stop') : (greenForH ? 'stop' : 'go');
  }

  getIntersections(road) {
    const isH = road.w > road.d;
    const results = [];
    if (isH) {
      for (let c = 0; c <= this.cols; c++) {
        const vx = this.ox + c * this.step - this.rw / 2;
        const t = (vx - road.x) / road.w;
        if (t > 0.01 && t < 0.99) {
          const rIdx = Math.round((road.y + road.d / 2 - this.oy + this.rw) / this.step);
          results.push({ t, seed: rIdx * 100 + c, isH: true });
        }
      }
    } else {
      for (let r = 0; r <= this.rows; r++) {
        const hy = this.oy + r * this.step - this.rw / 2;
        const t = (hy - road.y) / road.d;
        if (t > 0.01 && t < 0.99) {
          const cIdx = Math.round((road.x + road.w / 2 - this.ox + this.rw) / this.step);
          results.push({ t, seed: r * 100 + cIdx, isH: false });
        }
      }
    }
    results.sort((a, b) => a.t - b.t);
    return results;
  }

  spawnCars() {
    const colors = ['rgba(35,35,55,0.85)','rgba(55,25,25,0.8)','rgba(25,30,50,0.8)','rgba(45,45,45,0.8)','rgba(20,40,50,0.8)'];
    let seed = 200;

    for (const road of this.roads) {
      const isH = road.w > road.d;
      const roadLen = isH ? road.w : road.d;
      const carsPerLane = Math.max(1, Math.floor(roadLen / 400));
      const ixs = this.getIntersections(road);

      for (let lane = 0; lane < 2; lane++) {
        const dir = lane === 0 ? 1 : -1;
        const laneKey = `${road.x},${road.y},${lane}`;
        this.lanes[laneKey] = [];

        let axis, laneWorldPos;
        if (isH) {
          laneWorldPos = road.y + (lane === 0 ? this.rw * 0.28 : this.rw * 0.72);
          axis = dir > 0 ? 'x+' : 'x-';
        } else {
          laneWorldPos = road.x + (lane === 0 ? this.rw * 0.28 : this.rw * 0.72);
          axis = dir > 0 ? 'y+' : 'y-';
        }

        // Compute start/end screen positions for this lane
        const sw = isH ? [road.x, laneWorldPos, 0] : [laneWorldPos, road.y, 0];
        const ew = isH ? [road.x + road.w, laneWorldPos, 0] : [laneWorldPos, road.y + road.d, 0];
        const ss = iso(...sw);
        const es = iso(...ew);

        // Prepare intersection list relative to direction
        const dirIxs = dir > 0 ? ixs : [...ixs].reverse().map(ix => ({ ...ix, t: 1 - ix.t }));

        for (let i = 0; i < carsPerLane; i++) {
          const rng = seeded(seed++);
          const color = colors[Math.floor(rng() * colors.length)];
          const el = createCarShape(color, axis);
          this.carGroup.appendChild(el);

          const pos = (i / carsPerLane + rng() * 0.08) % 1;

          const car = {
            el, road, isH, lane, dir, pos,
            speed: 0.002 + rng() * 0.0015, // slow cruise
            axis, laneKey,
            intersections: dirIxs,
            startScreen: ss, endScreen: es,
          };

          this.cars.push(car);
          this.lanes[laneKey].push(car);
        }
      }
    }
  }

  updateCar(car, dt, time) {
    const stopDist = 0.018;
    const minGap = 0.035;
    let shouldStop = false;

    // Check signal ahead
    for (const ix of car.intersections) {
      const dist = ix.t - car.pos;
      if (dist > 0 && dist < stopDist + 0.008) {
        if (this.getSignalState(ix.seed, time, ix.isH) === 'stop') {
          shouldStop = true;
          if (dist > stopDist * 0.3) car.pos = Math.min(car.pos, ix.t - stopDist);
          break;
        }
      }
      if (dist > 0.06) break;
    }

    // Check car ahead
    if (!shouldStop) {
      const laneCars = this.lanes[car.laneKey];
      for (const other of laneCars) {
        if (other === car) continue;
        let gap = other.pos - car.pos;
        if (gap < 0) gap += 1; // handle wrap
        if (gap > 0 && gap < minGap) { shouldStop = true; break; }
      }
    }

    if (!shouldStop) {
      car.pos += car.speed * dt * 60;
    }

    if (car.pos >= 1) car.pos -= 1;

    // Update SVG position
    const t = car.dir > 0 ? car.pos : 1 - car.pos;
    const sx = car.startScreen[0] + (car.endScreen[0] - car.startScreen[0]) * t;
    const sy = car.startScreen[1] + (car.endScreen[1] - car.startScreen[1]) * t;
    car.el.setAttribute('transform', `translate(${sx.toFixed(1)},${sy.toFixed(1)})`);
  }

  tick(timestamp) {
    if (!this.running) return;
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;
    const time = timestamp / 1000;

    for (const key in this.lanes) {
      this.lanes[key].sort((a, b) => a.pos - b.pos);
    }
    for (const car of this.cars) {
      this.updateCar(car, dt, time);
    }
    requestAnimationFrame(this.tick);
  }

  start() {
    this.running = true;
    this.lastTime = performance.now();
    requestAnimationFrame(this.tick);
  }

  stop() { this.running = false; }
}

// ─── Main export ───
export function createCity() {
  // Huge viewBox to fill screen — city extends well beyond viewport
  const svg = createEl('svg', {
    viewBox: '-800 -500 1600 1050',
    xmlns: NS,
    id: 'city-svg',
    preserveAspectRatio: 'xMidYMid slice',
  });

  const defs = createEl('defs');
  createHeroGlow(defs);
  createHaze(defs);
  svg.appendChild(defs);

  // Dark ground that extends beyond viewBox
  svg.appendChild(createEl('rect', { x: -2000, y: -2000, width: 4000, height: 4000, fill: '#050508' }));

  const { buildings, roads, streetLights, signalCorners, roadWidth, step, ox, oy, cols, rows } = generateCity();

  // Roads
  for (const r of roads) svg.appendChild(drawRoad(r.x, r.y, r.w, r.d));

  // Street lights at intersection centers
  for (const sl of streetLights) {
    svg.appendChild(drawStreetLight(sl.x, sl.y));
  }

  // Traffic signal at EVERY intersection — one corner per intersection
  for (const sc of signalCorners) {
    svg.appendChild(drawTrafficSignal(sc.x, sc.y, sc.seed));
  }

  // Traffic simulation
  const sim = new TrafficSim(roads, roadWidth, step, ox, oy, cols, rows);
  svg.appendChild(sim.carGroup);

  // Sort by depth
  buildings.sort((a, b) => (a.y + a.d / 2) - (b.y + b.d / 2));

  for (const b of buildings) {
    const bldg = drawBuilding(b.x, b.y, b.w, b.d, b.h, b.isHero, b.seed);
    if (b.isHero) bldg.setAttribute('filter', 'url(#hero-glow)');
    svg.appendChild(bldg);
  }

  // Atmospheric haze overlay
  svg.appendChild(createEl('rect', { x: -2000, y: -2000, width: 4000, height: 4000, fill: 'url(#haze)', 'pointer-events': 'none' }));

  // Particles
  svg.appendChild(createParticles());

  // Hint
  const hero = buildings.find(b => b.isHero);
  if (hero) {
    const [hx, hy] = iso(hero.x + hero.w / 2, hero.y + hero.d / 2, hero.h + 18);
    const hint = createEl('text', {
      x: hx, y: hy, fill: '#00f0ff', 'fill-opacity': '0.35',
      'font-family': "'Courier New', monospace", 'font-size': '7',
      'letter-spacing': '0.4em', 'text-anchor': 'middle',
      'pointer-events': 'none', class: 'city-hint',
    });
    hint.textContent = 'ENTER';
    svg.appendChild(hint);
  }

  return { svg, sim };
}

// ─── Zoom & Pan controls ───
export function enableZoomPan(svg) {
  let viewBox = { x: -800, y: -500, w: 1600, h: 1050 };
  let isPanning = false;
  let startPoint = { x: 0, y: 0 };
  let startVB = { ...viewBox };

  function updateViewBox() {
    svg.setAttribute('viewBox', `${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`);
  }

  // Zoom with scroll
  svg.addEventListener('wheel', (e) => {
    e.preventDefault();
    const zoomFactor = e.deltaY > 0 ? 1.08 : 0.92;

    // Get mouse position in SVG coords
    const rect = svg.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / rect.width;
    const my = (e.clientY - rect.top) / rect.height;

    const newW = Math.max(300, Math.min(3200, viewBox.w * zoomFactor));
    const newH = Math.max(197, Math.min(2100, viewBox.h * zoomFactor));

    // Zoom toward cursor
    viewBox.x += (viewBox.w - newW) * mx;
    viewBox.y += (viewBox.h - newH) * my;
    viewBox.w = newW;
    viewBox.h = newH;

    updateViewBox();
  }, { passive: false });

  // Pan with drag
  svg.addEventListener('mousedown', (e) => {
    if (e.target.closest('#hero-building')) return;
    isPanning = true;
    startPoint = { x: e.clientX, y: e.clientY };
    startVB = { ...viewBox };
    svg.style.cursor = 'grabbing';
  });

  window.addEventListener('mousemove', (e) => {
    if (!isPanning) return;
    const rect = svg.getBoundingClientRect();
    const dx = ((e.clientX - startPoint.x) / rect.width) * viewBox.w;
    const dy = ((e.clientY - startPoint.y) / rect.height) * viewBox.h;
    viewBox.x = startVB.x - dx;
    viewBox.y = startVB.y - dy;
    updateViewBox();
  });

  window.addEventListener('mouseup', () => {
    isPanning = false;
    svg.style.cursor = '';
  });

  // Touch support
  let lastTouchDist = 0;
  svg.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      isPanning = true;
      startPoint = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      startVB = { ...viewBox };
    } else if (e.touches.length === 2) {
      lastTouchDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
    }
  }, { passive: true });

  svg.addEventListener('touchmove', (e) => {
    if (e.touches.length === 1 && isPanning) {
      const rect = svg.getBoundingClientRect();
      const dx = ((e.touches[0].clientX - startPoint.x) / rect.width) * viewBox.w;
      const dy = ((e.touches[0].clientY - startPoint.y) / rect.height) * viewBox.h;
      viewBox.x = startVB.x - dx;
      viewBox.y = startVB.y - dy;
      updateViewBox();
    } else if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const factor = lastTouchDist / dist;
      const newW = Math.max(300, Math.min(3200, viewBox.w * factor));
      const newH = Math.max(197, Math.min(2100, viewBox.h * factor));
      viewBox.x += (viewBox.w - newW) * 0.5;
      viewBox.y += (viewBox.h - newH) * 0.5;
      viewBox.w = newW;
      viewBox.h = newH;
      lastTouchDist = dist;
      updateViewBox();
    }
  }, { passive: true });

  svg.addEventListener('touchend', () => { isPanning = false; });
}

export function getHeroBounds() {
  const hero = document.getElementById('hero-building');
  if (!hero) return null;
  return hero.getBoundingClientRect();
}

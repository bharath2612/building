// Front-facing elevation building renderer
// 2D flat front view — each floor stacked vertically with neon edges

import { gsap } from 'gsap';

const NS = 'http://www.w3.org/2000/svg';

// ─── Dimensions ───
const BW = 320;   // building width
const FH = 100;   // floor height
const FLOORS_COUNT = 4;
const GROUND_Y = FH * FLOORS_COUNT; // bottom of building
const MARGIN = 60; // margin around building

// ─── Colors ───
const COLORS = {
  G: { stroke: '#00f0ff', fill: 'rgba(0, 240, 255, 0.03)', label: 'ME' },
  1: { stroke: '#ff6600', fill: 'rgba(255, 102, 0, 0.03)', label: 'EARLY CAREER' },
  2: { stroke: '#f0e800', fill: 'rgba(240, 232, 0, 0.03)', label: 'RECENT CAREER' },
  R: { stroke: '#ff00aa', fill: 'rgba(255, 0, 170, 0.03)', label: 'THOUGHTS' },
};

// ─── Helper ───
function createEl(tag, attrs = {}) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

// ─── Glow filter (3-layer) ───
function createGlowFilter(id, r, g, b) {
  const filter = createEl('filter', {
    id, x: '-40%', y: '-40%', width: '180%', height: '180%',
  });

  // Tight
  filter.appendChild(createEl('feGaussianBlur', {
    in: 'SourceGraphic', stdDeviation: '2', result: 'b1',
  }));
  filter.appendChild(createEl('feColorMatrix', {
    in: 'b1', type: 'matrix', result: 'c1',
    values: `0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  0 0 0 1 0`,
  }));

  // Medium
  filter.appendChild(createEl('feGaussianBlur', {
    in: 'SourceGraphic', stdDeviation: '5', result: 'b2',
  }));
  filter.appendChild(createEl('feColorMatrix', {
    in: 'b2', type: 'matrix', result: 'c2',
    values: `0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  0 0 0 0.5 0`,
  }));

  // Wide
  filter.appendChild(createEl('feGaussianBlur', {
    in: 'SourceGraphic', stdDeviation: '12', result: 'b3',
  }));
  filter.appendChild(createEl('feColorMatrix', {
    in: 'b3', type: 'matrix', result: 'c3',
    values: `0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  0 0 0 0.25 0`,
  }));

  const merge = createEl('feMerge');
  ['c3', 'c2', 'c1', 'SourceGraphic'].forEach(inp => {
    merge.appendChild(createEl('feMergeNode', { in: inp }));
  });
  filter.appendChild(merge);
  return filter;
}

// ─── Window ───
function createWindow(x, y, w, h, color) {
  const g = createEl('g');

  // Lit fill
  g.appendChild(createEl('rect', {
    x, y, width: w, height: h,
    fill: color, 'fill-opacity': '0.06',
    stroke: 'none',
  }));

  // Frame
  g.appendChild(createEl('rect', {
    x, y, width: w, height: h,
    fill: 'none', stroke: color,
    'stroke-width': '0.6',
  }));

  // Horizontal divider (mullion)
  const midY = y + h / 2;
  g.appendChild(createEl('line', {
    x1: x, y1: midY, x2: x + w, y2: midY,
    stroke: color, 'stroke-width': '0.4',
  }));

  return g;
}

// ─── Door ───
function createDoor(x, y, w, h, color) {
  const g = createEl('g');

  g.appendChild(createEl('rect', {
    x, y, width: w, height: h,
    fill: color, 'fill-opacity': '0.04',
    stroke: color, 'stroke-width': '0.8',
  }));

  // Handle
  g.appendChild(createEl('circle', {
    cx: x + w - 6, cy: y + h / 2, r: 1.5,
    fill: color, 'fill-opacity': '0.6',
  }));

  // Arch top
  g.appendChild(createEl('line', {
    x1: x, y1: y, x2: x + w, y2: y,
    stroke: color, 'stroke-width': '1',
  }));

  return g;
}

// ─── Single floor ───
function createFloor(id, index) {
  const color = COLORS[id];
  const c = color.stroke;
  const y = GROUND_Y - (index + 1) * FH;
  const x = MARGIN;

  const g = createEl('g', { id: `floor-${id}`, class: 'floor-group' });
  g.style.cursor = 'pointer';

  // Floor fill (very subtle)
  g.appendChild(createEl('rect', {
    x, y, width: BW, height: FH,
    fill: color.fill, stroke: 'none',
  }));

  // Floor outline
  g.appendChild(createEl('rect', {
    x, y, width: BW, height: FH,
    fill: 'none', stroke: c, 'stroke-width': '1.2',
  }));

  // Floor separator line at bottom (thicker)
  g.appendChild(createEl('line', {
    x1: x, y1: y + FH, x2: x + BW, y2: y + FH,
    stroke: c, 'stroke-width': '1.5',
  }));

  if (id === 'G') {
    // Ground floor: elevator shaft occupies left side, door + windows to the right
    createDoor(x + SHAFT_W + 16, y + FH - 60, 35, 60, c)
      .childNodes.forEach(n => g.appendChild(n.cloneNode(true)));

    // Windows beside door (shifted right to avoid shaft area)
    const winY = y + 18;
    const winW = 28;
    const winH = 38;
    const winPositions = [SHAFT_W + 72, SHAFT_W + 117, SHAFT_W + 162, SHAFT_W + 207];
    for (const wx of winPositions) {
      g.appendChild(createWindow(x + wx, winY, winW, winH, c));
    }
  } else if (id === 'R') {
    // Rooftop: thinner, with antenna and details
    // Railing along top
    const railY = y - 8;
    for (let rx = x + 10; rx <= x + BW - 10; rx += 25) {
      g.appendChild(createEl('line', {
        x1: rx, y1: y, x2: rx, y2: railY,
        stroke: c, 'stroke-width': '0.5',
      }));
    }
    g.appendChild(createEl('line', {
      x1: x + 10, y1: railY, x2: x + BW - 10, y2: railY,
      stroke: c, 'stroke-width': '0.6',
    }));

    // Antenna
    const antX = x + BW / 2;
    g.appendChild(createEl('line', {
      x1: antX, y1: y, x2: antX, y2: y - 50,
      stroke: c, 'stroke-width': '1.2',
    }));
    g.appendChild(createEl('line', {
      x1: antX - 12, y1: y - 40, x2: antX + 12, y2: y - 40,
      stroke: c, 'stroke-width': '0.7',
    }));
    g.appendChild(createEl('line', {
      x1: antX - 8, y1: y - 45, x2: antX + 8, y2: y - 45,
      stroke: c, 'stroke-width': '0.7',
    }));
    // Tip
    g.appendChild(createEl('circle', {
      cx: antX, cy: y - 50, r: 2,
      fill: c, 'fill-opacity': '0.7',
    }));

    // Satellite dish (right side)
    const dishX = x + BW - 50;
    g.appendChild(createEl('line', {
      x1: dishX, y1: y, x2: dishX, y2: y - 15,
      stroke: c, 'stroke-width': '0.7',
    }));
    g.appendChild(createEl('line', {
      x1: dishX - 10, y1: y - 22, x2: dishX, y2: y - 13,
      stroke: c, 'stroke-width': '0.6',
    }));
    g.appendChild(createEl('line', {
      x1: dishX + 10, y1: y - 22, x2: dishX, y2: y - 13,
      stroke: c, 'stroke-width': '0.6',
    }));
    g.appendChild(createEl('line', {
      x1: dishX - 10, y1: y - 22, x2: dishX + 10, y2: y - 22,
      stroke: c, 'stroke-width': '0.6',
    }));

    // AC units
    for (const acX of [x + 30, x + 70]) {
      g.appendChild(createEl('rect', {
        x: acX, y: y + 15, width: 22, height: 14,
        fill: 'none', stroke: c, 'stroke-width': '0.5',
      }));
      // Fan lines
      g.appendChild(createEl('line', {
        x1: acX + 5, y1: y + 18, x2: acX + 5, y2: y + 26,
        stroke: c, 'stroke-width': '0.3',
      }));
      g.appendChild(createEl('line', {
        x1: acX + 11, y1: y + 18, x2: acX + 11, y2: y + 26,
        stroke: c, 'stroke-width': '0.3',
      }));
      g.appendChild(createEl('line', {
        x1: acX + 17, y1: y + 18, x2: acX + 17, y2: y + 26,
        stroke: c, 'stroke-width': '0.3',
      }));
    }
  } else {
    // Standard floors: windows grid (start after shaft)
    const winY = y + 18;
    const winW = 28;
    const winH = 55;
    const winGap = 15;
    const startX = SHAFT_W + 14; // start after elevator shaft
    const numWins = 6;
    for (let i = 0; i < numWins; i++) {
      const wx = x + startX + i * (winW + winGap);
      g.appendChild(createWindow(wx, winY, winW, winH, c));
    }
  }

  // Floor label (inside the floor, right-aligned, subtle)
  const label = createEl('text', {
    x: x + BW - 12,
    y: y + FH - 10,
    fill: c,
    'fill-opacity': '0',
    'font-family': "'Courier New', monospace",
    'font-size': '8',
    'text-anchor': 'end',
    'pointer-events': 'none',
    class: `floor-label floor-label-${id}`,
  });
  label.textContent = color.label;
  g.appendChild(label);

  return g;
}

// ─── Ground line + environment ───
function createEnvironment(defs) {
  const g = createEl('g', { id: 'environment' });

  // Ground line
  g.appendChild(createEl('line', {
    x1: 0, y1: GROUND_Y, x2: MARGIN * 2 + BW, y2: GROUND_Y,
    stroke: 'rgba(255, 255, 255, 0.08)', 'stroke-width': '1',
  }));

  // Ground reflection glow
  const gradId = 'ground-glow';
  const grad = createEl('linearGradient', { id: gradId, x1: '0', y1: '0', x2: '0', y2: '1' });
  grad.appendChild(createEl('stop', { offset: '0%', 'stop-color': '#00f0ff', 'stop-opacity': '0.06' }));
  grad.appendChild(createEl('stop', { offset: '100%', 'stop-color': '#00f0ff', 'stop-opacity': '0' }));
  defs.appendChild(grad);

  g.appendChild(createEl('rect', {
    x: MARGIN - 20, y: GROUND_Y,
    width: BW + 40, height: 60,
    fill: `url(#${gradId})`,
  }));

  // Ambient floating particles
  const particles = [
    { cx: 30, cy: 80, r: 1, color: '#00f0ff', dur: '7s', range: 30, op: 0.3 },
    { cx: MARGIN + BW + 30, cy: 150, r: 0.8, color: '#ff00aa', dur: '9s', range: 40, op: 0.2 },
    { cx: MARGIN + BW / 2, cy: 20, r: 0.6, color: '#f0e800', dur: '6s', range: 25, op: 0.25 },
    { cx: 20, cy: 300, r: 0.9, color: '#ff6600', dur: '8s', range: 35, op: 0.2 },
    { cx: MARGIN + BW + 40, cy: 350, r: 0.7, color: '#00f0ff', dur: '10s', range: 45, op: 0.15 },
  ];

  for (const p of particles) {
    const circle = createEl('circle', {
      cx: p.cx, cy: p.cy, r: p.r, fill: p.color, opacity: p.op,
    });
    circle.appendChild(createEl('animate', {
      attributeName: 'cy', from: p.cy, to: p.cy - p.range,
      dur: p.dur, repeatCount: 'indefinite',
    }));
    circle.appendChild(createEl('animate', {
      attributeName: 'opacity', values: `${p.op};${p.op * 0.1};${p.op}`,
      dur: p.dur, repeatCount: 'indefinite',
    }));
    g.appendChild(circle);
  }

  return g;
}

// ─── Elevator shaft ───
const SHAFT_W = 32; // elevator shaft width (wider)
const SHAFT_X = MARGIN + 4; // inside the building, flush with left wall
const LIFT_H = FH - 14; // lift car height
const LIFT_PAD = 7;

function createElevatorShaft() {
  const g = createEl('g', { id: 'elevator-shaft' });

  // Shaft background (full height of building)
  g.appendChild(createEl('rect', {
    x: SHAFT_X, y: 0, width: SHAFT_W, height: GROUND_Y,
    fill: 'rgba(5, 5, 12, 0.9)', stroke: 'rgba(50, 50, 80, 0.4)',
    'stroke-width': '0.5',
  }));

  // Right wall of shaft (divider between shaft and rooms)
  g.appendChild(createEl('line', {
    x1: SHAFT_X + SHAFT_W, y1: 0, x2: SHAFT_X + SHAFT_W, y2: GROUND_Y,
    stroke: 'rgba(60, 60, 90, 0.5)', 'stroke-width': '0.6',
  }));

  // Floor level markers inside shaft
  const floorIds = ['G', '1', '2', 'R'];
  for (let i = 0; i < FLOORS_COUNT; i++) {
    const fy = GROUND_Y - (i + 1) * FH;
    const c = COLORS[floorIds[i]].stroke;

    // Floor line
    g.appendChild(createEl('line', {
      x1: SHAFT_X, y1: fy + FH, x2: SHAFT_X + SHAFT_W, y2: fy + FH,
      stroke: 'rgba(50, 50, 75, 0.4)', 'stroke-width': '0.5',
    }));

    // Floor indicator dot
    g.appendChild(createEl('circle', {
      cx: SHAFT_X + SHAFT_W / 2, cy: fy + FH - 4, r: 1.5,
      fill: c, 'fill-opacity': '0.3',
      class: `shaft-dot shaft-dot-${floorIds[i]}`,
    }));
  }

  // Shaft rails (two vertical lines inside)
  g.appendChild(createEl('line', {
    x1: SHAFT_X + 4, y1: 0, x2: SHAFT_X + 4, y2: GROUND_Y,
    stroke: 'rgba(50, 50, 75, 0.3)', 'stroke-width': '0.4',
  }));
  g.appendChild(createEl('line', {
    x1: SHAFT_X + SHAFT_W - 4, y1: 0, x2: SHAFT_X + SHAFT_W - 4, y2: GROUND_Y,
    stroke: 'rgba(50, 50, 75, 0.3)', 'stroke-width': '0.4',
  }));

  // Lift car (starts at ground floor)
  const liftY = GROUND_Y - FH + LIFT_PAD;
  const lift = createEl('g', { id: 'elevator-car' });

  // Car body
  lift.appendChild(createEl('rect', {
    x: SHAFT_X + 3, y: liftY, width: SHAFT_W - 6, height: LIFT_H,
    fill: 'rgba(0, 240, 255, 0.06)', stroke: '#00f0ff',
    'stroke-width': '0.8', rx: '1',
  }));

  // Car roof line
  lift.appendChild(createEl('line', {
    x1: SHAFT_X + 5, y1: liftY + 2, x2: SHAFT_X + SHAFT_W - 5, y2: liftY + 2,
    stroke: '#00f0ff', 'stroke-width': '0.4',
  }));

  // Car cable (from top of shaft to top of car)
  const cable = createEl('line', {
    x1: SHAFT_X + SHAFT_W / 2, y1: 0,
    x2: SHAFT_X + SHAFT_W / 2, y2: liftY,
    stroke: 'rgba(0, 240, 255, 0.25)', 'stroke-width': '0.5',
    id: 'elevator-cable',
  });
  g.appendChild(cable);

  g.appendChild(lift);

  return g;
}

// ─── Main export ───
export function createBuilding() {
  const svgW = MARGIN * 2 + BW;
  const TOP_PAD = 80; // padding above rooftop
  const svgH = GROUND_Y + 80 + TOP_PAD;

  const svg = createEl('svg', {
    viewBox: `0 ${-TOP_PAD} ${svgW} ${svgH}`,
    xmlns: NS,
  });

  const defs = createEl('defs');

  const colorData = {
    G: [0, 0.94, 1],
    1: [1, 0.4, 0],
    2: [0.94, 0.91, 0],
    R: [1, 0, 0.67],
  };
  for (const [id, [r, g, b]] of Object.entries(colorData)) {
    defs.appendChild(createGlowFilter(`glow-${id}`, r, g, b));
  }
  svg.appendChild(defs);

  // Environment
  svg.appendChild(createEnvironment(defs));

  // Elevator shaft (behind building)
  svg.appendChild(createElevatorShaft());

  // Floors
  const floorOrder = [
    { id: 'G', index: 0 },
    { id: '1', index: 1 },
    { id: '2', index: 2 },
    { id: 'R', index: 3 },
  ];

  for (const { id, index } of floorOrder) {
    const floor = createFloor(id, index);
    floor.setAttribute('filter', `url(#glow-${id})`);
    svg.appendChild(floor);
  }

  return svg;
}

// ─── Stroke-dash prep ───
function prepareForDrawing(floorGroup) {
  const elements = floorGroup.querySelectorAll('rect[stroke]:not([stroke="none"]), line[stroke]:not([stroke="none"])');
  elements.forEach(el => {
    let length;
    if (el.tagName === 'rect') {
      const w = +el.getAttribute('width');
      const h = +el.getAttribute('height');
      length = 2 * (w + h);
    } else {
      const x1 = +el.getAttribute('x1'), y1 = +el.getAttribute('y1');
      const x2 = +el.getAttribute('x2'), y2 = +el.getAttribute('y2');
      length = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    }
    el.style.strokeDasharray = length;
    el.style.strokeDashoffset = length;
  });
}

// ─── Construction animation ───
export function animateConstruction(svg, soundEngine, onComplete) {
  const tl = gsap.timeline({
    onComplete: () => {
      if (soundEngine) soundEngine.playCompletionChime();
      if (onComplete) onComplete();
    }
  });

  // Fade in environment
  const env = svg.querySelector('#environment');
  if (env) {
    env.style.opacity = '0';
    tl.to(env, { opacity: 1, duration: 0.3, ease: 'power2.out' });
  }

  const floorOrder = ['G', '1', '2', 'R'];
  const pitches = [0.8, 1, 1.2, 1.5];

  floorOrder.forEach(id => {
    const group = svg.querySelector(`#floor-${id}`);
    if (group) {
      group.style.opacity = '0';
      prepareForDrawing(group);
    }
  });

  floorOrder.forEach((id, i) => {
    const group = svg.querySelector(`#floor-${id}`);
    if (!group) return;

    const elements = group.querySelectorAll('rect[stroke]:not([stroke="none"]), line[stroke]:not([stroke="none"])');

    tl.to(group, {
      opacity: 1,
      duration: 0.1,
      onStart: () => {
        if (soundEngine) soundEngine.playConstructionHit(pitches[i]);
      },
    }, `>+0.1`);

    tl.to(elements, {
      strokeDashoffset: 0,
      duration: 0.5,
      stagger: 0.015,
      ease: 'power2.inOut',
    }, '<');
  });
}

// ─── Floor index map ───
const FLOOR_INDEX = { G: 0, 1: 1, 2: 2, R: 3 };

// ─── Move elevator to a floor ───
// Returns a GSAP timeline so caller can sync content transitions
export function moveElevator(floorId) {
  const index = FLOOR_INDEX[floorId];
  const targetY = GROUND_Y - (index + 1) * FH + LIFT_PAD;

  const car = document.getElementById('elevator-car');
  const cable = document.getElementById('elevator-cable');
  if (!car || !cable) return null;

  // Get current car Y from its rect child
  const carRect = car.querySelector('rect');
  const currentY = parseFloat(carRect?.getAttribute('y') || (GROUND_Y - FH + LIFT_PAD));

  const duration = 0.5 + Math.abs(index - (GROUND_Y - currentY - LIFT_PAD) / FH) * 0.15;

  const tl = gsap.timeline();

  // Animate all elements inside the car group
  const carElements = car.querySelectorAll('rect, line');
  carElements.forEach(el => {
    if (el.tagName === 'rect') {
      const origY = parseFloat(el.getAttribute('y'));
      const newY = targetY + (origY - currentY);
      tl.to(el, { attr: { y: newY }, duration, ease: 'power2.inOut' }, 0);
    } else {
      const origY1 = parseFloat(el.getAttribute('y1'));
      const origY2 = parseFloat(el.getAttribute('y2'));
      const dy = targetY - currentY;
      tl.to(el, { attr: { y1: origY1 + dy, y2: origY2 + dy }, duration, ease: 'power2.inOut' }, 0);
    }
  });

  // Animate cable (bottom end follows car top)
  tl.to(cable, { attr: { y2: targetY }, duration, ease: 'power2.inOut' }, 0);

  // Flash the floor dot
  const dot = document.querySelector(`.shaft-dot-${floorId}`);
  if (dot) {
    tl.to(dot, { attr: { 'fill-opacity': 0.9 }, duration: 0.15 }, 0);
    tl.to(dot, { attr: { 'fill-opacity': 0.3 }, duration: 0.3 }, `>+0.2`);
  }

  // Dim all other dots
  const allDots = document.querySelectorAll('.shaft-dot');
  allDots.forEach(d => {
    if (!d.classList.contains(`shaft-dot-${floorId}`)) {
      gsap.to(d, { attr: { 'fill-opacity': 0.15 }, duration: 0.3 });
    }
  });

  return tl;
}

// ─── Floor highlighting ───
export function highlightFloor(floorId) {
  const floors = ['G', '1', '2', 'R'];
  floors.forEach(id => {
    const el = document.getElementById(`floor-${id}`);
    const label = el?.querySelector(`.floor-label-${id}`);
    if (el) {
      gsap.to(el, {
        opacity: id === floorId ? 1 : 0.2,
        duration: 0.4,
        ease: 'power2.out',
      });
    }
    if (label) {
      gsap.to(label, {
        attr: { 'fill-opacity': id === floorId ? 0.7 : 0 },
        duration: 0.3,
        ease: 'power2.out',
      });
    }
  });
}

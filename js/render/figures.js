// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Drawing: figures
   ====================================================================== */
const cv = byId('view'),
  ctx = cv.getContext('2d');
const C = THEME.canvas,
  S = THEME.scene;
let W = 0,
  Hh = 0,
  DPR = 1;
const CACHE = { scene: null, sceneKey: '', sprites: new Map() };
// Frame rate of the drawing, shown in the camera setup
const PACE = { sum: 0, n: 0, fps: 0 };
function watchPace(dt) {
  if (!(dt > 0) || dt > QUALITY.ignore) return;
  PACE.sum += dt;
  if (++PACE.n < QUALITY.frames) return;
  PACE.fps = PACE.n / PACE.sum;
  PACE.sum = PACE.n = 0;
}
// UI: magnification of the interface on high resolution screens
let UI_SCALE = 1;
function resize() {
  UI_SCALE = clamp(window.innerHeight / QUALITY.uiHeight, 1, QUALITY.uiMax);
  document.documentElement.style.setProperty('--ui', UI_SCALE);
  const r = cv.getBoundingClientRect();
  W = r.width;
  Hh = r.height;
  DPR = (window.devicePixelRatio || 1) * (M.sharp ? SHARPNESS[M.sharp.get()].scale : 1);
  cv.width = Math.round(W * DPR);
  cv.height = Math.round(Hh * DPR);
  CACHE.sceneKey = '';
  CACHE.sprites.clear();
}
window.addEventListener('resize', resize);
function layer(w, h) {
  const e = document.createElement('canvas');
  e.width = Math.max(1, Math.ceil(w * DPR));
  e.height = Math.max(1, Math.ceil(h * DPR));
  const c = e.getContext('2d');
  c.scale(DPR, DPR);
  return c;
}
// Canvas pixels per drawn unit. A canvas does not scale shadows and blur itself, so their sizes are multiplied by this
function canvasScale(c) {
  const { a, b } = c.getTransform();
  return Math.hypot(a, b);
}
// Soft shadow, one of SOFT. size: what its measures refer to, in drawn units
function softShadow(c, { blur, x = 0, y = 0 }, size = 1) {
  const k = canvasScale(c) * size;
  c.shadowColor = S.shadowDeep;
  c.shadowBlur = blur * k;
  c.shadowOffsetX = x * k;
  c.shadowOffsetY = y * k;
}
// Blur everything that is drawn from now on, width in drawn units
function blurred(c, width) {
  c.filter = 'blur(' + (width * canvasScale(c)).toFixed(1) + 'px)';
}
/* Paint a picture that fills the window sharp first and blur it once as a whole, much faster than blurring each shape.
   paint(q, rim) has to fill the window and a rim around it */
function paintBlurred(c, width, paint) {
  const rim = SOFT.rim * width,
    q = layer(W + 2 * rim, Hh + 2 * rim);
  q.translate(rim, rim);
  paint(q, rim);
  c.save();
  blurred(c, width);
  c.drawImage(q.canvas, -rim, -rim, q.canvas.width / DPR, q.canvas.height / DPR);
  c.restore();
}
function seeded(n) {
  return () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Brighten a color (f > 0) or darken it (f < 0)
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16),
    to = f > 0 ? 255 : 0,
    a = Math.abs(f);
  return 'rgb(' + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v + (to - v) * a)).join(',') + ')';
}
function circle(c, x, y, r, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}
function linear(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  return g;
}

function partPath(part) {
  const p = new Path2D();
  if (part.e) {
    const [x, y, rx, ry, rot = 0] = part.e;
    p.ellipse(x, y, rx, ry, rot, 0, TAU);
    return p;
  }
  const q = part.p,
    n = q.length,
    mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (!part.s) {
    q.forEach((v, i) => (i ? p.lineTo(...v) : p.moveTo(...v)));
    p.closePath();
    return p;
  }
  p.moveTo(...mid(q[n - 1], q[0]));
  q.forEach((v, i) => p.quadraticCurveTo(...v, ...mid(v, q[(i + 1) % n])));
  p.closePath();
  return p;
}
for (const f of Object.values(FIGURES)) {
  if (f.px) {
    const w = (f.px[0][0].length / 2) * PIXEL.unit,
      h = (f.px[0].length / 2) * PIXEL.unit;
    f.box = { x0: -w, y0: -h, x1: w, y1: h };
    continue;
  }
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const part of f.parts) {
    part.path = partPath(part);
    const pts =
      part.p ||
      (() => {
        const [x, y, rx, ry, a = 0] = part.e,
          w = Math.hypot(rx * Math.cos(a), ry * Math.sin(a)),
          h = Math.hypot(rx * Math.sin(a), ry * Math.cos(a));
        return [
          [x - w, y - h],
          [x + w, y + h],
        ];
      })();
    for (const [x, y] of pts) {
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  }
  f.box = { x0, y0, x1, y1 };
}
const probe = document.createElement('canvas').getContext('2d');
function insideFigure(id, x, y) {
  const f = FIGURES[id];
  if (f.px) return Math.abs(x) <= f.box.x1 && Math.abs(y) <= f.box.y1;
  return f.parts.some(p => !p.n && probe.isPointInPath(p.path, x, y));
}

// Picture of a figure, u: pixels per unit, frame: number of the picture for pixel figures
const FIGURE_PAINTERS = { comic: paintComic, pixel: paintPixel };
function figureSprite(id, u, color = FIGURES[id].c, frame = 0) {
  const uq = Math.max(0.05, Math.round(u * 50) / 50),
    key = [id, uq, color, frame, G.look].join('|'),
    hit = CACHE.sprites.get(key);
  if (hit) return hit;
  const f = FIGURES[id],
    style = figureStyle(f);
  if (f.px && style !== 'pixel') return skinSprite(id, u, color, key);
  const K = FIGURE_STYLES[style],
    b = f.box,
    w = b.x1 - b.x0 + 2 * K.pad,
    h = b.y1 - b.y0 + 2 * K.pad;
  const sheet = () => {
      const q = layer(w * uq, h * uq);
      q.scale(uq, uq);
      q.translate(K.pad - b.x0, K.pad - b.y0);
      q.lineJoin = q.lineCap = 'round';
      return q;
    },
    c = sheet();
  const at = { x: b.x0 - K.pad, y: b.y0 - K.pad, w, h };
  FIGURE_PAINTERS[style](c, { f, K, b, color, sheet, at, frame });
  const s = { img: c.canvas, ...at };
  CACHE.sprites.set(key, s);
  return s;
}
function figureStyle(f) {
  return f.px && (!G.look || G.look === 'retro') ? 'pixel' : G.look ? LOOKS[G.look].figures : 'comic';
}
// Drawn figure in place of a pixel figure, fitted to its size
function skinSprite(id, u, color, key) {
  const a = FIGURES[id].box,
    b = FIGURES[SKINS[id]].box,
    q = Math.min((a.x1 - a.x0) / (b.x1 - b.x0), (a.y1 - a.y0) / (b.y1 - b.y0)) * 1.15,
    s = figureSprite(SKINS[id], u * q, color === FIGURES[id].c ? undefined : color);
  const out = { img: s.img, x: (s.x - (b.x0 + b.x1) / 2) * q, y: (s.y - (b.y0 + b.y1) / 2) * q, w: s.w * q, h: s.h * q };
  CACHE.sprites.set(key, out);
  return out;
}
// Stronger version of a paint color for the comic look
function vivid(hex) {
  const n = parseInt(hex.slice(1), 16),
    v = [n >> 16, (n >> 8) & 255, n & 255],
    mid = (Math.max(...v) + Math.min(...v)) / 2;
  return (
    '#' +
    v
      .map(x =>
        Math.round(clamp((mid + (x - mid) * 1.7) * 1.12 + 22, 0, 255))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}
function fillFigure(c, f, fill) {
  c.fillStyle = fill;
  f.parts.forEach(p => c.fill(p.path));
}
// Edge of the figure on one side: figure minus the figure moved by (dx, dy)
function rimLayer(sheet, f, fill, dx, dy) {
  const q = sheet();
  fillFigure(q, f, fill);
  q.globalCompositeOperation = 'destination-out';
  q.translate(dx, dy);
  fillFigure(q, f, fill);
  return q.canvas;
}
function onFigure(c, alpha, draw) {
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.globalAlpha = alpha;
  draw();
  c.restore();
}

// Comic: thick outline, solid colors, hard shadow, big eyes
function paintComic(c, { f, K, b, color, sheet, at }) {
  c.strokeStyle = S.outline;
  c.lineWidth = 2 * K.outline;
  f.parts.forEach(p => c.stroke(p.path));
  const paint = f.style === 'comic' ? x => x : vivid;
  for (const p of f.parts) {
    const col = paint(p.c || color);
    c.fillStyle = linear(c, 0, b.y0, 0, b.y1, [shade(col, K.light), col, shade(col, K.dark)]);
    c.fill(p.path);
    if (p.c) {
      c.strokeStyle = shade(p.c, K.seamDark);
      c.lineWidth = K.seam;
      c.stroke(p.path);
    }
  }
  onFigure(c, 0.24, () => c.drawImage(rimLayer(sheet, f, S.celShadow, -K.shadow * 0.7, -K.shadow), at.x, at.y, at.w, at.h));
  onFigure(c, 1, () => {
    for (const [x, y] of f.eyes) circle(c, x - 5, y + 10, K.cheek, S.cheek);
    c.fillStyle = S.gloss;
    c.beginPath();
    c.ellipse(-10, -10, 7, 3.4, -0.6, 0, TAU);
    c.fill();
  });
  for (const [x, y] of f.eyes) {
    circle(c, x, y, K.eye + 1.3, S.outline);
    circle(c, x, y, K.eye, S.white);
    circle(c, x + 1.3, y + 0.4, K.pupil, S.pupil);
    circle(c, x + 2.4, y - 1.3, 1.3, S.white);
  }
}
function paintPixel(c, { f, b, color, frame }) {
  const p = PIXEL.unit;
  f.px[frame % f.px.length].forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch === '.') return;
      c.fillStyle = ch === '#' ? color : PIXEL.colors[ch];
      c.fillRect(b.x0 + x * p, b.y0 + y * p, p + 0.4, p + 0.4);
    }),
  );
}
// Draw a figure: x, y pixel of the origin, u pixels per unit, fall from 0 (stands) to 1 (lies)
function drawFigure(c, id, x, y, u, { fall = 0, flip = false, color } = {}) {
  const s = figureSprite(id, u, color),
    base = FIGURES[id].box.y1 * u,
    sq = Math.cos((fall * FALL.angle * Math.PI) / 180);
  c.save();
  c.translate(x, y + base);
  c.scale(flip ? -1 : 1, sq);
  c.globalAlpha *= 1 - 0.35 * fall;
  c.drawImage(s.img, s.x * u, s.y * u - base, s.w * u, s.h * u);
  c.restore();
}
function fallState(t) {
  if (t.fallT === null) return 0;
  const p = clamp((G.time - t.fallT) / FALL.time, 0, 1);
  return p * p;
}

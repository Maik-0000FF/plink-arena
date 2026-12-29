// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Shooting gallery: structure, movement, drawing
   ====================================================================== */
function wheelAngles() {
  return Array.from({ length: BOOTH.wheel.plates }, (_, i) => (i * TAU) / BOOTH.wheel.plates);
}
// Half the visible width in mm, for all scenes with BOOTH.height as the height of the picture
function stageHalf() {
  return W / 2 / (Math.min(W, Hh) / BOOTH.height);
}
function boothHalf() {
  return Math.min(BOOTH.maxHalf, stageHalf());
}
// Star board: distance of column i from the center of the booth, and number of columns with room up to inner
function starX(i) {
  return BOOTH.wheel.gap + BOOTH.stars.inset + i * BOOTH.stars.stepX;
}
function starCols(inner) {
  const K = BOOTH.stars;
  return clamp(Math.floor((inner - starX(0)) / K.stepX) + 1, 0, K.cols);
}
function makeBooth() {
  const B = BOOTH,
    half = boothHalf(),
    inner = half - B.curtain - B.inner,
    list = [],
    add = (fig, o) => list.push(newTarget({ fig, s: B.dist, flip: false, ...o }));
  for (const a of wheelAngles()) add('teller', { a, mm: B.wheel.size / 100 });
  let n = 0;
  // To the right of the wheel: shelf with pipes and roses, balloons above it
  for (let x = B.wheel.gap; x <= inner; x += B.shelf.step, n++) add(n % 2 ? 'pfeife' : 'rose', { x, mm: B.shelf.size / 100 });
  n = 0;
  for (let x = B.wheel.gap + B.balloons.inset; x <= inner; x += B.balloons.step, n++)
    add('ballon', {
      x,
      y: B.balloons.y,
      mm: B.balloons.size / 100,
      phase: n * B.balloons.phase[1] + B.balloons.phase[0],
      color: S.balloons[n % S.balloons.length],
    });
  // Left: star board, one color per row
  for (let r = 0; r < B.stars.rows; r++)
    for (let i = 0; i < starCols(inner); i++)
      add('stern', { x: -starX(i), rail: B.stars.y + r * B.stars.stepY, mm: B.stars.size / 100, color: S.balloons[r % S.balloons.length] });
  for (const [fig, R] of [
    ['blechente', B.ducks],
    ['blechhase', B.hares],
  ]) {
    const count = Math.ceil((2 * (half + R.size)) / R.step),
      span = count * R.step;
    for (let i = 0; i < count; i++) add(fig, { row: R, span, off: i * R.step, mm: R.size / 100, flip: R.dir < 0 });
  }
  return newLane({ type: 'booth', d: B.dist, targets: list });
}
function boothPos(t) {
  const B = BOOTH;
  if (t.a !== undefined) {
    const a = t.a + G.time * B.wheel.speed * level().speed;
    return { x: Math.cos(a) * B.wheel.r, y: B.wheel.y + Math.sin(a) * B.wheel.r };
  }
  if (t.row) {
    const p = ((((t.off + G.time * t.row.speed * level().speed) % t.span) + t.span) % t.span) - t.span / 2;
    return { x: p * t.row.dir, y: t.row.y - FIGURES[t.fig].box.y1 * t.mm + B.bob.depth + Math.sin(p / B.bob.length) * B.bob.height };
  }
  if (t.phase !== undefined)
    return {
      x: t.x + Math.sin(G.time * B.balloons.pace[0] + t.phase) * B.balloons.sway,
      y: t.y + Math.cos(G.time * B.balloons.pace[1] + t.phase) * B.balloons.sway * B.balloons.swayY,
    };
  return { x: t.x, y: (t.rail === undefined ? B.shelf.y : t.rail) - FIGURES[t.fig].box.y1 * t.mm }; // stands on the shelf or on its rail
}
function updateBooth() {
  for (const t of currentLane().targets) {
    if (t.goneT !== null && G.time - t.goneT > KINDS[t.fig].respawn) t.goneT = null;
    // Fallen figures get up again outside of the picture
    if (t.fallT !== null && G.time - t.fallT > FALL.time && Math.abs(boothPos(t).x) > boothHalf()) {
      t.fallT = null;
      t.hits = [];
    }
  }
}
/* Covered: what is in front of a target stops the shot. x and y in mm from the center of the booth, y up
   Place of the shot                              Target       Result
   beside the booth or on the curtain             any          covered
   on the counter including its edge              any          covered
   on the awning                                  any          covered
   below the wave of its own track                duck, hare   covered
   everywhere else                                any          free
   The wave counts with its mean height, the teddies on the counter cover nothing */
function boothCovers(t, x, y) {
  const B = BOOTH,
    down = -y;
  return Math.abs(x) > boothHalf() - B.curtain || down > B.counter - B.rim || down < B.awning[1] - B.hem || (!!t.row && down > t.row.y);
}
function boothFrame(c, V) {
  const k = V.k / V.d;
  c.translate(V.cx, V.cy);
  c.scale(k, k);
  return { half: boothHalf(), k };
}
function drawBoothTargets(V) {
  const B = BOOTH,
    list = V.lane.targets,
    up = t => t.goneT === null,
    k = V.k / V.d;
  ctx.save();
  const { half } = boothFrame(ctx, V);
  const fig = t => {
    const p = boothPos(t);
    drawScaled(t, p.x, p.y, k);
  };
  // Spinning wheel
  ctx.save();
  ctx.translate(0, B.wheel.y);
  ctx.rotate(G.time * B.wheel.speed * level().speed);
  for (const a of wheelAngles()) {
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = linear(ctx, 0, -6, 0, 6, [S.gold, S.goldDark]);
    ctx.fillRect(0, -5, B.wheel.r, 10);
    ctx.restore();
  }
  circle(ctx, 0, 0, 24, S.goldDark);
  circle(ctx, -4, -4, 15, S.gold);
  ctx.restore();
  for (const t of list) if (t.a !== undefined && up(t)) fig(t);
  for (const t of list)
    if (t.phase !== undefined && up(t)) {
      const p = boothPos(t);
      ctx.strokeStyle = S.string;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y + 44 * t.mm);
      ctx.quadraticCurveTo(p.x + 6, p.y + 75, t.x, B.balloons.y + 95);
      ctx.stroke();
      fig(t);
    }
  for (const t of list) if (t.a === undefined && t.phase === undefined && !t.row && up(t)) fig(t);
  // Running figures end at the wall of the booth
  ctx.save();
  ctx.beginPath();
  ctx.rect(-half, B.awning[0], 2 * half, B.height);
  ctx.clip();
  for (const R of [B.ducks, B.hares]) {
    for (const t of list) if (t.row === R) fig(t);
  }
  ctx.restore();
  // Screens in front of the running figures
  wave(ctx, half, B.ducks, S.water, G.time * 0.6, k);
  wave(ctx, half, B.hares, S.turf, 0, k);
  ctx.drawImage(boothFront(k), -half - 4, B.awning[0], 2 * half + 8, B.height);
  // String of lights
  const on = Math.floor(G.time * B.blinkHz * 2) % 2;
  let i = 0;
  for (let x = -half + 40; x <= half - 40; x += B.bulbStep, i++) bulb(ctx, x, B.awning[1] + 22 + 8 * Math.sin(i * 1.3), (i + on) % 2, k);
  for (let y = B.awning[1] + 90; y < B.counter - 20; y += B.bulbStep, i++)
    for (const sg of [-1, 1]) bulb(ctx, sg * (half - B.curtain + 4), y, (i + on) % 2, k);
  ctx.fillStyle = S.gold;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 58px ' + THEME.font.sign;
  ctx.fillText(scoreText(G.run.score) + '     ' + Math.ceil(G.run.timeLeft) + ' s', 0, B.counter + 112);
  ctx.restore();
}
// Figure in the mm scale of the booth, the picture itself has the resolution of the pixels
function drawScaled(t, x, y, k) {
  const f = figureSprite(t.fig, t.mm * k, t.color),
    base = FIGURES[t.fig].box.y1 * t.mm,
    fall = fallState(t);
  ctx.save();
  ctx.translate(x, y + base);
  ctx.scale(t.flip ? -1 : 1, Math.cos((fall * FALL.angle * Math.PI) / 180));
  ctx.drawImage(f.img, f.x * t.mm, f.y * t.mm - base, f.w * t.mm, f.h * t.mm);
  ctx.restore();
}
// Part drawn once in mm, k: pixels per mm
function boothPart(key, w, h, k, draw) {
  const id = 'teil|' + key + '|' + k.toFixed(3) + '|' + w.toFixed(0);
  let e = CACHE.sprites.get(id);
  if (!e) {
    const c = layer(w * k, h * k);
    c.scale(k, k);
    draw(c);
    e = c.canvas;
    CACHE.sprites.set(id, e);
  }
  return e;
}
function bulb(c, x, y, on, k) {
  const s = BOOTH.bulbR * 8;
  c.drawImage(
    boothPart('licht' + on, s, s, k, q => paintBulb(q, s / 2, s / 2, on)),
    x - s / 2,
    y - s / 2,
    s,
    s,
  );
}
const WAVE = { length: TAU * 26, above: 16 };
function wave(c, half, R, colors, shift, k) {
  const w = 2 * half + WAVE.length,
    h = R.board + WAVE.above,
    off = (((shift * 60) % WAVE.length) + WAVE.length) % WAVE.length;
  c.save();
  c.beginPath();
  c.rect(-half, R.y - WAVE.above, 2 * half, h);
  c.clip();
  c.drawImage(
    boothPart('welle' + R.y, w, h, k, q => {
      q.translate(w / 2, WAVE.above - R.y);
      paintWave(q, w / 2, R, colors, w / 2);
    }),
    -half - off,
    R.y - WAVE.above,
    w,
    h,
  );
  c.restore();
}
function paintBulb(c, x, y, on) {
  const r = BOOTH.bulbR;
  if (on) {
    const g = c.createRadialGradient(x, y, 0, x, y, r * 3.4);
    g.addColorStop(0, S.bulbGlow);
    g.addColorStop(1, S.none);
    c.fillStyle = g;
    c.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
  }
  circle(c, x, y, r, on ? S.bulbOn : S.bulbOff);
  circle(c, x - r * 0.3, y - r * 0.35, r * 0.3, S.eyeGlint);
}
function paintWave(c, half, R, colors, origin) {
  const y0 = R.y,
    top = x => y0 + 9 * Math.sin((x + origin) / 26);
  c.fillStyle = linear(c, 0, y0 - 9, 0, y0 + R.board, colors);
  c.beginPath();
  c.moveTo(-half, y0 + R.board);
  for (let x = -half; x <= half; x += 8) c.lineTo(x, top(x));
  c.lineTo(half, y0 + R.board);
  c.fill();
  c.strokeStyle = S.waveEdge;
  c.lineWidth = 4;
  c.beginPath();
  for (let x = -half; x <= half; x += 8) c.lineTo(x, top(x) + 3);
  c.stroke();
}
// Curtain, awning, sign and counter are in front of the running figures
function boothFront(k) {
  const key = 'front|' + CACHE.sceneKey,
    e = CACHE.sprites.get(key);
  if (e) return e;
  const B = BOOTH,
    half = boothHalf(),
    w = 2 * half + 8,
    c = layer(w * k, B.height * k),
    rnd = seeded(11),
    [a0, a1] = B.awning;
  c.scale(k, k);
  c.translate(w / 2, -a0);
  for (const sg of [-1, 1]) {
    const folds = 6,
      fw = B.curtain / folds;
    for (let i = 0; i < folds; i++) {
      const x = sg > 0 ? half - B.curtain + i * fw : -half + i * fw;
      c.fillStyle = linear(c, x, 0, x + fw, 0, S.velvet);
      c.fillRect(x, a1 - B.hem, fw + 0.5, B.counter - a1 + B.hem);
    }
  }
  planks(c, rnd, -half - 4, B.counter, w, -a0 - B.counter, 3, S.counter);
  c.fillStyle = linear(c, 0, B.counter - B.rim, 0, B.counter + 16, [S.goldDark, S.gold, S.goldDark]);
  c.fillRect(-half - 4, B.counter - B.rim, w, 26);
  c.fillStyle = S.signBg;
  c.beginPath();
  c.roundRect(-330, B.counter + 58, 660, 108, 18);
  c.fill();
  c.strokeStyle = S.gold;
  c.lineWidth = 6;
  c.stroke();
  for (const [x, col] of S.teddies)
    for (const sg of [-1, 1])
      if (x < half - B.curtain - 40) drawFigure(c, 'teddy', sg * x, B.counter - B.rim - 52 * 1.05, 1.05, { color: col });
  // Awning with a scalloped edge
  const stripe = 74,
    n = Math.ceil((2 * half) / stripe) + 1;
  c.save();
  c.shadowColor = S.shadowDeep;
  c.shadowBlur = 24 * k;
  c.shadowOffsetY = 10 * k;
  for (let i = 0; i < n; i++) {
    const x = -half - 4 + i * stripe,
      col = i % 2 ? S.stripeWhite : S.stripeRed;
    c.fillStyle = linear(c, 0, a0, 0, a1, [shade(col, -0.35), col, shade(col, -0.12)]);
    c.beginPath();
    c.moveTo(x, a0);
    c.lineTo(x + stripe, a0);
    c.lineTo(x + stripe, a1 - B.hem);
    c.arc(x + stripe / 2, a1 - B.hem, stripe / 2, 0, Math.PI);
    c.closePath();
    c.fill();
  }
  c.fillStyle = linear(c, 0, a0 + 34, 0, a0 + 140, [S.signLight, S.signBg]);
  c.beginPath();
  c.roundRect(-400, a0 + 28, 800, 118, 26);
  c.fill();
  c.restore();
  c.strokeStyle = S.gold;
  c.lineWidth = 7;
  c.beginPath();
  c.roundRect(-400, a0 + 28, 800, 118, 26);
  c.stroke();
  c.font = '700 84px ' + THEME.font.sign;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.strokeStyle = S.signEdge;
  c.lineWidth = 12;
  c.strokeText(T('SCHIESSBUDE'), 0, a0 + 92, 740);
  c.fillStyle = linear(c, 0, a0 + 55, 0, a0 + 130, [S.stripeWhite, S.gold, S.goldDark]);
  c.fillText(T('SCHIESSBUDE'), 0, a0 + 92, 740);
  const out = tuned(c.canvas, w * k, B.height * k);
  CACHE.sprites.set(key, out);
  return out;
}
function paintBooth(c, V) {
  const B = BOOTH,
    rnd = seeded(3);
  c.fillStyle = S.night;
  c.fillRect(0, 0, W, Hh);
  const { half } = boothFrame(c, V);
  // Board wall with a sunburst
  for (let x = -half, w = 92; x < half; x += w) {
    const f = rnd() * 0.12;
    c.fillStyle = linear(c, x, 0, x + w, 0, [shade(S.wall, f + 0.1), shade(S.wall, f), shade(S.wall, -0.12)]);
    c.fillRect(x, -650, w + 0.5, 1300);
  }
  c.save();
  c.beginPath();
  c.rect(-half, -650, 2 * half, 1300);
  c.clip();
  for (let i = 0; i < 20; i += 2) {
    const a = (i * Math.PI) / 10,
      g = c.createRadialGradient(0, B.wheel.y, 0, 0, B.wheel.y, 900);
    g.addColorStop(0, S.ray);
    g.addColorStop(1, S.none);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, B.wheel.y);
    c.arc(0, B.wheel.y, 900, a, a + Math.PI / 10);
    c.fill();
  }
  circle(c, 0, B.wheel.y, B.wheel.r + 52, S.wheelBack);
  c.strokeStyle = S.gold;
  c.lineWidth = 8;
  c.stroke();
  for (let i = 0; i < 46; i++) {
    const x = (rnd() - 0.5) * 2 * half,
      y = -440 + rnd() * 820;
    star(c, x, y, 6 + rnd() * 9, S.starDim);
  }
  // Shelf and back walls of the tracks
  {
    const x = B.wheel.gap - 60;
    c.fillStyle = S.shadow;
    c.fillRect(x, B.shelf.y + B.shelf.thick, half - x, 26);
    planks(c, rnd, x, B.shelf.y, half - x, B.shelf.thick, 1, S.boothWood);
  }
  // Star board: dark panel, in front of it one rail per row
  const K = B.stars,
    cols = starCols(half - B.curtain - B.inner);
  if (cols) {
    const x1 = -starX(0) + K.back,
      x0 = -starX(cols - 1) - K.back,
      top = K.y - (FIGURES.stern.box.y1 * K.size) / 100 - 2 * K.back,
      low = K.y + (K.rows - 1) * K.stepY + K.rail + K.back / 2;
    c.fillStyle = S.shadow;
    c.beginPath();
    c.roundRect(x0, top, x1 - x0, low - top, K.back / 2);
    c.fill();
    c.strokeStyle = S.gold;
    c.lineWidth = 4;
    c.stroke();
    for (let r = 0; r < K.rows; r++) planks(c, rnd, x0 + K.back / 2, K.y + r * K.stepY, x1 - x0 - K.back, K.rail, 1, S.boothWood);
  }
  c.fillStyle = linear(c, 0, B.ducks.y - 150, 0, B.ducks.y, [S.laneSky, S.laneSkyLow]);
  c.fillRect(-half, B.ducks.y - 150, 2 * half, 150);
  c.fillStyle = linear(c, 0, B.hares.y - 134, 0, B.hares.y, [S.laneWood, S.laneWoodLow]);
  c.fillRect(-half, B.hares.y - 134, 2 * half, 134);
  for (let x = -half + 40; x < half; x += 130 + rnd() * 60) foliage(c, rnd, x, B.hares.y - 40, 52, S.boothLeaf, 18);
  c.fillStyle = S.shadow;
  c.fillRect(-half, B.ducks.y - 150, 2 * half, 14);
  c.fillRect(-half, B.hares.y - 134, 2 * half, 14);
  c.restore();
  const g = c.createRadialGradient(0, -60, 250, 0, -60, half * 1.1);
  g.addColorStop(0, S.lampWarm);
  g.addColorStop(0.5, S.none);
  g.addColorStop(1, S.vignette);
  c.fillStyle = g;
  c.fillRect(-half, -650, 2 * half, 1300);
}
function star(c, x, y, r, fill) {
  c.fillStyle = fill;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      q = i % 2 ? r * 0.42 : r;
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.closePath();
  c.fill();
}

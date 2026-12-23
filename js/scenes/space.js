// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Space
   ====================================================================== */
// New flight of a target, fresh: start anywhere in the picture instead of at the edge
function launchSpace(t, fresh) {
  const K = KINDS[t.fig],
    half = stageHalf() + SPACE.margin;
  t.dir = Math.random() < 0.5 ? 1 : -1;
  t.mm = (rand(...K.size) / 100) * level().size;
  t.speed = rand(...K.speed) * level().speed;
  t.y = rand(SPACE.top, SPACE.bottom);
  t.phase = rand(0, 6);
  t.flip = t.dir < 0;
  t.t0 = G.time - (fresh ? rand(0, (2 * half) / t.speed) : 0);
  t.goneT = null;
  t.hits = [];
}
function makeSpace() {
  const targets = [];
  for (const [fig, K] of Object.entries(KINDS))
    if (K.lane === 'space')
      for (let i = 0; i < K.count; i++) {
        const t = newTarget({ fig, s: BOOTH.dist });
        launchSpace(t, !K.rare);
        targets.push(t);
      }
  return newLane({ type: 'space', d: BOOTH.dist, targets });
}
function spacePos(t) {
  const q = G.time - t.t0,
    sway = KINDS[t.fig].sway || 0;
  return {
    x: t.dir * (q * t.speed - stageHalf() - SPACE.margin),
    y: clamp(t.y + Math.sin(q * 1.6 + t.phase) * sway, SPACE.top, SPACE.bottom),
  };
}
function updateSpace(ln) {
  for (const t of ln.targets) {
    const K = KINDS[t.fig];
    if (
      t.goneT !== null
        ? G.time - t.goneT > K.respawn
        : (G.time - t.t0) * t.speed > 2 * (stageHalf() + SPACE.margin) + (K.rare ? K.respawn * t.speed : 0)
    )
      launchSpace(t, false);
  }
}
function paintSpace(c, V) {
  const rnd = seeded(V.lane.seed);
  c.fillStyle = linear(c, 0, 0, W * 0.4, Hh, S.space);
  c.fillRect(0, 0, W, Hh);
  for (let i = 0; i < 9; i++) {
    const x = rnd() * W,
      y = rnd() * Hh,
      r = Hh * (0.25 + rnd() * 0.35),
      g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, S.nebula[i % S.nebula.length]);
    g.addColorStop(1, S.none);
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  for (let i = 0; i < 260; i++)
    circle(c, rnd() * W, rnd() * Hh, 0.5 + rnd() ** 4 * 2.6, S.spaceStars[Math.floor(rnd() * S.spaceStars.length)]);
  for (let i = 0; i < 12; i++) star(c, rnd() * W, rnd() * Hh, 4 + rnd() * 6, S.spaceStars[1]);
  // Ringed planet
  const px = W * 0.74,
    py = Hh * 0.34,
    r = Hh * 0.13,
    ring = (a0, a1) => {
      c.strokeStyle = S.planetRing;
      c.lineWidth = r * 0.17;
      c.beginPath();
      c.ellipse(px, py, r * 1.75, r * 0.42, -0.35, a0, a1);
      c.stroke();
    };
  ring(Math.PI, 2 * Math.PI);
  circle(c, px, py, r + 3, S.outline);
  circle(c, px, py, r, linear(c, px - r, py - r, px + r, py + r, S.planet));
  c.save();
  c.beginPath();
  c.arc(px, py, r, 0, Math.PI * 2);
  c.clip();
  c.fillStyle = S.crater;
  for (const y of [-0.45, 0.05, 0.5]) {
    c.beginPath();
    c.ellipse(px, py + y * r, r * 1.1, r * 0.1, -0.35, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
  ring(0, Math.PI);
  // Surface of the moon
  const my = Hh * 1.55,
    mr = Hh * 0.72;
  circle(c, V.cx, my, mr + 4, S.outline);
  circle(c, V.cx, my, mr, linear(c, 0, my - mr, 0, Hh, S.moon));
  c.save();
  c.beginPath();
  c.arc(V.cx, my, mr, 0, Math.PI * 2);
  c.clip();
  c.fillStyle = S.crater;
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * (1.22 + rnd() * 0.56),
      d = mr * (0.84 + rnd() * 0.12),
      s = Hh * (0.012 + rnd() * 0.025);
    c.beginPath();
    c.ellipse(V.cx + Math.cos(a) * d, my + Math.sin(a) * d, s * 2, s, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}
function drawSpace(V) {
  const m = V.k / V.d;
  for (const t of V.lane.targets) {
    if (!standing(t)) continue;
    const p = spacePos(t),
      spin = KINDS[t.fig].spin || 0;
    ctx.save();
    ctx.translate(V.cx + p.x * m, V.cy + p.y * m);
    if (spin) ctx.rotate((G.time - t.t0) * spin * t.dir);
    drawFigure(ctx, t.fig, 0, 0, t.mm * m, { flip: t.flip, color: t.color });
    ctx.restore();
  }
  sceneScore(scoreText(G.run.score) + '     ' + Math.ceil(G.run.timeLeft) + ' s', THEME.font.face, S.gold);
}
// Score at the bottom center, above the marks
function sceneScore(text, font, color) {
  ctx.font = '700 ' + Math.round(Hh * 0.036) + 'px ' + font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 6;
  ctx.strokeStyle = C.msgShadow;
  ctx.strokeText(text, W / 2, Hh * 0.955);
  ctx.fillStyle = color;
  ctx.fillText(text, W / 2, Hh * 0.955);
}

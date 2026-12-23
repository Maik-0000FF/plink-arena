// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Texas Star: five plates on a freely turning star

   Fully loaded it is balanced. Every plate shot off moves the center of gravity, and the star begins to swing.
   ====================================================================== */
function starPoint(a) {
  return { x: Math.sin(a) * STAR.r, y: Math.cos(a) * STAR.r };
}
function updateStar(ln, dt) {
  dt *= level().speed;
  const up = ln.targets.filter(standing),
    torque = up.reduce((a, t) => a + Math.sin(ln.th + t.arm), 0);
  ln.om += (((GRAVITY / (STAR.r / 1000)) * torque) / (up.length + STAR.hub) - STAR.damping * ln.om) * dt;
  ln.th += ln.om * dt;
}
function dropPlate(t) {
  const ln = currentLane(),
    a = ln.th + t.arm,
    p = starPoint(a),
    v = ln.om * STAR.r;
  t.goneT = G.time;
  t.drop = { x: p.x, y: p.y, vx: Math.cos(a) * v, vy: -Math.sin(a) * v, spin: rand(-6, 6) };
}
// Stand of square tubes with a crossbar, the light comes from the top left
function starStand(c, h) {
  const tube = (x, y, w, l) => {
    c.fillStyle = linear(c, x - w, 0, x + w, 0, [S.steelDark, S.steelLight, S.steelDark, S.plateEdge]);
    c.fillRect(x - w, y, 2 * w, l);
  };
  c.save();
  c.shadowColor = S.shadowDeep;
  c.shadowBlur = 12;
  c.shadowOffsetX = 5;
  tube(0, 0, 21, h);
  c.restore();
  for (let y = 70; y < h; y += 120) {
    circle(c, 0, y, 6, S.plateEdge);
    circle(c, -1.5, y - 1.5, 3.2, S.steelLight);
  }
}
// Draw the stand only once, the soft shadow is expensive
function drawStand(c, m) {
  const w = 120,
    h = Hh / m / 2 + 10,
    key = 'staender|' + m.toFixed(3);
  let e = CACHE.sprites.get(key);
  if (!e) {
    const q = layer(w * m, h * m);
    q.scale(m, m);
    q.translate(w / 2, 10);
    starStand(q, h);
    e = q.canvas;
    CACHE.sprites.set(key, e);
  }
  c.drawImage(e, -w / 2, -10, w, h);
}
function starArms(c, th) {
  const A = STAR.arm;
  for (let i = 0; i < STAR.plates; i++) {
    const a = th + (i * 2 * Math.PI) / STAR.plates,
      lit = Math.cos(a + Math.PI / 4);
    c.save();
    c.rotate(a);
    c.fillStyle = S.plateEdge;
    c.fillRect(-A + 3, -STAR.r, 2 * A, STAR.r); // thickness of the material
    c.fillStyle = linear(c, -A, 0, A, 0, [shade(S.steel, 0.25 * lit), S.steel, shade(S.steel, -0.3)]);
    c.fillRect(-A, -STAR.r, 2 * A, STAR.r);
    c.fillStyle = S.rust;
    c.fillRect(-A, -STAR.r * 0.62, 2 * A, 26);
    c.fillRect(-A, -40, A, 18);
    c.fillStyle = S.plateEdge;
    c.fillRect(-A * 2.1, -STAR.r + STAR.size * 0.46, 4.2 * A, 15); // Clamp of the plate
    for (const x of [-1.3, 1.3]) circle(c, x * A, -STAR.r + STAR.size * 0.46 + 7, 3.4, S.steelLight);
    c.restore();
  }
  circle(c, 3, 4, A * 4.2, S.shadow);
  circle(c, 0, 0, A * 4, S.plateEdge);
  const g = c.createRadialGradient(-12, -14, 2, 0, 0, A * 3.7);
  g.addColorStop(0, S.steelLight);
  g.addColorStop(1, S.steelDark);
  circle(c, 0, 0, A * 3.7, g);
  for (let i = 0; i < 6; i++) {
    const a = th + (i * Math.PI) / 3;
    circle(c, Math.cos(a) * A * 2.6, Math.sin(a) * A * 2.6, 4.2, S.plateEdge);
    circle(c, Math.cos(a) * A * 2.6 - 1, Math.sin(a) * A * 2.6 - 1, 2.6, S.steelLight);
  }
  circle(c, 0, 0, A * 1.1, S.plateEdge);
  circle(c, -2, -2, A * 0.6, S.steelLight);
}
function drawStar(V) {
  const ln = V.lane,
    m = V.k / ln.d,
    plate = t => drawFigure(ctx, t.fig, 0, 0, t.mm * m, { color: t.color });
  ctx.save();
  ctx.translate(V.cx, V.cy);
  ctx.save();
  ctx.scale(m, m);
  drawStand(ctx, m);
  starArms(ctx, ln.th);
  ctx.restore();
  for (const t of ln.targets) {
    ctx.save();
    if (standing(t)) {
      const p = starPoint(ln.th + t.arm);
      ctx.translate(p.x * m, -p.y * m);
      plate(t);
    } else {
      const D = t.drop,
        q = G.time - t.goneT,
        x = D.x + D.vx * q,
        y = D.y + D.vy * q - GRAVITY * 500 * q * q;
      if (q <= STAR.dropTime) {
        ctx.translate(x * m, -y * m);
        ctx.scale(Math.cos(D.spin * q), 1);
        plate(t);
      }
    }
    ctx.restore();
  }
  ctx.restore();
}

// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Drawing: backgrounds
   ====================================================================== */
function hallWall(c, V) {
  c.fillStyle = linear(c, 0, 0, 0, Hh, [S.hallTop, S.hallMid, S.hallBottom]);
  c.fillRect(0, 0, W, Hh);
  const step = Hh / 9;
  c.strokeStyle = S.hallSeam;
  c.lineWidth = 2;
  for (let y = step; y < Hh; y += step) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(W, y);
    c.stroke();
  }
  const g = c.createRadialGradient(V.cx, V.cy, 0, V.cx, V.cy, Hh * 0.8);
  g.addColorStop(0, C.hallLight);
  g.addColorStop(1, S.none);
  c.fillStyle = g;
  c.fillRect(0, 0, W, Hh);
}
function foliage(c, rnd, x, y, r, colors, n) {
  for (let i = 0; i < n; i++) {
    const a = rnd() * TAU,
      d = Math.sqrt(rnd()) * r;
    circle(
      c,
      x + Math.cos(a) * d,
      y + Math.sin(a) * d * 0.85,
      r * (0.14 + rnd() * 0.22),
      colors[Math.min(colors.length - 1, Math.floor(rnd() * 0.6 * colors.length + (d * Math.sin(a) < 0 ? 0.4 : 0) * colors.length))],
    );
  }
}
function paintForest(c, rnd, rim) {
  c.fillStyle = linear(c, 0, 0, 0, Hh, [S.leaf[2], S.leaf[1], S.leaf[0]]);
  c.fillRect(-rim, -rim, W + 2 * rim, Hh + 2 * rim);
  for (let i = 0; i < 7; i++) {
    const x = rnd() * W,
      w = Hh * (0.03 + rnd() * 0.05);
    c.fillStyle = linear(c, x - w, 0, x + w, 0, [S.bark[0], S.bark[1], S.bark[0]]);
    c.fillRect(x - w, -rim, 2 * w, Hh * (0.75 + rnd() * 0.2) + rim);
  }
  for (let i = 0; i < 16; i++) foliage(c, rnd, rnd() * W, rnd() * Hh * 0.8, Hh * (0.12 + rnd() * 0.12), S.leaf, 26);
  for (let i = 0; i < 26; i++) circle(c, rnd() * W, rnd() * Hh * 0.6, Hh * (0.01 + rnd() * 0.03), S.bokeh);
  c.fillStyle = linear(c, 0, Hh * 0.72, 0, Hh, [S.none, S.grass[0]]);
  c.fillRect(-rim, Hh * 0.72, W + 2 * rim, Hh * 0.28 + rim);
}
function paintCloseup(c, V) {
  const rnd = seeded(V.lane.seed);
  paintBlurred(c, Hh * SOFT.forest, (q, rim) => paintForest(q, rnd, rim));
  grass(c, rnd, 900, () => [rnd() * W, Hh * (1.02 - rnd() * 0.05)], Hh * 0.13);
  if (!V.lane.targets) {
    // Wooden frame for paper targets
    const half = (((TARGETS[V.lane.type].cardMm / 2) * V.k) / V.d) * 1.15,
      p = half * 0.12;
    for (const s of [-1, 1]) {
      c.fillStyle = linear(c, V.cx + s * half * 0.8 - p, 0, V.cx + s * half * 0.8 + p, 0, [S.postDark, S.postLight, S.postDark]);
      c.fillRect(V.cx + s * half * 0.8 - p, V.cy, 2 * p, Hh);
    }
    c.save();
    softShadow(c, SOFT.frame, half);
    planks(c, rnd, V.cx - half, V.cy - half, 2 * half, 2 * half, 5, S.wood);
    c.restore();
  }
}
function grass(c, rnd, n, at, len) {
  for (let i = 0; i < n; i++) {
    const [x, y, f = 1] = at(i),
      l = len * f * (0.4 + rnd() * 0.6),
      b = (rnd() - 0.5) * l * 0.8;
    c.strokeStyle = S.grass[Math.floor(rnd() * S.grass.length)];
    c.lineWidth = Math.max(0.7, l * 0.05);
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + b * 0.2, y - l * 0.6, x + b, y - l);
    c.stroke();
  }
}
function planks(c, rnd, x, y, w, h, n, colors) {
  const ph = h / n;
  for (let i = 0; i < n; i++) {
    const col = colors[Math.floor(rnd() * colors.length)],
      py = y + i * ph;
    c.fillStyle = linear(c, 0, py, 0, py + ph, [shade(col, 0.12), col, shade(col, -0.25)]);
    c.fillRect(x, py, w, ph + 0.5);
    c.save();
    c.shadowColor = S.none;
    c.beginPath();
    c.rect(x, py, w, ph);
    c.clip();
    c.lineWidth = 1;
    c.strokeStyle = S.grain;
    for (let j = 0; j < 7; j++) {
      const gy = py + rnd() * ph,
        a = ph * 0.12 * rnd();
      c.beginPath();
      c.moveTo(x, gy);
      c.bezierCurveTo(x + w * 0.3, gy - a, x + w * 0.6, gy + a, x + w, gy);
      c.stroke();
    }
    c.restore();
  }
}
// Pasture fence in front of the edge of the forest: posts with a head sawn at an angle, boards between them, all slightly irregular. Measures in m, see FENCE
function paintFence(c, V, rnd) {
  const F = FENCE,
    s = FIELD.maxDist * F.far,
    half = ((W / 2 / V.k) * s) / 1000,
    at = (lx, h) => proj(V, s, lx, h),
    u = at(1, 0)[0] - at(0, 0)[0], // pixels per meter at the fence
    light = shade(S.fence, F.light),
    dark = shade(S.fence, F.dark),
    posts = [];
  for (let lx = -half - F.gap; lx <= half + F.gap; lx += F.gap)
    posts.push({
      lx,
      lean: (rnd() - 0.5) * 2 * F.lean,
      h: F.postH * (1 + (rnd() - 0.5) * 2 * F.uneven),
      rails: F.rails.map(r => r + (rnd() - 0.5) * 2 * F.sag),
    });
  const quad = (pts, fill) => {
    c.fillStyle = fill;
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.closePath();
    c.fill();
  };
  // Boards from post to post, light at the top, dark at the bottom, with one line of grain
  for (let i = 0; i + 1 < posts.length; i++) {
    const p = posts[i],
      q = posts[i + 1];
    F.rails.forEach((_, r) => {
      const top = [at(p.lx, p.rails[r]), at(q.lx, q.rails[r])],
        low = [at(q.lx, q.rails[r] - F.railH), at(p.lx, p.rails[r] - F.railH)];
      quad([...top, ...low], linear(c, 0, top[0][1], 0, low[1][1], [light, S.fence, dark]));
      c.strokeStyle = dark;
      c.lineWidth = Math.max(1, u * F.grain);
      c.beginPath();
      c.moveTo(...at(p.lx, p.rails[r] - F.railH * 0.45));
      c.lineTo(...at(q.lx, q.rails[r] - F.railH * 0.55));
      c.stroke();
    });
  }
  // Posts in front of them: round trunk, shadow at the foot, head, nails at the boards
  for (const p of posts) {
    const w = (F.postW / 2) * u,
      foot = at(p.lx, -F.sunk),
      top = at(p.lx + p.lean, p.h),
      ground = at(p.lx, 0)[1];
    c.fillStyle = S.shadow;
    c.beginPath();
    c.ellipse(foot[0] + w, ground, w * 3, w * 0.4, 0, 0, TAU);
    c.fill();
    quad(
      [
        [foot[0] - w, foot[1]],
        [foot[0] + w, foot[1]],
        [top[0] + w, top[1]],
        [top[0] - w, top[1]],
      ],
      linear(c, foot[0] - w, 0, foot[0] + w, 0, [dark, light, S.fence, dark]),
    );
    quad(
      [
        [top[0] - w, top[1]],
        [top[0] + w, top[1]],
        [top[0] + w * F.capTop, top[1] - F.cap * u],
        [top[0] - w * F.capTop, top[1] - F.cap * u],
      ],
      light,
    );
    for (const r of p.rails)
      for (const side of [-1, 1]) {
        const nail = at(p.lx + p.lean * (r / p.h), r - F.railH / 2);
        circle(c, nail[0] + side * w * 0.5, nail[1], Math.max(1, u * F.nail), dark);
      }
  }
}
function paintField(c, V) {
  const rnd = seeded(V.lane.seed),
    hz = proj(V, 1e6, 0, 0)[1];
  c.fillStyle = linear(c, 0, 0, 0, hz, [C.sky1, C.sky2]);
  c.fillRect(0, 0, W, hz + 2);
  c.save();
  blurred(c, SOFT.clouds);
  for (let i = 0; i < 6; i++) {
    const x = rnd() * W,
      y = rnd() * hz * 0.6;
    for (let j = 0; j < 9; j++) circle(c, x + (rnd() - 0.5) * 190, y + (rnd() - 0.5) * 22, 10 + rnd() * 20, S.cloud);
  }
  c.restore();
  S.hills.forEach((col, i) => {
    const base = hz - (2 - i) * Hh * 0.012,
      a = Hh * (0.06 - i * 0.015),
      p1 = rnd() * 6,
      p2 = rnd() * 6;
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(0, hz + 4);
    for (let x = 0; x <= W; x += 6) c.lineTo(x, base - a * (0.55 + 0.3 * Math.sin((x / W) * 5 + p1) + 0.15 * Math.sin((x / W) * 13 + p2)));
    c.lineTo(W, hz + 4);
    c.fill();
  });
  for (let x = -20; x < W + 40; x += 16 + rnd() * 20) {
    const h = Hh * (0.035 + rnd() * 0.045);
    c.fillStyle = S.bark[0];
    c.fillRect(x - 1.5, hz - h * 0.6, 3, h * 0.65);
    foliage(c, rnd, x, hz - h * 0.75, h * 0.55, S.leaf, 16);
  }
  c.fillStyle = linear(c, 0, hz, 0, Hh, [S.meadow[0], S.meadow[1], S.meadow[2]]);
  c.fillRect(0, hz, W, Hh - hz);
  c.save();
  blurred(c, SOFT.meadow);
  for (let i = 0; i < 26; i++) {
    const f = rnd() ** 1.5;
    c.fillStyle = rnd() < 0.5 ? S.meadowLight : S.meadowDark;
    c.beginPath();
    c.ellipse(rnd() * W, hz + 14 + f * (Hh - hz), 60 + 200 * f, 4 + 22 * f, 0, 0, TAU);
    c.fill();
  }
  c.restore();
  paintFence(c, V, rnd);
  const pts = Array.from({ length: 2600 }, () => rnd() ** 1.7).sort((a, b) => a - b);
  grass(c, rnd, pts.length, i => [rnd() * W, hz + 6 + pts[i] * (Hh - hz), 0.12 + pts[i]], Hh * 0.055);
  for (let i = 0; i < 90; i++) {
    const f = 0.15 + rnd() * 0.85;
    circle(c, rnd() * W, hz + 6 + f * (Hh - hz), 0.8 + 2.2 * f, S.flowers[Math.floor(rnd() * S.flowers.length)]);
  }
  for (const t of V.lane.targets) {
    const p = targetPos(t),
      m = V.k / t.s,
      x = V.cx + p.x * m,
      y = V.cy - p.y * m + (FIGURES[t.fig].box.y1 + 14) * t.mm * m,
      r = 64 * t.mm * m;
    c.fillStyle = linear(c, 0, y - r * 0.2, 0, y + r * 0.25, [S.earth[0], S.earth[1]]);
    c.beginPath();
    c.ellipse(x, y, r, r * 0.2, 0, 0, TAU);
    c.fill();
  }
}

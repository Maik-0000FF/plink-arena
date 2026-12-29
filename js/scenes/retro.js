// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Retro: Pixel Invasion and Pixel Flight
   ====================================================================== */
function scanlines(c, w, h) {
  c.fillStyle = S.scanline;
  for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1.6);
}
function pixelFrame() {
  return Math.floor(G.time / PIXEL.frameTime) % 2;
}
function pixelTarget(fig, mm, o) {
  return newTarget({ fig, s: BOOTH.dist, mm: mm * level().size, ...o });
}
function drawPixels(V) {
  const m = V.k / V.d;
  ctx.save();
  ctx.imageSmoothingEnabled = G.look !== 'retro';
  for (const t of V.lane.targets)
    if (standing(t)) {
      const s = figureSprite(t.fig, t.mm * m, t.color, pixelFrame()),
        u = t.mm * m;
      ctx.save();
      ctx.translate(Math.round(V.cx + t.x * m), Math.round(V.cy + t.y * m));
      ctx.scale(t.flip ? -1 : 1, 1);
      ctx.drawImage(s.img, s.x * u, s.y * u, s.w * u, s.h * u);
      ctx.restore();
    }
  ctx.restore();
}
function drawRetroHud() {
  const r = G.run,
    retro = G.look === 'retro';
  sceneScore(
    [T('PUNKTE {0}', String(r.score).padStart(4, '0')), stageText().toUpperCase(), T('LEBEN {0}', r.lives)].join('   '),
    retro ? THEME.font.retro : THEME.font.face,
    retro ? S.retroText : S.gold,
  );
  if (retro) scanlines(ctx, W, Hh);
}
// Damage: one life less, the picture flashes red
function loseLife(text) {
  const r = G.run;
  r.lives--;
  AUDIO.play('alarm');
  flash(S.hurt);
  setMsg(T(text), r.lives === 1 ? T('Letztes Leben') : livesText(), TIMING.msgShort);
  if (r.lives <= 0) {
    endRun('lives');
    return false;
  }
  return true;
}

function formation() {
  const I = INVASION,
    list = [];
  I.rows.forEach((fig, r) => {
    for (let i = 0; i < I.cols; i++) list.push(pixelTarget(fig, I.size, { x: (i - (I.cols - 1) / 2) * I.gapX, y: I.top + r * I.gapY }));
  });
  return list;
}
// How far from the center the formation turns. half: half the visible width in mm
function invasionEdge(half) {
  const I = INVASION;
  return Math.max(half - I.edge, ((I.cols - 1) / 2) * I.gapX + I.travel);
}
function makeInvasion() {
  return newLane({ type: 'invasion', d: BOOTH.dist, dir: 1, stepT: 0, shipT: 0, targets: formation() });
}
const isShip = t => t.fig === 'pixSchiff';
// A new formation. A ship that is flying past stays and can still be hit
function resetInvasion(ln) {
  ln.targets = [...formation(), ...ln.targets.filter(t => isShip(t) && standing(t))];
  ln.dir = 1;
  ln.stepT = G.time + INVASION.resetWait;
}
function updateInvasion(ln, dt) {
  const I = INVASION,
    r = G.run,
    swarm = ln.targets.filter(t => !isShip(t) && standing(t)),
    edge = invasionEdge(stageHalf());
  for (const t of ln.targets)
    if (isShip(t)) {
      t.x += t.dir * I.shipSpeed * dt;
      if (Math.abs(t.x) > stageHalf() + I.shipOut) t.goneT = G.time;
    }
  if (G.time - ln.shipT > I.shipEvery) {
    ln.shipT = G.time;
    const dir = Math.random() < 0.5 ? 1 : -1;
    ln.targets = ln.targets.filter(t => !isShip(t));
    ln.targets.push(pixelTarget('pixSchiff', I.shipSize, { x: -dir * (stageHalf() + I.shipIn), y: I.shipY, dir }));
  }
  if (!swarm.length) {
    r.wave++;
    AUDIO.play('bonus');
    setMsg(stageText(), '', TIMING.msgShort);
    resetInvasion(ln);
    return;
  }
  const full = swarm.length / (I.rows.length * I.cols),
    pace = Math.max(I.least, ((I.pace[1] + (I.pace[0] - I.pace[1]) * full) * I.faster ** (r.wave - 1)) / level().speed);
  if (G.time - ln.stepT < pace) return;
  // Time left over counts for the next step, so the pace is the same on every screen. A slow one takes several steps in one picture
  do {
    ln.stepT += pace;
    ln.beat = (ln.beat || 0) + 1;
    if (swarm.some(t => t.x * ln.dir > edge)) {
      ln.dir *= -1;
      for (const t of swarm) t.y += I.drop;
    } else for (const t of swarm) t.x += ln.dir * I.step;
    if (swarm.some(t => t.y > I.base - I.near)) {
      if (!loseLife('Ein Leben verloren')) return;
      // Its first step comes later, which ends the loop
      resetInvasion(ln);
    }
  } while (G.time - ln.stepT >= pace);
  AUDIO.play('schritt', 0, I.beats[ln.beat % I.beats.length]);
}
function paintInvasion(c, V) {
  if (G.look !== 'retro') {
    paintSpace(c, V);
    return;
  }
  const rnd = seeded(9),
    p = Math.max(2, Math.round(Hh / 260)),
    y = V.cy + (INVASION.base * V.k) / V.d;
  c.fillStyle = S.retroBg;
  c.fillRect(0, 0, W, Hh);
  for (let i = 0; i < 130; i++) {
    c.fillStyle = S.retroStars[Math.floor(rnd() * S.retroStars.length)];
    c.fillRect(Math.floor((rnd() * W) / p) * p, Math.floor((rnd() * Hh) / p) * p, p, p);
  }
  c.fillStyle = S.retroGreen;
  for (let x = 0; x < W; x += p * 4) {
    c.fillRect(x, y, p * 4, p * 2);
    if (rnd() < 0.4) c.fillRect(x, y - p * 2, p * 2, p * 2);
  }
}
function drawInvasion(V) {
  drawPixels(V);
  drawRetroHud();
}

// New direction. from: time from which the next turn is counted
function birdHeading(t, from = G.time) {
  const a = rand(...FLIGHT.heading) * (Math.random() < 0.5 ? 1 : -1),
    dir = Math.random() < 0.5 ? 1 : -1;
  t.vx = Math.cos(a) * dir;
  t.vy = -Math.sin(a);
  t.turnT = from + rand(...FLIGHT.turn);
}
function flock() {
  const F = FLIGHT,
    wave = G.run.wave,
    n = F.perWave + Math.floor((wave - 1) / F.extraEvery);
  return Array.from({ length: n }, (_, i) => {
    const quick = Math.random() < F.quickChance,
      t = pixelTarget(quick ? 'pixSpatz' : 'pixVogel', quick ? F.small : F.size, {
        x: rand(-F.spread, F.spread) * stageHalf(),
        y: F.ground,
        speed: F.speed * level().speed * (quick ? F.quick : 1) * F.faster ** (wave - 1),
        born: G.time + i * F.delay,
        color: quick ? undefined : S.balloons[i % S.balloons.length],
      });
    // The birds start one after the other
    birdHeading(t, t.born);
    t.vy = -Math.abs(t.vy) - F.climb;
    return t;
  });
}
// Upper edge of the grass in mm, y down
const grassTop = () => FLIGHT.ground - FLIGHT.grass;
/* Covered: what the grass hides cannot be hit. x and y of the shot in mm from the center, y up
   Place of the shot                 Result
   above the edge of the grass       free
   exactly on the edge               free
   below it                          covered */
function flightCovers(t, x, y) {
  return -y > grassTop();
}
function makeFlight() {
  return newLane({ type: 'flight', d: BOOTH.dist, targets: [], nextT: FLIGHT.first });
}
function updateFlight(ln, dt) {
  const F = FLIGHT,
    r = G.run,
    half = stageHalf() - F.edge;
  for (const t of ln.targets) {
    if (!standing(t) || G.time < t.born) continue;
    const leaving = G.time - t.born > F.stay;
    if (leaving) {
      t.vy = -1;
      t.vx *= F.slowing ** dt;
    } else if (G.time > t.turnT) birdHeading(t);
    t.x += t.vx * t.speed * dt;
    t.y += t.vy * t.speed * dt;
    if (Math.abs(t.x) > half) {
      t.x = Math.sign(t.x) * half;
      t.vx = -Math.sign(t.x) * Math.abs(t.vx);
    }
    if (!leaving) {
      if (t.y < F.top) {
        t.y = F.top;
        t.vy = Math.abs(t.vy);
      }
      if (t.y > F.ground && t.vy > 0) {
        t.y = F.ground;
        t.vy = -Math.abs(t.vy);
      }
    }
    t.flip = t.vx < 0;
    if (t.y < -BOOTH.height / 2 - F.out) {
      t.goneT = G.time;
      if (!loseLife('Entkommen')) return;
    }
  }
  if (ln.targets.some(standing)) {
    ln.nextT = G.time + F.pause;
    return;
  }
  if (G.time < ln.nextT) return;
  if (ln.targets.length) {
    r.wave++;
    setMsg(stageText(), '', TIMING.msgShort);
  }
  ln.targets = flock();
}
// Meadow, bushes and tree made of coarse pixels, y: top edge of the grass
function retroGround(c, w, h, y, p) {
  const rnd = seeded(21),
    px = v => Math.floor(v / p) * p,
    blob = (x, by, r, col) => {
      c.fillStyle = col;
      for (let dy = -r; dy <= r; dy++) {
        const q = Math.floor(Math.sqrt(r * r - dy * dy));
        c.fillRect(px(x) - q * p, px(by) + dy * p, 2 * q * p, p);
      }
    };
  c.fillStyle = S.retroTree[1];
  c.fillRect(px(w * 0.17), px(y - 26 * p), 3 * p, 26 * p);
  for (const [dx, dy, r] of [
    [-6, -26, 7],
    [6, -28, 7],
    [0, -34, 8],
  ])
    blob(w * 0.17 + dx * p, y + dy * p, r, S.retroTree[0]);
  for (let i = 0; i < 6; i++) blob(rnd() * w, y, 4 + Math.floor(rnd() * 4), S.retroGrass[1]);
  c.fillStyle = S.retroGrass[0];
  c.fillRect(0, px(y), w, h);
  for (let x = 0; x < w; x += p) {
    c.fillStyle = S.retroGrass[Math.floor(rnd() * 3)];
    const l = 1 + Math.floor(rnd() * 5);
    c.fillRect(x, px(y) - l * p, p, l * p + p);
  }
}
function paintFlight(c, V) {
  // Painted meadow whose horizon lies on the edge of the grass
  if (G.look !== 'retro') {
    const d = FIELD.refDist,
      eyeH = FIELD.eyeH;
    paintField(c, {
      ...V,
      d,
      k: Hh / VIEW.fieldFov,
      lane: { seed: V.lane.seed, eyeH, tH: eyeH + ((FLIGHT.ground / BOOTH.height) * VIEW.fieldFov * d) / 1000, targets: [] },
    });
    return;
  }
  const p = Math.max(3, Math.round(Hh / 190)),
    rnd = seeded(5);
  c.fillStyle = S.retroSky;
  c.fillRect(0, 0, W, Hh);
  c.fillStyle = S.retroCloud;
  for (let i = 0; i < 6; i++) {
    const x = Math.floor((rnd() * W) / p) * p,
      y = Math.floor(((0.08 + rnd() * 0.35) * Hh) / p) * p,
      n = 12 + Math.floor(rnd() * 14);
    c.fillRect(x, y, n * p, 3 * p);
    c.fillRect(x + 3 * p, y - 3 * p, (n - 7) * p, 3 * p);
    c.fillRect(x + 5 * p, y - 5 * p, (n - 13) * p, 2 * p);
  }
  retroGround(c, W, Hh, V.cy + (FLIGHT.ground * V.k) / V.d, p);
}
function drawFlight(V) {
  const y = V.cy + (grassTop() * V.k) / V.d;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, y);
  ctx.clip();
  drawPixels({ ...V, lane: { targets: V.lane.targets.filter(t => G.time >= t.born) } });
  ctx.restore();
  drawRetroHud();
}

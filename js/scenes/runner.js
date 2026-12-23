// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Running target
   ====================================================================== */
function runnerTime(ln) {
  return (ln.run < G.s.count / 2 ? RUNNER.slow : RUNNER.fast) / level().speed;
}
function runnerSpan() {
  return (RUNNER.width / 2) * (1 - 2 * RUNNER.wall) + TARGETS.issf10.cardMm;
}
function runnerX(ln) {
  const f = clamp((G.time - ln.runT - RUNNER.pause) / runnerTime(ln), 0, 1);
  return (ln.run % 2 ? -1 : 1) * (2 * f - 1) * runnerSpan();
}
// The walls on both sides stop a shot. x: pixel on the playing field
function runnerCovers(x) {
  return x < W * RUNNER.wall || x > W * (1 - RUNNER.wall);
}
function runnerOpen(ln) {
  return ln.shotRun !== ln.run && G.time - ln.runT > RUNNER.pause;
}
function updateRunner(ln) {
  if (G.time - ln.runT < RUNNER.pause + runnerTime(ln) || G.pending.length) return;
  if (ln.shotRun !== ln.run) setMsg(T('Kein Schuss'), '', TIMING.msgShort);
  ln.run++;
  ln.runT = G.time;
  ln.hits = [];
  if (ln.run >= G.s.count) endRun('done');
}
function paintRunner(c, V) {
  hallWall(c, V);
  const m = V.k / V.d,
    card = TARGETS.issf10.cardMm * m;
  c.fillStyle = linear(c, 0, V.cy - card, 0, V.cy + card, [S.hallBottom, S.hallTop, S.hallBottom]);
  c.fillRect(0, V.cy - card * 0.95, W, card * 1.9);
  c.fillStyle = linear(c, 0, V.cy - card * 0.8, 0, V.cy - card * 0.68, [S.steelLight, S.rail, S.steelDark]);
  c.fillRect(0, V.cy - card * 0.8, W, card * 0.12);
}
function drawRunner(V) {
  const m = V.k / V.d,
    card = TARGETS.issf10.cardMm * m,
    x = V.cx + runnerX(V.lane) * m,
    wall = W * RUNNER.wall;
  ctx.fillStyle = S.steelDark;
  ctx.fillRect(x - card * 0.05, V.cy - card * 0.8, card * 0.1, card * 0.4);
  faceRings(ctx, x, V.cy, m, V.lane.hits, true);
  for (const s of [0, 1]) {
    ctx.fillStyle = linear(ctx, s ? W - wall : 0, 0, s ? W : wall, 0, s ? [S.hallMid, S.hallTop] : [S.hallTop, S.hallMid]);
    ctx.fillRect(s ? W - wall : 0, V.cy - card * 1.05, wall, card * 2.1);
  }
}

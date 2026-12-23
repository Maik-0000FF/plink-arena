// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Shot: hits at once and exactly where the crosshair points
   ====================================================================== */
function triggerShot() {
  const lane = currentLane();
  if (G.finale || G.countdown !== null || !CAM.visible() || G.time < G.readyAt || (lane.type === 'runner' && !runnerOpen(lane))) return;
  const run = G.run,
    K = SHOTS[run.disc.shot],
    { aimX, aimY } = G.hold,
    shot = { aimX, aimY };
  G.readyAt = G.time + K.reload;
  AUDIO.play(K.sound);
  if (K.beam) G.fx.push({ kind: 'beam', t: G.time, dur: FX.beamTime, x: aimX, y: aimY });
  run.shots.push(shot);
  G.lastShot = shot;
  if (!lane.targets) {
    cardHit(shot);
    return;
  }
  // Checked from front to back, so against the drawing order of the scene
  const order = SCENES[lane.type].hitOrder;
  for (const t of order ? [...lane.targets].sort(order) : [...lane.targets].reverse())
    if (hitTarget(t, aimX, aimY)) {
      targetHit(shot, t);
      return;
    }
  targetMissed(shot);
}
// Distance of the aim (mrad) from the center of a target in mm
function offsetTo(t, aimX, aimY) {
  const p = targetPos(t);
  return { x: aimX * t.s - p.x, y: aimY * t.s - p.y };
}
function hitTarget(t, aimX, aimY) {
  if (!shootable(t)) return false;
  const o = offsetTo(t, aimX, aimY),
    covers = SCENES[currentLane().type].covers,
    r = HOLE_R;
  return (
    [
      [0, 0],
      [r, 0],
      [-r, 0],
      [0, r],
      [0, -r],
    ].some(([x, y]) => insideFigure(t.fig, ((t.flip ? -1 : 1) * (o.x + x)) / t.mm, -(o.y + y) / t.mm)) &&
    !(covers && covers(t, aimX * t.s, aimY * t.s))
  );
}
// Pixel of an aim in mrad
function toScreen(aimX, aimY) {
  const V = viewParams();
  return [V.cx + aimX * V.k, V.cy - aimY * V.k];
}
function targetHit(shot, t) {
  const run = G.run,
    [x, y] = toScreen(shot.aimX, shot.aimY);
  shot.hit = true;
  t.hits.push(offsetTo(t, shot.aimX, shot.aimY));
  if (run.mode === 'score') {
    const K = KINDS[t.fig],
      f = FIGURES[t.fig];
    run.score = Math.max(0, run.score + K.pts);
    shot.label = T(K.name);
    if (K.respawn || f.px) t.goneT = G.time;
    else t.fallT = G.time;
    const points = (K.pts > 0 ? '+' : '') + K.pts;
    burst(x, y, t.goneT !== null ? t.color || f.shard || f.c : null, comicBurst(x, y, K.sound, points) ? null : points);
    AUDIO.play(K.sound);
    if (K.voice) AUDIO.play(K.voice, 0.05);
    run.streak = K.pts > 0 ? run.streak + 1 : 0;
    if (run.streak > 1) AUDIO.play('serie', 0.03, 1 + Math.min(run.streak, STREAK_MAX) * 0.06);
    return;
  }
  shot.label = T(FIGURES[t.fig].name);
  comicBurst(x, y, 'metal');
  AUDIO.play('metal');
  burst(x, y, S.steelLight, null);
  if (t.arm !== undefined) dropPlate(t);
  else t.fallT = G.time;
  if (run.mode === 'free') {
    setMsg(shot.label, '', TIMING.msgShort);
    G.readyAt = Infinity;
    G.pending.push({ t: G.time + TIMING.nextLane, fn: newCard });
    return;
  }
  run.score++;
  if (!currentLane().targets.some(standing)) endRound();
}
function targetMissed(shot) {
  shot.label = T('Vorbei');
  const [x, y] = toScreen(shot.aimX, shot.aimY);
  G.fx.push({ kind: 'puff', t: G.time, dur: FX.puffTime, x, y });
  AUDIO.play(SHOTS[G.run.disc.shot].miss);
}
function endRound() {
  const run = G.run,
    time = G.time - run.startT;
  run.times.push(time);
  G.readyAt = Infinity;
  setMsg(T('Alle getroffen: {0} s', fmt(time, 2)), T('Runde {0} von {1}', run.times.length, G.s.count), TIMING.nextLane * 1.5);
  G.pending.push({
    t: G.time + TIMING.nextLane * 1.5,
    fn: () => {
      if (run.times.length >= G.s.count) {
        endRun('done');
        return;
      }
      run.lane = makeLane();
      run.startT = null;
      G.readyAt = G.time;
      startLane();
      startCountdown();
    },
  });
}
function cardHit(shot) {
  const run = G.run,
    lane = currentLane(),
    shift = lane.type === 'runner' ? runnerX(lane) : 0,
    x = shot.aimX * lane.d - shift,
    y = shot.aimY * lane.d;
  if (lane.type === 'runner') {
    lane.shotRun = lane.run;
    if (runnerCovers(toScreen(shot.aimX, shot.aimY)[0])) {
      shot.ring = 0;
      targetMissed(shot);
      setMsg(shot.label, '', TIMING.msgShort);
      return;
    }
  }
  comicBurst(...toScreen(shot.aimX, shot.aimY), 'paper');
  AUDIO.play('paper');
  lane.hits.push({ x, y });
  const sc = scoreRings(Math.hypot(x, y));
  shot.ring = sc.ring;
  run.score += sc.ring;
  run.scoreDec += sc.dec;
  shot.label = sc.ring ? fmt(sc.dec, 1) : T('Vorbei');
  setMsg(shot.label, run.mode === 'series' ? T('Schuss {0} von {1}', run.shots.length, G.s.count) : '', TIMING.msgShort);
  if (run.mode === 'series' && run.shots.length >= G.s.count) {
    G.readyAt = Infinity;
    G.pending.push({ t: G.time + TIMING.nextLane, fn: () => endRun('done') });
  }
}
// Rings and tenths, the edge of the hit counts
function scoreRings(dist) {
  const R = TARGETS.issf10,
    s = 11 - (dist - HOLE_R + R.ringStep - R.tenR) / R.ringStep;
  if (s < 1) return { ring: 0, dec: 0 };
  const dec = Math.min(10.9, Math.floor(s * 10 + 1e-9) / 10);
  return { ring: Math.floor(dec), dec };
}
// Free practice: put up a new target
function newCard() {
  G.run.lane = makeLane();
  G.readyAt = G.time;
  startLane();
}

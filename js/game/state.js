// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Game state
   ====================================================================== */
const G = {
  running: false,
  paused: false,
  time: 0,
  s: null,
  run: null,
  hold: null,
  readyAt: 0,
  pending: [],
  msg: null,
  lastShot: null,
  panel: 'voll',
  look: null,
  testPage: 'mess',
  countdown: null,
  finale: null,
  camTest: false,
  trial: false, // the mouse aims instead of the camera
  testHits: [],
  fx: [],
  laneSeq: 0,
};
function currentLane() {
  return G.run.lane;
}
function newLane(o) {
  const id = ++G.laneSeq;
  return { id, seed: id * 131 + Math.floor(Math.random() * 1e5), hits: [], ...o };
}
function newTarget(o) {
  return { fallT: null, goneT: null, hits: [], ...o };
}
function pickFigure() {
  return G.s.figure === 'mix' ? pick(FIGURE_IDS) : G.s.figure;
}
function standing(t) {
  return t.fallT === null && t.goneT === null;
}
// Stands, is already in the picture and not covered
function shootable(t) {
  return standing(t) && !t.hidden && (t.born === undefined || G.time >= t.born);
}

function figureLane() {
  const { d, r } = FREE_PLATE;
  return newLane({
    type: 'figure',
    d,
    plateR: r,
    targets: [newTarget({ fig: pickFigure(), s: d, mm: (2 * r) / 100, flip: Math.random() < 0.5 })],
  });
}
function cardLane() {
  return newLane({ type: 'issf10', d: CARD_DIST });
}
// Half the usable width of the range in mrad
function fieldHalf() {
  return W / 2 / (Math.min(W, Hh) / VIEW.fieldFov) - FIELD.edge;
}
// side: position from -1 (left) to 1 (right), the width comes from the window when drawing
// Several knockdown targets at once, at mixed distances spread over the width
function fieldLane() {
  const F = FIELD,
    n = F.perRound,
    targets = [];
  const order = Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - 0.5);
  for (let i = 0; i < n; i++) {
    const fig = pickFigure(),
      mm = (FIGURES[fig].size / 100) * rand(0.85, 1.1),
      s = F.minDist + ((order[i] + 0.5) / n) * (F.maxDist - F.minDist);
    targets.push(
      newTarget({
        fig,
        s,
        mm,
        side: ((i + 0.5 + rand(-F.jitter, F.jitter)) / n) * 2 - 1,
        h: F.postH + (FIGURES[fig].box.y1 * mm) / 1000,
        flip: Math.random() < 0.5,
      }),
    );
  }
  return newLane({ type: 'field', d: F.refDist, tH: F.refH, eyeH: F.eyeH, targets });
}
function starLane() {
  return newLane({
    type: 'star',
    d: STAR.dist,
    th: 0,
    om: 0,
    targets: Array.from({ length: STAR.plates }, (_, i) =>
      newTarget({ fig: 'platte', color: S.balloons[i], s: STAR.dist, mm: STAR.size / 96, arm: (i * 2 * Math.PI) / STAR.plates }),
    ),
  });
}
const LANE_MAKERS = {
  booth: () => makeBooth(),
  space: () => makeSpace(),
  maze: () => makeMazeLane(),
  invasion: () => makeInvasion(),
  flight: () => makeFlight(),
  runner: () => newLane({ type: 'runner', d: RUNNER.d, run: 0, runT: 0, shotRun: -1 }),
  star: starLane,
  field: fieldLane,
};
// fit: measure of the window the lane was built for
function makeLane() {
  const d = G.run.disc,
    ln = buildLane(d),
    fit = SCENES[ln.type].fit;
  ln.fit = fit ? fit() : null;
  return ln;
}
// When this measure changes, the lane is built anew
function refitLane() {
  const ln = G.run && G.run.lane,
    fit = ln && SCENES[ln.type].fit;
  if (G.running && fit && fit() !== ln.fit) G.run.lane = makeLane();
}
function buildLane(d) {
  return scaleTargets(d.lane ? LANE_MAKERS[d.lane]() : d.mode === 'free' && G.s.target === 'figure' ? figureLane() : cardLane());
}

// The own music only in the own look, otherwise that of the chosen one
function loopName() {
  const d = G.run.disc;
  return G.look === d.look && d.tune ? d.tune : LOOKS[G.look].tune;
}
// 3, 2, 1, go: always starts at once, the game stands still until then
// Counted by the clock, so that it takes equally long when the drawing is slow
function startCountdown() {
  G.countdown = START.from;
  EYE.at = null; // the player takes up position anew
  G.countShown = null;
  G.countEnd = performance.now() + START.from * START.step * 1000;
}
function tickCountdown() {
  const n = Math.ceil(G.countdown);
  if (n !== G.countShown) {
    G.countShown = n;
    AUDIO.play('tick');
  }
  G.countdown = (G.countEnd - performance.now()) / 1000 / START.step;
  if (G.countdown > 0) return;
  G.countdown = null;
  G.goT = G.time;
  if (G.run.startT === null) G.run.startT = G.time;
  AUDIO.play('start');
  AUDIO.startLoop(loopName());
}
function level() {
  return G.s.tune;
}
// Size of the targets by difficulty. Space and retro include it when a target is created, Texas Star and paper targets move closer instead, see viewParams
function scaleTargets(ln) {
  if (SCALED_LANES.includes(ln.type))
    for (const t of ln.targets) {
      t.mm *= level().size;
      if (t.h !== undefined) t.h = FIELD.postH + (FIGURES[t.fig].box.y1 * t.mm) / 1000;
    }
  return ln;
}
// Final screen: the game stands still, the center says why it ends. The result follows
const END_TEXT = { time: 'Zeit abgelaufen!', lives: 'Spiel vorbei!', done: 'Fertig!' };
function endRun(why) {
  if (G.finale) return;
  G.finale = { text: T(END_TEXT[why]), at: performance.now() };
  G.pending = [];
  G.msg = null;
  AUDIO.stopLoop();
  AUDIO.play('ende');
}
// Counted by the clock like the countdown
function tickFinale() {
  if (performance.now() - G.finale.at < END.time * 1000) return;
  G.finale = null;
  finishRun();
}
/* What starts                        Way
   trial with the mouse               straight into the game, without the camera
   first game with the camera         camera setup, then the game
   later games                        camera, then the game */
function startRun() {
  AUDIO.init();
  if (G.trial) {
    beginRun();
    return;
  }
  const action = store(SETUP_DONE) ? beginRun : () => startCamTest(true);
  // Restart from the pause: without a camera the paused game stays
  if (G.running && G.paused) withCamera(action, byId('pauseNote'), () => {});
  else withCamera(action);
}
function beginRun() {
  const s = readSettings(),
    d = DISCIPLINES[s.disc];
  G.s = s;
  CACHE.sprites.clear();
  G.readyAt = 0;
  G.pending = [];
  G.lastShot = null;
  G.fx = [];
  G.msg = null;
  G.finale = null;
  G.time = 0;
  G.run = {
    disc: d,
    mode: d.mode,
    shots: [],
    score: 0,
    scoreDec: 0,
    lane: null,
    times: [],
    startT: null,
    timeLeft: d.mode === 'score' && !d.lives ? s.count : 0,
    lives: d.lives ? s.count : 0,
    wave: 1,
    streak: 0,
    tick: COUNTDOWN,
  };
  G.look = s.look === 'auto' ? d.look : s.look;
  setPanel(s.panel);
  G.run.lane = makeLane();
  startLane();
  G.running = true;
  saveSettings();
  G.paused = false;
  setInFront(true);
  for (const id of ['menu', 'result', 'pause']) document.getElementById(id).classList.add('hidden');
  document.body.dataset.look = G.look;
  buildPanel();
  hudPhaseInfo();
  // A camera plugged in can start a game while a list is open
  if (UI.closeOpen) UI.closeOpen();
  startCountdown();
  // The player went to another tab while the browser asked for the camera
  if (document.hidden) setPaused(true);
}
// Aim in mrad from the center
function startLane() {
  G.hold = { aimX: 0, aimY: 0 };
}

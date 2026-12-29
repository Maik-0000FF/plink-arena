// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Drawing: view and position of the targets
   ====================================================================== */
/* ---------- Scenes: for each kind of lane field of view (mrad per shorter side), position of the targets, background, drawing, movement ---------- */
// Near targets first: the order of the hit test, reversed that of the drawing
const nearFirst = (a, b) => a.s - b.s;
const stageFov = ln => BOOTH.height / ln.d,
  cardFov = ln => TARGETS[ln.type].cardMm / ln.d / VIEW.cardFrac,
  center = () => ({ x: 0, y: 0 });
const SCENES = {
  issf10: { fov: cardFov, pos: center, paint: paintCloseup, draw: drawCard },
  figure: {
    fov: ln => Math.min(VIEW.closeMax, (2 * ln.plateR) / ln.d / VIEW.plateFrac),
    pos: center,
    paint: paintCloseup,
    draw: drawFigureTargets,
  },
  field: {
    fov: () => VIEW.fieldFov,
    pos: (t, ln) => ({ x: t.side * fieldHalf() * t.s, y: (t.h - ln.eyeH - ((ln.tH - ln.eyeH) * t.s) / ln.d) * 1000 }),
    paint: paintField,
    draw: drawFigureTargets,
    hitOrder: nearFirst,
  },
  star: {
    fov: ln => (2 * STAR.r + STAR.size) / ln.d / STAR.frac,
    pos: (t, ln) => starPoint(ln.th + t.arm),
    paint: paintCloseup,
    draw: drawStar,
    update: updateStar,
  },
  runner: {
    fov: ln => ((RUNNER.width / ln.d) * Math.min(W, Hh)) / W,
    pos: center,
    paint: paintRunner,
    draw: drawRunner,
    update: updateRunner,
  },
  booth: {
    fov: stageFov,
    pos: t => flipY(boothPos(t)),
    paint: paintBooth,
    draw: drawBoothTargets,
    update: updateBooth,
    covers: boothCovers,
    fit: boothHalf,
  },
  space: { fov: stageFov, pos: t => flipY(spacePos(t)), paint: paintSpace, draw: drawSpace, update: updateSpace },
  maze: { fov: stageFov, pos: t => ({ x: t.x, y: t.y }), paint: () => {}, draw: drawMaze, update: updateMaze, covers: mazeCovers },
  invasion: { fov: stageFov, pos: flipY, paint: paintInvasion, draw: drawInvasion, update: updateInvasion },
  flight: { fov: stageFov, pos: flipY, paint: paintFlight, draw: drawFlight, update: updateFlight, covers: flightCovers },
};
function flipY(p) {
  return { x: p.x, y: -p.y };
}
// k: pixels per mrad
function viewParams() {
  const lane = currentLane();
  const zoom = ZOOMED_LANES.includes(lane.type) ? Math.min(level().size, ZOOM_MAX[lane.type] || Infinity) : 1;
  return { lane, d: lane.d, k: (Math.min(W, Hh) / SCENES[lane.type].fov(lane)) * zoom, cx: W / 2, cy: Hh / 2 };
}
// Pixel of a place at distance s, lx to the side, h above the ground (m)
function proj(V, s, lx, h) {
  const e = V.lane.eyeH,
    el = ((h - e) / s - (V.lane.tH - e) / V.d) * 1000;
  return [V.cx + (lx / s) * 1000 * V.k, V.cy - el * V.k];
}
// Position of a target in mm from the line of sight, y up
function targetPos(t) {
  const ln = currentLane();
  return SCENES[ln.type].pos(t, ln);
}

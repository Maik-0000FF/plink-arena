// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Test pattern: checks and improves the accuracy of the aim

   The dots are at known places on the screen. Comparing where the camera sees them with where they should be according to the
   calculated position gives the error over the whole playing field, independent of the hand of the player.
   The library measures, this file holds evaluation, instructions and display.
   ====================================================================== */
const MEASURE = {
  clear: 4, // radii of the black surroundings that the library draws around a dot. A test compares it
  ringAt: 4.4, // ring of the display in radii, outside of them
  grid: 50,
  rings: [25, 50, 100],
  labelAt: 1.25, // rad
  good: 0.5,
  fair: 1.5,
  zoom: 2, // mm: grid, circles, limits of green and yellow; pixels of an error arrow per pixel of the error
  smooth: 0.1,
  restTime: 1.5,
  restMin: 8, // s: period of the spread, and how many images it needs
  flashes: 8,
  flashMin: 180,
  flashMax: 420,
  flashLimit: 1500, // ms
  textAt: [-0.53, -0.2], // Lines of the instructions as shares of half the height, clear of the dots
  cross: { gap: 1, size: 6, width: 1.5 }, // radii of the dots from the middle to the arms and to their ends, line width in pixels
  darkSize: 2, // radii of the disc that hides the center dot in the latency measurement
  amountAt: 14, // pixels from the ring to the middle of the amount
  lines: { good: 2, fair: 3, bad: 4.5 }, // width of ring and arrow in pixels, on gray the colors alone are hard to tell apart
};
// Instruction for each side that still needs images
const LENS_MOVE = {
  left: 'Bewege die Kamera nach links und ziele weiter auf die Mitte',
  right: 'Bewege die Kamera nach rechts und ziele weiter auf die Mitte',
  above: 'Bewege die Kamera nach oben und ziele weiter auf die Mitte',
  below: 'Bewege die Kamera nach unten und ziele weiter auf die Mitte',
};
const LENS_MORE = 'Ziele aus weiteren Richtungen auf die Mitte';
/* Result of the library       Message
   ok                          field of view, and the calculated distance to check with a tape measure
   flat, vague, few            directions too similar, move further to the side
   poor                        check the values of the screen
   failed                      did not work */
const LENS_FAILED = {
  few: 'Die Richtungen waren zu ähnlich. Gehe mit der Kamera weiter zur Seite.',
  flat: 'Die Richtungen waren zu ähnlich. Gehe mit der Kamera weiter zur Seite.',
  vague: 'Die Richtungen waren zu ähnlich. Gehe mit der Kamera weiter zur Seite.',
  poor: 'Die Messung passt nicht zum Bildschirm. Prüfe Diagonale und Biegeradius.',
  failed: 'Die Linse konnte nicht eingemessen werden.',
};
// dots: { x, y, e: smoothed error in mm or null } in pixels from the top left corner
const CHECK = {};
function resetMeasure() {
  Object.assign(CHECK, { dots: [], rest: [], delay: null, flash: null, dark: false, text: '', hint: '', lens: null });
}
resetMeasure();
function measureActive() {
  return G.camTest && G.testPage === 'mess';
}
// New measurement from a camera image
function takeMeasure({ aim, dots }) {
  if (!measureActive()) return;
  CHECK.dots = dots.map(({ x, y, off }, i) => {
    const old = CHECK.dots[i] ? CHECK.dots[i].e : null;
    if (!off) return { x, y, e: old };
    return { x, y, e: old ? { x: old.x + (off.x - old.x) * MEASURE.smooth, y: old.y + (off.y - old.y) * MEASURE.smooth } : off };
  });
  noteRest(aim, performance.now());
  watchFlash(dots[centerDot(dots)].off !== null);
}
// The dot in the center
function centerDot(dots) {
  const away = d => Math.hypot(d.x - W / 2, d.y - Hh / 2);
  return dots.reduce((best, d, i) => (away(d) < away(dots[best]) ? i : best), 0);
}
function measureSummary() {
  const d = CHECK.dots.filter(p => p.e).map(p => Math.hypot(p.e.x, p.e.y));
  return d.length ? { mean: d.reduce((a, b) => a + b, 0) / d.length, max: Math.max(...d), n: d.length } : null;
}
// Spread of the aim without smoothing in mm, meaningful only while the camera lies still
function noteRest(aim, at) {
  CHECK.rest.push({ x: aim.x, y: aim.y, at });
  while (CHECK.rest.length && at - CHECK.rest[0].at > MEASURE.restTime * 1000) CHECK.rest.shift();
}
function restSpread() {
  const r = CHECK.rest,
    n = r.length;
  if (n < MEASURE.restMin) return null;
  const mx = r.reduce((a, p) => a + p.x, 0) / n,
    my = r.reduce((a, p) => a + p.y, 0) / n;
  return Math.sqrt(r.reduce((a, p) => a + (p.x - mx) ** 2 + (p.y - my) ** 2, 0) / n) * mmPerPixel();
}

/* ---------- Latency: the center dot goes dark, measured until the evaluation reports it ---------- */
function startDelay() {
  // Ends a calibration that is under way, and takes its texts away
  CAM.pointer.cancelCalibration();
  CHECK.lens = CHECK.delay = null;
  CHECK.text = CHECK.hint = '';
  CHECK.flash = { times: [], since: null, next: performance.now() + MEASURE.flashMin };
  CHECK.dark = false;
}
function stepFlash(now) {
  const F = CHECK.flash;
  if (!F) return;
  if (F.since === null && now >= F.next) {
    CHECK.dark = !CHECK.dark;
    F.since = now;
  } else if (F.since !== null && now - F.since > MEASURE.flashLimit) {
    CHECK.flash = null;
    CHECK.dark = false;
    CHECK.text = T('Messung nicht möglich, der mittlere Punkt ist verdeckt');
  }
}
function watchFlash(lit) {
  const F = CHECK.flash,
    now = performance.now();
  if (!F || F.since === null || lit === CHECK.dark) return;
  F.times.push(now - F.since);
  F.since = null;
  F.next = now + rand(MEASURE.flashMin, MEASURE.flashMax);
  if (F.times.length >= MEASURE.flashes) {
    CHECK.delay = F.times.sort((a, b) => a - b)[F.times.length >> 1];
    CHECK.flash = null;
    CHECK.dark = false;
  }
}

/* ---------- Lens calibration: field of view and curve from several directions ---------- */
function startLens() {
  CHECK.flash = null;
  CHECK.dark = false;
  CHECK.lens = null;
  CHECK.text = T(LENS_MOVE.left);
  CHECK.hint = '';
  CAM.pointer.calibrate();
}
function takeLens({ result, fov, k1, curve, frames, needed, missing }) {
  if (!G.camTest || result === 'stopped') return;
  if (!result) {
    CHECK.text = T(missing.length ? LENS_MOVE[missing[0]] : LENS_MORE);
    CHECK.hint = T('Halte zwischendurch kurz still ({0} von {1})', Math.min(frames, needed), needed);
    return;
  }
  CHECK.hint = '';
  if (result !== 'ok') {
    CHECK.text = T(LENS_FAILED[result]);
    return;
  }
  M.hfov.set(fov);
  store('setup_hfov', fov);
  store('setup_k1', k1);
  // Field of view, distortion and curve belong together, the measurement delivers all three
  setScreenCurve(curve);
  CHECK.dots = [];
  CHECK.lens = fov;
}

/* ---------- Display ---------- */
// Colors of the test pattern for its background
function measureColors() {
  return CAM.pointer.background ? { ...THEME.measure, ...THEME.measureOnGray } : THEME.measure;
}
// Grid and circles, below the corner marks
function drawMeasureGrid() {
  const S1 = measureColors(),
    mm = mmPerPixel(),
    cx = W / 2,
    cy = Hh / 2,
    step = MEASURE.grid / mm,
    line = (x0, y0, x1, y1) => {
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
    };
  ctx.strokeStyle = S1.grid;
  ctx.lineWidth = UI_SCALE;
  ctx.beginPath();
  for (let x = 0; x < cx; x += step) for (const s of [-1, 1]) line(cx + s * x, 0, cx + s * x, Hh);
  for (let y = 0; y < cy; y += step) for (const s of [-1, 1]) line(0, cy + s * y, W, cy + s * y);
  ctx.stroke();
  ctx.strokeStyle = S1.ring;
  ctx.lineWidth = 1.5 * UI_SCALE;
  for (const q of MEASURE.rings) {
    ctx.beginPath();
    ctx.arc(cx, cy, q / mm, 0, TAU);
    ctx.stroke();
  }
  ctx.font = Math.round(S1.labelPx * UI_SCALE) + 'px ' + THEME.font.hud;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = S1.text;
  // On each circle a little beside the top, where no dot covers them
  for (const q of MEASURE.rings)
    ctx.fillText(q + ' mm', cx + (q / mm) * Math.cos(MEASURE.labelAt), cy - (q / mm) * Math.sin(MEASURE.labelAt) - 9 * UI_SCALE);
}
// Radius of the dots in pixels
function dotRadius() {
  return Math.min(W, Hh) * CameraPointer.DOT_RADIUS;
}
// Where the camera points while measuring. The library keeps the surroundings of the dots free,
// so the arms are long enough to be seen beside a dot. Most sights would disappear there
function drawAimCross() {
  const r = dotRadius(),
    { gap, size, width } = MEASURE.cross;
  ctx.save();
  ctx.translate(W / 2 + CAM.aim.sx, Hh / 2 + CAM.aim.sy);
  ctx.rotate((CAM.aim.cant * Math.PI) / 180);
  ctx.strokeStyle = measureColors().cross;
  ctx.lineWidth = width * UI_SCALE;
  ctx.beginPath();
  for (const s of [-1, 1]) {
    ctx.moveTo(s * gap * r, 0);
    ctx.lineTo(s * size * r, 0);
    ctx.moveTo(0, s * gap * r);
    ctx.lineTo(0, s * size * r);
  }
  ctx.stroke();
  ctx.restore();
}
// Height of the amount for a dot at y: towards the middle, on the other side the black edge of the marks may be
function amountY(y, ring) {
  return y + (y > Hh / 2 ? -1 : 1) * (ring + MEASURE.amountAt * UI_SCALE);
}
// Errors at the dots, below the corner marks and the dots
function drawErrors() {
  const S1 = measureColors(),
    mm = mmPerPixel(),
    r = dotRadius(),
    center = CHECK.dots.length ? centerDot(CHECK.dots) : -1;
  CHECK.dots.forEach(({ x, y, e }, i) => {
    if (!e || (i === center && CHECK.flash)) return;
    // Magnified error arrow with the amount beside it. Both outside of the dot, so that they do not disturb the measurement
    const d = Math.hypot(e.x, e.y),
      grade = d <= MEASURE.good ? 'good' : d <= MEASURE.fair ? 'fair' : 'bad',
      a = Math.atan2(e.y, e.x),
      from = r * MEASURE.ringAt,
      to = from + (d * MEASURE.zoom) / mm;
    ctx.strokeStyle = S1[grade];
    ctx.lineWidth = MEASURE.lines[grade] * UI_SCALE;
    ctx.beginPath();
    // A thicker ring grows outwards, inside is the black disc of the dot
    ctx.arc(x, y, from + ((MEASURE.lines[grade] - MEASURE.lines.good) / 2) * UI_SCALE, 0, TAU);
    ctx.moveTo(x + Math.cos(a) * from, y + Math.sin(a) * from);
    ctx.lineTo(x + Math.cos(a) * to, y + Math.sin(a) * to);
    ctx.stroke();
    ctx.font = Math.round(S1.labelPx * UI_SCALE) + 'px ' + THEME.font.hud;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = S1[grade];
    ctx.fillText(fmt(d, 2) + ' mm', x, amountY(y, from));
  });
}
// Dark center of the latency measurement and the instructions, above the dots
function drawMeasure() {
  const S1 = measureColors();
  stepFlash(performance.now());
  if (CHECK.dark) circle(ctx, W / 2, Hh / 2, dotRadius() * MEASURE.darkSize, S1.back);
  const lines =
    CHECK.lens === null
      ? [CHECK.text, CHECK.hint]
      : [
          T('Bildwinkel {0}°, berechneter Abstand {1} cm', fmt(CHECK.lens, 1), CAM.visible() ? fmt(CAM.dist / 10, 0) : '-'),
          T('Prüfe den Abstand mit einem Maßband: vom Objektiv bis zur Mitte des Bildschirms'),
        ];
  ctx.font = Math.round(S1.textPx * UI_SCALE) + 'px ' + THEME.font.face;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = S1.good;
  lines.forEach((s, i) => ctx.fillText(s, W / 2, (Hh / 2) * (1 + MEASURE.textAt[i])));
}
function measureRows(s) {
  hudRow(s, 'chkMean', 'Fehler im Mittel');
  hudRow(s, 'chkMax', 'Größter Fehler');
  hudRow(s, 'chkRest', 'Streuung in Ruhe');
  hudRow(s, 'chkDelay', 'Verzögerung');
}
function updateMeasureRows() {
  const m = measureSummary(),
    r = restSpread(),
    mm = v => fmt(v, 2) + ' mm';
  put('chkMean', m ? mm(m.mean) : '-');
  put('chkMax', m ? mm(m.max) + ' (' + T('{0} Punkte', m.n) + ')' : '-');
  put('chkRest', r === null ? '-' : mm(r));
  put('chkDelay', CHECK.flash ? '…' : CHECK.delay === null ? '-' : fmt(CHECK.delay, 0) + ' ms');
}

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
  textAt: -0.4, // Message as a share of half the height, clear of the dots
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
const EXPOSURE_GUIDE = 'https://github.com/Maik-0000FF/plink-arena/blob/main/docs/EXPOSURE.md';
const LENS_SIDES = { left: 'Links', right: 'Rechts', above: 'Oben', below: 'Unten' };
const LENS_PREPARE = [
  'Stelle oben Größe und Form deines Bildschirms ein. Davon hängt ab, ob die Messung stimmt.',
  'Alle vier Eckmarken müssen im Kamerabild sein. An einem Monitor passt etwa 1 m Abstand.',
  'Bewege die ganze Kamera nach links, rechts, oben und unten und ziele dabei weiter auf die Mitte. Drehen auf der Stelle reicht nicht.',
  'Halte in jeder Richtung mehrmals kurz still.',
  'Verschwinden die Marken bei Bewegung, schalte den Autofokus der Kamera aus und stelle die Belichtung fest ein.',
];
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
  Object.assign(CHECK, { dots: [], rest: [], delay: null, flash: null, dark: false, text: '', lens: null });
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
  closeLens();
  CHECK.delay = null;
  CHECK.text = '';
  withScreen(() => {
    CHECK.flash = { times: [], since: null, next: performance.now() + MEASURE.flashMin };
    CHECK.dark = false;
  });
}
function stepFlash(now) {
  const F = CHECK.flash;
  if (!F) return;
  // Without images nobody would see the dot go dark, for example right after the start of the camera
  if (F.since === null && now >= F.next && CAM.fps) {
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
/* The guide on the test pattern. CHECK.lens is null while it is closed
   Step      Shows                                              Buttons
   ready     values of the screen, what to prepare              Start takes the values over, Cancel drops them
   run       next direction, directions done, progress          Cancel
   ok        field of view, distance to check                   Done, Repeat
   failed    reason, and what helps                             Repeat, Cancel
   failed    screen and measurement do not match                Check screen (back to ready), Cancel
   Esc, the latency measurement, the target and leaving the setup close it in every step */
let guide = null,
  // What had the focus before the guide opened
  guideFrom = null;
function openLens() {
  CHECK.flash = null;
  CHECK.dark = false;
  CHECK.text = '';
  CAM.pointer.cancelCalibration();
  if (!guide) guideFrom = document.activeElement;
  showLens('ready');
}
function runLens() {
  withScreen(() => {
    showLens('run');
    CAM.pointer.calibrate();
  });
}
// Also drops what waits for the camera
function closeLens() {
  CHECK.lens = waitingAction = null;
  if (UI.closeOpen) UI.closeOpen();
  if (guide) {
    // Only when the focus would be lost with the guide
    const back = guide.contains(document.activeElement) && guideFrom;
    guide.remove();
    if (back) back.focus();
  }
  guide = guideFrom = null;
  if (CAM.pointer) CAM.pointer.cancelCalibration();
}
function lensFound() {
  return T('Bildwinkel {0}°, berechneter Abstand {1} cm', fmt(CHECK.lens.fov, 1), CAM.visible() ? fmt(CAM.dist / 10, 0) : '-');
}
const LENS_STEPS = {
  ready(box) {
    const list = el('ol', 'p-steps'),
      fields = el('div', 'guide-fields'),
      draft = screenDraft(fields);
    for (const text of LENS_PREPARE) list.append(el('li', '', T(text)));
    const more = el('a', '', T('Autofokus und Belichtung einstellen'));
    more.href = EXPOSURE_GUIDE;
    more.target = '_blank';
    more.rel = 'noopener noreferrer';
    box.append(fields, list, more);
    return [
      [
        'Starten',
        () => {
          draft.take();
          runLens();
        },
      ],
      ['Abbrechen', closeLens],
    ];
  },
  run(box) {
    const { lens } = CHECK,
      texts = [...Object.values(LENS_MOVE), LENS_MORE].map(text => T(text)),
      say = UI.steady(box, 'guide-now', texts),
      sides = el('div', 'guide-sides'),
      marks = Object.entries(LENS_SIDES).map(([side, name]) => {
        const e = el('span');
        sides.append(e);
        return { e, side, name: T(name) };
      }),
      count = el('div', 'p-note');
    box.append(sides, count);
    lens.update = ({ frames, needed, missing }) => {
      say(T(missing.length ? LENS_MOVE[missing[0]] : LENS_MORE));
      for (const { e, side, name } of marks) {
        const done = !missing.includes(side);
        e.textContent = (done ? GRADE_SIGN.good : GRADE_SIGN.open) + ' ' + name;
        e.classList.toggle('done', done);
      }
      count.textContent = !needed ? '\u00a0' : T('Halte zwischendurch kurz still ({0} von {1})', Math.min(frames, needed), needed);
    };
    // Until the first camera image. The empty line keeps the room of the progress
    lens.update({ missing: Object.keys(LENS_SIDES) });
    return [['Abbrechen', closeLens]];
  },
  ok(box) {
    HUD.lensFound = el('div', 'guide-now', lensFound());
    box.append(HUD.lensFound, el('div', 'p-note', T('Prüfe den Abstand mit einem Maßband: vom Objektiv bis zur Mitte des Bildschirms')));
    return [
      ['Fertig', closeLens],
      ['Wiederholen', runLens],
    ];
  },
  failed(box) {
    box.append(el('div', 'guide-now', T(LENS_FAILED[CHECK.lens.result])));
    return [CHECK.lens.result === 'poor' ? ['Bildschirm prüfen', openLens] : ['Wiederholen', runLens], ['Abbrechen', closeLens]];
  },
};
function showLens(step, facts) {
  if (guide) guide.remove();
  CHECK.lens = { step, ...facts };
  const head = el('div', 'p-title', T('Linse einmessen')),
    row = el('div', 'btnrow');
  guide = el('section', 'guide' + (step === 'run' ? ' measuring' : ''));
  guide.tabIndex = -1;
  guide.setAttribute('aria-labelledby', UI.name(head, 'guide'));
  guide.append(head);
  const buttons = LENS_STEPS[step](guide).map(([label, onClick], i) =>
    UI.button(row, { label: T(label), primary: i === 0 && step !== 'run', small: true, onClick }),
  );
  guide.append(row);
  byId('stage').append(guide);
  // While it measures no button has the focus, a key pressed by accident would end it
  (step === 'run' ? guide : buttons[0]).focus();
}
function takeLens({ result, fov, k1, curve, frames, needed, missing }) {
  if (!G.camTest || CHECK.lens?.step !== 'run' || result === 'stopped') return;
  if (!result) CHECK.lens.update({ frames, needed, missing });
  else if (result !== 'ok') showLens('failed', { result });
  else {
    M.hfov.set(fov);
    store('setup_hfov', fov);
    store('setup_k1', k1);
    // Field of view, distortion and curve belong together, the measurement delivers all three
    setScreenCurve(curve);
    // The library works with it already
    CAM.screen = screenValues();
    CHECK.dots = [];
    showLens('ok', { fov });
  }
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
// Dark center of the latency measurement and its message, above the dots
function drawMeasure() {
  const S1 = measureColors();
  stepFlash(performance.now());
  if (CHECK.dark) circle(ctx, W / 2, Hh / 2, dotRadius() * MEASURE.darkSize, S1.back);
  ctx.font = Math.round(S1.textPx * UI_SCALE) + 'px ' + THEME.font.face;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = S1.good;
  ctx.fillText(CHECK.text, W / 2, (Hh / 2) * (1 + MEASURE.textAt));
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
  if (CHECK.lens?.step === 'ok') put('lensFound', lensFound());
  put('chkMean', m ? mm(m.mean) : '-');
  put('chkMax', m ? mm(m.max) + ' (' + T('{0} Punkte', m.n) + ')' : '-');
  put('chkRest', r === null ? '-' : mm(r));
  put('chkDelay', CHECK.flash ? '…' : CHECK.delay === null ? '-' : fmt(CHECK.delay, 0) + ' ms');
}

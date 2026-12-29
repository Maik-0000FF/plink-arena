// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Camera: aiming with four white marks in the corners of the playing field

   The library in js/vendor/camera-pointer.js does the detection, the position of the camera and the smoothing.
   This file holds what the game makes of it: start, messages, setup.
   ====================================================================== */
const MARK_STATES = { ok: 'erkannt', none: 'nicht erkannt', cut: 'nur eine im Bild', dark: 'Bild zu dunkel', bright: 'Bild zu hell' };
// What helps in each state
const MARK_HELP = {
  none: 'Richte die Kamera auf den Bildschirm, bis mindestens zwei Eckmarken ganz im Bild sind',
  dark: 'Stelle den Bildschirm heller und richte die Kamera auf ihn',
  bright: 'Mach den Raum heller oder stelle den Bildschirm dunkler',
};
function markHelp() {
  return MARK_HELP[CAM.state] || MARK_HELP.none;
}
const SLOW_HELP = 'Mach den Raum heller, bei wenig Licht liefern viele Kameras weniger Bilder';
const AIM_HELP = 'Nutze „Linse einmessen“ und stelle dort die Bildschirmdiagonale ein';
const ALL_GOOD = 'Alles bereit';
// All hints the setup can show
const SETUP_HELP = [...Object.values(MARK_HELP), SLOW_HELP, AIM_HELP, ALL_GOOD];
const CAM_ERRORS = {
  NotAllowedError: 'Der Zugriff auf die Kamera wurde blockiert. Erlaube ihn in den Browser-Berechtigungen und versuche es erneut.',
  NotFoundError: 'Es wurde keine Kamera gefunden. Prüfe, ob sie angeschlossen ist.',
  NotReadableError: 'Die Kamera konnte nicht gestartet werden. Möglicherweise wird sie bereits von einer anderen Anwendung verwendet.',
  lost: 'Die Verbindung zur Kamera wurde unterbrochen. Prüfe, ob sie angeschlossen ist.',
  other: 'Die Kamera konnte nicht gestartet werden.',
};
/* Check at the start: what the game is missing is shown as a notice in the menu. Checked from top to bottom, the first finding counts
   Situation                                          Notice
   canvas does not know roundRect                     browser too old
   no camera interface, page opened over http         camera only over HTTPS
   no camera interface, otherwise                     browser gives no access to the camera
   no precise pointing device                         mouse or touchpad needed
   device list without a camera                       no camera found
   device list not readable                           none, starting the camera reports the error
   everything there                                   none */
const SUPPORT = {
  old: 'Dieser Browser ist zu alt für das Spiel. Aktualisiere ihn und versuche es erneut.',
  insecure: 'Die Kamera funktioniert nur über eine sichere Verbindung (HTTPS).',
  noAccess: 'Dieser Browser gibt keinen Zugriff auf die Kamera.',
  noMouse: 'Das Spiel braucht eine Maus oder ein Touchpad.',
};
async function supportProblem() {
  if (!CanvasRenderingContext2D.prototype.roundRect) return SUPPORT.old;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
    return location.protocol === 'http:' ? SUPPORT.insecure : SUPPORT.noAccess;
  if (!matchMedia('(any-pointer: fine)').matches) return SUPPORT.noMouse;
  return (await countCameras()) === 0 ? CAM_ERRORS.NotFoundError : null;
}
function showSupportNotice() {
  supportProblem().then(text => {
    if (text) byId('camError').textContent = T(text);
    if (text === CAM_ERRORS.NotFoundError) waitForCamera(clearCameraNote);
  });
}
function clearCameraNote() {
  byId('camError').textContent = '';
  offerTrial(false);
}
// Button beside the start of a game: the way to play when the camera does not start
function offerTrial(on) {
  byId('discTry').classList.toggle('hidden', !on);
}
// Switching drops a start of the camera that is still waiting for the permission
function setTrial(on) {
  CAM.stop();
  G.trial = on;
}
// null when the list cannot be read
async function countCameras() {
  try {
    return (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput').length;
  } catch {
    return null;
  }
}
/* Waits until a camera is plugged in, then continues without a click. The browser may still ask for permission
   Situation                                        What follows
   no camera, then one                              action
   the unplugged camera is still listed for a while nothing, only a rising number counts
   another camera was there all the time            nothing, the player may want the unplugged one
   list not readable                                nothing, it looks again
   page hidden                                      nothing until the player is back, a game would start unseen
   camera turned off, other page of the menu,       the action is dropped
   other start of the camera */
let cameraWait = null; // the wait going on
function waitForCamera(action) {
  const wait = (cameraWait = { least: Infinity, seen: 0 });
  const look = async () => {
    const count = await countCameras();
    if (cameraWait !== wait) return;
    if (count !== null) wait.least = Math.min(wait.least, count);
    wait.seen = count !== null && count > wait.least && !document.hidden ? wait.seen + 1 : 0;
    if (wait.seen < CAMERA.seenFor) {
      setTimeout(look, CAMERA.lookEvery);
      return;
    }
    stopWaiting();
    action();
  };
  look();
}
function stopWaiting() {
  cameraWait = null;
}
// Smallest radius of a curved screen in mm: half its diagonal is at most the share SETUP.bend of it.
// camera-pointer refuses anything below, but does not tell its limit. A test compares both
function smallestRadius(inch = M.screen.get()) {
  return (inch * SETUP.inch) / 2 / SETUP.bend;
}
// Size and curve of the screen as the library wants them. curve: null to estimate it, 0 for flat, otherwise the radius in mm
function screenValues() {
  const form = M.form.get();
  return { inch: M.screen.get(), curve: form === 'auto' ? null : form === 'flach' ? 0 : Math.max(M.radius.get(), smallestRadius()) };
}
// Distortion of the lens from the last calibration, 0 when it is missing or not possible
function storedDistortion() {
  const k1 = Number(store('setup_k1'));
  return Math.abs(k1) < CameraPointer.LENS.k1Max ? k1 : 0;
}
const CAM = {
  pointer: null, // exists only while the camera is on
  center: null, // center set with C, kept until the page is reloaded
  screen: null, // values of the screen the camera works with
  starting: null, // the start under way, an object of its own for each
  state: 'none',
  aim: null, // aim in pixels from the center, roll in degrees and place of the camera in mm
  dist: 0, // distance in mm
  fps: 0,
  stats: null,
  checkedAt: 0,
  inWorker: false,
  slow: 0,
  warned: false,
  // Returns whether the camera runs: it does not when stop() was called meanwhile
  async start() {
    if (this.pointer) return true;
    let lost = false;
    this.reset();
    this.screen = screenValues();
    const p = CameraPointer.createPointer({
      canvas: cv,
      smoothing: M.smoothing.get(),
      screen: this.screen,
      camera: {
        fov: M.hfov.get(),
        k1: storedDistortion(),
        exposure: M.exposure.get() === 'fest' ? 'fixed' : 'auto',
        center: this.center || undefined,
      },
    });
    this.pointer = p;
    p.on('state', state => (this.state = MARK_STATES[state] ? state : 'none'));
    p.on('check', takeMeasure);
    p.on('calibration', takeLens);
    p.on('ended', () => {
      if (this.pointer !== p) return;
      lost = true;
      const { starting } = this;
      this.stop();
      // During a start withCamera reports it
      this.starting = starting;
      if (!starting) cameraLost();
    });
    await p.start();
    if (lost) throw Object.assign(new Error(CAM_ERRORS.lost), { name: 'lost' });
    if (this.pointer !== p) return false;
    this.inWorker = p.stats.inWorker;
    return true;
  },
  stop() {
    stopWaiting();
    this.starting = null;
    if (this.pointer) this.pointer.stop();
    this.pointer = null;
    this.reset();
  },
  reset() {
    this.aim = this.stats = null;
    this.state = 'none';
    this.dist = this.fps = this.slow = 0;
    this.warned = false;
  },
  visible() {
    return this.aim !== null;
  },
  // Once per drawn frame: take over the aim, from time to time check the frame rate
  update() {
    if (G.trial) {
      this.aim = { ...mouseAim(), cant: 0, camera: null };
      this.dist = TRIAL.dist;
      return;
    }
    if (!this.pointer) return;
    const p = this.pointer.position(),
      now = performance.now();
    this.aim = p && { sx: p.x - W / 2, sy: p.y - Hh / 2, cant: p.roll, camera: p.camera };
    if (p) this.dist = p.distance;
    this.stats = this.pointer.stats;
    this.fps = this.stats.fps;
    if (now - this.checkedAt < CAMERA.checkEvery) return;
    this.checkedAt = now;
    this.watchSpeed();
    if (this.inWorker && !this.stats.inWorker && G.running)
      setMsg(T('Erkennung im Ersatzbetrieb'), T('Das Spiel kann etwas ruckeln'), TIMING.msgLong);
    this.inWorker = this.stats.inWorker;
  },
  // When the camera keeps delivering too few images, the game says so once
  watchSpeed() {
    this.slow = this.fps && this.fps < CAMERA.slowFps ? this.slow + 1 : 0;
    if (this.slow < CAMERA.slowAfter || this.warned || !G.running || G.countdown !== null) return;
    this.warned = true;
    setMsg(T('Die Kamera liefert nur {0} Bilder je Sekunde', Math.round(this.fps)), T(SLOW_HELP), TIMING.msgLong);
  },
  setCenter() {
    if (!this.pointer || !this.pointer.setCenter()) return false;
    this.center = this.pointer.center;
    EYE.at = null;
    return true;
  },
};
// Slider for the smoothing. In the camera setup it acts on the crosshair at once
function smoothingSlider(parent, onChange = () => {}) {
  const s = store('smoothing');
  return UI.slider(parent, {
    label: T('Glättung'),
    hint: T('Weniger: Das Fadenkreuz folgt sofort. Mehr: Es läuft ruhiger, reagiert aber etwas später.'),
    min: 0,
    max: 1,
    step: 0.05,
    value: s === null ? SETUP.smoothing : Number(s),
    format: percent,
    onChange: v => {
      store('smoothing', v);
      onChange(v);
    },
  });
}
function cameraActive() {
  return G.camTest || G.running;
}
// Corner marks, and the dots while measuring. Comes after the content and the crosshair: what covers them moves the place the camera finds
function drawMarks() {
  if (CAM.pointer) CAM.pointer.drawMarks();
}
// Size of the screen from its diagonal: mm per pixel of the page. While the camera is on, the value the library uses.
// Without it the same: in fullscreen the page is as large as the screen, which is right at any zoom
function mmPerPixel() {
  if (CAM.pointer) return CAM.pointer.mmPerPixel;
  const full = matchMedia('(display-mode: fullscreen)').matches || document.fullscreenElement,
    pixels = full ? Math.hypot(innerWidth, innerHeight) : Math.hypot(screen.width, screen.height);
  return (M.screen.get() * SETUP.inch) / pixels;
}
function centerCamera() {
  if (CAM.setCenter()) setMsg(T('Mitte gesetzt'), '', TIMING.msgShort);
}
// While a start is under way further clicks do not count: they would create two camera streams, and only the second one would be stopped again
// note: element for the error message, onFail: what follows a failed start. Without a camera the start is repeated once there is one
// again: what follows when a missing camera is plugged in later
async function withCamera(action, note = byId('camError'), onFail = showMenu, again = action) {
  if (CAM.starting) return;
  const own = (CAM.starting = {});
  stopWaiting();
  note.textContent = '';
  offerTrial(false);
  try {
    if (!(await CAM.start())) return;
  } catch (e) {
    // The player has left meanwhile, the answer to an old question changes nothing
    if (CAM.starting !== own) return;
    CAM.stop();
    note.textContent = T(CAM_ERRORS[e.name] || CAM_ERRORS.other);
    onFail();
    offerTrial(!G.running);
    if (['NotFoundError', 'lost'].includes(e.name)) waitForCamera(() => withCamera(again, note, onFail));
    return;
  } finally {
    if (CAM.starting === own) CAM.starting = null;
  }
  action();
}
/* The camera was unplugged or its permission withdrawn
   Situation                         What follows                          Once a camera is plugged in
   game or countdown                 pause with a message                  the game goes on
   paused by the player              message                               stays paused, "Resume" starts the camera
   final screen                      nothing, the result needs no camera   nothing
   camera setup                      menu with a message                   the setup opens again
   while the camera starts           withCamera reports it, this function is not called */
function cameraLost() {
  if (G.finale) return;
  const { running, paused, setupFirst } = G;
  if (!running) showMenu();
  setPaused(true);
  byId(running ? 'pauseNote' : 'camError').textContent = T(CAM_ERRORS.lost);
  if (!running) waitForCamera(() => withCamera(() => startCamTest(setupFirst)));
  else if (!paused) waitForCamera(() => setPaused(false));
}
/* The library takes the values of the screen only at the start of the camera
   Situation                                  What follows
   values as at the start, camera runs        action at once
   values changed since then                  camera starts again, then action
   camera is starting                         action waits for it, only the newest one is kept
   closeLens() meanwhile                      no action, the camera runs on
   camera does not start                      menu with a message, the setup opens again once there is a camera */
let waitingAction = null;
function withScreen(action) {
  const now = screenValues(),
    { screen } = CAM,
    { setupFirst } = G;
  if (CAM.starting) {
    waitingAction = action;
    return;
  }
  if (screen && screen.inch === now.inch && screen.curve === now.curve) return action();
  CAM.stop();
  // Errors and spread of the old values
  CHECK.dots = [];
  CHECK.rest = [];
  waitingAction = action;
  withCamera(
    () => {
      const next = waitingAction;
      waitingAction = null;
      // The values can have changed once more while the camera was starting
      if (next) withScreen(next);
    },
    byId('camError'),
    showMenu,
    () => startCamTest(setupFirst),
  );
}
// Back to the menu, by default to the page shown last
function showMenu(page = menuPage) {
  G.look = null;
  delete document.body.dataset.panel;
  delete document.body.dataset.look;
  CAM.stop();
  closeLens();
  AUDIO.stopLoop();
  G.running = G.paused = G.camTest = G.setupFirst = false;
  G.finale = null;
  clearPanel();
  setInFront(false);
  for (const id of ['pause', 'result']) byId(id).classList.add('hidden');
  byId('menu').classList.remove('hidden');
  openPage(page);
}

/* ---------- Setup: three items with a traffic light, passed once before the first game ---------- */
const SETUP_ROWS = [
  ['setMarks', 'Eckmarken'],
  ['setSpeed', 'Kamerabildrate'],
  ['setAim', 'Zielgenauigkeit'],
];
// Instructions before the first game: what the player should do, in this order
const SETUP_STEPS = [
  'Richte die Kamera auf den Bildschirm, bis alle vier weißen Eckmarken im Kamerabild sind.',
  'Bewege die Kamera: Das Fadenkreuz folgt ihr. Du musst nichts treffen.',
  'Zeigt das Fadenkreuz nicht dorthin, wohin du zielst, ziele auf den Punkt in der Mitte und drücke C.',
  'Stehen die Anzeigen unten auf Grün oder Gelb, drücke „Weiter zum Spiel“.',
];
// For each item: row, grade (good, fair, bad or null for not known yet), display, help
function setupChecks() {
  const seen = CAM.visible(),
    fps = CAM.fps,
    m = seen ? measureSummary() : null;
  return [
    ['setMarks', seen ? 'good' : 'bad', T(seen ? MARK_STATES.ok : MARK_STATES[CAM.state === 'ok' ? 'none' : CAM.state]), markHelp()],
    ['setSpeed', !fps ? null : fps >= CAMERA.slowFps ? 'good' : 'fair', fps ? fmt(fps, 0) + ' ' + T('Bilder/s') : '-', SLOW_HELP],
    [
      'setAim',
      !m ? null : m.mean <= MEASURE.good ? 'good' : m.mean <= MEASURE.fair ? 'fair' : 'bad',
      m ? fmt(m.mean, 2) + ' mm' : '-',
      AIM_HELP,
    ],
  ];
}
function setupSection(first) {
  const s = hudSection('Einrichtung');
  if (first) {
    const steps = el('ol', 'p-steps');
    for (const step of SETUP_STEPS) steps.append(el('li', '', T(step)));
    s.append(el('div', 'p-note', T('Vor dem ersten Spiel, in vier Schritten:')), steps);
  }
  for (const [key, label] of SETUP_ROWS) hudRow(s, key, label);
  // The hint keeps its room, otherwise everything below would jump
  HUD.setHelp = UI.steady(
    s,
    'p-note',
    SETUP_HELP.map(text => T(text)),
  );
  UI.button(s, { label: T(first ? 'Weiter zum Spiel' : 'Fertig'), primary: true, small: true, onClick: finishSetup }).classList.add(
    'p-pause',
  );
}
// The grade is not told by its color alone
const GRADE_SIGN = { good: '✓', fair: '!', bad: '✗', open: '○' };
function updateSetupRows() {
  const checks = setupChecks(),
    open = checks.find(c => c[1] && c[1] !== 'good');
  for (const [key, grade, text] of checks) {
    put(key, (grade ? GRADE_SIGN[grade] + ' ' : '') + text);
    if (HUD[key]) HUD[key].style.color = grade ? THEME.measure[grade] : '';
  }
  if (HUD.setHelp) HUD.setHelp(open ? T(open[3]) : checks.every(c => c[1] === 'good') ? T(ALL_GOOD) : '');
}
// The setup counts as done. When it came before the first game, the game begins now
function finishSetup() {
  store(SETUP_DONE, '1');
  closeLens();
  if (!G.setupFirst) {
    showMenu();
    return;
  }
  withScreen(() => {
    G.setupFirst = G.camTest = false;
    // The camera stays on for the game: no dots and no measurement in it
    CAM.pointer.check(false);
    beginRun();
  });
}
function startCamTest(first = false) {
  resize();
  G.camTest = true;
  G.setupFirst = first;
  G.testSight = FIRST_SIGHT;
  G.testPage = 'mess';
  closeLens();
  resetMeasure();
  G.fx = [];
  G.testHits = [];
  G.msg = null;
  G.time = 0;
  byId('menu').classList.add('hidden');
  clearPanel();
  setInFront(true);
  setupSection(first);
  HUD.preview = el('canvas', 'p-canvas');
  hudSection('Kamerabild').append(HUD.preview);
  sizePanelCanvas(HUD.preview, CAMERA.aspect);
  const g = hudSection('Genauigkeit'),
    row = el('div', 'btnrow');
  measureRows(g);
  g.append(row);
  for (const [label, run] of [
    ['Linse einmessen', openLens],
    ['Verzögerung messen', startDelay],
  ])
    UI.button(row, {
      label: T(label),
      small: true,
      onClick: () => {
        showTestPage('mess');
        run();
      },
    });
  // Rarely needed, so it does not take room from the rest. Before the first game the steps need the room of the keys
  if (!first) HUD.testKeys = keyList(testKeys());
  const more = UI.fold(hudSection(), T('Details'));
  if (first) HUD.testKeys = keyList(testKeys(), more);
  smoothingSlider(more, v => {
    M.smoothing.set(v);
    CAM.pointer.smoothing = v;
  });
  cameraRows(more);
  more.append(
    el('div', 'p-note', T('Das Fadenkreuz zeigt, wohin die Kamera gerichtet ist. Mindestens zwei Eckmarken müssen im Kamerabild sein.')),
  );
}
/* Keys of the camera setup. The test pattern shows its own cross, and trial shots would cover its dots
   Key                                     Test pattern    Target
   left click, V, L, 1 / 2, X              nothing         as listed
   C, T, Esc                               as listed       as listed */
function testKeys() {
  const target = !measureActive();
  return [
    target && ['Linksklick', 'Probetreffer'],
    ['C', 'Mitte setzen'],
    target && ['V', 'Fadenkreuz wechseln'],
    target && ['L', 'Beleuchtung'],
    target && ['1 / 2', 'Leuchtstärke − / +'],
    ['T', 'Messbild / Zielscheibe'],
    target && ['X', 'Treffer löschen'],
    ['Esc', 'Zurück'],
  ].filter(Boolean);
}
// page: 'mess' for the test pattern, 'scheibe' for the target
function showTestPage(page) {
  G.testPage = page;
  if (page !== 'mess') closeLens();
  if (HUD.testKeys) fillKeys(HUD.testKeys, testKeys());
}
function trialShot() {
  if (CAM.visible() && !measureActive()) G.testHits.push({ x: CAM.aim.sx, y: CAM.aim.sy });
}
function pressTestKey(code) {
  if (code === 'KeyC') centerCamera();
  else if (code === 'KeyT') showTestPage(measureActive() ? 'scheibe' : 'mess');
  else if (code === 'Escape') {
    if (CHECK.lens) closeLens();
    else showMenu();
  } else if (measureActive()) return;
  else if (code === 'KeyL') nextLight();
  else if (code === 'Digit1' || code === 'Digit2') changeLight(code === 'Digit2' ? 1 : -1);
  else if (code === 'KeyX') G.testHits = [];
  else if (code === 'KeyV') {
    const ids = Object.keys(SIGHTS);
    G.testSight = ids[(ids.indexOf(G.testSight) + 1) % ids.length];
  }
}
// Dark content leads to long exposures while the camera controls them. Then the library wants a gray one.
// Asked in every frame, the exposure can become fixed after the start
function testBackground() {
  return CAM.pointer.background ?? C.testBg;
}
function renderCamTest() {
  const measuring = measureActive(),
    cx = W / 2,
    cy = Hh / 2;
  CAM.pointer.check(measuring);
  ctx.fillStyle = testBackground();
  ctx.fillRect(0, 0, W, Hh);
  if (measuring) drawMeasureGrid();
  else faceRings(ctx, cx, cy, (Math.min(W, Hh) * CAM_TEST.cardFrac) / TARGETS.issf10.cardMm, []);
  brighten();
  if (measuring) drawErrors();
  else
    for (const h of G.testHits) {
      // The dark rim shows the hit on gray, the color shows it on black
      circle(ctx, cx + h.x, cy + h.y, CAM_TEST.hitR + CAM_TEST.hitRim, C.frameInk);
      circle(ctx, cx + h.x, cy + h.y, CAM_TEST.hitR, C.lastHole);
    }
  if (CAM.visible()) {
    if (measuring) drawAimCross();
    else drawSight(ctx, G.testSight, cx + CAM.aim.sx, cy + CAM.aim.sy, sightInfo(null));
  }
  drawMarks();
  if (measuring) drawMeasure();
  drawMessage();
}
function cameraRows(s) {
  hudRow(s, 'camState', 'Eckmarken');
  hudRow(s, 'camDist', 'Abstand zum Bildschirm');
  hudRow(s, 'camFps', 'Bilder je Sekunde');
  hudRow(s, 'camRoll', 'Verkantung');
  hudRow(s, 'camBend', 'Bildschirmform');
  hudRow(s, 'camMs', 'Auswertung je Bild');
  hudRow(s, 'viewFps', 'Darstellung');
  hudRow(s, 'camFit', 'Abweichung');
  hudRow(s, 'camField', 'Spielfeld');
  hudRow(s, 'camWay', 'Berechnung');
  hudRow(s, 'camLight', 'Belichtung');
}
// Camera image with the detected corner marks, only for viewing during the camera setup
function drawPreview() {
  const v = CAM.pointer && CAM.pointer.video,
    c = HUD.preview.getContext('2d'),
    w = HUD.preview.width,
    h = HUD.preview.height;
  if (!v || !v.videoWidth) return;
  c.fillStyle = C.frameInk;
  c.fillRect(0, 0, w, h);
  c.save();
  if (CAM.visible()) {
    c.translate(w / 2, h / 2);
    c.rotate((CAM.aim.cant * Math.PI) / 180);
    c.translate(-w / 2, -h / 2);
  } // Keeps the screen upright, the edge of the image tilts with the hand
  c.globalAlpha = CAM_TEST.previewDim;
  c.drawImage(v, 0, 0, w, h);
  c.globalAlpha = 1;
  // The camera image is dimmed, otherwise the marks in it would count as marks themselves
  const outlines = CAM.visible() ? CAM.pointer.outlines : null;
  c.lineWidth = 2 * panelRatio();
  // Where the marks are according to the calculated position, also when one of them is covered
  c.strokeStyle = THEME.measure.good;
  for (const [corner, across, down] of outlines || []) {
    c.beginPath();
    for (const p of [across, corner, down]) c.lineTo(p.x * w, p.y * h);
    c.stroke();
  }
  c.restore();
}
function updateCameraRows() {
  if (G.camTest) {
    updateMeasureRows();
    updateSetupRows();
  }
  const v = CAM.visible(),
    s = CAM.stats,
    found = v && s && s.error !== null;
  put('camFit', found ? fmt(s.error, 2) + ' px' : '-');
  put('camField', Math.round(W) + ' × ' + Math.round(Hh) + ' (' + fmt(W / Hh, 3) + ')');
  put('camWay', T(s && s.inWorker ? 'im Hintergrund' : 'in der Seite'));
  put('camLight', CAM.pointer ? T(CAM.pointer.exposure === 'fixed' ? 'fest eingestellt' : 'automatisch') : '-');
  put('camMs', s ? fmt(s.ms, 0) + ' ms' : '-');
  put('viewFps', PACE.fps ? fmt(PACE.fps, 0) + ' ' + T('Bilder/s') : '-');
  put('camState', v ? T('erkannt') : s && !s.fps ? T('kein Kamerabild') : T(MARK_STATES[CAM.state]));
  put('camBend', !found ? '-' : s.curve ? Math.round(s.curve / 50) * 50 + 'R' : T('gerade'));
  put('camDist', v ? fmt(CAM.dist / 1000, 2) + ' m' : '-');
  put('camFps', fmt(CAM.fps, 0));
  put('camRoll', v ? sgn(CAM.aim.cant, 1) + '°' : '-');
}

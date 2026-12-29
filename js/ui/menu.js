// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Menu: main menu, choice of games, settings, about
   ====================================================================== */
const M = {}; // Settings as building blocks
let discId = 'bude',
  menuPage = 'haupt';
const discCards = {};

function opt(value, label) {
  return { value, label };
}
// Tells whether a stored value is one of the choices. Object.hasOwn, because every object also knows words such as "constructor"
const known = map => v => typeof v === 'string' && Object.hasOwn(map, v);
function options(map) {
  return Object.entries(map).map(([k, v]) => opt(k, T(v.name || v)));
}
const percent = v => T('{0} %', Math.round(v * 100));

function buildMenu() {
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = T(e.dataset.t);
  UI.menuList(byId('mainButtons'), [
    { label: T('Spielen'), onClick: () => openPage('spiele') },
    { label: T('Mit der Maus ausprobieren'), onClick: () => chooseTrial() },
    { label: T('Einstellungen'), onClick: () => openPage('einstellungen') },
    { label: T('Kamera einrichten'), onClick: () => withCamera(() => startCamTest()) },
    { label: T('Über das Spiel'), onClick: () => openPage('ueber') },
  ]);
  for (const b of document.querySelectorAll('.page-back')) UI.button(b, { label: T('Zurück'), onClick: () => openPage('haupt') });
  byId('version').textContent = T('Version {0}, Zielerkennung mit camera-pointer {1}', GAME_VERSION, CameraPointer.VERSION);
  buildSettings();
  buildPlayPage();
  loadSettings();
  refreshMenu(true);
  M.sightView.redraw();
}
// Trial with the mouse: holds until the player is back in the main menu
function chooseTrial() {
  setTrial(true);
  openPage('spiele');
}
function openPage(name) {
  saveSettings();
  if (name === 'haupt') setTrial(false);
  // The message belongs to what was tried on the page before, and a camera plugged in no longer starts it
  if (name !== menuPage) {
    stopWaiting();
    clearCameraNote();
    clearFullscreenNote();
  }
  menuPage = byId('menu').dataset.page = name;
  for (const p of document.querySelectorAll('.page')) p.classList.toggle('hidden', p.dataset.page !== name);
  byId('menu').scrollTop = 0;
  if (name === 'einstellungen') M.sightView.redraw();
  // A game or the settings may have changed it meanwhile
  if (name === 'spiele') showBest();
  const first = document.querySelector(
    ['.menu-list button', '.ui-card.sel', '.page-back button'].map(s => '.page:not(.hidden) ' + s).join(),
  );
  if (first) first.focus({ preventScroll: true });
}

/* ---------- Choice of games: the games on the left, description and options of the chosen one on the right ---------- */
function buildPlayPage() {
  const ids = Object.keys(DISCIPLINES);
  UI.cards(
    byId('discCards'),
    ids.map(id => ({
      title: T(DISCIPLINES[id].name),
      desc: T(DISCIPLINES[id].short),
      draw: c => cardArt(c, id),
      onClick: () => {
        // A click on the chosen game keeps its length
        const changed = id !== discId;
        discId = id;
        refreshMenu(changed);
      },
      onOpen: startRun,
    })),
  ).forEach((card, i) => (discCards[ids[i]] = card));
  const g = byId('discOptions'),
    keep = () => {
      saveSettings();
      refreshMenu();
    };
  M.count = UI.choice(g, {
    label: T('Umfang'),
    options: [],
    value: 60,
    onChange: v => {
      store('count_' + discId, v);
      showBest();
    },
  });
  M.level = UI.choice(g, {
    label: T('Schwierigkeit'),
    options: options(LEVELS),
    value: 'mittel',
    onChange: v => {
      applyLevel(v);
      saveSettings();
      showBest();
    },
  });
  M.look = UI.choice(g, {
    label: T('Design'),
    options: [opt('auto', T('Passend zum Spiel')), ...options(LOOKS)],
    value: 'auto',
    onChange: keep,
  });
  M.target = UI.choice(g, { label: T('Ziel'), options: options(TARGETS), value: 'figure', onChange: keep });
  M.figure = UI.choice(g, {
    label: T('Figur'),
    options: [opt('mix', T('Gemischt')), ...FIGURE_IDS.map(k => opt(k, T(FIGURES[k].name)))],
    value: 'mix',
    onChange: keep,
  });
  UI.button(byId('discStart'), { label: T('Starten'), primary: true, onClick: startRun });
  UI.button(byId('discTry'), {
    label: T('Mit der Maus ausprobieren'),
    onClick: () => {
      clearCameraNote();
      setTrial(true);
      startRun();
    },
  });
}
// Results of the custom level can only be compared at the same values
function bestKey(disc, count, lvl, { tune, align } = readSettings()) {
  return ['best', disc, count, lvl, ...(lvl === 'eigene' ? [tune.size, tune.speed, align] : [])].join('_');
}
// Best result of each kind of game: time in games against the clock (less is better), otherwise points
const timedBest = d => d.mode === 'clear';
function bestText(d, v) {
  return timedBest(d) ? fmt(v, 2) + ' s' : fmt(v, d.mode === 'score' ? 0 : 1);
}
function showBest() {
  if (G.trial) {
    byId('discBest').textContent = T('Probemodus: Die Maus zielt, Bestwerte zählen nicht');
    return;
  }
  const v = Number(store(bestKey(discId, M.count.get(), M.level.get()))) || 0;
  byId('discBest').textContent = v ? T('Bestwert') + ': ' + bestText(DISCIPLINES[discId], v) : '';
}

/* ---------- Settings in tabs ---------- */
// All keys with their effect and, where needed, where they apply
const CONTROL_KEYS = [
  ['Linksklick', 'Auslösen'],
  ['C', 'Mitte setzen'],
  ['V', 'Fadenkreuz wechseln'],
  ['L', 'Beleuchtung'],
  ['1 / 2', 'Leuchtstärke − / +'],
  ['H', 'Seitenleiste ein / aus'],
  ['X', 'Neues Ziel', 'im Freien Training. Unter „Kamera einrichten“: Treffer löschen'],
  ['T', 'Messbild / Zielscheibe', 'nur unter „Kamera einrichten“'],
  ['Esc', 'Pause, im Menü zurück'],
];
function controlsList(parent) {
  const keys = el('div', 'keys controls');
  for (const [k, t, where] of CONTROL_KEYS) {
    const text = el('span', '', T(t));
    if (where) text.append(el('small', '', T(where)));
    keys.append(el('b', '', T(k)), text);
  }
  parent.append(keys);
}
const FULLSCREEN_REFUSED = 'Vollbild ist nicht verfügbar';
/* Note beside the button. It has a place of its own, the messages of the camera stay
   What happens                                            Note
   entering is refused, or the browser does not know it    says so
   entering works                                          none
   leaving, also when it is refused                        none, the page is still in fullscreen then
   another page of the menu, window changes its size       goes away */
async function toggleFullscreen() {
  clearFullscreenNote();
  const leaves = !!document.fullscreenElement;
  try {
    await (leaves ? document.exitFullscreen() : document.documentElement.requestFullscreen());
  } catch {
    if (!leaves) M.fullscreenNote.textContent = T(FULLSCREEN_REFUSED);
  }
}
function clearFullscreenNote() {
  if (M.fullscreenNote) M.fullscreenNote.textContent = '';
}
// Illumination in the open list. A sight without illumination would look the same in every color
function previewLed(canvas, id) {
  const kind = M.sight.get(),
    { lit, center } = SIGHTS[kind];
  previewSight(canvas, lit || center ? kind : FIRST_SIGHT, { id, power: M.ledPower.get() });
}
function buildSettings() {
  const tabs = UI.tabs(
    byId('settings'),
    [
      ['spiel', 'Spiel'],
      ['absehen', 'Fadenkreuz'],
      ['kamera', 'Kamera und Bildschirm'],
      ['ton', 'Ton'],
      ['steuerung', 'Steuerung'],
    ].map(([id, t]) => ({ id, title: T(t) })),
  );
  const note = (p, text) => p.append(el('p', 'note', T(text)));
  // Game
  const g = tabs.spiel;
  M.lang = UI.choice(g, {
    label: T('Sprache'),
    options: Object.entries(LANGS).map(([k, n]) => opt(k, n)),
    value: LANG,
    onChange: v => {
      saveSettings();
      store('lang', v);
      location.reload();
    },
  });
  M.panel = UI.choice(g, { label: T('Seitenleiste'), options: options(PANELS), value: 'voll', onChange: () => saveSettings() });
  M.words = UI.choice(g, {
    label: T('Comic-Wörter bei Treffern'),
    options: options(SWITCH),
    value: saved('comic_words', known(SWITCH), 'ein'),
    onChange: v => store('comic_words', v),
  });
  M.sharp = UI.choice(g, {
    label: T('Bildschärfe'),
    options: options(SHARPNESS),
    value: saved('setup_sharp', known(SHARPNESS), 'voll'),
    onChange: v => {
      store('setup_sharp', v);
      resize();
    },
  });
  if (document.fullscreenEnabled) {
    const row = el('div', 'btnrow');
    g.append(row);
    UI.button(row, { label: T('Vollbild ein / aus'), onClick: toggleFullscreen });
    M.fullscreenNote = el('p', 'note');
    M.fullscreenNote.setAttribute('role', 'alert');
    g.append(M.fullscreenNote);
  }
  g.append(el('h3', '', T('Feinjustierung')));
  M.tune = {};
  const ownLevel = () => {
    M.level.set('eigene');
    saveSettings();
  };
  for (const [k, K] of Object.entries(TUNING))
    M.tune[k] = UI.slider(g, {
      label: T(K.name),
      hint: T(K.hint),
      min: K.min,
      max: K.max,
      step: TUNING_STEP,
      value: LEVELS.mittel.values[k],
      format: percent,
      onChange: ownLevel,
    });
  M.align = UI.choice(g, {
    label: T('Visierung selbst ausrichten'),
    hint: T('Bei „Kimme und Korn“ und „Diopter“ bringst du beide Teile selbst in eine Linie. C richtet sie neu aus.'),
    options: options(SWITCH),
    value: LEVELS.mittel.align,
    onChange: ownLevel,
  });
  note(g, 'Eine Schwierigkeitsstufe setzt diese Werte auf ihre Vorgaben zurück.');
  // Sights
  const a = tabs.absehen,
    power = store('led_power'),
    relight = () => M.sightView.redraw();
  M.sight = UI.choice(a, {
    label: T('Fadenkreuz'),
    hint: T(
      '„Kimme und Korn“ und „Diopter“: Auf „Schwer“ oder mit „Visierung selbst ausrichten“ bringst du beide Teile selbst in eine Linie.',
    ),
    options: sightOptions(),
    preview: previewSight,
    value: saved('sight', known(SIGHTS), FIRST_SIGHT),
    onChange: v => {
      store('sight', v);
      relight();
    },
  });
  M.smoothing = smoothingSlider(a);
  M.led = UI.choice(a, {
    label: T('Beleuchtung'),
    options: options(LEDS),
    preview: previewLed,
    value: saved('led', known(LEDS), 'rot'),
    onChange: v => {
      store('led', v);
      M.ledPower.setDisabled(v === 'aus');
      relight();
    },
  });
  M.ledPower = UI.slider(a, {
    label: T('Leuchtstärke'),
    min: LED.min,
    max: 1,
    step: 0.05,
    value: power === null ? LED.power : Math.max(LED.min, Number(power)),
    format: percent,
    onChange: v => {
      store('led_power', v);
      relight();
    },
  });
  M.ledPower.setDisabled(M.led.get() === 'aus');
  M.sightView = UI.picture(a, { label: T('Vorschau des Fadenkreuzes'), draw: c => previewSight(c, M.sight.get()) });
  // Camera and screen
  const c = tabs.kamera;
  Object.assign(M, screenFields(c));
  M.hfov = setupSlider(c, 'hfov', {
    label: 'Bildwinkel der Kamera (waagerecht)',
    range: [36, 110, 0.1],
    value: SETUP.hfov,
    unit: '°',
    exact: CameraPointer.LENS.fov,
  });
  note(c, 'Der Bildwinkel lässt sich unter „Kamera einrichten“ mit „Linse einmessen“ messen.');
  M.exposure = UI.choice(c, {
    label: T('Belichtung der Kamera'),
    options: options(EXPOSURES),
    value: saved('setup_exposure', known(EXPOSURES), 'auto'),
    onChange: v => {
      store('setup_exposure', v);
      M.brighten.show(v === 'auto');
    },
  });
  note(c, 'Wähle „Fest eingestellt“, wenn du die Belichtungszeit der Kamera selbst eingestellt hast.');
  M.brighten = UI.choice(c, {
    label: T('Dunkle Szenen aufhellen'),
    hint: T('Hilft, wenn das Fadenkreuz bei schnellen Bewegungen verschwindet. Die Farben werden dabei blasser.'),
    options: options(SWITCH),
    value: saved('setup_brighten', known(SWITCH), 'aus'),
    onChange: v => store('setup_brighten', v),
  });
  M.brighten.show(M.exposure.get() === 'auto');
  const row = el('div', 'btnrow');
  c.append(row);
  UI.button(row, { label: T('Kamera einrichten'), onClick: () => withCamera(() => startCamTest()) });
  // Sound
  for (const [key, label] of [
    ['fx', 'Effekte'],
    ['music', 'Musik und Umgebung'],
  ]) {
    const s = store('ton_' + key),
      v = Number(s);
    if (s !== null && v >= 0 && v <= 1) AUDIO.setLevel({ [key]: v });
    UI.slider(tabs.ton, {
      label: T(label),
      min: 0,
      max: 1,
      step: 0.05,
      value: AUDIO.level[key],
      format: percent,
      onChange: v => {
        AUDIO.setLevel({ [key]: v });
        store('ton_' + key, v);
      },
    });
  }
  // Controls
  controlsList(tabs.steuerung);
}
// Remembered value, the fallback when there is none that fits
function saved(key, ok, fallback, memory = store) {
  const v = memory(key);
  return ok(v) ? v : fallback;
}
// Slider for a value of camera or screen, remembered under its key. after: what follows a change, memory: where it is kept, like store()
function setupSlider(parent, key, { label, hint, range, value, unit, exact, after = () => {}, memory = store }) {
  const [min, max, step] = range,
    s = memory('setup_' + key);
  return UI.slider(parent, {
    label: T(label),
    hint: hint && T(hint),
    min,
    max,
    step,
    exact,
    value: s === null ? value : Number(s),
    format: v => fmt(v, step < 1 ? 1 : 0) + (unit === '°' ? '' : ' ') + unit,
    onChange: v => {
      memory('setup_' + key, v);
      // The measured distortion fits only the values it was measured with
      memory('setup_k1', 0);
      after();
    },
  });
}
// Size and shape of the screen, in the settings and before the lens calibration
function screenFields(parent, memory = store) {
  const fields = {};
  fields.screen = setupSlider(parent, 'screen', {
    label: 'Bildschirmdiagonale',
    range: [10, 100, 0.5],
    value: SETUP.screenInch,
    unit: T('Zoll'),
    after: () => fitRadius(fields, memory),
    memory,
  });
  fields.form = UI.choice(parent, {
    label: T('Bildschirmform'),
    options: options(SCREEN_FORMS),
    value: saved('setup_form', known(SCREEN_FORMS), 'auto', memory),
    onChange: v => {
      memory('setup_form', v);
      memory('setup_k1', 0); // as for the other values
      fields.radius.show(v === 'gebogen');
    },
  });
  fields.radius = setupSlider(parent, 'radius', {
    label: 'Biegeradius (z. B. 1500R)',
    hint: 'Steht im Datenblatt des Bildschirms. Je kleiner die Zahl, desto stärker ist er gebogen.',
    range: SETUP.radiusSlider,
    value: SETUP.radius,
    unit: 'mm',
    exact: SETUP.radiusRange,
    memory,
  });
  fitRadius(fields, memory);
  fields.radius.show(fields.form.get() === 'gebogen');
  return fields;
}
// Show in one set of these controls what the other one holds
function copyScreen(from, to, memory = store) {
  to.screen.set(from.screen.get());
  to.form.set(from.form.get());
  fitRadius(to, memory);
  to.radius.set(from.radius.get());
  to.radius.show(from.form.get() === 'gebogen');
}
/* The same controls as a draft: nothing is stored until take()
   Values when take() is called        What follows
   as in the settings                  nothing, the measured distortion stays as well
   changed                             stored and shown in the settings */
function screenDraft(parent) {
  const edits = new Map(),
    memory = (key, value) => (value === undefined ? (edits.get(key) ?? store(key)) : edits.set(key, value)),
    fields = screenFields(parent, memory),
    values = f => [f.screen.get(), f.form.get(), f.form.get() === 'gebogen' && f.radius.get()].join();
  copyScreen(M, fields, memory);
  return {
    take() {
      if (values(fields) === values(M)) return;
      for (const [key, value] of edits) store(key, value);
      copyScreen(fields, M);
    },
  };
}
/* The slider of the radius offers only what the screen can have. The radius that was entered stays stored,
   so it comes back when the diagonal is only moved past a large value
   Radius entered                     Shown and used
   possible for the diagonal          as entered, also a measured one beyond the slider
   too small for the diagonal         the smallest one the slider offers */
function fitRadius(fields = M, memory = store) {
  const [min, , step] = SETUP.radiusSlider,
    least = smallestRadius(fields.screen.get()),
    from = Math.max(min, Math.ceil(least / step) * step),
    entered = Number(memory('setup_radius')) || SETUP.radius;
  fields.radius.setMin(from);
  fields.radius.set(entered < least ? from : entered);
}
// Take over the measured curve of the screen: radius in mm, 0 for flat
function setScreenCurve(curve) {
  const form = curve ? 'gebogen' : 'flach';
  M.form.set(form);
  store('setup_form', form);
  M.radius.show(!!curve);
  if (!curve) return;
  M.radius.set(curve);
  store('setup_radius', curve);
}
// Set the sliders to the presets of the level, the custom level leaves them as they are
function applyLevel(id) {
  const { values, align } = LEVELS[id];
  if (!values) return;
  for (const [k, s] of Object.entries(M.tune)) s.set(values[k]);
  M.align.set(align);
}

/* ---------- Values: offer what fits the game, read, remember ---------- */
// Length chosen last for this game, otherwise the usual one
function storedCount({ counts }) {
  const n = Number(store('count_' + discId));
  return n && counts.includes(n) ? n : counts[Math.min(1, counts.length - 1)];
}
function refreshMenu(discChanged = false) {
  const d = DISCIPLINES[discId];
  for (const [id, c] of Object.entries(discCards)) c.select(id === discId);
  byId('discTitle').textContent = T(d.name);
  byId('discDesc').textContent = T(d.desc);
  M.count.setOptions(
    d.counts.map(n => opt(n, n === 0 ? T('unbegrenzt') : countText(n, d.countLabel))),
    discChanged ? storedCount(d) : undefined,
  );
  M.count.setDisabled(d.counts.length < 2);
  M.target.show(d.mode === 'free');
  M.figure.show(d.figures || (d.mode === 'free' && M.target.get() === 'figure'));
  showBest();
}
const SETTING_KEYS = ['count', 'target', 'figure', 'sight', 'look', 'level', 'panel', 'align'];
function readSettings() {
  const s = { disc: discId, tune: {} };
  for (const [k, t] of Object.entries(M.tune)) s.tune[k] = t.get();
  for (const k of SETTING_KEYS) s[k] = M[k].get();
  return s;
}
// The length applies to each game, the sight is remembered on its own
function saveSettings() {
  const s = readSettings();
  delete s.count;
  delete s.sight;
  store('settings', JSON.stringify(s));
}
function readStored() {
  try {
    const s = JSON.parse(store('settings'));
    return s && typeof s === 'object' ? s : null;
  } catch {
    return null;
  }
}
function loadSettings() {
  const s = readStored();
  if (!s) return;
  if (known(DISCIPLINES)(s.disc)) discId = s.disc;
  for (const k of SETTING_KEYS)
    if (k !== 'sight' && k !== 'count' && s[k] !== undefined && s[k] !== null && (k !== 'level' || known(LEVELS)(s[k]))) M[k].set(s[k]);
  for (const [k, t] of Object.entries(M.tune)) if (s.tune && Number.isFinite(s.tune[k])) t.set(s.tune[k]);
  if (!known(SWITCH)(s.align)) M.align.set(LEVELS[M.level.get()].align || LEVELS.mittel.align); // settings saved before there was this one
  if (s.level !== M.level.get()) applyLevel(M.level.get()); // the remembered level no longer exists
}

// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Sidebar (readouts)
   ====================================================================== */
const HUD = {};
const panel = byId('panel');
function hudRow(parent, key, label) {
  const r = el('div', 'p-row'),
    v = el('span', 'v', '-');
  r.append(el('span', 'k', T(label)), v);
  parent.append(r);
  HUD[key] = v;
}
function hudSection(title) {
  const s = el('div', 'p-sec');
  if (title) s.append(el('div', 'p-head', T(title)));
  panel.append(s);
  return s;
}
// Returns the element, fillKeys changes what it lists
function keyList(list) {
  const keys = el('div', 'keys');
  fillKeys(keys, list);
  hudSection('Steuerung').append(keys);
  return keys;
}
function fillKeys(keys, list) {
  keys.replaceChildren(...list.flatMap(([k, t]) => [el('b', '', T(k)), el('span', '', T(t))]));
}
// Score row with the picture of the figure
function pointRow(parent, id, K) {
  const key = 'pts_' + id;
  hudRow(parent, key, K.name);
  put(key, (K.pts > 0 ? '+' : '') + K.pts);
  const row = HUD[key].parentElement,
    b = FIGURES[id].box,
    [w, h] = POINT_ICON,
    c = layer(w, h),
    u = Math.min(w / (b.x1 - b.x0 + 12), h / (b.y1 - b.y0 + 12));
  row.classList.add('p-pts');
  c.canvas.style.width = w + 'px';
  c.canvas.style.height = h + 'px';
  drawFigure(c, id, w / 2 - ((b.x0 + b.x1) / 2) * u, h / 2 - ((b.y0 + b.y1) / 2) * u, u);
  row.firstChild.prepend(c.canvas);
}
function put(key, text) {
  if (HUD[key]) HUD[key].textContent = text;
}
function setPanel(mode) {
  G.panel = mode;
  document.body.dataset.panel = mode;
  resize();
}
// Show and hide during the game, the booth adapts to the width
function togglePanel() {
  const from = G.s.panel === 'aus' ? 'voll' : G.s.panel;
  setPanel(G.panel === 'aus' ? from : 'aus');
  refitLane();
  if (G.panel !== 'aus') {
    buildPanel();
    hudPhaseInfo();
  }
}
// Playing field and sidebar take part only while they are in front, otherwise Tab would reach them behind a menu
function setInFront(on) {
  byId('stage').inert = panel.inert = !on;
}
function clearPanel() {
  panel.innerHTML = '';
  for (const k of Object.keys(HUD)) delete HUD[k];
}
function buildPanel() {
  clearPanel();
  const { mode, disc } = G.run,
    s0 = hudSection();
  s0.classList.add('core');
  HUD.title = el('div', 'p-title');
  HUD.sub = el('div', 'p-note');
  HUD.score = el('div', 'p-big');
  s0.append(HUD.title, HUD.sub, HUD.score);
  pauseButton(s0).classList.add('p-pause');
  if (!currentLane().targets) {
    const s = hudSection('Trefferbild');
    HUD.card = el('canvas', 'p-canvas');
    HUD.shot = el('div', 'p-note');
    s.append(HUD.card, HUD.shot);
  }
  if (mode === 'score') {
    const s = hudSection('Punkte je Ziel');
    for (const [k, K] of Object.entries(KINDS)) if (K.lane === disc.lane) pointRow(s, k, K);
  }
  if (!G.trial) {
    const cs = hudSection('Kamera');
    cs.classList.add('core');
    hudRow(cs, 'camState', 'Eckmarken');
  }
  keyList([
    [G.trial ? 'Maus' : 'Kamera', 'Zielen'],
    ['Linksklick', 'Auslösen'],
    ...(G.trial ? [] : [['C', 'Mitte setzen']]),
    ...(mode === 'free' ? [['X', 'Neues Ziel']] : []),
    ['V', 'Fadenkreuz wechseln'],
    ['L', 'Beleuchtung'],
    ['1 / 2', 'Leuchtstärke − / +'],
    ['H', 'Seitenleiste ein / aus'],
    ['Esc', 'Pause'],
  ]);
  if (HUD.card) sizePanelCanvas(HUD.card, 0.8);
}
// Pixels per page unit in the magnified sidebar
function panelRatio() {
  return (window.devicePixelRatio || 1) * UI_SCALE;
}
function sizePanelCanvas(c, aspect) {
  const w = c.clientWidth || 300,
    k = panelRatio();
  c.width = w * k;
  c.height = w * aspect * k;
  c.style.height = w * aspect + 'px';
}
function hudPhaseInfo() {
  HUD.title.textContent = T(G.run.disc.name);
  HUD.sub.textContent = '';
}
// Section in games with lives, such as "Wave 3"
function stageText() {
  return T(G.run.disc.stage) + ' ' + G.run.wave;
}
function livesText() {
  return stageText() + ', ' + T('Leben: {0}', G.run.lives);
}

// Seconds between two updates of the readouts
const HUD_EVERY = 0.1;
let hudAcc = 0;
function updateHud(dt) {
  hudAcc += dt;
  if (hudAcc < HUD_EVERY) return;
  hudAcc = 0;
  const s = G.s,
    r = G.run;
  if (r.mode === 'runner') put('sub', T('Lauf {0} von {1}', Math.min(currentLane().run + 1, s.count), s.count));
  if (r.mode === 'series' || r.mode === 'runner') put('score', fmt(r.scoreDec, 1));
  else if (r.mode === 'score') {
    put('score', r.score + (r.disc.lives ? '' : '  ·  ' + Math.ceil(r.timeLeft) + ' s'));
    if (r.disc.lives) put('sub', livesText());
  } else if (r.mode === 'clear') {
    const ts = currentLane().targets,
      open = ts.some(standing);
    put(
      'score',
      ts.filter(t => !standing(t)).length +
        ' / ' +
        ts.length +
        '  ·  ' +
        fmt(r.startT === null ? 0 : open ? G.time - r.startT : r.times[r.times.length - 1], 1) +
        ' s',
    );
    put('sub', T('Runde {0} von {1}', Math.min(s.count, r.times.length + (open ? 1 : 0)), s.count));
  } else put('score', countText(r.shots.length, 'Schuss'));
  updateCameraRows();
  if (HUD.card) drawHitCard();
}
function drawHitCard() {
  const c = HUD.card.getContext('2d'),
    R = panelRatio(),
    w = HUD.card.width / R,
    h = HUD.card.height / R;
  c.setTransform(R, 0, 0, R, 0, 0);
  c.fillStyle = getComputedStyle(panel).getPropertyValue('--panel2').trim();
  c.fillRect(0, 0, w, h); // each look has its own color of the sidebar
  faceRings(c, w / 2, h / 2, h / (TARGETS.issf10.cardMm * 1.02), currentLane().hits, true);
  if (G.lastShot) put('shot', T('Letzter Schuss: {0}', G.lastShot.label));
}

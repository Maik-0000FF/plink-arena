// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Moving background picture of the menus

   The picture comes in layers. The position of each layer is given in percent of the whole picture: left, top, width, height.
   The movement is in css/backdrop.css.
   ====================================================================== */
const BACKDROP = {
  cloud1: [6.875, 7.407, 22.465, 19.691],
  cloud2: [39.201, 0.123, 22.847, 20.123],
  cloud3: [79.41, 12.099, 20.486, 17.963],
  arms: [62.361, 21.481, 27.431, 44.753],
  plate1: [72.118, 16.235, 8.229, 12.716],
  plate2: [72.118, 16.235, 8.229, 12.716],
  plate3: [72.118, 16.235, 8.229, 12.716],
  plate4: [72.118, 16.235, 8.229, 12.716],
  plate5: [72.118, 16.235, 8.229, 12.716],
  hub: [72.917, 41.111, 6.667, 9.63],
  duck1: [45.347, 68.086, 19.549, 19.198],
  duck2: [57.049, 71.111, 17.222, 16.235],
  balloon1: [51.146, 20.309, 8.715, 39.321],
  balloon2: [57.951, 10.926, 7.986, 34.815],
  balloon3: [88.125, 13.457, 8.889, 39.012],
  balloon4: [45.729, 9.753, 7.292, 30.988],
};
const BACKDROP_HUB = [76.165, 45.886],
  BACKDROP_PLATE = [76.2, 22.595],
  BACKDROP_PLATES = 5;
function backdropImage(parent, name) {
  const [x, y, w, h] = BACKDROP[name] || [0, 0, 100, 100],
    e = el('img', name.replace(/\d+$/, ''));
  e.src = 'assets/menu/' + name + '.webp';
  e.alt = '';
  e.draggable = false;
  e.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
  parent.append(e);
  return e;
}
function buildBackdrop() {
  const stage = el('div', 'backdrop-stage'),
    origin = ([x, y]) => x + '% ' + y + '%',
    full = cls => {
      const d = el('div', cls);
      d.style.transformOrigin = origin(BACKDROP_HUB);
      return d;
    };
  for (const n of ['background', 'cloud1', 'cloud2', 'cloud3', 'balloon4', 'balloon2', 'balloon1', 'balloon3']) backdropImage(stage, n);
  // The wheel turns, the plates turn against it, so that their shine stays at the top
  const wheel = full('wheel');
  backdropImage(wheel, 'arms');
  for (let i = 0; i < BACKDROP_PLATES; i++) {
    const turn = (i * 360) / BACKDROP_PLATES,
      arm = full('arm'),
      name = 'plate' + (i + 1),
      [x, y, w, h] = BACKDROP[name];
    arm.style.transform = `rotate(${turn}deg)`;
    const e = backdropImage(arm, name);
    e.style.transformOrigin = origin([((BACKDROP_PLATE[0] - x) / w) * 100, ((BACKDROP_PLATE[1] - y) / h) * 100]);
    e.style.transform = `rotate(${-turn}deg)`;
    wheel.append(arm);
  }
  stage.append(wheel);
  for (const n of ['hub', 'duck1', 'duck2']) backdropImage(stage, n);
  byId('backdrop').append(stage);
  // Visible while the menu or the result is open
  const scenic = [...document.querySelectorAll('.scenic')],
    sync = () =>
      document.body.classList.toggle(
        'backdrop-on',
        scenic.some(e => !e.classList.contains('hidden')),
      );
  const watch = new MutationObserver(sync);
  for (const e of scenic) watch.observe(e, { attributes: true, attributeFilter: ['class'] });
  sync();
}

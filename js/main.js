// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Start
   ====================================================================== */
for (const [k, v] of Object.entries({ ...THEME.css, ...CSS_SHARED })) document.documentElement.style.setProperty('--' + k, v);
document.documentElement.lang = LANG;
document.querySelector('meta[name="description"]').content = T(
  'Geschicklichkeitsspiel im Browser: Die Webcam zielt, die Maustaste löst aus. Ohne Installation, das Kamerabild bleibt auf dem Gerät.',
);
document.title = GAME_NAME + ': ' + T('Webcam-Schießbude im Browser');
document.getElementById('gameName').textContent = GAME_NAME;
resize();
buildBackdrop();
buildMenu();
buildOverlays();
showSupportNotice();
let last = performance.now(),
  previewT = 0;
// Slow computers draw seldom. The game still keeps the time, in steps small enough for its movements
function advance(seconds) {
  for (let rest = Math.min(seconds, PACE_LIMIT.lag); rest > 0 && G.running && !G.finale && G.countdown === null; rest -= PACE_LIMIT.step)
    update(Math.min(rest, PACE_LIMIT.step));
}
function frame(ts) {
  const real = (ts - last) / 1000,
    dt = Math.min(PACE_LIMIT.step, real);
  last = ts;
  // First of all, so that an error in one frame does not stop the game
  requestAnimationFrame(frame);
  if (G.camTest || (G.running && !G.paused)) watchPace(real);
  if (cameraActive()) CAM.update();
  if (G.camTest) {
    G.time += dt;
    if (G.msg && G.time > G.msg.until) G.msg = null;
    updateCameraRows();
    if (G.time - previewT > CAM_TEST.previewEvery || G.time < previewT) {
      previewT = G.time;
      drawPreview();
    }
  }
  if (G.running && !G.paused) {
    if (G.finale) tickFinale();
    else if (G.countdown === null) advance(real);
    else tickCountdown();
  }
  if (G.running && !G.paused) updateHud(dt);
  render();
}
requestAnimationFrame(frame);

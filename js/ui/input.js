// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Input
   ====================================================================== */
// Trial: the crosshair follows the mouse pointer. null: the mouse was not moved yet, for example after a start with the keyboard
const MOUSE = { at: null };
const noteMouse = e => (MOUSE.at = { x: e.clientX, y: e.clientY });
for (const kind of ['mousemove', 'mousedown']) window.addEventListener(kind, noteMouse);
/* Aim in pixels from the center of the playing field
   Mouse pointer                          Aim
   not known yet                          center
   on the playing field                   its place
   beside it, over the sidebar            nearest edge of the playing field */
function mouseAim() {
  if (!MOUSE.at) return { sx: 0, sy: 0 };
  const { left, top } = cv.getBoundingClientRect();
  return { sx: clamp(MOUSE.at.x - left, 0, W) - W / 2, sy: clamp(MOUSE.at.y - top, 0, Hh) - Hh / 2 };
}
// With the camera the mouse pointer stays free: a click anywhere in the game fires, only buttons and the sidebar keep their own effect
window.addEventListener('mousedown', e => {
  if (e.button !== 0 || e.target.closest?.('button, input, #panel')) return;
  if (G.camTest) {
    if (CAM.visible()) G.testHits.push({ x: CAM.aim.sx, y: CAM.aim.sy });
    return;
  }
  if (!G.running || G.paused) return;
  triggerShot();
});
window.addEventListener('keydown', e => {
  // Shortcuts of the browser such as Ctrl+C
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (G.camTest) {
    if (e.code === 'KeyC') centerCamera();
    else if (e.code === 'KeyL') nextLight();
    else if (e.code === 'Digit1' || e.code === 'Digit2') changeLight(e.code === 'Digit2' ? 1 : -1);
    else if (e.code === 'KeyT') G.testPage = G.testPage === 'mess' ? 'scheibe' : 'mess';
    else if (e.code === 'KeyX') G.testHits = [];
    else if (e.code === 'KeyV') {
      const ids = Object.keys(SIGHTS);
      G.testSight = ids[(ids.indexOf(G.testSight) + 1) % ids.length];
    } else if (e.code === 'Escape') showMenu();
    return;
  }
  // In the menu Esc leads back one level, open select lists handle it themselves
  if (!G.running) {
    if (e.code === 'Escape' && !UI.closeOpen && !e.defaultPrevented) {
      if (!byId('result').classList.contains('hidden')) showMenu('spiele');
      else if (menuPage !== 'haupt') openPage('haupt');
    }
    return;
  }
  if (e.code === 'Escape') {
    if (e.repeat) return;
    if (G.paused && !byId('pauseKeys').classList.contains('hidden')) showPauseKeys(false);
    else setPaused(!G.paused);
    return;
  }
  if (G.paused) return;
  if (['Space', 'Tab'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyC') centerCamera();
  else if (e.code === 'KeyV') nextSight();
  else if (e.code === 'KeyL') nextLight();
  else if (e.code === 'Digit1' || e.code === 'Digit2') changeLight(e.code === 'Digit2' ? 1 : -1);
  else if (e.code === 'KeyH') togglePanel();
  else if (e.code === 'KeyX' && G.run.mode === 'free' && G.readyAt !== Infinity) newCard();
});
window.addEventListener('resize', () => {
  refitLane();
  if (menuPage === 'einstellungen') M.sightView.redraw();
});
// The context menu of the browser stays closed: a right click in the heat of the game should not open anything
window.addEventListener('contextmenu', e => e.preventDefault());
function setPaused(on) {
  if (!G.running || G.paused === on || G.finale) return;
  // The countdown runs by the clock, so it waits until the player is back
  if (!on && document.hidden) return;
  // The camera was lost: only with a new one the game goes on, until then it stays paused
  if (!on && !G.trial && !CAM.pointer) {
    withCamera(
      () => setPaused(false),
      byId('pauseNote'),
      () => {},
    );
    return;
  }
  byId('pauseNote').textContent = '';
  G.paused = on;
  setInFront(!on);
  document.getElementById('pause').classList.toggle('hidden', !on);
  if (on) {
    AUDIO.stopLoop();
    showPauseKeys(false);
  } else startCountdown();
}
// Esc leaves a fullscreen that the button has started, and browsers do not tell the page about the key
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement) setPaused(true);
});
// Only a hidden tab pauses the game. Lost focus does not: the camera prompt of the browser already takes it
document.addEventListener('visibilitychange', () => {
  if (document.hidden) setPaused(true);
});
function pauseButton(parent) {
  const b = UI.button(parent, {
    label: T('Pause'),
    onClick: () => {
      b.blur();
      setPaused(true);
    },
  });
  return b;
}
// List of keys in place of the pause menu
function showPauseKeys(on) {
  byId('pause').scrollTop = 0;
  byId('pauseButtons').classList.toggle('hidden', on);
  byId('pauseKeys').classList.toggle('hidden', !on);
  if (on) byId('pauseKeys').querySelector('button').focus();
  else M.pauseList.focus();
}
function buildOverlays() {
  const rb = byId('resButtons');
  M.pauseList = UI.menuList(byId('pauseButtons'), [
    { label: T('Fortsetzen'), onClick: () => setPaused(false) },
    { label: T('Neu starten'), onClick: startRun },
    { label: T('Steuerung'), onClick: () => showPauseKeys(true) },
    {
      label: T('Spiel beenden'),
      onClick: () => {
        byId('pause').classList.add('hidden');
        G.paused = false;
        finishRun();
      },
    },
    { label: T('Hauptmenü'), onClick: () => showMenu('haupt') },
  ]);
  controlsList(byId('pauseKeys'));
  const row = el('div', 'btnrow');
  byId('pauseKeys').append(row);
  UI.button(row, { label: T('Zurück'), onClick: () => showPauseKeys(false) });
  pauseButton(document.getElementById('stage')).id = 'pauseBtn';
  UI.button(rb, { label: T('Noch einmal spielen'), primary: true, onClick: startRun });
  UI.button(rb, { label: T('Spiel wählen'), onClick: () => showMenu('spiele') });
  UI.button(rb, { label: T('Hauptmenü'), onClick: () => showMenu('haupt') });
}

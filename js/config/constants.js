// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Central constants: flow, screen, camera
   ====================================================================== */
const GAME_VERSION = '0.3.0'; // the newest entry in CHANGELOG.md has the same
const SETUP_DONE = 'setup_done'; // key in the browser storage: camera setup passed once
const START = { from: 3, step: 0.8, size: 0.26, goTime: 0.7 };
// Final screen: duration in s, font size and position as shares of the height, time of growing in s, size at the beginning as a share
const END = { time: 1.8, size: 0.13, at: 0.46, grow: 0.25, from: 0.6 };
// frames: frames per measurement of the frame rate, ignore: dropouts in s. From a window height of uiHeight pixels on the interface grows with it, at most to uiMax
// Time of the game per drawn frame in s: longest single step, and the most a slow frame can catch up
const PACE_LIMIT = { step: 0.05, lag: 0.5 };
const QUALITY = { frames: 60, ignore: 0.25, uiHeight: 1100, uiMax: 2.2 };
// Screen and camera: defaults. radiusSlider: least, most and step of the slider in mm. radiusRange: measured radii in mm that are possible, more than the slider offers. hfov: horizontal field of view of a common wide-angle webcam in degrees
// bend: half the diagonal as a share of the smallest radius that camera-pointer accepts
const SETUP = {
  radius: 1500,
  radiusSlider: [800, 4000, 10],
  radiusRange: [300, 100000],
  screenInch: 27,
  hfov: 70,
  inch: 25.4,
  smoothing: 0.6,
  bend: 0.9,
};
// Two-part sights that the player lines up, distances along the barrel in mm: eye and rear part behind the lens, front part in front of it
const SIGHT_LINE = { eye: 600, rear: 150, front: 50 };
// Unrest shown in some sights: measured every `every` s, not across a gap longer than `gap` s, follow: share by which the reading follows
const UNREST = { every: 0.02, gap: 0.5, follow: 0.15 };
// Seconds between two updates of the readouts in the sidebar
const HUD_EVERY = 0.1;
const TIMING = { msgShort: 1.4, msgLong: 4, nextLane: 1.8, nextRound: 2.7 };
const CAMERA = {
  aspect: 9 / 16, // height per width of the preview
  slowFps: 20,
  slowAfter: 3, // below slowFps the camera counts as slow, the notice comes after this many checks in a row, see checkEvery
  checkEvery: 1000, // ms between two checks of the speed
  lookEvery: 500, // ms between two looks for a camera that is plugged in
  seenFor: 2, // looks in a row that must find it, a new camera needs a moment
};
// Brightens dark scenes while the camera controls the exposure. Measured every `every` s on a copy of the given size, rate: share per frame by which the brightening follows
const LIFT = { every: 0.5, size: [32, 18], rate: 0.1 };
// Trial with the mouse instead of the camera. dist: usual distance to the screen in mm, for the readings in the sights
const TRIAL = { dist: 600 };
const CAM_TEST = { cardFrac: 0.5, hitR: 6, hitRim: 2, previewEvery: 0.1, previewDim: 0.45 };

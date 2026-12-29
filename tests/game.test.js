// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Test of the game logic without a browser

   Loads the scripts in the order of index.html into a stand-in for the page.
   Nothing is drawn, but hit areas, structure of the lanes and scoring are calculated for real.
   Usage: node tests/game.test.js
   ====================================================================== */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const ROOT = path.join(__dirname, '..');

// Hit area of a figure: polygon (smoothed ones by their control points) or ellipse
class Path {
  constructor() {
    this.points = [];
    this.oval = null;
  }
  moveTo(x, y) {
    this.points.push([x, y]);
  }
  lineTo(x, y) {
    this.points.push([x, y]);
  }
  quadraticCurveTo(cx, cy) {
    this.points.push([cx, cy]);
  }
  closePath() {}
  ellipse(x, y, rx, ry, turn) {
    this.oval = [x, y, rx, ry, turn];
  }
  contains(x, y) {
    if (this.oval) {
      const [cx, cy, rx, ry, a] = this.oval,
        dx = x - cx,
        dy = y - cy;
      const u = dx * Math.cos(a) + dy * Math.sin(a),
        v = -dx * Math.sin(a) + dy * Math.cos(a);
      return (u / rx) ** 2 + (v / ry) ** 2 <= 1;
    }
    let inside = false;
    const p = this.points;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const crosses = p[i][1] > y !== p[j][1] > y;
      if (crosses && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
    }
    return inside;
  }
  arc() {}
}

// Everything else of the page: accepts every access and every call
function dummy() {
  return new Proxy(function () {}, {
    get(_, key) {
      if (key === 'isPointInPath') return (shape, x, y) => shape.contains(x, y);
      if (key === Symbol.toPrimitive) return () => 0;
      if (key === Symbol.iterator) return function* () {};
      if (key === 'length') return 0;
      return dummy();
    },
    apply: () => dummy(),
    construct: () => dummy(),
    set: () => true,
  });
}

// The canvas of the game: keeps what is set, such as fillStyle, and notes each call together with it while DRAWN.on is set
const DRAWN = Object.assign([], { on: false });
const picture = new Proxy(
  {},
  {
    get(set, key) {
      if (key === 'isPointInPath') return (shape, x, y) => shape.contains(x, y);
      if (key in set) return set[key];
      return (...args) => {
        if (DRAWN.on) DRAWN.push({ call: key, args, ...set });
        return dummy();
      };
    },
  },
);
const others = dummy(),
  view = new Proxy(others, { get: (_, key) => (key === 'getContext' ? () => picture : others[key]) });

const stored = {};
const page = vm.createContext({
  console,
  DRAWN,
  document: new Proxy(others, {
    get: (_, key) => (key === 'getElementById' ? id => (id === 'view' ? view : dummy()) : others[key]),
  }),
  window: dummy(),
  getComputedStyle: dummy(),
  URL: dummy(),
  Blob: dummy(),
  Worker: dummy(),
  Path2D: Path,
  navigator: { language: 'de' },
  screen: { width: 1920, height: 1080 },
  innerWidth: 1920,
  innerHeight: 1080,
  matchMedia: () => ({ matches: false }),
  performance: { now: () => 0 },
  requestAnimationFrame: () => 0,
  setInterval: () => 0,
  clearInterval: () => 0,
  setTimeout: () => 0,
  localStorage: {
    getItem: key => (key in stored ? stored[key] : null),
    setItem: (key, value) => {
      stored[key] = String(value);
    },
  },
});
// Scripts in a comment are not loaded
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
// main.js starts the frame loop and builds the menus, the test needs neither
const scripts = [...html.matchAll(/src="(js\/[^"]+)"/g)].map(m => m[1]).filter(file => file !== 'js/main.js');
for (const file of scripts) vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), page, { filename: file });

// Runs a function in the game: its source is evaluated where the names of the game are known
const inGame = fn => vm.runInContext('(' + fn + ')()', page);

let failed = 0;
function check(name, result) {
  console.log((result ? 'ok   ' : 'FAIL ') + name);
  if (!result) failed++;
}

/* global MOUSE, SIGHTS, setTrial, finishRun, GAME_VERSION, STORE_PREFIX, adoptOldKeys, RUNNER, runnerTime, runnerSpan, currentLane, bestKey, storedDistortion, known, UI, INVASION, CHECK, takeLens, tickFinale, AUDIO, paintFence, FENCE, FIELD, comicBurst, M, CameraPointer:writable, applyLevel, liftFor, liftTarget, alignedEye, sightPlanes, barrelPoint, movingParts, EYE, CAMERA, MEASURE, MARK_STATES, setupChecks, startRun, finishSetup, store, SETUP_DONE, beginRun:writable, startCamTest:writable, withCamera:writable, measureSummary:writable, byId, document:writable, showMenu:writable, startCountdown:writable, setPaused, stopWaiting, openPage, saveSettings:writable, GRADE_SIGN, SETUP_HELP, openLens, showTestPage, startDelay, setScreenCurve:writable, screenDraft:writable, screenFields:writable, SETUP, showLens:writable, offerTrial:writable, runLens, waitForCamera:writable, screenValues, closeLens, withScreen:writable, DPR:writable, layer:writable, CACHE, SCENES, SOFT, paintCloseup, drawStand, boothFront, ctx, drawSight, isShip, formation, pixelTarget, standing, grassTop, updateInvasion, updateFlight, flock, FLIGHT, targetHit, targetMissed, newTarget, shuffled, fieldLane, toggleFullscreen, clearFullscreenNote, FULLSCREEN_REFUSED, circle:writable, renderCamTest, resetMeasure, testBackground, measureColors, C, CAM_TEST, buildSettings, cv, trialShot, pressTestKey, testKeys, FIRST_SIGHT, amountY, fitRadius, smallestRadius, mmPerPixel, render, matchMedia:writable, innerWidth:writable, innerHeight:writable, drawMarks:writable, drawErrors:writable, drawAimCross:writable, drawMeasure:writable, window:writable, drawSight:writable, previewLed,
   W:writable, Hh:writable, G, CAM, LEVELS, DISCIPLINES, KINDS, FIGURES, BOOTH, MAZE, FX, SUPPORT, CAM_ERRORS, T,
   makeLane, refitLane, targetPos, hitTarget, triggerShot, viewParams, boothHalf, stageHalf, boothCovers, boothPos, flipY, updateBooth,
   updateMaze, update, loseLife, bestText, supportProblem, startGame:writable */
inGame(() => {
  W = 1600;
  Hh = 900;
  CAM.visible = () => true;
  CAM.aim = {};
  CAM.stop = () => {};
  // Running game of the given kind, without menu and camera
  globalThis.startGame = disc => {
    const d = DISCIPLINES[disc];
    G.s = { disc, tune: LEVELS.mittel.values, figure: 'mix', count: 3, level: 'mittel' };
    G.look = 'comic';
    G.time = 5;
    G.countdown = null;
    G.readyAt = 0;
    G.fx = [];
    G.pending = [];
    G.msg = null;
    G.run = {
      disc: d,
      mode: d.mode,
      shots: [],
      score: 0,
      scoreDec: 0,
      lane: null,
      times: [],
      startT: 0,
      timeLeft: 60,
      lives: 0,
      wave: 1,
      streak: 0,
      tick: 5,
    };
    G.running = true;
    G.run.lane = makeLane();
  };
});

check(
  'Version: the newest entry of the changelog is the version of the game',
  fs.readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8').match(/^## \[(\d+\.\d+\.\d+)\]/m)?.[1] === inGame(() => GAME_VERSION),
);

/* ---------- Knockdown range ---------- */
check(
  'Knockdown range: of two figures hit the front one falls',
  inGame(() => {
    let wrong = 0,
      overlapping = 0;
    for (let n = 0; n < 300; n++) {
      startGame('gelaende');
      const [front, back] = G.run.lane.targets;
      back.side = front.side;
      back.h = front.h;
      back.s = front.s + 0.01;
      const p = targetPos(front),
        aimX = p.x / front.s,
        aimY = p.y / front.s;
      const hit = G.run.lane.targets.filter(t => hitTarget(t, aimX, aimY));
      if (!hit.length) continue;
      if (hit.length > 1) overlapping++;
      const nearest = hit.reduce((a, b) => (a.s <= b.s ? a : b));
      G.hold = { aimX, aimY };
      triggerShot();
      if (nearest.fallT === null || hit.some(t => t !== nearest && t.fallT !== null)) wrong++;
    }
    return overlapping > 20 && wrong === 0;
  }),
);
check(
  'Knockdown range: figures stay in the picture after the window became smaller',
  inGame(() => {
    W = 1600;
    Hh = 900;
    startGame('gelaende');
    W = 700;
    const V = viewParams();
    const inView = G.run.lane.targets.every(t => {
      const x = V.cx + (targetPos(t).x * V.k) / t.s;
      return x > 0 && x < W;
    });
    W = 1600;
    return inView;
  }),
);

check(
  'Knockdown range: the fence has posts over the whole width and two boards per section',
  inGame(() => {
    W = 1600;
    Hh = 900;
    startGame('gelaende');
    // Canvas that only counts
    const count = { fill: 0, stroke: 0 },
      pen = { fill: () => count.fill++, stroke: () => count.stroke++, createLinearGradient: () => ({ addColorStop() {} }) };
    for (const name of ['beginPath', 'moveTo', 'lineTo', 'closePath', 'ellipse', 'arc']) pen[name] = () => {};
    const V = viewParams(),
      visible = (((W / 2 / V.k) * FIELD.maxDist * FENCE.far) / 1000) * 2;
    paintFence(pen, V, Math.random);
    const posts = Math.floor(visible / FENCE.gap) + 3,
      boards = (posts - 1) * FENCE.rails.length;
    // for each board one area and one line, for each post shadow, trunk, head and four nails
    return Math.abs(count.stroke - boards) <= FENCE.rails.length && Math.abs(count.fill - boards - posts * 7) <= 7 + FENCE.rails.length;
  }),
);

/* ---------- Shooting gallery ---------- */
check(
  'Shooting gallery: rebuilt only when its width changes',
  inGame(() => {
    W = 1600;
    Hh = 900;
    startGame('bude');
    const first = G.run.lane;
    refitLane();
    const kept = G.run.lane === first;
    W = 900;
    refitLane();
    const rebuilt = G.run.lane !== first && G.run.lane.fit === boothHalf();
    W = 1600;
    return kept && rebuilt;
  }),
);
check(
  'Shooting gallery: covering after the table',
  inGame(() => {
    W = 2400;
    Hh = 900;
    startGame('bude');
    const B = BOOTH,
      half = boothHalf(),
      duck = G.run.lane.targets.find(t => t.row === B.ducks),
      plate = G.run.lane.targets.find(t => t.a !== undefined);
    const covered = [
      boothCovers(duck, half + 50, -100), // beside the booth
      boothCovers(duck, half - 10, -100), // on the curtain
      boothCovers(plate, 0, -(B.counter + 5)), // on the counter
      boothCovers(plate, 0, -(B.awning[1] - 60)), // on the awning
      boothCovers(duck, 0, -(B.ducks.y + 20)), // below the wave of its own track
    ];
    const free = [
      boothCovers(duck, 0, -(B.ducks.y - 40)), // above the wave
      boothCovers(plate, 0, -(B.ducks.y + 20)), // the wave covers only figures of its track
      boothCovers(plate, 0, -B.wheel.y), // in the middle of the wheel
    ];
    W = 1600;
    return stageHalf() > half && covered.every(Boolean) && !free.some(Boolean);
  }),
);
check(
  'Shooting gallery: a duck behind the curtain cannot be hit, in the middle it can',
  inGame(() => {
    W = 2400;
    Hh = 900;
    startGame('bude');
    const B = BOOTH,
      duck = G.run.lane.targets.find(t => t.row === B.ducks);
    let behind = 0,
      hitBehind = 0,
      hitOpen = 0;
    for (let time = 0; time < 40; time += 0.05) {
      G.time = time;
      const p = flipY(boothPos(duck)),
        hit = hitTarget(duck, p.x / duck.s, p.y / duck.s);
      if (Math.abs(p.x) >= boothHalf() - B.curtain) {
        behind++;
        if (hit) hitBehind++;
      } else if (Math.abs(p.x) < 200 && hit) hitOpen++;
    }
    W = 1600;
    return behind > 10 && hitBehind === 0 && hitOpen > 0;
  }),
);
check(
  'Star board: rows and columns on the left, nothing overlaps',
  inGame(() => {
    const B = BOOTH,
      K = B.stars,
      box = FIGURES.stern.box,
      largest = LEVELS.leicht.values.size;
    let good = (box.x1 - box.x0) * largest < K.stepX && (box.y1 - box.y0) * largest < K.stepY;
    for (const [width, columns] of [
      [1600, 9],
      [1200, 6],
      [1000, 4],
    ]) {
      W = width;
      Hh = 900;
      startGame('bude');
      const all = G.run.lane.targets,
        stars = all.filter(t => t.fig === 'stern'),
        inner = boothHalf() - B.curtain;
      const grid =
        new Set(stars.map(t => t.x)).size === columns &&
        new Set(stars.map(t => t.rail)).size === K.rows &&
        stars.length === columns * K.rows;
      const placed = stars.every(
        t => t.x < -B.wheel.r && t.x - box.x1 * t.mm > -inner && boothPos(t).y + box.y0 * t.mm > B.awning[1] && t.rail < B.ducks.y,
      );
      const othersRight = all.filter(t => t.fig !== 'stern' && !t.row && t.a === undefined).every(t => t.x > 0);
      good = good && grid && placed && othersRight;
    }
    W = 1600;
    return good;
  }),
);
check(
  'Star: a hit counts, the stem does not, the star returns',
  inGame(() => {
    W = 1600;
    Hh = 900;
    startGame('bude');
    const star = G.run.lane.targets.find(t => t.fig === 'stern'),
      p = flipY(boothPos(star)),
      box = FIGURES.stern.box;
    const aimAt = up => [p.x / star.s, (p.y + up * star.mm) / star.s];
    const stem = hitTarget(star, ...aimAt(-(box.y1 - 4))),
      body = hitTarget(star, ...aimAt(0));
    const [aimX, aimY] = aimAt(0);
    G.hold = { aimX, aimY };
    triggerShot();
    const scored = star.goneT !== null && G.run.score === KINDS.stern.pts;
    G.time += KINDS.stern.respawn + 0.1;
    updateBooth();
    return !stem && body && scored && star.goneT === null;
  }),
);

check(
  'Pixel Invasion: the formation moves sideways before it drops, in every window',
  inGame(() => {
    const size = [W, Hh],
      result = [
        [960, 1024],
        [700, 1000],
        [1600, 900],
      ].map(([w, h]) => {
        W = w;
        Hh = h;
        startGame('invasion');
        G.run.lives = 3;
        const lane = G.run.lane,
          { targets } = lane,
          first = { x: targets[0].x, y: targets[0].y };
        // Longer than any formation needs, so that the test ends without steps as well
        const until = G.time + 200 * INVASION.pace[0];
        while (targets[0].y === first.y && G.time < until) {
          G.time += 0.01;
          update(0);
        }
        // Outermost figure at the turn, still inside of the picture
        const most = Math.max(...targets.map(t => Math.abs(t.x)));
        return lane.beat >= INVASION.travel / INVASION.step && most < stageHalf();
      });
    [W, Hh] = size;
    return result.every(Boolean);
  }),
);

check(
  'Slider: keeps measured values it cannot show, after the table in js/ui/controls.js',
  inGame(() => {
    const real = document;
    // An input like in the browser: within its range and on its steps
    document = {
      createElement: () => {
        let v = 0;
        return {
          classList: { toggle() {} },
          append() {},
          setAttribute() {},
          addEventListener() {},
          get value() {
            return String(v);
          },
          set value(x) {
            const n = Number(x);
            if (!Number.isFinite(n)) return;
            v = Number((Math.round(Math.min(this.max, Math.max(this.min, n)) / this.step) * this.step).toFixed(3));
          },
        };
      },
    };
    const make = exact => UI.slider({ append() {} }, { label: '', min: 36, max: 110, step: 0.1, value: 70, exact }),
      after = (s, v) => (s.set(v), s.get()),
      plain = make(),
      exact = make([35, 120]),
      found = [after(plain, 68.4), after(plain, 115.37), after(exact, 68.37), after(exact, 115.37), after(exact, 500), after(exact, NaN)];
    document = real;
    return found.join() === '68.4,110,68.37,115.37,110,110';
  }),
);

/* The list of a choice, with stand-ins for the elements of the page. After the table of UI.choice in js/ui/controls.js */
check(
  'Choice: the preview follows pointer and arrow keys, only a click or Enter chooses',
  inGame(() => {
    const real = { document, window },
      made = [];
    let kept = 0;
    window = { innerHeight: 1000 };
    class Node {
      constructor(tag) {
        Object.assign(this, { tag, className: '', children: [], style: {}, on: {}, offsetHeight: 0 });
        this.classList = { toggle() {} };
        made.push(this);
      }
      setAttribute() {}
      removeAttribute() {}
      append(...e) {
        this.children.push(...e);
      }
      remove() {
        this.gone = true;
      }
      scrollIntoView() {}
      getBoundingClientRect() {
        return { top: 0, bottom: 0, left: 0, width: 0 };
      }
      addEventListener(name, f) {
        this.on[name] = f;
      }
    }
    document = { createElement: tag => new Node(tag), body: new Node('body') };
    const shown = [],
      chosen = [],
      last = name => made.findLast(e => e.className.split(' ')[0] === name),
      entries = () => last('ui-items').children,
      key = k => last('ui-choice').on.keydown({ key: k, preventDefault() {} }),
      choice = preview =>
        UI.choice(new Node('div'), {
          label: '',
          options: ['a', 'b', 'c'].map(v => ({ value: v, label: v })),
          value: 'b',
          onChange: v => chosen.push(v),
          preview,
        });
    // Drawing the same entry again changes nothing
    const c = choice((canvas, v) => shown.at(-1) === canvas.tag + v || shown.push(canvas.tag + v)),
      found = [];
    last('ui-choice').on.click();
    entries()[2].on.mousemove();
    key('ArrowUp');
    key('ArrowUp');
    key('End');
    key('Home');
    found.push(shown.join() === 'canvasb,canvasc,canvasb,canvasa,canvasc,canvasa', c.get() === 'b' && !chosen.length);
    // A click beside the entries keeps the focus on the button, so the list stays
    last('ui-list').on.mousedown({ preventDefault: () => kept++ });
    found.push(kept === 1 && !last('ui-list').gone);
    key('Escape');
    found.push(c.get() === 'b' && !chosen.length);
    key('Enter');
    key('ArrowDown');
    key('Enter');
    found.push(c.get() === 'c' && chosen.join() === 'c');
    last('ui-choice').on.click();
    entries()[0].on.mousedown({ button: 0 });
    found.push(c.get() === 'a' && chosen.join() === 'c,a');
    // Without a preview there is no picture
    const pictures = made.filter(e => e.tag === 'canvas').length;
    choice();
    last('ui-choice').on.click();
    found.push(entries().length === 3 && made.filter(e => e.tag === 'canvas').length === pictures);
    key('Escape');
    // Too little room for picture and entries: the entries go first
    window.innerHeight = 100;
    choice(() => {});
    last('ui-choice').on.click();
    found.push(entries().length === 3 && last('ui-preview').gone);
    key('Escape');
    ({ document, window } = real);
    return found.every(Boolean);
  }),
);

check(
  'Illumination in the list: each entry in its color, a sight without illumination is replaced',
  inGame(() => {
    const real = { drawSight, M: { ...M } },
      drawn = [];
    M.ledPower = { get: () => 0.7 };
    drawSight = (c, kind, x, y, { led }) => drawn.push([kind, led.id, led.power].join(' '));
    for (const kind of ['punkt', 'winkel', 'diopter', 'aus']) {
      M.sight = { get: () => kind };
      previewLed(byId('any'), 'gruen');
    }
    drawSight = real.drawSight;
    Object.assign(M, real.M);
    return drawn.join() === 'punkt gruen 0.7,winkel gruen 0.7,kreuz gruen 0.7,kreuz gruen 0.7';
  }),
);

/* ---------- The same course on every screen ---------- */

check(
  'Pixel Invasion: the same number of steps at every rate, also when the formation is fast',
  inGame(() => {
    const steps = rate => {
      startGame('invasion');
      const ln = currentLane();
      G.run.wave = 5;
      G.time = 0;
      ln.stepT = 0;
      ln.shipT = Infinity;
      // Few figures are fast. High up, so that they do not reach the ground
      ln.targets = ln.targets.slice(0, 2);
      for (const t of ln.targets) t.y = -1e6;
      for (let i = 1; i <= rate * 4; i++) {
        G.time = i / rate;
        updateInvasion(ln, 1 / rate);
      }
      return ln.beat;
    };
    const found = [20, 60, 144].map(steps);
    return found[0] > 100 && Math.max(...found) - Math.min(...found) <= 1;
  }),
);
check(
  'Pixel Invasion: even in very high waves not faster than the shortest time between two steps',
  inGame(() => {
    startGame('invasion');
    const ln = currentLane();
    G.run.wave = 30;
    G.time = 0;
    ln.stepT = 0;
    ln.shipT = Infinity;
    ln.targets = ln.targets.slice(0, 1);
    ln.targets[0].y = -1e6;
    for (let i = 1; i <= 288; i++) {
      G.time = i / 144;
      updateInvasion(ln, 1 / 144);
    }
    return Math.abs(ln.beat - 2 / INVASION.least) <= 1;
  }),
);
check(
  'Pixel Invasion: a formation at the ground costs one life, also when several steps fall into one picture',
  inGame(() => {
    startGame('invasion');
    G.run.lives = 3;
    const ln = currentLane();
    G.time = 100;
    ln.stepT = 0;
    ln.shipT = Infinity;
    for (const t of ln.targets) t.y = INVASION.base;
    updateInvasion(ln, 0.05);
    const again = G.run.lives === 2 && ln.stepT > G.time;
    // The last one is not lost twice, and the tone of a step does not mix with the end of the game
    const played = [],
      real = AUDIO.play;
    AUDIO.play = name => played.push(name);
    G.run.lives = 1;
    ln.stepT = 0;
    for (const t of ln.targets) t.y = INVASION.base;
    updateInvasion(ln, 0.05);
    const { lives } = G.run;
    AUDIO.play = real;
    G.finale = null;
    return again && lives === 0 && !played.includes('schritt');
  }),
);
check(
  'Pixel Invasion: a passing ship stays when a new formation comes, one that was hit does not',
  inGame(() => {
    const ships = (hit, clear) => {
      startGame('invasion');
      G.run.lives = 3;
      const ln = currentLane(),
        ship = pixelTarget('pixSchiff', INVASION.shipSize, { x: 0, y: INVASION.shipY, dir: 1 });
      G.time = 1;
      ln.stepT = 0;
      ln.shipT = Infinity;
      if (hit) ship.goneT = G.time;
      // Either the last figure is hit, or the formation reaches the ground
      if (clear) for (const t of ln.targets) t.goneT = G.time;
      else for (const t of ln.targets) t.y = INVASION.base;
      ln.targets.push(ship);
      updateInvasion(ln, 0.01);
      const figures = ln.targets.filter(t => !isShip(t));
      return [ln.targets.includes(ship), ship.x > 0, figures.length === formation().length && figures.every(standing)].join();
    };
    return (
      ships(false, true) === 'true,true,true' &&
      ships(false, false) === 'true,true,true' &&
      ships(true, true).startsWith('false,') &&
      ships(true, false).startsWith('false,')
    );
  }),
);
check(
  'Pixel Flight: no bird turns before the shortest time after its own start',
  inGame(() => {
    startGame('flug');
    G.run.wave = 10;
    for (let i = 0; i < 200; i++)
      if (flock().some(t => t.turnT < t.born + FLIGHT.turn[0] || t.turnT > t.born + FLIGHT.turn[1])) return false;
    return flock().length > 3;
  }),
);
check(
  'Pixel Flight: a leaving bird flies the same way at every rate',
  inGame(() => {
    const real = Math.random,
      way = rate => {
        Math.random = () => 0.4;
        startGame('flug');
        const ln = currentLane();
        ln.targets = flock().slice(0, 1);
        const [t] = ln.targets;
        Object.assign(t, { x: 0, y: 0, vx: 0.8, speed: 100, born: -FLIGHT.stay });
        for (let i = 1; i <= rate * 2; i++) {
          G.time = 0.01 + i / rate;
          updateFlight(ln, 1 / rate);
        }
        Math.random = real;
        return { x: t.x, vx: t.vx };
      },
      slow = way(30),
      fast = way(144);
    return Math.abs(slow.vx - fast.vx) < 1e-6 && Math.abs(slow.x - fast.x) < 2 && Math.abs(fast.vx - 0.8 * FLIGHT.slowing ** 2) < 1e-6;
  }),
);
check(
  'Pixel Flight: a bird can be hit above the grass, not through it',
  inGame(() => {
    startGame('flug');
    const ln = currentLane();
    ln.targets = flock().slice(0, 1);
    const [t] = ln.targets,
      edge = grassTop(),
      // Shot in the middle of the bird, d mm above the edge of the grass
      hit = d => {
        Object.assign(t, { x: 0, y: edge - d, born: G.time - 1, flip: false });
        return hitTarget(t, 0, (d - edge) / t.s);
      };
    return hit(5) && hit(0) && !hit(-1) && !hit(-5);
  }),
);
check(
  'Series: a miss ends it, the next hits start at the bottom again',
  inGame(() => {
    startGame('bude');
    const real = AUDIO.play,
      tones = [],
      hit = () => targetHit({ aimX: 0, aimY: 0 }, newTarget({ fig: 'stern', s: 5, mm: 1, x: 0, y: 0, rail: 0 }));
    AUDIO.play = (name, delay, pitch) => name === 'serie' && tones.push(pitch.toFixed(2));
    hit();
    hit();
    hit();
    targetMissed({ aimX: 0, aimY: 0 });
    hit();
    hit();
    AUDIO.play = real;
    return tones.join() === '1.12,1.18,1.12';
  }),
);
check(
  'Glow of the crosshairs: as wide as the lines are drawn, at every scale and also when tilted',
  inGame(() => {
    // Widths of the glow in drawn units. A canvas that knows only its scale and rotation
    const widths = (kind, density, scale, cant, led) => {
      const found = new Set(),
        turns = [{ k: density, turn: 0 }],
        now = () => turns.at(-1),
        known = {
          save: () => turns.push({ ...now() }),
          restore: () => turns.pop(),
          scale: k => (now().k *= k),
          rotate: turn => (now().turn += turn),
          getTransform: () => ({ a: now().k * Math.cos(now().turn), b: now().k * Math.sin(now().turn) }),
        },
        c = new Proxy(known, {
          get: (t, key) => t[key] ?? (() => {}),
          set: (t, key, value) => {
            if (key === 'shadowBlur' && value) found.add((value / now().k).toFixed(6));
            return true;
          },
        });
      drawSight(c, kind, 0, 0, { time: 1, cant, dist: 1, speed: 1, near: 0.5, lock: false, led: { id: led, power: 0.6 } }, scale);
      return [...found].join();
    };
    // One with illumination, one with a glow of its own while that is off, one that always has its own
    return [
      ['kreuz', 'rot'],
      ['jaeger', 'rot'],
      ['jaeger', 'aus'],
      ['holo', 'aus'],
    ].every(([kind, led]) => {
      const usual = widths(kind, 1, 1, 0, led);
      return (
        usual !== '' &&
        [
          [2, 1, 0],
          [0.5, 1, 0],
          [1, 2.2, 0],
          [3, 0.9, 30],
        ].every(way => widths(kind, ...way, led) === usual)
      );
    });
  }),
);
check(
  'Soft edges of the scenes: follow the pixel density, shadows and forest also the size of the window',
  inGame(() => {
    const real = { DPR, W, Hh, layer },
      // Sizes in canvas pixels, in the order they are set
      sizes = (id, density, zoom) => {
        [DPR, W, Hh] = [density, 800 * zoom, 600 * zoom];
        startGame(id);
        const V = viewParams(),
          m = V.k / V.d,
          found = [],
          scales = [density],
          known = {
            save: () => scales.push(scales.at(-1)),
            restore: () => scales.pop(),
            scale: k => (scales[scales.length - 1] *= k),
            getTransform: () => ({ a: scales.at(-1), b: 0 }),
          },
          c = new Proxy(ctx, {
            get: (_, key) => known[key] ?? ctx[key],
            set: (_, key, value) => {
              if (/^shadow(Blur|Offset)/.test(key)) found.push(value);
              if (key === 'filter') found.push(parseFloat(value.slice('blur('.length)));
              return true;
            },
          });
        layer = () => c;
        CACHE.sprites.clear();
        if (id === 'bude') boothFront(m);
        else if (id === 'stern') drawStand(ctx, m);
        else SCENES[V.lane.type].paint(c, V);
        return found;
      },
      // Awning, stand, forest with the wooden frame, clouds and meadow. The last two keep their size in page pixels
      same = Object.entries({ bude: true, stern: true, ringe: true, gelaende: false }).every(([id, grows]) => {
        const usual = sizes(id, 1, 1);
        return (
          usual.some(v => v > 0) &&
          [
            [0.5, 1],
            [2, 1],
            [1, 2],
            [2, 1.5],
          ].every(([density, zoom]) => {
            const factor = density * (grows ? zoom : 1),
              now = sizes(id, density, zoom);
            // The blur is rounded to a tenth of a pixel
            return now.length === usual.length && now.every((v, i) => Math.abs(v - usual[i] * factor) < 0.2);
          })
        );
      });
    ({ DPR, W, Hh, layer } = real);
    CACHE.sprites.clear();
    return same;
  }),
);
check(
  'Forest: blurred once as a whole, with a rim outside of the window so that the edges do not fade',
  inGame(() => {
    const real = { DPR, layer };
    return [1, 2].every(density => {
      DPR = density;
      startGame('ringe');
      const notes = [],
        // Both pictures note into one list, sharp: the one that is blurred afterwards
        note = (name, canvas) => {
          const set = { canvas, getTransform: () => ({ a: density, b: 0 }) };
          return new Proxy(set, {
            get: (_, key) =>
              key in set ? set[key] : (...args) => (notes.push({ name, call: key, args, filter: set.filter }), ctx[key](...args)),
          });
        };
      layer = (w, h) => note('sharp', { width: w * density, height: h * density });
      paintCloseup(note('scene', {}), viewParams());
      ({ DPR, layer } = real);
      const soft = notes.filter(n => n.filter && !['save', 'restore'].includes(n.call)),
        fill = notes.find(n => n.name === 'sharp' && n.call === 'fillRect').args,
        // Beyond two widths of the blur hardly anything is left of it
        need = 2 * Hh * SOFT.forest,
        covers = ([x, y, w, h]) => x <= -need && y <= -need && x + w >= W + need && y + h >= Hh + need;
      return (
        soft.filter(n => n.call === 'drawImage').length === 1 &&
        soft[0].call === 'drawImage' &&
        covers(soft[0].args.slice(1)) &&
        covers(fill)
      );
    });
  }),
);
check(
  'Shuffling: every order has the same chance, the list itself stays as it is',
  inGame(() => {
    const list = ['a', 'b', 'c', 'd'],
      seen = {};
    // Every possible course of the random numbers once: 4 x 3 x 2 choices for the 24 orders
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 2; k++) {
          const numbers = [i / 4, j / 3, k / 2],
            order = shuffled(list, () => numbers.shift() + 1e-9).join('');
          seen[order] = (seen[order] || 0) + 1;
        }
    return Object.keys(seen).length === 24 && Object.values(seen).every(n => n === 1) && list.join('') === 'abcd' && !shuffled([]).length;
  }),
);
check(
  'Knockdown Range: every distance occurs once, in the order of the shuffling',
  inGame(() => {
    // The same numbers for the lane and for the order it should have
    const real = Math.random;
    Math.random = () => 0.3;
    const lane = fieldLane(),
      expected = shuffled(Array.from({ length: FIELD.perRound }, (_, i) => i));
    Math.random = real;
    const { minDist, maxDist, perRound } = FIELD,
      step = (maxDist - minDist) / perRound,
      places = lane.targets.map(t => Math.round((t.s - minDist) / step - 0.5));
    return places.join() === expected.join() && places.some((p, i) => p !== i) && new Set(places).size === perRound;
  }),
);

check(
  'Running target: the side walls stop a shot, in the window it counts',
  inGame(() => {
    const at = x => {
      startGame('laufend');
      const lane = currentLane(),
        V = viewParams();
      G.s.count = 20;
      // The middle of the target is where the shot goes
      G.time = lane.runT + RUNNER.pause + runnerTime(lane) * ((((x - V.cx) * V.d) / V.k / runnerSpan() + 1) / 2);
      G.hold = { aimX: (x - V.cx) / V.k, aimY: 0 };
      triggerShot();
      return G.run.scoreDec;
    };
    return at(W * RUNNER.wall * 0.8) === 0 && at(W / 2) > 10;
  }),
);
check(
  'Best result: the custom level has one for each set of values, the others one each',
  inGame(() => {
    const own = (size, align) => bestKey('bude', 60, 'eigene', { tune: { size, speed: 1 }, align }),
      hard = bestKey('bude', 60, 'schwer', { tune: { size: 0.85, speed: 1.25 }, align: 'ein' });
    return new Set([own(1, 'aus'), own(1.6, 'aus'), own(1, 'ein')]).size === 3 && hard === 'best_bude_60_schwer';
  }),
);
check(
  'Storage: old values are copied once, those of other pages stay out',
  inGame(() => {
    const real = localStorage,
      kept = { lang: 'en', best_bude_60_mittel: '40', plink_best_bude_60_mittel: '50', theme: 'light', setup_done: '1' };
    // Keys are properties of the storage, as in the browser
    localStorage = Object.create({
      getItem(k) {
        return Object.hasOwn(this, k) ? this[k] : null;
      },
      setItem(k, v) {
        this[k] = String(v);
      },
    });
    Object.assign(localStorage, kept);
    adoptOldKeys();
    localStorage.lang = 'de';
    adoptOldKeys();
    const now = { ...localStorage };
    localStorage = real;
    return (
      now.plink_lang === 'en' &&
      now.plink_best_bude_60_mittel === '50' &&
      now.plink_setup_done === '1' &&
      !('plink_theme' in now) &&
      now.theme === 'light'
    );
  }),
);
check(
  'Stored values: only real choices are taken, a distortion only when it is possible',
  inGame(() => {
    const found = ['0.02', '5', 'abc', null].map(v => {
      if (v === null) localStorage.setItem(STORE_PREFIX + 'setup_k1', '');
      else store('setup_k1', v);
      return storedDistortion();
    });
    return found.join() === '0.02,0,0,0' && known(LEVELS)('schwer') && !known(LEVELS)('constructor') && !known(LEVELS)(null);
  }),
);

/* ---------- Scoring and feedback ---------- */
check(
  'Best result: time in games against the clock, otherwise points',
  inGame(
    () =>
      bestText(DISCIPLINES.stern, 5.234) === '5,23 s' &&
      bestText(DISCIPLINES.bude, 42) === '42' &&
      bestText(DISCIPLINES.ringe, 98) === '98,0',
  ),
);
check(
  'Outer Space: only the comet is rare',
  inGame(
    () =>
      Object.keys(KINDS)
        .filter(k => KINDS[k].rare)
        .join() === 'komet',
  ),
);
check(
  'Comic words: can be turned off, the points then appear as a number',
  inGame(() => {
    startGame('bude');
    const words = () => {
      G.fx = [];
      return comicBurst(100, 100, 'metal', '+1') && G.fx.some(f => f.kind === 'comic');
    };
    const byDefault = words();
    M.words = { get: () => 'aus' };
    const off = !words();
    const duck = G.run.lane.targets.find(t => t.row === BOOTH.ducks);
    G.time = 0;
    while (Math.abs(boothPos(duck).x) > 200) G.time += 0.05;
    const p = flipY(boothPos(duck));
    G.fx = [];
    G.hold = { aimX: p.x / duck.s, aimY: p.y / duck.s };
    triggerShot();
    const plain = G.fx.some(f => f.kind === 'text') && !G.fx.some(f => f.kind === 'comic');
    M.words = { get: () => 'ein' };
    const on = words();
    delete M.words;
    return byDefault && off && plain && on;
  }),
);
check(
  'Loss of a life: flash, last life announced, end at zero',
  inGame(() => {
    startGame('labyrinth');
    G.run.lives = 2;
    const goesOn = loseLife('Erwischt');
    const announced = G.msg.sub === T('Letztes Leben') && G.fx.some(f => f.kind === 'flash' && f.power === FX.flashPower);
    const ended = !loseLife('Erwischt') && G.finale !== null && G.finale.text === T('Spiel vorbei!');
    G.finale = null;
    return goesOn && announced && ended;
  }),
);
check(
  'Pixel Maze: an enemy that reaches you costs a life',
  inGame(() => {
    startGame('labyrinth');
    G.run.lives = 3;
    const lane = G.run.lane,
      foe = lane.targets.find(t => t.foe);
    if (!foe) return false;
    foe.at = lane.q + MAZE.reach / 2;
    lane.safeT = 0;
    updateMaze(lane, 0.016);
    return G.run.lives === 2 && foe.goneT !== null;
  }),
);
check(
  'Game against the clock: the last seconds tick without a flash, the final screen comes before the result',
  inGame(() => {
    startGame('bude');
    G.s.count = 60;
    G.run.startT = 0;
    G.time = 56.5;
    const played = [],
      realPlay = AUDIO.play;
    AUDIO.play = (name, delay, pitch) => played.push([name, pitch]);
    update(0.016);
    const ticked = played.some(([name]) => name === 'tick') && !G.fx.some(f => f.kind === 'flash') && G.finale === null;
    G.time = 60.5;
    update(0.016);
    const finale = G.finale !== null && G.finale.text === T('Zeit abgelaufen!') && G.running && played.some(([name]) => name === 'ende');
    // No shot is fired on the final screen, the result follows after its duration
    const shots = G.run.shots.length;
    triggerShot();
    const frozen = G.run.shots.length === shots;
    tickFinale();
    const waits = G.finale !== null;
    G.finale.at = -Infinity;
    tickFinale();
    AUDIO.play = realPlay;
    return ticked && finale && frozen && waits && G.finale === null && !G.running;
  }),
);

/* ---------- Together with camera-pointer ---------- */
check(
  'Radius: camera-pointer takes the smallest one of the game for every screen, and nothing below',
  inGame(() => {
    const real = M.screen,
      takes = (inch, curve) => {
        try {
          CameraPointer.createPointer({ canvas: { getContext: () => ({}) }, screen: { inch, curve } });
          return true;
        } catch {
          return false;
        }
      };
    let ok = true;
    for (let inch = 10; inch <= 100; inch += 0.5) {
      M.screen = { get: () => inch };
      ok &&= takes(inch, smallestRadius()) && !takes(inch, smallestRadius() * 0.999);
    }
    M.screen = real;
    return ok;
  }),
);
/* What covers marks or dots moves the place the camera finds
   Page                    Below the marks and dots       Above them
   game                    sight                          messages
   test page, target       trial shots, sight             messages
   test page, measuring    errors, cross with long arms   dark center of the latency measurement, instructions, messages */
check(
  'Marks: nothing of the display covers them',
  inGame(() => {
    const real = {
        circle,
        drawSight,
        drawMarks,
        drawErrors,
        drawAimCross,
        drawMeasure,
        visible: CAM.visible,
        pointer: CAM.pointer,
        aim: CAM.aim,
      },
      drawn = [];
    circle = (c, x, y, r) => r === CAM_TEST.hitR && drawn.push('shot');
    drawSight = () => drawn.push('sight');
    drawMarks = () => drawn.push('MARKS');
    drawErrors = () => drawn.push('errors');
    drawAimCross = () => drawn.push('cross');
    drawMeasure = () => drawn.push('instructions');
    CAM.visible = () => true;
    CAM.pointer = { check() {}, mmPerPixel: 0.3, backgroundGray: null };
    CAM.aim = { sx: 0, sy: 0, cant: 0, camera: { x: 0, y: 0, z: 800 } };
    const pictures = [];
    G.camTest = true;
    G.testHits = [{ x: 10, y: 10 }];
    for (G.testPage of ['scheibe', 'mess']) {
      render();
      pictures.push(drawn.splice(0).join(' '));
    }
    G.camTest = false;
    G.testHits = [];
    startGame('bude');
    render();
    pictures.push(drawn.splice(0).join(' '));
    ({ circle, drawSight, drawMarks, drawErrors, drawAimCross, drawMeasure } = real);
    Object.assign(CAM, { visible: real.visible, pointer: real.pointer, aim: real.aim });
    return pictures.join() === 'shot sight MARKS,errors cross MARKS instructions,sight MARKS';
  }),
);
check(
  'Cross while measuring: the arms reach out of the black surroundings of a dot',
  inGame(() => {
    // What the library draws around each dot, largest and smallest circle
    const radii = [],
      nothing = () => {},
      canvas = { width: 1600, height: 900 },
      c = { canvas, arc: (x, y, r) => radii.push(r) };
    for (const f of ['save', 'restore', 'setTransform', 'fillRect', 'beginPath', 'fill']) c[f] = nothing;
    canvas.getContext = () => c;
    const p = CameraPointer.createPointer({ canvas, screen: { inch: 27 } });
    p.check(true);
    p.drawMarks();
    const clear = Math.max(...radii) / Math.min(...radii);
    return Math.abs(clear - MEASURE.clear) < 1e-9 && MEASURE.cross.size > 1.25 * clear && MEASURE.ringAt > clear;
  }),
);
/* Background of the test pages, and with it the colors of the test pattern
   Exposure                              Background        Colors
   fixed, or set by the player           black             light
   controlled by the camera              gray (library)    dark
   becomes fixed after the start         changes to black with the next frame */
check(
  'Test pages: gray while the camera controls the exposure, readable on both backgrounds',
  inGame(() => {
    const real = CAM.pointer,
      part = v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
      rgb = c =>
        c[0] === '#'
          ? c
              .slice(1)
              .match(/../g)
              .map(x => parseInt(x, 16))
          : c.match(/\d+/g).map(Number),
      light = c => rgb(c).reduce((sum, v, i) => sum + part(v) * [0.2126, 0.7152, 0.0722][i], 0),
      contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05),
      canvas = { getContext: () => ({}) },
      made = exposure => CameraPointer.createPointer({ canvas, screen: { inch: 27 }, camera: { exposure } }),
      look = pointer => {
        CAM.pointer = pointer;
        const back = testBackground(),
          colors = measureColors();
        // A trial shot is seen by its color or by its rim
        const shot = Math.max(contrast(C.lastHole, back), contrast(C.frameInk, back)) >= 4.5 && contrast(C.lastHole, C.frameInk) >= 4.5;
        return { back, readable: shot && ['text', 'good', 'fair', 'bad', 'cross'].every(k => contrast(colors[k], back) >= 4.5) };
      },
      automatic = look(made('auto')),
      fixed = look(made('fixed')),
      changing = { background: 'rgb(168, 168, 168)' },
      before = look(changing);
    changing.background = null;
    const after = look(changing);
    CAM.pointer = real;
    return (
      automatic.back !== C.testBg &&
      fixed.back === C.testBg &&
      [automatic, fixed, before, after].every(l => l.readable) &&
      after.back === C.testBg
    );
  }),
);
check(
  'Test pages as drawn: gray ground, thicker rings for larger errors that grow outwards, a rim around trial shots',
  inGame(() => {
    const real = { pointer: CAM.pointer, visible: CAM.visible },
      gray = 'rgb(168, 168, 168)',
      draw = (page, background) => {
        CAM.pointer = { background, backgroundGray: 168, mmPerPixel: 0.3, check() {}, drawMarks() {} };
        G.testPage = page;
        DRAWN.on = true;
        renderCamTest();
        DRAWN.on = false;
        return DRAWN.splice(0);
      },
      ground = calls => calls.find(c => c.call === 'fillRect').fillStyle;
    CAM.visible = () => false;
    G.camTest = true;
    G.testHits = [{ x: 7, y: 9 }];
    resetMeasure();
    // Amounts in mm: good, fair and bad
    CHECK.dots = [0.2, 1, 3].map((x, i) => ({ x: 100 * (i + 1), y: 50, e: { x, y: 0 } }));
    const pattern = draw('mess', gray),
      rings = CHECK.dots.map(d => pattern.find(c => c.call === 'arc' && c.args[0] === d.x && c.args[1] === d.y)),
      widths = rings.map(r => r.lineWidth),
      inside = rings.map(r => r.args[2] - r.lineWidth / 2),
      target = draw('scheibe', gray),
      at = target.filter(c => c.call === 'arc' && c.args[0] === W / 2 + 7 && c.args[1] === Hh / 2 + 9),
      grounds = [pattern, target, draw('mess', null), draw('scheibe', null)].map(ground);
    resetMeasure();
    G.camTest = false;
    G.testHits = [];
    Object.assign(CAM, real);
    return (
      grounds.join('|') === [gray, gray, C.testBg, C.testBg].join('|') &&
      widths[0] < widths[1] &&
      widths[1] < widths[2] &&
      inside.every(r => Math.abs(r - inside[0]) < 1e-9) &&
      at.length === 2 &&
      at[0].args[2] > at[1].args[2]
    );
  }),
);
check(
  'Test pattern: only the keys that have an effect, no trial shots. The target has them all',
  inGame(() => {
    const real = { visible: CAM.visible, aim: CAM.aim };
    CAM.visible = () => true;
    CAM.aim = { sx: 5, sy: 6 };
    Object.assign(G, { camTest: true, testPage: 'mess', testHits: [], testSight: FIRST_SIGHT });
    const press = () => {
        trialShot();
        pressTestKey('KeyV');
        return [G.testHits.length, G.testSight !== FIRST_SIGHT, testKeys().length].join();
      },
      pattern = press();
    pressTestKey('KeyT');
    const target = press();
    pressTestKey('KeyX');
    const cleared = G.testHits.length === 0;
    pressTestKey('KeyT');
    const back = G.testPage === 'mess';
    G.camTest = false;
    Object.assign(CAM, real);
    return pattern === '0,false,3' && target === '1,true,8' && cleared && back;
  }),
);
check(
  'Errors: the amount is on the side of the dot towards the middle',
  inGame(() => {
    const up = amountY(Hh * 0.8, 40),
      down = amountY(Hh * 0.2, 40);
    return up < Hh * 0.8 - 40 && down > Hh * 0.2 + 40;
  }),
);
check(
  'Settings: moving the slider of the diagonal moves the one of the radius',
  inGame(() => {
    const real = { document, M: { ...M } },
      sliders = [];
    // As much of an element as the settings need. A slider keeps its value between its ends, as in the browser
    class Element {
      constructor(tag) {
        Object.assign(this, { tag, on: {}, style: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false } });
        if (tag === 'input') sliders.push(this);
      }
      append() {}
      setAttribute() {}
      removeAttribute() {}
      addEventListener(name, f) {
        this.on[name] = f;
      }
      get value() {
        return String(Math.min(this.max, Math.max(this.min, this.given)));
      }
      set value(v) {
        this.given = Number(v);
      }
      getContext() {
        return cv.getContext('2d');
      }
    }
    document = {
      createElement: tag => new Element(tag),
      getElementById: () => new Element('div'),
      querySelectorAll: () => [],
    };
    store('setup_radius', 1000);
    buildSettings();
    const diagonal = sliders.find(e => e.min === 10 && e.max === 100),
      move = inch => {
        diagonal.value = inch;
        diagonal.on.input();
        return M.radius.get();
      },
      found = [move(27), move(75), move(27)].join();
    document = real.document;
    for (const k of Object.keys(M)) delete M[k];
    Object.assign(M, real.M);
    for (const k of ['setup_radius', 'setup_screen', 'setup_k1']) store(k, '');
    return found === '1000,1060,1000';
  }),
);
check(
  'Radius: the slider follows the diagonal, the radius that was entered comes back',
  inGame(() => {
    const real = { screen: M.screen, radius: M.radius },
      kept = store('setup_radius');
    let inch = 27,
      min = 0,
      shown = 0;
    M.screen = { get: () => inch };
    M.radius = { setMin: v => (min = v), set: v => (shown = v) };
    const at = (d, entered) => {
      inch = d;
      store('setup_radius', entered);
      fitRadius();
      return [min, shown].join();
    };
    const found = [at(27, 1000), at(75, 1000), at(27, 1000), at(27, 700), at(75, 1500.5)].join(' ');
    Object.assign(M, real);
    store('setup_radius', kept ?? '');
    return found === '800,1000 1060,1060 800,1000 800,700 1060,1500.5';
  }),
);
check(
  'Length of a pixel without the camera: from the screen, in fullscreen from the page',
  inGame(() => {
    const real = { screen: M.screen, matchMedia, document, innerWidth, innerHeight, pointer: CAM.pointer },
      near = (a, b) => Math.abs(a - b) < 1e-9;
    let full = false;
    M.screen = { get: () => 27 };
    CAM.pointer = null;
    document = { fullscreenElement: null };
    matchMedia = () => ({ matches: full });
    // The page at a zoom of 150 percent
    innerWidth = 1280;
    innerHeight = 720;
    const windowed = mmPerPixel();
    full = true;
    const whole = mmPerPixel();
    ({ matchMedia, document, innerWidth, innerHeight } = real);
    M.screen = real.screen;
    CAM.pointer = real.pointer;
    return near(windowed, (27 * 25.4) / Math.hypot(1920, 1080)) && near(whole, (27 * 25.4) / Math.hypot(1280, 720));
  }),
);

/* ---------- Sights with two parts, after the table of sightPlanes in js/render/sights.js ---------- */
check(
  'Two-part sights: aligned, moved, turned, held beside the eye',
  inGame(() => {
    const camera = { x: 40, y: -30, z: 800 },
      aim = { x: 100, y: 50 },
      eye = alignedEye(camera, aim),
      far = p => Math.hypot(p.x, p.y),
      parts = (c, a) => sightPlanes(c, a, eye),
      still = parts(camera, aim),
      along = parts(barrelPoint(camera, aim, 120), aim),
      moved = parts({ ...camera, x: camera.x + 10 }, { ...aim, x: aim.x + 10 }),
      turned = parts(camera, { ...aim, y: aim.y + 60 }),
      beside = parts({ ...camera, z: camera.z + 900 }, aim);
    return (
      [still, along].every(p => far(p.rear) < 1e-6 && far(p.front) < 1e-6) &&
      [moved, turned].every(p => far(p.front) > 1 && far(p.rear) > far(p.front)) &&
      moved.rear.x > 0 &&
      Math.abs(moved.rear.y) < 1e-6 &&
      Math.abs(turned.rear.x) < far(turned.rear) &&
      beside.rear === null
    );
  }),
);
check(
  'Difficulty: only Hard lines up the sights, a level resets the fine-tuning, the custom one keeps it',
  inGame(() => {
    const real = { ...M },
      box = v => ({ get: () => v, set: x => (v = x) });
    Object.assign(M, { tune: { size: box(9), speed: box(9) }, align: box('aus') });
    const after = id => {
      applyLevel(id);
      return [M.tune.size.get(), M.tune.speed.get(), M.align.get()].join();
    };
    const found = ['schwer', 'eigene', 'mittel', 'leicht'].map(after);
    for (const k of Object.keys(M)) delete M[k];
    Object.assign(M, real);
    return found.join(' ') === '0.85,1.25,ein 0.85,1.25,ein 1,1,aus 1.3,0.75,aus';
  }),
);
check(
  'Two-part sights: they move only when the player lines them up, C and the countdown align them again',
  inGame(() => {
    startGame('bude');
    const { aim } = CAM,
      at = x => (CAM.aim = { sx: x, sy: 0, cant: 0, camera: { x: 0, y: 0, z: 800 } }),
      off = () => {
        const p = movingParts();
        return p && Math.hypot(p.rear.x, p.rear.y) > 1;
      };
    M.screen = { get: () => 27 };
    G.s.sight = 'kimme';
    at(0);
    const medium = movingParts() === null;
    G.s.align = 'ein';
    G.s.sight = 'kreuz';
    const cross = movingParts() === null;
    G.s.sight = 'kimme';
    EYE.at = null;
    const first = off();
    at(200);
    const drifted = off();
    EYE.at = null;
    const again = off();
    at(-200);
    G.countdown = 2;
    const counting = off();
    G.countdown = null;
    CAM.aim = aim;
    EYE.at = null;
    delete M.screen;
    return medium && cross && first === false && drifted && again === false && counting === false;
  }),
);

/* ---------- Camera: brightness, frame rate, setup ---------- */
check(
  'Brightening: only with automatic exposure and only as far as needed',
  inGame(() => {
    // Table in js/render/view.js: mean brightness, target, expected brightness afterwards
    const cases = [
      [10, null, 10],
      [200, 168, 200],
      [168, 168, 168],
      [10, 168, 168],
      [0, 168, 168],
    ];
    return cases.every(([mean, target, after]) => Math.abs(mean + (255 - mean) * liftFor(mean, target) - after) < 1e-9);
  }),
);
check(
  'Brightening: off by default, turned on only with automatic exposure',
  inGame(() => {
    const { pointer } = CAM,
      target = (choice, backgroundGray) => {
        M.brighten = choice && { get: () => choice };
        CAM.pointer = { backgroundGray };
        return liftTarget();
      },
      gray = 168,
      found = [target(undefined, gray), target('aus', gray), target('ein', null), target('ein', gray)];
    delete M.brighten;
    CAM.pointer = pointer;
    return found.join() === [null, null, null, 168].join();
  }),
);
check(
  'Camera: settings reach the library, the center set by the player survives a restart',
  inGame(() => {
    const real = { CameraPointer, stop: CAM.stop, M: { ...M } },
      made = [],
      value = v => ({ get: () => v });
    CameraPointer = {
      LENS: real.CameraPointer.LENS,
      createPointer: o => {
        made.push(o);
        return {
          on() {},
          start: async () => {},
          stop() {},
          stats: { inWorker: true },
          setCenter: () => true,
          center: { x: 0.6, y: 0.5, roll: 0.1 },
        };
      },
    };
    Object.assign(M, {
      screen: value(32),
      radius: value(1500),
      hfov: value(69),
      form: value('gebogen'),
      exposure: value('fest'),
      smoothing: value(0.3),
    });
    CAM.start();
    CAM.setCenter();
    CAM.pointer = null;
    Object.assign(M, { form: value('auto'), exposure: value('auto') });
    CAM.start();
    CAM.pointer = null;
    CAM.center = null;
    Object.assign(M, { form: value('flach') });
    CAM.start();
    CAM.pointer = null;
    CameraPointer = real.CameraPointer;
    for (const k of Object.keys(M)) if (!(k in real.M)) delete M[k];
    Object.assign(M, real.M);
    const [a, b, c] = made;
    return (
      a.screen.inch === 32 &&
      a.screen.curve === 1500 &&
      a.camera.fov === 69 &&
      a.smoothing === 0.3 &&
      a.camera.exposure === 'fixed' &&
      a.camera.center === undefined &&
      b.screen.curve === null &&
      b.camera.exposure === 'auto' &&
      b.camera.center.x === 0.6 &&
      c.screen.curve === 0
    );
  }),
);
check(
  'Setup: traffic light for corner marks, camera frame rate and aiming accuracy',
  inGame(() => {
    const summary = measureSummary,
      grades = () =>
        setupChecks()
          .map(c => c[1])
          .join();
    let mean = MEASURE.good;
    measureSummary = () => ({ mean, max: mean, n: 15 });
    CAM.visible = () => true;
    CAM.aim = {};
    CAM.state = 'ok';
    CAM.fps = CAMERA.slowFps;
    const allGood = grades() === 'good,good,good';
    CAM.fps = CAMERA.slowFps - 1;
    mean = MEASURE.fair;
    const fair = grades() === 'good,fair,fair';
    mean = MEASURE.fair + 0.1;
    const bad = grades() === 'good,fair,bad';
    CAM.visible = () => false;
    CAM.fps = 0;
    CAM.state = 'bright';
    const lost = grades() === 'bad,,' && setupChecks()[0][2] === T(MARK_STATES.bright);
    measureSummary = summary;
    CAM.visible = () => true;
    return allGood && fair && bad && lost;
  }),
);
check(
  'Lens calibration: the guide leads through its steps, after the table in js/camera/measure.js',
  inGame(() => {
    const real = {
        document,
        pointer: CAM.pointer,
        M: { ...M },
        visible: CAM.visible,
        screen: CAM.screen,
        showMenu,
        withCamera,
        screenDraft,
        curve: setScreenCurve,
      },
      calls = [],
      stage = [];
    class Node {
      constructor(tag, text = '') {
        Object.assign(this, { tag, textContent: text, children: [], style: {}, on: {} });
        this.classList = { toggle: (name, on) => (this[name] = on) };
      }
      setAttribute() {}
      append(...e) {
        this.children.push(...e);
      }
      addEventListener(name, f) {
        this.on[name] = f;
      }
      remove() {
        stage.length = 0;
      }
      contains() {
        return false;
      }
      focus() {
        calls.push('focus ' + this.textContent);
      }
    }
    document = { createElement: tag => new Node(tag), getElementById: () => ({ append: e => stage.push(e) }) };
    showMenu = () => calls.push('menu');
    setScreenCurve = () => {};
    let inch = 27;
    M.screen = { get: () => inch };
    M.form = { get: () => 'flach' };
    let drafted = 27;
    screenDraft = () => ({ take: () => (inch = drafted) });
    withCamera = action => {
      calls.push('camera');
      CAM.pointer = pointer;
      CAM.screen = screenValues();
      action();
    };
    M.hfov = { set: v => calls.push('fov ' + v) };
    CAM.visible = () => true;
    const pointer = { stop() {}, calibrate: () => calls.push('calibrate'), cancelCalibration: () => calls.push('cancel') };
    CAM.pointer = pointer;
    CAM.screen = screenValues();
    G.camTest = true;
    G.testPage = 'mess';
    const all = (e, tag) => e.children.flatMap(c => [...(c.tag === tag ? [c] : []), ...all(c, tag)]),
      buttons = () => stage.flatMap(e => all(e, 'button')),
      press = label =>
        buttons()
          .find(b => b.textContent === T(label))
          .on.click(),
      step = () => CHECK.lens && CHECK.lens.step + ' ' + buttons().map(b => b.textContent),
      expect = (name, labels) => name + ' ' + labels.map(l => T(l)),
      done = () => stage.flatMap(e => all(e, 'span')).filter(e => e.textContent.startsWith(GRADE_SIGN.good)).length,
      progress = missing => takeLens({ result: null, frames: 3, needed: 12, missing }),
      ok = [];
    openLens();
    ok.push(step() === expect('ready', ['Starten', 'Abbrechen']), !calls.includes('calibrate'));
    // Nothing is measured yet, so a result changes nothing
    takeLens({ result: 'ok', fov: 60, k1: 0, curve: 0 });
    ok.push(CHECK.lens.step === 'ready');
    press('Starten');
    ok.push(step() === expect('run', ['Abbrechen']), calls.at(-1) === 'calibrate', done() === 0);
    progress(['right', 'above', 'below']);
    ok.push(done() === 1);
    progress(['above', 'below']);
    ok.push(done() === 2);
    // The camera loses the marks for a moment, or stands on another side: the directions stay as they are
    const looks = () =>
        stage
          .flatMap(e => all(e, 'span'))
          .map(e => [e.textContent, ...Object.keys(e).filter(k => e[k] === true)].join())
          .join('|'),
      before = looks();
    for (const side of ['left', null, 'right', null]) {
      takeLens({ result: null, frames: 3, needed: 12, missing: ['above', 'below'], side });
      ok.push(looks() === before);
    }
    progress([]);
    ok.push(done() === 4);
    takeLens({ result: 'flat' });
    ok.push(step() === expect('failed', ['Wiederholen', 'Abbrechen']));
    press('Wiederholen');
    takeLens({ result: 'ok', fov: 60, k1: 0, curve: 0 });
    ok.push(step() === expect('ok', ['Fertig', 'Wiederholen']), calls.includes('fov 60'));
    // Escape closes the guide first, then the setup
    pressTestKey('Escape');
    ok.push(CHECK.lens === null, stage.length === 0, !calls.includes('menu'));
    pressTestKey('Escape');
    ok.push(calls.at(-1) === 'menu');
    // The target and the latency measurement close it as well
    for (const leave of [() => showTestPage('scheibe'), startDelay]) {
      openLens();
      press('Starten');
      leave();
      ok.push(CHECK.lens === null, stage.length === 0, calls.at(-1) === 'cancel');
    }
    // The camera starts again only when the values of the screen have changed
    ok.push(!calls.includes('camera'));
    openLens();
    drafted = 32;
    press('Starten');
    ok.push(
      calls.filter(c => c === 'camera').length === 1,
      calls.at(-1) === 'calibrate',
      CHECK.lens.step === 'run',
      CAM.screen.inch === 32,
    );
    closeLens();
    openLens();
    // Cancel drops what was set in the guide
    drafted = 40;
    press('Abbrechen');
    ok.push(calls.filter(c => c === 'camera').length === 1, CHECK.lens === null, inch === 32);
    // Values that do not fit the measurement lead back to where they are set
    openLens();
    drafted = 32;
    press('Starten');
    takeLens({ result: 'poor' });
    ok.push(step() === expect('failed', ['Bildschirm prüfen', 'Abbrechen']));
    press('Bildschirm prüfen');
    ok.push(CHECK.lens.step === 'ready');
    closeLens();
    ({ document, showMenu, withCamera, screenDraft } = real);
    CAM.screen = real.screen;
    setScreenCurve = real.curve;
    CAM.pointer = real.pointer;
    CAM.visible = real.visible;
    for (const k of Object.keys(M)) if (!(k in real.M)) delete M[k];
    Object.assign(M, real.M);
    resetMeasure();
    G.camTest = false;
    return ok.every(Boolean);
  }),
);
check(
  'Screen values before the calibration: a draft until Start, unchanged ones keep the measured distortion',
  inGame(() => {
    const real = { M: { ...M }, screenFields },
      keys = ['screen', 'form', 'radius', 'k1'].map(k => 'setup_' + k),
      before = keys.map(k => store(k)),
      control = v => ({ get: () => v, set: x => (v = x), show() {}, setMin() {} }),
      fields = () => ({ screen: control(27), form: control('flach'), radius: control(SETUP.radius) }),
      ok = [];
    let memory, draft;
    screenFields = (_, m) => {
      memory = m;
      return (draft = fields());
    };
    const change = v => {
      draft.screen.set(v);
      memory('setup_screen', v);
      memory('setup_k1', 0);
    };
    Object.assign(M, fields());
    store('setup_k1', -0.1);
    store('setup_screen', 27);
    // Moved and left, moved there and back, changed
    screenDraft();
    change(32);
    ok.push(store('setup_k1') === '-0.1', store('setup_screen') === '27', M.screen.get() === 27);
    const back = screenDraft();
    change(32);
    change(27);
    back.take();
    ok.push(store('setup_k1') === '-0.1');
    const other = screenDraft();
    change(32);
    other.take();
    ok.push(store('setup_k1') === '0', store('setup_screen') === '32', M.screen.get() === 32);
    ({ screenFields } = real);
    for (const k of Object.keys(M)) if (!(k in real.M)) delete M[k];
    Object.assign(M, real.M);
    keys.forEach((k, i) => store(k, before[i] ?? ''));
    return ok.every(Boolean);
  }),
);
/* The camera starts again with other values of the screen, after the table of withScreen in js/camera/camera.js.
   Its start takes a while here, and the player does something meanwhile */
const restartCases = () =>
  inGame(async () => {
    const real = {
        document,
        M: { ...M },
        start: CAM.start,
        pointer: CAM.pointer,
        screen: CAM.screen,
        showMenu,
        beginRun,
        showLens,
        startCamTest,
        waitForCamera,
        offerTrial,
      },
      seen = [],
      value = v => ({ get: () => v }),
      pointer = { stop() {}, check() {}, calibrate: () => seen.push('calibrate'), cancelCalibration() {} },
      settle = async () => {
        for (let i = 0; i < 8; i++) await null;
      };
    let inch = 27,
      finish,
      plugged;
    document = { getElementById: () => ({}), createElement: () => ({}) };
    offerTrial = () => {};
    Object.assign(M, { screen: { get: () => inch }, form: value('flach'), radius: value(1500) });
    CAM.start = () => {
      CAM.screen = screenValues();
      CAM.pointer = pointer;
      seen.push('start');
      return new Promise((yes, no) => (finish = { yes: () => yes(true), no }));
    };
    showMenu = () => {
      closeLens();
      seen.push('menu');
    };
    beginRun = () => seen.push('game');
    showLens = step => seen.push(step);
    startCamTest = first => seen.push('setup ' + first);
    waitForCamera = action => (plugged = action);
    // Before each case the camera runs with the values. The first step changes them
    const play = async (...steps) => {
      seen.length = 0;
      CAM.pointer = pointer;
      CAM.starting = null;
      CAM.screen = screenValues();
      G.camTest = true;
      G.testPage = 'mess';
      G.setupFirst = false;
      CHECK.flash = null;
      inch++;
      for (const step of steps) {
        step();
        await settle();
      }
      return seen.join();
    };
    const yes = () => finish.yes(),
      first = () => {
        G.setupFirst = true;
        finishSetup();
      },
      ok = [
        (await play(runLens, yes)) === 'start,run,calibrate',
        (await play(runLens, closeLens, yes)) === 'start',
        (await play(runLens, runLens, yes)) === 'start,run,calibrate',
        // The latency measurement waits for the camera and takes the place of the calibration
        (await play(runLens, startDelay)) === 'start' && CHECK.flash === null,
        (await play(runLens, startDelay, yes)) === 'start' && CHECK.flash !== null,
        // A double click starts one game and does not lead to the menu
        (await play(first, finishSetup, yes)) === 'start,game',
        // Changed once more meanwhile: the camera starts again before the action
        (await play(runLens, () => inch++, yes, yes)) === 'start,start,run,calibrate',
        (await play(runLens, () => finish.no({ name: 'NotFoundError' }))) === 'start,menu',
      ];
    // Plugged in again: the setup opens, the camera does not run unseen
    seen.length = 0;
    plugged();
    yes();
    await settle();
    ok.push(seen.join() === 'start,setup false');
    ({ document, showMenu, beginRun, showLens, startCamTest, waitForCamera, offerTrial } = real);
    Object.assign(CAM, { start: real.start, pointer: real.pointer, screen: real.screen, starting: null });
    for (const k of Object.keys(M)) if (!(k in real.M)) delete M[k];
    Object.assign(M, real.M);
    resetMeasure();
    G.camTest = G.setupFirst = false;
    return ok.every(Boolean);
  });
check(
  'Setup: every hint has its room, so that nothing jumps when one appears',
  inGame(() => {
    const real = { state: CAM.state, visible: CAM.visible };
    CAM.visible = () => false;
    const hints = Object.keys(MARK_STATES).flatMap(state => {
      CAM.state = state;
      return setupChecks().map(c => c[3]);
    });
    Object.assign(CAM, real);
    return hints.length > 0 && hints.every(text => SETUP_HELP.includes(text));
  }),
);
check(
  'Camera: a lasting low frame rate is reported once during the game',
  inGame(() => {
    startGame('bude');
    CAM.slow = 0;
    CAM.warned = false;
    CAM.fps = CAMERA.slowFps - 5;
    for (let second = 1; second < CAMERA.slowAfter; second++) CAM.watchSpeed();
    const early = G.msg === null;
    CAM.watchSpeed();
    const warned = G.msg !== null && CAM.warned;
    G.msg = null;
    CAM.watchSpeed();
    const once = G.msg === null;
    CAM.fps = CAMERA.slowFps;
    CAM.watchSpeed();
    return early && warned && once && CAM.slow === 0;
  }),
);
check(
  'The first start leads through the setup, later ones straight into the game',
  inGame(() => {
    const real = { beginRun, startCamTest, withCamera, withScreen },
      seen = [];
    withCamera = withScreen = action => action();
    beginRun = () => seen.push('game');
    startCamTest = first => {
      seen.push(first ? 'setup' : 'camera');
      G.camTest = true;
      G.setupFirst = first;
    };
    const { pointer } = CAM,
      calls = [];
    CAM.pointer = { check: on => calls.push('check ' + on), cancelCalibration: () => calls.push('cancel') };
    startRun();
    finishSetup();
    startRun();
    CAM.pointer = pointer;
    // A result of the lens that arrives in the game changes nothing
    CHECK.lens = null;
    takeLens({ result: 'ok', fov: 60, k1: 0, curve: 0 });
    ({ beginRun, startCamTest, withCamera, withScreen } = real);
    return (
      seen.join() === 'setup,game,game' &&
      calls.join() === 'cancel,check false' &&
      CHECK.lens === null &&
      store(SETUP_DONE) === '1' &&
      !G.camTest
    );
  }),
);

check(
  'Trial: starts without the camera, aims after the table in js/ui/input.js, fixed sights, no best results',
  inGame(() => {
    const real = { beginRun, withCamera, aim: CAM.aim },
      calls = [];
    withCamera = () => calls.push('camera');
    beginRun = () => calls.push('game');
    setTrial(true);
    startRun();
    ({ beginRun, withCamera } = real);
    const aims = [null, { x: 0, y: 0 }, { x: W / 2 + 50, y: Hh / 2 - 20 }, { x: W + 300, y: Hh + 9 }].map(at => {
      MOUSE.at = at;
      CAM.update();
      return CAM.aim.sx + ' ' + CAM.aim.sy;
    });
    startGame('bude');
    G.running = true;
    const sight = Object.keys(SIGHTS).find(id => SIGHTS[id].rear);
    Object.assign(G.s, { align: 'ein', sight });
    const fixed = movingParts() === null;
    Object.assign(G.run, { score: 500, shots: [{ hit: true }], times: [], scoreDec: 0 });
    const key = bestKey(G.s.disc, G.s.count, G.s.level, G.s);
    finishRun();
    const inTrial = store(key);
    setTrial(false);
    finishRun();
    const withCam = store(key);
    CAM.aim = real.aim;
    MOUSE.at = null;
    return (
      calls.join() === 'game' &&
      aims.join() === ['0 0', -W / 2 + ' ' + -Hh / 2, '50 -20', W / 2 + ' ' + Hh / 2].join() &&
      fixed &&
      inTrial === null &&
      withCam === '500'
    );
  }),
);

// Row by row after the table of cameraLost in js/camera/camera.js, with a stand-in for the library whose camera can be unplugged
const lostCases = inGame(async () => {
  const real = { CameraPointer, stop: CAM.stop, M: { ...M }, document, showMenu, startCountdown },
    notes = {},
    made = [],
    seen = {},
    timers = [],
    settle = async () => {
      for (let i = 0; i < 20; i++) await null;
    };
  let failure = null,
    menus = 0,
    cameras = 1;
  const realTimer = setTimeout,
    realSave = saveSettings,
    realSetup = startCamTest;
  setTimeout = f => timers.push(f);
  saveSettings = () => {};
  navigator.mediaDevices = { enumerateDevices: async () => Array.from({ length: cameras }, () => ({ kind: 'videoinput' })) };
  // Looks for a camera so many times
  const look = async times => {
    for (; times > 0; times--) {
      for (const f of timers.splice(0)) f();
      await settle();
    }
  };
  for (const k of ['screen', 'radius', 'hfov', 'form', 'exposure', 'smoothing']) M[k] = { get: () => 1 };
  M.pauseList = { focus() {} };
  CAM.stop = function () {
    stopWaiting();
    this.starting = null;
    this.pointer = null;
  };
  document = {
    getElementById: id =>
      (notes[id] ??= { textContent: '', dataset: {}, classList: { toggle() {}, add() {}, remove() {}, contains: () => false } }),
    querySelectorAll: () => [],
    querySelector: () => null,
  };
  showMenu = () => {
    menus++;
    CAM.stop();
    G.running = G.paused = G.camTest = false;
  };
  startCountdown = () => {};
  CameraPointer = {
    MARKS: real.CameraPointer.MARKS,
    LENS: real.CameraPointer.LENS,
    createPointer() {
      const on = {},
        p = {
          on: (event, f) => (on[event] = f),
          start: async () => {
            if (failure === 'unplug') on.ended();
            else if (failure) throw Object.assign(new Error(failure), { name: failure });
          },
          stop() {},
          stats: { inWorker: true },
          unplug: () => on.ended(),
        };
      made.push(p);
      return p;
    },
  };
  const lost = T(CAM_ERRORS.lost),
    begin = async () => {
      startGame('bude');
      G.paused = false;
      G.finale = null;
      CAM.pointer = null;
      failure = null;
      menus = 0;
      cameras = 1;
      for (const id of Object.keys(notes)) notes[id].textContent = '';
      await CAM.start();
    },
    unplug = () => made.at(-1).unplug();

  await begin();
  const run = G.run;
  unplug();
  seen.game = G.running && G.paused && byId('pauseNote').textContent === lost && menus === 0;
  failure = 'NotFoundError';
  setPaused(false);
  await settle();
  seen.stillGone = G.paused && G.running && menus === 0 && byId('pauseNote').textContent === T(CAM_ERRORS.NotFoundError);
  failure = 'unplug';
  setPaused(false);
  await settle();
  seen.goneAgain = G.paused && byId('pauseNote').textContent === lost && CAM.pointer === null;
  failure = null;
  setPaused(false);
  await settle();
  seen.resumed = !G.paused && G.running && G.run === run && byId('pauseNote').textContent === '' && CAM.pointer === made.at(-1);

  await begin();
  const paused = G.run;
  setPaused(true);
  CAM.stop();
  failure = 'NotFoundError';
  store(SETUP_DONE, '1');
  startRun();
  await settle();
  seen.restart = G.running && G.paused && G.run === paused && menus === 0 && byId('pauseNote').textContent === T(CAM_ERRORS.NotFoundError);

  await begin();
  setPaused(true);
  unplug();
  seen.paused = G.paused && byId('pauseNote').textContent === lost;

  await begin();
  G.finale = { text: '', at: 0 };
  unplug();
  seen.finale = !G.paused && G.running && menus === 0;

  await begin();
  G.running = false;
  G.camTest = true;
  unplug();
  seen.setup = menus === 1 && !G.camTest && byId('camError').textContent === lost;

  await begin();
  CAM.stop();
  failure = 'unplug';
  let acted = false;
  await withCamera(() => (acted = true));
  seen.starting = !acted && menus === 1 && byId('camError').textContent === lost;

  // Row by row after the table of waitForCamera
  await begin();
  const before = G.run;
  unplug();
  await look(3);
  cameras = 0;
  await look(3);
  cameras = 1;
  await look(1);
  const early = !G.paused;
  await look(1);
  seen.plugged = !early && !G.paused && G.running && G.run === before && byId('pauseNote').textContent === '';

  await begin();
  setPaused(true);
  unplug();
  cameras = 0;
  await look(2);
  cameras = 1;
  await look(4);
  seen.pluggedPaused = G.paused;

  await begin();
  cameras = 2;
  unplug();
  await look(1);
  cameras = 1;
  await look(4);
  const kept = G.paused;
  cameras = 2;
  await look(2);
  seen.second = kept && !G.paused;

  // The player is in another tab
  await begin();
  unplug();
  cameras = 0;
  await look(2);
  document.hidden = true;
  cameras = 1;
  await look(4);
  setPaused(false);
  await settle();
  const unseen = G.paused;
  document.hidden = false;
  await look(3);
  seen.hidden = unseen && !G.paused;

  // The browser still asks, the player leaves and starts again. The answer to the old question changes nothing
  await begin();
  CAM.stop();
  G.running = false;
  let answer = null;
  failure = null;
  const { createPointer } = CameraPointer;
  CameraPointer.createPointer = () => ({ ...createPointer(), start: () => new Promise((_, no) => (answer = no)) });
  acted = false;
  withCamera(() => (acted = true));
  CAM.stop();
  CameraPointer.createPointer = createPointer;
  await withCamera(() => (acted = 'second'));
  answer(Object.assign(new Error(''), { name: 'NotAllowedError' }));
  await settle();
  seen.twice = acted === 'second' && CAM.pointer !== null && menus === 0 && byId('camError').textContent === '';

  // A start from the menu without a camera
  const without = async name => {
    await begin();
    CAM.stop();
    G.running = false;
    failure = name;
    cameras = 0;
    acted = false;
    await withCamera(() => (acted = true));
    await look(2);
    const waits = !acted;
    failure = null;
    return waits;
  };
  const waits = await without('NotFoundError');
  cameras = 1;
  await look(2);
  seen.menu = waits && acted && byId('camError').textContent === '';

  await without('NotFoundError');
  openPage('ueber');
  await settle();
  cameras = 1;
  await look(3);
  seen.otherPage = !acted && byId('camError').textContent === '';

  await without('NotAllowedError');
  cameras = 1;
  await look(4);
  seen.denied = !acted && byId('camError').textContent === T(CAM_ERRORS.NotAllowedError);

  await begin();
  let opened = null;
  startCamTest = first => (opened = first);
  G.running = false;
  G.camTest = G.setupFirst = true;
  unplug();
  cameras = 0;
  await look(2);
  cameras = 1;
  await look(2);
  seen.setupAgain = opened === true;

  G.setupFirst = false;
  CAM.stop();
  setTimeout = realTimer;
  saveSettings = realSave;
  startCamTest = realSetup;
  G.finale = null;
  G.running = G.paused = false;
  CAM.pointer = null;
  for (const k of Object.keys(M)) if (!(k in real.M)) delete M[k];
  Object.assign(M, real.M);
  CAM.stop = real.stop;
  ({ CameraPointer, document, showMenu, startCountdown } = real);
  return seen;
});
const LOST_CASES = {
  game: 'the game pauses with a message',
  stillGone: 'resuming without a camera keeps the pause and the run',
  goneAgain: 'unplugged again while resuming',
  resumed: 'resuming with a camera continues the same run',
  restart: 'restart without a camera keeps the paused game',
  paused: 'a paused game shows the message too',
  finale: 'the final screen goes on',
  setup: 'the camera setup returns to the menu with a message',
  starting: 'unplugged while the camera starts',
  plugged: 'plugged in again the game goes on without a click',
  pluggedPaused: 'a game paused by the player stays paused',
  second: 'another camera that was there all the time does not count',
  twice: 'a second start does not wait for an old question of the browser',
  hidden: 'in a hidden tab the game waits until the player is back',
  menu: 'a start without a camera continues once there is one',
  otherPage: 'on another page only the message disappears',
  denied: 'without permission nothing is repeated',
  setupAgain: 'the camera setup opens again',
};

/* ---------- Check at the start, case by case after the table in js/camera/camera.js ---------- */
inGame(() => {
  // Pretend a page with the given properties and run the check
  globalThis.offerSetup = (given = {}) => {
    const d = { roundRect: true, media: true, http: false, finePointer: true, cameras: 1, listFails: false, ...given };
    globalThis.CanvasRenderingContext2D = function () {};
    if (d.roundRect) globalThis.CanvasRenderingContext2D.prototype.roundRect = () => {};
    globalThis.location = { protocol: d.http ? 'http:' : 'https:' };
    globalThis.matchMedia = () => ({ matches: d.finePointer });
    const devices = [{ kind: 'audioinput' }, ...Array.from({ length: d.cameras }, () => ({ kind: 'videoinput' }))];
    globalThis.navigator.mediaDevices = d.media
      ? {
          getUserMedia() {},
          enumerateDevices: async () => {
            if (d.listFails) throw new Error('blocked');
            return devices;
          },
        }
      : undefined;
    return supportProblem();
  };
});
const SUPPORT_CASES = [
  ['everything there', {}, () => null],
  ['browser too old', { roundRect: false }, () => SUPPORT.old],
  ['http without a camera interface', { media: false, http: true }, () => SUPPORT.insecure],
  ['no camera interface', { media: false }, () => SUPPORT.noAccess],
  ['no precise pointer', { finePointer: false }, () => SUPPORT.noMouse],
  ['no camera', { cameras: 0 }, () => CAM_ERRORS.NotFoundError],
  ['device list not readable', { listFails: true }, () => null],
  ['too old and without a camera: too old counts', { roundRect: false, cameras: 0 }, () => SUPPORT.old],
];
/* After the table of toggleFullscreen in js/ui/menu.js. The message of the camera stays in every case */
const refuse = () => Promise.reject(new TypeError('refused')),
  allow = () => Promise.resolve();
const FULLSCREEN_CASES = [
  ['entering allowed', { request: allow }, false],
  ['entering refused', { request: refuse }, true],
  ['not known to the browser', {}, true],
  ['left', { inside: true, exit: allow }, false],
  ['leaving refused', { inside: true, exit: refuse }, false],
];
const fullscreenNote = given =>
  inGame(() => {
    const real = { document, note: M.fullscreenNote },
      camera = { textContent: 'no camera' };
    return ({ inside = false, request, exit }) => {
      M.fullscreenNote = { textContent: 'earlier' };
      document = {
        fullscreenElement: inside ? {} : null,
        exitFullscreen: exit,
        documentElement: { requestFullscreen: request },
        getElementById: () => camera,
      };
      return toggleFullscreen().then(() => {
        const said = M.fullscreenNote.textContent;
        clearFullscreenNote();
        const found = {
          refused: said === T(FULLSCREEN_REFUSED),
          empty: said === '',
          cleared: M.fullscreenNote.textContent === '',
          camera: camera.textContent,
        };
        document = real.document;
        M.fullscreenNote = real.note;
        return found;
      });
    };
  })(given);
(async () => {
  const lost = await lostCases;
  check('New screen values: while the camera starts only the newest action waits, closing the guide drops it', await restartCases());
  for (const [name, given, refused] of FULLSCREEN_CASES) {
    const found = await fullscreenNote(given);
    check('Fullscreen: ' + name, (refused ? found.refused : found.empty) && found.cleared && found.camera === 'no camera');
  }
  for (const [key, name] of Object.entries(LOST_CASES)) check('Camera lost: ' + name, lost[key] === true);
  for (const [name, given, expected] of SUPPORT_CASES) {
    const found = await vm.runInContext('offerSetup(' + JSON.stringify(given) + ')', page);
    check('Check at the start: ' + name, found === inGame(expected));
  }
  process.exit(failed ? 1 : 0);
})();

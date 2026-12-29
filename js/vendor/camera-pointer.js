/* camera-pointer 0.2.1, MIT License, Copyright (c) 2026 Maik-0000FF */
var CameraPointer = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/index.js
  var index_exports = {};
  __export(index_exports, {
    DOT_RADIUS: () => DOT_RADIUS,
    LENS: () => LENS,
    MARKS: () => MARKS,
    VERSION: () => VERSION,
    createPointer: () => createPointer
  });

  // src/config.js
  var REFERENCE_WIDTH = 1280;
  var ANSWER_MS = 1e3;
  var CAMERA = {
    width: 1280,
    height: 720,
    fps: 30,
    exposureMs: 8,
    // short enough to keep fast movements sharp
    silentMs: 1e3,
    // without a new image for so long the camera counts as frozen
    fixMs: ANSWER_MS,
    // longest time start() waits for the camera to fix its exposure
    restoreMs: ANSWER_MS,
    // longest time the camera stays on after stop() to get its exposure back, the next start() waits for it
    fov: 70
    // horizontal field of view of a common webcam in degrees, until it is calibrated
  };
  var MARKS = {
    arm: 0.2,
    // length of each arm as a share of the screen side it runs along
    inset: 0.062,
    // distance of the marks from the edge of the screen
    band: 0.022
    // width of an arm
  };
  var IMAGE = {
    searchWidth: 640,
    // width of the reduced image the search works on
    thresholds: [0.5, 0.35, 0.65, 0.8, 0.9],
    // between the darkest and the brightest level
    rangeLow: 0.02,
    rangeHigh: 0.9995,
    // shares of the pixels that define darkest and brightest
    contrastMin: 40,
    // smaller ranges count as an empty picture
    glare: 250,
    // from here a pixel counts as overexposed
    edgeContrast: 24
    // smallest step that counts as an edge
  };
  var TRACK = {
    samples: 14,
    // points along each arm
    ends: [0.3, 0.5, 0.7],
    // points across the end of an arm
    span: [0.04, 0.96],
    // measured part of an arm
    normalStep: 0.02,
    // from an edge to the point that gives its normal, as a share of half the screen width
    reach: [40, 14, 5],
    // search distances, one pass each
    reachFound: [24, 10, 5],
    // the same after a search
    border: 3,
    // points closer to the edge of the image are ignored
    white: 0.5,
    // threshold as a share of the brightest level
    bandMin: 0.5,
    bandMax: 1.7,
    // accepted width of an arm relative to the expected one
    // The next four are pixels of the image as it is, they do not scale with its width
    bandLess: 1,
    bandMore: 1.5,
    // the width may be off by so much in addition
    bandBeyond: 2,
    // so far beyond bandMax the other edge of an arm is looked for
    scanStep: 0.5,
    // between two places where the brightness across an edge is read
    share: 0.5,
    // share of the visible points that must be found
    minPoints: 3,
    // per edge
    outlier: 0.35,
    // allowed distance from the median of an edge as a share of the search distance
    outlierMin: 1.5
  };
  var SEARCH = {
    minArea: 8,
    // smallest extent in the reduced image
    minHeight: 0.5,
    // smallest height as a share of it
    areaRatio: 1.8,
    // allowed deviation of the area from that of a mark
    armRatio: 1.8,
    // allowed deviation of the ratio of the arms
    openMin: 0.95,
    openMax: 2.2,
    // allowed angle between the arms in rad
    probes: [0.25, 0.5, 0.75],
    // where an arm is checked for light
    edgeProbes: [0.1, 0.2, 0.3],
    // the same for marks cut off by the edge of the image
    probeLight: 0.7,
    // light needed there as a share of the threshold
    cornerIn: 2,
    // smallest distance of a cut off mark's corner from the edge of the reduced image
    matchReach: 0.5,
    // allowed distance from the expected place in arm lengths
    maxCandidates: 24,
    maxPairs: 80,
    maxMoves: 6,
    minMarks: 2,
    // needed without any known pose
    roughError: 2,
    // allowed error of a pose from corner points relative to POSE.maxError
    budgetMs: 14,
    // no further attempt starts after this time
    goodError: 1
    // with all marks and at most this error the search stops
  };
  var POSE = {
    rounds: 25,
    maxError: 2.2,
    // largest mean error
    pull: 0.05,
    // weak hold at the start pose
    skewPull: 0.1,
    // weak hold of the row skew at zero
    bendStart: 0.1,
    bendMax: 0.9,
    bendFlat: 1e-6,
    // below this the screen counts as flat in the equations
    bendSmall: 0.03,
    // below this it is reported as flat
    bendRate: 0.15,
    // share of a new estimate of the bend
    bendMarks: 3,
    // marks needed to estimate the bend
    facing: 0.5,
    // cosine of the steepest view of the screen
    recentFor: 3,
    // seconds in which tracking continues from the last pose
    freshFor: 0.5,
    // seconds in which the last pose limits the next one
    rememberFor: 60,
    // seconds in which a single whole mark is enough to resume
    depthJump: 1.4,
    rollJump: 0.5,
    // largest change while the last pose is fresh
    soloDepth: 1.15,
    soloTurn: 0.25,
    soloError: 1.4,
    // stricter limits when only one mark is visible
    rollStep: 0.05
    // from the center to the points that give the roll, as a share of half the screen width
  };
  var BRIGHTNESS = {
    levels: [1, 0.6, 0.36, 0.22, 0.13, 0.08],
    // share of the full luminance
    low: 140,
    // darker marks in the camera image are drawn brighter
    glare: 0.01,
    // share of overexposed pixels that calls for darker marks
    waitFor: 0.4,
    lostFor: 1,
    calmFor: 2,
    avoidFor: 20,
    // seconds
    drawnFor: 0.25,
    // seconds after which marks that are no longer drawn count as hidden
    gamma: 2.2,
    background: 0.4
    // least luminance of the content that keeps an automatic exposure short
  };
  var WORKER = {
    stallMs: 600,
    // a worker that takes longer for one image counts as broken
    firstMs: 3e3
    // the same for the first image, the worker still has to start
  };
  var MOTION = {
    smoothing: 0.6,
    // default amount
    direct: { spring: 120, lead: 0.03, speedCutoff: 8 },
    // 1/s, prediction in s, Hz
    smooth: { spring: 28, lead: 0, speedCutoff: 3 },
    leadSpan: 0.045,
    // the prediction goes on for this long (s) after an image
    cutoff: 2,
    // Hz
    beta: 0.43,
    // Hz per mm/s
    lostAfter: 0.4
  };
  var LENS = {
    minFrames: 12,
    minSpread: 25,
    // degrees between the most different views
    minStep: 4,
    // degrees between two accepted views
    side: 10,
    // from this angle a view counts as being from one side
    minSide: 2,
    // views needed from each side
    minDots: 9,
    maxSpeed: 60,
    // mm/s of the aim, faster images are skipped
    fov: [35, 120],
    k1Max: 0.4,
    maxError: 0.8,
    maxSigma: 1,
    // largest uncertainty of the field of view in degrees
    poseRounds: 12,
    rounds: 15
  };
  var DOTS = {
    radius: 0.011,
    clear: 4,
    // dark surroundings in radii
    ring: 2.6,
    // where the surroundings are checked, in radii
    maxOff: 2.3,
    // accepted distance from the expected place in radii
    minDue: 2,
    good: 0.6,
    // share of the expected dots that must fit
    passes: 3,
    // how often a dot is measured, each time around the place found before
    reachFirst: 2.2,
    // measured surroundings in the first pass in radii, the dot may be next to its expected place
    reach: 1.9,
    // the same in the other passes
    floor: 0.25,
    // from here light counts, between the darkest and the brightest level
    // share of half the width and half the height of the screen
    places: [
      ...[-0.675, 0.675].flatMap((y) => [-0.588, -0.245, 0.245, 0.588].map((x) => [x, y])),
      ...[-0.386, 0.386].flatMap((y) => [-0.823, 0.823].map((x) => [x, y])),
      ...[-0.411, 0, 0.411].map((x) => [x, 0])
    ]
  };
  var SOLVE = {
    step: 0.01,
    // change that shows how the errors react, as a share of the scale
    turn: 0.01,
    // scale of a rotation in rad
    move: 0.01,
    // scale of a shift as a share of half the screen width
    bend: 0.01,
    // scale of the bend
    skew: 1,
    // scale of the row skew in pixels
    fov: 1,
    // scale of the field of view in degrees
    k1: 0.01,
    // scale of the distortion
    pivotMin: 1e-12,
    // smaller ones mean that the equations break down
    damp: 1e-3,
    // damping at the start
    dampLess: 5,
    // divisor after a step that helped
    dampMore: 8,
    // factor after one that did not
    dampMin: 1e-9,
    dampMax: 1e6,
    // from here no further step will help
    gainMin: 1e-7,
    // relative gain that ends the calculation
    probe: [0.05, 1e-3, 1e-3],
    // changes of field of view, distortion and bend that show the uncertainty
    brokenError: 10
    // error of an image without a pose relative to LENS.maxError
  };
  var MM_PER_INCH = 25.4;
  var SECOND = 1e3;
  for (const o of [MARKS, LENS, LENS.fov]) Object.freeze(o);

  // src/detect/image.js
  var median = (list) => [...list].sort((a, b) => a - b)[list.length >> 1];
  function toGray({ data, w, h }) {
    const n = w * h, g = new Uint8Array(n);
    for (let i = 0, p = 0; i < n; i++, p += 4) g[i] = data[p] * 77 + data[p + 1] * 150 + data[p + 2] * 29 >> 8;
    return g;
  }
  function sample(g, w, h, x, y) {
    if (!(x >= 0 && y >= 0 && x < w - 1 && y < h - 1)) return NaN;
    const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, p = j * w + i;
    return (g[p] * (1 - a) + g[p + 1] * a) * (1 - b) + (g[p + w] * (1 - a) + g[p + w + 1] * a) * b;
  }
  function reduce(g, w, h) {
    const step = Math.max(1, Math.round(w / IMAGE.searchWidth)), sw = Math.floor(w / step), sh = Math.floor(h / step), s = new Uint8Array(sw * sh), counts = new Int32Array(256), area = step * step;
    for (let y = 0, p = 0; y < sh; y++)
      for (let x = 0; x < sw; x++, p++) {
        let sum = 0;
        for (let j = 0; j < step; j++) for (let i = 0; i < step; i++) sum += g[(y * step + j) * w + x * step + i];
        s[p] = Math.floor(sum / area);
        counts[s[p]]++;
      }
    const level = (share) => {
      let n = 0, i = 0;
      while (i < 255 && (n += counts[i]) < share * s.length) i++;
      return i;
    }, lo = level(IMAGE.rangeLow), hi = level(IMAGE.rangeHigh);
    let over = 0;
    for (let i = IMAGE.glare; i < counts.length; i++) over += counts[i];
    return {
      s,
      sw,
      sh,
      step,
      lo,
      hi,
      glare: over / s.length,
      state: hi - lo >= IMAGE.contrastMin ? null : hi >= IMAGE.glare ? "bright" : "dark",
      up: (p) => ({ x: (p.x + 0.5) * step - 0.5, y: (p.y + 0.5) * step - 0.5 })
    };
  }
  function brightAreas({ s, sw: w, sh: h }, threshold, least) {
    const label = new Int32Array(w * h), parent = new Int32Array(w * h + 1), root = (i) => {
      while (parent[i] !== i) i = parent[i] = parent[parent[i]];
      return i;
    };
    let next = 1;
    for (let y = 0, p = 0; y < h; y++)
      for (let x = 0; x < w; x++, p++) {
        if (s[p] < threshold) continue;
        const left = x ? label[p - 1] : 0, above = y ? label[p - w] : 0;
        if (left && above && left !== above) {
          const a = root(left), b = root(above);
          label[p] = Math.min(a, b);
          parent[Math.max(a, b)] = label[p];
        } else if (left || above) label[p] = left || above;
        else {
          parent[next] = next;
          label[p] = next++;
        }
      }
    const areas = /* @__PURE__ */ new Map();
    for (let y = 0, p = 0; y < h; y++)
      for (let x = 0; x < w; x++, p++) {
        if (!label[p]) continue;
        const id = root(label[p]);
        let a = areas.get(id);
        if (!a)
          areas.set(
            id,
            a = { n: 0, x0: w, x1: 0, y0: h, y1: 0, best: [Infinity, -Infinity, -Infinity, Infinity], q: [null, null, null, null] }
          );
        a.n++;
        a.x0 = Math.min(a.x0, x);
        a.x1 = Math.max(a.x1, x);
        a.y0 = Math.min(a.y0, y);
        a.y1 = y;
        const sum = x + y, diff = x - y;
        if (sum < a.best[0]) [a.best[0], a.q[0]] = [sum, { x, y }];
        if (diff > a.best[1]) [a.best[1], a.q[1]] = [diff, { x, y }];
        if (sum > a.best[2]) [a.best[2], a.q[2]] = [sum, { x, y }];
        if (diff < a.best[3]) [a.best[3], a.q[3]] = [diff, { x, y }];
      }
    return [...areas.values()].filter((a) => a.x1 - a.x0 >= least && a.y1 - a.y0 >= least * SEARCH.minHeight).map(({ n, x0, x1, y0, y1, q }) => ({ n, q, edge: !x0 || !y0 || x1 === w - 1 || y1 === h - 1 }));
  }

  // src/pose/geometry.js
  var distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  var ratio = (a, b) => a > b ? a / b : b / a;
  var radians = (degrees2) => degrees2 * Math.PI / 180;
  var degrees = (rad) => rad * 180 / Math.PI;
  function rotation([a, b, c]) {
    const angle = Math.hypot(a, b, c);
    if (angle < 1e-9) return [1, -c, b, c, 1, -a, -b, a, 1];
    const x = a / angle, y = b / angle, z = c / angle, s = Math.sin(angle), k = Math.cos(angle), v = 1 - k;
    return [
      k + x * x * v,
      x * y * v - z * s,
      x * z * v + y * s,
      y * x * v + z * s,
      k + y * y * v,
      y * z * v - x * s,
      z * x * v - y * s,
      z * y * v + x * s,
      k + z * z * v
    ];
  }
  function projector(pose, cam, halfWidth) {
    const R = rotation(pose), bend = pose[6] / halfWidth, k1 = cam.k1 || 0;
    return (x, y) => {
      const a = x * bend, flat = Math.abs(a) < 1e-6, X = flat ? x : Math.sin(a) / bend, Z = flat ? -x * a / 2 : -(1 - Math.cos(a)) / bend, z = R[6] * X + R[7] * y + R[8] * Z + pose[5], u = (R[0] * X + R[1] * y + R[2] * Z + pose[3]) / z, v = (R[3] * X + R[4] * y + R[5] * Z + pose[4]) / z, k = 1 + k1 * (u * u + v * v);
      return { x: cam.cx + cam.f * u * k, y: cam.cy + cam.f * v * k };
    };
  }
  function lookAt(pose, cam, halfWidth, p) {
    const u0 = (p.x - cam.cx) / cam.f, v0 = (p.y - cam.cy) / cam.f, k1 = cam.k1 || 0;
    let k = 1;
    if (k1) for (let i = 0; i < 6; i++) k = 1 + k1 * (u0 * u0 + v0 * v0) / (k * k);
    const R = rotation(pose), ray = [u0 / k, v0 / k, 1], turn = (a) => [0, 1, 2].map((i) => R[i] * a[0] + R[3 + i] * a[1] + R[6 + i] * a[2]), o = turn(pose.slice(3, 6)).map((v) => -v), n = turn(ray), length = Math.hypot(...ray);
    if (pose[6] < POSE.bendFlat) {
      const t2 = -o[2] / n[2];
      return t2 > 0 ? { x: o[0] + t2 * n[0], y: o[1] + t2 * n[1], distance: t2 * length } : null;
    }
    const r = halfWidth / pose[6], c = o[2] + r, A = n[0] * n[0] + n[2] * n[2], B = o[0] * n[0] + c * n[2], D = B * B - A * (o[0] * o[0] + c * c - r * r);
    if (D < 0) return null;
    const t = (-B + Math.sqrt(D)) / A;
    return t > 0 ? { x: Math.atan2(o[0] + t * n[0], c + t * n[2]) * r, y: o[1] + t * n[1], distance: t * length } : null;
  }
  var NO_SKEW = [0, 0];
  function skewed(project, cam, [vx, vy]) {
    return (x, y) => {
      const q = project(x, y), k = (q.y - cam.cy) / (2 * cam.cy);
      return { x: q.x + vx * k, y: q.y + vy * k };
    };
  }
  function unskew(p, cam, [vx, vy]) {
    const k = (p.y - cam.cy) / (2 * cam.cy + vy);
    return { x: p.x - vx * k, y: p.y - vy * k };
  }
  function viewAngle(pose) {
    const R = rotation(pose);
    return [degrees(Math.atan2(R[6], R[8])), degrees(Math.atan2(R[7], R[8]))];
  }
  function placeOf(pose) {
    const R = rotation(pose);
    return [0, 1, 2].map((i) => -(R[i] * pose[3] + R[3 + i] * pose[4] + R[6 + i] * pose[5]));
  }
  function standAngle(pose) {
    const [x, y, z] = placeOf(pose);
    return [degrees(Math.atan2(-x, -z)), degrees(Math.atan2(-y, -z))];
  }

  // src/calibrate/dots.js
  var TURNS = Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
  var dotPlaces = (half) => DOTS.places.map(([x, y]) => ({ x: x * half.x, y: y * half.y }));
  var dotRadius = (width, height) => DOTS.radius * Math.min(width, height);
  function findDot({ pose, skew, gray, cam }, half, dot, radius) {
    const w = cam.cx * 2, h = cam.cy * 2, project = skewed(projector(pose, cam, half.x), cam, skew || NO_SKEW), at = project(dot.x, dot.y), r = distance(at, project(dot.x + radius, dot.y));
    if (!(r > 1)) return null;
    let { x: cx, y: cy } = at;
    for (let pass = 0; pass < DOTS.passes; pass++) {
      const reach = r * (pass ? DOTS.reach : DOTS.reachFirst) + 1, x0 = Math.floor(cx - reach), x1 = Math.ceil(cx + reach), y0 = Math.floor(cy - reach), y1 = Math.ceil(cy + reach);
      if (!(x0 >= 0 && y0 >= 0 && x1 < w && y1 < h)) return null;
      let low = 255, peak = 0;
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          low = Math.min(low, gray[y * w + x]);
          peak = Math.max(peak, gray[y * w + x]);
        }
      if (peak - low < IMAGE.edgeContrast) return null;
      const base = low + (peak - low) * DOTS.floor;
      let sum = 0, sx = 0, sy = 0;
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          if (Math.hypot(x - cx, y - cy) > reach) continue;
          const v = Math.max(0, gray[y * w + x] - base);
          sum += v;
          sx += v * x;
          sy += v * y;
        }
      if (!sum) return null;
      cx = sx / sum;
      cy = sy / sum;
    }
    const around = TURNS.map(([a, b]) => sample(gray, w, h, cx + a * r * DOTS.ring, cy + b * r * DOTS.ring) || 0).sort((a, b) => a - b);
    return sample(gray, w, h, cx, cy) - around[around.length - 2] >= IMAGE.edgeContrast ? { x: cx, y: cy } : null;
  }
  function dotOffsets(found, half, dots, radius) {
    const { pose, skew, cam } = found;
    return dots.map((d) => {
      const s = findDot(found, half, d, radius), at = s && lookAt(pose, cam, half.x, skew ? unskew(s, cam, skew) : s);
      return at ? { x: at.x - d.x, y: at.y - d.y } : null;
    });
  }

  // src/pose/solve.js
  function minimize(errors, start, scale, free, rounds, limit = () => {
  }) {
    const cost = (r2) => r2.reduce((sum, v) => sum + v * v, 0), n = free.length;
    let P = [...start], r = errors(P), c = cost(r), damp = SOLVE.damp;
    for (let round = 0; round < rounds; round++) {
      const J = free.map((i) => {
        const q = [...P];
        q[i] += scale[i] * SOLVE.step;
        return errors(q).map((v, k) => (v - r[k]) / SOLVE.step);
      }), A = J.map((a, i) => [
        ...J.map((b, j) => a.reduce((sum, v, k) => sum + v * b[k], 0) * (i === j ? 1 + damp : 1)),
        -a.reduce((sum, v, k) => sum + v * r[k], 0)
      ]);
      for (let i = 0; i < n; i++) {
        let m = i;
        for (let j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[m][i])) m = j;
        [A[i], A[m]] = [A[m], A[i]];
        if (!(Math.abs(A[i][i]) > SOLVE.pivotMin)) return null;
        for (let j = 0; j < n; j++)
          if (j !== i) {
            const f = A[j][i] / A[i][i];
            for (let k = i; k <= n; k++) A[j][k] -= f * A[i][k];
          }
      }
      const next = [...P];
      free.forEach((p, i) => next[p] += A[i][n] / A[i][i] * scale[p]);
      limit(next);
      const e = errors(next), better = cost(e);
      if (better < c) {
        const gain = c - better;
        P = next;
        r = e;
        c = better;
        damp = Math.max(SOLVE.dampMin, damp / SOLVE.dampLess);
        if (gain < SOLVE.gainMin * (1 + c)) break;
      } else {
        damp *= SOLVE.dampMore;
        if (damp > SOLVE.dampMax) break;
      }
    }
    return { values: P, error: Math.sqrt(c / r.length) };
  }
  function solvePose(residuals, { halfWidth, cam, start, bend, rounds = POSE.rounds, skew = null, pull = 0 }) {
    const { turn } = SOLVE, unit = halfWidth * SOLVE.move, scale = [turn, turn, turn, unit, unit, unit, SOLVE.bend, SOLVE.skew, SOLVE.skew], from = [...start.slice(0, 6), bend === null ? start[6] : bend, ...skew || []], free = [0, 1, 2, 3, 4, 5, ...bend === null ? [6] : [], ...skew ? [7, 8] : []], off = (p) => {
      const project = projector(p, cam, halfWidth);
      return residuals(skew ? skewed(project, cam, [p[7], p[8]]) : project);
    }, hold = (p) => [
      ...pull ? [0, 1, 2, 3, 4, 5].map((i) => pull * (p[i] - start[i]) / scale[i]) : [],
      ...skew ? [p[7] * POSE.skewPull, p[8] * POSE.skewPull] : []
    ], fit = minimize(
      (p) => [...off(p), ...hold(p)],
      from,
      scale,
      free,
      rounds,
      (p) => p[6] = Math.min(POSE.bendMax, Math.max(0, p[6]))
    );
    if (!fit || !fit.values.every(Number.isFinite) || !(fit.values[5] > 0)) return null;
    const r = off(fit.values);
    return {
      pose: fit.values.slice(0, 7),
      skew: skew ? fit.values.slice(7) : null,
      error: Math.sqrt(r.reduce((sum, v) => sum + v * v, 0) / r.length)
    };
  }
  var pointResiduals = (pairs) => (project) => pairs.flatMap(({ m, s }) => {
    const q = project(m.x, m.y);
    return [q.x - s.x, q.y - s.y];
  });
  var edgeResiduals = (points) => (project) => points.map((p) => {
    const q = project(p.x, p.y);
    return (q.x - p.px) * p.nx + (q.y - p.py) * p.ny - p.r;
  });

  // src/calibrate/lens.js
  var focalOf = (fov) => 0.5 / Math.tan(radians(fov) / 2);
  function viewSpread(poses) {
    const all = poses.map(viewAngle);
    return Math.max(0, ...all.flatMap((a) => all.map((b) => Math.hypot(a[0] - b[0], a[1] - b[1]))));
  }
  function calibrateLens(frames, halfWidth, bend, w, h, start) {
    const free = bend === 0 ? [0, 1] : [0, 1, 2];
    if (frames.length < LENS.minFrames) return { result: "few" };
    if (viewSpread(frames.map((f) => f.pose)) < LENS.minSpread) return { result: "flat" };
    const camOf = ([fov2, k12]) => ({ f: focalOf(fov2) * w, cx: w / 2, cy: h / 2, k1: k12 });
    let broken;
    const errors = (values) => {
      const cam = camOf(values), curve2 = values[2];
      return frames.flatMap(({ pose, pairs }) => {
        const residuals = pointResiduals(pairs), fit2 = solvePose(residuals, { halfWidth, cam, start: pose, bend: curve2, rounds: LENS.poseRounds, skew: NO_SKEW });
        if (fit2) return residuals(skewed(projector(fit2.pose, cam, halfWidth), cam, fit2.skew));
        broken = true;
        return pairs.flatMap(() => [LENS.maxError * SOLVE.brokenError, LENS.maxError * SOLVE.brokenError]);
      });
    };
    const fit = minimize(
      errors,
      [start.fov, start.k1, bend],
      [SOLVE.fov, SOLVE.k1, SOLVE.bend],
      free,
      LENS.rounds,
      (v) => v[2] = Math.min(POSE.bendMax, Math.max(0, v[2]))
    );
    broken = false;
    if (fit) errors(fit.values);
    if (!fit || broken) return { result: "failed" };
    const [fov, k1, curve] = fit.values, { error } = fit;
    if (!(fov > LENS.fov[0] && fov < LENS.fov[1] && Math.abs(k1) < LENS.k1Max)) return { result: "failed" };
    if (error > LENS.maxError * w / REFERENCE_WIDTH) return { result: "poor", error };
    const sigma = uncertainty(errors, fit.values, free, free.length + frames.length * 8);
    return { result: sigma < LENS.maxSigma ? "ok" : "vague", fov, k1, bend: curve, sigma, error };
  }
  function uncertainty(errors, values, free, unknowns) {
    const at = errors(values), slopes = free.map((i) => errors(values.map((v, j) => j === i ? v + SOLVE.probe[i] : v)).map((v, n) => (v - at[n]) / SOLVE.probe[i])), dot = (x, y) => x.reduce((sum, v, i) => sum + v * y[i], 0), variance = dot(at, at) / Math.max(1, at.length - unknowns), others = [];
    for (const s of slopes.slice(1)) others.push(others.reduce((r, o) => r.map((v, i) => v - dot(r, o) / dot(o, o) * o[i]), s));
    const own = others.reduce((r, o) => r.map((v, i) => v - dot(r, o) / dot(o, o) * o[i]), slopes[0]);
    return Math.sqrt(variance / dot(own, own));
  }

  // src/calibrate/session.js
  var SIDES = ["left", "right", "above", "below"];
  function sideOf([across, up]) {
    if (Math.max(Math.abs(across), Math.abs(up)) < LENS.side) return null;
    return Math.abs(across) > Math.abs(up) ? across > 0 ? "left" : "right" : up > 0 ? "above" : "below";
  }
  var LensSession = class {
    constructor() {
      this.frames = [];
      this.sides = Object.fromEntries(SIDES.map((s) => [s, 0]));
      this.side = null;
      this.last = null;
    }
    // The camera is not seen any more
    pause() {
      this.side = this.last = null;
    }
    // Sides that still need images
    get missing() {
      return SIDES.filter((s) => this.sides[s] < LENS.minSide);
    }
    get progress() {
      return { frames: this.frames.length, needed: LENS.minFrames, sides: { ...this.sides }, missing: this.missing, side: this.side };
    }
    // found: result of the detection, aim: the point aimed at. now in ms. Returns the result of calibrateLens once there is enough
    add(found, aim, { half, bend, radius, mmPerPixel, start }, now) {
      const before = this.last;
      this.last = found && aim ? { x: aim.x, y: aim.y, at: now } : null;
      this.side = found ? sideOf(standAngle(found.pose)) : null;
      if (!before || !this.last) return null;
      const speed = Math.hypot(aim.x - before.x, aim.y - before.y) * mmPerPixel / ((now - before.at) / SECOND);
      if (!(speed <= LENS.maxSpeed)) return null;
      const view = viewAngle(found.pose);
      if (this.frames.some((f) => Math.hypot(f.view[0] - view[0], f.view[1] - view[1]) < LENS.minStep)) return null;
      const pairs = dotPlaces(half).map((m) => ({ m, s: findDot(found, half, m, radius) })).filter((p) => p.s);
      if (pairs.length < LENS.minDots) return null;
      this.frames.push({ pose: found.pose, pairs, view });
      if (this.side) this.sides[this.side]++;
      if (this.frames.length < LENS.minFrames || this.missing.length) return null;
      return calibrateLens(this.frames, half.x, bend, found.cam.cx * 2, found.cam.cy * 2, start);
    }
  };

  // src/camera/exposure.js
  var STEPS_PER_MS = 10;
  var AUTOMATIC = "continuous";
  var MANUAL = "manual";
  var ROUNDING = 2;
  var timeFor = (range, ms) => Math.min(range.max, Math.max(range.min, ms * STEPS_PER_MS));
  var isTime = (range, time, set) => Math.abs(time - set) <= Math.max(ROUNDING, range.step || 0);
  function exposureOf(track, ms) {
    const { exposureMode, exposureTime } = track.getSettings ? track.getSettings() : {}, { exposureMode: modes = [], exposureTime: range } = track.getCapabilities && track.getCapabilities() || {};
    if (!exposureMode) return range && modes.includes(MANUAL) && modes.includes(AUTOMATIC) ? { exposureMode: AUTOMATIC } : null;
    const left = exposureMode === MANUAL && range && isTime(range, exposureTime, timeFor(range, ms)) && modes.includes(AUTOMATIC);
    return left ? { exposureMode: AUTOMATIC } : { exposureMode, exposureTime };
  }
  async function restoreExposure(track, before) {
    if (!before) return;
    const { exposureMode, exposureTime } = before;
    try {
      await track.applyConstraints({ advanced: [{ exposureMode, ...exposureMode === MANUAL && exposureTime ? { exposureTime } : {} }] });
    } catch {
    }
  }
  async function fixExposure(track, ms, wanted = () => true) {
    const can = track.getCapabilities ? track.getCapabilities() : {}, range = can.exposureTime;
    if (!can.exposureMode || !can.exposureMode.includes(MANUAL) || !range) return { result: "unsupported" };
    const before = exposureOf(track, ms), refused = async () => {
      if (wanted()) await restoreExposure(track, before);
      return { result: "refused" };
    };
    const time = timeFor(range, ms);
    try {
      await track.applyConstraints({ advanced: [{ exposureMode: MANUAL }] });
      if (!wanted()) return refused();
      await track.applyConstraints({ advanced: [{ exposureMode: MANUAL, exposureTime: time }] });
    } catch {
      return refused();
    }
    const now = track.getSettings(), applied = now.exposureMode === MANUAL && isTime(range, now.exposureTime, time);
    return applied ? { result: "fixed", ms: now.exposureTime / STEPS_PER_MS } : refused();
  }

  // src/camera/pixels.js
  function pixelReader(makeCanvas) {
    let ctx = null;
    return (source, w, h) => {
      if (!ctx || ctx.canvas.width !== w || ctx.canvas.height !== h) {
        const canvas = makeCanvas();
        canvas.width = w;
        canvas.height = h;
        ctx = canvas.getContext("2d", { willReadFrequently: true });
      }
      ctx.drawImage(source, 0, 0);
      return { data: ctx.getImageData(0, 0, w, h).data, w, h };
    };
  }

  // src/camera/camera.js
  var stopTracks = (stream) => stream.getTracks().forEach((t) => t.stop());
  var releasing = null;
  var Camera = class {
    constructor({ deviceId, exposureMs = CAMERA.exposureMs } = {}) {
      this.deviceId = deviceId;
      this.exposureMs = exposureMs;
      this.video = this.stream = this.read = null;
      this.exposure = "auto";
      this.before = null;
      this.run = 0;
    }
    /* onImage(image, now) is called for every new image. image.pixels() reads it at once, which blocks the page for some milliseconds,
       image.bitmap() returns a promise of an ImageBitmap that a worker can read instead.
       onOpen() is called once the camera is on and its first image is awaited.
       Situation                                               start()      Afterwards
       camera delivers                                         resolves     onImage for every image
       no camera, no permission, video does not play           rejects      camera off
       camera is on but delivers no image                      may wait     camera on, onOpen was called
       camera does not answer to the exposure setting          resolves     as usual, after CAMERA.fixMs, see fix()
       stop() before start() is done                           resolves     camera off, also when a later step fails
       stop() and a new start() while the first one waits      resolves     only the camera of the new start is on
       start() right after stop()                              resolves     as usual, at most CAMERA.restoreMs after the last stop()
       camera unplugged or permission withdrawn, also while    resolves     camera off, onEnd once
       it starts */
    async start(onImage, onEnd = () => {
    }, onOpen = () => {
    }) {
      const run = ++this.run, current = () => run === this.run;
      try {
        if (!navigator.mediaDevices?.getUserMedia)
          throw Object.assign(new Error("camera-pointer: the browser gives no camera, the page needs https or localhost"), {
            name: "NotSupportedError"
          });
        while (releasing) await releasing;
        if (!current()) return;
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            width: { ideal: CAMERA.width },
            height: { ideal: CAMERA.height },
            frameRate: { ideal: CAMERA.fps },
            ...this.deviceId ? { deviceId: { exact: this.deviceId } } : {}
          }
        });
        if (!current()) {
          stopTracks(stream);
          return;
        }
        this.stream = stream;
        const [track] = stream.getVideoTracks();
        track.addEventListener("ended", () => {
          if (!current()) return;
          this.stop();
          onEnd();
        });
        if (this.exposureMs) {
          this.before = exposureOf(track, this.exposureMs);
          await this.fix(track, current);
          if (!current()) return;
        }
        const v = this.video = document.createElement("video");
        v.muted = v.playsInline = true;
        v.srcObject = stream;
        v.style.cssText = "position:fixed;left:0;top:0;width:2px;height:2px;opacity:0.01;pointer-events:none";
        document.body.append(v);
        onOpen();
        await v.play();
        if (current()) this.watch(run, onImage);
      } catch (e) {
        if (!current()) return;
        this.stop();
        throw e;
      }
    }
    /* Fixes the exposure, but waits for CAMERA.fixMs at most. current: false once the camera was stopped
       The camera answers                 exposure                              stop() sets it back, trying for CAMERA.restoreMs at most
       in time, fixed                     'fixed'                               yes
       in time, refused or unsupported    'auto'                                no, fixExposure has done it
       too late, fixed                    'auto' at first, then 'fixed'         yes
       too late, refused                  'auto'                                until the answer, afterwards no, as above
       never                              'auto'                                yes, it may still have taken the setting
       after stop()                       'auto', a new start is not touched    has tried it already */
    async fix(track, current) {
      let limit;
      const late = new Promise((done) => limit = setTimeout(done, CAMERA.fixMs)), fixed = fixExposure(track, this.exposureMs, current).then(({ result }) => {
        if (!current()) return;
        this.exposure = result === "fixed" ? "fixed" : "auto";
        if (result !== "fixed") this.before = null;
      });
      try {
        await Promise.race([fixed, late]);
      } finally {
        clearTimeout(limit);
      }
    }
    watch(run, onImage) {
      const v = this.video, next = () => {
        if (run !== this.run) return;
        this.watch(run, onImage);
        onImage(this, performance.now());
      };
      if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(next);
      else {
        const seen = v.currentTime, look = () => run !== this.run ? void 0 : v.currentTime === seen ? requestAnimationFrame(look) : next();
        requestAnimationFrame(look);
      }
    }
    pixels() {
      this.read ??= pixelReader(() => document.createElement("canvas"));
      return this.read(this.video, this.video.videoWidth, this.video.videoHeight);
    }
    bitmap() {
      return createImageBitmap(this.video);
    }
    stop() {
      this.run++;
      this.release();
    }
    // Gives the camera back the exposure it had
    async restore() {
      const { stream, before } = this;
      if (stream && before) await restoreExposure(stream.getVideoTracks()[0], before);
    }
    release() {
      const { stream } = this;
      if (stream && this.before) {
        const late = new Promise((done) => setTimeout(done, CAMERA.restoreMs));
        const off = Promise.race([this.restore(), late]).then(() => stopTracks(stream)), all = Promise.all([releasing, off]).then(() => {
          if (releasing === all) releasing = null;
        });
        releasing = all;
      } else if (stream) stopTracks(stream);
      if (this.video) this.video.remove();
      this.stream = this.video = this.before = null;
      this.exposure = "auto";
    }
  };

  // src/detect/brightness.js
  var BrightnessControl = class {
    constructor() {
      this.reset();
    }
    reset() {
      this.step = 0;
      this.changedAt = this.okAt = -Infinity;
      this.okSince = null;
      this.avoidUntil = BRIGHTNESS.levels.map(() => -Infinity);
    }
    get level() {
      return BRIGHTNESS.levels[this.step];
    }
    // Marks that are not drawn cannot be found: keep the level, and count the time without them anew. now in ms
    rest(now) {
      this.okAt = now / SECOND;
      this.okSince = null;
    }
    // now in ms
    update(state, light, glare, now) {
      const K = BRIGHTNESS, last = K.levels.length - 1, s = now / SECOND;
      let next = this.step;
      if (this.okAt === -Infinity) this.okAt = s;
      if (state === "ok") {
        this.okAt = s;
        if (this.okSince === null) this.okSince = s;
        const dim = light !== null && light < K.low, calm = s - Math.max(this.okSince, this.changedAt) > K.calmFor;
        if (this.step > 0 && (dim || calm && s > this.avoidUntil[this.step - 1])) next--;
      } else {
        this.okSince = null;
        if (s - this.okAt > K.lostFor) {
          if (state === "bright" || glare > K.glare) next = next === last ? 0 : next + 1;
          else next = next === 0 ? last : next - 1;
        }
      }
      if (next === this.step || s - this.changedAt <= K.waitFor) return;
      if (state !== "ok" && next === this.step + 1) this.avoidUntil[this.step] = s + K.avoidFor;
      this.step = next;
      this.changedAt = s;
    }
  };
  var grayValue = (level) => Math.round(255 * level ** (1 / BRIGHTNESS.gamma));
  function grayOf(level) {
    const v = grayValue(level);
    return `rgb(${v}, ${v}, ${v})`;
  }

  // src/detect/answer.js
  function answer(finder, image, layout, now, wantGray) {
    const startedAt = performance.now(), found = finder.detect(image, layout, now);
    if (found && !wantGray) delete found.gray;
    return {
      found,
      state: finder.state,
      light: finder.light,
      glare: finder.glare,
      bend: finder.bendNow(),
      ms: performance.now() - startedAt
    };
  }

  // src/detect/edges.js
  var EDGES = 4;
  var [ACROSS, DOWN, END_ACROSS, END_DOWN] = [0, 1, 2, 3];
  var STEP = TRACK.scanStep;
  var OUTER = [ACROSS, DOWN];
  var ENDS = [END_ACROSS, END_DOWN];
  function edgePoints(marks) {
    const [from, to] = TRACK.span, along = Array.from({ length: TRACK.samples }, (_, i) => from + (to - from) * i / (TRACK.samples - 1));
    return marks.flatMap((m, k) => [
      ...along.map((t) => ({ group: k * EDGES + ACROSS, end: false, x: m.x - m.sx * m.ax * t, y: m.y, ox: 0, oy: m.sy })),
      ...along.map((t) => ({ group: k * EDGES + DOWN, end: false, x: m.x, y: m.y - m.sy * m.ay * t, ox: m.sx, oy: 0 })),
      ...TRACK.ends.map((t) => ({
        group: k * EDGES + END_ACROSS,
        end: true,
        x: m.x - m.sx * m.ax,
        y: m.y - m.sy * m.band * t,
        ox: -m.sx,
        oy: 0
      })),
      ...TRACK.ends.map((t) => ({
        group: k * EDGES + END_DOWN,
        end: true,
        x: m.x - m.sx * m.band * t,
        y: m.y - m.sy * m.ay,
        ox: 0,
        oy: -m.sy
      }))
    ]);
  }
  function edgeOffset(at, reach, band, white, end) {
    let best = null;
    for (let r = reach, before = at(reach + STEP); r >= -reach; r -= STEP) {
      const v = at(r);
      if (v >= white && before < white) {
        const q = refine(at, r, band, end);
        if (q !== null && (best === null || Math.abs(q) < Math.abs(best))) best = q;
      }
      before = v;
    }
    return best;
  }
  function refine(at, r, band, end) {
    let low = 256, peak = at(r);
    for (let q2 = r + STEP; q2 <= r + band; q2 += STEP) low = Math.min(low, at(q2) || 0);
    for (let q2 = r - STEP; q2 >= r - band; q2 -= STEP) peak = Math.max(peak, at(q2) || 0);
    if (peak - low < IMAGE.edgeContrast) return null;
    const half = (peak + low) / 2;
    let q = r + band, outer = at(q);
    while (q > r - band) {
      const inner = at(q - STEP);
      if (inner >= half && outer < half) {
        q -= STEP * (half - outer) / (inner - outer);
        break;
      }
      q -= STEP;
      outer = inner;
    }
    if (end) return q;
    let e = q - STEP;
    while (e > q - band * TRACK.bandMax - TRACK.bandBeyond && at(e) >= half) e -= STEP;
    const width = q - e;
    return width > band * TRACK.bandMin - TRACK.bandLess && width < band * TRACK.bandMax + TRACK.bandMore ? q : null;
  }

  // src/detect/layout.js
  function layoutMarks(width, height) {
    const short = Math.min(width, height), X = width / 2 - MARKS.inset * short, Y = height / 2 - MARKS.inset * short, ax = 2 * X * MARKS.arm, ay = 2 * Y * MARKS.arm, band = MARKS.band * short;
    return [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1]
    ].map(([sx, sy]) => {
      const x = sx * X, y = sy * Y;
      return {
        sx,
        sy,
        x,
        y,
        ax,
        ay,
        band,
        points: [
          { x, y },
          { x: x - sx * ax, y },
          { x, y: y - sy * ay }
        ]
      };
    });
  }
  function armBoxes(m, grow = 0) {
    return [
      { x: m.x - m.sx * m.ax / 2, y: m.y - m.sy * m.band / 2, hx: m.ax / 2 + grow, hy: m.band / 2 + grow },
      { x: m.x - m.sx * m.band / 2, y: m.y - m.sy * m.ay / 2, hx: m.band / 2 + grow, hy: m.ay / 2 + grow }
    ];
  }

  // src/detect/finder.js
  var PLACES = [
    [0, 1, 3],
    [1, 0, 2],
    [2, 3, 1],
    [3, 2, 0]
  ];
  var MarkFinder = class {
    constructor() {
      this.key = "";
      this.state = "none";
      this.glare = 0;
      this.light = null;
      this.level = 0;
      this.spin = 0;
      this.reset();
    }
    reset() {
      this.pose = this.older = this.bend = this.skew = null;
      this.guess = null;
      this.lastAt = -Infinity;
      this.white = 255;
      this.fresh = this.recent = false;
    }
    /* image: { data (RGBA), w, h }. now: time in ms
       layout: { marks, half: { x, y }, focal (focal length per image width), k1, bend or null to estimate it, key }
       Returns { pose, skew, error, count, light, gray, cam } or null, see state */
    detect(image, layout, now) {
      const { w, h } = image;
      this.g = toGray(image);
      this.w = w;
      this.h = h;
      this.layout = layout;
      this.cam = { f: layout.focal * w, cx: w / 2, cy: h / 2, k1: layout.k1 || 0 };
      this.unit = w / REFERENCE_WIDTH;
      this.startedAt = performance.now();
      if (layout.key !== this.key) {
        this.reset();
        this.key = layout.key;
      }
      const age = (now - this.lastAt) / SECOND, known = this.pose !== null && age < POSE.rememberFor;
      this.fresh = known && age < POSE.freshFor;
      this.recent = known && age < POSE.recentFor;
      let hit = null;
      if (this.recent) {
        const ahead = this.older ? this.pose.map((v, i) => i < 6 ? 2 * v - this.older[i] : v) : this.pose;
        hit = this.track(ahead, TRACK.reach, this.skewNow()) || this.older && this.track(this.pose, TRACK.reach, this.skewNow());
      }
      if (!hit) hit = this.search(known);
      if (!hit) {
        if (!known) this.pose = null;
        this.older = null;
        return null;
      }
      this.guess = hit.pose[6];
      hit = this.learnBend(hit);
      this.older = this.fresh ? this.pose : null;
      this.pose = hit.pose;
      this.skew = hit.skew;
      this.lastAt = now;
      this.state = "ok";
      this.light = this.brightness(hit);
      if (this.light !== null) this.white = Math.min(this.white, this.light);
      return { pose: hit.pose, skew: hit.skew, error: hit.error, count: hit.count, light: this.light, gray: this.g, cam: this.cam };
    }
    skewNow() {
      return this.fresh ? this.skew : null;
    }
    late() {
      return performance.now() - this.startedAt > SEARCH.budgetMs;
    }
    bendNow() {
      const { bend } = this.layout;
      return bend ?? this.bend ?? this.guess ?? POSE.bendStart;
    }
    solve(residuals, start, bend, skew, pull = 0) {
      return solvePose(residuals, { halfWidth: this.layout.half.x, cam: this.cam, start, bend, skew, pull });
    }
    project(pose, skew) {
      return skewed(projector(pose, this.cam, this.layout.half.x), this.cam, skew || NO_SKEW);
    }
    // Without a known curve it is estimated from all marks and smoothed
    learnBend(hit) {
      if (this.layout.bend !== null || hit.count < POSE.bendMarks) return hit;
      const residuals = edgeResiduals(hit.points), free = this.solve(residuals, hit.pose, null, hit.skew, POSE.pull);
      if (!free) return hit;
      this.bend = this.bend === null ? free.pose[6] : this.bend + (free.pose[6] - this.bend) * POSE.bendRate;
      const fit = this.solve(residuals, free.pose, this.bend, hit.skew, POSE.pull);
      return fit ? { ...hit, ...fit } : hit;
    }
    // Brightness of the marks in the image, measured in the middle of their arms
    brightness({ pose, skew }) {
      const project = this.project(pose, skew), seen = this.layout.marks.flatMap((m) => armBoxes(m)).map((b) => project(b.x, b.y)).map((p) => sample(this.g, this.w, this.h, p.x, p.y)).filter((v) => !Number.isNaN(v));
      return seen.length ? median(seen) : null;
    }
    // Measures the edges around the expected pose with shorter and shorter distances. null when the result is not convincing
    track(guess, reaches, skew) {
      const { marks, half } = this.layout, { g, w, h } = this, all = edgePoints(marks), step = half.x * TRACK.normalStep, band = marks[0].band, groups = marks.length * EDGES, inImage = (p) => p.x > TRACK.border && p.y > TRACK.border && p.x < w - TRACK.border - 1 && p.y < h - TRACK.border - 1;
      let fit = { pose: guess, skew }, points = [], inside = [];
      for (const [pass, distanceNow] of reaches.entries()) {
        const project = this.project(fit.pose, fit.skew), seen = Array.from({ length: groups }, () => []), reach = distanceNow * this.unit;
        inside = new Array(groups).fill(0);
        for (const s of all) {
          if (s.end && !pass && reaches === TRACK.reach) continue;
          const a = project(s.x, s.y);
          if (!inImage(a)) continue;
          const o = project(s.x + s.ox * step, s.y + s.oy * step), b = project(s.x - s.ox * band, s.y - s.oy * band), l = distance(a, o), nx = (o.x - a.x) / l, ny = (o.y - a.y) / l;
          inside[s.group]++;
          const r = edgeOffset(
            (d) => sample(g, w, h, a.x + nx * d, a.y + ny * d),
            reach,
            Math.max(2, distance(a, b)),
            this.white * TRACK.white,
            s.end
          );
          if (r !== null) seen[s.group].push({ x: s.x, y: s.y, px: a.x, py: a.y, nx, ny, r });
        }
        points = seen.map((list, i) => {
          if (!list.length || list.length < Math.min(TRACK.minPoints, inside[i]) || list.length < inside[i] * TRACK.share) return [];
          const middle = median(list.map((p) => p.r));
          return list.filter((p) => Math.abs(p.r - middle) < Math.max(TRACK.outlierMin, reach * TRACK.outlier));
        });
        if (!OUTER.every((e) => points.some((list, i) => i % EDGES === e && list.length))) return null;
        const rows = new Set(points.flatMap((list, i) => list.length ? [marks[Math.floor(i / EDGES)].sy] : []));
        fit = this.solve(edgeResiduals(points.flat()), fit.pose, this.bendNow(), rows.size > 1 ? fit.skew || NO_SKEW : null, POSE.pull);
        if (!fit) return null;
      }
      const has = (i) => points[i].length > 0, due = (i) => inside[i] > 0, found = marks.map((_, k) => OUTER.every((e) => has(k * EDGES + e)) && ENDS.every((e) => !due(k * EDGES + e) || has(k * EDGES + e))), count = found.filter(Boolean).length, missing = found.filter(
        (f, k) => !f && OUTER.every((e) => inside[k * EDGES + e] === TRACK.samples) && ENDS.every((e) => inside[k * EDGES + e] === TRACK.ends.length)
      ).length, alone = count === 1 && ENDS.every((e) => has(found.indexOf(true) * EDGES + e));
      if (fit.error >= POSE.maxError * this.unit || missing > count / 2 || !(count > 1 || alone)) return null;
      if (!this.plausible(fit.pose) || count === 1 && !this.plausibleAlone(fit)) return null;
      return { ...fit, count, points: points.flat() };
    }
    // Can the camera stand like this? Shortly after the last pose, depth and roll can only change a little
    plausible(pose) {
      if (rotation(pose)[8] < POSE.facing) return false;
      return !this.fresh || ratio(pose[5], this.pose[5]) < POSE.depthJump && Math.abs(pose[2] - this.pose[2]) < POSE.rollJump;
    }
    // A single mark fixes the pose only weakly
    plausibleAlone({ pose, error }) {
      if (error > POSE.soloError * this.unit) return false;
      return !this.fresh || ratio(pose[5], this.pose[5]) < POSE.soloDepth && Math.hypot(pose[0] - this.pose[0], pose[1] - this.pose[1]) < POSE.soloTurn;
    }
    // Search in the whole image. Only two thresholds per image, the last good one and one of the others in turn: more would cost camera images
    search(known) {
      const all = IMAGE.thresholds, small = reduce(this.g, this.w, this.h);
      this.glare = small.glare;
      this.state = small.state || "none";
      if (small.state) return null;
      this.white = small.hi;
      this.spin = this.spin % (all.length - 1) + 1;
      let most = 0;
      for (const i of [this.level, (this.level + this.spin) % all.length]) {
        const found = this.candidates(small, all[i]), hit = this.match(found, known);
        if (hit) {
          this.level = i;
          return hit;
        }
        most = Math.max(most, found.filter((c) => !c.edge).length);
      }
      if (most === 1) this.state = "cut";
      return null;
    }
    // L-shaped bright areas. kind: index of the mark, arm: length of the horizontal arm. With a recent pose also those cut off by the image (edge)
    candidates(small, share) {
      const { marks } = this.layout, { ax, ay, band } = marks[0], { s, sw, sh, step } = small, threshold = small.lo + (small.hi - small.lo) * share, project = this.recent ? this.project(this.pose, null) : null, lit = (c, p, o, b, probes) => {
        const l = distance(o, c);
        return probes.every(
          (t) => sample(s, sw, sh, c.x + (p.x - c.x) * t + (o.x - c.x) / l * (b / 2), c.y + (p.y - c.y) * t + (o.y - c.y) / l * (b / 2)) >= threshold * SEARCH.probeLight
        );
      }, found = [];
      for (const a of brightAreas(small, threshold, SEARCH.minArea)) {
        if (a.edge && !this.recent) continue;
        PLACES.forEach((place, kind) => {
          let [c, e, f] = place.map((i) => a.q[i]);
          if (a.edge) {
            if (c.x < SEARCH.cornerIn || c.y < SEARCH.cornerIn || c.x >= sw - SEARCH.cornerIn || c.y >= sh - SEARCH.cornerIn) return;
            const [corner, across, down] = marks[kind].points.map((p) => project(p.x, p.y)), to = (p) => ({ x: c.x + (p.x - corner.x) / step, y: c.y + (p.y - corner.y) / step });
            e = to(across);
            f = to(down);
          }
          const lu = distance(c, e), lv = distance(c, f);
          if (!lu || !lv || ratio(lu / lv, ax / ay) > SEARCH.armRatio) return;
          const open = Math.acos(((e.x - c.x) * (f.x - c.x) + (e.y - c.y) * (f.y - c.y)) / (lu * lv)), b = Math.max(1, lu * band / ax), whole = (lu + lv - b) * b;
          if (!(open > SEARCH.openMin && open < SEARCH.openMax) || (a.edge ? a.n > whole * SEARCH.areaRatio : ratio(a.n, whole) > SEARCH.areaRatio))
            return;
          const probes = a.edge ? SEARCH.edgeProbes : SEARCH.probes;
          if (!lit(c, e, f, b, probes) || !lit(c, f, e, b, probes)) return;
          found.push({ kind, edge: a.edge, points: [c, e, f].map(small.up), arm: lu * step });
        });
      }
      return found.sort((a, b) => a.edge - b.edge).slice(0, SEARCH.maxCandidates);
    }
    // Two different marks give a pose without prior knowledge and go first. With a known pose a single one is enough
    match(found, known) {
      const { guess } = this, hit = this.combine(found.filter((c) => !c.edge));
      this.guess = guess;
      if (hit || !known) return hit;
      for (const [i, c] of found.slice(0, SEARCH.maxMoves).entries()) {
        if (i && this.late()) return null;
        const moved = this.relocate(c);
        if (moved) return moved;
      }
      return null;
    }
    pairs(c) {
      return this.layout.marks[c.kind].points.map((m, i) => ({ m, s: c.points[i] }));
    }
    // Moves the last pose so that the mark fits, then measures exactly
    relocate(c) {
      const P = [...this.pose], [corner, across] = this.layout.marks[c.kind].points, place = (p) => this.project(P, null)(p.x, p.y);
      if (!c.edge && !this.fresh) P[5] *= distance(place(corner), place(across)) / c.arm;
      const R = rotation(P), at = place(corner), z = R[6] * corner.x + R[7] * corner.y + P[5];
      P[3] += (c.points[0].x - at.x) * z / this.cam.f;
      P[4] += (c.points[0].y - at.y) * z / this.cam.f;
      const fit = c.edge ? null : this.solve(pointResiduals(this.pairs(c)), P, this.bendNow(), null);
      return this.track(fit ? fit.pose : P, TRACK.reachFound, null);
    }
    // Pose from two different marks. The others join when they are where the pose expects them
    combine(found) {
      const { marks } = this.layout, limit = POSE.maxError * this.unit, { guess } = this, unknown = this.layout.bend === null && this.bend === null;
      let best = null, tries = 0;
      for (const a of found)
        for (const b of found) {
          if (a.kind >= b.kind || ratio(a.arm, b.arm) > SEARCH.armRatio || ++tries > SEARCH.maxPairs) continue;
          if (tries > 1 && this.late()) return best;
          this.guess = guess;
          const used = [a, b], across = marks[a.kind].sy !== marks[b.kind].sy;
          let fit = this.solve(pointResiduals(used.flatMap((c) => this.pairs(c))), this.roughPose(a), this.bendNow(), across ? NO_SKEW : null);
          if (!fit || fit.error > limit * SEARCH.roughError) continue;
          const project = this.project(fit.pose, fit.skew);
          marks.forEach((m, kind) => {
            if (kind === a.kind || kind === b.kind) return;
            const at = project(m.x, m.y), near = found.filter((c) => c.kind === kind && distance(c.points[0], at) < a.arm * SEARCH.matchReach);
            if (near.length) used.push(near.reduce((p, q) => distance(q.points[0], at) < distance(p.points[0], at) ? q : p));
          });
          if (used.length > 2)
            fit = this.solve(pointResiduals(used.flatMap((c) => this.pairs(c))), fit.pose, this.bendNow(), fit.skew || NO_SKEW) || fit;
          if (unknown && used.length >= POSE.bendMarks) {
            const free = this.solve(pointResiduals(used.flatMap((c) => this.pairs(c))), fit.pose, null, fit.skew || NO_SKEW);
            if (free) {
              fit = free;
              this.guess = free.pose[6];
            }
          }
          const hit = this.track(fit.pose, TRACK.reachFound, fit.skew);
          if (!hit || hit.count < SEARCH.minMarks) continue;
          if (!best || hit.count > best.count || hit.count === best.count && hit.error < best.error) best = hit;
          if (best.count === marks.length && best.error < SEARCH.goodError * this.unit) return best;
        }
      return best;
    }
    // First guess from the size and the direction of one mark, looking straight at the screen
    roughPose(c) {
      const { f, cx, cy } = this.cam, m = this.layout.marks[c.kind], [corner, across] = c.points, roll = Math.atan2(-m.sx * (across.y - corner.y), -m.sx * (across.x - corner.x)), z = f * m.ax / c.arm, co = Math.cos(roll), si = Math.sin(roll);
      return [
        0,
        0,
        roll,
        (corner.x - cx) / f * z - (co * m.x - si * m.y),
        (corner.y - cy) / f * z - (si * m.x + co * m.y),
        z,
        this.bendNow()
      ];
    }
  };
  function aimOf(found, layout, center = { x: 0.5, y: 0.5 }) {
    const { pose, cam } = found, p = lookAt(pose, cam, layout.half.x, { x: center.x * cam.cx * 2, y: center.y * cam.cy * 2 });
    if (!p) return null;
    const project = projector(pose, cam, layout.half.x), a = project(-layout.half.x * POSE.rollStep, 0), b = project(layout.half.x * POSE.rollStep, 0);
    return { ...p, roll: Math.atan2(b.y - a.y, b.x - a.x) };
  }

  // src/detect/spawn.js
  var SOURCE = '(()=>{function rt(i){let t=null;return(n,s,e)=>{if(!t||t.canvas.width!==s||t.canvas.height!==e){let o=i();o.width=s,o.height=e,t=o.getContext("2d",{willReadFrequently:!0})}return t.drawImage(n,0,0),{data:t.getImageData(0,0,s,e).data,w:s,h:e}}}function ot(i,t,n,s,e){let o=performance.now(),r=i.detect(t,n,s);return r&&!e&&delete r.gray,{found:r,state:i.state,light:i.light,glare:i.glare,bend:i.bendNow(),ms:performance.now()-o}}var at={arm:.2,inset:.062,band:.022},j={searchWidth:640,thresholds:[.5,.35,.65,.8,.9],rangeLow:.02,rangeHigh:.9995,contrastMin:40,glare:250,edgeContrast:24},k={samples:14,ends:[.3,.5,.7],span:[.04,.96],normalStep:.02,reach:[40,14,5],reachFound:[24,10,5],border:3,white:.5,bandMin:.5,bandMax:1.7,bandLess:1,bandMore:1.5,bandBeyond:2,scanStep:.5,share:.5,minPoints:3,outlier:.35,outlierMin:1.5},E={minArea:8,minHeight:.5,areaRatio:1.8,armRatio:1.8,openMin:.95,openMax:2.2,probes:[.25,.5,.75],edgeProbes:[.1,.2,.3],probeLight:.7,cornerIn:2,matchReach:.5,maxCandidates:24,maxPairs:80,maxMoves:6,minMarks:2,roughError:2,budgetMs:14,goodError:1},S={rounds:25,maxError:2.2,pull:.05,skewPull:.1,bendStart:.1,bendMax:.9,bendFlat:1e-6,bendSmall:.03,bendRate:.15,bendMarks:3,facing:.5,recentFor:3,freshFor:.5,rememberFor:60,depthJump:1.4,rollJump:.5,soloDepth:1.15,soloTurn:.25,soloError:1.4,rollStep:.05};var it={minFrames:12,minSpread:25,minStep:4,side:10,minSide:2,minDots:9,maxSpeed:60,fov:[35,120],k1Max:.4,maxError:.8,maxSigma:1,poseRounds:12,rounds:15},Nt={radius:.011,clear:4,ring:2.6,maxOff:2.3,minDue:2,good:.6,passes:3,reachFirst:2.2,reach:1.9,floor:.25,places:[...[-.675,.675].flatMap(i=>[-.588,-.245,.245,.588].map(t=>[t,i])),...[-.386,.386].flatMap(i=>[-.823,.823].map(t=>[t,i])),...[-.411,0,.411].map(i=>[i,0])]},P={step:.01,turn:.01,move:.01,bend:.01,skew:1,fov:1,k1:.01,pivotMin:1e-12,damp:.001,dampLess:5,dampMore:8,dampMin:1e-9,dampMax:1e6,gainMin:1e-7,probe:[.05,.001,.001],brokenError:10};var lt=1e3;for(let i of[at,it,it.fov])Object.freeze(i);var q=(i,t)=>Math.hypot(i.x-t.x,i.y-t.y),_=(i,t)=>i>t?i/t:t/i;function G([i,t,n]){let s=Math.hypot(i,t,n);if(s<1e-9)return[1,-n,t,n,1,-i,-t,i,1];let e=i/s,o=t/s,r=n/s,l=Math.sin(s),h=Math.cos(s),p=1-h;return[h+e*e*p,e*o*p-r*l,e*r*p+o*l,o*e*p+r*l,h+o*o*p,o*r*p-e*l,r*e*p-o*l,r*o*p+e*l,h+r*r*p]}function z(i,t,n){let s=G(i),e=i[6]/n,o=t.k1||0;return(r,l)=>{let h=r*e,p=Math.abs(h)<1e-6,u=p?r:Math.sin(h)/e,x=p?-r*h/2:-(1-Math.cos(h))/e,d=s[6]*u+s[7]*l+s[8]*x+i[5],y=(s[0]*u+s[1]*l+s[2]*x+i[3])/d,a=(s[3]*u+s[4]*l+s[5]*x+i[4])/d,c=1+o*(y*y+a*a);return{x:t.cx+t.f*y*c,y:t.cy+t.f*a*c}}}var L=[0,0];function K(i,t,[n,s]){return(e,o)=>{let r=i(e,o),l=(r.y-t.cy)/(2*t.cy);return{x:r.x+n*l,y:r.y+s*l}}}function bt(i,t,n,s,e,o=()=>{}){let r=d=>d.reduce((y,a)=>y+a*a,0),l=s.length,h=[...t],p=i(h),u=r(p),x=P.damp;for(let d=0;d<e;d++){let y=s.map(f=>{let b=[...h];return b[f]+=n[f]*P.step,i(b).map((M,A)=>(M-p[A])/P.step)}),a=y.map((f,b)=>[...y.map((M,A)=>f.reduce((N,v,O)=>N+v*M[O],0)*(b===A?1+x:1)),-f.reduce((M,A,N)=>M+A*p[N],0)]);for(let f=0;f<l;f++){let b=f;for(let M=f+1;M<l;M++)Math.abs(a[M][f])>Math.abs(a[b][f])&&(b=M);if([a[f],a[b]]=[a[b],a[f]],!(Math.abs(a[f][f])>P.pivotMin))return null;for(let M=0;M<l;M++)if(M!==f){let A=a[M][f]/a[f][f];for(let N=f;N<=l;N++)a[M][N]-=A*a[f][N]}}let c=[...h];s.forEach((f,b)=>c[f]+=a[b][l]/a[b][b]*n[f]),o(c);let g=i(c),m=r(g);if(m<u){let f=u-m;if(h=c,p=g,u=m,x=Math.max(P.dampMin,x/P.dampLess),f<P.gainMin*(1+u))break}else if(x*=P.dampMore,x>P.dampMax)break}return{values:h,error:Math.sqrt(u/p.length)}}function ht(i,{halfWidth:t,cam:n,start:s,bend:e,rounds:o=S.rounds,skew:r=null,pull:l=0}){let{turn:h}=P,p=t*P.move,u=[h,h,h,p,p,p,P.bend,P.skew,P.skew],x=[...s.slice(0,6),e===null?s[6]:e,...r||[]],d=[0,1,2,3,4,5,...e===null?[6]:[],...r?[7,8]:[]],y=m=>{let f=z(m,n,t);return i(r?K(f,n,[m[7],m[8]]):f)},a=m=>[...l?[0,1,2,3,4,5].map(f=>l*(m[f]-s[f])/u[f]):[],...r?[m[7]*S.skewPull,m[8]*S.skewPull]:[]],c=bt(m=>[...y(m),...a(m)],x,u,d,o,m=>m[6]=Math.min(S.bendMax,Math.max(0,m[6])));if(!c||!c.values.every(Number.isFinite)||!(c.values[5]>0))return null;let g=y(c.values);return{pose:c.values.slice(0,7),skew:r?c.values.slice(7):null,error:Math.sqrt(g.reduce((m,f)=>m+f*f,0)/g.length)}}var B=i=>t=>i.flatMap(({m:n,s})=>{let e=t(n.x,n.y);return[e.x-s.x,e.y-s.y]}),Z=i=>t=>i.map(n=>{let s=t(n.x,n.y);return(s.x-n.px)*n.nx+(s.y-n.py)*n.ny-n.r});var C=4,[ut,ct,ft,pt]=[0,1,2,3],D=k.scanStep,J=[ut,ct],U=[ft,pt];function xt(i){let[t,n]=k.span,s=Array.from({length:k.samples},(e,o)=>t+(n-t)*o/(k.samples-1));return i.flatMap((e,o)=>[...s.map(r=>({group:o*C+ut,end:!1,x:e.x-e.sx*e.ax*r,y:e.y,ox:0,oy:e.sy})),...s.map(r=>({group:o*C+ct,end:!1,x:e.x,y:e.y-e.sy*e.ay*r,ox:e.sx,oy:0})),...k.ends.map(r=>({group:o*C+ft,end:!0,x:e.x-e.sx*e.ax,y:e.y-e.sy*e.band*r,ox:-e.sx,oy:0})),...k.ends.map(r=>({group:o*C+pt,end:!0,x:e.x-e.sx*e.band*r,y:e.y-e.sy*e.ay,ox:0,oy:-e.sy}))])}function dt(i,t,n,s,e){let o=null;for(let r=t,l=i(t+D);r>=-t;r-=D){let h=i(r);if(h>=s&&l<s){let p=kt(i,r,n,e);p!==null&&(o===null||Math.abs(p)<Math.abs(o))&&(o=p)}l=h}return o}function kt(i,t,n,s){let e=256,o=i(t);for(let x=t+D;x<=t+n;x+=D)e=Math.min(e,i(x)||0);for(let x=t-D;x>=t-n;x-=D)o=Math.max(o,i(x)||0);if(o-e<j.edgeContrast)return null;let r=(o+e)/2,l=t+n,h=i(l);for(;l>t-n;){let x=i(l-D);if(x>=r&&h<r){l-=D*(r-h)/(x-h);break}l-=D,h=x}if(s)return l;let p=l-D;for(;p>l-n*k.bandMax-k.bandBeyond&&i(p)>=r;)p-=D;let u=l-p;return u>n*k.bandMin-k.bandLess&&u<n*k.bandMax+k.bandMore?l:null}var Q=i=>[...i].sort((t,n)=>t-n)[i.length>>1];function yt({data:i,w:t,h:n}){let s=t*n,e=new Uint8Array(s);for(let o=0,r=0;o<s;o++,r+=4)e[o]=i[r]*77+i[r+1]*150+i[r+2]*29>>8;return e}function V(i,t,n,s,e){if(!(s>=0&&e>=0&&s<t-1&&e<n-1))return NaN;let o=Math.floor(s),r=Math.floor(e),l=s-o,h=e-r,p=r*t+o;return(i[p]*(1-l)+i[p+1]*l)*(1-h)+(i[p+t]*(1-l)+i[p+t+1]*l)*h}function mt(i,t,n){let s=Math.max(1,Math.round(t/j.searchWidth)),e=Math.floor(t/s),o=Math.floor(n/s),r=new Uint8Array(e*o),l=new Int32Array(256),h=s*s;for(let y=0,a=0;y<o;y++)for(let c=0;c<e;c++,a++){let g=0;for(let m=0;m<s;m++)for(let f=0;f<s;f++)g+=i[(y*s+m)*t+c*s+f];r[a]=Math.floor(g/h),l[r[a]]++}let p=y=>{let a=0,c=0;for(;c<255&&(a+=l[c])<y*r.length;)c++;return c},u=p(j.rangeLow),x=p(j.rangeHigh),d=0;for(let y=j.glare;y<l.length;y++)d+=l[y];return{s:r,sw:e,sh:o,step:s,lo:u,hi:x,glare:d/r.length,state:x-u>=j.contrastMin?null:x>=j.glare?"bright":"dark",up:y=>({x:(y.x+.5)*s-.5,y:(y.y+.5)*s-.5})}}function gt({s:i,sw:t,sh:n},s,e){let o=new Int32Array(t*n),r=new Int32Array(t*n+1),l=u=>{for(;r[u]!==u;)u=r[u]=r[r[u]];return u},h=1;for(let u=0,x=0;u<n;u++)for(let d=0;d<t;d++,x++){if(i[x]<s)continue;let y=d?o[x-1]:0,a=u?o[x-t]:0;if(y&&a&&y!==a){let c=l(y),g=l(a);o[x]=Math.min(c,g),r[Math.max(c,g)]=o[x]}else y||a?o[x]=y||a:(r[h]=h,o[x]=h++)}let p=new Map;for(let u=0,x=0;u<n;u++)for(let d=0;d<t;d++,x++){if(!o[x])continue;let y=l(o[x]),a=p.get(y);a||p.set(y,a={n:0,x0:t,x1:0,y0:n,y1:0,best:[1/0,-1/0,-1/0,1/0],q:[null,null,null,null]}),a.n++,a.x0=Math.min(a.x0,d),a.x1=Math.max(a.x1,d),a.y0=Math.min(a.y0,u),a.y1=u;let c=d+u,g=d-u;c<a.best[0]&&([a.best[0],a.q[0]]=[c,{x:d,y:u}]),g>a.best[1]&&([a.best[1],a.q[1]]=[g,{x:d,y:u}]),c>a.best[2]&&([a.best[2],a.q[2]]=[c,{x:d,y:u}]),g<a.best[3]&&([a.best[3],a.q[3]]=[g,{x:d,y:u}])}return[...p.values()].filter(u=>u.x1-u.x0>=e&&u.y1-u.y0>=e*E.minHeight).map(({n:u,x0:x,x1:d,y0:y,y1:a,q:c})=>({n:u,q:c,edge:!x||!y||d===t-1||a===n-1}))}function Mt(i,t=0){return[{x:i.x-i.sx*i.ax/2,y:i.y-i.sy*i.band/2,hx:i.ax/2+t,hy:i.band/2+t},{x:i.x-i.sx*i.band/2,y:i.y-i.sy*i.ay/2,hx:i.band/2+t,hy:i.ay/2+t}]}var Et=[[0,1,3],[1,0,2],[2,3,1],[3,2,0]],X=class{constructor(){this.key="",this.state="none",this.glare=0,this.light=null,this.level=0,this.spin=0,this.reset()}reset(){this.pose=this.older=this.bend=this.skew=null,this.guess=null,this.lastAt=-1/0,this.white=255,this.fresh=this.recent=!1}detect(t,n,s){let{w:e,h:o}=t;this.g=yt(t),this.w=e,this.h=o,this.layout=n,this.cam={f:n.focal*e,cx:e/2,cy:o/2,k1:n.k1||0},this.unit=e/1280,this.startedAt=performance.now(),n.key!==this.key&&(this.reset(),this.key=n.key);let r=(s-this.lastAt)/lt,l=this.pose!==null&&r<S.rememberFor;this.fresh=l&&r<S.freshFor,this.recent=l&&r<S.recentFor;let h=null;if(this.recent){let p=this.older?this.pose.map((u,x)=>x<6?2*u-this.older[x]:u):this.pose;h=this.track(p,k.reach,this.skewNow())||this.older&&this.track(this.pose,k.reach,this.skewNow())}return h||(h=this.search(l)),h?(this.guess=h.pose[6],h=this.learnBend(h),this.older=this.fresh?this.pose:null,this.pose=h.pose,this.skew=h.skew,this.lastAt=s,this.state="ok",this.light=this.brightness(h),this.light!==null&&(this.white=Math.min(this.white,this.light)),{pose:h.pose,skew:h.skew,error:h.error,count:h.count,light:this.light,gray:this.g,cam:this.cam}):(l||(this.pose=null),this.older=null,null)}skewNow(){return this.fresh?this.skew:null}late(){return performance.now()-this.startedAt>E.budgetMs}bendNow(){let{bend:t}=this.layout;return t??this.bend??this.guess??S.bendStart}solve(t,n,s,e,o=0){return ht(t,{halfWidth:this.layout.half.x,cam:this.cam,start:n,bend:s,skew:e,pull:o})}project(t,n){return K(z(t,this.cam,this.layout.half.x),this.cam,n||L)}learnBend(t){if(this.layout.bend!==null||t.count<S.bendMarks)return t;let n=Z(t.points),s=this.solve(n,t.pose,null,t.skew,S.pull);if(!s)return t;this.bend=this.bend===null?s.pose[6]:this.bend+(s.pose[6]-this.bend)*S.bendRate;let e=this.solve(n,s.pose,this.bend,t.skew,S.pull);return e?{...t,...e}:t}brightness({pose:t,skew:n}){let s=this.project(t,n),e=this.layout.marks.flatMap(o=>Mt(o)).map(o=>s(o.x,o.y)).map(o=>V(this.g,this.w,this.h,o.x,o.y)).filter(o=>!Number.isNaN(o));return e.length?Q(e):null}track(t,n,s){let{marks:e,half:o}=this.layout,{g:r,w:l,h}=this,p=xt(e),u=o.x*k.normalStep,x=e[0].band,d=e.length*C,y=v=>v.x>k.border&&v.y>k.border&&v.x<l-k.border-1&&v.y<h-k.border-1,a={pose:t,skew:s},c=[],g=[];for(let[v,O]of n.entries()){let I=this.project(a.pose,a.skew),W=Array.from({length:d},()=>[]),T=O*this.unit;g=new Array(d).fill(0);for(let w of p){if(w.end&&!v&&n===k.reach)continue;let R=I(w.x,w.y);if(!y(R))continue;let F=I(w.x+w.ox*u,w.y+w.oy*u),H=I(w.x-w.ox*x,w.y-w.oy*x),$=q(R,F),tt=(F.x-R.x)/$,et=(F.y-R.y)/$;g[w.group]++;let nt=dt(st=>V(r,l,h,R.x+tt*st,R.y+et*st),T,Math.max(2,q(R,H)),this.white*k.white,w.end);nt!==null&&W[w.group].push({x:w.x,y:w.y,px:R.x,py:R.y,nx:tt,ny:et,r:nt})}if(c=W.map((w,R)=>{if(!w.length||w.length<Math.min(k.minPoints,g[R])||w.length<g[R]*k.share)return[];let F=Q(w.map(H=>H.r));return w.filter(H=>Math.abs(H.r-F)<Math.max(k.outlierMin,T*k.outlier))}),!J.every(w=>c.some((R,F)=>F%C===w&&R.length)))return null;let Y=new Set(c.flatMap((w,R)=>w.length?[e[Math.floor(R/C)].sy]:[]));if(a=this.solve(Z(c.flat()),a.pose,this.bendNow(),Y.size>1?a.skew||L:null,S.pull),!a)return null}let m=v=>c[v].length>0,f=v=>g[v]>0,b=e.map((v,O)=>J.every(I=>m(O*C+I))&&U.every(I=>!f(O*C+I)||m(O*C+I))),M=b.filter(Boolean).length,A=b.filter((v,O)=>!v&&J.every(I=>g[O*C+I]===k.samples)&&U.every(I=>g[O*C+I]===k.ends.length)).length,N=M===1&&U.every(v=>m(b.indexOf(!0)*C+v));return a.error>=S.maxError*this.unit||A>M/2||!(M>1||N)||!this.plausible(a.pose)||M===1&&!this.plausibleAlone(a)?null:{...a,count:M,points:c.flat()}}plausible(t){return G(t)[8]<S.facing?!1:!this.fresh||_(t[5],this.pose[5])<S.depthJump&&Math.abs(t[2]-this.pose[2])<S.rollJump}plausibleAlone({pose:t,error:n}){return n>S.soloError*this.unit?!1:!this.fresh||_(t[5],this.pose[5])<S.soloDepth&&Math.hypot(t[0]-this.pose[0],t[1]-this.pose[1])<S.soloTurn}search(t){let n=j.thresholds,s=mt(this.g,this.w,this.h);if(this.glare=s.glare,this.state=s.state||"none",s.state)return null;this.white=s.hi,this.spin=this.spin%(n.length-1)+1;let e=0;for(let o of[this.level,(this.level+this.spin)%n.length]){let r=this.candidates(s,n[o]),l=this.match(r,t);if(l)return this.level=o,l;e=Math.max(e,r.filter(h=>!h.edge).length)}return e===1&&(this.state="cut"),null}candidates(t,n){let{marks:s}=this.layout,{ax:e,ay:o,band:r}=s[0],{s:l,sw:h,sh:p,step:u}=t,x=t.lo+(t.hi-t.lo)*n,d=this.recent?this.project(this.pose,null):null,y=(c,g,m,f,b)=>{let M=q(m,c);return b.every(A=>V(l,h,p,c.x+(g.x-c.x)*A+(m.x-c.x)/M*(f/2),c.y+(g.y-c.y)*A+(m.y-c.y)/M*(f/2))>=x*E.probeLight)},a=[];for(let c of gt(t,x,E.minArea))c.edge&&!this.recent||Et.forEach((g,m)=>{let[f,b,M]=g.map(T=>c.q[T]);if(c.edge){if(f.x<E.cornerIn||f.y<E.cornerIn||f.x>=h-E.cornerIn||f.y>=p-E.cornerIn)return;let[T,Y,w]=s[m].points.map(F=>d(F.x,F.y)),R=F=>({x:f.x+(F.x-T.x)/u,y:f.y+(F.y-T.y)/u});b=R(Y),M=R(w)}let A=q(f,b),N=q(f,M);if(!A||!N||_(A/N,e/o)>E.armRatio)return;let v=Math.acos(((b.x-f.x)*(M.x-f.x)+(b.y-f.y)*(M.y-f.y))/(A*N)),O=Math.max(1,A*r/e),I=(A+N-O)*O;if(!(v>E.openMin&&v<E.openMax)||(c.edge?c.n>I*E.areaRatio:_(c.n,I)>E.areaRatio))return;let W=c.edge?E.edgeProbes:E.probes;!y(f,b,M,O,W)||!y(f,M,b,O,W)||a.push({kind:m,edge:c.edge,points:[f,b,M].map(t.up),arm:A*u})});return a.sort((c,g)=>c.edge-g.edge).slice(0,E.maxCandidates)}match(t,n){let{guess:s}=this,e=this.combine(t.filter(o=>!o.edge));if(this.guess=s,e||!n)return e;for(let[o,r]of t.slice(0,E.maxMoves).entries()){if(o&&this.late())return null;let l=this.relocate(r);if(l)return l}return null}pairs(t){return this.layout.marks[t.kind].points.map((n,s)=>({m:n,s:t.points[s]}))}relocate(t){let n=[...this.pose],[s,e]=this.layout.marks[t.kind].points,o=u=>this.project(n,null)(u.x,u.y);!t.edge&&!this.fresh&&(n[5]*=q(o(s),o(e))/t.arm);let r=G(n),l=o(s),h=r[6]*s.x+r[7]*s.y+n[5];n[3]+=(t.points[0].x-l.x)*h/this.cam.f,n[4]+=(t.points[0].y-l.y)*h/this.cam.f;let p=t.edge?null:this.solve(B(this.pairs(t)),n,this.bendNow(),null);return this.track(p?p.pose:n,k.reachFound,null)}combine(t){let{marks:n}=this.layout,s=S.maxError*this.unit,{guess:e}=this,o=this.layout.bend===null&&this.bend===null,r=null,l=0;for(let h of t)for(let p of t){if(h.kind>=p.kind||_(h.arm,p.arm)>E.armRatio||++l>E.maxPairs)continue;if(l>1&&this.late())return r;this.guess=e;let u=[h,p],x=n[h.kind].sy!==n[p.kind].sy,d=this.solve(B(u.flatMap(c=>this.pairs(c))),this.roughPose(h),this.bendNow(),x?L:null);if(!d||d.error>s*E.roughError)continue;let y=this.project(d.pose,d.skew);if(n.forEach((c,g)=>{if(g===h.kind||g===p.kind)return;let m=y(c.x,c.y),f=t.filter(b=>b.kind===g&&q(b.points[0],m)<h.arm*E.matchReach);f.length&&u.push(f.reduce((b,M)=>q(M.points[0],m)<q(b.points[0],m)?M:b))}),u.length>2&&(d=this.solve(B(u.flatMap(c=>this.pairs(c))),d.pose,this.bendNow(),d.skew||L)||d),o&&u.length>=S.bendMarks){let c=this.solve(B(u.flatMap(g=>this.pairs(g))),d.pose,null,d.skew||L);c&&(d=c,this.guess=c.pose[6])}let a=this.track(d.pose,k.reachFound,d.skew);if(!(!a||a.count<E.minMarks)&&((!r||a.count>r.count||a.count===r.count&&a.error<r.error)&&(r=a),r.count===n.length&&r.error<E.goodError*this.unit))return r}return r}roughPose(t){let{f:n,cx:s,cy:e}=this.cam,o=this.layout.marks[t.kind],[r,l]=t.points,h=Math.atan2(-o.sx*(l.y-r.y),-o.sx*(l.x-r.x)),p=n*o.ax/t.arm,u=Math.cos(h),x=Math.sin(h);return[0,0,h,(r.x-s)/n*p-(u*o.x-x*o.y),(r.y-e)/n*p-(x*o.x+u*o.y),p,this.bendNow()]}};var St=new X,vt=rt(()=>new OffscreenCanvas(1,1));self.onmessage=({data:{id:i,image:t,bitmap:n,layout:s,now:e,wantGray:o}})=>{n&&(t=vt(n,n.width,n.height),n.close());let r=ot(St,t,s,e,o);self.postMessage({id:i,result:r},r.found?.gray?[r.found.gray.buffer]:[])};})();\n';
  var url = null;
  function spawnWorker() {
    url ??= URL.createObjectURL(new Blob([SOURCE], { type: "text/javascript" }));
    return new Worker(url);
  }

  // src/detect/detector.js
  var bitmapsWork = () => typeof createImageBitmap === "function" && typeof OffscreenCanvas === "function";
  var Detector = class {
    constructor(spawn = spawnWorker, bitmaps = bitmapsWork()) {
      this.bitmaps = bitmaps;
      this.id = 0;
      this.pending = null;
      this.finder = null;
      this.askedAt = -Infinity;
      this.answered = false;
      this.ended = false;
      try {
        this.worker = spawn();
        this.worker.onmessage = ({ data }) => this.receive(data);
        this.worker.onerror = () => this.fallBack();
      } catch {
        this.fallBack();
      }
    }
    get inWorker() {
      return this.worker !== null;
    }
    // source: { pixels(), bitmap() }, see Camera. now in ms. done(result) follows at once or later
    detect(source, layout, now, wantGray, done) {
      if (this.ended) return;
      const pause = now - this.askedAt;
      this.askedAt = now;
      if (this.pending) {
        if (pause >= WORKER.stallMs) this.pending.sentAt = now;
        if (now - this.pending.sentAt < (this.answered ? WORKER.stallMs : WORKER.firstMs)) return;
        this.fallBack();
      }
      if (!this.worker) {
        done(answer(this.finder, source.pixels(), layout, now, wantGray));
        return;
      }
      const id = ++this.id, rest = { id, layout, now, wantGray };
      this.pending = { id, sentAt: now, done };
      if (!this.bitmaps) {
        try {
          this.sendPixels(source, rest);
        } catch {
          this.fallBack();
        }
        return;
      }
      const sent = source.bitmap().then(
        (bitmap) => {
          if (this.worker && this.pending?.id === id) this.worker.postMessage({ ...rest, bitmap }, [bitmap]);
          else bitmap.close();
        },
        () => {
          this.bitmaps = false;
          if (this.worker && this.pending?.id === id) this.sendPixels(source, rest);
        }
      );
      sent.catch(() => this.fallBack());
    }
    sendPixels(source, rest) {
      const image = source.pixels();
      this.worker.postMessage({ ...rest, image }, [image.data.buffer]);
    }
    receive({ id, result }) {
      if (!this.pending || id !== this.pending.id) return;
      const { done } = this.pending;
      this.answered = true;
      this.pending = null;
      done(result);
    }
    fallBack() {
      if (this.worker) this.worker.terminate();
      this.worker = this.pending = null;
      this.finder = new MarkFinder();
    }
    end() {
      this.ended = true;
      if (this.worker) this.worker.terminate();
      this.worker = this.pending = null;
    }
  };

  // src/draw.js
  var BLACK = "#000";
  function scaled(ctx, width, height, draw) {
    ctx.save();
    ctx.setTransform(ctx.canvas.width / width, 0, 0, ctx.canvas.height / height, ctx.canvas.width / 2, ctx.canvas.height / 2);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.filter = "none";
    ctx.shadowColor = "transparent";
    draw();
    ctx.restore();
  }
  var box = (ctx, { x, y, hx, hy }) => ctx.fillRect(x - hx, y - hy, 2 * hx, 2 * hy);
  function drawMarks(ctx, width, height, level = 1) {
    scaled(ctx, width, height, () => {
      for (const m of layoutMarks(width, height)) {
        ctx.fillStyle = BLACK;
        for (const b of armBoxes(m, m.band)) box(ctx, b);
        ctx.fillStyle = grayOf(level);
        for (const b of armBoxes(m)) box(ctx, b);
      }
    });
  }
  function drawDots(ctx, width, height, level = 1) {
    const r = dotRadius(width, height), disc = ({ x, y }, radius) => {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 2 * Math.PI);
      ctx.fill();
    };
    scaled(ctx, width, height, () => {
      for (const d of dotPlaces({ x: width / 2, y: height / 2 })) {
        ctx.fillStyle = BLACK;
        disc(d, r * DOTS.clear);
        ctx.fillStyle = grayOf(level);
        disc(d, r);
      }
    });
  }

  // src/motion.js
  var Smooth = class {
    constructor() {
      this.x = null;
      this.v = 0;
    }
    step(x, dt, speedCutoff) {
      if (this.x === null || !(dt > 0)) {
        this.x = this.raw = x;
        this.v = 0;
        return;
      }
      const share = (cutoff) => 1 - Math.exp(-2 * Math.PI * cutoff * dt);
      this.v += ((x - this.raw) / dt - this.v) * share(speedCutoff);
      this.raw = x;
      this.x += (x - this.x) * share(MOTION.cutoff + MOTION.beta * Math.abs(this.v));
    }
  };
  function blend(amount) {
    const { direct: a, smooth: b } = MOTION, rate = (key) => a[key] * (b[key] / a[key]) ** amount;
    return { spring: rate("spring"), speedCutoff: rate("speedCutoff"), lead: a.lead + (b.lead - a.lead) * amount };
  }
  var Motion = class {
    constructor(amount = MOTION.smoothing) {
      this.smoothing = amount;
      this.reset();
    }
    // From 0 (direct) to 1 (smooth), can change at any time
    get smoothing() {
      return this.amount;
    }
    set smoothing(amount) {
      this.amount = amount;
      this.set = blend(amount);
    }
    reset() {
      this.filters = this.pos = this.vel = null;
      this.seenAt = this.drawnAt = -Infinity;
    }
    visible(now) {
      return now - this.seenAt < MOTION.lostAfter * SECOND;
    }
    push(values, now) {
      if (!this.filters || !this.visible(now)) {
        this.filters = values.map(() => new Smooth());
        this.pos = null;
      }
      const dt = (now - this.seenAt) / SECOND;
      values.forEach((v, i) => this.filters[i].step(v, dt, this.set.speedCutoff));
      this.seenAt = now;
    }
    at(now) {
      if (!this.filters || !this.visible(now)) return null;
      const { spring, lead } = this.set, age = Math.max(0, now - this.seenAt) / SECOND, predicting = age < MOTION.leadSpan, ahead = lead + Math.min(age, MOTION.leadSpan), goal = this.filters.map((f) => f.x + f.v * ahead), speed = this.filters.map((f) => predicting ? f.v : 0);
      if (!this.pos) {
        this.pos = goal;
        this.vel = speed;
        this.drawnAt = now;
        return this.pos;
      }
      const dt = Math.max(0, now - this.drawnAt) / SECOND, decay = Math.exp(-spring * dt);
      this.drawnAt = now;
      this.pos = this.pos.map((p, i) => {
        const x = p - (goal[i] - speed[i] * dt), v = this.vel[i] - speed[i], c = (v + spring * x) * dt;
        this.vel[i] = (v - spring * c) * decay + speed[i];
        return goal[i] + (x + c) * decay;
      });
      return this.pos;
    }
  };

  // src/pointer.js
  var EVENTS = ["state", "ended", "calibration", "check"];
  var STRAIGHT = { x: 0.5, y: 0.5, roll: 0 };
  var smallestCurve = (inch) => inch * MM_PER_INCH / 2 / POSE.bendMax;
  var validSmoothing = (v) => Number.isFinite(v) && v >= 0 && v <= 1;
  function checked(options) {
    const { canvas } = options ?? {}, screen = options?.screen ?? {}, camera = options?.camera ?? {}, o = {
      canvas,
      smoothing: options?.smoothing ?? MOTION.smoothing,
      inch: screen.inch,
      curve: screen.curve === void 0 ? 0 : screen.curve,
      fov: camera.fov ?? CAMERA.fov,
      k1: camera.k1 ?? 0,
      exposure: camera.exposure ?? "auto",
      exposureMs: camera.exposureMs ?? CAMERA.exposureMs,
      center: camera.center ?? STRAIGHT,
      deviceId: camera.deviceId ?? void 0
    }, need = (good, name) => {
      if (!good) throw new RangeError(`camera-pointer: invalid ${name}`);
    };
    if (!canvas || typeof canvas.getContext !== "function") throw new TypeError("camera-pointer: canvas is missing");
    need(Number.isFinite(o.inch) && o.inch > 0, "screen.inch");
    need(o.curve === null || o.curve === 0 || Number.isFinite(o.curve) && o.curve >= smallestCurve(o.inch), "screen.curve");
    need(validSmoothing(o.smoothing), "smoothing");
    need(Number.isFinite(o.fov) && o.fov > LENS.fov[0] && o.fov < LENS.fov[1], "camera.fov");
    need(Number.isFinite(o.k1) && Math.abs(o.k1) < LENS.k1Max, "camera.k1");
    need(["auto", "fixed"].includes(o.exposure), "camera.exposure");
    need(Number.isFinite(o.exposureMs) && o.exposureMs > 0, "camera.exposureMs");
    need([o.center.x, o.center.y, o.center.roll].every(Number.isFinite), "camera.center");
    need(o.deviceId === void 0 || typeof o.deviceId === "string" && o.deviceId !== "", "camera.deviceId");
    return o;
  }
  var report = (error) => {
    if (typeof reportError === "function") reportError(error);
    else
      queueMicrotask(() => {
        throw error;
      });
  };
  function createPointer(options) {
    const set = checked(options), { canvas } = set, ctx = canvas.getContext("2d"), fullscreen = globalThis.matchMedia?.("(display-mode: fullscreen)"), camera = new Camera({ deviceId: set.deviceId, exposureMs: set.exposure === "auto" ? set.exposureMs : 0 }), motion = new Motion(set.smoothing), brightness = new BrightnessControl(), listeners = Object.fromEntries(EVENTS.map((e) => [e, /* @__PURE__ */ new Set()]));
    if (!ctx) throw new TypeError("camera-pointer: the canvas gives no 2D context, it already has another one");
    let state = "off", center = { ...set.center }, last = null, detector = null, session = null, sessionKey = null, starting = null, run = 0, events = null, checking = false, silence = null, drawnAt = -Infinity, times = [], ms = 0;
    function emit(event, value) {
      if (events) {
        events.push([event, value]);
        return;
      }
      events = [[event, value]];
      for (const [name, v] of events)
        for (const f of [...listeners[name]])
          try {
            f(v);
          } catch (e) {
            report(e);
          }
      events = null;
    }
    const size = () => ({ width: canvas.clientWidth || canvas.width, height: canvas.clientHeight || canvas.height }), mmPerPixel = () => {
      const { screen, innerWidth, innerHeight } = globalThis, full = fullscreen?.matches || globalThis.document?.fullscreenElement;
      return set.inch * MM_PER_INCH / (full ? Math.hypot(innerWidth, innerHeight) : Math.hypot(screen.width, screen.height));
    }, exposure = () => set.exposure === "fixed" ? "fixed" : camera.exposure, markLevel = () => exposure() === "fixed" ? 1 : brightness.level, setState = (next) => {
      if (next === state) return;
      state = next;
      emit("state", state);
    };
    function layout() {
      const { width, height } = size(), half = { x: width / 2, y: height / 2 }, bend = set.curve === null ? null : set.curve === 0 ? 0 : half.x * mmPerPixel() / set.curve;
      return {
        marks: layoutMarks(width, height),
        half,
        focal: focalOf(set.fov),
        k1: set.k1,
        bend,
        key: [width, height, set.fov, set.k1, bend].join("|")
      };
    }
    function onSilence() {
      last = null;
      times = [];
      ms = 0;
      session?.pause();
      setState("none");
      if (session) emit("calibration", { result: null, ...session.progress });
    }
    function watchSilence() {
      clearTimeout(silence);
      silence = setTimeout(onSilence, CAMERA.silentMs);
      silence.unref?.();
    }
    function onImage(image, now) {
      watchSilence();
      const L = layout();
      detector.detect(image, L, now, session !== null || checking, (result) => onResult(result, L, now));
    }
    function onResult({ found, state: next, light, glare, bend, ms: took }, L, now) {
      const aim = found && aimOf(found, L, center);
      if (now - drawnAt > BRIGHTNESS.drawnFor * SECOND) brightness.rest(now);
      else brightness.update(next, light, glare, now);
      times = [...times.filter((t) => now - t < SECOND), now];
      ms = took;
      last = aim ? { found, L } : null;
      if (aim)
        motion.push(
          [...[aim.x, aim.y, aim.distance].map((v) => v * mmPerPixel()), aim.roll, ...placeOf(found.pose).map((v) => v * mmPerPixel())],
          now
        );
      setState(next);
      if (session && (!found || found.gray)) calibrate(found, aim, L, bend, now);
      if (checking && aim && found.gray) check(found, aim, L);
    }
    function check(found, aim, L) {
      const mm = mmPerPixel(), { width, height } = size(), places = dotPlaces(L.half);
      emit("check", {
        aim: { x: aim.x + L.half.x, y: aim.y + L.half.y },
        dots: dotOffsets(found, L.half, places, dotRadius(width, height)).map((o, i) => ({
          x: places[i].x + L.half.x,
          y: places[i].y + L.half.y,
          off: o && { x: o.x * mm, y: o.y * mm }
        }))
      });
    }
    function calibrate(found, aim, L, bend, now) {
      if (sessionKey !== null && sessionKey !== L.key) session = new LensSession();
      sessionKey = L.key;
      const { width, height } = size(), result = session.add(
        found,
        aim,
        {
          half: L.half,
          bend: L.bend ?? bend,
          radius: dotRadius(width, height),
          mmPerPixel: mmPerPixel(),
          start: { fov: set.fov, k1: set.k1 }
        },
        now
      );
      if (!result) return emit("calibration", { result: null, ...session.progress });
      const { progress } = session, { bend: measured, ...rest } = result;
      session = null;
      if (result.result !== "ok") return emit("calibration", { ...progress, ...rest });
      const curve = measured > POSE.bendSmall ? L.half.x * mmPerPixel() / measured : 0;
      Object.assign(set, { fov: result.fov, k1: result.k1, curve });
      emit("calibration", { ...progress, ...rest, curve });
    }
    function stop() {
      const { progress } = session ?? {};
      run++;
      clearTimeout(silence);
      camera.stop();
      if (detector) detector.end();
      motion.reset();
      last = session = starting = null;
      checking = false;
      times = [];
      ms = 0;
      brightness.reset();
      if (progress) emit("calibration", { ...progress, result: "stopped" });
      setState("off");
    }
    async function launch() {
      const own = ++run;
      setState("starting");
      if (own !== run) return;
      detector = new Detector();
      try {
        await camera.start(onImage, onEnd, watchSilence);
      } catch (e) {
        stop();
        throw e;
      }
    }
    function onEnd() {
      stop();
      emit("ended");
    }
    return {
      get state() {
        return state;
      },
      // From 0 (direct) to 1 (smooth), can change while the pointer runs
      get smoothing() {
        return motion.smoothing;
      },
      set smoothing(v) {
        if (!validSmoothing(v)) throw new RangeError("camera-pointer: invalid smoothing");
        motion.smoothing = v;
      },
      // 'fixed' when the library could set the exposure or it is set outside of the page, otherwise 'auto'
      get exposure() {
        return exposure();
      },
      // Lens in use, worth keeping after a calibration together with curve
      get lens() {
        return { fov: set.fov, k1: set.k1 };
      },
      // Radius of the screen in use in mm, 0 for flat, null while it is estimated
      get curve() {
        return set.curve;
      },
      // Darkest background that keeps an automatic exposure short, null when any will do
      get background() {
        return exposure() === "fixed" ? null : grayOf(BRIGHTNESS.background);
      },
      // The same as a gray value from 0 to 255
      get backgroundGray() {
        return exposure() === "fixed" ? null : grayValue(BRIGHTNESS.background);
      },
      // Length of a CSS pixel on the screen in mm, as the pointer uses it
      get mmPerPixel() {
        return mmPerPixel();
      },
      // The video of the camera, for a preview. null while the camera is off
      get video() {
        return camera.video;
      },
      // How well it works at the moment. ms: calculation per image, inWorker: outside of the page,
      // error: mean deviation in image pixels, curve: radius of the screen in mm, 0 for flat. The last two are null while nothing is detected
      get stats() {
        const bend = last && last.found.pose[6];
        return {
          fps: times.length > 1 ? (times.length - 1) * SECOND / (times.at(-1) - times[0]) : 0,
          ms,
          inWorker: detector !== null && detector.inWorker,
          error: last && last.found.error,
          curve: last && (bend > POSE.bendSmall ? last.L.half.x * mmPerPixel() / bend : 0)
        };
      },
      // Where the marks are in the camera image: for each its outer corner and the ends of both arms, as shares of width and height
      get outlines() {
        if (!last) return null;
        const { found, L } = last, { cam } = found, project = skewed(projector(found.pose, cam, L.half.x), cam, found.skew || NO_SKEW);
        return L.marks.map(
          (m) => m.points.map((p) => {
            const q = project(p.x, p.y);
            return { x: q.x / (2 * cam.cx), y: q.y / (2 * cam.cy) };
          })
        );
      },
      // Resolves with the state 'off' when the pointer was stopped or the camera ended meanwhile
      // A call while another start is not done yet shares its result, a call while the pointer runs changes nothing
      start() {
        if (state !== "off") return starting ?? Promise.resolve();
        let settle;
        const own = new Promise((resolve, reject) => settle = { resolve, reject }), done = () => {
          if (starting === own) starting = null;
        };
        own.then(done, done);
        starting = own;
        launch().then(settle.resolve, settle.reject);
        return own;
      },
      stop,
      // Call after drawing the own content of each frame. While it is not called, for example in a pause, the marks keep their brightness
      drawMarks() {
        const { width, height } = size();
        drawnAt = performance.now();
        if (session || checking) drawDots(ctx, width, height, markLevel());
        drawMarks(ctx, width, height, markLevel());
      },
      // { x, y } in CSS pixels, roll in degrees, distance in mm, camera: its place { x, y, z } in mm. null while the marks are not detected
      position(now = performance.now()) {
        const p = motion.at(now);
        if (!p) return null;
        const { width, height } = size(), mm = mmPerPixel();
        return {
          x: p[0] / mm + width / 2,
          y: p[1] / mm + height / 2,
          roll: -degrees(p[3] - center.roll),
          distance: p[2],
          camera: { x: p[4], y: p[5], z: -p[6] }
        };
      },
      // Set by setCenter(), pass it as camera.center to keep it for the next pointer
      get center() {
        return { ...center };
      },
      // The camera points at the center of the screen: from now on this counts as the center. For cameras that are not mounted exactly straight
      setCenter() {
        if (!last) return false;
        const { found, L } = last, p = aimOf(found, L, center), q = projector(found.pose, found.cam, L.half.x)(0, 0);
        center = { x: q.x / (2 * found.cam.cx), y: q.y / (2 * found.cam.cy), roll: p.roll };
        motion.reset();
        return true;
      },
      // Starts measuring the lens. Follow it with the event 'calibration'
      calibrate() {
        session = new LensSession();
        sessionKey = null;
      },
      cancelCalibration() {
        session = null;
      },
      // Shows the dots and reports with every image how far each one is off: event 'check' with
      // { aim: { x, y } without smoothing, dots: [{ x, y, off: { x, y } in mm or null }] }
      check(on = true) {
        checking = on;
      },
      // Returns a function that removes the listener
      on(event, listener) {
        if (!EVENTS.includes(event)) throw new RangeError(`camera-pointer: unknown event ${event}`);
        if (typeof listener !== "function") throw new TypeError("camera-pointer: listener is not a function");
        listeners[event].add(listener);
        return () => {
          listeners[event].delete(listener);
        };
      }
    };
  }

  // src/index.js
  var DOT_RADIUS = DOTS.radius;
  var VERSION = true ? "0.2.1" : "source";
  return __toCommonJS(index_exports);
})();

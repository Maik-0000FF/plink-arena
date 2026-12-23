/* camera-pointer 0.1.0, MIT License, Copyright (c) 2026 Maik-0000FF */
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
    LENS: () => LENS,
    MARKS: () => MARKS,
    VERSION: () => VERSION,
    createPointer: () => createPointer
  });

  // src/config.js
  var REFERENCE_WIDTH = 1280;
  var CAMERA = {
    width: 1280,
    height: 720,
    fps: 30,
    exposureMs: 8,
    // short enough to keep fast movements sharp
    silentMs: 1e3,
    // without a new image for so long the camera counts as frozen
    restoreMs: 300,
    // longest time the camera stays on after stop() to get its exposure back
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
    bendMarks: 4,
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
    soloError: 1.4
    // stricter limits when only one mark is visible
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
    // share of half the width and half the height of the screen
    places: [
      ...[-0.675, 0.675].flatMap((y) => [-0.588, -0.245, 0.245, 0.588].map((x) => [x, y])),
      ...[-0.386, 0.386].flatMap((y) => [-0.823, 0.823].map((x) => [x, y])),
      ...[-0.411, 0, 0.411].map((x) => [x, 0])
    ]
  };
  var MM_PER_INCH = 25.4;
  for (const o of [MARKS, LENS, LENS.fov]) Object.freeze(o);

  // src/detect/image.js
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
    return [...areas.values()].filter((a) => a.x1 - a.x0 >= least && a.y1 - a.y0 >= least * 0.5).map(({ n, x0, x1, y0, y1, q }) => ({ n, q, edge: !x0 || !y0 || x1 === w - 1 || y1 === h - 1 }));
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
  var PASSES = 3;
  var TURNS = Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
  var dotPlaces = (half) => DOTS.places.map(([x, y]) => ({ x: x * half.x, y: y * half.y }));
  var dotRadius = (width, height) => DOTS.radius * Math.min(width, height);
  function findDot({ pose, skew, gray, cam }, half, dot, radius) {
    const w = cam.cx * 2, h = cam.cy * 2, project = skewed(projector(pose, cam, half.x), cam, skew || [0, 0]), at = project(dot.x, dot.y), r = distance(at, project(dot.x + radius, dot.y));
    if (!(r > 1)) return null;
    let { x: cx, y: cy } = at;
    for (let pass = 0; pass < PASSES; pass++) {
      const reach = r * (pass ? 1.9 : 2.2) + 1, x0 = Math.floor(cx - reach), x1 = Math.ceil(cx + reach), y0 = Math.floor(cy - reach), y1 = Math.ceil(cy + reach);
      if (!(x0 >= 0 && y0 >= 0 && x1 < w && y1 < h)) return null;
      let low = 255, peak = 0;
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          low = Math.min(low, gray[y * w + x]);
          peak = Math.max(peak, gray[y * w + x]);
        }
      if (peak - low < IMAGE.edgeContrast) return null;
      const base = low + (peak - low) * 0.25;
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
    let P = [...start], r = errors(P), c = cost(r), damp = 1e-3;
    for (let round = 0; round < rounds; round++) {
      const J = free.map((i) => {
        const q = [...P];
        q[i] += scale[i] * 0.01;
        return errors(q).map((v, k) => (v - r[k]) / 0.01);
      }), A = J.map((a, i) => [
        ...J.map((b, j) => a.reduce((sum, v, k) => sum + v * b[k], 0) * (i === j ? 1 + damp : 1)),
        -a.reduce((sum, v, k) => sum + v * r[k], 0)
      ]);
      for (let i = 0; i < n; i++) {
        let m = i;
        for (let j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[m][i])) m = j;
        [A[i], A[m]] = [A[m], A[i]];
        if (!(Math.abs(A[i][i]) > 1e-12)) return null;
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
        damp = Math.max(1e-9, damp / 5);
        if (gain < 1e-7 * (1 + c)) break;
      } else {
        damp *= 8;
        if (damp > 1e6) break;
      }
    }
    return { values: P, error: Math.sqrt(c / r.length) };
  }
  function solvePose(residuals, { halfWidth, cam, start, bend, rounds = POSE.rounds, skew = null, pull = 0 }) {
    const unit = halfWidth * 0.01, scale = [0.01, 0.01, 0.01, unit, unit, unit, 0.01, 1, 1], from = [...start.slice(0, 6), bend === null ? start[6] : bend, ...skew || []], free = [0, 1, 2, 3, 4, 5, ...bend === null ? [6] : [], ...skew ? [7, 8] : []], off = (p) => {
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
  var NO_SKEW = [0, 0];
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
        return pairs.flatMap(() => [LENS.maxError * 10, LENS.maxError * 10]);
      });
    };
    const fit = minimize(
      errors,
      [start.fov, start.k1, bend],
      [1, 0.01, 0.01],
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
  var STEPS = [0.05, 1e-3, 1e-3];
  function uncertainty(errors, values, free, unknowns) {
    const at = errors(values), slopes = free.map((i) => errors(values.map((v, j) => j === i ? v + STEPS[i] : v)).map((v, n) => (v - at[n]) / STEPS[i])), dot = (x, y) => x.reduce((sum, v, i) => sum + v * y[i], 0), variance = dot(at, at) / Math.max(1, at.length - unknowns), others = [];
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
      const speed = Math.hypot(aim.x - before.x, aim.y - before.y) * mmPerPixel / ((now - before.at) / 1e3);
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
  var LEFT_STEPS = 2;
  function exposureOf(track, ms) {
    const { exposureMode, exposureTime } = track.getSettings ? track.getSettings() : {}, modes = track.getCapabilities && track.getCapabilities().exposureMode || [];
    if (!exposureMode) return null;
    const left = exposureMode === "manual" && Math.abs(exposureTime - ms * STEPS_PER_MS) <= LEFT_STEPS && modes.includes(AUTOMATIC);
    return left ? { exposureMode: AUTOMATIC } : { exposureMode, exposureTime };
  }
  async function restoreExposure(track, before) {
    if (!before) return;
    const { exposureMode, exposureTime } = before;
    try {
      await track.applyConstraints({ advanced: [{ exposureMode, ...exposureMode === "manual" && exposureTime ? { exposureTime } : {} }] });
    } catch {
    }
  }
  async function fixExposure(track, ms, wanted = () => true) {
    const can = track.getCapabilities ? track.getCapabilities() : {}, range = can.exposureTime;
    if (!can.exposureMode || !can.exposureMode.includes("manual") || !range) return { result: "unsupported" };
    const before = exposureOf(track, ms), refused = async () => {
      if (wanted()) await restoreExposure(track, before);
      return { result: "refused" };
    };
    const time = Math.min(range.max, Math.max(range.min, ms * STEPS_PER_MS));
    try {
      await track.applyConstraints({ advanced: [{ exposureMode: "manual" }] });
      if (!wanted()) return refused();
      await track.applyConstraints({ advanced: [{ exposureMode: "manual", exposureTime: time }] });
    } catch {
      return refused();
    }
    const now = track.getSettings(), applied = now.exposureMode === "manual" && Math.abs(now.exposureTime - time) <= Math.max(1, range.step || 1);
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
       Situation                                               start()      Afterwards
       camera delivers                                         resolves     onImage for every image
       no camera, no permission, video does not play           rejects      camera off
       stop() before start() is done                           resolves     camera off, also when a later step fails
       stop() and a new start() while the first one waits      resolves     only the camera of the new start is on
       camera unplugged or permission withdrawn, also while    resolves     camera off, onEnd once
       it starts */
    async start(onImage, onEnd = () => {
    }) {
      const run = ++this.run, current = () => run === this.run;
      try {
        if (!navigator.mediaDevices?.getUserMedia)
          throw Object.assign(new Error("camera-pointer: the browser gives no camera, the page needs https or localhost"), {
            name: "NotSupportedError"
          });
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
          const { result } = await fixExposure(track, this.exposureMs, current);
          if (!current()) return;
          this.exposure = result === "fixed" ? "fixed" : "auto";
          if (result !== "fixed") this.before = null;
        }
        const v = this.video = document.createElement("video");
        v.muted = v.playsInline = true;
        v.srcObject = stream;
        v.style.cssText = "position:fixed;left:0;top:0;width:2px;height:2px;opacity:0.01;pointer-events:none";
        document.body.append(v);
        await v.play();
        if (current()) this.watch(run, onImage);
      } catch (e) {
        if (!current()) return;
        this.stop();
        throw e;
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
        Promise.race([this.restore(), late]).then(() => stopTracks(stream));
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
      this.okAt = now / 1e3;
      this.okSince = null;
    }
    // now in ms
    update(state, light, glare, now) {
      const K = BRIGHTNESS, last = K.levels.length - 1, s = now / 1e3;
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
  function grayOf(level) {
    const v = Math.round(255 * level ** (1 / BRIGHTNESS.gamma));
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
    for (let r = reach, before = at(reach + 0.5); r >= -reach; r -= 0.5) {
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
    for (let q2 = r + 0.5; q2 <= r + band; q2 += 0.5) low = Math.min(low, at(q2) || 0);
    for (let q2 = r - 0.5; q2 >= r - band; q2 -= 0.5) peak = Math.max(peak, at(q2) || 0);
    if (peak - low < IMAGE.edgeContrast) return null;
    const half = (peak + low) / 2;
    let q = r + band, outer = at(q);
    while (q > r - band) {
      const inner = at(q - 0.5);
      if (inner >= half && outer < half) {
        q -= 0.5 * (half - outer) / (inner - outer);
        break;
      }
      q -= 0.5;
      outer = inner;
    }
    if (end) return q;
    let e = q - 0.5;
    while (e > q - band * TRACK.bandMax - 2 && at(e) >= half) e -= 0.5;
    const width = q - e;
    return width > band * TRACK.bandMin - 1 && width < band * TRACK.bandMax + 1.5 ? q : null;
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
  var NO_SKEW2 = [0, 0];
  var median = (list) => [...list].sort((a, b) => a - b)[list.length >> 1];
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
      const age = (now - this.lastAt) / 1e3, known = this.pose !== null && age < POSE.rememberFor;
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
      hit = this.learnBend(hit);
      this.older = known ? this.pose : null;
      this.pose = hit.pose;
      this.skew = hit.skew;
      this.lastAt = now;
      this.state = "ok";
      this.light = this.brightness(hit);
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
      return bend !== null ? bend : this.bend !== null ? this.bend : POSE.bendStart;
    }
    solve(residuals, start, bend, skew, pull = 0) {
      return solvePose(residuals, { halfWidth: this.layout.half.x, cam: this.cam, start, bend, skew, pull });
    }
    project(pose, skew) {
      return skewed(projector(pose, this.cam, this.layout.half.x), this.cam, skew || NO_SKEW2);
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
      const { marks, half } = this.layout, { g, w, h } = this, all = edgePoints(marks), step = half.x * 0.02, band = marks[0].band, groups = marks.length * EDGES, inImage = (p) => p.x > TRACK.border && p.y > TRACK.border && p.x < w - TRACK.border - 1 && p.y < h - TRACK.border - 1;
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
        fit = this.solve(edgeResiduals(points.flat()), fit.pose, this.bendNow(), rows.size > 1 ? fit.skew || NO_SKEW2 : null, POSE.pull);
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
      const hit = this.combine(found.filter((c) => !c.edge));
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
      const { marks } = this.layout, limit = POSE.maxError * this.unit;
      let best = null, tries = 0;
      for (const a of found)
        for (const b of found) {
          if (a.kind >= b.kind || ratio(a.arm, b.arm) > SEARCH.armRatio || ++tries > SEARCH.maxPairs) continue;
          if (tries > 1 && this.late()) return best;
          const used = [a, b], across = marks[a.kind].sy !== marks[b.kind].sy;
          let fit = this.solve(pointResiduals(used.flatMap((c) => this.pairs(c))), this.roughPose(a), this.bendNow(), across ? NO_SKEW2 : null);
          if (!fit || fit.error > limit * 2) continue;
          const project = this.project(fit.pose, fit.skew);
          marks.forEach((m, kind) => {
            if (kind === a.kind || kind === b.kind) return;
            const at = project(m.x, m.y), near = found.filter((c) => c.kind === kind && distance(c.points[0], at) < a.arm * SEARCH.matchReach);
            if (near.length) used.push(near.reduce((p, q) => distance(q.points[0], at) < distance(p.points[0], at) ? q : p));
          });
          if (used.length > 2)
            fit = this.solve(pointResiduals(used.flatMap((c) => this.pairs(c))), fit.pose, this.bendNow(), fit.skew || NO_SKEW2) || fit;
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
    const project = projector(pose, cam, layout.half.x), a = project(-layout.half.x * 0.05, 0), b = project(layout.half.x * 0.05, 0);
    return { ...p, roll: Math.atan2(b.y - a.y, b.x - a.x) };
  }

  // src/detect/spawn.js
  var SOURCE = '(()=>{function et(i){let t=null;return(n,r,e)=>{if(!t||t.canvas.width!==r||t.canvas.height!==e){let o=i();o.width=r,o.height=e,t=o.getContext("2d",{willReadFrequently:!0})}return t.drawImage(n,0,0),{data:t.getImageData(0,0,r,e).data,w:r,h:e}}}function nt(i,t,n,r,e){let o=performance.now(),s=i.detect(t,n,r);return s&&!e&&delete s.gray,{found:s,state:i.state,light:i.light,glare:i.glare,bend:i.bendNow(),ms:performance.now()-o}}var st={arm:.2,inset:.062,band:.022},j={searchWidth:640,thresholds:[.5,.35,.65,.8,.9],rangeLow:.02,rangeHigh:.9995,contrastMin:40,glare:250,edgeContrast:24},w={samples:14,ends:[.3,.5,.7],span:[.04,.96],reach:[40,14,5],reachFound:[24,10,5],border:3,white:.5,bandMin:.5,bandMax:1.7,share:.5,minPoints:3,outlier:.35,outlierMin:1.5},v={minArea:8,areaRatio:1.8,armRatio:1.8,openMin:.95,openMax:2.2,probes:[.25,.5,.75],edgeProbes:[.1,.2,.3],probeLight:.7,cornerIn:2,matchReach:.5,maxCandidates:24,maxPairs:80,maxMoves:6,minMarks:2,budgetMs:14,goodError:1},E={rounds:25,maxError:2.2,pull:.05,skewPull:.1,bendStart:.1,bendMax:.9,bendFlat:1e-6,bendSmall:.03,bendRate:.15,bendMarks:4,facing:.5,recentFor:3,freshFor:.5,rememberFor:60,depthJump:1.4,rollJump:.5,soloDepth:1.15,soloTurn:.25,soloError:1.4};var rt={minFrames:12,minSpread:25,minStep:4,side:10,minSide:2,minDots:9,maxSpeed:60,fov:[35,120],k1Max:.4,maxError:.8,maxSigma:1,poseRounds:12,rounds:15},At={radius:.011,clear:4,ring:2.6,maxOff:2.3,minDue:2,good:.6,places:[...[-.675,.675].flatMap(i=>[-.588,-.245,.245,.588].map(t=>[t,i])),...[-.386,.386].flatMap(i=>[-.823,.823].map(t=>[t,i])),...[-.411,0,.411].map(i=>[i,0])]};for(let i of[st,rt,rt.fov])Object.freeze(i);var C=(i,t)=>Math.hypot(i.x-t.x,i.y-t.y),D=(i,t)=>i>t?i/t:t/i;function _([i,t,n]){let r=Math.hypot(i,t,n);if(r<1e-9)return[1,-n,t,n,1,-i,-t,i,1];let e=i/r,o=t/r,s=n/r,l=Math.sin(r),u=Math.cos(r),f=1-u;return[u+e*e*f,e*o*f-s*l,e*s*f+o*l,o*e*f+s*l,u+o*o*f,o*s*f-e*l,s*e*f-o*l,s*o*f+e*l,u+s*s*f]}function z(i,t,n){let r=_(i),e=i[6]/n,o=t.k1||0;return(s,l)=>{let u=s*e,f=Math.abs(u)<1e-6,h=f?s:Math.sin(u)/e,p=f?-s*u/2:-(1-Math.cos(u))/e,m=r[6]*h+r[7]*l+r[8]*p+i[5],y=(r[0]*h+r[1]*l+r[2]*p+i[3])/m,a=(r[3]*h+r[4]*l+r[5]*p+i[4])/m,c=1+o*(y*y+a*a);return{x:t.cx+t.f*y*c,y:t.cy+t.f*a*c}}}function H(i,t,[n,r]){return(e,o)=>{let s=i(e,o),l=(s.y-t.cy)/(2*t.cy);return{x:s.x+n*l,y:s.y+r*l}}}function mt(i,t,n,r,e,o=()=>{}){let s=m=>m.reduce((y,a)=>y+a*a,0),l=r.length,u=[...t],f=i(u),h=s(f),p=.001;for(let m=0;m<e;m++){let y=r.map(x=>{let k=[...u];return k[x]+=n[x]*.01,i(k).map((M,R)=>(M-f[R])/.01)}),a=y.map((x,k)=>[...y.map((M,R)=>x.reduce((N,A,I)=>N+A*M[I],0)*(k===R?1+p:1)),-x.reduce((M,R,N)=>M+R*f[N],0)]);for(let x=0;x<l;x++){let k=x;for(let M=x+1;M<l;M++)Math.abs(a[M][x])>Math.abs(a[k][x])&&(k=M);if([a[x],a[k]]=[a[k],a[x]],!(Math.abs(a[x][x])>1e-12))return null;for(let M=0;M<l;M++)if(M!==x){let R=a[M][x]/a[x][x];for(let N=x;N<=l;N++)a[M][N]-=R*a[x][N]}}let c=[...u];r.forEach((x,k)=>c[x]+=a[k][l]/a[k][k]*n[x]),o(c);let d=i(c),g=s(d);if(g<h){let x=h-g;if(u=c,f=d,h=g,p=Math.max(1e-9,p/5),x<1e-7*(1+h))break}else if(p*=8,p>1e6)break}return{values:u,error:Math.sqrt(h/f.length)}}function ot(i,{halfWidth:t,cam:n,start:r,bend:e,rounds:o=E.rounds,skew:s=null,pull:l=0}){let u=t*.01,f=[.01,.01,.01,u,u,u,.01,1,1],h=[...r.slice(0,6),e===null?r[6]:e,...s||[]],p=[0,1,2,3,4,5,...e===null?[6]:[],...s?[7,8]:[]],m=d=>{let g=z(d,n,t);return i(s?H(g,n,[d[7],d[8]]):g)},y=d=>[...l?[0,1,2,3,4,5].map(g=>l*(d[g]-r[g])/f[g]):[],...s?[d[7]*E.skewPull,d[8]*E.skewPull]:[]],a=mt(d=>[...m(d),...y(d)],h,f,p,o,d=>d[6]=Math.min(E.bendMax,Math.max(0,d[6])));if(!a||!a.values.every(Number.isFinite)||!(a.values[5]>0))return null;let c=m(a.values);return{pose:a.values.slice(0,7),skew:s?a.values.slice(7):null,error:Math.sqrt(c.reduce((d,g)=>d+g*g,0)/c.length)}}var W=i=>t=>i.flatMap(({m:n,s:r})=>{let e=t(n.x,n.y);return[e.x-r.x,e.y-r.y]}),Y=i=>t=>i.map(n=>{let r=t(n.x,n.y);return(r.x-n.px)*n.nx+(r.y-n.py)*n.ny-n.r});var O=4,[it,at,lt,ht]=[0,1,2,3],B=[it,at],K=[lt,ht];function ut(i){let[t,n]=w.span,r=Array.from({length:w.samples},(e,o)=>t+(n-t)*o/(w.samples-1));return i.flatMap((e,o)=>[...r.map(s=>({group:o*O+it,end:!1,x:e.x-e.sx*e.ax*s,y:e.y,ox:0,oy:e.sy})),...r.map(s=>({group:o*O+at,end:!1,x:e.x,y:e.y-e.sy*e.ay*s,ox:e.sx,oy:0})),...w.ends.map(s=>({group:o*O+lt,end:!0,x:e.x-e.sx*e.ax,y:e.y-e.sy*e.band*s,ox:-e.sx,oy:0})),...w.ends.map(s=>({group:o*O+ht,end:!0,x:e.x-e.sx*e.band*s,y:e.y-e.sy*e.ay,ox:0,oy:-e.sy}))])}function ct(i,t,n,r,e){let o=null;for(let s=t,l=i(t+.5);s>=-t;s-=.5){let u=i(s);if(u>=r&&l<r){let f=gt(i,s,n,e);f!==null&&(o===null||Math.abs(f)<Math.abs(o))&&(o=f)}l=u}return o}function gt(i,t,n,r){let e=256,o=i(t);for(let p=t+.5;p<=t+n;p+=.5)e=Math.min(e,i(p)||0);for(let p=t-.5;p>=t-n;p-=.5)o=Math.max(o,i(p)||0);if(o-e<j.edgeContrast)return null;let s=(o+e)/2,l=t+n,u=i(l);for(;l>t-n;){let p=i(l-.5);if(p>=s&&u<s){l-=.5*(s-u)/(p-u);break}l-=.5,u=p}if(r)return l;let f=l-.5;for(;f>l-n*w.bandMax-2&&i(f)>=s;)f-=.5;let h=l-f;return h>n*w.bandMin-1&&h<n*w.bandMax+1.5?l:null}function ft({data:i,w:t,h:n}){let r=t*n,e=new Uint8Array(r);for(let o=0,s=0;o<r;o++,s+=4)e[o]=i[s]*77+i[s+1]*150+i[s+2]*29>>8;return e}function L(i,t,n,r,e){if(!(r>=0&&e>=0&&r<t-1&&e<n-1))return NaN;let o=Math.floor(r),s=Math.floor(e),l=r-o,u=e-s,f=s*t+o;return(i[f]*(1-l)+i[f+1]*l)*(1-u)+(i[f+t]*(1-l)+i[f+t+1]*l)*u}function pt(i,t,n){let r=Math.max(1,Math.round(t/j.searchWidth)),e=Math.floor(t/r),o=Math.floor(n/r),s=new Uint8Array(e*o),l=new Int32Array(256),u=r*r;for(let y=0,a=0;y<o;y++)for(let c=0;c<e;c++,a++){let d=0;for(let g=0;g<r;g++)for(let x=0;x<r;x++)d+=i[(y*r+g)*t+c*r+x];s[a]=Math.floor(d/u),l[s[a]]++}let f=y=>{let a=0,c=0;for(;c<255&&(a+=l[c])<y*s.length;)c++;return c},h=f(j.rangeLow),p=f(j.rangeHigh),m=0;for(let y=j.glare;y<l.length;y++)m+=l[y];return{s,sw:e,sh:o,step:r,lo:h,hi:p,glare:m/s.length,state:p-h>=j.contrastMin?null:p>=j.glare?"bright":"dark",up:y=>({x:(y.x+.5)*r-.5,y:(y.y+.5)*r-.5})}}function xt({s:i,sw:t,sh:n},r,e){let o=new Int32Array(t*n),s=new Int32Array(t*n+1),l=h=>{for(;s[h]!==h;)h=s[h]=s[s[h]];return h},u=1;for(let h=0,p=0;h<n;h++)for(let m=0;m<t;m++,p++){if(i[p]<r)continue;let y=m?o[p-1]:0,a=h?o[p-t]:0;if(y&&a&&y!==a){let c=l(y),d=l(a);o[p]=Math.min(c,d),s[Math.max(c,d)]=o[p]}else y||a?o[p]=y||a:(s[u]=u,o[p]=u++)}let f=new Map;for(let h=0,p=0;h<n;h++)for(let m=0;m<t;m++,p++){if(!o[p])continue;let y=l(o[p]),a=f.get(y);a||f.set(y,a={n:0,x0:t,x1:0,y0:n,y1:0,best:[1/0,-1/0,-1/0,1/0],q:[null,null,null,null]}),a.n++,a.x0=Math.min(a.x0,m),a.x1=Math.max(a.x1,m),a.y0=Math.min(a.y0,h),a.y1=h;let c=m+h,d=m-h;c<a.best[0]&&([a.best[0],a.q[0]]=[c,{x:m,y:h}]),d>a.best[1]&&([a.best[1],a.q[1]]=[d,{x:m,y:h}]),c>a.best[2]&&([a.best[2],a.q[2]]=[c,{x:m,y:h}]),d<a.best[3]&&([a.best[3],a.q[3]]=[d,{x:m,y:h}])}return[...f.values()].filter(h=>h.x1-h.x0>=e&&h.y1-h.y0>=e*.5).map(({n:h,x0:p,x1:m,y0:y,y1:a,q:c})=>({n:h,q:c,edge:!p||!y||m===t-1||a===n-1}))}function dt(i,t=0){return[{x:i.x-i.sx*i.ax/2,y:i.y-i.sy*i.band/2,hx:i.ax/2+t,hy:i.band/2+t},{x:i.x-i.sx*i.band/2,y:i.y-i.sy*i.ay/2,hx:i.band/2+t,hy:i.ay/2+t}]}var J=[0,0],yt=i=>[...i].sort((t,n)=>t-n)[i.length>>1],bt=[[0,1,3],[1,0,2],[2,3,1],[3,2,0]],U=class{constructor(){this.key="",this.state="none",this.glare=0,this.light=null,this.level=0,this.spin=0,this.reset()}reset(){this.pose=this.older=this.bend=this.skew=null,this.lastAt=-1/0,this.white=255,this.fresh=this.recent=!1}detect(t,n,r){let{w:e,h:o}=t;this.g=ft(t),this.w=e,this.h=o,this.layout=n,this.cam={f:n.focal*e,cx:e/2,cy:o/2,k1:n.k1||0},this.unit=e/1280,this.startedAt=performance.now(),n.key!==this.key&&(this.reset(),this.key=n.key);let s=(r-this.lastAt)/1e3,l=this.pose!==null&&s<E.rememberFor;this.fresh=l&&s<E.freshFor,this.recent=l&&s<E.recentFor;let u=null;if(this.recent){let f=this.older?this.pose.map((h,p)=>p<6?2*h-this.older[p]:h):this.pose;u=this.track(f,w.reach,this.skewNow())||this.older&&this.track(this.pose,w.reach,this.skewNow())}return u||(u=this.search(l)),u?(u=this.learnBend(u),this.older=l?this.pose:null,this.pose=u.pose,this.skew=u.skew,this.lastAt=r,this.state="ok",this.light=this.brightness(u),{pose:u.pose,skew:u.skew,error:u.error,count:u.count,light:this.light,gray:this.g,cam:this.cam}):(l||(this.pose=null),this.older=null,null)}skewNow(){return this.fresh?this.skew:null}late(){return performance.now()-this.startedAt>v.budgetMs}bendNow(){let{bend:t}=this.layout;return t!==null?t:this.bend!==null?this.bend:E.bendStart}solve(t,n,r,e,o=0){return ot(t,{halfWidth:this.layout.half.x,cam:this.cam,start:n,bend:r,skew:e,pull:o})}project(t,n){return H(z(t,this.cam,this.layout.half.x),this.cam,n||J)}learnBend(t){if(this.layout.bend!==null||t.count<E.bendMarks)return t;let n=Y(t.points),r=this.solve(n,t.pose,null,t.skew,E.pull);if(!r)return t;this.bend=this.bend===null?r.pose[6]:this.bend+(r.pose[6]-this.bend)*E.bendRate;let e=this.solve(n,r.pose,this.bend,t.skew,E.pull);return e?{...t,...e}:t}brightness({pose:t,skew:n}){let r=this.project(t,n),e=this.layout.marks.flatMap(o=>dt(o)).map(o=>r(o.x,o.y)).map(o=>L(this.g,this.w,this.h,o.x,o.y)).filter(o=>!Number.isNaN(o));return e.length?yt(e):null}track(t,n,r){let{marks:e,half:o}=this.layout,{g:s,w:l,h:u}=this,f=ut(e),h=o.x*.02,p=e[0].band,m=e.length*O,y=A=>A.x>w.border&&A.y>w.border&&A.x<l-w.border-1&&A.y<u-w.border-1,a={pose:t,skew:r},c=[],d=[];for(let[A,I]of n.entries()){let P=this.project(a.pose,a.skew),T=Array.from({length:m},()=>[]),q=I*this.unit;d=new Array(m).fill(0);for(let b of f){if(b.end&&!A&&n===w.reach)continue;let S=P(b.x,b.y);if(!y(S))continue;let F=P(b.x+b.ox*h,b.y+b.oy*h),G=P(b.x-b.ox*p,b.y-b.oy*p),Z=C(S,F),Q=(F.x-S.x)/Z,V=(F.y-S.y)/Z;d[b.group]++;let $=ct(tt=>L(s,l,u,S.x+Q*tt,S.y+V*tt),q,Math.max(2,C(S,G)),this.white*w.white,b.end);$!==null&&T[b.group].push({x:b.x,y:b.y,px:S.x,py:S.y,nx:Q,ny:V,r:$})}if(c=T.map((b,S)=>{if(!b.length||b.length<Math.min(w.minPoints,d[S])||b.length<d[S]*w.share)return[];let F=yt(b.map(G=>G.r));return b.filter(G=>Math.abs(G.r-F)<Math.max(w.outlierMin,q*w.outlier))}),!B.every(b=>c.some((S,F)=>F%O===b&&S.length)))return null;let X=new Set(c.flatMap((b,S)=>b.length?[e[Math.floor(S/O)].sy]:[]));if(a=this.solve(Y(c.flat()),a.pose,this.bendNow(),X.size>1?a.skew||J:null,E.pull),!a)return null}let g=A=>c[A].length>0,x=A=>d[A]>0,k=e.map((A,I)=>B.every(P=>g(I*O+P))&&K.every(P=>!x(I*O+P)||g(I*O+P))),M=k.filter(Boolean).length,R=k.filter((A,I)=>!A&&B.every(P=>d[I*O+P]===w.samples)&&K.every(P=>d[I*O+P]===w.ends.length)).length,N=M===1&&K.every(A=>g(k.indexOf(!0)*O+A));return a.error>=E.maxError*this.unit||R>M/2||!(M>1||N)||!this.plausible(a.pose)||M===1&&!this.plausibleAlone(a)?null:{...a,count:M,points:c.flat()}}plausible(t){return _(t)[8]<E.facing?!1:!this.fresh||D(t[5],this.pose[5])<E.depthJump&&Math.abs(t[2]-this.pose[2])<E.rollJump}plausibleAlone({pose:t,error:n}){return n>E.soloError*this.unit?!1:!this.fresh||D(t[5],this.pose[5])<E.soloDepth&&Math.hypot(t[0]-this.pose[0],t[1]-this.pose[1])<E.soloTurn}search(t){let n=j.thresholds,r=pt(this.g,this.w,this.h);if(this.glare=r.glare,this.state=r.state||"none",r.state)return null;this.white=r.hi,this.spin=this.spin%(n.length-1)+1;let e=0;for(let o of[this.level,(this.level+this.spin)%n.length]){let s=this.candidates(r,n[o]),l=this.match(s,t);if(l)return this.level=o,l;e=Math.max(e,s.filter(u=>!u.edge).length)}return e===1&&(this.state="cut"),null}candidates(t,n){let{marks:r}=this.layout,{ax:e,ay:o,band:s}=r[0],{s:l,sw:u,sh:f,step:h}=t,p=t.lo+(t.hi-t.lo)*n,m=this.recent?this.project(this.pose,null):null,y=(c,d,g,x,k)=>{let M=C(g,c);return k.every(R=>L(l,u,f,c.x+(d.x-c.x)*R+(g.x-c.x)/M*(x/2),c.y+(d.y-c.y)*R+(g.y-c.y)/M*(x/2))>=p*v.probeLight)},a=[];for(let c of xt(t,p,v.minArea))c.edge&&!this.recent||bt.forEach((d,g)=>{let[x,k,M]=d.map(q=>c.q[q]);if(c.edge){if(x.x<v.cornerIn||x.y<v.cornerIn||x.x>=u-v.cornerIn||x.y>=f-v.cornerIn)return;let[q,X,b]=r[g].points.map(F=>m(F.x,F.y)),S=F=>({x:x.x+(F.x-q.x)/h,y:x.y+(F.y-q.y)/h});k=S(X),M=S(b)}let R=C(x,k),N=C(x,M);if(!R||!N||D(R/N,e/o)>v.armRatio)return;let A=Math.acos(((k.x-x.x)*(M.x-x.x)+(k.y-x.y)*(M.y-x.y))/(R*N)),I=Math.max(1,R*s/e),P=(R+N-I)*I;if(!(A>v.openMin&&A<v.openMax)||(c.edge?c.n>P*v.areaRatio:D(c.n,P)>v.areaRatio))return;let T=c.edge?v.edgeProbes:v.probes;!y(x,k,M,I,T)||!y(x,M,k,I,T)||a.push({kind:g,edge:c.edge,points:[x,k,M].map(t.up),arm:R*h})});return a.sort((c,d)=>c.edge-d.edge).slice(0,v.maxCandidates)}match(t,n){let r=this.combine(t.filter(e=>!e.edge));if(r||!n)return r;for(let[e,o]of t.slice(0,v.maxMoves).entries()){if(e&&this.late())return null;let s=this.relocate(o);if(s)return s}return null}pairs(t){return this.layout.marks[t.kind].points.map((n,r)=>({m:n,s:t.points[r]}))}relocate(t){let n=[...this.pose],[r,e]=this.layout.marks[t.kind].points,o=h=>this.project(n,null)(h.x,h.y);!t.edge&&!this.fresh&&(n[5]*=C(o(r),o(e))/t.arm);let s=_(n),l=o(r),u=s[6]*r.x+s[7]*r.y+n[5];n[3]+=(t.points[0].x-l.x)*u/this.cam.f,n[4]+=(t.points[0].y-l.y)*u/this.cam.f;let f=t.edge?null:this.solve(W(this.pairs(t)),n,this.bendNow(),null);return this.track(f?f.pose:n,w.reachFound,null)}combine(t){let{marks:n}=this.layout,r=E.maxError*this.unit,e=null,o=0;for(let s of t)for(let l of t){if(s.kind>=l.kind||D(s.arm,l.arm)>v.armRatio||++o>v.maxPairs)continue;if(o>1&&this.late())return e;let u=[s,l],f=n[s.kind].sy!==n[l.kind].sy,h=this.solve(W(u.flatMap(y=>this.pairs(y))),this.roughPose(s),this.bendNow(),f?J:null);if(!h||h.error>r*2)continue;let p=this.project(h.pose,h.skew);n.forEach((y,a)=>{if(a===s.kind||a===l.kind)return;let c=p(y.x,y.y),d=t.filter(g=>g.kind===a&&C(g.points[0],c)<s.arm*v.matchReach);d.length&&u.push(d.reduce((g,x)=>C(x.points[0],c)<C(g.points[0],c)?x:g))}),u.length>2&&(h=this.solve(W(u.flatMap(y=>this.pairs(y))),h.pose,this.bendNow(),h.skew||J)||h);let m=this.track(h.pose,w.reachFound,h.skew);if(!(!m||m.count<v.minMarks)&&((!e||m.count>e.count||m.count===e.count&&m.error<e.error)&&(e=m),e.count===n.length&&e.error<v.goodError*this.unit))return e}return e}roughPose(t){let{f:n,cx:r,cy:e}=this.cam,o=this.layout.marks[t.kind],[s,l]=t.points,u=Math.atan2(-o.sx*(l.y-s.y),-o.sx*(l.x-s.x)),f=n*o.ax/t.arm,h=Math.cos(u),p=Math.sin(u);return[0,0,u,(s.x-r)/n*f-(h*o.x-p*o.y),(s.y-e)/n*f-(p*o.x+h*o.y),f,this.bendNow()]}};var kt=new U,wt=et(()=>new OffscreenCanvas(1,1));self.onmessage=({data:{id:i,image:t,bitmap:n,layout:r,now:e,wantGray:o}})=>{n&&(t=wt(n,n.width,n.height),n.close());let s=nt(kt,t,r,e,o);self.postMessage({id:i,result:s},s.found?.gray?[s.found.gray.buffer]:[])};})();\n';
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
      return now - this.seenAt < MOTION.lostAfter * 1e3;
    }
    push(values, now) {
      if (!this.filters || !this.visible(now)) {
        this.filters = values.map(() => new Smooth());
        this.pos = null;
      }
      const dt = (now - this.seenAt) / 1e3;
      values.forEach((v, i) => this.filters[i].step(v, dt, this.set.speedCutoff));
      this.seenAt = now;
    }
    at(now) {
      if (!this.filters || !this.visible(now)) return null;
      const { spring, lead } = this.set, age = Math.max(0, now - this.seenAt) / 1e3, predicting = age < MOTION.leadSpan, ahead = lead + Math.min(age, MOTION.leadSpan), goal = this.filters.map((f) => f.x + f.v * ahead), speed = this.filters.map((f) => predicting ? f.v : 0);
      if (!this.pos) {
        this.pos = goal;
        this.vel = speed;
        this.drawnAt = now;
        return this.pos;
      }
      const dt = Math.max(0, now - this.drawnAt) / 1e3, decay = Math.exp(-spring * dt);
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
  var SECOND = 1e3;
  var STRAIGHT = { x: 0.5, y: 0.5, roll: 0 };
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
    need(o.curve === null || o.curve === 0 || Number.isFinite(o.curve) && o.curve >= o.inch * MM_PER_INCH / 2, "screen.curve");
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
      setState("none");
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
        await camera.start(onImage, onEnd);
      } catch (e) {
        detector.end();
        setState("off");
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
        const { found, L } = last, { cam } = found, project = skewed(projector(found.pose, cam, L.half.x), cam, found.skew || [0, 0]);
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
        return () => listeners[event].delete(listener);
      }
    };
  }

  // src/index.js
  var VERSION = true ? "0.1.0" : "source";
  return __toCommonJS(index_exports);
})();

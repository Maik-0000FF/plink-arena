// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Sights

   Every sight draws around the origin, one unit is one pixel at the normal size of the interface.
   All of them tilt with the camera. fixed: part that stays level. lit: glows in the chosen color, center: illuminated center of a black sight. color: key from THEME.sight. draw(p, i): p drawing helper, i readings (see sightInfo)
   rear(p): rear part of a sight with two parts, draw is the front part then. When the player lines them up, both move against each other, see sightPlanes
   ====================================================================== */
const SIGHT_GROUPS = { klassisch: 'Klassisch', optik: 'Zielfernrohr', visier: 'Mechanische Visierung', zukunft: 'Futuristisch' };
// Mil-dot: gap in the center, distance and number of the dots on each arm, end of the thick bars
const MIL_DOT = { inner: 6, step: 16, dots: 4, outer: 130 };
// Sight at the first start. It is illuminated, so it also shows the colors of the illumination
const FIRST_SIGHT = 'kreuz';
// The readings of the futuristic sights are part of their picture and stay the same in every language
const SIGHTS = {
  kreuz: {
    name: 'Kreuz',
    group: 'klassisch',
    lit: true,
    draw: p => {
      p.cross(6, 32);
      p.dot(0, 0, 1.8);
    },
  },
  punkt: { name: 'Leuchtpunkt', group: 'klassisch', lit: true, draw: p => p.dot(0, 0, 3.4) },
  kreis: {
    name: 'Kreis mit Punkt',
    group: 'klassisch',
    lit: true,
    draw: p => {
      p.arc(0, 0, 22);
      p.dot(0, 0, 2.2);
    },
  },
  winkel: {
    name: 'Winkel',
    group: 'klassisch',
    lit: true,
    draw: p => {
      p.line(-16, 20, 0, 0, 3);
      p.line(0, 0, 16, 20, 3);
    },
  },
  stachel: {
    name: 'Zielstachel',
    group: 'optik',
    color: 'black',
    draw: p => {
      p.line(-150, 0, -40, 0, 6);
      p.line(40, 0, 150, 0, 6);
      p.line(-40, 0, 40, 0, 1);
      p.shape([
        [-5, 150],
        [-5, 16],
        [0, 0],
        [5, 16],
        [5, 150],
      ]);
    },
    center: p => p.dot(0, 0, 1.8),
  },
  mildot: {
    name: 'Mil-Dot',
    group: 'optik',
    color: 'black',
    draw: p => {
      const { inner, step, dots, outer } = MIL_DOT,
        end = step * (dots + 1);
      for (const [x, y] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        p.line(x * inner, y * inner, x * end, y * end, 1.2);
        p.line(x * end, y * end, x * outer, y * outer, 6);
        for (let i = 1; i <= dots; i++) p.dot(x * i * step, y * i * step, 2.6);
      }
    },
    center: p => p.dot(0, 0, 1.8),
  },
  duplex: {
    name: 'Duplex',
    group: 'optik',
    color: 'black',
    draw: p => {
      p.cross(0, 44, 1.2);
      p.cross(44, 130, 7);
    },
    center: p => p.dot(0, 0, 1.8),
  },
  kimme: {
    name: 'Kimme und Korn',
    group: 'visier',
    color: 'black',
    draw: p =>
      p.shape([
        [-7, 50],
        [-7, 0],
        [7, 0],
        [7, 50],
      ]),
    center: p => p.dot(0, 8, 2.6),
    rear: p =>
      p.shape([
        [-72, 56],
        [-72, 0],
        [-14, 0],
        [-14, 24],
        [14, 24],
        [14, 0],
        [72, 0],
        [72, 56],
      ]),
  },
  ringkorn: {
    name: 'Ringkorn',
    group: 'visier',
    color: 'black',
    draw: p => {
      p.arc(0, 0, 30, 0, TAU, 6);
      p.line(0, 33, 0, 120, 7);
      p.line(-60, 0, -33, 0, 2);
      p.line(33, 0, 60, 0, 2);
    },
  },
  diopter: {
    name: 'Diopter',
    group: 'visier',
    color: 'black',
    draw: p => {
      p.arc(0, 0, 22, 0, TAU, 5);
      p.line(0, 25, 0, 66, 6);
    },
    rear: p => p.arc(0, 0, 66, 0, TAU, 26),
  },
  jaeger: {
    name: 'Jäger-Dreipunkt',
    group: 'zukunft',
    lit: true,
    draw: (p, i) => {
      const r = 26 - 15 * i.near,
        turn = (1 - i.near) * i.time * 1.6;
      p.glow(12);
      const at = [0, 1, 2].map(k => {
        const a = -Math.PI / 2 + turn + (k * TAU) / 3;
        return [Math.cos(a) * r, Math.sin(a) * r];
      });
      at.forEach(([x, y]) => p.dot(x, y, 3.6));
      p.glow(0);
      if (i.near > 0.6) p.shape(at, true, 1);
      if (i.lock) p.arc(0, 0, 22 + 3 * Math.sin(i.time * 14), 0, TAU, 1.5);
    },
  },
  cyborg: {
    name: 'Cyborg-Sicht',
    group: 'zukunft',
    color: 'red',
    draw: (p, i) => {
      const s = 62 - 24 * i.near,
        l = 18;
      for (const x of [-1, 1])
        for (const y of [-1, 1]) {
          p.line(x * s, y * s, x * (s - l), y * s, 2.5);
          p.line(x * s, y * s, x * s, y * (s - l), 2.5);
        }
      p.cross(8, 20, 1.5);
      p.arc(0, 0, 34, i.time * 1.3, i.time * 1.3 + 4.4, 1.5);
      p.line(-s, -s + ((i.time * 60) % (2 * s)), s, -s + ((i.time * 60) % (2 * s)), 0.8);
      p.text(T(i.lock ? 'ZIEL ERFASST' : 'SUCHE ZIEL'), 0, -s - 14, 'center', 13);
      ['CANT ' + sgn(i.cant, 1), 'DIST ' + fmt(i.dist, 2), 'MOVE ' + fmt(i.speed, 1)].forEach((t, n) =>
        p.text(t, s + 14, -s + 8 + n * 15, 'left', 11),
      );
    },
  },
  schiff: {
    name: 'Sternenschiff',
    group: 'zukunft',
    color: 'amber',
    draw: (p, i) => {
      const a = i.near * 0.9;
      p.ink('cyan');
      for (const s of [0, Math.PI]) {
        p.arc(0, 0, 46, s - 0.95 + a, s + 0.95 - a * 0.2, 5);
        p.arc(0, 0, 38, s + 1.3 + i.time * 0.5, s + 2.2 + i.time * 0.5, 2);
      }
      p.ink(i.lock ? 'red' : 'amber');
      for (let k = 0; k < 4; k++) {
        const q = Math.PI / 4 + (k * Math.PI) / 2,
          r = 26 - 10 * i.near;
        p.shape([
          [Math.cos(q) * r, Math.sin(q) * r],
          [Math.cos(q - 0.24) * (r + 11), Math.sin(q - 0.24) * (r + 11)],
          [Math.cos(q + 0.24) * (r + 11), Math.sin(q + 0.24) * (r + 11)],
        ]);
      }
      p.dot(0, 0, 2);
      p.text(i.lock ? T('ZIEL ERFASST') : T('Zielerfassung'), 0, 66, 'center', 12);
    },
  },
  jet: {
    name: 'Kampfjet',
    group: 'zukunft',
    color: 'green',
    draw: (p, i) => {
      p.arc(0, 0, 40, 0, TAU, 1.5);
      p.dot(0, 0, 2);
      for (let k = 0; k < 12; k++) {
        const a = (k * TAU) / 12;
        p.line(Math.cos(a) * 40, Math.sin(a) * 40, Math.cos(a) * (k % 3 ? 44 : 49), Math.sin(a) * (k % 3 ? 44 : 49), 1.5);
      }
      p.arc(0, 0, 33, -Math.PI / 2, -Math.PI / 2 + TAU * (0.15 + 0.85 * i.near), 3.5);
      if (i.lock)
        p.shape(
          [
            [-13, 0],
            [0, -13],
            [13, 0],
            [0, 13],
          ],
          true,
          2,
        );
    },
    fixed: (p, i) => {
      for (const s of [-1, 1]) {
        p.line(s * 62, 0, s * 96, 0, 1.5);
        p.line(s * 62, 0, s * 62, 6, 1.5);
      }
      p.text(fmt(i.speed, 1), -102, 0, 'right', 12);
      p.text(fmt(i.dist, 2), 102, 0, 'left', 12);
      p.text(i.lock ? 'LOCK' : sgn(i.cant, 0) + '°', 0, 64, 'center', 12);
    },
  },
  holo: {
    name: 'Hologramm',
    group: 'zukunft',
    color: 'cyan',
    draw: (p, i) => {
      p.glow(8);
      for (const [r, n, v, w] of [
        [18, 3, 1.4, 2.5],
        [28, 4, -0.9, 1.5],
        [40, 6, 0.5, 3],
      ]) {
        const q = r * (1 - 0.25 * i.near);
        for (let k = 0; k < n; k++) p.arc(0, 0, q, i.time * v + (k * TAU) / n, i.time * v + ((k + 0.62) * TAU) / n, w);
      }
      p.dot(0, 0, i.lock ? 4 : 2);
      p.glow(0);
      p.text(percent(i.near), 0, 56, 'center', 11);
    },
  },
  aus: { name: 'Aus (eigene Visierung am Controller)', group: 'klassisch', draw: () => {} },
};
const LOCK_REACH = 60;
function sightOptions() {
  return Object.entries(SIGHTS).map(([k, s]) => opt(k, T(SIGHT_GROUPS[s.group]) + ': ' + T(s.name)));
}

// LEDs: core color of the core, hot overexposed center, glow the glow around it. The values imitate common red (650 nm) and green (525 nm) diodes
const LEDS = {
  aus: { name: 'Aus' },
  rot: { name: 'Rot', core: '#ff2414', hot: '#ffc9b8', glow: '255,30,12' },
  gruen: { name: 'Grün', core: '#2dff52', hot: '#e6ffe2', glow: '40,255,90' },
  bernstein: { name: 'Bernstein', core: '#ffa31a', hot: '#fff0c8', glow: '255,150,20' },
};
const LED = {
  power: 0.6,
  step: 0.1,
  min: 0.1,
  bloom: 26,
  spread: 5,
  hotFrom: 0.35,
  halos: [
    [0.3, 1],
    [0.6, 0.9],
    [1.2, 0.8],
  ],
};
// Glowing lines: soft glow, rich core, at high brightness an almost white center. No edging, light has no edge
function ledPen(c, id, power) {
  const L = LEDS[id],
    b = clamp(power, 0, 1),
    base = sightPen(c, 'red'),
    light = (paint, w) => {
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.shadowColor = 'rgba(' + L.glow + ',' + (0.35 + 0.65 * b).toFixed(2) + ')';
      for (const [far, much] of LED.halos) {
        c.shadowBlur = (LED.spread + LED.bloom * b * far) * UI_SCALE;
        c.globalAlpha = (0.25 + 0.75 * b) * much;
        paint(w + 1.5 * b, 'rgba(' + L.glow + ',1)');
      }
      c.restore();
      c.save();
      c.globalAlpha = 0.45 + 0.55 * b;
      paint(w * (0.85 + 0.3 * b), L.core);
      if (b > LED.hotFrom) {
        c.globalAlpha = (b - LED.hotFrom) / (1 - LED.hotFrom);
        paint(w * 0.45, L.hot);
      }
      c.restore();
    },
    stroke = (path, w) => {
      c.lineCap = 'round';
      light((q, color) => {
        c.strokeStyle = color;
        c.lineWidth = q;
        c.stroke(path);
      }, w);
    },
    path = f => {
      const q = new Path2D();
      f(q);
      return q;
    };
  return {
    ...base,
    ink() {},
    glow() {},
    line(x0, y0, x1, y1, w = 1.6) {
      stroke(
        path(q => {
          q.moveTo(x0, y0);
          q.lineTo(x1, y1);
        }),
        w,
      );
    },
    cross(from, to, w = 1.6) {
      stroke(
        path(q => {
          for (const [x, y] of AXES) {
            q.moveTo(x * from, y * from);
            q.lineTo(x * to, y * to);
          }
        }),
        w,
      );
    },
    arc(x, y, r, a = 0, e = TAU, w = 1.6) {
      stroke(
        path(q => q.arc(x, y, r, a, e)),
        w,
      );
    },
    dot(x, y, r) {
      light((q, color) => circle(c, x, y, q / 2, color), r * 2);
    },
    shape(points, open, w = 1.5) {
      stroke(
        path(s => {
          points.forEach((v, k) => (k ? s.lineTo(...v) : s.moveTo(...v)));
          s.closePath();
        }),
        w,
      );
    },
  };
}
// Drawing helper: every line first with a light or dark edging, so that it stands out from every background
function sightPen(c, color) {
  let ink = THEME.sight[color],
    halo = color === 'black' ? THEME.sight.haloLight : THEME.sight.haloDark;
  c.lineCap = 'butt';
  c.lineJoin = 'round';
  const stroke = (path, w) => {
      c.strokeStyle = halo;
      c.lineWidth = w + 2.4;
      c.stroke(path);
      c.strokeStyle = ink;
      c.lineWidth = w;
      c.stroke(path);
    },
    path = f => {
      const q = new Path2D();
      f(q);
      return q;
    };
  const pen = {
    ink(name) {
      ink = THEME.sight[name];
      halo = name === 'black' ? THEME.sight.haloLight : THEME.sight.haloDark;
    },
    glow(r) {
      c.shadowBlur = r;
      c.shadowColor = r ? ink : 'transparent';
    },
    line(x0, y0, x1, y1, w = 2) {
      stroke(
        path(q => {
          q.moveTo(x0, y0);
          q.lineTo(x1, y1);
        }),
        w,
      );
    },
    cross(from, to, w = 2) {
      stroke(
        path(q => {
          for (const [x, y] of AXES) {
            q.moveTo(x * from, y * from);
            q.lineTo(x * to, y * to);
          }
        }),
        w,
      );
    },
    arc(x, y, r, a = 0, b = TAU, w = 2) {
      stroke(
        path(q => q.arc(x, y, r, a, b)),
        w,
      );
    },
    dot(x, y, r) {
      circle(c, x, y, r + 1.2, halo);
      circle(c, x, y, r, ink);
    },
    shape(points, open, w = 1.5) {
      const q = path(s => {
        points.forEach((v, k) => (k ? s.lineTo(...v) : s.moveTo(...v)));
        s.closePath();
      });
      if (open) {
        stroke(q, w);
        return;
      }
      c.strokeStyle = halo;
      c.lineWidth = 2.4;
      c.stroke(q);
      c.fillStyle = ink;
      c.fill(q);
    },
    text(s, x, y, align, size) {
      c.font = '600 ' + size + 'px ' + THEME.font.hud;
      c.textAlign = align;
      c.textBaseline = 'middle';
      c.strokeStyle = halo;
      c.lineWidth = 3;
      c.strokeText(s, x, y);
      c.fillStyle = ink;
      c.fillText(s, x, y);
    },
  };
  return pen;
}
/* Sights with two parts that the player lines up, by default on Hard: the player has to bring rear part, front part and target into one line.
   The barrel points where the camera points, the shot goes there. The eye stays where it was when the parts were last aligned.
   All places in mm from the center of the picture: x to the right, y down, z towards the player. aim: { x, y } on the screen
   Movement of the controller since then           What the eye sees
   none, or along the barrel, or rolled only       both parts on the aim
   moved or turned away from the eye               the parts drift apart, the rear one further
   held beside the eye or closer than it           null for a part the eye cannot see */
const barrelPoint = (camera, aim, s) => {
  const d = { x: aim.x - camera.x, y: aim.y - camera.y, z: -camera.z },
    k = s / Math.hypot(d.x, d.y, d.z);
  return { x: camera.x + d.x * k, y: camera.y + d.y * k, z: camera.z + d.z * k };
};
const alignedEye = (camera, aim) => barrelPoint(camera, aim, -SIGHT_LINE.eye);
function sightPlanes(camera, aim, eye) {
  // Where the line from the eye through a part meets the screen, as distance from the aim
  const seen = s => {
    const p = barrelPoint(camera, aim, s);
    if (p.z >= eye.z) return null;
    const k = eye.z / (eye.z - p.z);
    return { x: eye.x + (p.x - eye.x) * k - aim.x, y: eye.y + (p.y - eye.y) * k - aim.y };
  };
  return { rear: seen(-SIGHT_LINE.rear), front: seen(SIGHT_LINE.front) };
}
const EYE = { at: null }; // null: take it from the next image
// Distances of both parts from the aim in pixels, null when they are fixed to each other. The mouse has no place in the room, so there they always are
function movingParts() {
  if (!G.running || G.trial || G.s.align !== 'ein' || !SIGHTS[G.s.sight].rear) return null;
  const mm = mmPerPixel(),
    { camera } = CAM.aim,
    aim = { x: CAM.aim.sx * mm, y: CAM.aim.sy * mm };
  // During the countdown the player takes up position
  if (!EYE.at || G.countdown !== null) EYE.at = alignedEye(camera, aim);
  const parts = sightPlanes(camera, aim, EYE.at),
    pixels = p => p && { x: p.x / mm, y: p.y / mm };
  return { rear: pixels(parts.rear), front: pixels(parts.front) };
}
// Readings for the sight. near: closeness to the next target (0 to 1), lock: target in the sight, speed: unrest in mrad/s
const SIGHT_MOVE = { x: 0, y: 0, t: 0, speed: 0 };
// Unrest: measured every `every` s, not across a gap longer than `gap` s, follow: share by which the reading follows
const UNREST = { every: 0.02, gap: 0.5, follow: 0.15 };
function sightInfo(V) {
  const A = CAM.aim,
    now = performance.now() / 1000,
    dt = now - SIGHT_MOVE.t;
  if (dt > UNREST.every) {
    const v =
      dt < UNREST.gap ? (((Math.hypot(A.sx - SIGHT_MOVE.x, A.sy - SIGHT_MOVE.y) * mmPerPixel()) / Math.max(1, CAM.dist)) * 1000) / dt : 0;
    SIGHT_MOVE.speed += (v - SIGHT_MOVE.speed) * UNREST.follow;
    SIGHT_MOVE.x = A.sx;
    SIGHT_MOVE.y = A.sy;
    SIGHT_MOVE.t = now;
  }
  const info = {
    time: now,
    cant: A.cant,
    dist: CAM.dist / 1000,
    speed: SIGHT_MOVE.speed,
    near: 0,
    lock: false,
    parts: V && movingParts(),
  };
  if (!V) return info;
  const ln = V.lane,
    reach = LOCK_REACH * UI_SCALE;
  if (ln.targets) {
    let best = Infinity;
    for (const t of ln.targets) {
      if (!shootable(t)) continue;
      const p = targetPos(t),
        m = V.k / t.s,
        dx = A.sx - p.x * m,
        dy = A.sy + p.y * m,
        d = Math.hypot(dx, dy),
        r = FIGURES[t.fig].box.x1 * t.mm * m;
      if (d - r < best) {
        best = d - r;
        info.lock = hitTarget(t, A.sx / V.k, -A.sy / V.k);
      }
    }
    info.near = clamp(1 - best / reach, 0, 1);
  } else {
    const r = Math.hypot(A.sx, A.sy);
    info.near = clamp(1 - r / (reach * 3), 0, 1);
    info.lock = r < reach * 0.4;
  }
  return info;
}
const ON_AIM = { x: 0, y: 0 };
function drawSight(c, kind, x, y, info, scale = UI_SCALE) {
  const S0 = SIGHTS[kind];
  if (kind === 'aus') return;
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  const led = info.led || { id: M.led.get(), power: M.ledPower.get() };
  const on = led.id !== 'aus';
  // One part of the sight, tilted with the camera. at: distance from the aim in pixels, null when it is out of sight
  const part = (at, draw) => {
    if (!at) return;
    c.save();
    c.translate(at.x / scale, at.y / scale);
    c.rotate((info.cant * Math.PI) / 180);
    draw();
    c.restore();
  };
  const { front, rear } = info.parts || { front: ON_AIM, rear: ON_AIM };
  part(front, () => {
    S0.draw(S0.lit && on ? ledPen(c, led.id, led.power) : sightPen(c, S0.color || 'black'), info);
    if (S0.center && on) S0.center(ledPen(c, led.id, led.power), info);
  });
  // Closer to the eye, so it covers the front part
  if (S0.rear) part(rear, () => S0.rear(sightPen(c, S0.color)));
  if (S0.fixed) S0.fixed(sightPen(c, S0.color), info);
  c.restore();
}
// Sample picture for the menu. led: { id, power } instead of the chosen illumination
function previewSight(canvas, kind, led) {
  const k = panelRatio(),
    w = canvas.clientWidth || 240,
    h = 130;
  canvas.width = w * k;
  canvas.height = h * k;
  canvas.style.height = h + 'px';
  const c = canvas.getContext('2d');
  c.scale(k, k);
  c.fillStyle = linear(c, 0, 0, w, h, THEME.sight.preview);
  c.fillRect(0, 0, w, h);
  drawSight(c, kind, w / 2, h / 2, { time: 1, cant: 4, dist: 1.2, speed: 3.4, near: 0.5, lock: false, led }, 0.9);
}
// Switch to the next sight in the game and in the camera setup
function nextSight() {
  const ids = Object.keys(SIGHTS),
    id = ids[(ids.indexOf(M.sight.get()) + 1) % ids.length];
  chooseSight(id);
  setMsg(T(SIGHTS[id].name), T(SIGHT_GROUPS[SIGHTS[id].group]), TIMING.msgShort);
}
// Change the brightness in steps and the color of the illumination in the game
function changeLight(dir) {
  if (M.led.get() === 'aus') {
    setMsg(T('Beleuchtung') + ': ' + T('Aus'), '', TIMING.msgShort);
    return;
  }
  M.ledPower.set(clamp(Math.round((M.ledPower.get() + dir * LED.step) * 100) / 100, LED.min, 1));
  store('led_power', M.ledPower.get());
  setMsg(T('Leuchtstärke {0} %', Math.round(M.ledPower.get() * 100)), '', TIMING.msgShort);
}
function nextLight() {
  const ids = Object.keys(LEDS),
    id = ids[(ids.indexOf(M.led.get()) + 1) % ids.length];
  M.led.set(id);
  M.ledPower.setDisabled(id === 'aus');
  store('led', id);
  setMsg(T('Beleuchtung') + ': ' + T(LEDS[id].name), '', TIMING.msgShort);
}
function chooseSight(id) {
  M.sight.set(id);
  store('sight', id);
  if (G.s) G.s.sight = id;
}

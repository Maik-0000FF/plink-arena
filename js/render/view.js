// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

// In the trial the crosshair takes the place of the mouse pointer. Without a crosshair the pointer stays
function showPointer() {
  const hide = G.trial && G.running && !G.paused && G.s.sight !== 'aus';
  document.body.classList.toggle('aiming', hide);
}
function render() {
  showPointer();
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = C.mask;
  ctx.fillRect(0, 0, W, Hh);
  if (G.camTest) {
    renderCamTest();
    return;
  }
  if (!G.running) return;
  const V = viewParams(),
    ln = V.lane;
  drawScene(V);
  SCENES[ln.type].draw(V);
  drawEffects();
  if (G.look === 'retro' && G.run.disc.painted !== 'retro') pixelate();
  brighten();
  // Behind the pause page the camera cannot see the marks
  if (G.paused) return;
  drawMarks();
  if (CAM.visible()) drawSight(ctx, G.s.sight, V.cx + CAM.aim.sx, V.cy + CAM.aim.sy, sightInfo(V));
  if (G.finale) drawFinale();
  else if (G.countdown !== null || G.time - G.goT < START.goTime) {
    drawCountdown();
    // Answers to keys, such as "Center set"
    if (G.msg && CAM.visible()) drawMessage();
  } else drawMessage();
}
/* Dark scenes make a camera with automatic exposure expose longer, fast movements blur then.
   Players can choose to have white laid over the picture until the mean brightness reaches the value of the library.
   It makes the colors pale, so it is off by default.
   Exposure                           mean brightness          opacity
   fixed or turned off (target null)  any                      0
   automatic                          at least target          0
   automatic                          below                    as much as it takes to reach target */
function liftFor(mean, target) {
  return target === null || mean >= target ? 0 : (target - mean) / (255 - mean);
}
// Mean brightness wanted for the camera, null when the picture stays as it is
function liftTarget() {
  const on = M.brighten && M.brighten.get() === 'ein',
    color = on && CAM.pointer && CAM.pointer.background; // gray value "rgb(v, v, v)" or null
  return color ? Number(color.match(/\d+/)[0]) : null;
}
const LIFTED = { alpha: 0, goal: 0, at: -Infinity, small: null };
function brighten() {
  const now = performance.now() / 1000;
  if (now - LIFTED.at > LIFT.every) {
    const target = liftTarget();
    LIFTED.at = now;
    LIFTED.goal = target === null ? 0 : liftFor(meanLight(), target);
  }
  LIFTED.alpha += (LIFTED.goal - LIFTED.alpha) * LIFT.rate;
  if (LIFTED.alpha < 0.01) return;
  ctx.save();
  ctx.globalAlpha = LIFTED.alpha;
  ctx.fillStyle = C.frame;
  ctx.fillRect(0, 0, W, Hh);
  ctx.restore();
}
// Mean brightness of the picture drawn so far, 0 to 255
function meanLight() {
  const [w, h] = LIFT.size;
  if (!LIFTED.small) {
    const e = document.createElement('canvas');
    e.width = w;
    e.height = h;
    LIFTED.small = e.getContext('2d', { willReadFrequently: true });
  }
  LIFTED.small.drawImage(cv, 0, 0, w, h);
  const { data } = LIFTED.small.getImageData(0, 0, w, h);
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) sum += data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11;
  return sum / (w * h);
}
// Large text with an outline, centered horizontally
function centerText(s, y, px, fill, font) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.font = '800 ' + Math.round(px) + 'px ' + font;
  ctx.lineWidth = px * 0.14;
  ctx.strokeStyle = C.msgShadow;
  ctx.strokeText(s, W / 2, y);
  ctx.fillStyle = fill;
  ctx.fillText(s, W / 2, y);
}
// Final screen: grows for a moment and stays until the result follows
function drawFinale() {
  const p = Math.min(1, (performance.now() - G.finale.at) / 1000 / END.grow);
  ctx.save();
  ctx.globalAlpha = p;
  centerText(
    G.finale.text,
    Hh * END.at,
    Hh * END.size * (END.from + (1 - END.from) * p),
    S.gold,
    G.look === 'retro' ? THEME.font.retro : THEME.font.face,
  );
  ctx.restore();
}
// Large number in the center, the controls below it
function drawCountdown() {
  const counting = G.countdown !== null,
    phase = counting ? 1 - (G.countdown % 1) : (G.time - G.goT) / START.goTime,
    seen = CAM.visible(),
    text = counting ? String(Math.ceil(G.countdown)) : T('Los!');
  const font = G.look === 'retro' ? THEME.font.retro : THEME.font.face,
    size = Hh * START.size * (counting ? 1.25 - 0.25 * Math.min(1, phase * 3) : 0.7 + 0.2 * phase);
  ctx.save();
  ctx.globalAlpha = counting ? 1 : 1 - phase;
  const write = (s, y, px, fill) => centerText(s, y, px, fill, font);
  write(text, Hh * 0.46, size, S.gold);
  if (counting) {
    write(T(G.run.disc.name), Hh * 0.22, Hh * 0.05, C.msg);
    write(
      seen
        ? T(
            G.trial
              ? 'Ziele mit der Maus und löse mit der linken Maustaste aus'
              : 'Ziele mit der Kamera und löse mit der linken Maustaste aus',
          )
        : T('Richte die Kamera auf den Bildschirm') + ': ' + T(MARK_STATES[CAM.state]),
      Hh * 0.69,
      Hh * 0.032,
      C.msg,
    );
    write(T(G.trial ? 'Esc hält das Spiel an' : 'C setzt die Mitte, Esc hält das Spiel an'), Hh * 0.745, Hh * 0.026, C.msg);
  }
  ctx.restore();
}
// Still background, drawn once per lane and window size
function drawScene(V) {
  const ln = V.lane,
    key = [ln.id, W, Hh, DPR, G.look].join('|');
  if (CACHE.sceneKey !== key) {
    const c = layer(W, Hh);
    CACHE.sceneKey = key;
    SCENES[ln.type].paint(c, V);
    CACHE.scene = tuned(c.canvas, W, Hh);
  }
  ctx.drawImage(CACHE.scene, 0, 0, W, Hh);
}
// Adapt a picture to another look, unchanged in its own look
function tuned(img, w, h) {
  if (G.look === G.run.disc.painted) return img;
  const c = layer(w, h);
  c.filter = LOOKS[G.look].filter;
  c.drawImage(img, 0, 0, w, h);
  return c.canvas;
}
// Turn the whole picture into coarse pixels
function pixelate() {
  const h = RETRO_ROWS,
    w = Math.round((h * W) / Hh);
  let c = CACHE.retro;
  if (!c || c.canvas.width !== w) {
    const e = document.createElement('canvas');
    e.width = w;
    e.height = h;
    c = CACHE.retro = e.getContext('2d');
  }
  c.drawImage(cv, 0, 0, w, h);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(c.canvas, 0, 0, W, Hh);
  ctx.restore();
  scanlines(ctx, W, Hh);
}
function drawCard(V) {
  const ln = V.lane,
    k = V.k / V.d;
  faceRings(ctx, V.cx, V.cy, k, ln.hits, true);
}
function drawFigureTargets(V) {
  for (const t of [...V.lane.targets].sort(nearFirst).reverse()) {
    const p = targetPos(t),
      m = V.k / t.s,
      x = V.cx + p.x * m,
      y = V.cy - p.y * m,
      u = t.mm * m,
      base = y + FIGURES[t.fig].box.y1 * u,
      wPlate = 46 * u;
    ctx.fillStyle = S.shadow;
    ctx.beginPath();
    ctx.ellipse(x + 8 * u, base + 9 * u, 52 * u, 6 * u, 0, 0, Math.PI * 2);
    ctx.fill();
    // Base plate, hinge with bolt and pull cord for raising
    if (V.lane.type === 'figure') {
      ctx.fillStyle = linear(ctx, x - 5 * u, 0, x + 5 * u, 0, [S.postDark, S.postLight, S.postDark]);
      ctx.fillRect(x - 5 * u, base + 8 * u, 10 * u, Math.max(0, Hh - base));
    }
    ctx.strokeStyle = S.cord;
    ctx.lineWidth = Math.max(0.8, 0.8 * u);
    ctx.beginPath();
    ctx.moveTo(x + 30 * u, base + 4 * u);
    ctx.quadraticCurveTo(x + 40 * u, base + 40 * u, x + 26 * u, V.lane.type === 'figure' ? Hh : base + 16 * u);
    ctx.stroke();
    ctx.fillStyle = linear(ctx, 0, base, 0, base + 9 * u, [S.steelLight, S.steelDark, S.plateEdge]);
    ctx.fillRect(x - wPlate, base, wPlate * 2, 9 * u);
    ctx.fillStyle = linear(ctx, 0, base - 5 * u, 0, base + 2 * u, [S.steelLight, S.plateEdge]);
    ctx.fillRect(x - 20 * u, base - 4 * u, 40 * u, 6 * u);
    for (const o of [-38, -28, 28, 38]) {
      circle(ctx, x + o * u, base + 4.5 * u, 2.6 * u, S.plateEdge);
      circle(ctx, x + (o - 0.6) * u, base + 3.9 * u, 1.5 * u, S.steelLight);
    }
    drawFigure(ctx, t.fig, x, y, u, { fall: fallState(t), flip: t.flip });
    if (t.fallT === null) for (const h of t.hits) splash(ctx, x + h.x * m, y - h.y * m, m);
  }
}
function splash(c, x, y, k) {
  const r = Math.max(2, HOLE_R * 1.8 * k);
  circle(c, x, y, r, C.splash);
  circle(c, x, y, r * 0.45, S.steelDark);
}

/* ---------- Effects: splinters, points, dust (pixels) ---------- */
function burst(x, y, color, text) {
  if (color)
    for (let i = 0; i < FX.shards; i++) {
      const a = Math.random() * Math.PI * 2,
        v = FX.shardSpeed * rand(0.3, 1);
      G.fx.push({
        kind: 'shard',
        t: G.time,
        dur: FX.shardTime,
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 80,
        r: rand(2, 6),
        spin: rand(-12, 12),
        color,
      });
    }
  if (text) G.fx.push({ kind: 'text', t: G.time, dur: FX.popTime, x, y, text });
}
// The whole picture flashes in a color for a moment
function flash(color, dur = FX.flashTime, power = FX.flashPower) {
  G.fx.push({ kind: 'flash', t: G.time, dur, color, power });
}
// Can be turned off in the settings, without a built menu the default applies
function comicWordsOn() {
  return !M.words || M.words.get() === 'ein';
}
// Word in a jagged bubble, only in the comic look. points is shown small below it
function comicBurst(x, y, sound, points) {
  const words = COMIC_WORDS[sound];
  if (G.look !== 'comic' || !words || !comicWordsOn()) return false;
  const B = COMIC_BURST,
    r = Hh * B.size,
    edge = r * B.wide * 1.5;
  G.fx.push({
    kind: 'comic',
    t: G.time,
    dur: B.time,
    x: clamp(x, edge, W - edge),
    y: clamp(y - r * 1.3, r * 1.6, Hh - r * 1.6),
    r,
    tilt: rand(-B.tilt, B.tilt),
    color: pick(B.colors),
    word: T(pick(words)),
    points,
    jag: Array.from({ length: B.spikes * 2 }, () => rand(0.88, 1.12)),
  });
  return true;
}
function drawComicBurst(f, t) {
  const B = COMIC_BURST,
    grow = t < B.pop ? 0.4 + (0.75 * t) / B.pop : 1.15 - 0.15 * Math.min(1, (t - B.pop) / B.pop);
  ctx.translate(f.x, f.y);
  ctx.rotate(f.tilt);
  ctx.scale(grow, grow);
  ctx.globalAlpha = Math.min(1, (f.dur - t) / 0.2);
  ctx.font = '900 ' + Math.round(f.r * 0.82) + 'px ' + THEME.font.comic;
  const wide = Math.max(B.wide, ((ctx.measureText(f.word).width / 2 / f.r) * 1.3) / B.inner);
  const shape = s => {
    ctx.beginPath();
    f.jag.forEach((j, i) => {
      const a = (i * Math.PI) / B.spikes,
        q = f.r * s * j * (i % 2 ? B.inner : 1.12);
      ctx.lineTo(Math.cos(a) * q * wide, Math.sin(a) * q * 1.15);
    });
    ctx.closePath();
  };
  ctx.lineJoin = 'round';
  ctx.strokeStyle = S.outline;
  ctx.lineWidth = f.r * 0.16;
  shape(1.12);
  ctx.fillStyle = S.stripeRed;
  ctx.fill();
  ctx.stroke();
  shape(0.92);
  ctx.fillStyle = f.color;
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const y = f.points ? -f.r * 0.14 : 0;
  ctx.lineWidth = f.r * 0.2;
  ctx.strokeText(f.word, 0, y);
  ctx.fillStyle = S.white;
  ctx.fillText(f.word, 0, y);
  if (f.points) {
    ctx.font = '900 ' + Math.round(f.r * 0.46) + 'px ' + THEME.font.comic;
    ctx.lineWidth = f.r * 0.13;
    ctx.strokeText(f.points, 0, f.r * 0.5);
    ctx.fillStyle = S.gold;
    ctx.fillText(f.points, 0, f.r * 0.5);
  }
}
function drawEffects() {
  G.fx = G.fx.filter(f => G.time - f.t < f.dur);
  for (const f of G.fx) {
    const t = G.time - f.t;
    ctx.save();
    ctx.globalAlpha = 1 - t / f.dur;
    if (f.kind === 'shard') {
      ctx.translate(f.x + f.vx * t, f.y + f.vy * t + (FX.gravity * t * t) / 2);
      ctx.rotate(f.spin * t);
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.moveTo(-f.r, -f.r * 0.6);
      ctx.lineTo(f.r, 0);
      ctx.lineTo(-f.r * 0.4, f.r);
      ctx.fill();
    } else if (f.kind === 'comic') drawComicBurst(f, t);
    else if (f.kind === 'beam') {
      const V = viewParams(),
        x = V.cx + f.x * V.k,
        y = V.cy - f.y * V.k;
      ctx.strokeStyle = S.beam;
      ctx.lineCap = 'round';
      for (const [w, a] of [
        [12, 0.25],
        [4, 0.9],
      ]) {
        ctx.globalAlpha = a * (1 - t / f.dur);
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(V.cx - 18, Hh);
        ctx.lineTo(x, y);
        ctx.moveTo(V.cx + 18, Hh);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
    } else if (f.kind === 'flash') {
      ctx.globalAlpha *= f.power;
      ctx.fillStyle = f.color;
      ctx.fillRect(0, 0, W, Hh);
    } else if (f.kind === 'puff') circle(ctx, f.x, f.y - 12 * t, 4 + 26 * t, S.dust);
    else {
      ctx.translate(f.x, f.y);
      ctx.scale(UI_SCALE, UI_SCALE);
      ctx.translate(-f.x, -f.y);
      ctx.font = THEME.font.pop;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 5;
      ctx.strokeStyle = C.msgShadow;
      ctx.fillStyle = S.gold;
      const y = f.y - FX.popRise * t;
      ctx.strokeText(f.text, f.x, y);
      ctx.fillText(f.text, f.x, y);
    }
    ctx.restore();
  }
}

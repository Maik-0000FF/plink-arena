// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

// Small picture on the card of a game
function cardArt(c, id) {
  const [w, h] = CARD_ART.size,
    cx = w / 2,
    cy = h / 2,
    fig = (f, x, y, u, o) => drawFigure(c, f, x, y, u, o);
  c.fillStyle = linear(c, 0, 0, w, h, CARD_ART.bg[id]);
  c.fillRect(0, 0, w, h);
  if (id === 'ringe') faceRings(c, cx, cy, h * 0.0118, []);
  else if (id === 'labyrinth') {
    mazeCard(c, w, h);
    fig('pixSchleim', cx - 46, cy + 26, 0.5);
    fig('pixGeist', cx + 38, cy + 4, 0.42);
    scanlines(c, w, h);
  } else if (id === 'gelaende') {
    fig('fuchs', cx - 74, cy + 6, h * 0.0058);
    fig('hahn', cx, cy + 8, h * 0.0054);
    fig('baer', cx + 74, cy + 6, h * 0.0056);
  } else if (id === 'stern') {
    c.save();
    c.translate(cx, cy + 4);
    const k = h * 0.0009;
    c.scale(k, k);
    starStand(c, 400);
    starArms(c, 0.3);
    for (let i = 0; i < STAR.plates; i++) {
      const p = starPoint(0.3 + (i * 2 * Math.PI) / STAR.plates);
      fig('platte', p.x, -p.y, STAR.size / 96, { color: S.balloons[i] });
    }
    c.restore();
  } else if (id === 'weltraum') {
    const rnd = seeded(4);
    for (let i = 0; i < 60; i++) circle(c, rnd() * w, rnd() * h, 0.5 + rnd() * 1.2, S.spaceStars[i % S.spaceStars.length]);
    fig('asteroid', 46, 82, 0.45);
    fig('ufo', cx, cy - 4, 0.85);
    fig('alien', w - 46, 72, 0.62);
  } else if (id === 'invasion') {
    INVASION.rows.slice(1).forEach((f, r) => {
      for (let i = 0; i < 6; i++) fig(f, cx + (i - 2.5) * 36, 28 + r * 28, 0.3);
    });
    scanlines(c, w, h);
  } else if (id === 'flug') {
    retroGround(c, w, h, h * 0.78, 5);
    fig('pixVogel', 84, 44, 0.62);
    fig('pixVogel', 176, 60, 0.62, { flip: true });
    scanlines(c, w, h);
  } else if (id === 'laufend') {
    c.fillStyle = S.rail;
    c.fillRect(0, cy - 48, w, 4);
    for (const [x, a] of [
      [70, 0.2],
      [105, 0.45],
      [146, 1],
    ]) {
      c.globalAlpha = a;
      faceRings(c, x, cy + 6, 1.05, []);
    }
    c.globalAlpha = 1;
  } else if (id === 'bude') {
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? S.stripeWhite : S.stripeRed;
      c.fillRect((i * w) / 8, 0, w / 8, 18);
      circle(c, ((i + 0.5) * w) / 8, 18, w / 16, c.fillStyle);
    }
    fig('blechente', cx - 70, cy + 22, 0.6);
    fig('blechente', cx + 4, cy + 22, 0.6);
    fig('ballon', cx + 82, cy + 18, 0.55);
  } else fig('eule', cx, cy + 6, h * 0.0068);
}

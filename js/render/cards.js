// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ---------- Pictures of paper targets in millimeters (k = pixels per mm) ---------- */
function holeAt(c, cx, cy, k, h, highlight) {
  const r = Math.max(1.2, HOLE_R * k);
  c.fillStyle = C.hole;
  c.beginPath();
  c.arc(cx + h.x * k, cy - h.y * k, r, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = highlight ? C.lastHole : C.holeRim;
  c.lineWidth = highlight ? 2 : 1;
  c.stroke();
}
function faceRings(c, cx, cy, k, hits, highlightLast) {
  const T = TARGETS.issf10,
    half = T.cardMm / 2;
  c.fillStyle = C.paper;
  c.fillRect(cx - half * k, cy - half * k, 2 * half * k, 2 * half * k);
  c.fillStyle = C.ink;
  c.beginPath();
  c.arc(cx, cy, T.blackR * k, 0, Math.PI * 2);
  c.fill();
  c.lineWidth = Math.max(0.6, 0.1 * k);
  for (let n = 1; n <= 9; n++) {
    const r = T.tenR + T.ringStep * (10 - n);
    c.strokeStyle = r < T.blackR - 0.01 ? C.paper : C.ink;
    c.beginPath();
    c.arc(cx, cy, r * k, 0, Math.PI * 2);
    c.stroke();
  }
  c.fillStyle = C.paper;
  c.beginPath();
  c.arc(cx, cy, Math.max(0.5, T.tenR * k), 0, Math.PI * 2);
  c.fill();
  const fs = 1.8 * k;
  if (fs >= 6) {
    c.font = fs.toFixed(0) + 'px ' + THEME.font.face;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (let n = 1; n <= 8; n++) {
      const r = T.tenR + T.ringStep * (10 - n) - T.ringStep / 2;
      c.fillStyle = r < T.blackR ? C.paper : C.ink;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        c.fillText(String(n), cx + dx * r * k, cy + dy * r * k);
    }
  }
  hits.forEach((h, i) => holeAt(c, cx, cy, k, h, highlightLast && i === hits.length - 1));
}

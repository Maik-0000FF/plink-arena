// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Helper functions
   ====================================================================== */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
function pickWeighted(list) {
  let r = Math.random() * list.reduce((a, [, w]) => a + w, 0);
  for (const [v, w] of list) {
    if ((r -= w) <= 0) return v;
  }
  return list[list.length - 1][0];
}
function fmt(v, d = 1) {
  return Number.isFinite(v) ? (LANG === 'de' ? v.toFixed(d).replace('.', ',') : v.toFixed(d)) : '-';
}
function sgn(v, d = 1) {
  return (v > 0 ? '+' : '') + fmt(v, d);
}
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

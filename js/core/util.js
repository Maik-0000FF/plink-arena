// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Helper functions
   ====================================================================== */
const TAU = Math.PI * 2;
// One step to each side along both axes. Whether +y is up or down depends on who uses them
const AXES = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
const byId = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
// Copy in random order, every order has the same chance (Fisher-Yates). random: from 0 up to, but not including 1
function shuffled(list, random = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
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

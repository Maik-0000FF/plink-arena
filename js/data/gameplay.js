// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Data: triggers, targets, games
   ====================================================================== */
// sound: played on firing, reload: pause until the next shot in s, miss: sound of a miss, beam: visible beam
const SHOTS = {
  laser: { sound: 'laser', miss: 'fehl', reload: 0.28, beam: true },
  korken: { sound: 'repeater', miss: 'holz', reload: 0.45 },
  scheibe: { sound: 'match', miss: 'none', reload: 0.8 },
};
const HOLE_R = 2.25; // radius of a hit in mm
const TARGETS = {
  figure: { name: 'Klappziel' },
  issf10: { name: 'Ringscheibe', cardMm: 80, blackR: 15.25, ringStep: 2.5, tenR: 0.25 },
};
// look: look when none was chosen. tune: music or ambience in its own look, outdoors birds and wind instead of music. painted: look in which background and figures are painted, in every other one they are adapted. stage: name of a section in games with lives
const DISCIPLINES = {
  bude: {
    look: 'comic',
    painted: 'comic',
    tune: 'comic',
    shot: 'korken',
    name: 'Schießbude',
    short: 'Enten, Pfeifen und Ballons auf Zeit',
    desc: 'Laufende Enten und Hasen, Tonpfeifen, Rosen, Sterne, Ballons und ein Drehrad. So viele Punkte wie möglich, bis die Zeit abläuft.',
    mode: 'score',
    lane: 'booth',
    counts: [30, 60, 90, 120],
    countLabel: 'Sekunden',
  },
  weltraum: {
    look: 'comic',
    painted: 'comic',
    tune: 'space',
    shot: 'laser',
    name: 'Weltraum',
    short: 'Ufos, Asteroiden und Kometen',
    desc: 'Ufos, Aliens, Asteroiden und schnelle Kometen ziehen vorbei. Der Astronaut kostet Punkte.',
    mode: 'score',
    lane: 'space',
    counts: [30, 60, 90, 120],
    countLabel: 'Sekunden',
  },
  labyrinth: {
    look: 'retro',
    painted: 'retro',
    tune: 'maze',
    shot: 'laser',
    name: 'Pixel-Labyrinth',
    short: 'Retro: Unterwegs in 3D-Gängen',
    desc: 'Arcade im Stil früher 3D-Spiele: Du fährst von selbst durch ein Labyrinth. Triff Schleimis, Geister und Roboter, bevor sie dich erreichen, sonst verlierst du ein Leben. Truhen und Kristalle bringen Extrapunkte, hinter dem Ausgang wartet die nächste Ebene.',
    mode: 'score',
    lane: 'maze',
    lives: true,
    stage: 'Ebene',
    counts: [1, 3, 5],
    countLabel: 'Leben',
  },
  invasion: {
    look: 'retro',
    painted: 'retro',
    tune: 'retro',
    shot: 'laser',
    name: 'Pixel-Invasion',
    short: 'Retro: Die Formation rückt näher',
    desc: 'Arcade im Stil alter Konsolen: Die Pixel-Aliens rücken Reihe um Reihe vor und werden immer schneller. Erreichen sie den Boden, verlierst du ein Leben.',
    mode: 'score',
    lane: 'invasion',
    lives: true,
    stage: 'Welle',
    counts: [1, 3, 5],
    countLabel: 'Leben',
  },
  flug: {
    look: 'retro',
    painted: 'retro',
    tune: 'retro',
    shot: 'laser',
    name: 'Pixel-Flug',
    short: 'Retro: Vögel im Zickzack',
    desc: 'Arcade im Stil alter Konsolen: Pixelvögel steigen aus dem Gras auf und fliegen im Zickzack. Entkommt einer, verlierst du ein Leben. Jede Welle ist schneller.',
    mode: 'score',
    lane: 'flight',
    lives: true,
    stage: 'Welle',
    counts: [1, 3, 5],
    countLabel: 'Leben',
  },
  stern: {
    look: 'comic',
    tune: 'outdoor',
    shot: 'korken',
    name: 'Texas Star',
    short: 'Fünf Platten, die ins Pendeln geraten',
    desc: 'Fünf Platten an einem drehbaren Stern. Jeder Treffer bringt den Stern aus dem Gleichgewicht, er pendelt immer stärker. Die Zeit läuft vom Start bis zur letzten Platte.',
    mode: 'clear',
    lane: 'star',
    counts: [1, 3, 5],
    countLabel: 'Runden',
  },
  gelaende: {
    look: 'comic',
    tune: 'outdoor',
    shot: 'korken',
    name: 'Klappziel-Gelände',
    short: 'Acht Figuren gegen die Uhr',
    desc: 'Acht Klappfiguren stehen zugleich auf der Wiese, manche nah, manche weit weg. Die Zeit läuft vom Start bis zur letzten Figur.',
    mode: 'clear',
    lane: 'field',
    figures: true,
    counts: [1, 3, 5],
    countLabel: 'Runden',
  },
  laufend: {
    look: 'comic',
    shot: 'scheibe',
    name: 'Laufende Scheibe',
    short: 'Ein Schuss je Lauf, erst langsam, dann schnell',
    desc: 'Die Ringscheibe fährt quer durch das Fenster, ein Schuss je Lauf. Die erste Hälfte läuft langsam, die zweite schnell.',
    mode: 'runner',
    lane: 'runner',
    counts: [10, 20, 40],
    countLabel: 'Läufe',
  },
  ringe: {
    look: 'comic',
    tune: 'outdoor',
    shot: 'scheibe',
    name: 'Ringscheibe',
    short: 'In Ruhe auf die Zehn zielen',
    desc: 'Eine Scheibe, zehn Ringe, keine Uhr. Höchstens 10,9 Punkte je Schuss.',
    mode: 'series',
    counts: [10, 20, 40],
    countLabel: 'Schuss',
  },
  free: {
    look: 'comic',
    tune: 'outdoor',
    shot: 'korken',
    name: 'Freies Training',
    short: 'Üben ohne Uhr und Punkte',
    desc: 'Klappziel oder Ringscheibe, so lange du willst. X stellt ein neues Ziel auf, Esc öffnet die Pause.',
    mode: 'free',
    counts: [0],
    countLabel: 'Schuss',
  },
};
// Measures in mm: r arm length, size plate diameter, hub inertia of the hub in plates
const STAR = { dist: 12, plates: 5, r: 360, size: 105, arm: 11, hub: 1.2, damping: 0.12, dropTime: 1.2, frac: 0.8 };
// Size of a plate in mm per unit of its figure, which is 96 units wide
const PLATE_MM = STAR.size / 96;
const GRAVITY = 9.80665;
// Tone of a series of hits: rises by this much with each one, up to max
const STREAK = { max: 12, rise: 0.06 };
const COUNTDOWN = 5,
  TICK_RISE = 0.12, // how much the tone rises with each of the last seconds
  CARD_DIST = 10,
  FREE_PLATE = { d: 30, r: 100 };

// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Data: figures of the knockdown targets and of the shooting gallery

   Units: 100 units are about the height of a figure, the origin is the center, y points down.
   e: ellipse [x, y, rx, ry, rotation], p: polygon, s: smoothed, c: color (otherwise the base color), n: does not count as a hit
   ====================================================================== */
// The measures of each figure stay on one line, the formatter leaves the table out
// prettier-ignore
const FIGURES = {
  hase: { name: 'Hase', c: '#8b6f4e', size: 240, eyes: [[21, -35]], parts: [{ e: [8, -56, 4.5, 17, -0.2] }, { e: [17, -57, 4.5, 17, 0.1] }, { e: [-33, 30, 7, 7], c: '#e9e2d4' }, { e: [0, 6, 22, 32, 0.15] }, { e: [-12, 24, 22, 19] },
    { p: [[10, 8], [24, 10], [22, 44], [12, 44]] }, { e: [-2, 43, 24, 5] }, { e: [16, -32, 14, 12, -0.15] }] },
  kraehe: { name: 'Krähe', c: '#2c3038', size: 220, eyes: [[28, -27]], parts: [{ p: [[-14, 8], [-52, 34], [-44, 42], [-6, 20]] }, { p: [[-2, 14], [2, 14], [3, 44], [-1, 44]] }, { p: [[6, 12], [10, 12], [13, 44], [9, 44]] }, { e: [8, 45, 13, 2.5] },
    { e: [0, 0, 31, 18, -0.6] }, { e: [25, -24, 13, 12] }, { p: [[35, -31], [57, -22], [35, -16]], c: '#15171b' }] },
  ratte: { name: 'Ratte', c: '#7a7168', size: 200, eyes: [[41, 0]], parts: [{ p: [[-28, 10], [-56, 20], [-73, 7], [-70, 3], [-56, 13], [-28, 0]], c: '#b98f86', s: 1 }, { e: [-12, 20, 12, 3.5], c: '#b98f86' }, { e: [16, 20, 10, 3.5], c: '#b98f86' },
    { e: [0, 0, 34, 19] }, { e: [-14, 3, 22, 18] }, { e: [34, 4, 17, 11, 0.2] }, { p: [[42, -5], [60, 9], [40, 14]] }, { e: [27, -11, 7, 8], c: '#b98f86' }] },
  eichhoernchen: { name: 'Eichhörnchen', c: '#a4532a', size: 220, eyes: [[18, -32]], parts: [{ p: [[-10, 32], [-34, 34], [-46, 8], [-40, -26], [-26, -48], [-8, -46], [-12, -34], [-22, -26], [-22, -4], [-14, 14]], s: 1 },
    { p: [[6, -38], [8, -55], [14, -40]] }, { p: [[14, -41], [20, -54], [23, -36]] }, { e: [1, 2, 19, 28, 0.1] }, { e: [-4, 20, 20, 15] }, { e: [14, -30, 14, 12] }, { e: [20, -4, 10, 4, -0.3] }, { e: [4, 36, 18, 4.5] }, { e: [13, 4, 6, 15, 0.1], c: '#f0e3cd' }] },
  ente: { name: 'Stockente', c: '#8a6b4a', size: 220, eyes: [[33, -35]], parts: [{ p: [[-30, -2], [-56, -16], [-46, 6], [-30, 14]] }, { p: [[-4, 18], [0, 18], [0, 27], [-4, 27]], c: '#d9822b' }, { e: [2, 27, 14, 3], c: '#d9822b' }, { p: [[40, -37], [60, -29], [58, -24], [40, -26]], c: '#e0b23a' },
    { p: [[14, -2], [19, -32], [38, -32], [35, 6]], c: '#1f6b45' }, { e: [29, -32, 14, 12], c: '#1f6b45' }, { p: [[15, -10], [36, -10], [36, -5], [14, -5]], c: '#f2f0ea' }, { e: [-2, 4, 36, 19, -0.08] }, { e: [-8, 2, 21, 10, -0.1], c: '#6d5238' }] },
  taube: { name: 'Taube', c: '#7c8798', size: 210, eyes: [[27, -27]], parts: [{ p: [[-16, 6], [-54, 26], [-48, 35], [-8, 19]], c: '#525c6b' }, { p: [[-1, 15], [3, 15], [4, 42], [0, 42]], c: '#c0563f' }, { p: [[8, 13], [12, 13], [15, 42], [11, 42]], c: '#c0563f' }, { e: [9, 43, 12, 2.5], c: '#c0563f' },
    { p: [[32, -28], [45, -22], [32, -19]], c: '#3a3f47' }, { e: [18, -14, 12, 11, -0.6], c: '#4f7f74' }, { e: [24, -25, 11, 10] }, { e: [0, 0, 30, 19, -0.45] }] },
  fuchs: { name: 'Fuchs', c: '#c8622a', size: 300, eyes: [[17, -39]], parts: [{ p: [[-18, 45], [-58, 42], [-65, 20], [-50, 13], [-36, 27], [-16, 29]], s: 1 }, { e: [-59, 23, 7, 9], c: '#f3ece0' }, { p: [[-5, -41], [-5, -65], [8, -47]] }, { p: [[6, -46], [13, -65], [18, -43]] },
    { p: [[-6, -28], [12, -26], [21, -2], [23, 45], [-25, 45], [-27, 14], [-17, -8]], s: 1 }, { p: [[-7, -44], [14, -48], [42, -31], [17, -21], [-6, -24]] }, { p: [[14, -28], [42, -31], [17, -21]], c: '#f3ece0' }, { e: [14, 0, 6, 18, -0.1], c: '#f3ece0' }] },
  wildschwein: { name: 'Wildschwein', c: '#4d4239', size: 300, eyes: [[37, -5]], parts: [{ p: [[-32, 12], [-21, 16], [-24, 42], [-31, 42]] }, { p: [[-18, 18], [-8, 18], [-12, 42], [-18, 42]] }, { p: [[12, 16], [22, 16], [19, 42], [13, 42]] }, { p: [[24, 14], [34, 12], [32, 42], [26, 42]] },
    { p: [[-41, -7], [-54, 3], [-52, 8], [-39, 3]] }, { p: [[23, -18], [28, -35], [37, -13]] }, { e: [-2, 0, 42, 25] }, { e: [12, -8, 26, 22] }, { p: [[24, -18], [60, 7], [58, 17], [26, 20]] }, { e: [59, 12, 4, 6], c: '#8a6a60' }, { p: [[47, 15], [52, 4], [54, 15]], c: '#f3ece0' }] },
  hahn: { name: 'Hahn', c: '#a33a1f', size: 260, eyes: [[27, -42]], parts: [{ p: [[-16, 4], [-33, -12], [-33, -44], [-52, -42], [-63, -16], [-54, 7], [-34, 17], [-14, 14]], c: '#1d4a3a', s: 1 }, { p: [[-3, 15], [1, 15], [2, 44], [-2, 44]], c: '#d9a032' }, { p: [[6, 15], [10, 15], [12, 44], [8, 44]], c: '#d9a032' }, { e: [6, 45, 13, 2.5], c: '#d9a032' },
    { p: [[14, -44], [15, -59], [21, -51], [26, -61], [29, -51], [35, -56], [33, -42]], c: '#d02a22' }, { p: [[33, -45], [44, -39], [33, -36]], c: '#e0b23a' }, { p: [[6, -8], [15, -40], [33, -38], [27, 8]], c: '#d19a2e' }, { e: [25, -41, 9.5, 9], c: '#d19a2e' }, { e: [32, -30, 4, 7], c: '#d02a22' },
    { e: [0, 0, 28, 20, -0.2] }] },
  baer: { name: 'Bär', c: '#5f412b', size: 320, eyes: [[-2, -42], [11, -42]], parts: [{ e: [-11, -52, 6.5, 6.5] }, { e: [18, -52, 6.5, 6.5] }, { e: [-26, -2, 9, 20, 0.4] }, { e: [27, -2, 9, 20, -0.4] }, { e: [-14, 42, 13, 10] }, { e: [14, 42, 13, 10] }, { e: [0, 8, 29, 34] },
    { e: [4, -38, 19, 16] }, { e: [5, -33, 9, 7], c: '#b08a62' }, { e: [5, -36, 3.5, 2.5], c: '#1a1512' }] },
  eule: { name: 'Eule', c: '#8c6a45', size: 230, eyes: [[-9, -33], [9, -33]], parts: [{ p: [[-21, -36], [-22, -58], [-7, -47]] }, { p: [[21, -36], [22, -58], [7, -47]] }, { e: [-8, 37, 8, 4], c: '#d9a032' }, { e: [8, 37, 8, 4], c: '#d9a032' }, { e: [0, 2, 25, 35] }, { e: [0, -32, 22, 18] },
    { e: [-9, -33, 9, 9], c: '#ead9b8' }, { e: [9, -33, 9, 9], c: '#ead9b8' }, { p: [[-3, -28], [3, -28], [0, -19]], c: '#d9a032' }, { e: [-20, 4, 6, 24, 0.15], c: '#6b4e31' }, { e: [20, 4, 6, 24, -0.15], c: '#6b4e31' }] },
  widder: { name: 'Widder', c: '#d8cdb8', size: 300, eyes: [[43, -20]], parts: [{ p: [[-27, 12], [-18, 14], [-20, 44], [-26, 44]], c: '#4a4038' }, { p: [[-14, 16], [-6, 16], [-9, 44], [-14, 44]], c: '#4a4038' }, { p: [[10, 16], [18, 16], [16, 44], [11, 44]], c: '#4a4038' }, { p: [[21, 14], [29, 12], [28, 44], [23, 44]], c: '#4a4038' },
    { e: [-37, -4, 6, 9, 0.4] }, { e: [40, -16, 14, 9, 0.5], c: '#4a4038' }, { e: [0, 0, 37, 22] }, { e: [24, -10, 15, 15] }, { e: [30, -21, 11, 11], c: '#a98350' }, { e: [31, -20, 5, 5], c: '#7d5c33' }] },
  platte: { name: 'Runde Platte', c: '#5d6f51', size: 200, eyes: [], parts: [{ e: [0, 0, 48, 48] }] },
  flasche: { name: 'Flasche', c: '#2f6b3c', size: 260, eyes: [], parts: [{ p: [[-7, -50], [7, -50], [7, -26], [17, -13], [-17, -13], [-7, -26]] }, { p: [[-17, -14], [17, -14], [18, 48], [-18, 48]] }, { p: [[-17, 18], [17.5, 18], [17.5, 38], [-17.5, 38]], c: '#e8dcb8' }, { p: [[-8, -56], [8, -56], [8, -47], [-8, -47]], c: '#b8902e' }] },
  dose: { name: 'Dose', c: '#b0362c', size: 170, eyes: [], parts: [{ p: [[-25, -34], [25, -34], [25, 34], [-25, 34]] }, { e: [0, 34, 25, 5], c: '#9aa0a5' }, { e: [0, -34, 25, 5], c: '#c4c9cd' }, { p: [[-25, 18], [25, 18], [25, 25], [-25, 25]], c: '#f0ead8' }] },
  // Shooting gallery
  blechente: { style: 'comic', c: '#ffcf33', eyes: [[31, -26]], parts: [{ p: [[-26, -4], [-50, -20], [-42, 8], [-24, 16]] }, { p: [[38, -28], [58, -19], [38, -12]], c: '#ff7a1f' }, { e: [0, 6, 35, 20] }, { e: [26, -22, 16, 15] }, { e: [-6, 4, 19, 10, -0.15], c: '#ffb01f' }] },
  blechhase: { style: 'comic', c: '#ffa566', eyes: [[38, -15]], parts: [{ e: [22, -30, 4.5, 15, -0.8] }, { e: [27, -29, 4.5, 15, -0.5] }, { e: [-36, -6, 7, 6], c: '#ffffff' }, { p: [[-28, 0], [-14, 10], [-48, 30], [-54, 24]] }, { p: [[16, 6], [28, 2], [54, 22], [49, 28]] }, { e: [0, 0, 36, 17, -0.08] }, { e: [34, -12, 14, 12, 0.1] }] },
  pfeife: { style: 'comic', c: '#fffaf0', eyes: [], parts: [{ p: [[-4, -10], [4, -10], [5, 46], [-5, 46]] }, { p: [[-13, -40], [15, -40], [11, -8], [-8, -4]], s: 1 }, { e: [1, -37, 12, 4], c: '#d9b98a' }] },
  rose: { style: 'comic', c: '#ffffff', eyes: [], shard: '#ff4668', parts: [{ p: [[-5, 2], [5, 2], [5, 46], [-5, 46]] }, { e: [-9, -6, 10, 4, 0.5], c: '#3fc25a', n: 1 }, { e: [9, -6, 10, 4, -0.5], c: '#3fc25a', n: 1 }, { e: [0, -22, 17, 16], c: '#ff4668', n: 1 }, { e: [-6, -25, 9, 9], c: '#ff6f8c', n: 1 }, { e: [7, -21, 8, 9], c: '#ff5c7c', n: 1 }, { e: [0, -26, 6, 6], c: '#d81f48', n: 1 }] },
  stern: { style: 'comic', c: '#ffd23f', eyes: [], parts: [{ p: [[-3, 12], [3, 12], [3, 30], [-3, 30]], c: '#ffffff', n: 1 }, { p: [[0, -24], [5.9, -8.1], [22.8, -7.4], [9.5, 3.1], [14.1, 19.4], [0, 10], [-14.1, 19.4], [-9.5, 3.1], [-22.8, -7.4], [-5.9, -8.1]] }] },
  ballon: { style: 'comic', c: '#ff4668', eyes: [], parts: [{ p: [[-5, 50], [5, 50], [0, 42]] }, { e: [0, 0, 36, 44] }] },
  teller: { style: 'comic', c: '#ffffff', eyes: [], parts: [{ e: [0, 0, 48, 48] }, { e: [0, 0, 35, 35], c: '#ff4d5e' }, { e: [0, 0, 22, 22], c: '#ffffff' }, { e: [0, 0, 10, 10], c: '#ff4d5e' }] },
  teddy: { style: 'comic', c: '#e09a55', eyes: [[-3, -42], [12, -42]], parts: [{ e: [-11, -53, 7, 7] }, { e: [19, -53, 7, 7] }, { e: [-26, -2, 9, 18, 0.4] }, { e: [27, -2, 9, 18, -0.4] }, { e: [-14, 42, 13, 10] }, { e: [14, 42, 13, 10] }, { e: [0, 12, 27, 32] }, { e: [4, -38, 21, 18] }, { e: [0, 14, 15, 19], c: '#fff1d6' }, { e: [5, -31, 8, 6], c: '#fff1d6' }] },
  // Space
  ufo: { style: 'comic', c: '#b06bff', eyes: [[-7, -16], [7, -16]], parts: [{ e: [0, -14, 21, 20], c: '#9ff0c0' }, { e: [0, 4, 50, 14] }, { e: [0, 11, 26, 7], c: '#7d3fe0' }, { e: [-32, 4, 5, 4], c: '#ffe14d' }, { e: [-11, 8, 5, 4], c: '#ff6fa5' }, { e: [11, 8, 5, 4], c: '#ffe14d' }, { e: [32, 4, 5, 4], c: '#ff6fa5' }] },
  jaeger: { style: 'comic', c: '#ff5470', eyes: [], parts: [{ p: [[-22, 4], [-44, 24], [-30, -2]], c: '#ffc62e' }, { p: [[-22, -4], [-44, -24], [-30, 2]], c: '#ffc62e' }, { p: [[-34, -7], [-54, 0], [-34, 7]], c: '#7dfff0' }, { p: [[48, 0], [14, -13], [-34, -11], [-34, 11], [14, 13]] }, { e: [10, -2, 11, 7], c: '#a8e8ff' }] },
  asteroid: { style: 'comic', c: '#b98d7a', eyes: [], parts: [{ p: [[-12, -46], [16, -44], [40, -24], [46, 6], [30, 38], [0, 46], [-30, 38], [-46, 10], [-40, -22]] }, { e: [-14, -14, 11, 9], c: '#8f6552' }, { e: [18, 8, 13, 11], c: '#8f6552' }, { e: [-12, 24, 7, 6], c: '#8f6552' }, { e: [16, -24, 6, 5], c: '#8f6552' }] },
  alien: { style: 'comic', c: '#7be04b', eyes: [[-11, -16], [11, -16]], parts: [{ p: [[-14, -36], [-22, -56], [-17, -58], [-8, -38]] }, { p: [[14, -36], [22, -56], [17, -58], [8, -38]] }, { e: [-20, -58, 6, 6], c: '#ffe14d' }, { e: [20, -58, 6, 6], c: '#ffe14d' }, { e: [-20, 20, 7, 15, 0.6] }, { e: [20, 20, 7, 15, -0.6] }, { e: [0, 26, 17, 22] }, { e: [0, -14, 29, 27] }, { e: [0, 28, 9, 13], c: '#c9f7a0' }] },
  satellit: { style: 'comic', c: '#d5def0', eyes: [], parts: [{ p: [[-56, -13], [-20, -13], [-20, 13], [-56, 13]], c: '#3f8cff' }, { p: [[20, -13], [56, -13], [56, 13], [20, 13]], c: '#3f8cff' }, { p: [[-22, -4], [22, -4], [22, 4], [-22, 4]] }, { p: [[-14, -22], [14, -22], [14, 22], [-14, 22]] }, { e: [0, -30, 15, 7], c: '#ffc62e' }] },
  komet: { style: 'comic', c: '#ffe14d', eyes: [[4, -4]], parts: [{ p: [[-8, -20], [-95, -12], [-60, -4], [-110, 6], [-58, 8], [-88, 20], [-6, 20]], c: '#ff8a3d', n: 1 }, { e: [0, 0, 24, 24] }] },
  astronaut: { style: 'comic', c: '#ffffff', eyes: [], parts: [{ p: [[-22, -8], [22, -8], [22, 20], [-22, 20]], c: '#b8c4e0' }, { e: [-24, 6, 8, 16, 0.5] }, { e: [24, 6, 8, 16, -0.5] }, { e: [-9, 38, 8, 14] }, { e: [9, 38, 8, 14] }, { e: [0, 10, 18, 22] }, { e: [0, -26, 23, 22] }, { e: [3, -26, 16, 14], c: '#ffb347' }, { p: [[-8, 6], [8, 6], [8, 16], [-8, 16]], c: '#ff5470' }] },
  // Maze
  schleim: { style: 'comic', c: '#5fd84a', eyes: [[-11, 2], [11, 2]], parts: [{ p: [[-44, 44], [-40, 14], [-24, -18], [0, -32], [24, -18], [40, 14], [44, 44]], s: 1 }, { e: [0, 34, 46, 12] }, { e: [0, 22, 9, 5], c: '#1f6b2a' }] },
  geist: { style: 'comic', c: '#dfe6ff', eyes: [[-10, -18], [10, -18]], parts: [{ e: [0, -14, 32, 34] }, { p: [[-32, -14], [32, -14], [34, 46], [20, 32], [8, 48], [-6, 32], [-20, 48], [-34, 38]] }, { e: [0, 4, 7, 9], c: '#6a6fb0' }] },
  robo: { style: 'comic', c: '#4aa8ff', eyes: [[-10, -26], [10, -26]], parts: [{ p: [[-2, -46], [2, -46], [2, -62], [-2, -62]], c: '#8f9bb8' }, { e: [0, -62, 6, 6], c: '#ff5470' }, { p: [[-26, -46], [26, -46], [26, -10], [-26, -10]] }, { p: [[-20, -8], [20, -8], [24, 28], [-24, 28]] }, { p: [[-40, -4], [-26, -4], [-28, 22], [-38, 22]], c: '#8f9bb8' }, { p: [[26, -4], [40, -4], [38, 22], [28, 22]], c: '#8f9bb8' }, { e: [-13, 38, 12, 9], c: '#8f9bb8' }, { e: [13, 38, 12, 9], c: '#8f9bb8' }, { p: [[-12, 2], [12, 2], [12, 16], [-12, 16]], c: '#ffe14d' }] },
  truhe: { style: 'comic', c: '#c9793a', eyes: [], parts: [{ p: [[-44, -4], [44, -4], [42, 36], [-42, 36]] }, { p: [[-44, -4], [-38, -30], [38, -30], [44, -4]], c: '#e0964e' }, { p: [[-44, -7], [44, -7], [44, 1], [-44, 1]], c: '#ffd95a' }, { e: [0, 4, 9, 10], c: '#ffd95a' }] },
  kristall: { style: 'comic', c: '#58e6ff', eyes: [], parts: [{ p: [[0, -50], [26, -16], [0, 50], [-26, -16]] }, { p: [[0, -50], [26, -16], [0, -10]], c: '#c8fbff' }, { p: [[-26, -16], [0, -10], [0, 50]], c: '#2fb4e8' }] },
  // Retro: one pixel per character, '#' is the base color, other characters come from PIXEL.colors, two pictures per figure
  pixKrake: { style: 'pixel', c: '#ff6ad0', px: [['...##.##...', '.#########.', '##w##.##w##', '###########', '.##.###.##.', '##.#...#.##', '#..#...#..#', '..##...##..'], ['...##.##...', '.#########.', '##w##.##w##', '###########', '.##.###.##.', '.###...###.', '##.......##', '#.........#']] },
  pixKaefer: { style: 'pixel', c: '#4be0ff', px: [['#.........#', '.#..###..#.', '..#######..', '.##w###w##.', '###########', '#.#######.#', '#.#.....#.#', '...##.##...'], ['..#.....#..', '...#####...', '#.#######.#', '###w###w###', '.#########.', '..#######..', '..#.....#..', '.#.......#.']] },
  pixQualle: { style: 'pixel', c: '#ffe14d', px: [['....###....', '..#######..', '.#########.', '.##w###w##.', '.#########.', '..#.#.#.#..', '.#..#.#..#.', '..#.....#..'], ['....###....', '..#######..', '.#########.', '.##w###w##.', '.#########.', '..#.#.#.#..', '..#.#.#.#..', '.#..#.#..#.']] },
  pixSchiff: { style: 'pixel', c: '#ff4a4a', px: [['......####......', '...##########...', '..############..', '.##y##y##y##y##.', '################', '..###..##..###..', '...#........#...'], ['......####......', '...##########...', '..############..', '.#y##y##y##y###.', '################', '..###..##..###..', '...#........#...']] },
  pixVogel: { style: 'pixel', c: '#7a4bff', px: [['..##.........', '.####........', '..#####..###.', '...######k##y', '#..#########y', '##########w..', '.########w...', '...#####.....'], ['.............', '.........###.', '...######k##y', '#..#########y', '##########w..', '.########w...', '..#####......', '.###.........']] },
  pixSpatz: { style: 'pixel', c: '#ff8a3d', px: [['.##........', '..###..##..', '...####k#y.', '##.######..', '.#######w..', '...####w...'], ['...........', '.......##..', '...####k#y.', '##.######..', '.#######w..', '..####.....']] },
  pixSchleim: { style: 'pixel', c: '#5fd84a', px: [['.....####.....', '...##ll####...', '..#ll#######..', '.#l##########.', '.#ww###ww####.', '##wk###wk#####', '##ww###ww#####', '##############', '####dddd######', '#####dd#######', '.############.'], ['..............', '....######....', '..##ll######..', '.#ll#########.', '##ww###ww#####', '##wk###wk#####', '##ww###ww#####', '##############', '####dddd######', '#####dd#######', '##############']] },
  pixGeist: { style: 'pixel', c: '#dfe6ff', px: [['....####....', '..########..', '.##########.', '.#kk##kk###.', '##kk##kk####', '############', '####kk######', '####kk######', '############', '############', '##.###.###.#', '#...#...#...'], ['....####....', '..########..', '.##########.', '.#kk##kk###.', '##kk##kk####', '############', '####kk######', '####kk######', '############', '############', '#.###.###.##', '...#...#...#']] },
  pixRobo: { style: 'pixel', c: '#4aa8ff', px: [['.....rr.....', '.....gg.....', '..########..', '..#yy##yy#..', '..#yy##yy#..', '..########..', '...gggggg...', 'gg########gg', 'gg##yyyy##gg', 'gg##yyyy##gg', '..########..', '..gg....gg..', '..gg....ggg.', '.ggg........'], ['.....yy.....', '.....gg.....', '..########..', '..#yy##yy#..', '..#yy##yy#..', '..########..', '...gggggg...', 'gg########gg', 'gg##rrrr##gg', 'gg##rrrr##gg', '..########..', '..gg....gg..', '.ggg....gg..', '........ggg.']] },
  pixTruhe: { style: 'pixel', c: '#c9793a', px: [['..##########..', '.############.', '##############', 'yyyyyyyyyyyyyy', 'bbbbbyyyybbbbb', '#####ykky#####', '#####yyyy#####', '##############', 'bbbbbbbbbbbbbb']] },
  pixKristall: { style: 'pixel', c: '#58e6ff', px: [['...##...', '..#ww#..', '.##ww##.', '##w##w##', '###ww###', '.#c##c#.', '.##cc##.', '..#cc#..', '...##...'], ['...ww...', '..####..', '.#w##w#.', '##ww####', '###ww###', '.##cc##.', '.#c##c#.', '..####..', '...##...']] },
};
const FIGURE_IDS = Object.keys(FIGURES).filter(k => !FIGURES[k].style);
// Drawing styles: comic = strong outlines, pixel = retro. Measures in units of the figure
const FIGURE_STYLES = {
  comic: { pad: 9, outline: 3.2, light: 0.22, dark: -0.08, seam: 1.4, seamDark: -0.35, shadow: 7, eye: 6.2, pupil: 3.5, cheek: 4.5 },
  pixel: { pad: 0 },
};
// Look of a game. figures: drawing style, filter: adapts backgrounds of other looks, tune: music when the game names none
const LOOKS = {
  comic: { name: 'Comic', figures: 'comic', filter: 'saturate(1.75) brightness(1.08)', tune: 'comic' },
  retro: { name: 'Retro', figures: 'comic', filter: 'saturate(1.9) contrast(1.15)', tune: 'retro' },
};
const RETRO_ROWS = 210; // picture rows in the retro look
// Pixel figures in the other looks
const SKINS = {
  pixKrake: 'alien',
  pixKaefer: 'jaeger',
  pixQualle: 'asteroid',
  pixSchiff: 'ufo',
  pixVogel: 'ente',
  pixSpatz: 'taube',
  pixSchleim: 'schleim',
  pixGeist: 'geist',
  pixRobo: 'robo',
  pixTruhe: 'truhe',
  pixKristall: 'kristall',
};
const FALL = { time: 0.25, angle: 84 };
// colors: ink of the pixel figures by letter. Part of their drawing like the colors above, so they are not tied to the ones of the theme
const PIXEL = {
  unit: 8,
  frameTime: 0.45,
  colors: { w: '#ffffff', y: '#ffe14d', k: '#05030f', d: '#1b5e2a', l: '#c8ffb0', b: '#7a4217', g: '#8f9bb8', r: '#ff4a4a', c: '#7dfff0' },
};

// Difficulty: presets for the fine-tuning, values: sliders with 1 = normal, align: whether the player lines up sights with two parts
const LEVELS = {
  leicht: { name: 'Leicht', values: { size: 1.3, speed: 0.75 }, align: 'aus' },
  mittel: { name: 'Mittel', values: { size: 1, speed: 1 }, align: 'aus' },
  schwer: { name: 'Schwer', values: { size: 0.85, speed: 1.25 }, align: 'ein' },
  eigene: { name: 'Eigene Einstellung' },
};
const TUNING = {
  size: { name: 'Zielgröße', hint: 'Wie groß die Ziele erscheinen.', min: 0.5, max: 1.6 },
  speed: {
    name: 'Tempo der Ziele',
    hint: 'Tempo beweglicher Ziele, etwa Enten, Ufos, Texas Star und Laufende Scheibe. Stehende Ziele bleiben unverändert.',
    min: 0.4,
    max: 2.5,
  },
};
// Scenes whose finished targets are scaled, and scenes whose field of view changes
const SCALED_LANES = ['booth', 'field'],
  ZOOMED_LANES = ['issf10', 'figure', 'star', 'runner'],
  ZOOM_MAX = { star: 1.15 };
// Resolution of the playing field relative to the screen
const SHARPNESS = {
  voll: { name: 'Volle Auflösung', scale: 1 },
  mittel: { name: 'Ausgewogen', scale: 0.75 },
  schnell: { name: 'Schnell', scale: 0.5 },
};
// Shape of the screen, with "auto" estimated from the camera image
const SCREEN_FORMS = { auto: 'Automatisch', flach: 'Gerade', gebogen: 'Gebogen' };
// Who sets the exposure of the camera?
const EXPOSURES = { auto: 'Automatisch', fest: 'Fest eingestellt' };
const TUNING_STEP = 0.05;
// Extent of the sidebar
const PANELS = { voll: 'Alle Angaben', knapp: 'Nur Punkte', aus: 'Ausgeblendet' };
// Switch for settings with two states
const SWITCH = { ein: 'Ein', aus: 'Aus' };
// Field of view in mrad per shorter side; cardFrac and plateFrac: share taken by the paper target and by a single target
const VIEW = { cardFrac: 0.6, plateFrac: 0.24, closeMax: 28, fieldFov: 90 };

const FIELD = { perRound: 8, minDist: 14, maxDist: 34, refDist: 22, refH: 0.35, eyeH: 1.0, postH: 0.06, edge: 34, jitter: 0.25 };

/* Soft edges in the scenes. Shadows: width (blur) and offset (x, y), awning and stand in mm of their scene, frame as a share of half its width.
   Blurred backgrounds: forest as a share of the height of the window, clouds and meadow in page pixels.
   rim: how far a picture that is blurred as a whole reaches beyond the window, in widths of its blur. Less would let the edges fade */
const SOFT = {
  awning: { blur: 24, y: 10 },
  stand: { blur: 13.75, x: 5.75 },
  frame: { blur: 0.0773 },
  forest: 0.008,
  clouds: 7,
  meadow: 10,
  rim: 3,
};

// Shooting gallery: measures in mm, origin in the center of the picture, y down
const BOOTH = {
  height: 1300,
  dist: 5,
  maxHalf: 1150,
  curtain: 120,
  awning: [-650, -470],
  hem: 20,
  counter: 440,
  inner: 60, // free wall beside the curtain, without targets
  rim: 14, // hem: how far the cloth of the awning ends above its lower edge, rim: height of the counter edge above the counter
  wheel: { y: -205, r: 128, plates: 6, size: 68, speed: 0.7, gap: 230 },
  shelf: { y: -58, thick: 16, step: 118, size: 100 },
  // Star board to the left of the spinning wheel: stars in rows on rails. cols: at most this many columns, y: top rail, inset: distance of the first column from the wheel, rail: thickness of a rail, back: how far the board extends beyond the stars
  stars: { cols: 9, rows: 4, size: 100, stepX: 80, stepY: 95, y: -330, inset: 30, rail: 8, back: 34 },
  // inset: distance of the first balloon from the start of the shelf. sway: to each side, up and down it is the share swayY of it. pace: rad per s to the side, and up and down
  // phase: where the first one starts to sway and how much later the next one, in rad
  balloons: { y: -335, step: 150, size: 96, inset: 20, sway: 7, swayY: 0.6, pace: [1.1, 0.8], phase: [1, 1.7] },
  ducks: { y: 150, size: 112, step: 230, speed: 150, dir: 1, board: 56 },
  hares: { y: 340, size: 112, step: 300, speed: 230, dir: -1, board: 56 },
  // Ducks and hares on their tracks. depth: how deep they stand behind the wave, height and length: of their bobbing, length as distance per rad
  bob: { depth: 8, height: 4, length: 60 },
  bulbStep: 74,
  bulbR: 9,
  blinkHz: 1.5,
};
// Score targets by scene. respawn: seconds until the return, without respawn the figure falls over. rare: starts at the edge and stays away for long after its flight
const KINDS = {
  blechente: { lane: 'booth', name: 'Ente', pts: 1, sound: 'metal', voice: 'quak' },
  blechhase: { lane: 'booth', name: 'Hase', pts: 2, sound: 'metal', voice: 'quiek' },
  ballon: { lane: 'booth', name: 'Ballon', pts: 1, sound: 'pop', respawn: 6 },
  stern: { lane: 'booth', name: 'Stern', pts: 3, sound: 'glass', respawn: 12 },
  teller: { lane: 'booth', name: 'Teller am Drehrad', pts: 3, sound: 'glass', respawn: 8 },
  pfeife: { lane: 'booth', name: 'Tonpfeife', pts: 3, sound: 'glass', respawn: 8 },
  rose: { lane: 'booth', name: 'Rose (Röhrchen treffen)', pts: 5, sound: 'glass', respawn: 12 },
  asteroid: {
    lane: 'space',
    name: 'Asteroid',
    pts: 1,
    sound: 'stein',
    respawn: 1.5,
    size: [90, 170],
    speed: [60, 130],
    spin: 0.8,
    count: 5,
  },
  satellit: {
    lane: 'space',
    name: 'Satellit',
    pts: 2,
    sound: 'glass',
    respawn: 4,
    size: [130, 150],
    speed: [70, 100],
    spin: 0.25,
    count: 1,
  },
  ufo: { lane: 'space', name: 'Ufo', pts: 3, sound: 'explosion', respawn: 2.5, size: [130, 160], speed: [120, 200], sway: 70, count: 3 },
  alien: {
    lane: 'space',
    name: 'Alien',
    pts: 3,
    sound: 'pop',
    voice: 'gluck',
    respawn: 3,
    size: [110, 130],
    speed: [50, 90],
    sway: 110,
    count: 2,
  },
  jaeger: {
    lane: 'space',
    name: 'Raumjäger',
    pts: 5,
    sound: 'explosion',
    respawn: 4,
    size: [100, 110],
    speed: [330, 420],
    sway: 40,
    count: 1,
  },
  komet: { lane: 'space', name: 'Komet', rare: true, pts: 10, sound: 'bonus', respawn: 9, size: [80, 90], speed: [620, 760], count: 1 },
  astronaut: {
    lane: 'space',
    name: 'Astronaut (nicht treffen!)',
    pts: -5,
    sound: 'alarm',
    respawn: 6,
    size: [130, 140],
    speed: [40, 60],
    sway: 30,
    spin: 0.3,
    count: 1,
  },
  pixQualle: { lane: 'invasion', name: 'Qualle', pts: 3, sound: 'blip' },
  pixKaefer: { lane: 'invasion', name: 'Käfer', pts: 2, sound: 'blip' },
  pixKrake: { lane: 'invasion', name: 'Krake', pts: 1, sound: 'blip' },
  pixSchiff: { lane: 'invasion', name: 'Mutterschiff', pts: 15, sound: 'bonus' },
  pixSchleim: { lane: 'maze', name: 'Schleimi', pts: 2, sound: 'pop', voice: 'gluck' },
  pixGeist: { lane: 'maze', name: 'Geist', pts: 3, sound: 'blip' },
  pixRobo: { lane: 'maze', name: 'Roboter', pts: 5, sound: 'explosion' },
  pixTruhe: { lane: 'maze', name: 'Truhe', pts: 5, sound: 'bonus' },
  pixKristall: { lane: 'maze', name: 'Kristall', pts: 10, sound: 'bonus' },
  pixVogel: { lane: 'flight', name: 'Pixelvogel', pts: 2, sound: 'blip', voice: 'piep' },
  pixSpatz: { lane: 'flight', name: 'Schneller Spatz', pts: 5, sound: 'bonus' },
};
// Pasture fence of the knockdown range, measures in m. far: distance as a multiple of the farthest figure, gap: distance between posts, sunk: depth in the grass,
// cap and capTop: height of the sawn head and its width at the top, lean, uneven and sag: largest tilt and height deviation of a post, largest height offset of a board,
// grain and nail: line width of the grain and radius of a nail, light and dark: brightening and darkening of the wood color
const FENCE = {
  far: 1.5,
  gap: 2,
  postH: 1.05,
  postW: 0.14,
  cap: 0.05,
  capTop: 0.55,
  sunk: 0.06,
  rails: [0.48, 0.88],
  railH: 0.12,
  lean: 0.035,
  uneven: 0.06,
  sag: 0.03,
  grain: 0.008,
  nail: 0.012,
  light: 0.28,
  dark: -0.35,
};
// pace: of the swaying up and down in rad per s
const SPACE = { margin: 160, top: -430, bottom: 400, pace: 1.6 };
// shipIn, shipOut: how far beyond the edge of the picture the ship appears and is gone. near: this far above base the formation costs a life
// least: shortest time between two steps in s, otherwise the last figures of high waves could hardly be hit. resetWait: seconds until a new formation moves, beats: pitch of the steps, one after the other
// Rows from top to bottom, step and drop in mm, edge: distance from the edge of the picture where the formation turns, travel: least way to each side in narrow windows, pace: seconds per step with a full and with an almost empty formation
const INVASION = {
  rows: ['pixQualle', 'pixKaefer', 'pixKaefer', 'pixKrake'],
  cols: 8,
  size: 0.75,
  gapX: 112,
  gapY: 92,
  top: -440,
  edge: 300,
  travel: 150,
  step: 30,
  drop: 52,
  pace: [0.42, 0.06],
  least: 1 / 60,
  faster: 0.82,
  base: 400,
  shipEvery: 14,
  shipSpeed: 260,
  shipY: -520,
  shipSize: 0.85,
  shipIn: 80,
  shipOut: 100,
  near: 40,
  resetWait: 1,
  beats: [1, 0.89, 0.8, 0.75],
};
// spread: share of half the width where birds start, delay: seconds between two of them, climb: least upward speed at the start as a share
// heading: least and largest angle to the horizontal in rad. When a bird leaves: slowing: share of its sideways speed that is left after one second,
// out: how far above the picture it has escaped. first: seconds until the first birds. grass: height above the ground that hides the birds
const FLIGHT = {
  perWave: 2,
  spread: 0.6,
  delay: 0.5,
  climb: 0.4,
  heading: [0.25, 0.9],
  slowing: 0.3,
  out: 80,
  first: 1,
  grass: 20,
  extraEvery: 3,
  size: 1.25,
  small: 1.0,
  speed: 300,
  faster: 1.1,
  turn: [0.6, 1.5],
  stay: 7,
  ground: 330,
  top: -430,
  edge: 120,
  pause: 1.0,
  quick: 1.5,
  quickChance: 0.25,
};
// Maze: lengths in cells, speeds in cells per s, fov: vertical field of view in degrees, rows: picture rows per look
// lastAt: no figure in the last cells of the way, end: this many cells before its end the next level begins, vary: factors of the gap between two figures, pace: of the sideways swing in rad per s
const MAZE = {
  size: 13,
  lastAt: 1.5,
  end: 1.6,
  vary: [0.75, 1.25],
  pace: 1.8,
  sizeMax: 21,
  wayMax: 45,
  straight: 0.65,
  rooms: 3,
  fov: 54,
  eye: 0.5,
  rows: { retro: 200, comic: 300 },
  far: 11,
  shades: { retro: 14, comic: 64 },
  sideDark: 0.78,
  tex: 64,
  drive: 1.05,
  slow: 0.3,
  slowFrom: 3.6,
  look: 0.95,
  wake: 8,
  reach: 0.75,
  safe: 1.2,
  firstAt: 4.5,
  gap: 2.6,
  gapLess: 0.15,
  gapMin: 1.5,
  itemChance: 0.3,
  side: 0.27,
  faster: 1.07,
  spriteUnit: { retro: 1, comic: 2 },
  near: 0.25,
};
// h: height in cells, up: hovering height, bob: up and down, sway: sideways swing, speed: speed towards you, from: from this level on, weight: frequency
const MAZE_FOES = {
  pixSchleim: { h: 0.42, up: 0, bob: 0.05, hop: 4.5, sway: 0, speed: 0.42, weight: 5, from: 1 },
  pixGeist: { h: 0.52, up: 0.2, bob: 0.06, hop: 2.4, sway: 0.2, speed: 0.55, weight: 3, from: 1 },
  pixRobo: { h: 0.62, up: 0, bob: 0, hop: 0, sway: 0.1, speed: 0.8, weight: 2, from: 2 },
};
const MAZE_ITEMS = {
  pixTruhe: { h: 0.34, up: 0, bob: 0, hop: 0, sway: 0, speed: 0, weight: 3, from: 1 },
  pixKristall: { h: 0.32, up: 0.3, bob: 0.05, hop: 2.5, sway: 0, speed: 0, weight: 1, from: 1 },
};
// Running target: window in mm, durations in s, the second half of the runs is fast
const RUNNER = { width: 900, d: 10, slow: 5, fast: 2.5, pause: 2, wall: 0.1 };
// Onomatopoeia in the comic look, for each sound
const COMIC_WORDS = {
  metal: ['PING!', 'KLONK!', 'PONK!'],
  pop: ['PLOPP!', 'PENG!'],
  glass: ['KLIRR!', 'PENG!'],
  explosion: ['BUMM!', 'KAWUMM!'],
  stein: ['KRACH!', 'PONK!'],
  blip: ['ZAPP!', 'PLOPP!'],
  bonus: ['BINGO!'],
  alarm: ['AUTSCH!'],
  paper: ['TACK!', 'PENG!'],
};
const COMIC_BURST = {
  time: 0.95,
  size: 0.062,
  spikes: 13,
  inner: 0.72,
  wide: 1.45,
  tilt: 0.22,
  pop: 0.12,
  colors: THEME.burst,
};
const FX = {
  shards: 14,
  shardSpeed: 260,
  gravity: 900,
  shardTime: 0.8,
  popTime: 1.0,
  popRise: 50,
  puffTime: 0.6,
  beamTime: 0.14,
  flashTime: 0.7,
  flashPower: 0.5,
}; // flashPower: opacity of the flash on damage

const AUDIO_CFG = { master: 0.45 };

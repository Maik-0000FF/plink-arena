// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Pixel Maze: ride through 3D corridors

   The maze is a grid, true is a wall. The ride follows the way from the start to the farthest cell.
   For each column of the picture a ray is followed to the next wall, the figures stand in the room as flat pictures.
   The position of the figures is in mm on the stage (t.x, t.y) as in the other scenes, t.depth is their distance in cells.
   ====================================================================== */
const mazeOpen = (grid, x, y) => grid[y] && grid[y][x] === false;
// Dig corridors, straight stretches preferred, then open a few rooms
function digMaze(n, rnd) {
  const grid = Array.from({ length: n }, () => Array(n).fill(true)),
    stack = [[1, 1, null]];
  grid[1][1] = false;
  while (stack.length) {
    const [x, y, from] = stack[stack.length - 1],
      ways = AXES.filter(([dx, dy]) => {
        const a = x + 2 * dx,
          b = y + 2 * dy;
        return a > 0 && b > 0 && a < n - 1 && b < n - 1 && grid[b][a];
      });
    if (!ways.length) {
      stack.pop();
      continue;
    }
    const on = from && ways.find(w => w[0] === from[0] && w[1] === from[1]),
      w = on && rnd() < MAZE.straight ? on : ways[Math.floor(rnd() * ways.length)];
    grid[y + w[1]][x + w[0]] = grid[y + 2 * w[1]][x + 2 * w[0]] = false;
    stack.push([x + 2 * w[0], y + 2 * w[1], w]);
  }
  for (let i = 0; i < MAZE.rooms; i++) {
    const cx = 2 + Math.floor(rnd() * (n - 4)),
      cy = 2 + Math.floor(rnd() * (n - 4));
    for (let y = cy - 1; y <= cy + 1; y++)
      for (let x = cx - 1; x <= cx + 1; x++) if (x > 0 && y > 0 && x < n - 1 && y < n - 1) grid[y][x] = false;
  }
  return grid;
}
// Shortest way from the start to the farthest cell as a list of cell centers, at most MAZE.wayMax long
function longestWay(grid) {
  const from = new Map([['1,1', null]]),
    queue = [[1, 1]];
  let end = queue[0];
  for (let i = 0; i < queue.length; i++) {
    const [x, y] = (end = queue[i]);
    for (const [dx, dy] of AXES) {
      const k = x + dx + ',' + (y + dy);
      if (mazeOpen(grid, x + dx, y + dy) && !from.has(k)) {
        from.set(k, [x, y]);
        queue.push([x + dx, y + dy]);
      }
    }
  }
  const way = [];
  for (let p = end; p; p = from.get(p.join(','))) way.unshift({ x: p[0] + 0.5, y: p[1] + 0.5 });
  return way.slice(0, MAZE.wayMax);
}
function buildMaze(wave, rnd = Math.random) {
  const grid = digMaze(Math.min(MAZE.sizeMax, MAZE.size + 2 * Math.floor((wave - 1) / 2)), rnd),
    way = longestWay(grid),
    walled = p => AXES.some(([dx, dy]) => !mazeOpen(grid, Math.floor(p.x) + dx, Math.floor(p.y) + dy));
  while (!walled(way[way.length - 1])) way.pop(); // the door needs a wall
  const a = way[way.length - 2],
    b = way[way.length - 1];
  // Door in the wall at the end of the way, otherwise in a wall beside it
  const x = Math.floor(b.x),
    y = Math.floor(b.y),
    ways = [[b.x - a.x, b.y - a.y], ...AXES],
    w = ways.find(([dx, dy]) => !mazeOpen(grid, x + dx, y + dy));
  return { grid, way, door: (y + w[1]) * grid.length + x + w[0] };
}
// Place on the way after q cells, straight on beyond the ends
function wayPoint(way, q) {
  const i = clamp(Math.floor(q), 0, way.length - 2),
    a = way[i],
    b = way[i + 1],
    f = q - i;
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, dx: b.x - a.x, dy: b.y - a.y };
}
function wayView(way, q) {
  const p = wayPoint(way, q),
    to = wayPoint(way, q + MAZE.look),
    l = Math.hypot(to.x - p.x, to.y - p.y) || 1;
  return { x: p.x, y: p.y, dx: (to.x - p.x) / l, dy: (to.y - p.y) / l };
}

/* ---------- Course of the game ---------- */
function mazeTargets(way, wave) {
  const list = [],
    choose = set =>
      pickWeighted(
        Object.entries(set)
          .filter(([, F]) => wave >= F.from)
          .map(([k, F]) => [k, F.weight]),
      ),
    gap = Math.max(MAZE.gapMin, MAZE.gap - MAZE.gapLess * (wave - 1));
  for (let at = MAZE.firstAt; at < way.length - MAZE.lastAt; at += gap * rand(...MAZE.vary)) {
    const item = Math.random() < MAZE.itemChance,
      fig = choose(item ? MAZE_ITEMS : MAZE_FOES),
      side = (Math.random() < 0.5 ? -1 : 1) * (item ? MAZE.side : rand(0, MAZE.side));
    list.push(newTarget({ fig, foe: !item, at, side, s: BOOTH.dist, mm: 1, x: 0, y: 0, depth: 0, hidden: true, phase: rand(0, 6) }));
  }
  return list;
}
function makeMazeLane() {
  const maze = buildMaze(G.run.wave);
  return newLane({ type: 'maze', d: BOOTH.dist, ...maze, q: 0, safeT: 0, walls: null, targets: mazeTargets(maze.way, G.run.wave) });
}
function updateMaze(ln, dt) {
  const r = G.run,
    pace = level().speed * MAZE.faster ** (r.wave - 1),
    alive = ln.targets.filter(standing);
  const close = alive.some(t => t.foe && t.at > ln.q && t.at - ln.q < MAZE.slowFrom);
  ln.q += MAZE.drive * pace * (close ? MAZE.slow : 1) * dt;
  for (const t of alive) {
    const F = MAZE_FOES[t.fig];
    if (F && t.at - ln.q < MAZE.wake) t.at -= F.speed * pace * dt;
    if (t.foe && t.at - ln.q < MAZE.reach) {
      t.goneT = G.time;
      if (G.time < ln.safeT) continue;
      ln.safeT = G.time + MAZE.safe;
      if (!loseLife('Erwischt')) return;
    } else if (t.at < ln.q) t.goneT = G.time;
  }
  if (ln.q > ln.way.length - MAZE.end) {
    r.wave++;
    AUDIO.play('bonus');
    r.lane = makeMazeLane();
    setMsg(stageText(), '', TIMING.msgShort);
    return;
  }
  placeFoes(ln, wayView(ln.way, ln.q));
}
// Map the figures to the stage, the far ones first
function placeFoes(ln, cam) {
  const F = mazeFocal();
  for (const t of ln.targets) {
    if (!standing(t)) continue;
    const K = MAZE_FOES[t.fig] || MAZE_ITEMS[t.fig],
      p = wayPoint(ln.way, t.at),
      side = t.side + Math.sin(G.time * MAZE.pace + t.phase) * K.sway,
      x = p.x - p.dy * side - cam.x,
      y = p.y + p.dx * side - cam.y;
    t.depth = x * cam.dx + y * cam.dy;
    const across = y * cam.dx - x * cam.dy,
      b = FIGURES[t.fig].box,
      h = K.h * level().size,
      lift = K.up + Math.abs(Math.sin(G.time * K.hop + t.phase)) * K.bob;
    t.hidden = t.depth < MAZE.near || t.depth > MAZE.far;
    if (t.hidden) continue;
    t.mm = ((h / t.depth) * F) / (b.y1 - b.y0);
    t.x = (across / t.depth) * F;
    t.y = ((lift + h / 2 - MAZE.eye) / t.depth) * F;
    t.floor = (-MAZE.eye / t.depth) * F;
    if (ln.walls && !mazeSeen(ln, t)) t.hidden = true;
  }
  ln.targets.sort((a, b) => b.depth - a.depth);
}
// focal length in mm on the stage
function mazeFocal() {
  return BOOTH.height / 2 / Math.tan((MAZE.fov * Math.PI) / 360);
}
function wallAt(ln, x) {
  const w = ln.walls;
  return w.depth[clamp(Math.floor(w.w / 2 + x * w.perMm), 0, w.w - 1)];
}
function mazeCovers(t, x) {
  return wallAt(currentLane(), x) < t.depth;
}
function mazeSeen(ln, t) {
  const half = FIGURES[t.fig].box.x1 * t.mm;
  return [-0.8, 0, 0.8].some(f => wallAt(ln, t.x + f * half) >= t.depth);
}

/* ---------- Pictures of walls and floors, one set of colors per level ---------- */
const MAZE_TEX = new Map();
function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
function mazeTextures(theme) {
  if (MAZE_TEX.has(theme)) return MAZE_TEX.get(theme);
  const P = S.maze[theme],
    n = MAZE.tex,
    rnd = seeded(theme * 77 + 5),
    grain = Array.from({ length: n * n }, () => 0.9 + rnd() * 0.2),
    make = f => {
      const out = new Uint8Array(n * n * 3);
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          const [hex, l = 1] = f(x, y),
            c = rgb(hex),
            g = l * grain[y * n + x];
          for (let k = 0; k < 3; k++) out[(y * n + x) * 3 + k] = clamp(c[k] * g, 0, 255);
        }
      return out;
    };
  const stone = (x, y) => {
    const row = Math.floor(y / 16),
      bx = (x + (row % 2) * 16) % 32,
      by = y % 16;
    return bx < 2 || by < 2 ? [P.joint] : [P.wall, by < 4 || bx < 4 ? 1.22 : by > 13 || bx > 29 ? 0.78 : 1];
  };
  const lamp = (x, y) => {
    const dx = x - 32,
      dy = y - 26,
      d = Math.hypot(dx, dy);
    if (d < 7) return [S.mazeParts.lamp];
    if (d < 10) return [P.accent, 1.1];
    return Math.abs(dx) < 3 && y > 30 && y < 44
      ? [P.accent, 0.6]
      : [stone(x, y)[0], (stone(x, y)[1] || 1) * (1 + Math.max(0, 1 - d / 30) * 0.6)];
  };
  const sign = (x, y) => {
    const dx = Math.abs(x - 32),
      dy = Math.abs(y - 30);
    if (dx < 18 && dy < 14) return dx > 15 || dy > 11 ? [P.accent, 0.8] : dx + dy < 9 ? [S.mazeParts.mark] : [P.accent, 1.15];
    return stone(x, y);
  };
  const door = (x, y) => {
    const dx = Math.abs(x - 32);
    if (dx > 26 || y < 5) return [P.accent, dx > 29 || y < 2 ? 0.7 : 1.1];
    if (y > 10 && y < 20 && dx < 18) return [S.mazeParts.doorLight[(x + y) % 6 < 3 ? 0 : 1]];
    return dx < 1
      ? [S.mazeParts.doorGap]
      : dx > 3 && dx < 7 && y > 36 && y < 44
        ? [S.mazeParts.mark]
        : [S.mazeParts.doorWood, x % 8 < 1 ? 0.6 : 1];
  };
  const tiles = (a, b) => (x, y) => {
    const e = x % 32 < 1 || y % 32 < 1;
    return [x < 32 === y < 32 ? a : b, e ? 0.7 : 1];
  };
  const set = {
    walls: [make(stone), make(lamp), make(sign)],
    door: make(door),
    floor: make(tiles(...P.floor)),
    ceil: make(tiles(...P.ceil)),
    fog: rgb(P.fog),
  };
  MAZE_TEX.set(theme, set);
  return set;
}

/* ---------- Picture ---------- */
// buf: { w, h, img } pixels, focal: focal length in pixels. Result: distance of the wall for each column
function castMaze(buf, maze, cam, focal, theme, shades) {
  const { w, h, img } = buf,
    out = img.data,
    X = mazeTextures(theme),
    n = MAZE.tex,
    size = maze.grid.length,
    mid = h / 2,
    depth = new Float32Array(w),
    fog = z => {
      const f = Math.max(0, 1 - z / MAZE.far);
      return Math.round(f * shades) / shades;
    };
  const dot = (o, tex, i, f, l) => {
    out[o] = X.fog[0] + (tex[i] * l - X.fog[0]) * f;
    out[o + 1] = X.fog[1] + (tex[i + 1] * l - X.fog[1]) * f;
    out[o + 2] = X.fog[2] + (tex[i + 2] * l - X.fog[2]) * f;
    out[o + 3] = 255;
  };
  // Floor and ceiling row by row
  for (let y = Math.floor(mid); y < h; y++) {
    const z = (MAZE.eye * focal) / (y + 0.5 - mid),
      f = fog(z);
    let px = cam.x + z * (cam.dx + (cam.dy * (w / 2)) / focal),
      py = cam.y + z * (cam.dy - (cam.dx * (w / 2)) / focal);
    const sx = (-cam.dy * z) / focal,
      sy = (cam.dx * z) / focal,
      top = (h - 1 - y) * w * 4,
      low = y * w * 4;
    for (let x = 0; x < w; x++, px += sx, py += sy) {
      const i = f ? ((((py - Math.floor(py)) * n) | 0) * n + (((px - Math.floor(px)) * n) | 0)) * 3 : 0;
      dot(low + x * 4, X.floor, i, f, 1);
      dot(top + x * 4, X.ceil, i, f, 1);
    }
  }
  // Walls column by column
  for (let x = 0; x < w; x++) {
    const a = (x + 0.5 - w / 2) / focal,
      rx = cam.dx - cam.dy * a,
      ry = cam.dy + cam.dx * a,
      stepX = rx < 0 ? -1 : 1,
      stepY = ry < 0 ? -1 : 1,
      dX = Math.abs(1 / rx),
      dY = Math.abs(1 / ry);
    let mx = Math.floor(cam.x),
      my = Math.floor(cam.y),
      tX = (rx < 0 ? cam.x - mx : mx + 1 - cam.x) * dX,
      tY = (ry < 0 ? cam.y - my : my + 1 - cam.y) * dY,
      side = 0;
    for (let i = 0; i < 4 * size; i++) {
      if (tX < tY) {
        tX += dX;
        mx += stepX;
        side = 0;
      } else {
        tY += dY;
        my += stepY;
        side = 1;
      }
      if (!mazeOpen(maze.grid, mx, my)) break;
    }
    const z = Math.max(0.05, side ? tY - dY : tX - dX),
      at = side ? cam.x + z * rx : cam.y + z * ry,
      u = Math.min(n - 1, ((at - Math.floor(at)) * n) | 0),
      f = fog(z),
      l = side ? MAZE.sideDark : 1,
      high = focal / z,
      y0 = mid - high * (1 - MAZE.eye),
      id = my * size + mx,
      tex = id === maze.door ? X.door : X.walls[[0, 0, 1, 0, 2, 0, 0][(mx * 3 + my * 5) % 7]];
    depth[x] = z;
    for (let y = Math.max(0, Math.ceil(y0 - 0.5)), end = Math.min(h, y0 + high); y < end; y++)
      dot((y * w + x) * 4, tex, (Math.min(n - 1, (((y + 0.5 - y0) / high) * n) | 0) * n + u) * 3, f, l);
  }
  return depth;
}
function mazeBuffer(w, h) {
  const e = document.createElement('canvas');
  e.width = w;
  e.height = h;
  const c = e.getContext('2d', { willReadFrequently: true });
  return { w, h, c, img: c.createImageData(w, h) };
}
function drawMaze(V) {
  const ln = V.lane,
    look = G.look,
    h = MAZE.rows[look],
    w = Math.round((h * W) / Hh);
  let B = CACHE.maze;
  if (!B || B.w !== w || B.h !== h) B = CACHE.maze = mazeBuffer(w, h);
  const perMm = ((V.k / V.d) * h) / Hh,
    cam = wayView(ln.way, ln.q);
  ln.walls = { depth: castMaze(B, ln, cam, mazeFocal() * perMm, (G.run.wave - 1) % S.maze.length, MAZE.shades[look]), w, perMm };
  placeFoes(ln, cam);
  B.c.putImageData(B.img, 0, 0);
  B.c.imageSmoothingEnabled = look !== 'retro';
  for (const t of ln.targets) if (shootable(t)) drawFoe(B, ln, t, perMm);
  ctx.save();
  ctx.imageSmoothingEnabled = look !== 'retro';
  ctx.drawImage(B.c.canvas, 0, 0, W, Hh);
  ctx.restore();
  drawRetroHud();
}
// Figure with shadow, only in the columns in front of the wall
function drawFoe(B, ln, t, perMm) {
  const c = B.c,
    x = B.w / 2 + t.x * perMm,
    y = B.h / 2 - t.y * perMm,
    u = t.mm * perMm,
    b = FIGURES[t.fig].box,
    s = figureSprite(t.fig, MAZE.spriteUnit[G.look], t.color, pixelFrame()),
    x0 = Math.max(0, Math.floor(x + s.x * u)),
    x1 = Math.min(B.w, Math.ceil(x + (s.x + s.w) * u)),
    oy = (b.y0 + b.y1) / 2;
  c.save();
  c.beginPath();
  for (let i = x0; i < x1; i++) if (ln.walls.depth[i] >= t.depth) c.rect(i, 0, 1, B.h);
  c.clip();
  c.fillStyle = S.shadow;
  c.beginPath();
  c.ellipse(x, B.h / 2 - t.floor * perMm, b.x1 * u * 0.8, b.x1 * u * 0.18, 0, 0, TAU);
  c.fill();
  c.drawImage(s.img, x + s.x * u, y + (s.y - oy) * u, s.w * u, s.h * u);
  c.restore();
}
// Still picture for the card of the game
function mazeCard(c, w, h) {
  const B = mazeBuffer(w, h),
    maze = buildMaze(1, seeded(12)),
    cam = wayView(maze.way, 0.6);
  castMaze(B, maze, cam, h, 0, MAZE.shades.retro);
  B.c.putImageData(B.img, 0, 0);
  c.imageSmoothingEnabled = false;
  c.drawImage(B.c.canvas, 0, 0, w, h);
}

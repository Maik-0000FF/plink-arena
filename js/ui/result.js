// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Result
   ====================================================================== */
/* Result: the main value large at the top, the best result below it, then one tile per detail
   Kind of game         Main value    Tiles
   points on time       points        hits, shots, hit rate
   points with lives    points        wave or level, hits, shots, hit rate
   rounds on time       best time     mean time, hits, shots, hit rate
   rings                points        average, tens, shots
   free practice        shots         hits and hit rate, if knockdown targets were shot at */
function finishRun() {
  G.running = false;
  G.pending = [];
  CAM.stop();
  AUDIO.stopLoop();
  const r = G.run,
    shots = r.shots,
    rings = r.mode === 'series' || r.mode === 'runner',
    timed = timedBest(r.disc),
    figures = !!r.lane.targets,
    hits = shots.filter(s => s.hit).length,
    seconds = v => fmt(v, 2) + ' s',
    fastest = r.times.length ? Math.min(...r.times) : null;
  const main =
    r.mode === 'score'
      ? ['Punkte', String(r.score)]
      : rings
        ? ['Punkte', fmt(r.scoreDec, 1)]
        : timed
          ? ['Beste Zeit', fastest === null ? '-' : seconds(fastest)]
          : ['Schüsse', String(shots.length)];
  const tiles = [];
  if (r.disc.lives) tiles.push([r.disc.stage, String(r.wave)]);
  if (timed && fastest !== null) tiles.push(['Mittlere Zeit', seconds(r.times.reduce((a, b) => a + b, 0) / r.times.length)]);
  if (rings)
    tiles.push(['Schnitt', fmt(r.scoreDec / Math.max(1, shots.length), 1)], ['Zehner', String(shots.filter(s => s.ring === 10).length)]);
  if (figures) tiles.push(['Treffer', String(hits)]);
  if (r.mode !== 'free') tiles.push(['Schüsse', String(shots.length)]);
  if (figures) tiles.push(['Trefferquote', shots.length ? percent(hits / shots.length) : '-']);
  // Best result: remembered for each game, length and difficulty
  const best = r.mode === 'score' ? r.score : rings ? Math.round(r.scoreDec * 10) / 10 : timed ? fastest : null;
  let record = false,
    note = '';
  // With the mouse aiming is far easier, so those results do not count
  if (best && shots.length && !G.trial) {
    const key = bestKey(G.s.disc, G.s.count, G.s.level, G.s),
      old = Number(store(key)) || 0;
    record = timed ? !old || best < old : best > old;
    if (record) store(key, best);
    note = record
      ? T('Neuer Bestwert') + (old ? ' · ' + T('bisher {0}', bestText(r.disc, old)) : '')
      : T('Bestwert') + ': ' + bestText(r.disc, old);
  }
  const body = byId('resBody'),
    hero = el('div', 'res-hero'),
    sum = el('div', 'summary');
  body.innerHTML = '';
  hero.append(el('div', 'res-label', T(main[0])), el('div', 'res-value', main[1]));
  if (note) hero.append(el('div', 'res-best' + (record ? ' record' : ''), note));
  tiles.forEach(([label, value], i) => {
    const tile = el('div');
    tile.style.setProperty('--tile', S.balloons[i % S.balloons.length]);
    tile.style.setProperty('--i', i);
    tile.append(el('div', 'k', T(label)), el('div', 'v', value));
    sum.append(tile);
  });
  body.append(hero, sum);
  if (G.trial)
    body.append(
      el(
        'p',
        'lead',
        T('Das war der Probemodus. Mit einer Webcam in der Hand zielst du selbst auf den Bildschirm: Wähle dafür im Hauptmenü „Spielen“.'),
      ),
    );
  if (record) body.append(confetti());
  byId('resTitle').textContent = T(r.disc.name);
  if (record) AUDIO.play('rekord', 0.3); // the final sound already played on the final screen
  byId('result').classList.remove('hidden');
  setInFront(false);
  byId('resButtons').querySelector('button').focus({ preventScroll: true });
}
// Confetti for a new best result: colorful pieces that fall through the picture once
function confetti() {
  const box = el('div', 'confetti'),
    K = RESULT;
  for (let i = 0; i < K.confetti; i++) {
    const piece = el('i');
    piece.style.cssText = `left:${rand(0, 100)}%;--tile:${pick(S.balloons)};--fall:${rand(...K.fall)}s;--wait:${rand(0, K.wait)}s;--turn:${rand(-K.turn, K.turn)}turn`;
    box.append(piece);
  }
  return box;
}

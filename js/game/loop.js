// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Update of each frame
   ====================================================================== */
function update(dt) {
  G.time += dt;
  const run = G.run,
    ln = currentLane();
  if (CAM.visible()) {
    const A = CAM.aim,
      k = viewParams().k;
    G.hold = { aimX: A.sx / k, aimY: -A.sy / k };
  }
  const scene = SCENES[ln.type];
  if (run.mode === 'score' && !run.disc.lives && run.startT !== null) {
    run.timeLeft = Math.max(0, G.s.count - (G.time - run.startT));
    if (!run.timeLeft) {
      endRun('time');
      return;
    }
    if (run.timeLeft < run.tick) {
      run.tick--;
      AUDIO.play('tick', 0, 1 + (COUNTDOWN - 1 - run.tick) * TICK_RISE);
    }
  }
  if (scene.update) scene.update(ln, dt);
  if (!G.running) return;
  G.pending.sort((a, b) => a.t - b.t);
  while (G.running && G.pending.length && G.pending[0].t <= G.time) G.pending.shift().fn();
  if (G.msg && G.time > G.msg.until) G.msg = null;
}
function setMsg(title, sub, dur) {
  G.msg = { title, sub, until: G.time + dur };
}

const MSG_LOST = { title: 'Eckmarken nicht erkannt' };
function drawMessage() {
  const lost = !CAM.visible(),
    msg = lost ? MSG_LOST : G.msg;
  if (!msg) return;
  ctx.save();
  ctx.translate(W / 2, 0);
  ctx.scale(UI_SCALE, UI_SCALE);
  ctx.translate(-W / 2, 0);
  const title = lost ? T(msg.title) : msg.title,
    sub = lost ? T(markHelp()) : msg.sub,
    y = MSG_BOX.top + (Math.min(W, Hh) * CameraPointer.MARKS.inset) / UI_SCALE,
    h = sub ? MSG_BOX.tall : MSG_BOX.low;
  ctx.font = THEME.font.msg;
  let w = ctx.measureText(title).width;
  if (sub) {
    ctx.font = THEME.font.msgSmall;
    w = Math.max(w, ctx.measureText(sub).width);
  }
  w += 2 * MSG_BOX.pad;
  ctx.fillStyle = C.msgBox;
  ctx.beginPath();
  ctx.roundRect(W / 2 - w / 2, y, w, h, MSG_BOX.radius);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = C.msg;
  ctx.font = THEME.font.msg;
  ctx.fillText(title, W / 2, y + MSG_BOX.titleY);
  if (sub) {
    ctx.font = THEME.font.msgSmall;
    ctx.fillText(sub, W / 2, y + MSG_BOX.subY);
  }
  ctx.restore();
}

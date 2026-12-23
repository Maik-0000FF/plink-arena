// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Audio (synthesized, without files)
   ====================================================================== */
// Sounds from building blocks, without files. n: noise [frequency, quality, filter], t: tone [frequency, wave], w: gliding tone [from, to, wave]; then volume, duration, offset in s
const SOUNDS = {
  match: [
    ['n', 1800, 0.9, 'bandpass', 0.9, 0.09],
    ['n', 400, 0.7, 'bandpass', 0.4, 0.05],
    ['t', 2600, 'sine', 0.08, 0.12, 0.01],
  ],
  repeater: [
    ['n', 2100, 0.9, 'bandpass', 0.8, 0.06],
    ['w', 520, 160, 'triangle', 0.3, 0.07],
  ],
  laser: [
    ['w', 1500, 220, 'square', 0.16, 0.13],
    ['w', 2400, 500, 'sine', 0.12, 0.1],
  ],
  metal: [
    ['t', 2400, 'sine', 0.35, 0.5],
    ['t', 3710, 'sine', 0.2, 0.35],
    ['t', 5230, 'sine', 0.1, 0.2],
    ['n', 3800, 1, 'bandpass', 0.4, 0.03],
  ],
  paper: [['n', 3200, 0.8, 'highpass', 0.3, 0.03]],
  holz: [['n', 420, 1.4, 'bandpass', 0.5, 0.06]],
  fehl: [['w', 260, 110, 'triangle', 0.12, 0.1, 0.06]],
  none: [],
  glass: [
    ['n', 5200, 1.5, 'highpass', 0.6, 0.14],
    ['t', 3300, 'triangle', 0.2, 0.12],
    ['t', 4700, 'triangle', 0.14, 0.1, 0.03],
    ['t', 3900, 'triangle', 0.1, 0.12, 0.08],
  ],
  pop: [
    ['n', 900, 0.5, 'bandpass', 1, 0.07],
    ['w', 420, 120, 'square', 0.22, 0.06],
  ],
  stein: [
    ['n', 260, 0.8, 'lowpass', 0.9, 0.3],
    ['n', 1200, 1, 'bandpass', 0.35, 0.12, 0.05],
  ],
  explosion: [
    ['n', 180, 0.6, 'lowpass', 1, 0.5],
    ['w', 420, 50, 'sawtooth', 0.25, 0.35],
  ],
  blip: [
    ['w', 320, 60, 'square', 0.22, 0.2],
    ['n', 900, 0.6, 'bandpass', 0.35, 0.1],
  ],
  bonus: [
    ['t', 660, 'square', 0.14, 0.09],
    ['t', 880, 'square', 0.14, 0.09, 0.07],
    ['t', 1320, 'square', 0.14, 0.16, 0.14],
  ],
  alarm: [['w', 220, 70, 'sawtooth', 0.3, 0.45]],
  schritt: [['t', 82, 'square', 0.2, 0.07]],
  quak: [
    ['w', 620, 330, 'sawtooth', 0.2, 0.1],
    ['w', 560, 290, 'sawtooth', 0.18, 0.12, 0.13],
  ],
  quiek: [
    ['w', 1100, 2100, 'triangle', 0.22, 0.1],
    ['w', 1900, 1200, 'triangle', 0.16, 0.08, 0.1],
  ],
  gluck: [
    ['w', 300, 900, 'sine', 0.3, 0.09],
    ['w', 350, 1100, 'sine', 0.25, 0.09, 0.1],
  ],
  piep: [['w', 1800, 900, 'square', 0.12, 0.12]],
  serie: [['t', 740, 'triangle', 0.16, 0.12]],
  tick: [['t', 1000, 'square', 0.1, 0.05]],
  start: [
    ['t', 523, 'triangle', 0.2, 0.12],
    ['t', 659, 'triangle', 0.2, 0.12, 0.12],
    ['t', 784, 'triangle', 0.22, 0.22, 0.24],
  ],
  ende: [
    ['t', 784, 'triangle', 0.2, 0.14],
    ['t', 659, 'triangle', 0.2, 0.14, 0.14],
    ['t', 523, 'triangle', 0.22, 0.35, 0.28],
  ],
  rekord: [
    ['t', 523, 'square', 0.12, 0.1],
    ['t', 659, 'square', 0.12, 0.1, 0.1],
    ['t', 784, 'square', 0.12, 0.1, 0.2],
    ['t', 1047, 'square', 0.14, 0.4, 0.3],
    ['t', 1319, 'triangle', 0.14, 0.4, 0.3],
  ],
  vogel1: [
    ['w', 3200, 4300, 'sine', 0.1, 0.09],
    ['w', 4200, 3100, 'sine', 0.1, 0.11, 0.12],
    ['w', 3300, 4400, 'sine', 0.09, 0.09, 0.27],
  ],
  vogel2: [
    ['t', 2600, 'sine', 0.08, 0.16],
    ['t', 2100, 'sine', 0.08, 0.26, 0.22],
  ],
  windzug: [['n', 380, 0.5, 'lowpass', 0.22, 2.6]],
};
// Short melodies of its own, tones as MIDI numbers (0 = rest), beat: seconds per step
const TUNES = {
  comic: {
    beat: 0.2,
    wave: 'triangle',
    peak: 0.13,
    lead: [67, 0, 72, 76, 0, 72, 69, 0, 74, 77, 0, 74, 71, 0, 74, 79, 0, 77, 76, 74, 72, 72, 0, 0],
    bass: [48, 60, 60, 48, 60, 60, 53, 62, 62, 53, 62, 62, 55, 62, 62, 55, 62, 62, 48, 60, 60, 48, 55, 0],
  },
  space: {
    beat: 0.42,
    wave: 'sine',
    peak: 0.14,
    lead: [76, 0, 83, 0, 81, 0, 79, 0, 74, 0, 81, 0, 78, 0, 0, 0],
    bass: [40, 0, 47, 0, 40, 0, 47, 0, 38, 0, 45, 0, 38, 0, 45, 0],
  },
  maze: {
    beat: 0.17,
    wave: 'square',
    peak: 0.045,
    lead: [0, 0, 64, 0, 67, 0, 66, 0, 0, 0, 62, 0, 64, 0, 0, 0, 0, 0, 64, 0, 69, 0, 67, 0, 66, 0, 62, 0, 59, 0, 0, 0],
    bass: [40, 0, 40, 47, 40, 0, 43, 0, 38, 0, 38, 45, 38, 0, 42, 0],
  },
  retro: {
    beat: 0.15,
    wave: 'square',
    peak: 0.05,
    lead: [69, 0, 72, 69, 76, 0, 74, 72, 67, 0, 71, 67, 74, 0, 72, 71],
    bass: [45, 45, 57, 45, 45, 45, 57, 45, 43, 43, 55, 43, 43, 43, 55, 43],
  },
};
const AMBIENCE = { outdoor: { sounds: ['vogel1', 'vogel2', 'windzug'], every: [1.4, 4.5] } };
const midiHz = m => 440 * 2 ** ((m - 69) / 12);
const AUDIO = {
  ctx: null,
  noise: null,
  fx: null,
  music: null,
  timer: null,
  level: { fx: 1, music: 0.4 },
  init() {
    if (this.ctx) {
      this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.fx = this.ctx.createGain();
    this.music = this.ctx.createGain();
    this.fx.connect(this.ctx.destination);
    this.music.connect(this.ctx.destination);
    this.setLevel();
    const len = this.ctx.sampleRate * 2,
      buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate),
      d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noise = buf;
  },
  setLevel(change) {
    Object.assign(this.level, change);
    if (this.ctx) {
      this.fx.gain.value = this.level.fx;
      this.music.gain.value = this.level.music;
    }
  },
  voice(node, t0, peak, dur, bus, last = node) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(peak * AUDIO_CFG.master, t0 + Math.min(0.02, dur * 0.1));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    last.connect(g);
    g.connect(bus);
    node.start(t0);
    node.stop(t0 + dur + 0.05);
  },
  osc(t0, from, to, wave, peak, dur, bus) {
    const o = this.ctx.createOscillator();
    o.type = wave;
    o.frequency.setValueAtTime(from, t0);
    if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    this.voice(o, t0, peak, dur, bus);
  },
  play(name, delay = 0, pitch = 1, bus = this.fx) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
    for (const [kind, ...p] of SOUNDS[name]) {
      if (kind === 'n') {
        const [freq, q, type, peak, dur, at = 0] = p,
          s = this.ctx.createBufferSource(),
          f = this.ctx.createBiquadFilter();
        s.buffer = this.noise;
        s.loop = true;
        f.type = type;
        f.frequency.value = freq * pitch;
        f.Q.value = q;
        s.connect(f);
        this.voice(s, now + at, peak, dur, bus, f);
      } else if (kind === 't') {
        const [freq, wave, peak, dur, at = 0] = p;
        this.osc(now + at, freq * pitch, freq * pitch, wave, peak, dur, bus);
      } else {
        const [from, to, wave, peak, dur, at = 0] = p;
        this.osc(now + at, from * pitch, to * pitch, wave, peak, dur, bus);
      }
    }
  },
  // Music (TUNES) or ambience (AMBIENCE), plays until stopLoop
  startLoop(name) {
    this.stopLoop();
    if (!this.ctx) return;
    const tune = TUNES[name],
      amb = AMBIENCE[name];
    if (!tune && !amb) return;
    let step = 0,
      next = this.ctx.currentTime + 0.2;
    this.timer = setInterval(() => {
      while (next < this.ctx.currentTime + 0.4) {
        if (tune) {
          const l = tune.lead[step % tune.lead.length],
            b = tune.bass[step % tune.bass.length];
          if (l) this.osc(next, midiHz(l), midiHz(l), tune.wave, tune.peak, tune.beat * 1.6, this.music);
          if (b) this.osc(next, midiHz(b), midiHz(b), 'triangle', tune.peak * 1.2, tune.beat * 1.2, this.music);
          next += tune.beat;
          step++;
        } else {
          this.play(pick(amb.sounds), next - this.ctx.currentTime, rand(0.85, 1.15), this.music);
          next += rand(...amb.every);
        }
      }
    }, 150);
  },
  stopLoop() {
    clearInterval(this.timer);
    this.timer = null;
  },
};

// Upbeat space-adventure music, made live by the browser: drums, a bouncy bass, quick plucked notes and a tune.
"use strict";
const TEMPO = 120, BAR = 240 / TEMPO; // beats per minute, seconds per bar
const CH = { C: [36, 60, 64, 67], G: [31, 59, 62, 67], Am: [33, 57, 60, 64], F: [29, 57, 60, 65], Em: [28, 59, 64, 67] }; // bass note, then the chord
// Tunes: eight steps a bar, as note numbers. 0 holds the last note.
const TUNE_A = [["C", [76, 0, 79, 0, 84, 0, 83, 79]], ["G", [74, 0, 79, 0, 83, 0, 81, 79]], ["Am", [72, 0, 76, 0, 81, 0, 79, 76]], ["F", [77, 0, 81, 79, 77, 0, 76, 74]]];
const TUNE_B = [["F", [81, 0, 0, 81, 83, 0, 84, 0]], ["G", [83, 0, 0, 79, 74, 0, 0, 0]], ["Em", [79, 0, 0, 79, 81, 0, 83, 0]], ["Am", [84, 0, 83, 81, 76, 0, 0, 0]], ["F", [81, 0, 84, 0, 81, 0, 77, 0]], ["G", [83, 0, 86, 0, 83, 0, 79, 0]], ["C", [84, 0, 0, 79, 76, 0, 79, 0]], ["C", [84, 0, 0, 0, 0, 0, 0, 0]]];
// The song, 32 bars long: a run-up, the first tune twice, the second tune, a short lift-off, then the first tune again
const SONG = [...TUNE_A.map(([c]) => ({ c, drums: 1 })), ...[...TUNE_A, ...TUNE_A].map(([c, t]) => ({ c, t, drums: 2 })), ...TUNE_B.map(([c, t]) => ({ c, t, drums: 2 })), ...["F", "G", "Am", "G"].map((c, i) => ({ c, drums: i === 3 ? 3 : 1 })), ...[...TUNE_A, ...TUNE_A].map(([c, t]) => ({ c, t, drums: 2, high: true }))];
const hz = m => 440 * Math.pow(2, (m - 69) / 12);

class Music {
  constructor(ctx, dest) {
    this.ctx = ctx; this.n = 0; this.next = 0;
    this.out = ctx.createGain(); this.out.gain.value = 0;
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 4; lim.attack.value = .004; lim.release.value = .16; this.mix = ctx.createGain(); this.mix.connect(lim).connect(this.out).connect(dest);
    const echo = ctx.createDelay(1), back = ctx.createGain(), wet = ctx.createGain(); echo.delayTime.value = BAR * 3 / 16; back.gain.value = .32; wet.gain.value = .3; echo.connect(back).connect(echo); echo.connect(wet).connect(this.mix); // bouncy echo in time with the beat
    this.air = ctx.createGain(); this.air.connect(this.mix); this.air.connect(echo);
    this.hiss = ctx.createBuffer(1, Math.floor(ctx.sampleRate * .4), ctx.sampleRate); const d = this.hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  note(m, t, len, vol, type, cut, to) { // one plucked or held note
    const c = this.ctx, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); o.type = type; o.frequency.value = hz(m); f.type = "lowpass"; f.frequency.setValueAtTime(cut, t); f.frequency.exponentialRampToValueAtTime(Math.max(200, cut * .35), t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.setTargetAtTime(vol * .55, t + .01, .08); g.gain.setTargetAtTime(0, t + len * .8, .045); o.connect(f).connect(g).connect(to); o.start(t); o.stop(t + len + .3);
  }
  hit(t, vol, len, type, freq) { // a burst of noise: hats and snare
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.hiss; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + len); s.connect(f).connect(g).connect(this.mix); s.start(t, Math.random() * .1); s.stop(t + len);
  }
  kick(t, vol) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(46, t + .11); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .26); o.connect(g).connect(this.mix); o.start(t); o.stop(t + .28); }
  bar(t) {
    const b = SONG[this.n % SONG.length], [low, ...ch] = CH[b.c], q = BAR / 16;
    for (let i = 0; i < 16; i++) {
      const at = t + i * q; if (i % 4 === 0) this.kick(at, b.drums === 1 ? .34 : .46); if (b.drums === 2 && (i === 4 || i === 12)) { this.hit(at, .15, .16, "bandpass", 1900); this.hit(at, .06, .1, "highpass", 5000); }
      if (i % 2 === 0) this.hit(at, i % 4 === 2 ? .062 : .03, i % 4 === 2 ? .09 : .04, "highpass", 7500); if (b.drums === 3 && i >= 8) this.hit(at, .03 + .013 * (i - 8), .09, "bandpass", 1900); // a drum roll before the tune comes back
      if ([0, 3, 6, 8, 11, 14].includes(i)) this.note(low + (i === 6 || i === 14 ? 12 : 0), at, q * 1.7, .2, "sawtooth", 620, this.mix);
      const up = [0, 1, 2, 3, 2, 1, 2, 3][i % 8], n = up === 3 ? ch[0] + 12 : ch[up]; this.note(n + (b.high ? 12 : 0), at, q * .9, i % 4 ? .028 : .042, "square", 2600, this.air);
    }
    if (b.t) for (let i = 0; i < 8; i++) if (b.t[i]) { let k = 1; while (i + k < 8 && !b.t[i + k]) k++; const len = Math.min(k, 4) * q * 2 * .92; this.note(b.t[i], t + i * q * 2, len, .085, "triangle", 5200, this.air); this.note(b.t[i], t + i * q * 2, len, .036, "sawtooth", 3000, this.air); }
    this.n++;
  }
  ahead() { const now = this.ctx.currentTime; if (this.next < now) this.next = now + .1; while (this.next < now + 2.5) { this.bar(this.next); this.next += BAR; } }
  play(on) {
    const g = this.out.gain, t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(on ? .5 : 0, t, on ? .25 : .15); clearInterval(this.timer);
    if (on) { this.ahead(); this.timer = setInterval(() => this.ahead(), 500); }
  }
}

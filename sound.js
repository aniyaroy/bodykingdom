// Music and sound effects for the body map and the cell page.
// Every sound is made in code with the Web Audio API while the page runs: no recordings, nothing to download or license.
// Everything is in C major, so clicks and prizes always fit the music that is playing.
//
// The pages call BKSOUND.play(name), .body(system), .part(organelle), .zoom(direction) and .depth(0 to 1).
// Ordinary button clicks need no call, the listener at the bottom gives each one a small tap.
{
const hz = m => 440 * 2 ** ((m - 69) / 12); // MIDI note number to frequency, 60 is middle C

// ================= INSTRUMENTS =================
// C is the audio context, out where the dry sound goes, wet where the echo goes.
function band(C, out, wet) {
  const hiss = C.createBuffer(1, C.sampleRate * 2, C.sampleRate), h = hiss.getChannelData(0);
  for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;

  // a volume curve: rise for a seconds, then fade over d seconds
  function env(t, g, a, d, o = {}) {
    const e = C.createGain(); let end = e;
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + a);
    if (o.hold) e.gain.setValueAtTime(g, t + a + o.hold);
    e.gain.setTargetAtTime(0, t + a + (o.hold || 0), d / 4);
    if (o.cut) { const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.cut; e.connect(f); end = f; }
    if (o.pan) { const p = C.createStereoPanner(); p.pan.value = o.pan; end.connect(p); end = p; }
    end.connect(out);
    if (o.echo) { const s = C.createGain(); s.gain.value = o.echo; end.connect(s); s.connect(wet); }
    return e;
  }
  function osc(type, f, t, stop, to) { const o = C.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(to); o.start(t); o.stop(stop); return o; }

  // one plain note; slide is the frequency it glides to
  function tone(t, f, g, d, o = {}) {
    const a = o.a ?? .004, stop = t + a + (o.hold || 0) + d * 1.6, x = osc(o.type || 'sine', f, t, stop, env(t, g, a, d, o));
    if (o.slide) x.frequency.exponentialRampToValueAtTime(o.slide, t + (o.in || d * .6));
    return x;
  }
  // filtered noise: breath, water, brushes
  function air(t, f, g, d, o = {}) {
    const a = o.a ?? .01, s = C.createBufferSource(), q = C.createBiquadFilter(); s.buffer = hiss; s.loop = true;
    q.type = o.type || 'bandpass'; q.Q.value = o.q ?? 1; q.frequency.setValueAtTime(f, t);
    if (o.slide) q.frequency.exponentialRampToValueAtTime(o.slide, t + a + (o.hold || 0) + d * .6);
    s.connect(q); q.connect(env(t, g, a, d, o)); s.start(t, Math.random()); s.stop(t + a + (o.hold || 0) + d * 1.6);
  }
  // soft electric piano: one sine bends another a little, and less as the note fades
  function keys(t, m, g, d, o = {}) {
    const f = hz(m), stop = t + d * 1.7, x = osc('sine', f, t, stop, env(t, g, .008, d, { cut: 3200, echo: .35, ...o })), k = C.createGain();
    k.gain.setValueAtTime(f * 1.5, t); k.gain.setTargetAtTime(f * .2, t, .4); k.connect(x.frequency); osc('sine', f, t, stop, k);
  }
  // thumb piano: a round note with a short wooden top
  function pluck(t, m, g, d = 1.4, o = {}) {
    const f = hz(m); tone(t, f, g, d, { a: .003, echo: .6, ...o }); tone(t, f * 3.01, g * .16, d * .22, { a: .002, ...o });
  }
  // a small glass bell
  function bell(t, m, g, d = 1.6, o = {}) {
    const f = hz(m); tone(t, f, g, d, { a: .003, echo: .5, ...o }); tone(t, f * 2, g * .3, d * .6, { a: .002, ...o }); tone(t, f * 2.76, g * .12, d * .25, { a: .002, ...o });
  }
  // slow warm chord behind everything
  function pad(t, notes, g, len, o = {}) {
    const e = C.createGain(), q = C.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = o.cut || 620; q.Q.value = .3; q.connect(e);
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + len * .4); e.gain.setValueAtTime(g, t + len * .75); e.gain.linearRampToValueAtTime(0, t + len * 1.35);
    e.connect(out); const s = C.createGain(); s.gain.value = .5; e.connect(s); s.connect(wet);
    for (const m of notes) for (const c of [-5, 5]) osc('triangle', hz(m), t, t + len * 1.4, q).detune.value = c;
  }
  // the two beats of a heart, "lub" and "dub"
  function heart(t, g, gap = .28) {
    for (const [dt, f, k] of [[0, 105, 1], [gap, 135, .62]]) { tone(t + dt, f, g * k, .2, { slide: f * .5, a: .006 }); tone(t + dt, f * 2, g * k * .4, .11, { slide: f, a: .006 }); }
  }
  return { tone, air, keys, pluck, bell, pad, heart };
}

// a small room for the echo
function room(C, len = 2.6) {
  const n = Math.floor(C.sampleRate * len), b = C.createBuffer(2, n, C.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const k = i / n; y += (Math.random() * 2 - 1 - y) * (.5 - .42 * k); d[i] = y * (1 - k) ** 3; } }
  const v = C.createConvolver(); v.buffer = b; return v;
}

// ================= MUSIC =================
// A slow study beat at 72 beats a minute, a calm heart rate, with a soft heartbeat where the drum would be.
// Chords and tunes are written down here; which tune comes when is chosen as it plays, so it never quite repeats.
const BEAT = 60 / 72, BAR = BEAT * 4;
const CHORDS = [ // [bass, piano notes]
  [[41, [57, 60, 64, 67]], [40, [55, 59, 62, 64]], [38, [53, 57, 60, 64]], [43, [53, 57, 59, 64]], [36, [52, 55, 59, 62]], [45, [55, 59, 60, 64]], [38, [53, 57, 60, 65]], [43, [53, 57, 60, 62]]],
  [[45, [55, 59, 60, 64]], [41, [57, 60, 64, 67]], [36, [55, 59, 62, 64]], [43, [55, 57, 59, 62]], [45, [55, 60, 62, 64]], [41, [55, 57, 60, 64]], [38, [53, 57, 60, 64]], [43, [53, 57, 60, 62]]],
];
// short tunes, two bars each: [beat, note, length]
const TUNES = [
  [[0, 76, 2], [1.5, 79, 1], [2, 76, 1], [3, 74, 2], [5, 72, 3]],
  [[.5, 72, 1], [1, 74, 1], [1.5, 76, 2], [3.5, 79, 2], [5.5, 76, 2]],
  [[0, 79, 1.5], [1, 76, 1], [2.5, 74, 2], [4.5, 69, 1], [5, 72, 3]],
  [[1, 67, 1], [1.5, 69, 1], [2, 72, 2], [4, 74, 1], [4.5, 72, 1], [5, 69, 3]],
  [[0, 81, 2], [2, 79, 2], [4, 76, 1], [4.5, 74, 1], [5, 76, 3]],
  [[2, 76, 1], [2.5, 74, 1], [3, 72, 2], [6, 67, 2]],
];
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const song = { bpm: 72, len: BAR, tune: null,
  bar(I, n, t) {
    const part = Math.floor(n / 8) % 4, i = n % 8, [root, notes] = CHORDS[part === 2 ? 1 : 0][i];
    const beat = n >= 4 && !(part === 3 && i < 4), at = b => t + (b + (b % 1 === .5 ? .07 : 0)) * BEAT + rnd(0, .012); // off beats come a little late
    // piano: the chord rolled gently, and an answer later in the bar
    notes.forEach((m, k) => I.keys(at(0) + k * .022, m, rnd(.062, .076), 2.6, { pan: (k - 1.5) * .18 }));
    if (i % 2) for (const m of notes.slice(1, 3)) I.keys(at(2.5), m, .042, 1.6, { pan: .15 });
    else I.keys(at(3), notes[3], .042, 1.6, { pan: .25 });
    if (!(n % 2)) I.pad(t, [root + 12, notes[0], notes[2]], .022, BAR * 2);
    // bass
    I.tone(at(0), hz(root), .06, 1.5, { a: .02 }); I.tone(at(0), hz(root + 12), .04, 1, { a: .02 });
    if (beat) I.tone(at(2.5), hz(root + (i % 4 === 3 ? 7 : 0)), .05, .9, { a: .02 });
    if (beat) { I.heart(at(0), .05); I.heart(at(2), .035); }
    // the tune: a phrase, its echo two bars on, then room to think
    if (n >= 2 && !(i % 2)) {
      if (i === 0) this.tune = pick(TUNES.filter(x => x !== this.tune));
      const T = i === 0 || i === 2 ? this.tune : i === 6 && Math.random() < .6 ? pick(TUNES) : null;
      if (T) for (const [b, m, d] of i === 2 ? T.slice(0, 3) : T) I.pluck(at(b), m, rnd(.11, .135), .7 + d * .45, { pan: -.12 });
    }
  } };

// ================= SOUND EFFECTS =================
// Each one gets the instruments and a start time. x is an extra number, such as the streak.
const SCALE = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84];
const bubble = (I, t, f, g = .09, o) => I.tone(t, f, g, .07, { slide: f * 1.9, in: .06, a: .005, echo: .2, ...o });
const FX = {
  // buttons
  tap: (I, t) => { I.tone(t, 640, .1, .05, { slide: 420, in: .04, a: .002 }); I.air(t, 2600, .03, .02, { a: .001 }); },
  on: (I, t) => { I.pluck(t, 72, .07, .3); I.pluck(t + .07, 79, .07, .45); },
  off: (I, t) => { I.pluck(t, 79, .055, .25); I.pluck(t + .07, 72, .055, .35); },
  back: (I, t) => I.tone(t, 460, .075, .07, { slide: 270, in: .06, a: .003 }),
  start: (I, t) => [60, 67, 72].forEach((m, i) => I.pluck(t + i * .09, m, .075, .9)),
  // zooming: each step of the way is one soft note, higher as things get smaller
  zoom: (I, t, x) => { I.tone(t, hz(SCALE[x]), .055, .16, { a: .008, echo: .4 }); },
  tissue: (I, t) => { I.air(t, 900, .16, .5, { a: .22, slide: 260, q: .8, echo: .5 }); I.tone(t, 220, .07, .6, { a: .15, slide: 130, echo: .5 }); },
  cells: (I, t) => { I.air(t, 620, .17, .6, { a: .2, slide: 180, q: .8, echo: .6 }); [[.32, 330], [.47, 440], [.55, 370], [.76, 523]].forEach(([d, f]) => bubble(I, t + d, f, .13, { pan: rnd(-.4, .4), echo: .6 })); },
  rise: (I, t) => { I.air(t, 240, .17, .45, { a: .2, slide: 950, q: .8, echo: .4 }); I.tone(t, 140, .07, .5, { a: .12, slide: 240, echo: .4 }); },
  // games. x is how many right answers in a row, and the happy sound climbs with it
  right: (I, t, x = 0) => { const up = Math.min(5, x); [0, 2, 3, 5].forEach((s, i) => I.bell(t + i * .085, SCALE[s + up], .085 + i * .008, i === 3 ? 1.3 : .5)); [60, 64, 67].forEach(m => I.keys(t + .25, m, .035, 1.2)); },
  solved: (I, t) => { [67, 72, 76, 79].forEach((m, i) => I.bell(t + i * .1, m, .085, .6)); [60, 64, 67, 72].forEach(m => I.keys(t + .42, m, .05, 2)); [84, 88, 91].forEach((m, i) => I.bell(t + .42 + i * .07, m, .045, 1.4, { pan: i * .3 - .3 })); },
  wrong: (I, t) => { I.keys(t, 64, .085, .35); I.keys(t + .15, 60, .075, .6); },          // kind, never a buzzer
  close: (I, t) => { I.keys(t, 67, .055, .35); I.keys(t + .14, 69, .06, .7); },          // nearly there
  reveal: (I, t) => [64, 67, 69].forEach((m, i) => I.pluck(t + i * .13, m, .06, .9)),
  points: (I, t, x) => { I.bell(t, x ? 88 : 84, .05, .22); if (x) I.bell(t + .075, 91, .055, .8, { echo: .7 }); },
  done: (I, t) => { [60, 64, 67, 72].forEach((m, i) => I.pluck(t + i * .11, m, .08, 1)); [64, 67, 72, 76].forEach(m => I.keys(t + .5, m, .045, 1.8)); },
  level: (I, t) => {
    [60, 64, 67, 72, 76].forEach((m, i) => { I.keys(t + i * .11, m, .07, .7); I.bell(t + i * .11, m + 12, .05, .5); });
    for (const m of [48, 60, 64, 67, 72, 79]) I.keys(t + .62, m, .045, 2.6);
    [84, 86, 88, 91, 96].forEach((m, i) => I.bell(t + .7 + i * .08, m, .032, 1.2, { pan: (i - 2) * .3, echo: .8 })); I.air(t + .6, 6000, .014, 1, { a: .1, echo: .6 });
  },
  // body systems
  circulatory: (I, t) => { I.heart(t, .3); I.heart(t + .8, .2); },
  respiratory: (I, t) => { I.air(t, 500, .21, .35, { a: .4, slide: 1300, q: .9 }); I.air(t + .8, 1100, .17, .7, { a: .15, slide: 380, q: .9 }); },
  digestive: (I, t) => [[0, 150, 95], [.13, 120, 190], [.29, 175, 100], [.42, 105, 160], [.56, 140, 80]].forEach(([d, a, b]) => { I.tone(t + d, a, .17, .13, { slide: b, a: .02 }); I.tone(t + d, a * 2.4, .085, .1, { slide: b * 2.4, a: .02 }); }),
  nervous: (I, t) => [72, 79, 74, 84, 81].forEach((m, i) => I.tone(t + i * .045, hz(m), .11, .06, { type: 'triangle', a: .002, echo: .5, pan: i * .25 - .5 })),
  sensory: (I, t) => { I.bell(t, 81, .06, .9, { pan: -.4 }); I.bell(t + .12, 88, .045, 1, { pan: .4 }); },
  endocrine: (I, t) => [72, 76, 79].forEach((m, i) => I.tone(t + i * .16, hz(m), .055, .7, { a: .07, echo: .7 })),
  immune: (I, t) => { I.pluck(t, 67, .08, .3); I.pluck(t + .08, 67, .06, .3); I.pluck(t + .16, 74, .08, .8); },
  lymphatic: (I, t) => [392, 330, 440].forEach((f, i) => bubble(I, t + i * .15, f, .12, { echo: .5 })),
  urinary: (I, t) => [[0, 700], [.2, 880], [.33, 620]].forEach(([d, f]) => bubble(I, t + d, f, .11, { echo: .6 })),
  skeletal: (I, t) => [[0, 69], [.09, 72], [.18, 76]].forEach(([d, m]) => { I.tone(t + d, hz(m), .11, .09, { a: .001 }); I.tone(t + d, hz(m) * 3.9, .035, .03, { a: .001 }); }),
  muscular: (I, t) => { I.tone(t, 98, .15, .4, { a: .09, slide: 165, in: .3 }); I.tone(t, 196, .06, .35, { type: 'triangle', a: .09, slide: 330, in: .3, cut: 900 }); },
  integumentary: (I, t) => { I.air(t, 2200, .1, .16, { a: .07, slide: 3400, q: .6 }); I.air(t + .2, 3000, .08, .2, { a: .07, slide: 1800, q: .6 }); },
  reproductive: (I, t) => { I.keys(t, 60, .065, 1); I.keys(t + .14, 64, .06, 1); I.keys(t + .28, 71, .05, 1.4); },
  // parts of a cell, by what they do
  code: (I, t) => [76, 72, 79, 74, 81, 76].forEach((m, i) => I.pluck(t + i * .06, m, .045, .22)),
  energy: (I, t) => { I.tone(t, 131, .09, .5, { a: .05, slide: 262, in: .4, echo: .3 }); [72, 79, 84].forEach((m, i) => I.bell(t + .16 + i * .07, m, .045, .5)); },
  bubbles: (I, t) => [300, 410, 350, 520].forEach((f, i) => bubble(I, t + i * .1, f, .15, { pan: i * .2 - .3, echo: .5 })),
  factory: (I, t) => [60, 67, 60, 72].forEach((m, i) => I.pluck(t + i * .1, m, .07, .22)),
  wall: (I, t) => { I.tone(t, 165, .13, .3, { slide: 220, in: .1, a: .01, echo: .4 }); I.tone(t + .03, 330, .05, .25, { slide: 440, in: .1, a: .01, echo: .4 }); },
};
const PART = { code: 'nucleus nucleolus dna pores mutations', energy: 'mitochondria chloroplasts', bubbles: 'lysosomes peroxisomes vesicles vacuole cytoplasm', factory: 'ribosomes rough-er smooth-er golgi centrioles cytoskeleton arms', wall: 'membrane wall plasmodesmata receptors neighbors', immune: 'tcell', circulatory: 'vessel' };

// ================= MIXER =================
const AC = window.AudioContext || window.webkitAudioContext;
let set = { music: true, fx: true, vol: .7 };
try { set = { ...set, ...JSON.parse(localStorage.getItem('bkSound')) }; } catch { /* first visit or private mode */ }
// wires instruments to a context; also used with an offline context to save samples to a file
function rig(C, to) {
  const out = C.createGain(), wet = C.createGain(), v = room(C); wet.gain.value = .9; out.connect(to); wet.connect(v); v.connect(to);
  return band(C, out, wet);
}
let C = null, mus, low, duck, fxs, M, E, bar = 0, next = 0, deep = 0, timer = 0;
let bar0 = 0; try { bar0 = bar = +sessionStorage.getItem('bkBar') || 0; } catch { /* starts from the top */ }
const LEVEL = { music: .85, fx: .9 };
function mix() {
  if (!C) return; const v = set.vol ** 1.6, t = C.currentTime;
  mus.gain.setTargetAtTime(set.music ? v * LEVEL.music : 0, t, set.music ? .8 : .12); fxs.gain.setTargetAtTime(set.fx ? v * LEVEL.fx : 0, t, .03);
}
function build() {
  C = new AC({ latencyHint: 'interactive' });
  const lim = C.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 8; lim.attack.value = .004; lim.connect(C.destination);
  mus = C.createGain(); mus.gain.value = 0; fxs = C.createGain(); duck = C.createGain(); low = C.createBiquadFilter(); low.type = 'lowpass'; low.Q.value = .4; low.frequency.value = cutoff();
  low.connect(duck); duck.connect(mus); mus.connect(lim); fxs.connect(lim); M = rig(C, low); E = rig(C, fxs); mix();
  C.onstatechange = () => button();
}
// Browsers only allow sound after a click, a tap or a key, so everything starts there.
function wake() {
  if (!AC || document.hidden || !(set.music || set.fx)) return;
  if (!C) build(); if (C.state !== 'running') C.resume().catch(() => {});
  timer ||= setInterval(write, 200);
}
// writes the next bar of music shortly before it is needed
function write() {
  if (C.state !== 'running' || !set.music) { next = 0; return; }
  if (next < C.currentTime) next = C.currentTime + .15;
  if (next > C.currentTime + 1) return;
  song.bar(M, bar, next); next += song.len; bar++;
  try { sessionStorage.setItem('bkBar', bar); } catch { /* fine */ }
}
const cutoff = () => 7000 * (1100 / 7000) ** deep;

let quiet = 0; // when the last real sound effect played, so the plain tap stays out of its way
const recent = {};
function play(name, x, gap = .05) {
  quiet = performance.now(); if (!set.fx || !FX[name] || !C || C.state !== 'running') { if (set.fx && C && C.state !== 'running' && performance.now() - woke < 400) setTimeout(() => C.state === 'running' && play(name, x, gap), 60); return; }
  const t = C.currentTime + .008; if (t - (recent[name] ?? -9) < gap) return; recent[name] = t;
  FX[name](E, t, x);
  if (['right', 'solved', 'done', 'level'].includes(name)) { duck.gain.cancelScheduledValues(t); duck.gain.setTargetAtTime(.35, t, .06); duck.gain.setTargetAtTime(1, t + (name === 'level' ? 2 : 1.1), .5); } // music steps back
}
let woke = 0;
for (const e of ['pointerdown', 'pointerup', 'keydown', 'touchend']) addEventListener(e, () => { if (!C || C.state !== 'running') { woke = performance.now(); wake(); } }, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (!C) return; document.hidden ? C.suspend() : wake(); });

// zooming with the wheel, a pinch or the buttons: one note for every step, not for every event
let zoomed = 2;
function zoom(size) { // how big things look now, 1 is the whole view
  const s = Math.max(0, Math.min(SCALE.length - 1, 2 + Math.round(Math.log2(Math.max(.1, size)) * 2))); if (s === zoomed) return; zoomed = s;
  play('zoom', s, .09);
}
function depth(d) { deep = d; if (C) low.frequency.setTargetAtTime(cutoff(), C.currentTime, .5); }

// ================= PLAIN CLICKS =================
document.addEventListener('click', e => {
  const b = e.target.closest?.('button, a[href], summary, select'); if (!b || b.disabled || b.closest('#sound')) return;
  const was = b.getAttribute('aria-pressed'), at = performance.now();
  setTimeout(() => { if (quiet >= at) return; // this click already made its own sound
    const now = b.getAttribute('aria-pressed'), away = /^(end|close|back|no thanks)/i.test(b.getAttribute('aria-label') || b.textContent.trim()) || b.matches('.dosX,#dosX');
    play(was !== null && now !== null && was !== now && !b.closest('.seg') ? (now === 'true' ? 'on' : 'off') : away ? 'back' : 'tap'); }, 0);
}, true);

// ================= THE SOUND BUTTON =================
const store = () => { try { localStorage.setItem('bkSound', JSON.stringify(set)); } catch { /* private mode */ } };
let btn, box;
function button() {
  if (!btn) return; const on = (set.music || set.fx) && set.vol > 0;
  btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>${on ? '<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg>`;
  btn.setAttribute('aria-label', on ? 'Sound is on. Open sound settings' : 'Sound is off. Open sound settings');
}
function show(open) { box.hidden = !open; btn.setAttribute('aria-expanded', open); if (!open) return; const r = btn.getBoundingClientRect(); box.style.top = r.bottom + 10 + 'px'; box.style.right = Math.max(8, innerWidth - r.right - 8) + 'px'; }
function draw() {
  for (const k of ['music', 'fx']) box.querySelector(`[data-k=${k}]`).setAttribute('aria-checked', set[k]);
  const all = box.querySelector('[data-k=all]'); all.textContent = set.music || set.fx ? 'Turn all sound off' : 'Turn all sound on';
}
function ready() {
  const top = document.querySelector('.ctl'); if (!top || !AC) return;
  btn = document.createElement('button'); btn.id = 'soundBtn'; btn.title = 'Music and sounds'; btn.setAttribute('aria-expanded', false); btn.setAttribute('aria-controls', 'sound');
  document.getElementById('simpleBtn')?.after(btn); if (!btn.isConnected) top.append(btn);
  box = document.createElement('section'); box.id = 'sound'; box.hidden = true; box.setAttribute('aria-label', 'Sound settings');
  const row = (k, a, b) => `<button role="switch" data-k="${k}" aria-label="${a}"><span><b>${a}</b><small>${b}</small></span><i></i></button>`;
  box.innerHTML = row('music', 'Music', 'Calm, for thinking') + row('fx', 'Sound effects', 'Clicks, organs and prizes') + `<label>Volume<input type="range" min="0" max="100" value="${Math.round(set.vol * 100)}"></label><button data-k="all"></button>`;
  document.body.append(box); draw(); button();
  btn.onclick = () => show(box.hidden);
  const changed = () => { store(); draw(); button(); wake(); mix(); };
  box.addEventListener('click', e => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return;
    if (k === 'all') set.music = set.fx = !(set.music || set.fx); else set[k] = !set[k];
    changed(); if (set.fx) play(set[k] === false ? 'off' : 'on'); });
  const r = box.querySelector('input'); r.oninput = () => { set.vol = r.value / 100; changed(); }; r.onchange = () => play('points', 1);
  addEventListener('pointerdown', e => { if (!box.hidden && !e.target.closest('#sound,#soundBtn')) show(false); }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) { e.stopPropagation(); show(false); btn.focus(); } }, true);
  addEventListener('resize', () => show(false));
  if (bar0) wake(); // coming from the other page: carry on where the music was, if the browser allows it
}
const ID = Object.fromEntries(Object.entries(PART).flatMap(([k, v]) => v.split(' ').map(id => [id, k])));
window.BKSOUND = { play, zoom, depth, body: id => play(id, 0, .5), part: id => play(ID[id] || 'tap', 0, .15), parts: { rig, song, FX, hz } };
ready();
}

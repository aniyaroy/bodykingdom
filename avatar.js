// The profile pictures: a simple little person made of a ball, an oval and two round hands, with a lot of clothes.
// A picture is a short code, one letter or digit for each choice, in the order of BKRULES.LOOK (game-rules.js).
// Everything is drawn here from the code, so a player can never upload a photo.
//   BKAVATAR.svg(code)          the whole person
//   BKAVATAR.svg(code, 'face')  just the head, for small round pictures ('body' for just the clothes)
// To add a choice: add it to the end of its list here and raise its number in game-rules.js (36 at most).
'use strict';
globalThis.BKAVATAR = (() => {
const L = BKRULES.LOOK, KEYS = Object.keys(L);
const CLOTH = [['Red', '#f2606a'], ['Orange', '#ff9d4d'], ['Yellow', '#ffd257'], ['Lime', '#9bd84f'], ['Green', '#3fbf7f'], ['Teal', '#2fc4c0'], ['Sky', '#5cc3ff'], ['Blue', '#4b7bf0'], ['Purple', '#9a78f2'], ['Pink', '#ff94c2'], ['White', '#fbfbff'], ['Charcoal', '#4b5268']];
const COLORS = {
  skin: ['#ffe0cc', '#fbcba8', '#eeb588', '#d99b69', '#bd8052', '#9c6240', '#7d4b31', '#623a28'].map((c, i) => [`Skin tone ${i + 1}`, c]),
  hairColor: [['Black', '#2f2a38'], ['Dark brown', '#4f3328'], ['Brown', '#825236'], ['Auburn', '#ad5033'], ['Ginger', '#ee8a43'], ['Blond', '#f7d27a'], ['Silver', '#d3d9e4'], ['Pink', '#ff94c2'], ['Purple', '#a07cf5'], ['Blue', '#4f9bf5'], ['Teal', '#33c7b5'], ['Green', '#7cc85c']],
  topColor: CLOTH, legColor: CLOTH, hatColor: CLOTH,
  back: [['Sky', '#a5dcff'], ['Mint', '#b2f2d6'], ['Sunshine', '#ffe79c'], ['Peach', '#ffd0b5'], ['Rose', '#ffc4da'], ['Lavender', '#d8caff'], ['Ocean', '#4f8fe6'], ['Forest', '#49ad84'], ['Berry', '#b45fa0'], ['Night', '#3a4379']],
};
const NAMES = {
  face: ['Smile', 'Big smile', 'Happy', 'Wink', 'Sleepy', 'Surprised', 'Tongue out', 'Lashes'],
  hair: ['Swoop', 'Fringe', 'Curly', 'Afro', 'Bob', 'Long', 'Ponytail', 'Puffs', 'Braids', 'Top bun', 'Tufts', 'Locs', 'Pigtails', 'Mohawk', 'Buzz cut', 'No hair'],
  top: ['T-shirt', 'Long sleeves', 'Stripes', 'Two colors', 'Polka dots', 'Hoodie', 'Zip jacket', 'Star shirt', 'Heart sweater', 'Rainbow shirt', 'Button shirt', 'Shirt and tie', 'Bow tie', 'Cardigan', 'Zigzag sweater', 'Tank top', 'Sports jersey', 'Puffer jacket', 'Raincoat', 'Vest', 'Turtleneck', 'Flower shirt', 'Paw shirt', 'Doctor scrubs', 'Lab coat', 'Rib cage shirt', 'Superhero', 'Chef jacket', 'Overalls', 'Dress', 'Dotted dress', 'Party dress', 'Space suit', 'Karate suit', 'Bee suit', 'Moon pajamas'],
  legs: ['Trousers', 'Shorts', 'Skirt', 'Pleated skirt', 'Jeans', 'Striped leggings', 'Dotted leggings', 'Cargo pants', 'Tutu', 'Track pants'],
  shoes: ['Sneakers', 'High tops', 'Rain boots', 'Sandals', 'Bunny slippers', 'Party shoes', 'Roller skates', 'Bare feet'],
  hat: ['No hat', 'Cap', 'Beanie', 'Bucket hat', 'Party hat', 'Crown', 'Chef hat', 'Wizard hat', 'Sun hat', 'Headphones', 'Bow', 'Flower crown', 'Cat ears', 'Bunny ears', 'Headscarf', 'Graduation cap', 'Bike helmet', 'Top hat'],
  extra: ['Nothing', 'Round glasses', 'Square glasses', 'Sunglasses', 'Heart glasses', 'Freckles', 'Scarf', 'Beads', 'Stethoscope', 'Hearing aids', 'Backpack', 'Medal'],
};
const FULL = 29; // tops from this one on cover the legs' clothes too
const name = (k, i) => (COLORS[k] ? COLORS[k][i][0] : NAMES[k][i]);
const read = code => Object.fromEntries(KEYS.map((k, i) => { const n = parseInt(String(code)[i], 36); return [k, n < L[k] ? n : 0]; }));
const write = o => KEYS.map(k => o[k].toString(36)).join('');
const random = (rnd = Math.random) => { const o = Object.fromEntries(KEYS.map(k => [k, Math.floor(rnd() * L[k])])); if (rnd() < .5) o.hat = 0; if (rnd() < .5) o.extra = 0; return write(o); };

// ---------- shapes: flat and round, no outlines ----------
const mix = (hex, to, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - f) + to * f).toString(16).padStart(2, '0')).join('');
const dark = (h, f = .13) => mix(h, 20, f), light = (h, f = .35) => mix(h, 255, f);
const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const e = (x, y, rx, ry, f, rot) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`;
const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
const r = (x, y, w, h, f, q = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"/>`;
const ln = (d, f, w) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}"/>`;
const flip = s => `<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`, both = s => s + flip(s);
const star = (x, y, q, f) => p(`M${Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (i / 5 - .5), z = i % 2 ? q * .52 : q; return `${(x + z * Math.cos(a)).toFixed(1)} ${(y + z * Math.sin(a)).toFixed(1)}`; }).join('L')}Z`, f);
const heart = (x, y, s, f) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 10C-14 0-11-9-5.5-9-2-9 0-6 0-4 0-6 2-9 5.5-9 11-9 14 0 0 10Z" fill="${f}"/>`;
const flower = (x, y, q, f, mid = '#ffd257') => [0, 72, 144, 216, 288].map(a => c((x + q * Math.sin(a * Math.PI / 180)).toFixed(1), (y - q * Math.cos(a * Math.PI / 180)).toFixed(1), q * .72, f)).join('') + c(x, y, q * .6, mid);
const dots = (f, q = 4) => [[74, 160], [100, 166], [126, 160], [66, 180], [87, 183], [113, 183], [134, 180], [74, 201], [100, 203], [126, 201], [87, 220], [113, 220]].map(a => c(...a, q, f)).join('');

// ---------- hair: [behind the head, on the head]. The second part is cut to the shape of the ball ----------
const FRINGE = 'M30 0H170V104H153C153 88 150 78 143 70C116 63 84 63 57 70C50 78 47 88 47 104H30Z';
const PARTED = 'M30 0H170V108H154C152 84 136 64 106 50C74 62 50 82 46 108H30Z';
const BACKTOP = 'M30 0H170V92H155C150 72 128 60 100 60C72 60 50 72 45 92H30Z';
const HAIR = [
  h => ['', p('M30 0H170V100H154C153 86 149 76 142 67C116 76 88 72 72 56C68 70 56 80 47 100H30Z', h)],
  h => ['', p(FRINGE, h)],
  h => [[[48, 70, 17], [58, 46, 19], [80, 31, 20], [104, 27, 20], [128, 35, 20], [146, 54, 18], [153, 75, 15]].map(a => c(...a, h)).join(''), p(BACKTOP, h) + [[60, 64, 13], [80, 58, 13], [101, 56, 13], [122, 58, 13], [141, 65, 13]].map(a => c(...a, h)).join('')],
  h => [c(100, 72, 74, h), p(BACKTOP, h)],
  h => [r(36, 26, 128, 116, h, 56) + r(36, 80, 128, 62, h, 22), p(FRINGE, h)],
  h => [r(34, 26, 132, 170, h, 60) + r(34, 110, 132, 92, h, 26), p(PARTED, h)],
  h => [e(163, 84, 19, 40, h, -14) + c(149, 50, 10, '#ff94c2'), p('M30 0H170V94H155C150 74 134 62 112 58C92 70 66 72 52 76C48 82 46 88 45 96H30Z', h)],
  h => [both(c(50, 36, 26, h)), p(BACKTOP, h)],
  h => [both(e(40, 116, 12, 14, h) + e(37, 138, 11, 13, h) + e(36, 158, 10, 12, h) + c(36, 172, 6, '#ff94c2')), p(PARTED, h)],
  h => [c(100, 18, 23, h), p(BACKTOP, h)],
  h => [e(80, 32, 11, 21, h, -28) + e(101, 25, 11, 23, h) + e(122, 32, 11, 21, h, 28), p('M30 0H170V92H154C150 78 144 70 136 66C126 74 116 66 112 62C102 74 92 70 88 62C80 72 68 72 62 68C52 76 48 84 46 92H30Z', h)],
  h => [both(['M52 64L38 142', 'M62 60L54 154'].map(d => ln(d, h, 14)).join('')), p(BACKTOP, h) + ['M66 34L56 78', 'M84 30L78 70', 'M100 28V66', 'M116 30L122 70', 'M134 34L144 78'].map(d => ln(d, h, 13) + ln(d, dark(h, .2), 2)).join('')],
  h => [both(e(28, 104, 17, 27, h, 14) + c(43, 82, 8, '#ffd257')), p(PARTED, h)],
  h => [[[76, 34], [90, 22], [107, 18], [123, 26]].map(a => c(...a, 16, h)).join(''), p('M84 0H122C128 30 126 52 118 66C108 72 98 72 90 66C82 50 80 28 84 0Z', h)],
  h => ['', `<g opacity=".55">${p(BACKTOP, h)}</g>`],
  () => ['', ''],
];

// ---------- faces ----------
const INK = '#1e1826', eyes = both(e(78, 95, 5.5, 7, INK) + c(80, 92, 2, '#fff')), smile = ln('M92 105C95 111 105 111 108 105', INK, 3.5);
const FACE = [
  () => eyes + smile,
  () => eyes + p('M88 104H112C112 116 106 120 100 120C94 120 88 116 88 104Z', '#8e2f46') + e(100, 116, 6, 3.5, '#ff8fa3'),
  () => both(ln('M71 97C74 89 82 89 85 97', INK, 4)) + smile,
  () => e(78, 95, 5.5, 7, INK) + c(80, 92, 2, '#fff') + ln('M115 96C118 90 126 90 129 96', INK, 4) + smile,
  () => both(ln('M71 94C74 100 82 100 85 94', INK, 4)) + smile,
  () => eyes + e(100, 110, 4.5, 5.5, INK),
  () => eyes + p('M95 107H107V113A6 6 0 0 1 95 113Z', '#ff7f96') + ln('M90 105C95 110 105 110 110 105', INK, 3.5),
  () => eyes + both(ln('M73 90L66 86M72 95L65 94', INK, 2.8)) + smile,
];

// ---------- clothes. Everything drawn on the oval is cut to its shape ----------
const EGG = 'M100 134C128 134 146 162 146 192C146 222 126 238 100 238C74 238 54 222 54 192C54 162 72 134 100 134Z';
const W = '#fbfbff', other = t => (t === W ? '#ff94c2' : W), pop = t => (t === '#ffd257' || t === W ? '#4b7bf0' : '#ffd257');
const base = t => p('M40 120H160V206C140 214 60 214 40 206Z', t), all = t => r(40, 120, 120, 130, t);
const collar = f => p('M100 162L78 146L86 138H114L122 146Z', f), mid = (f, w = 2.5) => ln('M100 150V240', f, w);
// sleeve: 0 none, 1 short, 2 long. on: on the oval. under: behind the body. over: on top, not cut
const TOP = [
  t => ({ on: base(t) }),
  t => ({ sleeve: 2, on: base(t) }),
  t => ({ sleeve: 2, on: base(t) + [164, 180, 196].map(y => ln(`M40 ${y}C70 ${y + 6} 130 ${y + 6} 160 ${y}`, other(t), 7)).join('') }),
  t => ({ sleeve: 2, on: base(t) + p('M40 120H160V176C130 183 70 183 40 176Z', other(t)) }),
  t => ({ on: base(t) + `<g clip-path="inset(0 0 30% 0)">${dots(other(t))}</g>` }),
  t => ({ sleeve: 2, on: base(t) + p('M74 186H126L132 214H68Z', dark(t)) + both(ln('M92 154V170', W, 3)), over: p('M60 146C70 166 130 166 140 146C136 134 64 134 60 146Z', dark(t)) }),
  t => ({ sleeve: 2, on: base(t) + ln('M100 140V212', other(t), 4) + r(97, 158, 6, 11, pop(t), 3) + ln('M40 204C70 212 130 212 160 204', dark(t), 8) }),
  t => ({ on: base(t) + star(100, 182, 17, pop(t)) }),
  t => ({ sleeve: 2, on: base(t) + heart(100, 182, 1.5, t === '#f2606a' ? W : '#f2606a') + ln('M40 204C70 212 130 212 160 204', dark(t), 7) }),
  t => ({ on: base(t) + [['#f2606a', 24], ['#ffd257', 18], ['#3fbf7f', 12], ['#4b7bf0', 6]].map(([f, q]) => ln(`M${100 - q} 194A${q} ${q} 0 0 1 ${100 + q} 194`, f, 6)).join('') }),
  t => ({ sleeve: 2, on: base(t) + collar(light(t, .5)) + ln('M100 162V212', dark(t), 2.5) + [174, 187, 200].map(y => c(100, y, 2.8, pop(t))).join('') }),
  t => ({ sleeve: 2, on: base(W) + p('M94 158H106L110 200L100 209L90 200Z', t === W ? '#f2606a' : t) + collar('#dfe4f2'), arm: W }),
  t => ({ sleeve: 2, on: base(W) + [184, 198].map(y => c(100, y, 3, INK)).join('') + c(100, 163, 6, dark(t)) + p('M100 163L80 152V174Z', t === W ? '#f2606a' : t) + p('M100 163L120 152V174Z', t === W ? '#f2606a' : t), arm: W }),
  t => ({ sleeve: 2, on: base(other(t)) + both(p('M40 120H84C90 150 92 180 90 214H40Z', t) + c(82, 186, 3, dark(t, .35))) }),
  t => ({ sleeve: 2, on: base(t) + ['M48 172L61 182L74 172L87 182L100 172L113 182L126 172L139 182L152 172'].map(d => ln(d, other(t), 6) + `<g transform="translate(0 15)">${ln(d, pop(t), 4)}</g>`).join('') }),
  t => ({ sleeve: 0, on: s => r(40, 120, 120, 60, s) + p('M40 206C60 214 140 214 160 206V178C140 176 128 168 126 130H116C114 160 86 160 84 130H74C72 168 60 176 40 178Z', t) }),
  t => ({ on: base(t) + both(r(52, 130, 12, 90, other(t))) + `<text x="100" y="197" font-family="Arial,sans-serif" font-weight="800" font-size="34" text-anchor="middle" fill="${other(t)}">7</text>` }),
  t => ({ sleeve: 2, fat: 1, on: base(t) + [160, 177, 194].map(y => ln(`M40 ${y}C70 ${y + 7} 130 ${y + 7} 160 ${y}`, dark(t, .18), 3)).join('') + ln('M100 140V212', dark(t, .3), 3), over: r(68, 137, 64, 16, light(t), 8) }),
  t => ({ sleeve: 2, on: p('M40 120H160V220C140 227 60 227 40 220Z', t) + mid(dark(t)) + both(r(66, 192, 20, 14, dark(t), 4)) + [168, 186, 204].map(y => c(107, y, 3.2, W)).join(''), over: p('M60 146C70 164 130 164 140 146C136 134 64 134 60 146Z', light(t)) }),
  t => ({ sleeve: 2, arm: W, on: base(W) + both(p('M40 120H78C82 156 96 170 97 214H40Z', t)) + ln('M97 176V210', dark(t), 2) + [184, 198].map(y => c(92, y, 2.8, pop(t))).join('') }),
  t => ({ sleeve: 2, on: base(t), over: r(76, 138, 48, 16, light(t, .2), 8) }),
  t => ({ on: base(t) + flower(74, 172, 7, W) + flower(104, 186, 7, '#ff94c2') + flower(130, 170, 7, W) + flower(76, 200, 6, '#ff94c2') + flower(128, 200, 6, W) + collar(light(t)) }),
  t => ({ on: base(t) + e(100, 191, 12, 10, other(t)) + both(e(82, 180, 5, 6.5, other(t), -20) + e(93, 171, 5, 6.5, other(t))) }),
  t => ({ on: base(t) + p('M100 170L82 134H118Z', light(t, .55)) + r(110, 178, 20, 18, dark(t), 4) + ln('M116 174V184', W, 3), legs: t }),
  t => ({ sleeve: 2, arm: W, on: base(t) + both(p('M40 120H80C90 150 92 200 88 236H40Z', W) + p('M80 138L97 160L86 172L74 146Z', '#dfe4f2')) + r(64, 194, 18, 15, '#dfe4f2', 4) + r(118, 178, 16, 4, '#f2606a', 2) }),
  t => ({ on: base(t) + ln('M100 160V206', other(t), 5) + both([166, 178, 190].map((y, i) => ln(`M100 ${y}C${88 - i} ${y - 4} ${78 + i * 3} ${y} ${77 + i * 3} ${y + 8}`, other(t), 5)).join('')) }),
  t => ({ sleeve: 2, on: base(t) + p('M80 168H120L114 186L100 199L86 186Z', pop(t)) + star(100, 180, 8, t) + ln('M40 208C70 216 130 216 160 208', pop(t), 7), under: p('M76 140H124C138 170 160 214 166 236C140 246 60 246 34 236C40 214 62 170 76 140Z', t === '#f2606a' ? '#4b7bf0' : '#f2606a') }),
  t => ({ sleeve: 2, arm: W, on: p('M40 120H160V214C140 221 60 221 40 214Z', W) + both([170, 185, 200].map(y => c(88, y, 3, dark('#cfd6e8', .3))).join('')), over: p('M74 146C84 156 116 156 126 146L119 163H81Z', t === W ? '#f2606a' : t) }),
  t => ({ sleeve: 2, arm: other(t), on: base(other(t)) + r(76, 172, 48, 80, t, 8) + r(40, 200, 120, 50, t) + both(ln('M80 140L84 178', t, 9) + c(84, 178, 4, pop(t))) + r(88, 184, 24, 16, dark(t), 5), legs: t }),
  t => ({ on: all(t) + ln('M40 186C70 193 130 193 160 186', other(t), 6), skirt: t }),
  t => ({ on: all(t) + dots(other(t)) + ln('M40 186C70 193 130 193 160 186', dark(t), 5), skirt: t, dots: 1 }),
  t => ({ sleeve: 0, on: s => r(40, 120, 120, 40, s) + r(40, 158, 120, 90, t) + both(ln('M80 138V164', t, 6)) + star(100, 176, 8, pop(t)), skirt: t, layers: 1 }),
  t => ({ sleeve: 2, arm: W, fat: 1, legs: W, on: all(W) + r(76, 172, 48, 32, '#dfe4f2', 8) + c(88, 183, 4.5, '#f2606a') + c(101, 183, 4.5, '#ffd257') + c(114, 183, 4.5, '#3fbf7f') + r(83, 193, 34, 5, '#8b95b3', 2.5) + ln('M40 214C70 221 130 221 160 214', t === W ? '#ff9d4d' : t, 6), over: r(66, 136, 68, 16, t === W ? '#ff9d4d' : t, 8) }),
  t => ({ sleeve: 2, arm: W, legs: W, on: all(W) + ln('M74 130L112 196M126 130L88 196', '#cfd6e8', 5) + ln('M40 196C70 203 130 203 160 196', t === W ? INK : t, 10) + ln('M100 202L90 222M100 202L111 222', t === W ? INK : t, 7) }),
  t => ({ sleeve: 2, arm: INK, legs: INK, on: all('#ffd257') + [166, 192, 218].map(y => ln(`M40 ${y}C70 ${y + 7} 130 ${y + 7} 160 ${y}`, INK, 12)).join(''), under: both(e(38, 158, 25, 16, light(t, .6), 24)) }),
  t => ({ sleeve: 2, legs: t, on: all(t) + [[76, 168], [124, 168], [100, 184], [72, 198], [128, 198], [100, 216]].map(([x, y], i) => (i % 2 ? star(x, y, 6, '#ffd257') : c(x, y, 6, '#ffe79c') + c(x + 3, y - 2, 5, t))).join('') + collar(light(t)) }),
];
const leg = f => both(ln('M83 226V240', f, 23));
const skirt = (b, d = 'M58 196H142C150 210 156 222 158 230C130 243 70 243 42 230C44 222 50 210 58 196Z') => p(d, b);
const LEGS = [
  b => ({ leg: b, on: all(b) }),
  b => ({ on: all(b), over: both(ln('M83 226V229', b, 25)) }),
  b => ({ on: all(b), over: skirt(b) }),
  b => ({ on: all(b), over: skirt(b) + both(ln('M90 212L86 236M74 212L64 233', dark(b, .2), 3)) + ln('M100 212V238', dark(b, .2), 3) }),
  b => ({ leg: b, on: all(b) + mid(dark(b, .25)) + both(ln('M58 212C66 224 76 222 80 212', pop(b), 2.5)) }),
  b => ({ leg: b, on: all(b) + both([64, 78, 92].map(x => ln(`M${x} 200V250`, other(b), 5)).join('')), over: both(ln('M78 234V248M90 234V248', other(b), 4)) }),
  b => ({ leg: b, on: all(b) + dots(other(b), 3.5), over: both(c(78, 240, 3, other(b)) + c(89, 234, 3, other(b))) }),
  b => ({ leg: b, on: all(b) + mid(dark(b, .25)) + both(r(58, 212, 20, 16, dark(b, .2), 4)) }),
  b => ({ on: all(b), over: [0, 1, 2].map(i => [48, 65, 82, 100, 118, 135, 152].map(x => c(x + (100 - x) * i * .12, 228 - i * 8, 12, light(b, i * .28))).join('')).join('') }),
  b => ({ leg: b, on: all(b) + both(r(50, 200, 14, 50, other(b))), over: both(ln('M75 230V246', other(b), 4)) }),
];
const foot = (f, sole) => both(p('M64 256C62 243 72 238 84 238C94 238 98 244 98 256Z', f) + (sole ? r(62, 252, 37, 6, sole, 3) : ''));
const SHOES = [
  () => foot('#f2606a', W) + both(ln('M76 245H86', W, 3)),
  () => both(r(71, 230, 25, 22, '#4b7bf0', 6)) + foot('#4b7bf0', W) + both(c(84, 238, 4.5, W)),
  () => both(r(69, 224, 28, 28, '#ffd257', 6)) + foot('#ffd257', '#e0a92e'),
  s => foot(s, '#a86f43') + both(ln('M70 250L90 240', '#a86f43', 5)),
  () => both(e(76, 236, 4.5, 11, '#ffc4da', -14) + e(88, 236, 4.5, 11, '#ffc4da', 10)) + foot('#ffc4da') + both(c(76, 249, 2, INK) + c(86, 249, 2, INK)),
  s => foot(s) + both(p('M64 256C64 250 70 247 76 249H98V256Z', '#9a78f2') + ln('M78 243H94', '#9a78f2', 4)),
  () => both(r(71, 230, 25, 20, W, 6)) + foot(W, '#ff94c2') + both(c(71, 261, 5, '#ffd257') + c(90, 261, 5, '#ffd257')),
  s => foot(s),
];

// ---------- hats: [behind the head, on top] ----------
const HAT = [
  () => ['', ''],
  h => ['', p('M45 66C45 32 70 20 100 20C130 20 155 32 155 66C130 58 70 58 45 66Z', h) + p('M92 58C130 52 172 58 180 72C160 76 120 74 92 68Z', dark(h, .2)) + c(100, 21, 5, dark(h, .2))],
  h => ['', c(100, 12, 13, light(h)) + p('M44 66C44 32 70 18 100 18C130 18 156 32 156 66Z', h) + r(38, 54, 124, 21, dark(h), 10)],
  h => ['', p('M56 58C56 28 70 18 100 18C130 18 144 28 144 58Z', h) + p('M56 48H144C156 58 166 66 170 76C130 64 70 64 30 76C34 66 44 58 56 48Z', dark(h))],
  h => ['', p('M68 40L100 -10L132 40C112 48 88 48 68 40Z', h) + c(88, 26, 4, other(h)) + c(106, 14, 4, other(h)) + c(112, 34, 4, other(h)) + c(100, -4, 8, pop(h))],
  h => ['', p('M62 48L56 8L80 24L100 0L120 24L144 8L138 48C114 40 86 40 62 48Z', '#ffd257') + c(100, 30, 5, h) + both(c(76, 34, 4, h))],
  h => ['', c(76, 20, 21, W) + c(124, 20, 21, W) + c(100, 11, 23, W) + r(62, 26, 76, 30, W, 8) + r(60, 44, 80, 12, h === W ? '#f2606a' : h, 6)],
  h => ['', p('M62 48C80 28 88 6 118 -10C114 8 128 32 138 48Z', h) + e(100, 48, 66, 11, dark(h)) + star(100, 26, 9, pop(h))],
  h => ['', e(100, 52, 84, 15, '#f7dc97') + p('M58 50C58 20 74 12 100 12C126 12 142 20 142 50C120 58 80 58 58 50Z', '#fbe6ae') + p('M58 40C80 48 120 48 142 40V51C120 59 80 59 58 51Z', h)],
  h => [ln('M42 88C36 10 164 10 158 88', '#4b5268', 9), both(r(30, 74, 21, 38, h, 10))],
  h => ['', p('M100 30L70 12C62 24 62 38 70 48Z', h) + p('M100 30L130 12C138 24 138 38 130 48Z', h) + c(100, 30, 9, dark(h))],
  h => ['', [[56, 56], [76, 43], [100, 38], [124, 43], [144, 56]].map(([x, y], i) => flower(x, y, 8, i % 2 ? W : h, i % 2 || h !== '#ffd257' ? '#ffd257' : W)).join('')],
  h => [both(p('M50 62L48 14C62 16 78 26 86 36Z', h) + p('M58 50L56 26C64 28 72 34 76 38Z', light(h, .55))), ''],
  h => [both(e(74, 12, 13, 34, h, -10) + e(74, 14, 6, 24, light(h, .55), -10)), ''],
  h => [p('M38 92C34 40 62 24 100 24C138 24 166 40 162 92C162 126 156 146 148 160H52C44 146 38 126 38 92Z', h), `<path d="M38 92C34 40 62 24 100 24C138 24 166 40 162 92C162 124 152 146 140 158C116 168 84 168 60 158C48 146 38 124 38 92ZM54 94C54 122 74 138 100 138C126 138 146 122 146 94C146 68 126 52 100 52C74 52 54 68 54 94Z" fill="${h}" fill-rule="evenodd"/>` + ln('M66 150C86 160 112 158 136 144', dark(h), 3)],
  h => ['', p('M62 34H138V54C114 62 86 62 62 54Z', dark(h, .25)) + p('M100 6L172 30L100 54L28 30Z', h) + ln('M100 30L152 38V60', pop(h), 3) + c(152, 63, 6, pop(h))],
  h => ['', p('M42 70C40 30 68 14 100 14C132 14 160 30 158 70C130 60 70 60 42 70Z', h) + both(ln('M78 26C70 34 66 44 65 54', dark(h, .3), 7)) + ln('M100 22V52', dark(h, .3), 7)],
  h => ['', r(66, -10, 68, 58, h, 6) + r(66, 26, 68, 13, pop(h)) + e(100, 48, 58, 9, h)],
];

// ---------- extras: { back: behind the body, face, body: over the clothes } ----------
const GLASS = s => both(s) + ln('M93 94C97 91 103 91 107 94', INK, 3.5), SEE = 'rgba(255,255,255,.3)';
const EXTRA = [
  () => ({}),
  () => ({ face: GLASS(`<circle cx="78" cy="95" r="15" fill="${SEE}" stroke="${INK}" stroke-width="3.5"/>`) }),
  () => ({ face: GLASS(`<rect x="62" y="82" width="31" height="26" rx="7" fill="${SEE}" stroke="${INK}" stroke-width="3.5"/>`) }),
  () => ({ face: GLASS(r(61, 83, 33, 25, INK, 11) + ln('M69 91H75', '#fff', 3)) }),
  () => ({ face: GLASS(heart(78, 95, 1.750, '#f2606a') + ln('M69 90H73', '#fff', 3)) }),
  s => ({ face: both([[62, 103], [69, 106], [65, 111]].map(a => c(...a, 1.9, dark(s, .4))).join('')) }),
  () => ({ body: r(116, 150, 18, 46, '#d94a58', 8) + r(62, 137, 76, 20, '#f2606a', 10) + ln('M119 184H131', W, 4) }),
  () => ({ body: [[70, 150], [79, 157], [89, 161], [100, 163], [111, 161], [121, 157], [130, 150]].map((a, i) => c(...a, 5.5, ['#ff94c2', '#ffd257', '#5cc3ff'][i % 3])).join('') }),
  () => ({ body: ln('M76 146C76 176 100 172 100 186M124 146C124 176 100 172 100 186', '#4b5268', 4.5) + c(100, 192, 8, '#cfd6e8') + c(100, 192, 4, '#8b95b3') }),
  () => ({ face: both(ln('M48 84C40 84 38 96 43 104', '#4b7bf0', 6)) }),
  () => ({ back: r(44, 142, 112, 80, '#ff9d4d', 26), body: both(ln('M72 144C66 160 66 180 70 198', '#e07f30', 9)) }),
  () => ({ body: ln('M80 146L100 180L120 146', '#4b7bf0', 6) + c(100, 188, 12, '#ffd257') + star(100, 188, 7, '#fff3c4') }),
];

let n = 0; // every picture on a page needs its own names for the shapes things are cut to
function svg(code, crop) {
  const o = read(code), at = k => COLORS[k][o[k]][1], s = at('skin'), t = at('topColor'), id = 'bk' + ++n, cut = (k, x) => (x ? `<g clip-path="url(#${id}${k})">${x}</g>` : '');
  const T = { sleeve: 1, ...TOP[o.top](t) }, B = o.top >= FULL ? { on: '' } : T.legs ? { leg: T.legs, on: all(T.legs) } : LEGS[o.legs](at('legColor')), X = EXTRA[o.extra](s);
  const scarf = o.hat === 14, [hb, hf] = scarf ? ['', ''] : HAIR[o.hair](at('hairColor')), [ab, af] = HAT[o.hat](at('hatColor'));
  const sleeve = dark(T.arm || t, .07), w = T.fat ? 27 : 21;
  const arms = both((T.sleeve ? ln(T.sleeve === 2 ? 'M68 162L50 184' : 'M68 162L59 173', sleeve, w) : '') + c(43, 193, 12, s));
  const hem = T.skirt ? p('M58 190C52 206 42 222 38 232C70 246 130 246 162 232C158 222 148 206 142 190C120 197 80 197 58 190Z', T.skirt) + (T.dots ? [[62, 214], [84, 219], [116, 219], [138, 214], [72, 232], [100, 235], [128, 232]].map(a => c(...a, 4, other(T.skirt))).join('') : '') + (T.layers ? [48, 65, 82, 100, 118, 135, 152].map(x => c(x, 231, 11, light(T.skirt, .4))).join('') : '') : '';
  const person = `${ab}${o.hair === 5 || o.hat === 13 || o.hat === 12 ? hb : ''}${X.back || ''}${T.under || ''}${leg(B.leg || T.legs || s)}${SHOES[o.shoes](s)}${arms}
   ${cut('b', B.on + (typeof T.on === 'function' ? T.on(s) : T.on))}${o.top < FULL && !T.legs ? B.over || '' : ''}${hem}${cut('b', e(100, 140, 46, 14, 'rgba(20,16,40,.13)'))}${T.over || ''}${X.body || ''}
   ${o.hair === 5 || o.hat === 13 || o.hat === 12 ? '' : hb}${c(100, 88, 56, s)}${both(e(62, 107, 8, 5.5, 'rgba(255,90,120,.3)'))}${FACE[o.face]()}${cut('h', hf)}${X.face || ''}${af}`;
  const bg = at('back'), [vb, scene] = crop === 'face' ? ['14 -16 172 172', r(14, -16, 172, 172, bg)] : crop === 'body' ? ['24 122 152 152', r(24, 122, 152, 152, bg)]
    : ['0 -22 200 294', r(0, -22, 200, 294, bg) + c(100, 124, 94, 'rgba(255,255,255,.25)') + e(100, 258, 58, 7, 'rgba(20,16,40,.16)')];
  return `<svg viewBox="${vb}" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><clipPath id="${id}b"><path d="${EGG}"/></clipPath><clipPath id="${id}h"><circle cx="100" cy="87" r="59"/></clipPath>${scene}${person}</svg>`;
}
return { KEYS, COLORS, NAMES, FULL, name, read, write, random, svg };
})();

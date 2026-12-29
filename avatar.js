// The profile pictures: a simple little person made of a ball, an oval and two round hands, with a lot of clothes.
// A picture is a short code, one letter or digit for each choice, in the order of BKRULES.LOOK (game-rules.js).
// Everything is drawn here from the code, so a player can never upload a photo.
//   BKAVATAR.svg(code)          the whole person
//   BKAVATAR.svg(code, 'face')  just the head, for small round pictures ('body' for just the clothes)
// To add a choice: add it to the end of its list here and raise its number in game-rules.js (36 at most).
'use strict';
globalThis.BKAVATAR = (() => {
const L = BKRULES.LOOK, KEYS = Object.keys(L);
const CLOTH = [['Brick', '#c4524d'], ['Rust', '#d9804a'], ['Mustard', '#e3b34f'], ['Olive', '#8a9a5b'], ['Forest', '#3e7d62'], ['Teal', '#3a9a9c'], ['Light blue', '#7fb2dd'], ['Denim', '#4d6c9e'], ['Navy', '#2f3e63'], ['Purple', '#7d68b3'], ['Rose', '#d58a9f'], ['Cream', '#f4efe4'], ['Gray', '#9aa1ad'], ['Black', '#34363f']];
const COLORS = {
  skin: ['#ffe0cc', '#fbcba8', '#eeb588', '#d99b69', '#bd8052', '#9c6240', '#7d4b31', '#623a28'].map((c, i) => [`Skin tone ${i + 1}`, c]),
  hairColor: [['Black', '#2f2a38'], ['Dark brown', '#4f3328'], ['Brown', '#825236'], ['Auburn', '#ad5033'], ['Ginger', '#ee8a43'], ['Blond', '#f7d27a'], ['Silver', '#d3d9e4'], ['Pink', '#dd86a8'], ['Purple', '#8a6fc4'], ['Blue', '#4a82c4'], ['Teal', '#3a9e98'], ['Green', '#6f9e5b']],
  topColor: CLOTH, legColor: CLOTH, hatColor: CLOTH,
  back: [['Sky', '#a9cfe8'], ['Sage', '#b3cdb7'], ['Sand', '#e8d3a6'], ['Clay', '#e0ab8b'], ['Dusk', '#b9acd6'], ['Mist', '#c9d2dd'], ['Ocean', '#4a7fae'], ['Pine', '#437a66'], ['Plum', '#7a5583'], ['Night', '#343f66']],
};
const NAMES = {
  face: ['Smile', 'Grin', 'Laugh', 'Wink', 'Chill', 'Calm', 'Smirk', 'Lashes'],
  hair: ['Swoop', 'Fringe', 'Curly', 'Afro', 'Bob', 'Long', 'Ponytail', 'Puffs', 'Braids', 'Top bun', 'Textured', 'Locs', 'Low ponytails', 'Mohawk', 'Buzz cut', 'No hair',
    'Crew cut', 'Fade', 'Side part', 'Quiff', 'Slicked back', 'Curly top fade', 'Wavy fringe', 'Messy', 'Curtains', 'Short twists', 'Mullet', 'Bun with short sides', 'Cornrows',
    'Long and wavy', 'Long and curly', 'Shoulder waves', 'Long with fringe', 'Side braid'],
  top: ['T-shirt', 'Long sleeves', 'Hoodie', 'Zip hoodie', 'Sweatshirt', 'Baseball shirt', 'Striped shirt', 'Polo', 'Flannel shirt', 'Open flannel', 'Denim jacket', 'Varsity jacket', 'Bomber jacket', 'Puffer jacket', 'Puffer vest', 'Windbreaker', 'Track jacket', 'Quarter zip', 'Knit sweater', 'Sweater vest', 'Turtleneck', 'Cardigan', 'Button shirt', 'Blazer', 'Tie-dye shirt', 'Lightning shirt', 'Mountain shirt', 'Rib cage shirt', 'Heartbeat shirt', 'Basketball jersey', 'Soccer jersey', 'Lab coat', 'Scrubs', 'Overalls', 'Dress', 'Space suit'],
  legs: ['Jeans', 'Ripped jeans', 'Joggers', 'Cargo pants', 'Wide-leg pants', 'Track pants', 'Leggings', 'Shorts', 'Sports shorts', 'Skirt', 'Plaid skirt', 'Long skirt'],
  shoes: ['Sneakers', 'High tops', 'Running shoes', 'Boots', 'Slides', 'Loafers', 'Skate shoes', 'Roller skates'],
  hat: ['No hat', 'Cap', 'Backwards cap', 'Beanie', 'Bucket hat', 'Headphones', 'Sports headband', 'Bandana', 'Sun hat', 'Fedora', 'Cowboy hat', 'Visor', 'Headscarf', 'Turban', 'Bike helmet', 'Graduation cap', 'Flower crown', 'Crown'],
  extra: ['Nothing', 'Round glasses', 'Square glasses', 'Sunglasses', 'Tinted glasses', 'Freckles', 'Scarf', 'Chain', 'Stethoscope', 'Hearing aids', 'Backpack', 'Crossbody bag'],
};
const FULL = 34; // tops from this one on cover the legs' clothes too
const name = (k, i) => (COLORS[k] ? COLORS[k][i][0] : NAMES[k][i]);
const read = code => Object.fromEntries(KEYS.map((k, i) => { const n = parseInt(String(code)[i], 36); return [k, n < L[k] ? n : 0]; }));
const write = o => KEYS.map(k => o[k].toString(36)).join('');
const random = (rnd = Math.random) => { // any choice can come up, but everyday colors come up more often, so most surprises look good
  const o = Object.fromEntries(KEYS.map(k => [k, Math.floor(rnd() * L[k])])), one = list => list[Math.floor(rnd() * list.length)];
  if (rnd() < .5) o.hat = 0; if (rnd() < .5) o.extra = 0; if (rnd() < .8) o.hairColor = one([0, 0, 1, 1, 2, 3, 4, 5]); if (rnd() < .85) o.legColor = one([3, 7, 7, 8, 11, 12, 13]);
  return write(o);
};

// ---------- shapes: flat and round, no outlines ----------
const mix = (hex, to, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - f) + to * f).toString(16).padStart(2, '0')).join('');
const dark = (h, f = .13) => mix(h, 20, f), light = (h, f = .35) => mix(h, 255, f);
const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const e = (x, y, rx, ry, f, rot) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`;
const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
const r = (x, y, w, h, f, q = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"/>`;
const ln = (d, f, w) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}"/>`;
const flip = s => `<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`, both = s => s + flip(s);
const flower = (x, y, q, f, mid = '#e3b34f') => [0, 72, 144, 216, 288].map(a => c((x + q * Math.sin(a * Math.PI / 180)).toFixed(1), (y - q * Math.cos(a * Math.PI / 180)).toFixed(1), q * .72, f)).join('') + c(x, y, q * .6, mid);

const W = '#f4efe4', WHITE = '#fbfbfd', other = t => (t === W ? '#2f3e63' : W), pop = t => (t === '#e3b34f' || t === W ? '#c4524d' : '#e3b34f');

// ---------- hair: [behind the head, on the head, in front of the clothes]. The second part is cut to the shape of the ball ----------
const FRINGE = 'M30 0H170V104H153C153 88 150 78 143 70C116 63 84 63 57 70C50 78 47 88 47 104H30Z';
const PARTED = 'M30 0H170V108H154C152 84 136 64 106 50C74 62 50 82 46 108H30Z';
const BACKTOP = 'M30 0H170V92H155C150 72 128 60 100 60C72 60 50 72 45 92H30Z';
const sides = (h, f = .55) => `<g opacity="${f}">${p(BACKTOP, h)}</g>`, r2 = (x, y, a, h) => `<rect x="${x - 6}" y="${y - 11}" width="12" height="28" rx="6" fill="${h}" transform="rotate(${a} ${x} ${y})"/>`; // short sides, one twist
const HAIR = [
  h => ['', p('M30 0H170V100H154C153 86 149 76 142 67C116 76 88 72 72 56C68 70 56 80 47 100H30Z', h)],
  h => ['', p(FRINGE, h)],
  h => [[[48, 70, 17], [58, 46, 19], [80, 31, 20], [104, 27, 20], [128, 35, 20], [146, 54, 18], [153, 75, 15]].map(a => c(...a, h)).join(''), p(BACKTOP, h) + [[60, 64, 13], [80, 58, 13], [101, 56, 13], [122, 58, 13], [141, 65, 13]].map(a => c(...a, h)).join('')],
  h => [c(100, 72, 74, h), p(BACKTOP, h)],
  h => [r(36, 26, 128, 116, h, 56) + r(36, 80, 128, 62, h, 22), p(FRINGE, h)],
  h => [r(34, 26, 132, 170, h, 60) + r(34, 110, 132, 92, h, 26), p(PARTED, h)],
  h => [e(163, 84, 19, 40, h, -14) + c(149, 50, 10, '#34363f'), p('M30 0H170V94H155C150 74 134 62 112 58C92 70 66 72 52 76C48 82 46 88 45 96H30Z', h)],
  h => [both(c(50, 36, 26, h)), p(BACKTOP, h)],
  h => [both(e(40, 116, 12, 14, h) + e(37, 138, 11, 13, h) + e(36, 158, 10, 12, h) + c(36, 172, 6, '#34363f')), p(PARTED, h)],
  h => [c(100, 18, 23, h), p(BACKTOP, h)],
  h => [e(80, 32, 11, 21, h, -28) + e(101, 25, 11, 23, h) + e(122, 32, 11, 21, h, 28), p('M30 0H170V92H154C150 78 144 70 136 66C126 74 116 66 112 62C102 74 92 70 88 62C80 72 68 72 62 68C52 76 48 84 46 92H30Z', h)],
  h => [both(['M52 64L38 142', 'M62 60L54 154'].map(d => ln(d, h, 14)).join('')), p(BACKTOP, h) + ['M66 34L56 78', 'M84 30L78 70', 'M100 28V66', 'M116 30L122 70', 'M134 34L144 78'].map(d => ln(d, h, 13) + ln(d, dark(h, .2), 2)).join('')],
  h => [both(e(28, 104, 17, 27, h, 14) + c(43, 82, 7, '#34363f')), p(PARTED, h)],
  h => [[[76, 34], [90, 22], [107, 18], [123, 26]].map(a => c(...a, 16, h)).join(''), p('M84 0H122C128 30 126 52 118 66C108 72 98 72 90 66C82 50 80 28 84 0Z', h)],
  h => ['', `<g opacity=".55">${p(BACKTOP, h)}</g>`],
  () => ['', ''],
  h => ['', sides(h) + p('M30 0H170V62H148C132 55 68 55 52 62H30Z', h)],
  h => ['', sides(h, .35) + p('M30 0H170V48C150 56 146 64 140 62C116 56 84 56 60 62C54 64 50 56 30 48Z', h)],
  h => [p('M46 66C42 34 66 18 104 18C138 18 160 38 154 66Z', h), p('M30 0H170V94H154C151 80 147 70 141 64C118 70 92 66 72 50C66 62 54 74 46 94H30Z', h) + ln('M72 50C70 40 74 32 82 26', dark(h, .3), 3)],
  h => [p('M50 66C40 40 52 14 86 8C122 0 160 16 152 62Z', h), sides(h) + p('M30 0H170V66C160 70 150 66 144 60C122 64 88 62 62 54C58 62 50 66 30 66Z', h) + ln('M66 48C76 34 94 26 116 26M82 54C92 42 108 36 128 38', dark(h, .22), 3)],
  h => [p('M44 72C40 36 64 20 100 20C136 20 160 36 156 72Z', h), p('M30 0H170V94H154C152 76 140 58 100 56C60 58 48 76 46 94H30Z', h) + ln('M70 62C72 48 78 38 88 30M88 57C90 46 94 38 100 30M112 57C112 46 114 38 118 32M130 62C130 50 132 42 134 38', dark(h, .22), 3)],
  h => [[[56, 48, 15], [72, 32, 17], [92, 23, 17], [113, 24, 17], [131, 34, 16], [145, 50, 14]].map(a => c(...a, h)).join(''), sides(h, .4) + p('M30 0H170V56H30Z', h) + [[62, 58, 11], [80, 57, 12], [100, 56, 12], [120, 57, 12], [138, 58, 11]].map(a => c(...a, h)).join('')],
  h => [p('M44 70C38 34 66 18 102 18C138 18 162 36 156 70Z', h), p('M30 0H170V98H154C152 86 149 78 144 72C138 78 130 78 125 70C118 78 108 78 102 70C95 78 85 78 79 70C73 78 64 78 58 72C51 80 48 88 46 98H30Z', h)],
  h => [p('M44 74L34 62L46 56L42 38L58 40L62 20L78 28L92 10L104 24L122 12L128 28L146 24L144 42L162 46L154 58L164 70L154 76Z', h), p('M30 0H170V94H155L148 74L138 80L132 66L118 76L108 62L94 77L84 63L72 78L62 68L52 78L46 94H30Z', h)],
  h => [p('M42 78C36 38 64 18 100 18C136 18 164 38 158 78Z', h), p('M30 0H170V104H152C156 84 140 62 101 42C60 62 44 84 48 104H30Z', h) + ln('M101 42V28', dark(h, .3), 3)],
  h => [[[54, 40, -34], [70, 26, -20], [88, 18, -8], [108, 18, 6], [127, 25, 20], [144, 39, 34]].map(([x, y, a]) => r2(x, y, a, h)).join(''), sides(h, .45) + p('M30 0H170V60C150 66 140 56 132 62C122 56 114 64 104 57C94 64 84 56 76 62C66 56 52 66 30 60Z', h)],
  h => [p('M42 70C40 36 64 20 100 20C136 20 160 36 158 70L160 128C166 146 164 162 154 172C140 164 60 164 46 172C36 162 34 146 40 128Z', h), p('M30 0H170V92H154C150 78 146 70 140 66L126 74L116 63L102 74L90 63L76 74L62 66C54 72 50 80 46 92H30Z', h)],
  h => [c(100, 14, 17, h) + r(88, 26, 24, 7, '#34363f', 3), sides(h, .35) + p('M30 0H170V46C150 60 134 56 100 56C66 56 50 60 30 46Z', h) + ln('M74 52C78 42 86 34 94 30M126 52C122 42 114 34 106 30', dark(h, .22), 3)],
  h => ['', p(BACKTOP, h) + ['M62 72C62 54 70 40 82 30', 'M78 64C79 50 84 38 91 28', 'M100 60V28', 'M122 64C121 50 116 38 109 28', 'M138 72C138 54 130 40 118 30'].map(d => ln(d, dark(h, .5), 3) + `<g stroke-dasharray="1 7">${ln(d, light(h, .18), 4)}</g>`).join('')],
  h => [p('M36 84C32 40 62 22 100 22C138 22 168 40 164 84C174 97 161 108 170 122C179 137 164 147 171 161C178 177 166 194 146 191C130 188 122 178 100 178C78 178 70 188 54 191C34 194 22 177 29 161C36 147 21 137 30 122C39 108 26 97 36 84Z', h) + both(ln('M42 100C36 112 46 122 40 136C35 148 46 156 41 172', dark(h, .2), 3)), p(PARTED, h)],
  h => [both([[46, 62, 20], [36, 86, 20], [32, 110, 20], [32, 134, 20], [37, 156, 19], [48, 172, 16], [54, 40, 19], [72, 27, 18]].map(a => c(...a, h)).join('')) + c(100, 24, 20, h) + r(40, 60, 120, 110, h, 30), p(BACKTOP, h) + [[60, 66, 12], [79, 59, 12], [100, 56, 12], [121, 59, 12], [140, 66, 12]].map(a => c(...a, h)).join('')],
  h => [p('M38 82C34 40 62 22 100 22C138 22 166 40 162 82C171 94 159 104 167 116C174 130 166 146 148 144H52C34 146 26 130 33 116C41 104 29 94 38 82Z', h), p('M30 0H170V100H153C152 80 142 66 122 48C112 68 74 78 56 74C50 82 48 90 47 100H30Z', h)],
  h => [r(34, 26, 132, 170, h, 60) + r(34, 110, 132, 92, h, 26), p(FRINGE, h) + ln('M76 66V54M92 63V50M108 63V50M124 66V54', dark(h, .2), 2.5)],
  h => [p('M42 80C36 38 64 22 100 22C136 22 164 38 158 80C160 100 154 118 146 128L54 128C46 118 40 100 42 80Z', h), p('M30 0H170V104H154C154 82 140 64 118 48C100 68 70 76 54 74C48 84 47 94 46 104H30Z', h), [0, 1, 2, 3, 4].map(i => e(146 - i * 1.5, 126 + i * 14, 11.5 - i * .8, 10, i % 2 ? dark(h, .1) : h, 18)).join('') + c(139, 194, 5, '#34363f')],
];
// The maker shows the hair in these groups. New hair goes at the end of the lists above and anywhere in here.
const SETS = { hair: [['Short', [0, 1, 18, 19, 20, 16, 17, 14, 22, 23, 24, 10, 25, 2, 21, 13, 26, 27, 15]], ['Medium and long', [4, 31, 5, 29, 32, 30, 3, 11]], ['Tied up and braided', [6, 9, 7, 12, 8, 33, 28]]] };

// ---------- faces ----------
const INK = '#221d29', brow = both(ln('M74 81C78 78.5 83 78.5 87 80.5', INK, 2.6)), eye = e(81, 93, 4.6, 6, INK), eyes = both(eye), smile = ln('M90 108C95 114 105 114 110 108', INK, 3.2);
const FACE = [
  () => brow + eyes + smile,
  () => brow + eyes + p('M87 106H113C112 116 106 119 100 119C94 119 88 116 87 106Z', '#fff') + ln('M87 106H113C112 116 106 119 100 119C94 119 88 116 87 106Z', INK, 2.4),
  () => brow + both(ln('M75 95C78 89 84 89 87 95', INK, 3.6)) + p('M88 106H112C112 117 106 121 100 121C94 121 88 117 88 106Z', '#7c2f3f') + p('M90 106H110V109.5H90Z', '#fff'),
  () => brow + eye + ln('M113 95C116 91 122 91 125 94', INK, 3.6) + smile,
  () => both(ln('M74 82H87', INK, 2.6) + p('M76 91H86.5C86.5 97 84 99.5 81 99.500C78 99.5 76 97 76 91Z', INK) + ln('M74.5 90.500H88', INK, 3)) + ln('M92 110C97 112 104 112 109 109', INK, 3.2),
  () => brow + eyes + ln('M92 110H108', INK, 3.2),
  () => both(ln('M74 82C78 80 83 80 87 81', INK, 2.6)) + eyes + ln('M91 111C98 113 106 111 110 105', INK, 3.2),
  () => brow + eyes + both(ln('M77 89L71 86M76 93L70 92', INK, 2.4)) + smile,
];

// ---------- clothes. Everything drawn on the oval is cut to its shape ----------
const EGG = 'M100 138C126 138 139 157 139 187C139 219 125 238 100 238C75 238 61 219 61 187C61 157 74 138 100 138Z';
const base = t => p('M40 120H160V210C140 216 60 216 40 210Z', t), all = t => r(40, 120, 120, 130, t);
const rib = t => ln('M40 210C70 216 130 216 160 210', dark(t, .2), 7); // the band at the bottom of a jacket or sweater
const neck = f => ln('M80 141C86 154 114 154 120 141', f, 5), vee = (f, y = 172) => p(`M82 130L100 ${y}L118 130Z`, f), mid = (f, w = 2.5) => ln('M100 150V240', f, w);
const collar = f => p('M100 160L80 150L84 136H116L120 150Z', f), lapels = f => both(p('M82 136L98 176L88 178L74 150Z', f));
const open = (t, inner, x = 86) => base(inner) + both(p(`M40 120H80C${x} 150 ${x + 2} 180 ${x + 1} 218H40Z`, t)); // a jacket worn open
const puff = t => [160, 177, 194].map(y => ln(`M40 ${y}C70 ${y + 6} 130 ${y + 6} 160 ${y}`, dark(t, .2), 3)).join('');
const plaid = t => [72, 90, 110, 128].map(x => ln(`M${x} 120V211`, dark(t, .28), 5)).join('') + [160, 180, 200].map(y => ln(`M40 ${y}C70 ${y + 5} 130 ${y + 5} 160 ${y}`, dark(t, .28), 5)).join('') + [81, 100, 119].map(x => ln(`M${x} 120V211`, light(t, .4), 1.6)).join('');
const text = (x, f, size) => `<text x="100" y="196" font-family="Arial,sans-serif" font-weight="800" font-size="${size}" text-anchor="middle" fill="${f}">${x}</text>`;
const pockets = f => both(ln('M70 190L80 204', f, 3)), hood = t => p('M66 150C72 168 128 168 134 150C130 136 70 136 66 150Z', dark(t, .2));
// sleeve: 0 none, 1 short (the default), 2 long. arm: its color, if not the top's. on: on the oval. over: on top, not cut. band: stripes on the arm
const TOP = [
  t => ({ on: base(t) + neck(dark(t)) }),
  t => ({ sleeve: 2, on: base(t) + neck(dark(t)) }),
  t => ({ sleeve: 2, on: base(t) + p('M80 186H120L127 210H73Z', dark(t, .16)) + rib(t), over: hood(t) + both(ln('M92 160V174', other(t), 2.6)) }),
  t => ({ sleeve: 2, on: base(t) + both(p('M97 190H82L74 210H97Z', dark(t, .16))) + ln('M100 150V212', other(t), 2.6) + rib(t), over: hood(t) + both(ln('M91 160V172', other(t), 2.6)) }),
  t => ({ sleeve: 2, on: base(t) + neck(dark(t, .2)) + rib(t) + r(110, 168, 13, 5, other(t), 2) }),
  t => ({ sleeve: 2, arm: t, on: base(W) + neck(t) + p('M40 210C70 216 130 216 160 210V204C130 210 70 210 40 204Z', W) }),
  t => ({ sleeve: 2, on: base(t) + [164, 178, 192, 206].map(y => ln(`M40 ${y}C70 ${y + 5} 130 ${y + 5} 160 ${y}`, other(t), 5)).join('') + neck(dark(t)) }),
  t => ({ on: base(t) + p('M96 150H104V178H96Z', dark(t)) + collar(dark(t, .2)) + c(100, 168, 1.8, other(t)) + c(100, 175, 1.8, other(t)) }),
  t => ({ sleeve: 2, on: base(t) + plaid(t) + ln('M100 150V214', dark(t, .4), 2.5) + collar(dark(t, .2)) }),
  t => ({ sleeve: 2, on: open(t, W, 84) + both([56, 74].map(x => ln(`M${x} 120V212`, dark(t, .28), 5) + ln(`M${x + 9} 120V212`, light(t, .4), 1.6)).join('') + [164, 184, 204].map(y => p(`M40 ${y - 3}H85V${y + 2}H40Z`, dark(t, .28))).join('')) + neck('#dcd8ce') }),
  t => ({ sleeve: 2, on: open(t, W, 90) + both(r(68, 168, 17, 13, dark(t, .16), 2) + ln('M67 168H86', light(t, .45), 1.8) + ln('M88 156L89 214', light(t, .45), 1.8) + p('M80 134L96 158L84 166L72 150Z', dark(t, .16))) + rib(t) }),
  t => ({ sleeve: 2, arm: W, on: base(t) + ln('M40 210C70 216 130 216 160 210', W, 8) + ln('M40 210C70 216 130 216 160 210', dark(t, .3), 2) + mid(dark(t, .3)) + [162, 176, 190].map(y => c(105, y, 2.2, W)).join('') + `<text x="82" y="182" font-family="Georgia,serif" font-weight="700" font-size="20" text-anchor="middle" fill="${W}">B</text>` + neck(W) }),
  t => ({ sleeve: 2, on: base(t) + ln('M100 146V212', other(t), 2.6) + pockets(dark(t, .3)) + rib(t) + neck(dark(t, .25)) }),
  t => ({ sleeve: 2, fat: 1, on: base(t) + puff(t) + ln('M100 140V214', dark(t, .4), 3), over: r(74, 139, 52, 15, light(t, .15), 7) }),
  t => ({ sleeve: 2, arm: light(t, .72), on: base(t) + puff(t) + ln('M100 140V214', dark(t, .4), 3), over: r(76, 140, 48, 14, light(t, .15), 7) }),
  t => ({ sleeve: 2, on: base(t) + p('M40 120H160V166L100 184L40 166Z', other(t)) + ln('M40 166L100 184L160 166', dark(t, .35), 5) + ln('M100 140V214', dark(t, .35), 2.5), over: r(76, 139, 48, 14, dark(t, .1), 6) }),
  t => ({ sleeve: 2, band: other(t), on: base(t) + ln('M100 146V214', other(t), 2.6) + rib(t), over: r(78, 140, 44, 13, dark(t, .16), 6) + ln('M100 141V153', other(t), 2.6) }),
  t => ({ sleeve: 2, on: base(t) + rib(t), over: p('M78 144C84 156 116 156 122 144L116 138H84Z', dark(t, .16)) + ln('M100 148V178', dark(t, .35), 2.6) + c(100, 180, 2.4, other(t)) }),
  t => ({ sleeve: 2, on: base(t) + [82, 100, 118].map(x => ln(`M${x} 150C${x - 6} 158 ${x + 6} 166 ${x} 174C${x - 6} 182 ${x + 6} 190 ${x} 206`, dark(t, .2), 3)).join('') + neck(dark(t, .2)) + rib(t) }),
  t => ({ sleeve: 2, arm: W, on: base(W) + `<path d="M40 120H76L100 176L124 120H160V210C140 216 60 216 40 210Z" fill="${t}"/>` + ln('M78 126L100 176L122 126', dark(t, .25), 4) + rib(t) + p('M100 158L82 148L84 134H116L118 148Z', '#dcd8ce') }),
  t => ({ sleeve: 2, on: base(t) + rib(t), over: r(80, 139, 40, 15, light(t, .12), 6) }),
  t => ({ sleeve: 2, on: open(t, W, 88) + both(ln('M81 122C88 150 89 180 88 214', dark(t, .22), 4) + r(66, 188, 15, 13, dark(t, .14), 2)) + neck('#dcd8ce') }),
  t => ({ sleeve: 2, on: base(t) + ln('M100 158V214', dark(t, .25), 2.2) + [172, 186, 200].map(y => c(100, y, 2, dark(t, .5))).join('') + collar(light(t, .4)) + ln('M100 160L84 150M100 160L116 150', dark(t, .25), 2) }),
  t => ({ sleeve: 2, on: base(t) + vee(W, 182) + p('M97 154H103L105 176L100 182L95 176Z', dark(t, .3)) + lapels(dark(t, .22)) + ln('M100 182V214', dark(t, .35), 2.2) + c(104, 192, 2.2, dark(t, .5)) + ln('M112 172H122', W, 3) }),
  t => ({ on: base(t) + [32, 24, 16, 8].map((q, i) => c(100, 180, q, i % 2 ? light(t, .25) : light(t, .7))).join('') + neck(dark(t)) }),
  t => ({ on: base(t) + p('M105 160L86 186H98L94 205L115 177H103Z', pop(t)) + neck(dark(t)) }),
  t => ({ on: base(t) + `<rect x="80" y="164" width="40" height="32" rx="4" fill="${light(t, .75)}"/>` + p('M82 196L94 176L101 186L108 172L118 196Z', dark(t, .45)) + c(90, 172, 3.6, pop(t)) + neck(dark(t)) }),
  t => ({ on: base(t) + ln('M100 162V204', other(t), 4) + both([166, 177, 188].map((y, i) => ln(`M100 ${y}C${89 - i} ${y - 4} ${80 + i * 3} ${y} ${79 + i * 3} ${y + 8}`, other(t), 4)).join('')) + neck(dark(t)) }),
  t => ({ on: base(t) + ln('M66 184H86L91 174L98 197L105 166L110 184H134', other(t), 3.6) + neck(dark(t)) }),
  t => ({ sleeve: 0, on: s => r(40, 120, 120, 60, s) + p('M40 210C60 216 140 216 160 210V184C140 180 126 168 122 130H114C112 158 88 158 86 130H78C74 168 60 180 40 184Z', t) + ln('M86 132C88 160 112 160 114 132', other(t), 3.5) + both(ln('M78 132C74 168 64 180 50 185', other(t), 3.5)) + text(23, other(t), 25) }),
  t => ({ on: base(t) + [76, 100, 124].map(x => ln(`M${x} 120V207`, dark(t, .16), 11)).join('') + text(10, other(t), 25) + collar(other(t)) }),
  t => ({ sleeve: 2, arm: WHITE, on: base(t) + both(p('M40 120H80C88 150 91 200 89 240H40Z', WHITE) + p('M80 134L97 164L87 176L72 148Z', '#dde1ea') + r(66, 198, 16, 14, '#dde1ea', 2)) + ln('M116 172H127', t, 3) + neck(dark(t)) }),
  t => ({ legs: t, on: base(t) + vee(dark(t, .3), 166) + ln('M82 134L100 166L118 134', light(t, .3), 3.5) + r(108, 176, 16, 15, dark(t, .16), 2) + ln('M40 210C70 216 130 216 160 210', dark(t, .2), 2.5) }),
  t => ({ sleeve: 2, arm: W, legs: t, on: base(W) + neck('#dcd8ce') + r(80, 172, 40, 80, t, 5) + r(40, 204, 120, 50, t) + both(ln('M80 138L84 178', t, 7) + c(84, 178, 3.2, '#d8b25a')) + r(89, 182, 22, 14, dark(t, .18), 3) }),
  t => ({ on: all(t) + neck(dark(t)) + ln('M40 188C70 194 130 194 160 188', dark(t, .3), 5), skirt: t }),
  t => ({ sleeve: 2, arm: WHITE, band: t, fat: 1, legs: WHITE, on: all(WHITE) + r(79, 174, 42, 28, '#d5dae5', 5) + c(89, 183, 3.4, '#c4524d') + c(100, 183, 3.4, '#e3b34f') + c(111, 183, 3.4, '#3e7d62') + r(85, 192, 30, 4, '#7b859c', 2) + ln('M40 214C70 220 130 220 160 214', '#c3c9d6', 4), over: r(74, 138, 52, 15, t, 7) }),
];
const leg = (f, w = 21, y = 260) => both(ln(`M86 224V${y}`, f, w)), stripe = (f, x) => both(ln(`M${x} 226V262`, f, 3));
const LEGS = [
  b => ({ on: all(b) + mid(dark(b, .25)) + both(ln('M62 218C70 226 78 224 80 214', light(b, .35), 2)), leg: leg(b) + both(ln('M76 263H96', light(b, .4), 4)) }),
  b => ({ on: all(b) + mid(dark(b, .25)), leg: leg(b), knees: 1 }),
  b => ({ on: all(b), leg: leg(b, 23, 252) + both(ln('M80 262H92', dark(b, .25), 10)) }),
  b => ({ on: all(b) + mid(dark(b, .25)), leg: leg(b, 24) + both(r(72, 234, 13, 17, dark(b, .2), 2) + ln('M72 238H85', dark(b, .4), 2)) }),
  b => ({ on: all(b) + mid(dark(b, .25)), leg: both(p('M73 218H100L99 270H67Z', b)) }),
  b => ({ on: all(b) + both(r(56, 200, 13, 40, other(b))), leg: leg(b) + stripe(other(b), 78) }),
  b => ({ on: all(b), leg: leg(b, 16) }),
  b => ({ on: all(b) + mid(dark(b, .25)), leg: both(p('M70 214H100L98 246H70Z', b) + ln('M71 244H97', dark(b, .2), 2.5)) }),
  b => ({ on: all(b) + both(r(56, 200, 13, 40, other(b))), leg: both(p('M68 214H100L99 243H67Z', b) + p('M68 220H74L73 243H67Z', other(b))) }),
  b => ({ on: all(b), over: p('M63 200H137C141 214 145 232 147 243C122 250 78 250 53 243C55 232 59 214 63 200Z', b) }),
  b => ({ on: all(b), over: p('M63 200H137C141 214 145 232 147 243C122 250 78 250 53 243C55 232 59 214 63 200Z', b) + [74, 91, 109, 126].map(x => ln(`M${x} 214L${100 + (x - 100) * 1.35} 246`, dark(b, .3), 4)).join('') + ln('M58 230C80 236 120 236 142 230', dark(b, .3), 4) + ln('M60 221C80 227 120 227 140 221', light(b, .45), 1.6) }),
  b => ({ on: all(b), over: p('M63 200H137C142 220 147 246 149 260C122 267 78 267 51 260C53 246 58 220 63 200Z', b) + both(ln('M84 222L80 262', dark(b, .16), 2.5)) }),
];
const shoe = (f, sole = W) => p('M70 272C68 262 74 256 84 256C93 256 97 261 97 272Z', f) + r(68, 269, 30, 6, sole, 3), laces = f => ln('M80 261H89M79 265H89', f, 1.8);
const SHOES = [
  () => both(shoe('#f4efe4', '#c9c4b8') + ln('M75 268C80 262 86 262 92 267', '#4d6c9e', 2.5)),
  () => both(r(77, 246, 20, 20, '#c4524d', 4) + shoe('#c4524d') + laces(W) + c(87, 252, 3, W)),
  () => both(shoe('#3a9a9c') + ln('M74 268L82 259M80 269L88 259', '#e3b34f', 2.5)),
  () => both(r(76, 243, 21, 24, '#6b4a36', 4) + shoe('#6b4a36', '#3a2a22') + ln('M80 249H92M80 255H92M79 261H91', '#d8b25a', 1.8)),
  s => both(shoe(s, '#34363f') + p('M72 268C73 261 80 258 95 261V268Z', '#34363f')),
  () => both(shoe('#5a3528', '#2c1c17') + ln('M78 263H90', '#d8b25a', 2.5)),
  () => both(shoe('#34363f') + ln('M73 268C82 268 86 262 95 262', W, 2.5)),
  () => both(r(77, 246, 20, 20, W, 4) + shoe(W, '#c4524d') + laces('#7b859c') + c(75, 277, 4, '#e3b34f') + c(91, 277, 4, '#e3b34f')),
];

// ---------- hats: [behind the head, on top] ----------
const DOME = 'M43 68C43 32 70 19 100 19C130 19 157 32 157 68C130 59 70 59 43 68Z';
const HAT = [
  () => ['', ''],
  h => ['', p(DOME, h) + p('M88 59C128 52 176 58 184 71C162 75 118 75 88 68Z', dark(h, .25)) + ln('M100 20C94 34 92 46 92 60', dark(h, .16), 2.5) + c(100, 19, 4, dark(h, .25))],
  h => [p('M22 74C24 62 40 56 60 58L62 74Z', dark(h, .25)), p(DOME, h) + p('M78 63C82 44 118 44 122 63C108 60 92 60 78 63Z', dark(h, .45)) + ln('M78 63C92 60 108 60 122 63', dark(h, .16), 5)],
  h => ['', p('M44 66C42 28 70 10 100 10C130 10 158 28 156 66Z', h) + r(39, 54, 122, 20, dark(h, .18), 7) + [60, 80, 100, 120, 140].map(x => ln(`M${x} 58V70`, dark(h, .32), 2)).join('')],
  h => ['', p('M56 58C56 28 70 18 100 18C130 18 144 28 144 58Z', h) + p('M56 48H144C156 58 166 66 170 76C130 64 70 64 30 76C34 66 44 58 56 48Z', dark(h, .18))],
  h => [ln('M42 88C36 10 164 10 158 88', '#34363f', 9), both(r(31, 74, 20, 38, h, 9) + r(31, 80, 7, 26, dark(h, .25), 3))],
  h => ['', p('M44 66C70 54 130 54 156 66V79C130 67 70 67 44 79Z', h) + ln('M45 72.5C70 60.5 130 60.5 155 72.5', other(h), 2.5)],
  h => [p('M150 62L178 58L172 72L180 84L152 74Z', dark(h, .18)), p(DOME, h) + [[64, 50], [84, 38], [104, 50], [124, 38], [140, 54], [104, 28]].map(a => c(...a, 3, other(h))).join('')],
  h => ['', e(100, 54, 84, 14, '#dcc08a') + p('M58 52C58 22 74 13 100 13C126 13 142 22 142 52C120 59 80 59 58 52Z', '#ead3a3') + p('M58 41C80 49 120 49 142 41V52C120 60 80 60 58 52Z', h)],
  h => ['', e(100, 56, 72, 11, dark(h, .15)) + p('M58 54C60 26 68 10 84 12C92 13 96 17 100 17C104 17 108 13 116 12C132 10 140 26 142 54C120 61 80 61 58 54Z', h) + p('M58 43C80 50 120 50 142 43V54C120 61 80 61 58 54Z', dark(h, .45))],
  h => ['', p('M14 44C36 62 60 50 100 50C140 50 164 62 186 44C182 72 140 74 100 74C60 74 18 72 14 44Z', dark(h, .12)) + p('M60 58C62 24 72 6 86 10C94 12 96 16 100 16C104 16 106 12 114 10C128 6 138 24 140 58C120 64 80 64 60 58Z', h) + p('M60 48C80 54 120 54 140 48V58C120 64 80 64 60 58Z', dark(h, .4))],
  h => ['', p('M44 60C70 50 130 50 156 60V74C130 64 70 64 44 74Z', h) + p('M56 66C80 56 120 56 144 66C156 72 160 78 158 82C130 72 70 72 42 82C40 78 44 72 56 66Z', dark(h, .25))],
  h => [p('M38 92C34 40 62 24 100 24C138 24 166 40 162 92C162 126 156 146 148 160H52C44 146 38 126 38 92Z', h), `<path d="M38 92C34 40 62 24 100 24C138 24 166 40 162 92C162 124 152 146 140 158C116 168 84 168 60 158C48 146 38 124 38 92ZM52 92C52 122 74 139 100 139C126 139 148 122 148 92C148 66 126 52 100 52C74 52 52 66 52 92Z" fill="${h}" fill-rule="evenodd"/>` + ln('M66 150C86 160 112 158 136 144M60 58C74 44 88 40 104 40', dark(h, .22), 3)],
  h => ['', p('M42 72C34 30 66 6 100 6C134 6 166 30 158 72C146 66 124 58 100 44C76 58 54 66 42 72Z', h) + ln('M44 60C70 54 104 36 124 12M47 46C70 42 90 28 104 8M156 60C136 56 118 48 104 38M154 44C142 42 130 36 120 26', dark(h, .22), 3)],
  h => ['', p('M42 70C40 30 68 14 100 14C132 14 160 30 158 70C130 60 70 60 42 70Z', h) + both(ln('M78 26C70 34 66 44 65 54', dark(h, .4), 7)) + ln('M100 22V52', dark(h, .4), 7)],
  h => ['', p('M62 34H138V54C114 62 86 62 62 54Z', dark(h, .3)) + p('M100 6L172 30L100 54L28 30Z', h) + ln('M100 30L152 38V60', '#e3b34f', 3) + c(152, 63, 5, '#e3b34f')],
  h => ['', [[52, 62], [66, 50], [82, 43], [100, 40], [118, 43], [134, 50], [148, 62]].map(([x, y], i) => (i % 2 ? e(x, y, 8, 4.5, '#6f8f6a', i * 30) : flower(x, y, 6, h, other(h)))).join('')],
  h => ['', p('M62 50L58 20L78 34L100 14L122 34L142 20L138 50C114 43 86 43 62 50Z', '#e3b34f') + ln('M64 47C88 40 112 40 136 47', '#b98a35', 3) + c(100, 33, 4, h)],
];

// ---------- extras: { back: behind the body, face, body: over the clothes } ----------
const GLASS = q => both(q) + ln('M95 92C98 89.5 102 89.5 105 92', INK, 3), SEE = 'rgba(255,255,255,.28)';
const EXTRA = [
  () => ({}),
  () => ({ face: GLASS(`<circle cx="81" cy="93" r="13.5" fill="${SEE}" stroke="${INK}" stroke-width="3"/>`) }),
  () => ({ face: GLASS(`<rect x="66" y="82" width="28" height="22" rx="4" fill="${SEE}" stroke="${INK}" stroke-width="3.2"/>`) }),
  () => ({ face: GLASS(p('M65 84H95C96 98 91 105 80 105C69 105 64 98 65 84Z', INK) + ln('M71 90H77', '#8d93a3', 2.4)) }),
  () => ({ face: GLASS(`<path d="M66 83H95C96 98 90 106 80 106C70 106 65 98 66 83Z" fill="#d9804a" fill-opacity=".72" stroke="#b98a35" stroke-width="2.6"/>`) }),
  s => ({ face: both([[69, 103], [75, 106], [71, 110], [80, 104]].map(a => c(...a, 1.5, dark(s, .4))).join('')) }),
  () => ({ body: r(112, 150, 16, 46, '#8c3b40', 3) + r(68, 138, 64, 19, '#a5474c', 9) + ln('M113 188H127M113 182H127', '#e3b34f', 2.5) }),
  () => ({ body: ln('M78 146C82 178 118 178 122 146', '#e3b34f', 3) + r(96, 167, 8, 11, '#e3b34f', 2) }),
  () => ({ body: ln('M78 146C78 176 100 172 100 186M122 146C122 176 100 172 100 186', '#34363f', 4) + c(100, 192, 7, '#c3c9d6') + c(100, 192, 3.5, '#7b859c') }),
  () => ({ face: both(ln('M49 82C41 82 40 94 44 102', '#4d6c9e', 5)) }),
  () => ({ back: r(50, 146, 100, 74, '#3e5a4c', 20), body: both(ln('M76 146C70 162 69 182 71 200', '#2f463b', 7)) }),
  () => ({ body: ln('M74 148L128 206', '#2c2d35', 5) + r(108, 196, 32, 23, '#34363f', 5) + ln('M112 203H136', '#e3b34f', 2.2) }),
];

const COVERS = [1, 2, 3, 4, 7, 8, 9, 10, 13, 14, 15]; // hats that press down hair standing on top of the head
let n = 0; // every picture on a page needs its own names for the shapes things are cut to
function svg(code, crop) {
  const o = read(code), at = k => COLORS[k][o[k]][1], s = at('skin'), t = at('topColor'), id = 'bk' + ++n, cut = (k, x) => (x ? `<g clip-path="url(#${id}${k})">${x}</g>` : '');
  const T = { sleeve: 1, ...TOP[o.top](t) }, B = T.legs ? { on: all(T.legs), leg: leg(T.legs) } : o.top >= FULL ? { on: '' } : LEGS[o.legs](at('legColor')), X = EXTRA[o.extra](s);
  const [hb, hf, hx = ''] = o.hat === 12 ? ['', ''] : [9, 10, 13, 18, 19, 20, 21, 22, 23, 24, 25, 27].includes(o.hair) && COVERS.includes(o.hat) ? ['', HAIR[o.hair](at('hairColor'))[1]] : HAIR[o.hair](at('hairColor')), [ab, af] = HAT[o.hat](at('hatColor'));
  const sleeve = dark(T.arm || t, .08), w = T.fat ? 22 : 17;
  const arms = both(ln('M72 164L55 198', s, 11) + c(53, 202, 9.5, s) + (T.sleeve ? ln(T.sleeve === 2 ? 'M74 163L58 192' : 'M74 163L65 180', sleeve, w) : '') + (T.band ? ln('M62 168L50 190', T.band, 2.5) : ''));
  const hem = T.skirt ? p('M62 198C58 214 52 232 49 244C76 253 124 253 151 244C148 232 142 214 138 198Z', T.skirt) : '';
  // the head is drawn on a bigger ball and then made smaller
  const head = x => `<g transform="translate(17 23.5) scale(.83)">${x}</g>`, tail = head(ab + hb);
  const person = `${tail}${X.back || ''}${leg(s, 14)}${SHOES[o.shoes](s)}${B.leg || ''}${B.knees ? both(ln('M81 240H92M82 245H91', s, 2.6)) : ''}${arms}
   ${cut('b', B.on + (typeof T.on === 'function' ? T.on(s) : T.on))}${T.legs || o.top >= FULL ? '' : B.over || ''}${hem}${cut('b', e(100, 142, 38, 11, 'rgba(20,16,40,.16)'))}${T.over || ''}${X.body || ''}
   ${head(c(100, 88, 56, s) + FACE[o.face]() + cut('h', hf) + (X.face || '') + af + hx)}`;
  const bg = at('back'), [vb, scene] = crop === 'face' ? ['24 6 152 152', r(24, 6, 152, 152, bg)] : crop === 'body' ? ['24 130 152 152', r(24, 130, 152, 152, bg)]
    : ['0 -2 200 294', r(0, -2, 200, 294, bg) + c(100, 142, 92, 'rgba(255,255,255,.16)') + e(100, 275, 50, 6, 'rgba(20,16,40,.2)')];
  return `<svg viewBox="${vb}" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><clipPath id="${id}b"><path d="${EGG}"/></clipPath><clipPath id="${id}h"><circle cx="100" cy="87" r="59"/></clipPath>${scene}${person}</svg>`;
}
return { KEYS, COLORS, NAMES, FULL, SETS, name, read, write, random, svg };
})();

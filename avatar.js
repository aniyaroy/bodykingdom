// The cartoon profile pictures. A picture is a short code, one letter or digit for each choice, in the order of
// BKRULES.LOOK (game-rules.js). Everything is drawn here from the code, so a player can never upload a photo.
//   BKAVATAR.svg(code)          the whole little person
//   BKAVATAR.svg(code, 'face')  just the head, for small round pictures
// To add a choice: add it to the end of its list here and raise its number in game-rules.js.
'use strict';
globalThis.BKAVATAR = (() => {
const L = BKRULES.LOOK, KEYS = Object.keys(L);
const COLORS = {
  skin: [['Skin tone 1', '#ffe3d1'], ['Skin tone 2', '#fbcfae'], ['Skin tone 3', '#efb787'], ['Skin tone 4', '#d99a66'], ['Skin tone 5', '#bd8052'], ['Skin tone 6', '#9c6240'], ['Skin tone 7', '#7d4b31'], ['Skin tone 8', '#623a28']],
  hairColor: [['Black', '#2b2530'], ['Dark brown', '#4a2f24'], ['Brown', '#7b4b2d'], ['Auburn', '#a3492a'], ['Ginger', '#e07b32'], ['Blond', '#f0c766'], ['Silver', '#c9d0dc'], ['Pink', '#ff86b8'], ['Purple', '#9a6bf0'], ['Blue', '#3f8ff0'], ['Teal', '#22b8a6'], ['Green', '#66b84a']],
  topColor: [['Red', '#ef5b5b'], ['Orange', '#ff9a3d'], ['Yellow', '#ffd04a'], ['Green', '#58bf6b'], ['Teal', '#2bb9b3'], ['Blue', '#4a90f0'], ['Purple', '#9670ec'], ['Pink', '#ff8dbb'], ['White', '#f6f7fb'], ['Charcoal', '#444c60']],
  legColor: [['Denim', '#4a6fa8'], ['Navy', '#2f3b63'], ['Black', '#33343f'], ['Khaki', '#c9ab78'], ['Red', '#d9534f'], ['Green', '#4c9a62'], ['Purple', '#7d5bc4'], ['Pink', '#f08bb4']],
  back: [['Sky', '#8fd3ff'], ['Mint', '#9ff0cb'], ['Sunshine', '#ffe08a'], ['Peach', '#ffc3a0'], ['Rose', '#ffb3cf'], ['Lavender', '#cdbbff'], ['Ocean', '#3d7edb'], ['Forest', '#3f9a73'], ['Berry', '#a24a8f'], ['Night', '#2d3566']],
};
const NAMES = {
  hair: ['Swoop', 'Spiky', 'Curly', 'Afro', 'Bob', 'Long', 'Ponytail', 'Puffs', 'Braids', 'Bun', 'Locs', 'Headscarf', 'Buzz cut', 'No hair'],
  eyes: ['Round', 'Sparkly', 'Happy', 'Wink', 'Sleepy', 'Starry', 'Lashes'],
  mouth: ['Smile', 'Big smile', 'Grin', 'Surprised', 'Smirk', 'Tongue out'],
  extra: ['Nothing', 'Round glasses', 'Square glasses', 'Sunglasses', 'Freckles', 'Headphones', 'Bow', 'Crown', 'Stethoscope', 'Hearing aid', 'Bandage', 'Flower'],
  top: ['T-shirt', 'Stripes', 'Hoodie', 'Overalls', 'Lab coat', 'Dress', 'Heart sweater', 'Star jersey'],
  legs: ['Trousers', 'Shorts', 'Skirt'],
};
const name = (k, i) => (COLORS[k] ? COLORS[k][i][0] : NAMES[k][i]);

const read = code => Object.fromEntries(KEYS.map((k, i) => { const n = parseInt(String(code)[i], 36); return [k, n < L[k] ? n : 0]; }));
const write = o => KEYS.map(k => o[k].toString(36)).join('');
const random = (rnd = Math.random) => { const o = Object.fromEntries(KEYS.map(k => [k, Math.floor(rnd() * L[k])])); if (rnd() < .4) o.extra = 0; return write(o); };

// ---------- drawing ----------
const dark = (hex, f = .72) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
const p = (d, fill, line = dark(fill), w = 2.5) => `<path d="${d}" fill="${fill}" stroke="${line}" stroke-width="${w}"/>`;
const c = (x, y, r, fill, line) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${line ? ` stroke="${line}" stroke-width="2.5"` : ''}/>`;
const el = (x, y, rx, ry, fill, line, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${line ? ` stroke="${line}" stroke-width="2.5"` : ''}${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`;
const ln = (d, col, w) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
const tube = (d, col, w) => ln(d, dark(col), w + 5) + ln(d, col, w); // a rounded limb or strand with an outline
const flip = s => `<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`, both = s => s + flip(s); // the same thing on both sides
const blob = (list, col) => list.map(a => c(...a, dark(col), dark(col))).join('') + list.map(a => c(a[0], a[1], a[2] - .5, col)).join('');
const star = (x, y, r, col, line) => `<path d="M${Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (i / 5 - .5), q = i % 2 ? r * .48 : r; return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join('L')}Z" fill="${col}"${line ? ` stroke="${line}" stroke-width="2"` : ''}/>`;
const heart = (x, y, s, col, line) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 10C-14 0-11-10-5.5-10-2-10 0-7 0-5 0-7 2-10 5.5-10 11-10 14 0 0 10Z" fill="${col}" stroke="${line}" stroke-width="${2 / s}"/>`;

const SWEEP = 'M47 92C38 44 68 26 101 26C136 26 162 46 153 92C151 80 147 71 139 64C118 76 84 77 64 66C55 73 50 81 47 92Z';
const PARTED = 'M47 96C38 46 68 27 100 27C132 27 162 46 153 96C151 78 134 58 104 45C76 56 51 74 47 96Z';
const TIGHT = 'M48 84C44 46 72 32 100 32C128 32 156 46 152 84C147 66 130 56 100 56C70 56 53 66 48 84Z';
// each hair style is [behind the head, in front of the face]
const HAIR = [
  h => ['', p('M47 92C36 50 60 25 96 26C112 18 140 27 148 47C157 57 157 76 153 92C150 80 146 73 140 68C120 72 101 66 90 55C84 66 68 72 58 71C52 77 49 84 47 92Z', h)],
  h => ['', p('M47 90L37 72L46 64L38 46L56 45L56 26L75 33L86 13L101 28L119 13L127 32L146 26L145 45L162 46L154 64L163 73L153 90C151 80 147 72 141 67L128 73L117 63L104 74L91 63L78 73L66 65C56 71 50 80 47 90Z', h)],
  h => ['', blob([[50, 78, 13], [54, 58, 15], [70, 42, 16], [90, 34, 16], [111, 34, 16], [131, 42, 16], [146, 58, 15], [150, 78, 13], [76, 58, 13], [100, 54, 14], [124, 58, 13]], h)],
  h => [c(100, 72, 66, h, dark(h)), p('M46 90C40 44 68 30 100 30C132 30 160 44 154 90C150 74 138 65 125 64C112 57 88 57 75 64C62 65 50 74 46 90Z', h, h) + ln('M46 90C50 74 62 65 75 64C88 57 112 57 125 64C138 65 150 74 154 90', dark(h), 2.5)],
  h => [p('M42 80C34 36 66 22 100 22C134 22 166 36 158 80L161 128C150 138 134 137 126 130H74C66 137 50 138 39 128Z', h), p('M48 86C42 48 70 30 100 30C130 30 158 48 152 86L142 72C116 78 84 78 58 72Z', h, h) + ln('M58 72C84 78 116 78 142 72', dark(h), 2.5)],
  h => [p('M44 80C34 36 66 22 100 22C134 22 166 36 156 80C158 120 168 150 164 184C150 194 134 192 126 184H74C66 192 50 194 36 184C32 150 42 120 44 80Z', h), p(PARTED, h, h) + ln('M49 92C53 74 76 56 104 45C134 58 149 76 151 92', dark(h), 2.5)],
  h => [p('M132 36C164 22 186 44 180 78C176 104 182 116 190 124C170 132 152 118 152 94C152 72 148 58 132 50Z', h) + c(139, 42, 8, '#ff6f91', '#b94e66'), p(SWEEP, h)],
  h => [both(blob([[50, 36, 23]], h)), p(TIGHT, h) + both(el(62, 47, 5, 8, '#ffd04a', '#b39234', 45))],
  h => [p('M46 84C36 40 66 24 100 24C134 24 164 40 154 84Z', h), p(PARTED, h) + both([0, 1, 2, 3, 4].map(i => el(47 - i * .8, 112 + i * 14, 9.5 - i * .4, 9, h, dark(h))).join('') + c(43.5, 178, 6, '#ff6f91', '#b94e66'))],
  h => [c(100, 20, 20, h, dark(h)) + ln('M90 14C96 8 106 8 111 15', dark(h), 2), p(SWEEP, h) + el(100, 33, 17, 4.5, '#4fc6ff', '#388bb3')],
  h => [both(['M56 62C42 84 44 110 38 140', 'M64 50C46 74 56 120 52 152', 'M74 44C62 70 72 120 68 150'].map(d => tube(d, h, 9)).join('')), p(TIGHT, h) + both(['M58 58C46 70 47 88 42 104', 'M70 48C60 54 56 62 53 72'].map(d => tube(d, h, 8)).join('')) + ['M84 40C80 48 78 54 74 62', 'M100 38V60', 'M116 40C120 48 122 54 126 62'].map(d => tube(d, h, 8)).join('')],
  h => [p('M40 92C36 40 66 20 100 20C134 20 164 40 160 92C160 122 158 142 142 158H58C42 142 40 122 40 92Z', h), `<path d="M40 92C36 40 66 20 100 20C134 20 164 40 160 92C160 128 158 146 142 162C116 172 84 172 58 162C42 146 40 128 40 92ZM55 92C55 120 76 135 100 135C124 135 145 120 145 92C145 64 126 50 100 50C74 50 55 64 55 92Z" fill="${h}" fill-rule="evenodd" stroke="${dark(h)}" stroke-width="2.5"/>` + ln('M62 146C84 158 112 158 134 143M74 157C92 163 108 163 122 158', dark(h), 2)],
  h => ['', `<g opacity=".8">${p('M50 80C47 50 74 38 100 38C126 38 153 50 150 80C144 64 128 58 100 58C72 58 56 64 50 80Z', h, h)}</g>`],
  () => ['', ''],
];
const INK = '#1a1420';
const EYES = [
  () => both(el(80, 95, 5.5, 7, INK) + c(82, 92, 2, '#fff')),
  () => both(el(80, 95, 9, 10.5, '#fff', INK) + c(81, 96, 6.5, '#3f8ff0') + c(81, 96, 3.5, INK) + c(83.5, 92.5, 2.3, '#fff')),
  () => both(ln('M72 97C75 88 85 88 88 97', INK, 4)),
  () => el(80, 95, 5.5, 7, INK) + c(82, 92, 2, '#fff') + ln('M112 96C116 91 124 91 128 96', INK, 4),
  () => both(ln('M72 94C76 99 84 99 88 94', INK, 4)),
  () => both(star(80, 95, 10.5, '#ffd04a', '#b3862a')),
  () => both(el(80, 95, 5.5, 7, INK) + c(82, 92, 2, '#fff') + ln('M75 90L69 86M74 94L67 93', INK, 2.5)),
];
const MOUTH = [
  () => ln('M88 112C93 120 107 120 112 112', INK, 3.5),
  () => `<path d="M85 110H115C115 124 107 128 100 128C93 128 85 124 85 110Z" fill="#8a2f3f" stroke="${INK}" stroke-width="2.5"/><path d="M91 123C95 118 105 118 109 123C104 128 96 128 91 123Z" fill="#ff8d9b"/>`,
  () => `<path d="M86 111H114C114 121 108 124 100 124C92 124 86 121 86 111Z" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M95 111V123M105 111V123" stroke="#c9ccd6" stroke-width="1.5"/>`,
  () => el(100, 117, 5.5, 7, '#8a2f3f', INK),
  () => ln('M90 116C98 119 108 117 112 110', INK, 3.5),
  () => `<path d="M95 115H109V121A7 7 0 0 1 95 121Z" fill="#ff8d9b" stroke="${INK}" stroke-width="2.2"/>` + ln('M86 112C92 118 108 118 114 112', INK, 3.5),
];
const GLASS = (shape, fill) => both(shape(fill)) + ln('M94 93C97 90 103 90 106 93', INK, 3) + both(ln('M65 91L52 88', INK, 3));
// [behind the head, on the face, on top of the hair]
const EXTRA = [
  () => [],
  () => ['', GLASS(f => c(79, 95, 14.5, f, INK), 'rgba(255,255,255,.28)')],
  () => ['', GLASS(f => `<rect x="65" y="83" width="29" height="24" rx="5" fill="${f}" stroke="${INK}" stroke-width="3"/>`, 'rgba(255,255,255,.28)')],
  () => ['', GLASS(f => `<path d="M64 85H95V95C95 105 87 109 79 109C71 109 64 104 64 95Z" fill="${f}" stroke="${INK}" stroke-width="3"/><path d="M70 90L76 90" stroke="#fff" stroke-width="3" opacity=".7"/>`, '#2f3346')],
  s => ['', both([[70, 107], [76, 110], [65, 111]].map(([x, y]) => c(x, y, 1.9, dark(s, .62))).join(''))],
  () => [ln('M44 92C36 2 164 2 156 92', '#444c60', 9), '', both(`<rect x="33" y="78" width="18" height="34" rx="8" fill="#ff6f91" stroke="#b94e66" stroke-width="2.5"/>`)],
  () => ['', '', p('M130 38L108 26V52Z', '#ff6f91') + p('M130 38L152 26V52Z', '#ff6f91') + c(130, 38, 6.5, '#ff9bb3', '#b94e66')],
  () => ['', '', p('M68 38L63 6L83 20L100 0L117 20L137 6L132 38C112 44 88 44 68 38Z', '#ffd04a', '#b3862a') + c(100, 28, 4, '#ef5b5b') + c(80, 30, 3, '#4a90f0') + c(120, 30, 3, '#4a90f0')],
  () => [],
  () => ['', '', ln('M47 84C38 84 36 98 42 106', '#4a90f0', 6) + ln('M44 104C48 108 51 105 51 101', '#4a90f0', 3)],
  () => ['', `<g transform="rotate(-24 126 109)"><rect x="113" y="104" width="26" height="10" rx="5" fill="#f2c79b" stroke="#b08a60" stroke-width="2"/><rect x="121" y="104.5" width="10" height="9" fill="#fbe3c6"/></g>`],
  () => ['', '', [0, 72, 144, 216, 288].map(a => `<g transform="rotate(${a} 64 44)">${el(64, 35, 6.5, 8, '#fff', '#c5b3d8')}</g>`).join('') + c(64, 44, 5.5, '#ffd04a', '#b3862a')],
];
const TORSO = 'M78 142C92 138 108 138 122 142C130 145 131 152 131 160L133 204H67L69 160C69 152 70 145 78 142Z';
const NECK = s => p('M91 126V141C94 148 106 148 109 141V126Z', s);
const TOPS = [
  t => p(TORSO, t),
  t => { const w = t === '#f6f7fb' ? '#4a90f0' : '#ffffff'; return p(TORSO, t) + [160, 175, 190].map(y => `<path d="M69 ${y}H131" stroke="${w}" stroke-width="6" stroke-linecap="butt"/>`).join('') + ln(TORSO, dark(t), 2.5); },
  t => p(TORSO, t) + p('M80 141C84 156 116 156 120 141C126 146 122 162 100 162C78 162 74 146 80 141Z', dark(t, .87), dark(t)) + ln('M92 160V174M108 160V174', '#fff', 2.5) + p('M80 182H120L125 200H75Z', dark(t, .93), dark(t)),
  t => { const w = t === '#f6f7fb' ? '#ffd04a' : '#f6f7fb'; return p(TORSO, w) + p('M80 166H120V180L133 184V206H67V184L80 180Z', t) + both(ln('M83 168L79 143', dark(t), 9) + ln('M83 168L79 143', t, 5) + c(84, 169, 3, '#ffd04a', '#b3862a')) + p('M89 182H111V194H89Z', dark(t, .9), dark(t)); },
  t => p(TORSO, t) + both(p('M78 142C70 145 69 152 69 160L64 216H92L95 142C88 140 82 141 78 142Z', '#f6f7fb', '#aab2c5')) + `<rect x="72" y="184" width="14" height="13" rx="2" fill="none" stroke="#aab2c5" stroke-width="2"/>` + ln('M114 172H126', '#ef5b5b', 3),
  t => p('M78 142C92 138 108 138 122 142C130 145 131 152 130 160L127 178L145 220C120 230 80 230 55 220L73 178L70 160C69 152 70 145 78 142Z', t) + `<path d="M73 179H127" stroke="${dark(t)}" stroke-width="5"/>` + c(100, 179, 4, '#ffd04a', '#b3862a'),
  t => p(TORSO, t) + p('M68 196H132L133 205H67Z', dark(t, .87), dark(t)) + heart(100, 172, 1.3, t === '#ef5b5b' ? '#ffffff' : '#ef5b5b', dark(t)),
  t => p(TORSO, t) + star(100, 174, 15, t === '#ffd04a' || t === '#f6f7fb' ? '#4a90f0' : '#ffd04a', dark(t)),
];
const LONG = [0, 1, 1, 1, 1, 0, 1, 0]; // which tops have long sleeves
const LEGS = [
  b => both(p('M69 200H100V212L97 244H74Z', b)),
  b => both(p('M69 200H100V212L98 224H70Z', b)),
  b => p('M69 200H131L142 226C116 233 84 233 58 226Z', b),
];
function svg(code, crop) {
  const o = read(code), at = k => COLORS[k][o[k]][1], s = at('skin'), h = at('hairColor'), t = at('topColor'), b = at('legColor'), g = at('back');
  const [hb, hf] = HAIR[o.hair](h), [xb = '', xf = '', xt = ''] = EXTRA[o.extra](s), dress = o.top === 5, scarf = o.hair === 11;
  const sleeve = o.top === 4 ? '#f6f7fb' : o.top === 3 ? (t === '#f6f7fb' ? '#ffd04a' : '#f6f7fb') : t;
  const arm = both(tube('M76 153C66 164 61 178 60 191', s, 12) + c(59, 194, 7.5, s, dark(s)) + ln('M62 184L60 190', s, 11) + tube(LONG[o.top] ? 'M76 153C66 163 62 174 61 183' : 'M76 153C72 157 69 161 67 166', sleeve, 14));
  const steth = o.extra === 8 ? ln('M82 142C82 168 100 168 100 176M118 142C118 168 100 168 100 176V182', '#39405a', 4) + c(100, 187, 6.5, '#d5dbe8', '#7c8499') : '';
  const cheek = both(el(68, 108, 7, 4.5, '#ff6f7f')).replace(/<ellipse/g, '<ellipse opacity=".32"');
  const brow = both(ln('M72 80C76 76 84 76 88 79', o.hair === 11 || o.hair === 13 ? '#4a342c' : dark(h, .8), 3));
  const person = `${xb}${hb}${both(p('M80 214H97V246H80Z', s))}${both(p('M75 252C75 243 82 240 98 241V254H77C75 254 75 253 75 252Z', '#ffffff', '#8a93a8') + ln('M77 252H97', '#ef5b5b', 3))}${dress ? '' : LEGS[o.legs](b)}${arm}${TOPS[o.top](t)}${NECK(s)}${steth}
   ${both(c(51, 95, 9.5, s, dark(s)))}<path d="M100 40C134 40 151 62 151 90C151 120 128 136 100 136C72 136 49 120 49 90C49 62 66 40 100 40Z" fill="${s}" stroke="${dark(s)}" stroke-width="2.5"/>${cheek}${brow}${EYES[o.eyes]()}${ln('M98 104C99 106 102 106 103 104', dark(s, .65), 2.5)}${MOUTH[o.mouth]()}${scarf ? xf + hf : hf + xf}${xt}`;
  const [vb, scene] = crop === 'face' ? ['22 -4 156 156', `<rect x="22" y="-4" width="156" height="156" fill="${g}"/>`]
    : ['0 -12 200 280', `<rect y="-12" width="200" height="280" fill="${g}"/><circle cx="100" cy="110" r="92" fill="#fff" opacity=".2"/><ellipse cx="100" cy="256" rx="62" ry="8" opacity=".18"/>`];
  return `<svg viewBox="${vb}" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${scene}${person}</svg>`;
}
return { KEYS, COLORS, name, read, write, random, svg };
})();

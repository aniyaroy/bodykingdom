// The drawings on story.html. Everybody is seen from behind, so nobody is a portrait of a real person.
{
const $ = s => document.querySelector(s);
let seed = 7; const rnd = (a = 1, b = 0) => { seed = seed * 16807 % 2147483647; return b + (a - b) * seed / 2147483647; };
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const hex = (x, y, r) => `M${[0, 60, 120, 180, 240, 300].map(a => `${(x + r * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(y + r * Math.sin(a * Math.PI / 180)).toFixed(1)}`).join('L')}Z`;
const stars = (n, w, h, c = '#cfe6ff') => many(n, i => `<circle class="${i % 4 ? '' : 'tw'}" style="animation-delay:-${rnd(4).toFixed(1)}s" cx="${rnd(w).toFixed(0)}" cy="${(h * rnd() ** 1.4).toFixed(0)}" r="${rnd(1.8, .5).toFixed(1)}" fill="${c}" opacity="${rnd(.9, .25).toFixed(2)}"/>`);

// ================= PEOPLE =================
// x, y is the base of the neck. rim is the light that falls on the edges.
const HAIR = {
  short: 'M-33-26C-38-80 38-80 33-26C31-10 20-4 0-5C-20-4-31-10-33-26Z',
  tuft: 'M-33-24C-41-60-30-78-14-74C-8-84 4-83 8-76C24-82 40-60 33-24C30-9 18-6 0-7C-18-6-30-9-33-24Z',
  long: 'M-34-32C-38-83 38-83 34-32C35-4 45 24 37 58C18 70-18 70-37 58C-45 24-35-4-34-32Z',
  bun: 'M-33-26C-38-80 38-80 33-26C31-10 20-4 0-5C-20-4-31-10-33-26ZM-15-76A15 14 0 1 1 15-76A15 14 0 1 1-15-76Z',
};
HAIR.pony = HAIR.short;
function person(x, y, s, { hair = 'short', top = '#1c3a66', hc = '#17111d', skin = '#8a5a44', rim = '#7fe3ff', pack, tall = 190 } = {}) {
  const body = `M-84 ${tall}C-88 88-74 36-26 24L-15 8H15L26 24C74 36 88 88 84 ${tall}Z`, edge = `fill="none" stroke="${rim}" stroke-width="3" stroke-linejoin="round" opacity=".75" mask="url(#fade)"`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-13-14H13V22H-13Z" fill="${skin}"/><ellipse cx="-33" cy="-32" rx="6" ry="10" fill="${skin}"/><ellipse cx="33" cy="-32" rx="6" ry="10" fill="${skin}"/>
   <path d="${body}" fill="${top}"/><path d="${body}" fill="url(#shade)"/><path d="${body}" ${edge}/>
   ${pack ? `<path d="M-46 62Q-46 38-22 38H22Q46 38 46 62V${tall}H-46Z" fill="${pack}"/><path d="M-46 62Q-46 38-22 38H22Q46 38 46 62V${tall}H-46Z" fill="url(#shade)"/><path d="M-30 104H30V142H-30ZM-11 38Q-11 25 0 25T11 38" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="3"/>` : ''}
   <path d="${HAIR[hair]}" fill="${hc}"/>
   ${hair === 'pony' ? `<path d="M-11-60C-27-38-23 14 1 44C22 14 26-38 11-60Z" fill="${hc}"/><path d="M-5-50C-15-24-12 8 0 30M5-50C14-24 12 6 4 24" fill="none" stroke="${rim}" stroke-opacity=".28" stroke-width="2"/><rect x="-12" y="-66" width="24" height="9" rx="4" fill="#ff7ac8"/>` : ''}
   ${hair === 'long' ? `<path d="M-20-50C-26-10-26 30-20 58M0-60V62M20-50C26-10 26 30 20 58" fill="none" stroke="${rim}" stroke-opacity=".16" stroke-width="2"/>` : ''}
   <path d="${HAIR[hair]}" ${edge}/></g>`;
}
const girl = { hair: 'pony', top: '#5b3fa8' }, mom = { hair: 'long', top: '#a83f6a' }, dad = { hair: 'short', top: '#1f5c74' }, boy = { hair: 'tuft', top: '#b86a1e' };
const DEFS = `<defs><linearGradient id="fg" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="fade" maskContentUnits="userSpaceOnUse" x="-130" y="-120" width="260" height="360"><rect x="-130" y="-120" width="260" height="300" fill="url(#fg)"/></mask>
 <linearGradient id="shade" x2="0" y2="1"><stop stop-color="#04060c" stop-opacity=".12"/><stop offset="1" stop-color="#04060c" stop-opacity=".82"/></linearGradient>
 <radialGradient id="cyan"><stop stop-color="#7fe3ff" stop-opacity=".55"/><stop offset="1" stop-color="#7fe3ff" stop-opacity="0"/></radialGradient><radialGradient id="gold"><stop stop-color="#ffcf7a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb14a" stop-opacity="0"/></radialGradient><radialGradient id="rose"><stop stop-color="#ff7ac8" stop-opacity=".45"/><stop offset="1" stop-color="#ff7ac8" stop-opacity="0"/></radialGradient>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0a1536"/><stop offset=".6" stop-color="#27306e"/><stop offset="1" stop-color="#7a4a92"/></linearGradient><linearGradient id="beam" x2="0" y1="1" y2="0"><stop stop-color="#7fe3ff" stop-opacity=".6"/><stop offset="1" stop-color="#7fe3ff" stop-opacity="0"/></linearGradient><linearGradient id="sun" x2="0" y2="1"><stop stop-color="#1c2352"/><stop offset=".45" stop-color="#7b4386"/><stop offset=".75" stop-color="#f0796a"/><stop offset="1" stop-color="#ffd48a"/></linearGradient></defs>`;
const art = (w, h, s, fit = 'meet') => `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax ${fit}">${DEFS}${s}</svg>`;
const heart = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 9S-9 3.5-9-3A4.8 4.8 0 0 1 0-5.6 4.8 4.8 0 0 1 9-3C9 3.5 0 9 0 9Z" fill="${c}"/>`;
const star = (x, y, r, c) => `<path d="M${many(10, i => { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; return `${i ? 'L' : ''}${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; })}Z" fill="${c}"/>`;

// ================= SCENES =================
const SCENES = {
  window() {
    const H = [[400, 262], [352, 216], [322, 166], [336, 120], [372, 108], [400, 138], [428, 108], [464, 120], [478, 166], [448, 216]];
    return `<rect width="800" height="560" fill="#0b1022"/><path d="M190 440V170Q190 40 400 40T610 170V440Z" fill="url(#sky)"/><svg x="190" y="50" width="420" height="380">${stars(80, 420, 330)}</svg>
     <circle cx="400" cy="180" r="170" fill="url(#rose)"/><path class="glow" d="M${H.map(p => p.join(' ')).join('L')}Z" fill="none" stroke="#ffc2e4" stroke-width="1.8"/>${H.map(([x, y]) => `<circle class="tw" cx="${x}" cy="${y}" r="4.5" fill="#fff"/>`).join('')}
     <path d="M190 440V170Q190 40 400 40T610 170V440ZM400 40V440M190 270H610" fill="none" stroke="#232c52" stroke-width="13"/>
     <circle cx="652" cy="372" r="190" fill="url(#gold)"/><path d="M618 372H698L678 326H638Z" fill="#ffd89a"/><path d="M658 372V452M632 452H684" stroke="#3a3350" stroke-width="7"/>
     <path d="M0 452H800V560H0Z" fill="#2a1f3c"/><path d="M0 452H800" stroke="#ffcf7a" stroke-opacity=".5" stroke-width="2"/>
     ${[['#4fc6ff', 430, 128], ['#ff9d3c', 410, 112], ['#58e39b', 390, 120], ['#ff4d61', 370, 100]].map(([c, y, w]) => `<rect x="${160 - w / 2}" y="${y}" width="${w}" height="20" rx="3" fill="${c}" opacity=".72"/><path d="M${170 - w / 2} ${y + 10}h${w - 34}" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>`).join('')}
     ${person(400, 368, 1.25, { ...girl, rim: '#ffc2e4' })}`;
  },
  spark() {
    const it = [[285, 150, '#ff4d61', '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'], [515, 140, '#b48cff', '<path d="M12 4c-2-2-5-1-5 2-3 0-4 4-2 6-1 3 1 6 4 5 1 2 3 2 3 1V4c2-2 5-1 5 2 3 0 4 4 2 6 1 3-1 6-4 5-1 2-3 2-3 1"/>'], [400, 84, '#7fe3ff', '<circle cx="12" cy="12" r="9"/><circle cx="10" cy="11" r="3.2"/><path d="M16 14.5h.01M14 17.5h.01M16.5 9h.01"/>'], [205, 262, '#4fc6ff', '<path d="M12 4v8M12 12c-1 0-2 1-3 1M12 12c1 0 2 1 3 1M9 8c-3 0-5 4-5 8 0 2 1 3 2.5 3S9 17 9 15V8zM15 8c3 0 5 4 5 8 0 2-1 3-2.5 3S15 17 15 15V8z"/>'], [598, 256, '#e8e2d4', '<path d="M7 4a2 2 0 0 0-1 3.7L16.3 18a2 2 0 1 0 3 .7 2 2 0 1 0-.7-3L8.3 5.4A2 2 0 1 0 7 4z"/>']];
    return `<rect width="800" height="560" fill="#060a18"/>${stars(120, 800, 480)}<path d="M282 420L80 0H720L518 420Z" fill="url(#beam)" class="glow"/><circle cx="400" cy="380" r="250" fill="url(#cyan)"/>
     ${many(26, () => `<path class="up" style="animation-delay:-${rnd(9).toFixed(1)}s" d="${hex(rnd(560, 240), rnd(400, 40), rnd(11, 3))}" fill="none" stroke="#bff1ff" stroke-width="1.5"/>`)}
     ${it.map(([x, y, c, p], i) => `<g class="float" style="animation-delay:-${i * 1.3}s"><path d="${hex(x, y, 50)}" fill="#0b1324" stroke="${c}" stroke-width="2.5"/><g transform="translate(${x - 29} ${y - 29}) scale(2.4)" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${p}</g></g>`).join('')}
     <g class="tw">${many(12, i => `<path d="M400 296L${400 + 60 * Math.cos(i * Math.PI / 6)} ${296 + 60 * Math.sin(i * Math.PI / 6)}" stroke="#ffd166" stroke-width="7" stroke-linecap="round"/>`)}</g>
     <path d="M276 408H524L540 500H260Z" fill="#101c38" stroke="#7fe3ff" stroke-width="2.5"/><path d="M290 418H510L522 488H278Z" fill="#d9f7ff"/><path d="M200 500H600L640 536H160Z" fill="#26355e"/><path d="M160 536H640V545H160Z" fill="#101a36"/>${many(4, r => many(13, k => `<rect x="${230 + k * 26.5 - r * 3}" y="${505 + r * 6}" width="20" height="3.5" fill="#7fe3ff" opacity=".45"/>`))}`;
  },
  dad() {
    return `<rect width="800" height="560" fill="#070b19"/>${stars(60, 800, 200)}<ellipse cx="400" cy="230" rx="400" ry="270" fill="url(#cyan)" opacity=".8"/>
     <rect x="180" y="34" width="440" height="330" fill="#060b18" stroke="#7fe3ff" stroke-width="3"/><path d="M400 364V420M320 420H480" stroke="#22345c" stroke-width="12"/>
     <svg x="183" y="37" width="434" height="324" viewBox="0 0 434 324">${many(70, i => `<path d="${hex((i % 10) * 48 + 4, Math.floor(i / 10) * 55 + (i % 2 ? 27 : 0), 31)}" fill="none" stroke="#7fe3ff" stroke-opacity=".1"/>`)}<image class="bodypic" x="124" y="6" width="186" height="456"/>${['#ff4d61', '#4fc6ff', '#ff9d3c', '#b48cff', '#58e39b', '#ffd166'].map((c, i) => `<path d="${hex(32, 34 + i * 42, 13)}" fill="${c}" fill-opacity=".22" stroke="${c}"/><path d="M54 ${34 + i * 42}h38" stroke="${c}" stroke-width="4" opacity=".6"/>`).join('')}<path d="M340 40h70M340 58h50M340 76h62" stroke="#7fe3ff" stroke-width="5" opacity=".4"/></svg>
     <path d="M0 470H800V560H0Z" fill="#18203f"/>${person(300, 372, 1.45, dad)}${person(510, 408, 1.15, girl)}
     <g class="float"><path d="${hex(406, 446, 38)}" fill="#1b1605" stroke="#ffd166" stroke-width="3"/><path d="M388 447l12 12 24-26" fill="none" stroke="#ffd166" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  },
  sofa() {
    const say = (x, y, w, c, inner, d) => `<g class="float" style="animation-delay:-${d}s"><path d="M${x - w} ${y - 32}H${x + w}V${y + 32}H${x + 8}L${x} ${y + 48}L${x - 10} ${y + 32}H${x - w}Z" fill="#0d1730" stroke="${c}" stroke-width="2.5"/>${inner}</g>`;
    return `<rect width="800" height="560" fill="#150f25"/><rect y="0" width="800" height="400" fill="#1d1533"/><circle cx="110" cy="190" r="230" fill="url(#gold)" opacity=".85"/><path d="M72 170H148L130 112H90Z" fill="#ffe0a8"/><path d="M110 170V440" stroke="#4a3a5e" stroke-width="6"/>
     <circle cx="430" cy="300" r="300" fill="url(#cyan)" opacity=".5"/><rect x="560" y="60" width="170" height="120" fill="#0b1536" stroke="#4a3a5e" stroke-width="9"/><svg x="565" y="65" width="160" height="110">${stars(24, 160, 110)}<circle cx="118" cy="32" r="14" fill="#ffe9bd"/></svg>
     ${person(262, 330, 1.25, { ...mom, rim: '#ffcf9a' })}${person(422, 376, .92, { ...boy, rim: '#ffe0a8' })}${person(566, 340, 1.1, girl)}
     <path d="M90 424Q90 396 118 396H690Q718 396 718 424V560H90Z" fill="#3c2f6e"/><path d="M90 424Q90 396 118 396H690Q718 396 718 424" fill="none" stroke="#ffcf9a" stroke-opacity=".55" stroke-width="2.5"/><path d="M300 400V560M508 400V560" stroke="#2a2052" stroke-width="5"/><path d="M52 452Q52 424 80 424T108 452V560H52ZM700 452Q700 424 728 424T756 452V560H700Z" fill="#4a3b85"/>
     ${say(250, 150, 58, '#ff7ac8', heart(230, 150, 1.7, '#ff4d61') + heart(270, 150, 1.7, '#ff7ac8'), 0)}${say(414, 220, 62, '#ffd166', star(380, 220, 15, '#ffd166') + star(414, 220, 15, '#ffd166') + star(448, 220, 15, '#ffd166'), 1.6)}
     ${say(524, 118, 38, '#58e39b', `<g transform="translate(503 96) scale(1.8)" fill="none" stroke="#58e39b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6.5 6.5 0 0 0-3.5 12v2.5h7V15A6.5 6.5 0 0 0 12 3zM9.5 21h5"/></g>`, 3)}`;
  },
  days: () => `<rect width="800" height="560" fill="#070c1c"/><path d="M50 130Q400-50 750 130" fill="none" stroke="#7fe3ff" stroke-opacity=".3" stroke-width="2" stroke-dasharray="3 9"/>${many(5, i => { const x = 90 + i * 155, y = 110 - 66 * (1 - ((x - 400) / 350) ** 2); return i % 2 ? `<circle cx="${x}" cy="${y}" r="15" fill="#dfe9ff"/><circle cx="${x + 7}" cy="${y - 4}" r="13" fill="#070c1c"/>` : `<circle cx="${x}" cy="${y}" r="40" fill="url(#gold)"/><circle cx="${x}" cy="${y}" r="14" fill="#ffd166"/>`; })}
     ${many(5, i => `<ellipse cx="${90 + i * 155}" cy="535" rx="74" ry="13" fill="#7fe3ff" opacity="${.07 + i * .06}"/>`)}${many(5, i => `<image class="day" data-day="${i}" x="${8 + i * 155}" y="130" width="164" height="402"/>`)}`,
  ryan() { // day and soccer on the left, night and Las Vegas on the right, space above both
    const pent = (x, y, r, t = 0) => `M${[0, 1, 2, 3, 4].map(i => { const a = (i * 72 - 90 + t) * Math.PI / 180; return `${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}`; }).join('L')}Z`;
    const ring = half => `<path d="M-205 0A205 46 0 0 ${half} 205 0" fill="none" stroke="#ffe2a6" stroke-width="15" opacity=".85"/><path d="M-172 0A172 36 0 0 ${half} 172 0" fill="none" stroke="#c99a5e" stroke-width="9" opacity=".8"/>`;
    const tower = (x, w, h, c) => `<path d="M${x} 440V${440 - h}H${x + w}V440Z" fill="#0d1230" stroke="${c}" stroke-width="2"/>${many(Math.floor((h - 14) / 17), r => many(Math.floor((w - 8) / 13), k => rnd() > .35 ? `<rect x="${x + 7 + k * 13}" y="${452 - h + r * 17}" width="6" height="8" fill="${c}" opacity="${rnd(.95, .35).toFixed(2)}"/>` : ''))}`;
    return `<defs><linearGradient id="dayN" x2="1" y2="0"><stop stop-color="#3f9fd8"/><stop offset=".34" stop-color="#2b4f9a"/><stop offset=".62" stop-color="#111a48"/><stop offset="1" stop-color="#0a0b26"/></linearGradient><linearGradient id="deep" x2="0" y2="1"><stop stop-color="#050815" stop-opacity=".92"/><stop offset=".75" stop-color="#050815" stop-opacity="0"/></linearGradient><linearGradient id="globe" x2="0" y2="1"><stop stop-color="#ffe7b8"/><stop offset=".5" stop-color="#e2ae68"/><stop offset="1" stop-color="#8a5a3c"/></linearGradient><clipPath id="disc"><circle r="92"/></clipPath></defs>
     <rect width="800" height="560" fill="url(#dayN)"/><rect width="800" height="560" fill="url(#deep)"/>${stars(120, 800, 330)}<circle cx="70" cy="330" r="190" fill="url(#gold)"/><circle cx="70" cy="330" r="34" fill="#fff1cc"/>
     <circle cx="400" cy="165" r="250" fill="url(#gold)" opacity=".45"/><g class="float"><g transform="translate(400 160) rotate(-16)">${ring(1)}<circle r="92" fill="url(#globe)"/><g clip-path="url(#disc)"><path d="M-95-52H95M-95 34H95" stroke="#b9814a" stroke-opacity=".5" stroke-width="11"/><path d="M-95-22H95M-95 60H95" stroke="#fff0cf" stroke-opacity=".3" stroke-width="8"/></g>${ring(0)}</g></g>
     ${tower(520, 48, 92, '#7fe3ff')}${tower(748, 60, 122, '#ff7ac8')}${tower(690, 50, 78, '#58e39b')}<path d="M572 440L626 340L680 440Z" fill="#0d1230" stroke="#ffd166" stroke-width="2.5"/><path d="M590 407H662M606 377H646M626 340V440" stroke="#ffd166" stroke-opacity=".5" stroke-width="1.5"/><path class="glow" d="M626 340L604 120H648Z" fill="url(#beam)" opacity=".7"/>
     <path d="M0 440H800V560H0Z" fill="#11142f"/><path d="M0 440H440L330 560H0Z" fill="#1f7a4a"/><path d="M0 440H110L30 560H0ZM210 440H320L230 560H130Z" fill="#2a9259"/><path d="M0 440H800" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>
     <path d="M98 440V366H242V440" fill="none" stroke="#fff" stroke-width="5"/><path d="${many(8, i => `M${114 + i * 16} 368V440`)}${many(4, i => `M100 ${382 + i * 15}H240`)}" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>
     ${person(400, 396, 1.15, { ...boy, rim: '#ffe0a8' })}
     <ellipse cx="205" cy="537" rx="42" ry="7" fill="#04060c" opacity=".45"/><circle cx="205" cy="500" r="36" fill="#f4f7ff"/><path d="${pent(205, 500, 13)}" fill="#1a2140"/><path d="${[0, 1, 2, 3, 4].map(i => { const a = (i * 72 - 90) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return `M${205 + 13 * c} ${500 + 13 * s}L${205 + 26 * c} ${500 + 26 * s}`; }).join('')}" stroke="#1a2140" stroke-width="2.5"/>${[0, 1, 2, 3, 4].map(i => { const a = (i * 72 - 90) * Math.PI / 180, b = .32; return `<path d="M${205 + 26 * Math.cos(a)} ${500 + 26 * Math.sin(a)}L${205 + 35.5 * Math.cos(a - b)} ${500 + 35.5 * Math.sin(a - b)}A36 36 0 0 1 ${205 + 35.5 * Math.cos(a + b)} ${500 + 35.5 * Math.sin(a + b)}Z" fill="#1a2140"/>`; }).join('')}
     <circle cx="610" cy="470" r="95" fill="url(#gold)" opacity=".8"/><g class="glow"><path d="M566 506C548 474 578 462 574 428C600 444 598 462 608 468C612 448 624 440 622 414C654 440 640 466 650 474C656 468 658 460 656 452C676 476 664 496 654 506Z" fill="#ff8a3c"/><path d="M584 506C576 486 594 478 594 462C608 472 610 482 616 484C620 474 626 468 626 456C644 476 640 494 634 506Z" fill="#ffd166"/></g>
     <path d="M548 504H672Q668 536 640 536H580Q552 536 548 504Z" fill="#2b3558" stroke="#9db0ca" stroke-width="2.5"/><path d="M670 512L764 494" stroke="#9db0ca" stroke-width="10" stroke-linecap="round"/>`;
  },
  texas() {
    const T = [[-103.04, 36.5], [-100, 36.5], [-100, 34.56], [-99.2, 34.3], [-98.1, 34.1], [-97.2, 33.85], [-96.6, 33.85], [-95.5, 33.9], [-94.48, 33.6], [-94.04, 33.5], [-94.04, 32], [-93.55, 31.2], [-93.7, 30.3], [-93.85, 29.7], [-94.7, 29.4], [-95.2, 29], [-96.4, 28.4], [-97.2, 27.7], [-97.4, 26.9], [-97.15, 25.95], [-97.7, 25.9], [-99.1, 26.4], [-99.5, 27.5], [-100.3, 28.3], [-100.7, 29.1], [-101.4, 29.77], [-102.3, 29.88], [-102.7, 29.7], [-103.1, 28.98], [-104, 29.3], [-104.5, 29.65], [-104.9, 30.6], [-106, 31.4], [-106.53, 31.78], [-106.62, 32], [-103.06, 32]].map(([a, b]) => [400 + (a + 99.8) * 35, 300 - (b - 31.2) * 41]);
    const inside = (x, y) => T.reduce((c, [a, b], i) => { const [d, e] = T[(i + T.length - 1) % T.length]; return (b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a ? !c : c; }, false);
    const dots = []; for (let i = 0; i < 46; i++) for (let y = 70; y < 540; y += 19) { const x = 150 + i * 11 + (y / 19 % 2 | 0) * 5.5; if (i % 2 === (y / 19 | 0) % 2 && inside(x, y)) dots.push([x, y]); }
    const out = [[40, 60], [120, 250], [60, 420], [690, 60], [770, 200], [745, 360], [300, 30], [560, 36], [700, 480]];
    return `<rect width="800" height="560" fill="#060a18"/>${stars(110, 800, 560)}<circle cx="410" cy="300" r="300" fill="url(#cyan)" opacity=".7"/>
     ${out.map(([x, y], i) => { const p = `M430 290Q${(430 + x) / 2 + (y - 290) * .18} ${(290 + y) / 2 - 70} ${x} ${y}`; return `<path d="${p}" fill="none" stroke="#ffd166" stroke-opacity=".5" stroke-width="2"/><circle cx="${x}" cy="${y}" r="28" fill="url(#gold)"/><circle cx="${x}" cy="${y}" r="5" fill="#fff"/><circle r="4.5" fill="#fff2cf"><animateMotion dur="${3.2 + i * .35}s" repeatCount="indefinite" path="${p}"/></circle>`; }).join('')}
     <path d="M${T.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}Z" fill="#0e2348" stroke="#7fe3ff" stroke-width="4" stroke-linejoin="round"/>${dots.map(([x, y], i) => `<circle class="${i % 3 ? '' : 'tw'}" style="animation-delay:-${(i * .7 % 4).toFixed(1)}s" cx="${x.toFixed(1)}" cy="${y}" r="${i % 5 ? 3.2 : 5}" fill="${i % 5 ? '#7fe3ff' : '#ffd166'}" opacity="${i % 5 ? .55 : 1}"/>`).join('')}${heart(430, 290, 3.2, '#ff4d61')}`;
  },
};
for (const a of document.querySelectorAll('[data-art]')) a.innerHTML = art(800, 560, SCENES[a.dataset.art]());

// One girl under the stars at the start, a whole crowd at sunrise at the end.
const hill = (y, c) => `<path d="M0 ${y + 40}Q400 ${y - 30} 900 ${y + 10}T1600 ${y + 30}V900H0Z" fill="${c}"/>`;
const small = matchMedia('(max-width:860px)').matches; // on phones the body stands below the words
$('#night').innerHTML = art(1600, 900, `<rect width="1600" height="900" fill="#050815"/><ellipse cx="1130" cy="420" rx="620" ry="560" fill="url(#cyan)" opacity=".6"/><ellipse cx="1500" cy="150" rx="500" ry="350" fill="url(#rose)" opacity=".5"/>${stars(330, 1600, 820)}<image class="bodypic glow" ${small ? 'x="1035" y="345" width="190" height="466"' : 'x="1045" y="104" width="286" height="700"'}/>${hill(790, '#0b1530')}${person(small ? 1010 : 960, small ? 762 : 748, small ? .42 : .56, { ...girl, tall: 230 })}${hill(842, '#060b1b')}`, 'slice');
if (small) $('#night svg').setAttribute('viewBox', '880 0 500 900');
const crowd = [[330, 'short', '#1f5c74', '#ffd166'], [470, 'long', '#a83f6a'], [600, 'tuft', '#b86a1e', '#2f6fae'], [735, 'bun', '#2d7a5a', '#a83f6a'], [880, 'pony', '#5b3fa8'], [1020, 'tuft', '#8f3030', '#3f9a78'], [1150, 'short', '#2f4fae'], [1285, 'long', '#7a5a1e', '#5b3fa8'], [190, 'pony', '#2d7a5a', '#b86a1e'], [1420, 'bun', '#1f5c74']];
const SK = ['#8a5a44', '#d9a37e', '#5c3a2c', '#c48a66', '#8a5a44', '#e6b795', '#6e4636'], HC = ['#17111d', '#3a2318', '#17111d', '#6b4226', '#17111d', '#2a1a14'];
$('#morning').innerHTML = art(1600, 900, `<rect width="1600" height="900" fill="url(#sun)"/>${stars(90, 1600, 330)}<circle cx="800" cy="690" r="430" fill="url(#gold)"/><circle cx="800" cy="690" r="120" fill="#fff1cc"/>${hill(740, '#5a2f63')}${hill(800, '#2a1a45')}${crowd.map(([x, h, t, p], i) => person(x, 712 + (i * 37 % 26), h === 'tuft' ? .6 : .72, { hair: h, top: t, pack: p, skin: SK[i % 7], hc: HC[i % 6], rim: '#ffe6b0', tall: 260 })).join('')}`, 'slice');

// ================= THE REAL BODY =================
const ALL = ['integumentary', 'skeletal', 'respiratory', 'digestive', 'urinary', 'circulatory', 'nervous', 'sensory'];
async function pic(ids) { const c = document.createElement('canvas'); c.width = 400; c.height = 980; await BODY.draw(c, ids, true); return c.toDataURL('image/webp', .9); }
pic(ALL).then(u => { for (const i of document.querySelectorAll('.bodypic')) i.setAttribute('href', u); document.querySelector('[data-day="4"]').setAttribute('href', u); }).catch(() => {});
[1, 2, 4, 6].forEach((n, i) => pic(ALL.slice(0, n)).then(u => document.querySelector(`[data-day="${i}"]`).setAttribute('href', u)).catch(() => {}));

// ================= THE PATH OF LIGHT =================
const calm = matchMedia('(prefers-reduced-motion:reduce)'), path = $('#path'), vein = $('#vein'); let line, len = 0, dot;
function route() {
  const b = path.getBoundingClientRect(), P = [[b.width / 2, 0]]; vein.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
  for (const a of path.querySelectorAll('.art')) { const r = a.getBoundingClientRect(); P.push([r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]); }
  P.push([b.width / 2, b.height]);
  const d = 'M' + P[0] + P.slice(1).map((p, i) => { const q = P[i], m = (q[1] + p[1]) / 2; return `C${q[0]} ${m} ${p[0]} ${m} ${p}`; }).join('');
  vein.innerHTML = `<path d="${d}" class="v1"/><path d="${d}" class="v2"/><circle r="9"/>`; line = vein.querySelector('.v2'); dot = vein.querySelector('circle'); len = line.getTotalLength(); line.style.strokeDasharray = len; flow();
}
function flow() { // the light runs ahead as you scroll
  const b = path.getBoundingClientRect(), y = Math.max(0, Math.min(b.height, innerHeight * .62 - b.top)); let a = 0, z = len;
  for (let i = 0; i < 16; i++) { const m = (a + z) / 2; line.getPointAtLength(m).y < y ? a = m : z = m; }
  line.style.strokeDashoffset = len - a; const p = line.getPointAtLength(a); dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
}
const size = new ResizeObserver(route); size.observe(path);
addEventListener('scroll', () => requestAnimationFrame(flow), { passive: true });
if (calm.matches) for (const s of document.querySelectorAll('svg')) s.pauseAnimations?.();
}

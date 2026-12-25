// Simple look for the cell page: a clean, flat diagram of the animal, plant and cancer cell.
// buildSimple() returns the same things as buildCell() in cell-model.js, so clicking, labels,
// missions and the quiz work the same in both looks. A new organelle needs a shape here too.
import { THREE, V } from './cell-model.js';

const TAU = Math.PI * 2, GAP = '#0a1a2b'; // thin dark gap that keeps overlapping parts apart
const P2 = (x, y) => V(x, y, 0);
const polar = (c, r, f) => P2(c.x + Math.cos(f) * r, c.y + Math.sin(f) * r);
const mix = (a, b, t) => new THREE.Color(a).lerpColors(new THREE.Color(a), new THREE.Color(b), t);
const curve = (pts, closed = false, n = pts.length * 10) => { const p = new THREE.CatmullRomCurve3(pts, closed).getPoints(n); if (closed) p.pop(); return p; };
const oval = (c, rx, ry, rot = 0, n = 56) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return P2(c.x + x * Math.cos(rot) - y * Math.sin(rot), c.y + x * Math.sin(rot) + y * Math.cos(rot)); });
const place = (pts, c, rot = 0, s = 1) => pts.map(p => P2(c.x + (p.x * Math.cos(rot) - p.y * Math.sin(rot)) * s, c.y + (p.x * Math.sin(rot) + p.y * Math.cos(rot)) * s));

// flat color, with highlight and dimming like the detailed look
function flat({ opacity = 1 } = {}) {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false, transparent: opacity < 1, opacity });
  const u = m.userData.u = { uHi: { value: 0 }, uDim: { value: 0 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uHi,uDim;')
      .replace('#include <opaque_fragment>', 'outgoingLight*=1.+.6*uHi;outgoingLight=mix(outgoingLight,vec3(.004,.012,.026),.74*uDim);\n#include <opaque_fragment>');
  };
  return m;
}

// Collects shapes for one part. z puts a shape in front of or behind the others.
class Ink {
  pos = []; col = []; idx = [];
  add(pts, z, colors) { const b = this.pos.length / 3; pts.forEach((p, i) => { const c = colors[i] || colors[0]; this.pos.push(p.x, p.y, z); this.col.push(c.r, c.g, c.b); }); return b; }
  // filled shape with a soft top-to-bottom shade
  fill(pts, color, z, shade = 1) {
    const ys = pts.map(p => p.y), lo = Math.min(...ys), hi = Math.max(...ys), a = mix(color, GAP, .16 * shade), b = mix(color, '#ffffff', .14 * shade);
    const base = this.add(pts, z, pts.map(p => new THREE.Color().lerpColors(a, b, (p.y - lo) / (hi - lo || 1))));
    for (const t of THREE.ShapeUtils.triangulateShape(pts.map(p => new THREE.Vector2(p.x, p.y)), [])) this.idx.push(...t.map(i => i + base));
    return this;
  }
  // line of even or changing width: w is a number or a function of 0..1 along the line
  line(pts, w, color, z, { closed = false, caps = true } = {}) {
    const n = pts.length, c = [new THREE.Color(color)], out = [], at = typeof w === 'function' ? w : () => w;
    pts.forEach((p, i) => {
      const a = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, h = at(i / (n - 1)) / 2;
      const nx = -(b.y - a.y) / l * h, ny = (b.x - a.x) / l * h; out.push(P2(p.x + nx, p.y + ny), P2(p.x - nx, p.y - ny));
    });
    const base = this.add(out, z, c);
    for (let i = 0; i < (closed ? n : n - 1); i++) { const a = base + i * 2, b = base + (i + 1) % n * 2; this.idx.push(a, a + 1, b, b, a + 1, b + 1); }
    if (!closed && caps) { this.dot(pts[0], at(0) / 2, color, z); this.dot(pts[n - 1], at(1) / 2, color, z); }
    return this;
  }
  dot(p, r, color, z, n = 20) { const base = this.add([p, ...oval(p, r, r, 0, n)], z, [new THREE.Color(color)]); for (let i = 0; i < n; i++) this.idx.push(base, base + 1 + i, base + 1 + (i + 1) % n); return this; }
  // a shape with its dark gap behind it
  blob(pts, color, z, gap = .16) { return this.line(pts, gap, GAP, z - .004, { closed: true }).fill(pts, color, z); }
  pipe(pts, w, color, z, gap = .14) { const wide = typeof w === 'function' ? k => w(k) + gap : w + gap; return this.line(pts, wide, GAP, z - .004).line(pts, w, color, z); }
  geometry() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3)); g.setIndex(this.idx); g.computeBoundingSphere(); return g;
  }
}

// soft, muted versions of the colors in the list
const C = {
  cyto: '#173a52', skin: '#c9825f', head: '#e3ac8c', nuc: '#8d7cc9', nucIn: '#332c60', dna: ['#7d94d6', '#9a86d4', '#8aa8dc'], nucleolus: '#d58bb2', pore: '#cfc6ee',
  rer: '#5f94cf', ribo: '#ecca88', ser: '#4fa9b0', golgi: ['#d99a4e', '#dda75a', '#e1b468', '#e5c07a', '#e9cc8e'], ves: '#5dbda2', mito: '#c96f4e', mitoIn: '#6f3229', fold: '#e9a884',
  lys: '#86b35d', lysIn: '#33512b', bits: ['#c5dc8c', '#d9b968', '#a9cf78'], per: '#c0709f', core: '#f2cfe2', cen: '#c3d2ea', tube: '#6f8f6d', actin: '#8f6474',
  wall: '#8aa65a', wallLine: '#a9c077', chl: '#62a64c', chlIn: '#2f6230', coin: '#93cf6c', vac: '#4e88b8', plas: '#e2bd6c', er: '#6fb6d6',
  cskin: '#b8627f', chead: '#dc93a9', mut: '#f0525c', rec: '#e2ae52', recTip: '#f6e2a6', arm: '#c9718d', blood: '#8c3944', bloodIn: '#a94a53', rbc: '#e0656a', tc: '#5b9bcd', tcIn: '#3a6796', nei: ['#6b3e5a', '#5f3858', '#74435a'], neiCore: '#4c3d7a',
};

// Where the parts sit. Mitochondria and chloroplasts: [centre, turn, size]. Round sacs: [centre, radius].
const PLAN = {
  animal: {
    R: P2(10.6, 8.7), nuc: P2(-2.7, .9), ns: 1, sheets: 4, half: 1.22, dnaN: 7, cen: P2(2.35, .55),
    golgi: P2(5.4, 1.2), gs: 1, ser: P2(4.3, -4.3), ss: 1,
    mito: [[P2(4.5, 5.2), -.32, 1.1], [P2(-6.0, 5.6), .5, 1.05], [P2(-.4, 6.6), .05, .95], [P2(8.3, -2.2), 1.2, 1], [P2(-.2, -7.0), .06, .95]],
    lyso: [[P2(2.0, 3.6), .75], [P2(-8.9, 1.6), .62], [P2(-4.2, -6.6), .55]], perox: [[P2(3.7, -1.5), .48], [P2(-8.6, -3.9), .46]],
    ves: [P2(8.2, 1.9), P2(8.9, .8), P2(6.5, -1.6), P2(7.5, -.5), P2(3.1, 2.2), P2(-3.7, 6.9), P2(-9.2, -.6), P2(2.2, -6.3)],
  },
  plant: {
    R: P2(11.7, 8.7), wall: P2(13, 10), nuc: P2(-7.2, 1.2), ns: .84, sheets: 3, half: .98, dnaN: 7, cen: P2(-7.2, 1.2),
    golgi: P2(-5.2, 6.3), gs: .74, ser: P2(-7.9, -5.7), ss: .74,
    mito: [[P2(-3.9, -5.7), .5, .95], [P2(-10.4, -2.9), 1.45, .8], [P2(-1.3, 5.3), .35, .85], [P2(10.6, 5.4), 1.4, .75]],
    lyso: [], perox: [[P2(-3.0, 3.6), .46], [P2(6.6, -6.3), .44]],
    vac: P2(3.1, -.2), vacR: P2(6.1, 5.0),
    chloro: [[P2(2.4, 6.8), .04, 1], [P2(7.1, 6.6), -.08, 1], [P2(10.35, 1.9), 1.5, .92], [P2(10.35, -2.4), 1.62, .92], [P2(9.0, -6.6), .1, 1], [P2(4.4, -7.0), -.04, 1], [P2(.1, -7.0), .05, 1], [P2(-9.4, 6.3), .8, .95]],
    ves: [P2(-3.3, 7.6), P2(-7.2, 5.0), P2(-10.4, 3.6), P2(-5.4, -7.4)],
  },
  cancer: {
    R: P2(10.4, 8.6), fit: P2(14.6, 10.6), nuc: P2(-2.6, 1.3), ns: 1.22, sheets: 2, half: .92, dnaN: 9, cen: P2(3.55, .3),
    golgi: P2(6.4, 2.0), gs: .84, ser: P2(5.0, -3.9), ss: .84,
    mito: [[P2(4.9, 5.2), -.35, .95], [P2(-8.0, 3.6), 1.1, .82], [P2(8.5, -1.5), 1.25, .85], [P2(-6.6, -4.7), -.6, .85], [P2(1.4, -6.7), .1, .85]],
    lyso: [[P2(3.4, 3.2), .6], [P2(-8.7, -.6), .5]], perox: [[P2(3.4, -1.6), .44], [P2(-3.9, 6.9), .42]],
    ves: [P2(8.8, 2.5), P2(8.7, 1.2), P2(6.7, -.7), P2(-3.2, -6.9), P2(4.6, -6.3)],
  },
};

export function buildSimple(scene, kind = 'animal') {
  const L = PLAN[kind], plant = kind === 'plant', cancer = kind === 'cancer', ns = L.ns, NUC = L.nuc, gs = L.gs, ss = L.ss, GC = L.golgi, SC = L.ser, CEN = L.cen;
  const parts = {}, group = new THREE.Group(); scene.add(group);
  const reg = (id, mesh, pick = true) => { mesh.userData.id = id; mesh.userData.pick = pick; (parts[id] ||= []).push(mesh); group.add(mesh); return mesh; };
  const draw = (id, paint, o = {}) => { const k = new Ink(); paint(k); return reg(id, new THREE.Mesh(k.geometry(), o.mat || flat(o)), o.pick); };
  const nuc = v => P2(v.x * ns + NUC.x, v.y * ns + NUC.y);

  // edge of the cell at angle f
  const boxy = (R, f) => 1 / ((Math.abs(Math.cos(f)) / R.x) ** 6 + (Math.abs(Math.sin(f)) / R.y) ** 6) ** (1 / 6);
  const edge = f => plant ? boxy(L.R, f) : 1 / Math.hypot(Math.cos(f) / L.R.x, Math.sin(f) / L.R.y) * (cancer ? 1 + .018 * Math.sin(f * 5 + 1) + .014 * Math.sin(f * 8) : 1 + .008 * Math.sin(f * 3 + 1));
  const O = P2(0, 0), onCell = (t, f, off = 0) => polar(O, edge(f) + off, f), onWall = plant && ((f, off = 0) => polar(O, boxy(L.wall, f) + off, f));
  const ring = (at, n = 220) => Array.from({ length: n }, (_, i) => at(i / n * TAU));

  // --- what lies around a cancer cell ---
  const X = cancer ? around() : null;

  // --- inside of the cell ---
  const cytoInk = draw('cytoplasm', k => k.fill(ring(f => onCell(0, f, -.2)), C.cyto, 0, .18));
  cytoInk.renderOrder = 0;
  const TH = plant ? .5 : .62;
  if (plant) {
    draw('wall', k => { k.line(ring(f => onWall(f, -.55)), 1.1, C.wall, .1, { closed: true }); for (const o of [-.02, -.55, -1.08]) k.line(ring(f => onWall(f, o)), .09, o === -.55 ? C.wallLine : '#5f7a40', .11, { closed: true }); });
    draw('plasmodesmata', k => { for (let i = 0; i < 12; i++) { const f = i / 12 * TAU + .12, a = onCell(0, f, -.55), b = onWall(f, .25); k.pipe([a, b], .46, C.plas, .3, .16).line([a, b], .2, C.er, .31); } });
  }
  draw('membrane', k => {
    k.line(ring(f => onCell(0, f, -TH / 2)), TH, plant ? '#8f5f4c' : cancer ? '#7c3f58' : '#865443', .2, { closed: true });
    // two even rows of round heads
    const heads = cancer ? C.chead : C.head, r = plant ? .13 : .16;
    for (const off of [-.02, -TH + .02]) { const p = new THREE.CatmullRomCurve3(ring(f => onCell(0, f, off), 160), true), n = Math.round(p.getLength() / (r * 2.25)); for (const q of p.getSpacedPoints(n).slice(1)) k.dot(q, r, off > -.1 ? heads : cancer ? C.cskin : C.skin, .21, 14); }
    if (kind === 'animal') for (let i = 0; i < 9; i++) { const f = i / 9 * TAU + .3; k.pipe([onCell(0, f, .2), onCell(0, f, -TH - .1)], .42, '#9b8ccb', .22); }
  });
  if (cancer) draw('receptors', k => {
    for (let i = 0; i < 44; i += 2) { const f = (i + .5) / 44 * TAU, a = onCell(0, f, -.1), b = onCell(0, f, .55), s = polar(O, 1, f + Math.PI / 2), c = onCell(0, f, .98); for (const d of [.36, -.36]) { const e = P2(c.x + s.x * d, c.y + s.y * d); k.line([b, e], .15, C.rec, .24).dot(e, .15, C.recTip, .245); } k.line([a, b], .17, C.rec, .24); }
  });

  // --- cytoskeleton: a few long threads behind everything ---
  const tracks = [];
  draw('cytoskeleton', k => {
    const from = plant ? NUC : CEN;
    for (const f of plant ? [1.2, 2.5, 3.5, 4.35] : [.02, .42, 1.12, 1.75, 2.45, 3.3, 4.75, 5.35]) { const b = onCell(0, f, -TH), m = from.clone().lerp(b, .5), bend = .5 * Math.sin(f * 5); tracks.push(curve([from, P2(m.x + Math.sin(f) * bend, m.y - Math.cos(f) * bend), b], false, 30)); }
    if (plant) tracks.push(curve([.16, .1, .02, -.08, -.16].map(f => onCell(0, 4.71 + f * 7, -TH - .28)), false, 60));
    for (const t of tracks) k.line(t, .1, C.tube, .05);
    k.line(ring(f => onCell(0, f, -TH - .28)), .07, C.actin, .045, { closed: true });
  });

  // --- plant only: vacuole and chloroplasts ---
  let vac = null;
  if (plant) {
    const m = draw('vacuole', k => { const at = o => ring(f => polar(O, 1 / ((Math.abs(Math.cos(f)) / (L.vacR.x + o)) ** 2.9 + (Math.abs(Math.sin(f)) / (L.vacR.y + o)) ** 2.9) ** (1 / 2.9), f), 120); k.blob(at(0), C.vac, .3).line(at(-.12), .12, '#86b6da', .305, { closed: true }).line(at(-.65).slice(38, 52), .2, '#a9cfea', .306); });
    m.position.copy(L.vac); vac = { meshes: [m], now: 1, want: 1 };
    draw('chloroplasts', k => {
      for (const [c, rot, s] of L.chloro) {
        k.blob(oval(c, 1.75 * s, 1.0 * s, rot), C.chl, .4).fill(oval(c, 1.5 * s, .76 * s, rot), C.chlIn, .41, .2);
        k.line(place([P2(-1.0, 0), P2(1.0, 0)], c, rot, s), .07, C.chl, .415);
        for (const [x, n] of [[-.96, 3], [-.32, 4], [.32, 4], [.96, 3]]) for (let i = 0; i < n; i++) k.line(place([P2(x - .17, (i - (n - 1) / 2) * .24), P2(x + .17, (i - (n - 1) / 2) * .24)], c, rot, s), .16 * s, C.coin, .42);
      }
    });
  }

  // --- rough ER: one folded sheet wrapped around the nucleus, with rows of ribosomes ---
  const erR = i => 4.3 + i * .82, mid = plant ? -1.5 : -1.52, dots = [];
  draw('rough-er', k => {
    let path = [];
    for (let i = 0; i < L.sheets; i++) {
      const w = L.half - (i >> 1) * .17, n = 40, dir = i % 2 ? -1 : 1, arc = Array.from({ length: n + 1 }, (_, j) => polar(NUC, erR(i) * ns, mid + dir * w * (j / n * 2 - 1)));
      for (let j = 1; j < 26; j++) for (const s of [-1, 1]) dots.push(polar(NUC, (erR(i) + s * .23) * ns, mid + w * ((j + (s > 0 ? .5 : 0)) / 26 * 2 - 1) * .97));
      if (i) { // a round fold joins this sheet to the last one
        const a = path.at(-1), b = arc[0], q = a.clone().lerp(b, .5), h = a.distanceTo(b) / 2, out = arc[0].clone().sub(arc[3]).normalize(), up = a.clone().sub(q).normalize(); for (let j = 1; j < 12; j++) { const t = j / 12 * Math.PI; path.push(P2(q.x + (up.x * Math.cos(t) + out.x * Math.sin(t)) * h, q.y + (up.y * Math.cos(t) + out.y * Math.sin(t)) * h)); }
      }
      path.push(...arc);
    }
    for (const f of [mid - .75, mid, mid + .75]) k.line([polar(NUC, 3.4 * ns, f), polar(NUC, 4.3 * ns, f)], .3 * ns, C.rer, .345);
    k.pipe(path, .46 * ns, C.rer, .35);
  });
  // --- smooth ER: a net of plain tubes ---
  draw('smooth-er', k => {
    const J = [[-1.9, .9], [-.7, 1.25], [.6, .95], [1.8, 1.2], [-1.5, -.2], [-.2, .05], [1.05, -.15], [2.1, .1], [-1.0, -1.25], [.35, -1.1], [1.6, -1.3]].map(([x, y]) => P2(SC.x + x * ss, SC.y + y * ss));
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [2, 5], [2, 6], [3, 7], [4, 5], [5, 6], [6, 7], [4, 8], [5, 9], [6, 10], [8, 9], [9, 10], [7, 10]]) { const m = J[a].clone().lerp(J[b], .5), o = ((a * 7 + b * 3) % 5 - 2) * .11 * ss; k.pipe(curve([J[a], P2(m.x + o, m.y - o), J[b]]), .4 * ss, C.ser, .36); };
    if (!cancer) { const a = polar(NUC, erR(L.sheets - 1) * ns, mid + (plant ? 0 : L.half - .5)); k.pipe(curve([J[plant ? 1 : 0], J[plant ? 1 : 0].clone().lerp(a, .5).add(P2(.1, .15)), a]), .36 * ss, C.ser, .33); }
  });

  // --- nucleus, pores, DNA, nucleolus ---
  const nr = (r, f) => r * ns * (cancer ? 1 + .035 * Math.sin(f * 3 + .6) + .03 * Math.sin(f * 5 + 2) : 1), nring = r => ring(f => polar(NUC, nr(r, f), f), 120);
  draw('nucleus', k => k.blob(nring(3.5), C.nuc, .5).fill(nring(3.08), C.nucIn, .51, .15).line(nring(3.29), .07, '#5b4d97', .512, { closed: true }));
  draw('pores', k => { const n = cancer ? 16 : 14; for (let i = 0; i < n; i++) { const f = (i + .5) / n * TAU, c = polar(NUC, nr(3.29, f), f); k.line([polar(NUC, nr(3.03, f), f), polar(NUC, nr(3.56, f), f)], .42 * ns, C.nucIn, .52, { caps: false }); for (const s of [-1, 1]) { const q = polar(c, .26 * ns, f + s * Math.PI / 2); k.dot(q, .13 * ns, C.pore, .525, 14); } } });
  const nlAt = nuc(P2(.8, -.6));
  draw('dna', k => {
    const S = [[-1.5, 1.5, .5], [.7, 1.75, -.25], [-1.75, -.1, 1.35], [-1.0, -1.75, -.5], [2.15, .7, 1.4], [-.35, .45, .2], [1.2, -2.15, .25], [-.2, 2.45, .1], [2.0, -.9, 1.7]];
    S.slice(0, L.dnaN).forEach(([x, y, r], i) => k.line(place(curve([0, 1, 2, 3, 4, 5, 6].map(j => P2((j - 3) * (i === 6 || i > 6 ? .28 : .36), (j % 2 ? 1 : -1) * .24))), nuc(P2(x, y)), r, ns), (cancer ? .24 : .19) * ns, C.dna[i % 3], .53));
  });
  draw('nucleolus', k => { k.blob(oval(nlAt, 1.0 * ns, .94 * ns), C.nucleolus, .54, .1); if (cancer) for (const [x, y, r] of [[-1.05, .8, .55], [-1.9, -1.2, .48]]) k.blob(oval(nuc(P2(x, y)), r * ns, r * ns), C.nucleolus, .54, .1); });
  const MUT = [P2(-.75, 1.75), P2(1.0, 1.75), P2(-1.9, .2), P2(2.15, .55), P2(.15, .5)].map(nuc);
  if (cancer) draw('mutations', k => MUT.forEach((p, i) => { const f = [.6, -.3, 1.3, 1.4, .2][i]; for (const s of [0, Math.PI]) k.pipe([polar(p, .2, f + s), polar(p, .52, f + s)], .3, C.mut, .55, .1); }));

  // --- Golgi: a stack of curved sacs ---
  draw('golgi', k => {
    [1.35, 1.8, 2.0, 1.75, 1.25].forEach((w, i) => { const x = (i - 2) * .58, pts = Array.from({ length: 17 }, (_, j) => { const y = j / 8 - 1; return P2(x - .55 * y * y + .2, y * w); }); k.pipe(place(pts, GC, .3, gs), q => (.34 + .2 * Math.abs(q * 2 - 1) ** 6) * gs, C.golgi[i], .5 + i * .01); });
  });

  // --- mitochondria: a smooth bean with one folded line inside ---
  draw('mitochondria', k => {
    for (const [c, rot, s] of L.mito) {
      k.blob(oval(c, 1.8 * s, .98 * s, rot), C.mito, .45).fill(oval(c, 1.56 * s, .75 * s, rot), C.mitoIn, .46, .2);
      const z = []; for (let i = 0; i <= 8; i++) { const x = -1.18 + i * .295, h = .5 * Math.sqrt(1 - (x / 1.6) ** 2); z.push(P2(x - .06, i % 2 ? h : -h), P2(x + .06, i % 2 ? h : -h)); }
      k.line(place(curve(z), c, rot, s), .17 * s, C.fold, .47);
    }
  });

  // --- round sacs ---
  if (L.lyso.length) draw('lysosomes', k => { for (const [c, r] of L.lyso) { k.blob(oval(c, r, r), C.lys, .48).fill(oval(c, r * .78, r * .78), C.lysIn, .485, .5); [[-.32, .2, .2], [.25, .32, .16], [.1, -.28, .24], [-.3, -.3, .13], [.42, -.08, .13]].forEach(([x, y, q], i) => k.dot(P2(c.x + x * r, c.y + y * r), q * r, C.bits[i % 3], .49, 14)); } });
  draw('peroxisomes', k => { for (const [c, r] of L.perox) k.blob(oval(c, r, r), C.per, .48).fill(place([P2(-.4, 0), P2(0, .42), P2(.4, 0), P2(0, -.42)], c, .3, r), C.core, .485, .3); });
  const bubble = (k, p, r, z) => k.blob(oval(p, r, r, 0, 24), C.ves, z, .1);
  draw('vesicles', k => L.ves.forEach((p, i) => bubble(k, p, .27 + (i % 3) * .04, .44)));

  // --- centrioles: two short barrels in an L ---
  if (!plant) draw('centrioles', k => {
    for (const [x, y, r] of [[0, .48, 0], [.1, -.5, Math.PI / 2], ...(cancer ? [[1.0, -1.35, .6]] : [])]) {
      const c = P2(CEN.x + x, CEN.y + y); k.blob(place([P2(-.5, -.32), P2(.5, -.32), P2(.5, .32), P2(-.5, .32)], c, r), C.cen, .47); for (const h of [-.16, 0, .16]) k.line(place([P2(-.44, h), P2(.44, h)], c, r), .05, '#7488a8', .475);
    }
  });

  // --- ribosomes: tidy rows on the rough ER and a few loose ones ---
  const inside = (p, m) => Math.hypot(p.x, p.y) < edge(Math.atan2(p.y, p.x)) - m, clear = p => inside(p, 1.3) && p.distanceTo(NUC) > (erR(L.sheets - 1) + .3) * ns && p.distanceTo(GC) > 2.6 * gs && p.distanceTo(SC) > 2.9 * ss && !L.mito.some(([c, , s]) => p.distanceTo(c) < 2.1 * s) && !(L.chloro || []).some(([c]) => p.distanceTo(c) < 2) && !(plant && (Math.abs(p.x - L.vac.x) / (L.vacR.x + .5)) ** 2.9 + (Math.abs(p.y - L.vac.y) / (L.vacR.y + .5)) ** 2.9 < 1) && ![...L.lyso, ...L.perox].some(([c, r]) => p.distanceTo(c) < r + .4) && !L.ves.some(c => p.distanceTo(c) < .7) && p.distanceTo(CEN) > 1.5;
  const loose = []; for (let i = 1; i < 900 && loose.length < 26; i++) { const p = P2(((i * .7549) % 1 * 2 - 1) * L.R.x, ((i * .5698) % 1 * 2 - 1) * L.R.y); if (clear(p) && !loose.some(q => p.distanceTo(q) < 1.1)) loose.push(p); }
  draw('ribosomes', k => { for (const p of [...dots, ...loose]) k.dot(p, .11, C.ribo, .37, 10); });

  // --- movement: a few vesicles on the threads and slow dots in the cytoplasm ---
  const rk = new Ink(); bubble(rk, O, .24, 0); const riders = tracks.slice(0, 5).map((t, i) => { const m = reg('vesicles', new THREE.Mesh(rk.geometry(), parts.vesicles[0].material), false); m.position.z = .3; return { m, c: new THREE.CatmullRomCurve3(t.filter((_, j) => j % 5 === 0)), ph: i * .37 % 1, v: .02 + i * .004 }; });
  const spots = loose.slice(0, 26), mg = new THREE.BufferGeometry().setFromPoints(spots.map(p => V(p.x + .6, p.y + .4, .02)));
  const molMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, px: { value: 600 }, uHi: { value: 0 }, uDim: { value: 0 } },
    vertexShader: 'uniform float t,px,uHi;void main(){vec3 p=position+.3*vec3(sin(t*.4+position.y*3.),cos(t*.35+position.x*3.),0.);vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(px*.12*(1.+uHi)/-m.z,2.,14.);gl_Position=projectionMatrix*m;}',
    fragmentShader: 'uniform float uHi,uDim;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.45,.68,.82,(.45+.4*uHi)*(1.-.8*uDim)*smoothstep(1.,.75,d));}'
  });
  molMat.userData.u = molMat.uniforms; const mol = new THREE.Points(mg, molMat); mol.frustumCulled = false; reg('cytoplasm', mol, false);

  function around() {
    // other tumor cells: quiet shapes behind the cell
    const crowd = { now: 9, want: 9, cells: [] }, NEI = P2(-12.6, -5.2);
    [[-12.6, -5.2, 4.1], [4.2, 11.0, 3.7], [-4.4, -10.9, 4.0], [-13.4, 2.4, 3.6], [-4.6, 11.3, 3.8], [4.6, -11.2, 3.8], [-19.6, -1.4, 4.0], [-11.6, -12.2, 3.9], [11.2, -9.2, 3.2]].forEach(([x, y, r], i) => {
      const at = q => ring(f => polar(O, q * (1 + .05 * Math.sin(f * 3 + i * 2) + .035 * Math.sin(f * 5 + i)), f), 80);
      const m = draw('neighbors', k => k.line(at(r), .2, GAP, -.604 + i * .02, { closed: true }).fill(at(r), C.nei[i % 3], -.6 + i * .02, .2).line(at(r - .12), .16, '#935a78', -.599 + i * .02, { closed: true }).fill(place(at(r * .5), P2(r * .1, -r * .08)), C.neiCore, -.598 + i * .02, .2)); m.position.set(x, y, 0); crowd.cells.push([m]);
    });
    // the vessel and its new branch
    const main = new THREE.CatmullRomCurve3([P2(14.4, -45), P2(13.6, -17), P2(14.7, -8), P2(14.2, 0), P2(14.9, 8), P2(13.8, 17), P2(14.6, 45)]), branch = new THREE.CatmullRomCurve3([P2(14.0, .8), P2(12.9, 2.6), P2(12.7, 4.6), P2(11.6, 5.8)]);
    draw('vessel', k => { const a = main.getPoints(160), b = branch.getPoints(30); k.line(a, 2.75, GAP, -.3).line(b, 1.35, GAP, -.3).line(a, 2.55, C.blood, -.29).line(b, 1.15, C.blood, -.29).line(a, 1.95, C.bloodIn, -.28).line(b, .75, C.bloodIn, -.28); });
    const rk = new Ink(); rk.blob(oval(O, .5, .34, 0, 24), C.rbc, 0, .1).fill(oval(O, .26, .13, 0, 16), '#b9434b', .01, .3); const cells = Array.from({ length: 25 }, (_, i) => { const m = reg('vessel', new THREE.Mesh(rk.geometry(), parts.vessel[0].material), false); m.position.z = -.26; m.rotation.z = i * 2.4; if (i > 20) m.scale.setScalar(.62); return { m, c: i > 20 ? branch : main, ph: i > 20 ? (i - 21) / 4 : i / 21, o: i > 20 ? 0 : Math.sin(i * 2.1) * .5 }; });
    // invading arms, tapered
    const ARMS = [[-.62, 3.0, .5], [-.95, 2.5, -.4], [-.25, 2.0, .4], [-1.45, 2.1, .4], [2.05, 1.9, -.4], [.36, 1.7, -.4]].map(([f, len, bend]) => { const a = onCell(0, f, -.4), d = polar(O, 1, f), s = P2(-d.y, d.x); return [0, .33, .66, 1].map(k => P2(a.x + d.x * (.4 + len) * k + s.x * bend * k * k * 1.6, a.y + d.y * (.4 + len) * k + s.y * bend * k * k * 1.6)); });
    draw('arms', k => { for (const p of ARMS) k.pipe(curve(p, false, 30), q => .5 + 1.9 * (1 - q) ** 1.6, C.arm, -.1, .18); });
    // the killer T cell
    const TC = onCell(0, 2.62, 1.55), tc = draw('tcell', k => { for (let i = 0; i < 18; i++) { const f = i / 18 * TAU; k.line([polar(O, 1.6, f), polar(O, 2.05, f)], .15, '#9cc9ea', .59); } k.blob(ring(f => polar(O, 1.75, f), 48), C.tc, .6).fill(oval(P2(.05, -.05), 1.05, 1.0), C.tcIn, .61, .2); }); tc.position.set(TC.x, TC.y, 0);
    const move = t => {
      crowd.now += Math.max(-.12, Math.min(.12, crowd.want - crowd.now));
      crowd.cells.forEach(([m], i) => { const k = Math.max(0, Math.min(1, crowd.now - i)); m.visible = k > .01; m.scale.setScalar(Math.max(.01, k)); });
      for (const r of cells) { const p = r.c.getPointAt((r.ph + t * (r.c === branch ? .04 : .008)) % 1); r.m.position.x = p.x + r.o; r.m.position.y = p.y; }
      tc.rotation.z = Math.sin(t * .3) * .12;
    };
    return { crowd, move, at: { MUT: [], ARMS, BR: branch.getPoint(1), main, branch, TC, NEI } };
  }
  if (X) X.at.MUT = MUT;

  function animate(t) {
    molMat.uniforms.t.value = t;
    if (vac) { vac.now += (vac.want - vac.now) * .03; vac.meshes[0].scale.setScalar(vac.now); }
    for (const r of riders) { const u = (r.ph + t * r.v) % 1, p = r.c.getPoint(.06 + .88 * u); r.m.position.x = p.x; r.m.position.y = p.y; r.m.scale.setScalar(Math.max(.001, Math.min(1, u / .08, (1 - u) / .08))); }
    X?.move(t);
  }

  // where to look for each part, how wide a view to show, and the spot its label points at
  const s = (p, r, lab = p) => ({ p: p.clone(), r, lab: lab.clone(), az: 0, el: 0 }), PD = 4 / 12 * TAU + .12, vesAt = L.ves[0], er = (i, f) => polar(NUC, erR(i) * ns, mid + f);
  const SPOT = {
    membrane: s(onCell(0, -.12, -.3), 2.6, onCell(0, .72, -.3)), cytoplasm: s(O, 9.6, plant ? P2(-2.6, -3.6) : cancer ? P2(-1.6, -5.4) : P2(-7.2, 3.3)),
    nucleus: s(NUC, 4.6 * ns, polar(NUC, 3.2 * ns, 2.35)), dna: s(nuc(P2(-.6, .8)), 2.6 * ns, nuc(P2(-1.615, 1.71))), nucleolus: s(nlAt, 1.9 * ns), pores: s(polar(NUC, 3.3 * ns, Math.PI), 1.7 * ns, polar(NUC, 3.3 * ns, (Math.floor((cancer ? 16 : 14) / 2) + .5) / (cancer ? 16 : 14) * TAU)),
    'rough-er': s(er(1, 0), 3.4 * ns, er(L.sheets - 1, -.45)), ribosomes: s(er(0, .5), 1.5 * ns, dots[35]), 'smooth-er': s(SC, 2.9 * ss, P2(SC.x + 1.6 * ss, SC.y - 1.3 * ss)), golgi: s(GC, 3.1 * gs, P2(GC.x + .2 * gs, GC.y)),
    vesicles: s(vesAt, 2), mitochondria: s(L.mito[0][0], 2.5), peroxisomes: s(L.perox[0][0], 1.3), cytoskeleton: s(plant ? tracks.at(-1)[30] : tracks[3][15], plant ? 3.4 : 5, plant ? tracks.at(-1)[24] : tracks[3][15]),
    ...(plant ? { wall: s(onWall(.5, -.5), 3.2, onWall(.62, -.5)), chloroplasts: s(L.chloro[0][0], 2.5), vacuole: s(L.vac, 6.4, P2(L.vac.x + 1.6, L.vac.y + .6)), plasmodesmata: s(onWall(PD, -.5), 1.9, onWall(PD, -.1)) }
      : { lysosomes: s(L.lyso[0][0], 1.6), centrioles: s(CEN, 1.7, P2(CEN.x + .1, CEN.y - .5)) }),
    ...(X && { mutations: s(MUT[4], 2.9, polar(MUT[1], .36, -.3)), receptors: s(onCell(0, 1.25, .4), 2.8, onCell(0, 10.5 / 44 * TAU, .4)), arms: s(X.at.ARMS[0][2], 3.6), vessel: s(X.at.branch.getPoint(.3), 5.4, X.at.main.getPoint(.53)), tcell: s(P2(X.at.TC.x + .8, X.at.TC.y - .3), 3.6, X.at.TC), neighbors: s(X.at.NEI, 6.2, P2(X.at.NEI.x - .8, X.at.NEI.y - .5)) }),
  };
  return {
    kind, flat: true, group, parts, animate, molMat, ghost: null, vac, crowd: X?.crowd, SPOT,
    at: { ...X?.at, fit: L.fit, NUC, CEN, GC, SC, nucleolus: nlAt, onCell, OPEN: 0, MITO: L.mito, LYS: L.lyso, PER: L.perox, CHL: L.chloro, VAC: L.vac, onWall, R: L.wall || L.R, nuc, ns, gs, ss },
  };
}

// the small things that travel in the missions, drawn flat
export function flatten(m) {
  const { transparent, opacity } = m.material; m.material.dispose();
  m.material = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent, opacity, depthWrite: !transparent, side: THREE.DoubleSide }); return m;
}

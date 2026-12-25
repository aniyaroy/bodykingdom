// The 3D cells (animal and plant): builds every organelle as real geometry, so it can be turned,
// zoomed into and clicked. No model files are loaded; the shapes are made here.
// Units: the cell is about 23 wide. Parts are NOT to scale (see the note in cell.html).
import * as THREE from './vendor/three/three.module.min.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const rr = (a, b) => a + (b - a) * rnd();
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const wob = (p, f, s = 0) => (Math.sin(p.x * f + s) * Math.cos(p.y * f * 1.13 + s * 2) + Math.sin(p.z * f * .91 + p.x * f * .6 + s * 3) * .6) / 1.6;

// ---------- geometry helpers ----------
function finish(pos, idx, col) {
  const g = new THREE.BufferGeometry();
  // make every closed surface face outwards (signed volume must be positive)
  let vol = 0;
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
    vol += pos[a] * (pos[b + 1] * pos[c + 2] - pos[b + 2] * pos[c + 1]) - pos[a + 1] * (pos[b] * pos[c + 2] - pos[b + 2] * pos[c]) + pos[a + 2] * (pos[b] * pos[c + 1] - pos[b + 1] * pos[c]);
  }
  if (vol < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const turnTo = axis => new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), axis.clone().normalize());

// A thick skin with a round opening: a bowl. rad(dir) gives the outer radius.
// alpha is the half-angle of the opening (about 0 means a closed ball), or a
// function of the angle around the rim, for a straight cut through a box shape.
function shell(rad, alpha, thick, { axis = V(0, 0, 1), nf = 96, nt = 48, cOut = '#fff', cIn = '#fff', cRim = null } = {}) {
  const q = turnTo(axis), co = new THREE.Color(cOut), ci = new THREE.Color(cIn), ck = new THREE.Color(cRim || cOut);
  const meanR = rad(V(1, 0, 0).applyQuaternion(q));
  const profile = alpha => {
    const prof = [];
    for (let j = 0; j <= nt; j++) prof.push([PI + (alpha - PI) * j / nt, 0, co]);
    if (alpha > .05) {
      for (let k = 1; k < 7; k++) { const a = PI * k / 7; prof.push([alpha - thick / 2 * Math.sin(a) / meanR, -thick / 2 * (1 - Math.cos(a)), ck]); }
      for (let j = 0; j <= nt; j++) prof.push([alpha + (PI - alpha) * j / nt, -thick, ci]);
    }
    return prof;
  };
  const varies = typeof alpha === 'function'; let prof = profile(varies ? alpha(0) : alpha);
  const pos = [], idx = [], col = [], d = V(0, 0, 0), n = prof.length;
  for (let i = 0; i < nf; i++) {
    const f = i / nf * 2 * PI; if (varies) prof = profile(alpha(f));
    for (const [t, o, c] of prof) {
      d.set(Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)).applyQuaternion(q);
      const r = rad(d) + o; pos.push(d.x * r, d.y * r, d.z * r); col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < nf; i++) for (let j = 0; j < n - 1; j++) {
    const a = i * n + j, b = ((i + 1) % nf) * n + j; idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  return finish(pos, idx, col);
}

// A closed curved sheet: P(u,v) gives {p, n}; it is thickened and rounded at its edges.
function sheet(P, T, nu, nv) {
  const pos = [], idx = [], w = nu + 1;
  for (const s of [1, -1]) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = Math.sin((i / nu * 2 - 1) * PI / 2), v = Math.sin((j / nv * 2 - 1) * PI / 2);
    const { p, n } = P(u, v), m = Math.max(Math.abs(u), Math.abs(v)), t = T * Math.sqrt(Math.max(0, 1 - m ** 14)) * s;
    pos.push(p.x + n.x * t, p.y + n.y * t, p.z + n.z * t);
  }
  const o = w * (nv + 1);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * w + i, b = a + 1, c = a + w, d = c + 1;
    idx.push(a, b, c, b, d, c, a + o, c + o, b + o, b + o, c + o, d + o);
  }
  return finish(pos, idx);
}

// A bent, flattened sac with a swollen edge (Golgi sacs, folds in mitochondria).
function sac(rx, ry, T, swell, bend, wave = 0, na = 56, nr = 14) {
  const pos = [], idx = [];
  for (const s of [1, -1]) for (let j = 0; j <= nr; j++) for (let i = 0; i < na; i++) {
    const q = Math.sin(j / nr * PI / 2), a = i / na * 2 * PI, k = 1 + wave * (Math.sin(a * 3 + rx * 9) * .6 + Math.sin(a * 5 + ry * 7) * .4) * q;
    const t = (T + swell * smooth(.7, .94, q)) * Math.sqrt(Math.max(0, 1 - q ** 12)) * s;
    pos.push(q * k * rx * Math.cos(a), q * k * ry * Math.sin(a), bend * q * q + t);
  }
  const o = na * (nr + 1);
  for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) {
    const a = j * na + i, b = j * na + (i + 1) % na, c = a + na, d = b + na;
    idx.push(a, c, b, b, c, d, a + o, b + o, c + o, b + o, d + o, c + o);
  }
  return finish(pos, idx);
}

const tube = (pts, r, seg = 24, rad = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, rad, false);
const ball = (r, d = 3) => new THREE.IcosahedronGeometry(r, d);

// Join many pieces into one mesh. Each piece is [geometry, matrix or position, colour].
function join(parts) {
  const pos = [], nor = [], col = [], idx = [];
  const m = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = V(0, 0, 0), c = new THREE.Color();
  for (const [g, at, color] of parts) {
    if (!at) m.identity(); else if (at.isVector3) m.makeTranslation(at.x, at.y, at.z); else m.copy(at);
    nm.getNormalMatrix(m);
    const base = pos.length / 3, P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color;
    c.set(color || '#fff');
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m); pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z);
      if (C && !color) col.push(C.getX(i), C.getY(i), C.getZ(i)); else col.push(c.r, c.g, c.b);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(base + g.index.getX(i)); else for (let i = 0; i < P.count; i++) idx.push(base + i);
    g.dispose();
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  o.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  o.setIndex(idx);
  return o;
}
const pose = (p, q = new THREE.Quaternion(), s = 1) => new THREE.Matrix4().compose(p, q, typeof s === 'number' ? V(s, s, s) : s);
const euler = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));

// ---------- material: smooth skin with a faint tone change, a glowing edge, and highlight / dim ----------
export function skin({ rough = .42, grain = 3, bump = .05, rim = '#9fd8ff', rimK = .55, glow = 0, metal = 0, glass = 0 } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal, side: THREE.DoubleSide });
  const u = m.userData.u = { uHi: { value: 0 }, uDim: { value: 0 }, uGlow: { value: glow }, uRim: { value: new THREE.Color(rim) }, uRimK: { value: rimK }, uGrain: { value: grain }, uBump: { value: bump * .22 }, uGlass: { value: glass } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
vObj=(instanceMatrix*vec4(position,1.)).xyz;
#else
vObj=position;
#endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vObj;uniform float uHi,uDim,uGlow,uRimK,uGrain,uBump,uGlass;uniform vec3 uRim;
float h31(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
uniform mat3 normalMatrix;float soft(vec3 p){return vn(p)*.7+vn(p*2.7)*.3;}
float grainAt(vec3 p){return vn(p*.5);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float gr=grainAt(vObj*uGrain);diffuseColor.rgb*=.93+.14*gr;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{vec3 q=vObj*uGrain;float e=.12,g0=soft(q);vec3 gd=vec3(soft(q+vec3(e,0,0)),soft(q+vec3(0,e,0)),soft(q+vec3(0,0,e)))-g0;
normal=normalize(normal-uBump*uGrain*normalMatrix*(gd/e));}`)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),2.6);
outgoingLight+=uRim*fr*uRimK*(1.+.5*uHi)+diffuseColor.rgb*(uGlow+.22*uHi);
outgoingLight*=mix(1.,.16,uDim);diffuseColor.a=mix(diffuseColor.a,1.,fr*uGlass);
#include <opaque_fragment>`);
  };
  return m;
}

// ---------- the cell ----------
const OPEN = 1.12; // half-angle of the cut that lets you look inside
const NUC_R = 3.5, NUC_AXIS = V(.42, .16, 1).normalize(), NUC_OPEN = 1.02;
const dirAt = (t, f) => V(Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t));
const boxRad = (R, w) => d => 1 / (Math.abs(d.x / R.x) ** 6 + Math.abs(d.y / R.y) ** 6 + Math.abs(d.z / R.z) ** 6) ** (1 / 6) * (1 + w * wob(d, 3.1, 1.3));
// the angle where a surface crosses the flat cut at height z
const cutAt = (rad, z) => f => { let a = .5, b = 1.55; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (rad(dirAt(m, f)) * Math.cos(m) > z) a = m; else b = m; } return (a + b) / 2; };

// Where everything sits. [position, turn, size, cut open?] for mitochondria and chloroplasts,
// [position, radius, cut open?] for the small round sacs.
const LAYOUT = {
  animal: {
    R: V(11.5, 9.3, 8.8), nuc: V(-2.7, .8, -1.2), nucSize: 1, sheets: 5, wrap: 1,
    golgi: V(5.3, 1.3, .1), golgiSize: 1, ser: V(4.1, -4.7, -.5), serSize: 1, serLinks: [V(.9, -4.6, -.7), V(1.1, -3.6, -.6)], dock: -.5,
    mito: [[V(4.4, 5.3, .5), -.32, 1.12, 1], [V(-6.3, 5.5, .2), .5, 1.08, 1], [V(-.6, 6.5, -1.2), .06, .95, 0], [V(8.6, -2.0, .2), 1.25, 1, 1],
      [V(.1, -7.3, -.2), .1, .86, 1], [V(8.3, 4.1, -1.8), -.8, .85, 0], [V(3.1, -1.6, -2.6), .5, .95, 0], [V(-8.8, 1.7, -1.6), 1.45, .85, 0]],
    lyso: [[V(2.3, 3.5, 1.1), .72, 1], [V(-8.9, -1.0, .4), .55, 0], [V(7.4, -4.7, .7), .68, 1], [V(1.9, 7.2, .2), .55, 0], [V(-4.0, -6.9, .6), .52, 0]],
    perox: [[V(2.7, -2.3, 1.5), .5, 1], [V(-3.6, 7.2, .5), .5, 1], [V(8.9, 1.3, 1.0), .46, 0], [V(-6.9, -4.6, 1.2), .44, 0]],
    skin: ['#d8794e', '#4a2140', '#5b2a3c'], chloro: [],
  },
  // a cancer cell: big uneven nucleus, crowded, and with a blood vessel, a killer T cell and tumor cells around it
  cancer: {
    R: V(11, 9, 8.6), fit: V(14.6, 10.6, 9), nuc: V(-2.6, 1.2, -1.5), nucSize: 1.24, nucWob: .075, sheets: 3, wrap: .74,
    golgi: V(6.1, 2.1, .1), golgiSize: .84, ser: V(5.1, -4.2, -.5), serSize: .82, serLinks: [V(2.0, -4.0, -.7), V(2.3, -3.0, -.6)], dock: -.5, cen: V(3.6, .1, 1.8),
    mito: [[V(4.7, 5.2, .7), -.35, .95, 1], [V(-7.9, 4.2, .4), .9, .82, 1], [V(8.6, -1.5, .3), 1.25, .85, 1], [V(-5.6, -5.4, .7), -.5, .9, 1], [V(1.6, -7.0, .2), .1, .82, 1],
      [V(.9, 7.3, -.6), .1, .75, 0], [V(8.2, 4.7, -1.4), -.8, .75, 0], [V(-9.3, -.4, -.4), 1.4, .75, 0], [V(-2.4, -7.2, -.4), .3, .7, 0], [V(7.3, -5.6, .2), .7, .66, 0]],
    lyso: [[V(3.2, 3.5, 1.3), .58, 1], [V(-8.2, -3.2, .8), .5, 0], [V(6.0, -6.4, .9), .46, 0]],
    perox: [[V(3.9, -2.2, 1.5), .42, 1], [V(-4.9, 7.0, .6), .42, 0], [V(9.2, 1.4, .9), .4, 0]],
    skin: ['#a8456a', '#3a1838', '#5a2142'], heads: ['#f08aa6', '#e27aa8', '#d0668a', '#dd7698'], chloro: [],
  },
  plant: {
    R: V(11.9, 8.9, 8), wall: V(13, 10, 9), cut: 3.6, nuc: V(-7.4, 1.0, -1.0), nucSize: .84, sheets: 4, wrap: .62,
    golgi: V(-5.4, 6.4, .5), golgiSize: .72, ser: V(-7.9, -6.0, .1), serSize: .72, serLinks: [V(-8.2, -4.0, -.4), V(-7.2, -4.0, -.4)], dock: 1.9,
    mito: [[V(-3.9, -5.5, .9), .5, .9, 1], [V(-10.3, -4.0, .6), 1.4, .85, 1], [V(-1.7, 5.2, .9), .35, .82, 1], [V(10.5, 5.6, -.2), 1.5, .7, 0], [V(-4.0, -7.5, -.3), 0, .75, 0]],
    lyso: [], perox: [[V(-3.1, 3.7, 1.2), .46, 1], [V(-11, -1.2, .9), .42, 0], [V(6.4, -6.5, 1.2), .42, 0]],
    vac: V(3.0, -.2, -1.5), vacR: V(6.35, 5.5, 4.3),
    chloro: [[V(2.2, 6.7, .6), .05, 1, 1], [V(7.4, 6.5, .5), -.1, 1, 1], [V(10.2, 2.4, .3), 1.5, .95, 0], [V(10.2, -1.8, .5), 1.62, .95, 1], [V(8.7, -6.6, .6), .12, 1, 1],
      [V(4.2, -7.0, .3), -.05, .98, 0], [V(.2, -7.0, .6), .06, 1, 1], [V(-10.0, 6.4, .4), .9, .95, 1]],
    skin: ['#d9b04e', '#1f3b26', '#6a5a2a'],
  },
};

export function buildCell(scene, kind = 'animal') {
  const L = LAYOUT[kind], CELL_R = L.R, NUC = L.nuc, ns = L.nucSize, plant = kind === 'plant', cancer = kind === 'cancer';
  const cellRad = plant ? boxRad(L.R, .012) : d => { const e = 1 / Math.hypot(d.x / CELL_R.x, d.y / CELL_R.y, d.z / CELL_R.z); return e * (cancer ? 1 + .06 * wob(d, 2.7, 1.9) + .025 * wob(d, 6, 4) : 1 + .03 * wob(d, 3.1, 1.3)); };
  const rimAt = plant ? cutAt(cellRad, L.cut) : () => OPEN;
  const nuc = v => v.clone().multiplyScalar(ns).add(NUC); // from nucleus-sized coordinates to the cell
  seed = 7;
  const parts = {}, group = new THREE.Group(); scene.add(group);
  const reg = (id, mesh, opt = {}) => {
    mesh.userData.id = id; (parts[id] ||= []).push(mesh);
    mesh.castShadow = opt.cast !== false; mesh.receiveShadow = true; mesh.userData.pick = opt.pick !== false; group.add(mesh); return mesh;
  };
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion();
  const inst = (id, geo, mat, list, opt) => { // list: [position, quaternion, scale, colour]
    if (!geo.attributes.color) geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(1), 3));
    const m = new THREE.InstancedMesh(geo, mat, list.length), c = new THREE.Color();
    list.forEach(([p, q, s, col], i) => { m.setMatrixAt(i, M4.copy(pose(p, q || Q.identity(), s || 1))); m.setColorAt(i, c.set(col || '#fff')); });
    m.computeBoundingSphere(); return reg(id, m, opt);
  };

  // --- plant only: cell wall, tunnels, vacuole, chloroplasts ---
  const wallRad = plant && boxRad(L.wall, .012), wallCut = plant && cutAt(wallRad, L.cut + .05), onWall = plant && ((f, off = 0, t = 0) => { const d = dirAt(wallCut(f) + t, f); return d.multiplyScalar(wallRad(d) + off); });
  let vac = null;
  const vacN = p => (Math.abs(p.x / L.vacR.x) ** 2.7 + Math.abs(p.y / L.vacR.y) ** 2.7 + Math.abs(p.z / L.vacR.z) ** 2.7) ** (1 / 2.7); // 1 on the skin of the vacuole
  function buildPlantParts() {
    // the wall: a stiff box of cellulose fibres, laid down in layers
    reg('wall', new THREE.Mesh(shell(wallRad, wallCut, .95, { nf: 200, nt: 50, cOut: '#6f9a3c', cIn: '#5d7f33', cRim: '#b9cf7a' }), skin({ rough: .75, grain: 3.4, bump: .22, rim: '#d9f0a0', rimK: .35 })), { cast: false });
    const fib = [];
    for (const o of [-.2, -.42, -.66]) { const pts = []; for (let i = 0; i < 160; i++) pts.push(onWall(i / 160 * 2 * PI, o).add(V(0, 0, .05))); fib.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 480, .05, 6, true), null, '#8fae52']); }
    reg('wall', new THREE.Mesh(join(fib), skin({ rough: .6, grain: 5, bump: .05, rim: '#e8f8b8', rimK: .3 })), { cast: false });
    const pd = [];
    for (let i = 0; i < 12; i++) {
      const f = i / 12 * 2 * PI + .12, a = onCell(OPEN, f, -.25), b = onWall(f, .3); a.z = b.z = L.cut + .38;
      const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), h = a.distanceTo(b);
const at = pose(a.clone().lerp(b, .5), q), half = r => new THREE.CylinderGeometry(r, r, h, 24, 1, true, PI / 2, PI);
      // a tunnel cut open lengthwise, with its thread of ER inside
      pd.push([half(.25), at, '#f2c55e'], [half(.2), at, '#5a3a1c'], [new THREE.CylinderGeometry(.065, .065, h + .1, 12, 1), at, '#5fc8e8']);
      for (const x of [-.225, .225]) pd.push([new THREE.CylinderGeometry(.03, .03, h, 8, 1), pose(V(x, 0, 0).applyQuaternion(q).add(a.clone().lerp(b, .5)), q), '#ffe08a']);
    }
    reg('plasmodesmata', new THREE.Mesh(join(pd), skin({ rough: .35, bump: .02, rim: '#ffe9b0', rimK: .5 })), { cast: false });
    // the vacuole: one huge bag of water
    const vr = d => (1 + .02 * wob(d, 3, 5)) / vacN(d), vg = shell(vr, .001, .1, { nf: 110, nt: 80, cOut: '#6fb6ff' });
    const glass = (o, side) => { const m = skin(o); Object.assign(m, { transparent: true, depthWrite: false, side }); m.opacity = o.opacity; return m; };
    const back = new THREE.Mesh(vg, glass({ rough: .3, grain: .7, bump: .05, rim: '#9fd0ff', rimK: .5, glow: .1, opacity: .4 }, THREE.BackSide)), front = new THREE.Mesh(vg, glass({ rough: .08, grain: .6, bump: .03, rim: '#c4e6ff', rimK: 1.25, glow: .03, glass: .8, opacity: .26 }, THREE.FrontSide));
    const bits = []; for (let i = 0; i < 70; i++) { const d = V(rr(-1, 1), rr(-1, 1), rr(-1, 1)).normalize().multiplyScalar(Math.cbrt(rnd()) * .86).multiply(L.vacR); bits.push([ball(rr(.05, .14), 1), d, ['#e8f6ff', '#b9a0ff', '#8fe0ff'][i % 3]]); }
    const specks = new THREE.Mesh(join(bits), skin({ rough: .2, bump: 0, rim: '#ffffff', rimK: .5, glow: .15 }));
    back.renderOrder = 1; specks.renderOrder = 2; front.renderOrder = 3;
    for (const m of [back, specks, front]) { m.position.copy(L.vac); reg('vacuole', m, { cast: false, pick: m === front }); m.receiveShadow = false; }
    vac = { meshes: [back, specks, front], now: 1, want: 1 };
    // chloroplasts: green, with stacks of coins inside
    const chMat = skin({ rough: .38, grain: 2.8, bump: .07, rim: '#d2ffa0', rimK: .5 });
    for (const [p, rot, size, cut] of L.chloro) {
      const e = k => d => (1 + .025 * wob(d, 4, p.x)) / Math.hypot(d.x / (1.75 - k), d.y / (.98 - k), d.z / (.85 - k)), g = [];
      if (cut) {
        g.push([shell(e(0), 1.5, .07, { nf: 72, nt: 20, cOut: '#4fb53a', cIn: '#2f7d2a', cRim: '#9be86a' })], [shell(e(.12), 1.52, .06, { nf: 72, nt: 20, cOut: '#63c94a', cIn: '#1f5a22', cRim: '#c0f58a' })]);
        for (let i = 0; i < 6; i++) {
          const x = -1.2 + i * .48, y = (i % 2 ? .13 : -.13), n = i === 0 || i === 5 ? 4 : 6;
          for (let k = 0; k < n; k++) g.push([new THREE.CylinderGeometry(.2, .2, .07, 18), V(x, y + (k - (n - 1) / 2) * .105, -.16), k % 2 ? '#3fa836' : '#7ddb50']);
          if (i < 5) for (const h of [-.1, .12]) g.push([new THREE.BoxGeometry(.3, .025, .26), pose(V(x + .24, h, -.2), euler(0, 0, i % 2 ? -.35 : .35)), '#58bf42']);
        }
        g.push([ball(.13, 2), pose(V(.75, -.5, -.2), new THREE.Quaternion(), V(1.5, 1, 1)), '#f4f0d0']);
      } else g.push([shell(e(0), .001, .07, { nf: 60, nt: 44, cOut: '#4fb53a' })]);
      const m = new THREE.Mesh(join(g), chMat); m.position.copy(p); m.rotation.set(cut ? -.1 : 0, cut ? .08 : 0, rot); m.scale.setScalar(size); reg('chloroplasts', m);
    }
  }

  // --- cell membrane: a two-layered skin, cut open ---
  const TH = plant ? .46 : .62;
  const memMat = skin({ rough: .55, grain: 2.4, bump: .16, rim: '#ffb98a', rimK: .5 });
  reg('membrane', new THREE.Mesh(shell(cellRad, plant ? rimAt : OPEN, TH, { nf: 200, nt: plant ? 60 : 80, cOut: L.skin[0], cIn: L.skin[1], cRim: L.skin[2] }), memMat), { cast: false }).receiveShadow = false; // no organelle shadows on the back wall, they look like stains
  const heads = [], tails = [], HC = L.heads || ['#ffb27c', '#ff9d86', '#f0935f', '#f5a06c'];
  // a point on the membrane; t = OPEN is the edge of the cut
  const onCell = (t, f, off) => { const d = dirAt(t - OPEN + rimAt(f), f); return d.multiplyScalar(cellRad(d) + off); };
  const NH = plant ? 300 : 230;
  for (let i = 0; i < NH; i++) for (let k = 0; k < 2; k++) {
    const f = (i + k * .5) / NH * 2 * PI, t = OPEN - .012 + k * .022;
    const a = onCell(t, f, .06), b = onCell(t, f, -TH - .06), dir = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.clone().normalize());
    heads.push([a, null, rr(.95, 1.1), HC[0]], [b, null, rr(.95, 1.1), HC[1]]);
    for (const s of [.27, .73]) tails.push([a.clone().addScaledVector(dir, s), q, 1, '#ffe2b8']);
  }
  // the outside is covered with the same round heads
  if (!plant) for (let r = 0; r < 9; r++) { // even rows of heads round the outside
    const t = OPEN + .042 + r * .029, n = Math.round(NH * Math.sin(t) / Math.sin(OPEN)); for (let i = 0; i < n; i++) heads.push([onCell(t, (i + r % 2 * .5) / n * 2 * PI, .01), null, 1, r % 2 ? HC[2] : HC[3]]);
  }
  inst('membrane', ball(.135, 1), skin({ rough: .3, bump: 0, rim: '#ffd9b8', rimK: .5 }), heads, { cast: false });
  inst('membrane', new THREE.CylinderGeometry(.03, .03, .25, 5), skin({ bump: 0, rimK: .1 }), tails, { cast: false });
  // membrane proteins: gates and antennas
  const prot = [];
  for (let i = 0; i < (plant ? 0 : cancer ? 10 : 24); i++) {
    const f = i / (cancer ? 10 : 24) * 2 * PI, t = i % 2 ? OPEN + .08 : OPEN + rr(.2, .5), d = onCell(t, f, 0).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d);
    prot.push([onCell(t, f, -TH / 2), q, V(1, 1, 1).multiplyScalar(1.05), ['#b58cff', '#7fb8ff', '#ff7fa8'][i % 3]]);
  }
  const pg = join([[new THREE.CapsuleGeometry(.17, 1.0, 6, 10), V(.17, 0, 0)], [new THREE.CapsuleGeometry(.17, .9, 6, 10), V(-.17, .03, .06)], [new THREE.CapsuleGeometry(.15, .95, 6, 10), V(0, 0, -.2)], [ball(.13, 2), V(.2, .85, .05)], [ball(.1, 2), V(-.12, .82, .1)]]);
  if (prot.length) inst('membrane', pg, skin({ rough: .35, bump: .03 }), prot, { cast: false });
  // faint outline of the half that was cut away
  const ghost = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true, uniforms: { k: { value: 1 } },
    vertexShader: 'varying vec3 n,v;varying float z;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);z=position.z;gl_Position=projectionMatrix*m;}',
    fragmentShader: 'uniform float k;varying vec3 n,v;varying float z;void main(){float f=pow(1.-abs(dot(n,v)),3.);gl_FragColor=vec4(vec3(1.,.62,.45)*f*.35*k*smoothstep(.3,.5,z),0.);}'
  }));
  ghost.scale.copy(CELL_R).multiplyScalar(1.01); ghost.userData.pick = false; ghost.visible = !plant; group.add(ghost);
  if (plant) buildPlantParts();

  // --- nucleus ---
  const nr = r => d => r * (1 + (L.nucWob ? L.nucWob * wob(d, 2.6, 2.4) : .018 * wob(d, 5, 2)));
  const nucMat = skin({ rough: .38, grain: 2.2, bump: .08, rim: '#b9a4ff', rimK: .7 });
  const nucOpt = { axis: NUC_AXIS, nf: 100, nt: 40 };
  const outer = new THREE.Mesh(shell(nr(NUC_R), NUC_OPEN, .13, { ...nucOpt, cOut: '#7a5cf0', cIn: '#5e44c8', cRim: '#a48dff' }), nucMat);
  const inner = new THREE.Mesh(shell(nr(NUC_R - .26), NUC_OPEN + .012, .13, { ...nucOpt, cOut: '#6b4fe0', cIn: '#2c1d6e', cRim: '#8f77ff' }), nucMat);
  for (const m of [outer, inner]) { m.position.copy(NUC); m.scale.setScalar(ns); reg('nucleus', m); }
  const pores = [], nq = turnTo(NUC_AXIS), NP = 210;
  for (let i = 0; i < NP; i++) {
    const z = 1 - 2 * (i + .5) / NP, t = Math.acos(z), f = i * 2.39996; if (t < NUC_OPEN + .1) continue;
    const d = V(Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)).applyQuaternion(nq), q = turnTo(d);
    pores.push([nuc(d.clone().multiplyScalar(nr(NUC_R)(d) + .01)), q, ns, '#c9b8ff'], [nuc(d.clone().multiplyScalar(nr(NUC_R)(d) - .4)), q, ns, '#8f78f2']);
  }
  const poreGeo = join([[new THREE.TorusGeometry(.13, .05, 6, 14)], [new THREE.CircleGeometry(.1, 14), null, '#140a3a']]);
  inst('pores', poreGeo, skin({ rough: .3, bump: 0, rim: '#d8ccff', rimK: .6 }), pores, { cast: false });
  // DNA: tangled threads
  const dna = [], cols = ['#6f8bff', '#8a6cff', '#b06cff', '#5fa8ff', '#d06cf0'];
  for (let i = 0; i < (cancer ? 19 : 13); i++) {
    const pts = []; let p = V(rr(-1, 1), rr(-1, 1), rr(-1, 1)).normalize().multiplyScalar(rr(.8, 2.5)), v = V(rr(-1, 1), rr(-1, 1), rr(-1, 1)).normalize();
    for (let k = 0; k < 15; k++) { pts.push(p.clone()); v.add(V(rr(-1, 1), rr(-1, 1), rr(-1, 1)).multiplyScalar(.9)).normalize(); p = p.clone().addScaledVector(v, .48); if (p.length() > 2.6) { p.setLength(2.6); v.addScaledVector(p, -.5).normalize(); } const c = p.dot(NUC_AXIS); if (c > 1.75) p.addScaledVector(NUC_AXIS, 1.75 - c); }
    dna.push([tube(pts, cancer ? .125 : .115, 130, 9), null, cols[i % 5]]);
  }
  const dnaM = new THREE.Mesh(join(dna), skin({ rough: .35, grain: 9, bump: .05, rim: '#c4d0ff', rimK: .6, glow: .12 })); dnaM.position.copy(NUC); dnaM.scale.setScalar(ns); reg('dna', dnaM);
  const nlPos = nuc(V(.75, -.5, .95));
  const nl = new THREE.Mesh(shell(d => 1.08 * (1 + .06 * wob(d, 4.5, 3)), .001, .1, { nf: 64, nt: 40, cOut: '#ff7fc0' }), skin({ rough: .5, grain: 5, bump: .14, rim: '#ffc0e4', rimK: .7, glow: .1 }));
  nl.position.copy(nlPos); nl.scale.setScalar(ns); reg('nucleolus', nl);
  if (cancer) for (const [p, k] of [[V(-1.35, .95, .75), .62], [V(-.85, -1.45, .8), .5]]) { const m = new THREE.Mesh(nl.geometry, nl.material); m.position.copy(nuc(p)); m.scale.setScalar(ns * k); m.rotation.set(1, k * 9, 0); reg('nucleolus', m); }

  // --- rough ER: folded sheets around the nucleus, dotted with ribosomes ---
  const er = [], ribo = [], erRim = [];
  for (let i = 0; i < L.sheets; i++) {
    const R = 4.2 + i * .6, fc = -1.45 + i * .06, fw = (1.72 - i * .2) * L.wrap, t0 = 1.02 + i * .015, t1 = 2.0 - i * .1;
    const at = (u, v, off = 0) => {
      const f = fc + u * fw, tA = t0 + .05 * Math.sin(f * 7 + i * 2), t = tA + (t1 - tA) * (v + 1) / 2;
      const n = V(Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t));
      const r = R + .13 * Math.sin(f * 6 + i * .5) + .08 * Math.sin(t * 7 + f * 3) + off;
      return { p: nuc(n.clone().multiplyScalar(r)), n };
    };
    er.push([sheet(at, .15 * ns, 130, 22), null, ['#3f8fe6', '#3a86dd', '#357dd4', '#3176cc', '#2d6fc4'][i]]);
    const cols = Math.round((plant ? 17 : 22) - i * 1.2), rows = 4; // ribosomes in tidy rows on both faces
    for (const side of [1, -1]) for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) { const { p } = at(-.95 + 1.9 * (a + (b % 2) * .5) / cols, -.8 + 1.65 * b / (rows - 1), side * .2); ribo.push([p, null, 1.15, '#ffd98a']); }
    const nr = plant ? 24 : 36; for (let k = 0; k < nr; k++) { const { p } = at(-.98 + 1.96 * k / (nr - 1), -1); p.z += .06; erRim.push([p, null, 1.15, '#ffe3a6']); }
  }
  for (const f of plant ? [-2.2, -1.5, -.8] : [-2.6, -1.9, -1.1, -.4]) { const d = V(Math.sin(1.3) * Math.cos(f), Math.sin(1.3) * Math.sin(f), Math.cos(1.3)); er.push([tube([3.42, 3.8, 4.2].map(k => nuc(d.clone().multiplyScalar(k))), .16 * ns, 8, 10), null, '#4f86ea']); }
  reg('rough-er', new THREE.Mesh(join(er), skin({ rough: .36, grain: 2.6, bump: .05, rim: '#a8e0ff', rimK: .6 })));

  // --- free ribosomes ---
  const inVac = p => plant && vacN(p.clone().sub(L.vac)) < 1.06;
  const inCell = (k = .86) => { for (;;) { const p = V(rr(-1, 1), rr(-1, 1), rr(-1, .32)); if (plant ? Math.max(...p.toArray().map(Math.abs)) < k : p.length() < k && p.length() > .2) { p.multiply(CELL_R); if (p.distanceTo(NUC) > 4 * ns && !inVac(p)) return p; } } };
  const free = []; for (let i = 0; i < (plant ? 60 : 90); i++) free.push([inCell(), euler(rr(-.5, .5), 0, rr(-.5, .5)), 1.25, '#ffcf73']);
  const riboGeo = join([[new THREE.SphereGeometry(.085, 8, 6), V(0, .03, 0)], [new THREE.SphereGeometry(.06, 6, 4), V(0, -.075, 0), '#f0a860']]);
  const riboMat = skin({ rough: .4, bump: 0, rim: '#fff0c8', rimK: .35, glow: .08 });
  inst('ribosomes', riboGeo, riboMat, [...ribo, ...erRim, ...free], { cast: false });

  // --- smooth ER: a net of tubes ---
  const ser = [], node = {}, SC = L.ser, ss = L.serSize;
  for (let x = 0; x < 5; x++) for (let y = 0; y < 4; y++) for (let z = 0; z < 2; z++) node[[x, y, z]] = V((x - 2) * 1.02 + rr(-.27, .27) + (y - 1.5) * .15, (y - 1.5) * .95 + rr(-.25, .25) + (x - 2) * .16, (z - .5) * 1.25 + rr(-.25, .25)).multiplyScalar(ss).add(SC);
  const link = (a, b) => { if (!a || !b) return; const m = a.clone().lerp(b, .5).add(V(rr(-.2, .2), rr(-.2, .2), rr(-.2, .2)).multiplyScalar(ss)); ser.push([tube([a, m, b], .175 * ss, 10, 9)]); };
  for (const k in node) { const [x, y, z] = k.split(',').map(Number); ser.push([ball(.235 * ss, 2), node[k]]); if (rnd() < .85) link(node[k], node[[x + 1, y, z]]); if (rnd() < .8) link(node[k], node[[x, y + 1, z]]); if (rnd() < .6) link(node[k], node[[x, y, z + 1]]); }
  link(node[plant ? [1, 3, 0] : [0, 1, 0]], L.serLinks[0]); link(node[plant ? [3, 3, 0] : [0, 2, 0]], L.serLinks[1]);
  reg('smooth-er', new THREE.Mesh(join(ser.map(([g, m]) => [g, m, '#27b7c4'])), skin({ rough: .3, grain: 3, bump: .04, rim: '#b8fff6', rimK: .6 })));

  // --- Golgi apparatus: a stack of bent sacs ---
  const GC = L.golgi, gs = L.golgiSize, gq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-.3, .954, 0), V(0, 0, 1), V(.954, .3, 0)));
  const gol = [], gcol = ['#ffb14a', '#ffbd55', '#ffc961', '#ffd36e', '#ffdc80', '#ffe596'];
  for (let i = 0; i < 6; i++) {
    const w = [1.75, 2.15, 2.3, 2.2, 1.95, 1.55][i];
    gol.push([sac(w, w * .62, .085, .1, -.75 + .05 * i, .06), pose(V((i - 2.5) * .42 * gs, 0, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), V(.954, .3, 0))).add(GC).add(V(.35, .1, 0).multiplyScalar(gs)), gq, gs), gcol[i]]);
  }
  reg('golgi', new THREE.Mesh(join(gol), skin({ rough: .34, grain: 2.6, bump: .05, rim: '#fff0c0', rimK: .5 })));

  // --- vesicles ---
  const ves = [], vcol = ['#45d6b5', '#3cc7c0', '#62e0b0'];
  for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI + rr(-.08, .08), q = rr(2.3, 2.8) * gs; ves.push([V(GC.x + Math.cos(a) * q * .85, GC.y + Math.sin(a) * q, GC.z + rr(-1.1, 1.2)), null, rr(.17, .28), vcol[i % 3]]); }
  for (let i = 0; i < 10; i++) ves.push([inCell(.88), null, rr(.2, .3), vcol[i % 3]]);
  for (let i = 0; i < 5; i++) { const f = L.dock + i * .2; ves.push([onCell(OPEN + .06 + rr(0, .25), f, -TH - .35), null, rr(.22, .3), vcol[i % 3]]); }
  const vesMat = skin({ rough: .18, grain: 2, bump: .02, rim: '#d0fff0', rimK: .85 });
  inst('vesicles', ball(1, 3), vesMat, ves);

  // --- mitochondria: some whole, some cut open to show the folds ---
  const mitoMat = skin({ rough: .42, grain: 3.2, bump: .09, rim: '#ffc79a', rimK: .5 }), MITO = L.mito;
  const capR = (L, r) => d => { // distance from the centre to the surface of a capsule along x
    const s = Math.hypot(d.y, d.z), t = r / Math.max(s, 1e-6); if (Math.abs(d.x) * t <= L) return t;
    const x = Math.abs(d.x); return x * L + Math.sqrt(Math.max(0, x * x * L * L - L * L + r * r));
  };
  for (const [p, rot, s, cut] of MITO) {
    const L = 1.05, r = .78, g = [], w = (f, k) => d => f(d) * (1 + k * wob(d, 5, p.x));
    if (cut) {
      g.push([shell(w(capR(L, r), .03), 1.5, .08, { nf: 72, nt: 20, cOut: '#e8663a', cIn: '#b84526', cRim: '#ff9360' })]);
      g.push([shell(w(capR(L, r - .13), .03), 1.52, .07, { nf: 72, nt: 20, cOut: '#ff9a5c', cIn: '#6e2016', cRim: '#ffc08a' })]);
      for (let i = 0; i < 9; i++) { const x = -1.32 + i * .33, side = i % 2 ? 1 : -1, h = Math.sqrt(Math.max(.04, .6 ** 2 - Math.max(0, Math.abs(x) - L) ** 2)); g.push([sac(h * .74, .34, .035, .035, .03 * side, .05, 24, 6), pose(V(x, side * h * .28, -.27), new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, 1), V(1, 0, 0)))), '#ffad72']); }
    } else g.push([shell(w(d => capR(L, r)(d) + .02 * Math.sin(d.x * 26), .04), .001, .08, { nf: 72, nt: 60, cOut: '#e2683c' })]);
    const m = new THREE.Mesh(join(g), mitoMat); m.position.copy(p); m.rotation.set(cut ? -.12 : 0, cut ? .1 : 0, rot); m.scale.setScalar(s); reg('mitochondria', m);
  }

  // --- lysosomes and peroxisomes ---
  const lysMat = skin({ rough: .3, grain: 3.4, bump: .07, rim: '#d6ffb0', rimK: .6 });
  for (const [p, r, cut] of L.lyso) {
    const g = [[shell(d => r * (1 + .03 * wob(d, 6, p.y)), cut ? 1.15 : .001, .09, { axis: V(-.1, .1, 1), nf: 56, nt: 30, cOut: '#6fbf3a', cIn: '#28511c', cRim: '#b4f070' })]];
    if (cut) for (let i = 0; i < 26; i++) { const d = V(rr(-1, 1), rr(-1, 1), rr(-1, .35)).multiplyScalar(r * .55); g.push([ball(rr(.05, .13), 1), d, ['#c8f27a', '#e0c060', '#8fd858', '#d88a5a'][i % 4]]); }
    const m = new THREE.Mesh(join(g), lysMat); m.position.copy(p); reg('lysosomes', m);
  }
  const perMat = skin({ rough: .28, grain: 3, bump: .04, rim: '#ffd0f0', rimK: .6 });
  for (const [p, r, cut] of L.perox) {
    const g = [[shell(() => r, cut ? 1.15 : .001, .07, { axis: V(-.1, .1, 1), nf: 48, nt: 26, cOut: '#d0559c', cIn: '#5a1f49', cRim: '#ff9fd0' })]];
    if (cut) g.push([new THREE.BoxGeometry(r * .7, r * .55, r * .6), pose(V(0, 0, 0), euler(.5, .6, .2)), '#ffd6ee']);
    const m = new THREE.Mesh(join(g), perMat); m.position.copy(p); reg('peroxisomes', m);
  }

  // --- centrioles: two barrels of nine triplet tubes ---
  const CEN = L.cen || V(2.35, .55, 1.5), cg = [];
  if (!plant) for (const [q, o] of [[euler(.95, 0, -.3), V(-.05, .5, 0)], [euler(.2, .75, 1.45), V(.1, -.42, .05)]]) for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) {
    const a = i / 9 * 2 * PI + k * .2, rad = .3 + k * .062; cg.push([new THREE.CylinderGeometry(.043, .043, .95, 8), new THREE.Matrix4().multiplyMatrices(pose(o, q), pose(V(Math.cos(a) * rad, 0, Math.sin(a) * rad))), k ? '#e8f2ff' : '#bcd4ff']);
  }
  if (!plant) { const cen = new THREE.Mesh(join(cg), skin({ rough: .3, grain: 6, bump: .02, rim: '#ffffff', rimK: .5, glow: .06 })); cen.position.copy(CEN); reg('centrioles', cen); if (cancer) { const extra = new THREE.Mesh(cen.geometry, cen.material); extra.position.copy(CEN).add(V(1.0, -1.35, -.3)); extra.rotation.set(.5, .4, 1.1); extra.scale.setScalar(.85); reg('centrioles', extra); } }

  // --- cytoskeleton ---
  const mts = [], sk = [];
  const NT = plant ? 16 : 14;
  if (plant) for (let i = 0; i < NT; i++) { // with no centrioles, the tubes run in bands just under the membrane
    const f = i / NT * 2 * PI, t = OPEN + .05 + .055 * (i % 5), c = new THREE.CatmullRomCurve3([0, 1, 2, 3, 4].map(k => onCell(t + .02 * k, f + k * .13, -TH - .3))); mts.push(c); sk.push([new THREE.TubeGeometry(c, 40, .045, 6), null, '#c9e88a']);
  }
  if (plant) for (let i = 0; i < 5; i++) { // actin strands that hold the nucleus in place
    const f = 1.75 + i * .6, a = NUC.clone().add(V(Math.cos(f) * 2.9, Math.sin(f) * 2.9, -.6)), b = onCell(OPEN + .2, f + rr(-.1, .1), -TH - .1); sk.push([tube([a, a.clone().lerp(b, .5).add(V(rr(-.3, .3), rr(-.3, .3), -.3)), b], .045, 20, 6), null, '#ff8f9c']);
  }
  if (!plant) for (let i = 0; i < NT; i++) {
    const f = i / NT * 2 * PI, end = onCell(OPEN + rr(.12, .75), f, -TH - .15), start = CEN.clone().add(V(Math.cos(f) * .55, Math.sin(f) * .55, -.25));
    const m = start.clone().lerp(end, .5).add(V(rr(-.6, .6), rr(-.6, .6), rr(-1.1, -.1)));
    // go behind the nucleus instead of through it
    const away = m.clone().sub(NUC); if (away.length() < 4.1 * ns || (f > 2.2 && f < 4.2)) m.copy(NUC).add(V(Math.cos(f) * .8, Math.sin(f) * 2.4, -4.2));
    const c = new THREE.CatmullRomCurve3([start, start.clone().lerp(m, .5).add(V(0, 0, away.length() < 4.1 * ns ? -1.4 : 0)), m, end]); mts.push(c); sk.push([new THREE.TubeGeometry(c, 40, .042, 6), null, '#c9e88a']);
  }
  for (let k = 0; k < 3; k++) { // actin hoops just under the membrane
    const pts = []; for (let i = 0; i < 90; i++) { const f = i / 90 * 2 * PI; pts.push(onCell(OPEN + .16 + k * .11, f, -TH - .1)); } sk.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 260, .035, 6, true), null, '#ff8f9c']);
   }
  if (!plant) for (let i = 0; i < 7; i++) { // intermediate filaments
    const f = i / 7 * 2 * PI + .2, a = NUC.clone().add(V(Math.cos(f) * 3.3 * ns, Math.sin(f) * 3.3 * ns, -1.6)), b = onCell(OPEN + .55, f, -TH - .1), pts = [];
    for (let k = 0; k <= 6; k++) pts.push(a.clone().lerp(b, k / 6).add(V(Math.sin(k * 2.2 + i) * .25, Math.cos(k * 1.9 + i) * .25, -.3 * Math.sin(k / 6 * PI)))); sk.push([tube(pts, .06, 40, 6), null, '#9a86d8']);
  }
  reg('cytoskeleton', new THREE.Mesh(join(sk), skin({ rough: .4, grain: 6, bump: .01, rim: '#f2ffd0', rimK: .35 })), { cast: false });

  const X = cancer ? buildCancerParts() : null;

  // --- cancer only: changed DNA, extra receptors, invading arms and what surrounds the cell ---
  function buildCancerParts() {
    // broken stretches of DNA, marked with a red glow
    const mut = [V(-.75, 1.35, 1.55), V(.9, 1.45, 1.35), V(-1.75, -.35, 1.25), V(1.95, .55, 1.0), V(.15, .35, 1.75)].map(v => nuc(v)), mg = [];
    for (const [i, p] of mut.entries()) {
      const q = euler(i, i * 2, i * .7), dir = V(1, 0, 0).applyQuaternion(q);
      for (const e of [-1, 1]) mg.push([new THREE.CapsuleGeometry(.15, .34, 6, 14), pose(p.clone().addScaledVector(dir, e * .32), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir)), '#ff3048']);
      mg.push([ball(.09, 2), p, '#ffd0a0']);
    }
    reg('mutations', new THREE.Mesh(join(mg), skin({ rough: .3, bump: 0, rim: '#ffb0a0', rimK: .8, glow: .9 })), { cast: false });
    // Y-shaped antennas that pick up "grow" signals, far more than a healthy cell has
    const arm = (x, y) => [new THREE.CapsuleGeometry(.075, .42, 5, 10), pose(V(x, y, 0), euler(0, 0, -Math.sign(x) * .6))];
    const rg = join([[new THREE.CapsuleGeometry(.08, .6, 5, 10), V(0, .25, 0), '#ffb02e'], [...arm(.17, .78), '#ffb02e'], [...arm(-.17, .78), '#ffb02e'], [ball(.13, 2), V(.32, 1.02, 0), '#fff0a0'], [ball(.13, 2), V(-.32, 1.02, 0), '#fff0a0']]);
    const rl = []; for (let i = 0; i < 44; i++) { const f = (i + .5) / 44 * 2 * PI, t = OPEN + [.05, .2, .36][i % 3]; rl.push([onCell(t, f, -.05), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), onCell(t, f, 0).normalize()), 1]); }
    inst('receptors', rg, skin({ rough: .3, bump: 0, rim: '#fff0b0', rimK: .5, glow: .1 }), rl, { cast: false });
    // arms that push between other cells
    const armPts = [], ag = [];
    for (const [f, len, bend] of [[-.62, 3.3, .5], [-.95, 2.6, -.4], [-.25, 2.2, .4], [-1.45, 2.3, .4], [2.35, 2.2, -.4], [.42, 1.9, -.4]]) {
      const a = onCell(OPEN + .16, f, -.5), d = a.clone().setZ(0).normalize(), side = V(-d.y, d.x, 0), pts = [0, .33, .66, 1].map(k => a.clone().addScaledVector(d, .5 * k + len * k).addScaledVector(side, bend * k * k * 1.6).add(V(0, 0, .3 * k)));
      const g = tube(pts, 1, 40, 18), P = g.attributes.position, C = new THREE.CatmullRomCurve3(pts), c = V(0, 0, 0), v = V(0, 0, 0);
      for (let i = 0; i <= 40; i++) { C.getPointAt(i / 40, c); const r = 1.05 * (1 - i / 40) ** 1.5 + .3; for (let j = 0; j <= 18; j++) { const n = i * 19 + j; v.fromBufferAttribute(P, n).sub(c).multiplyScalar(r).add(c); P.setXYZ(n, v.x, v.y, v.z); } }
      g.computeVertexNormals(); ag.push([g, null, '#e0688e'], [ball(.33, 3), pts[3], '#ff9ab4']); armPts.push(pts);
    }
    reg('arms', new THREE.Mesh(join(ag), skin({ rough: .4, bump: .03, rim: '#ffc0d4', rimK: .6 })), { cast: false });
    // other tumor cells, seen through their skins
    const glass = (o, side) => { const m = skin(o); Object.assign(m, { transparent: true, depthWrite: false, side }); m.opacity = o.opacity; return m; };
    const skinM = glass({ rough: .35, bump: .03, rim: '#ff9ac0', rimK: .7, glass: .6, opacity: .42 }, THREE.FrontSide), coreM = skin({ rough: .45, bump: .04, rim: '#b9a4ff', rimK: .5 }), crowd = { now: 9, want: 9, cells: [] };
    [[-13.2, -5.6, -5.5, 4.5], [5.2, 11.6, -6.5, 4.2], [-4.2, -12, -6, 4.6], [-13.8, 3.4, -8, 4.2], [-4.4, 12, -7.5, 4.3], [5.6, -12.2, -6.5, 4.2], [-19.5, -1.4, -9, 4.4], [-11.5, -13, -9, 4.3], [12.6, -9.8, -8.5, 3.8]].forEach(([x, y, z, r], i) => {
      const g = new THREE.Group(), rad = d => r * (1 + .09 * wob(d, 2.6, i * 1.7));
      const a = new THREE.Mesh(shell(rad, .001, .1, { nf: 64, nt: 40, cOut: ['#a8456a', '#94406f', '#b04f62'][i % 3] }), skinM), b = new THREE.Mesh(shell(d => r * .55 * (1 + .1 * wob(d, 2.9, i)), .001, .1, { nf: 48, nt: 30, cOut: '#5a3fb8' }), coreM);
      for (const m of [b, a]) { m.position.set(x, y, z); reg('neighbors', m, { cast: false }); m.receiveShadow = false; } b.position.add(V(r * .12, -r * .08, 0)); a.renderOrder = 4;
      crowd.cells.push([a, b]);
    });
    // a blood vessel with a new branch growing toward the cell
    const main = new THREE.CatmullRomCurve3([V(15, -45, -6), V(13.2, -17, -4), V(14.6, -8, -2.6), V(14.2, 0, -2), V(15, 8, -2.6), V(13.6, 17, -4), V(15, 45, -6)]), branch = new THREE.CatmullRomCurve3([V(14.3, .8, -1.9), V(13, 2.6, -.9), V(12.6, 4.6, -.2), V(11.4, 5.9, .2)]);
    const vg = join([[new THREE.TubeGeometry(main, 220, 1.35, 28), null, '#d8323e'], [new THREE.TubeGeometry(branch, 50, .55, 20), null, '#e8505a'], [ball(.56, 3), branch.getPoint(1), '#e8505a']]);
    const vm = reg('vessel', new THREE.Mesh(vg, glass({ rough: .2, bump: .02, rim: '#ffb0a8', rimK: .9, glass: .7, opacity: .34 }, THREE.FrontSide)), { cast: false }); vm.receiveShadow = false; vm.renderOrder = 5;
    const disc = new THREE.LatheGeometry([[0, -.07], [.2, -.09], [.36, -.17], [.48, -.12], [.53, 0], [.48, .12], [.36, .17], [.2, .09], [0, .07]].map(([x, y]) => new THREE.Vector2(x, y)), 24);
    const rbc = inst('vessel', disc, skin({ rough: .4, bump: 0, rim: '#ff9a90', rimK: .4, glow: .1 }), Array.from({ length: 62 }, () => [V(0, 0, 0), null, 1, '#e8303a']), { cast: false, pick: false }); rbc.frustumCulled = false; rbc.receiveShadow = false;
    const rq = Array.from({ length: 62 }, (_, i) => ({ c: i < 55 ? main : branch, ph: i < 55 ? i / 55 : (i - 55) / 7, o: V(rr(-.6, .6), rr(-.4, .4), rr(-.5, .5)), q: euler(rr(0, 6), rr(0, 6), rr(0, 6)) }));
    // a killer T cell touching the cancer cell
    const TC = onCell(OPEN + .02, 2.62, 1.75).setZ(3.4), tg = [[shell(d => 1.9 * (1 + .04 * wob(d, 5, 1)), .001, .1, { nf: 60, nt: 40, cOut: '#4aa8f0' }), null]];
    for (let i = 0; i < 70; i++) { const z = 1 - 2 * (i + .5) / 70, f = i * 2.39996, d = V(Math.sqrt(1 - z * z) * Math.cos(f), Math.sqrt(1 - z * z) * Math.sin(f), z); tg.push([new THREE.CapsuleGeometry(.085, .3, 4, 8), pose(d.clone().multiplyScalar(2.02), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d)), i % 4 ? '#7cc6ff' : '#e8f6ff']); }
    const tc = new THREE.Mesh(join(tg), skin({ rough: .35, bump: .03, rim: '#d0efff', rimK: .7 })); tc.position.copy(TC); reg('tcell', tc, { cast: false }).receiveShadow = false;
    const M = new THREE.Matrix4(), one = V(1, 1, 1);
    const move = t => {
      crowd.now += Math.max(-.12, Math.min(.12, crowd.want - crowd.now));
      crowd.cells.forEach((c, i) => { const k = smooth(0, 1, crowd.now - i); for (const m of c) { m.visible = k > .01; m.scale.setScalar(Math.max(.01, k)); } });
      rq.forEach((r, i) => { const slim = r.c === branch, p = r.c.getPointAt((r.ph + t * (slim ? .05 : .012)) % 1); if (slim) p.addScaledVector(r.o, .12); else p.add(r.o); rbc.setMatrixAt(i, M.compose(p, r.q, slim ? V(.62, .62, .62) : one)); }); rbc.instanceMatrix.needsUpdate = true;
      tc.rotation.set(0, Math.sin(t * .4) * .25, Math.sin(t * .3) * .15);
    };
    return { crowd, move, at: { MUT: mut, ARMS: armPts, BR: branch.getPoint(1), main, branch, TC, NEI: V(-13.2, -5.6, -5.5) } };
  }

  // --- vesicles riding the microtubules ---
  const riders = new THREE.InstancedMesh((() => { const g = ball(1, 2); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); return g; })(), vesMat, 12);
  const ride = []; for (let i = 0; i < 12; i++) { ride.push({ c: mts[i % mts.length], ph: rnd(), v: rr(.025, .05) * (i % 3 ? 1 : -1), s: rr(.16, .22) }); riders.setColorAt(i, new THREE.Color(vcol[i % 3])); }
  riders.frustumCulled = false; reg('vesicles', riders, { cast: false, pick: false });

  // --- cytoplasm: drifting molecules ---
  const NM = 260, mp = new Float32Array(NM * 3), mc = new Float32Array(NM * 3), ms = new Float32Array(NM), c = new THREE.Color();
  for (let i = 0; i < NM; i++) { const p = inCell(.9); mp.set([p.x, p.y, p.z], i * 3); c.set(['#ffd27a', '#7fe3ff', '#ff9fb0', '#b8ff9a', '#ffffff'][i % 5]); mc.set([c.r, c.g, c.b], i * 3); ms[i] = rr(.5, 1.5); }
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3)); mg.setAttribute('color', new THREE.BufferAttribute(mc, 3)); mg.setAttribute('sz', new THREE.BufferAttribute(ms, 1));
  const molMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true, uniforms: { t: { value: 0 }, px: { value: 600 }, uHi: { value: 0 }, uDim: { value: 0 } },
    vertexShader: 'attribute vec3 color;attribute float sz;uniform float t,px,uHi;varying vec3 c;varying float a;void main(){c=color;vec3 p=position+.22*vec3(sin(t*.6*sz+position.y*3.),cos(t*.5*sz+position.x*3.),sin(t*.4+position.z*4.));vec4 m=modelViewMatrix*vec4(p,1.);a=.55+.45*sin(t*sz+position.x*9.);gl_PointSize=clamp(px*sz*.1*(1.+uHi)/-m.z,1.,14.);gl_Position=projectionMatrix*m;}',
    fragmentShader: 'uniform float uHi,uDim;varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*a*(.5+uHi)*(1.-.75*uDim)*smoothstep(1.,.1,d),0.);}'
  });
  molMat.userData.u = molMat.uniforms;
  const mol = new THREE.Points(mg, molMat); mol.frustumCulled = false; reg('cytoplasm', mol, { cast: false, pick: false });

  function animate(t) {
    molMat.uniforms.t.value = t;
    if (vac) { vac.now += (vac.want - vac.now) * .03; for (const m of vac.meshes) m.scale.setScalar(vac.now); }
    ride.forEach((r, i) => { const u = (((r.ph + t * r.v) % 1) + 1) % 1; riders.setMatrixAt(i, M4.compose(r.c.getPoint(.04 + .92 * u).add(V(0, 0, .16)), Q.identity(), V(r.s, r.s, r.s).multiplyScalar(smooth(0, .06, u) * smooth(1, .94, u) + .001))); });
    riders.instanceMatrix.needsUpdate = true; X?.move(t);
  }
  return { kind, group, parts, animate, molMat, ghost, vac, crowd: X?.crowd, at: { ...X?.at, fit: L.fit, NUC, CEN, GC, SC, nucleolus: nlPos, track: mts[plant ? 5 : 13].getPoint(.6), onCell, OPEN, MITO, LYS: L.lyso, PER: L.perox, VES: ves.slice(0, 18).map(v => v[0]).reduce((a, b) => a.z + a.x * .3 > b.z + b.x * .3 ? a : b), CHL: L.chloro, VAC: L.vac, onWall, R: L.wall || L.R, nuc, ns, gs, ss } };
}

// ---------- small travellers for the missions ----------
export function traveller(kind) {
  const one = (parts, o) => new THREE.Mesh(join(parts), skin(o));
  if (kind === 'mrna') { const p = []; for (let i = 0; i <= 14; i++) p.push(V((i / 14 - .5) * 1.5, Math.sin(i * 1.1) * .13, Math.cos(i * .9) * .1)); return one([[tube(p, .085, 60, 8), null, '#ff9df0']], { rim: '#ffe0ff', glow: .9, bump: 0 }); }
  if (kind === 'protein') return one([[ball(.13, 2), V(0, 0, 0), '#ffe14d'], [ball(.11, 2), V(.15, .07, 0), '#ffb84d'], [ball(.1, 2), V(-.12, .1, .05), '#fff07a'], [ball(.1, 2), V(.03, -.14, .06), '#ffc84d']], { glow: .7, bump: 0 });
  if (kind === 'cargo') return one([[ball(.3, 3), null, '#5ff0cc']], { rough: .15, rim: '#ffffff', rimK: 1, glow: .5, bump: 0 });
  if (kind === 'sugar') return one([[new THREE.CylinderGeometry(.17, .17, .09, 6), pose(V(0, 0, 0), euler(1.2, 0, .3)), '#ffffff']], { glow: .75, bump: 0 });
  if (kind === 'oxygen') return one([[ball(.12, 2), V(-.09, 0, 0), '#ff5b6e'], [ball(.12, 2), V(.09, 0, 0), '#ff5b6e']], { glow: .7, bump: 0 });
  if (kind === 'atp') return one([[ball(.1, 2), null, '#ffef5a']], { glow: 1.5, bump: 0 });
  if (kind === 'water') return one([[ball(.17, 2), null, '#5fc0ff'], [ball(.09, 2), V(-.14, .12, .04), '#e8f6ff'], [ball(.09, 2), V(.14, .12, .04), '#e8f6ff']], { rough: .15, glow: .5, bump: 0 });
  if (kind === 'photon') return one([[ball(.13, 2), null, '#fff3a0'], [new THREE.CylinderGeometry(.02, .07, 1.1, 8), pose(V(-.28, .34, .42), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(-.46, .56, .69).normalize())), '#ffd84a']], { glow: 1.6, bump: 0 });
  if (kind === 'signal') return one([[ball(.17, 2), null, '#7dff9a'], [ball(.1, 2), V(.17, .1, 0), '#d0ffd8']], { glow: .8, bump: 0 });
  if (kind === 'drug') return one([[new THREE.CapsuleGeometry(.13, .24, 6, 14), null, '#ffffff'], [ball(.145, 2), V(0, .13, 0), '#48e0ff']], { glow: .7, bump: 0 });
  if (kind === 'tumorcell') return one([[shell(d => .95 * (1 + .12 * wob(d, 3, 1)), .9, .09, { nf: 48, nt: 30, cOut: '#c95480', cIn: '#4a1c3c', cRim: '#ff9ab4' }), null], [ball(.5, 3), V(0, 0, .05), '#7a5cf0']], { glow: .15, rim: '#ffc0d4', bump: .03 });
  // carbon atoms are gray and oxygen atoms red, so you can follow glucose (6 carbons) into pyruvate (3) and carbon dioxide (1)
  if (kind === 'glucose') return one(Array.from({ length: 6 }, (_, i) => [ball(.115, 2), V(Math.cos(i / 6 * 2 * PI) * .2, Math.sin(i / 6 * 2 * PI) * .2, 0), '#c3cfdd']), { glow: .55, bump: 0 });
  if (kind === 'pyruvate') return one([[ball(.115, 2), V(-.19, -.05, 0), '#c3cfdd'], [ball(.115, 2), V(0, .06, 0), '#c3cfdd'], [ball(.115, 2), V(.19, -.05, 0), '#c3cfdd']], { glow: .55, bump: 0 });
  if (kind === 'co2') return one([[ball(.1, 2), V(-.17, 0, 0), '#ff5b6e'], [ball(.115, 2), null, '#c3cfdd'], [ball(.1, 2), V(.17, 0, 0), '#ff5b6e']], { glow: .5, bump: 0 });
  if (kind === 'virus') { const g = [[ball(.27, 3), null, '#ff3b5c']]; for (let i = 0; i < 22; i++) { const t = Math.acos(1 - 2 * (i + .5) / 22), f = i * 2.4; g.push([ball(.065, 1), V(Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)).multiplyScalar(.29), '#ff8a9c']); } return one(g, { rim: '#ffd0d8', glow: .45, bump: 0 }); }
  if (kind === 'rna') { const p = []; for (let i = 0; i <= 12; i++) p.push(V((i / 12 - .5) * .9, Math.sin(i * 1.4) * .12, Math.cos(i) * .1)); return one([[tube(p, .05, 50, 7), null, '#ff4d6a']], { rim: '#ffd0d8', glow: .9, bump: 0 }); }
  if (kind === 'worn') return one([[new THREE.CapsuleGeometry(.34, .6, 8, 20), pose(V(0, 0, 0), euler(0, 0, 1.3)), '#8d8078']], { rim: '#ffc9a0', grain: 4, bump: .15, glow: .1 });
  if (kind === 'bubble') { const m = one([[ball(.42, 3), null, '#8fffe0']], { rim: '#ffffff', rimK: 1.4, rough: .1, bump: 0 }); Object.assign(m.material, { transparent: true, opacity: .3, depthWrite: false }); return m; }
  return one([[ball(.16, 2), null, '#c8f27a']], { glow: .7, bump: 0 });
}
export { THREE, V };

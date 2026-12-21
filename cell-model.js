// The 3D cell: builds every organelle as real geometry, so it can be turned,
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
// alpha is the half-angle of the opening (about 0 means a closed ball).
function shell(rad, alpha, thick, { axis = V(0, 0, 1), nf = 96, nt = 48, cOut = '#fff', cIn = '#fff', cRim = null } = {}) {
  const q = turnTo(axis), prof = [], co = new THREE.Color(cOut), ci = new THREE.Color(cIn), ck = new THREE.Color(cRim || cOut);
  const meanR = rad(V(1, 0, 0).applyQuaternion(q));
  for (let j = 0; j <= nt; j++) prof.push([PI + (alpha - PI) * j / nt, 0, co]);
  if (alpha > .05) {
    for (let k = 1; k < 7; k++) { const a = PI * k / 7; prof.push([alpha - thick / 2 * Math.sin(a) / meanR, -thick / 2 * (1 - Math.cos(a)), ck]); }
    for (let j = 0; j <= nt; j++) prof.push([alpha + (PI - alpha) * j / nt, -thick, ci]);
  }
  const pos = [], idx = [], col = [], d = V(0, 0, 0), n = prof.length;
  for (let i = 0; i < nf; i++) {
    const f = i / nf * 2 * PI;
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

// ---------- material: soft skin with grain, a glowing edge, and highlight / dim ----------
export function skin({ rough = .42, grain = 3, bump = .05, rim = '#9fd8ff', rimK = .55, glow = 0, metal = 0 } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal, side: THREE.DoubleSide });
  const u = m.userData.u = { uHi: { value: 0 }, uDim: { value: 0 }, uGlow: { value: glow }, uRim: { value: new THREE.Color(rim) }, uRimK: { value: rimK }, uGrain: { value: grain }, uBump: { value: bump } };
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
varying vec3 vObj;uniform float uHi,uDim,uGlow,uRimK,uGrain,uBump;uniform vec3 uRim;
float h31(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
uniform mat3 normalMatrix;float soft(vec3 p){return vn(p)*.7+vn(p*2.7)*.3;}
float grainAt(vec3 p){return vn(p)*.6+vn(p*2.7)*.28+vn(p*6.1)*.12;}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float gr=grainAt(vObj*uGrain);diffuseColor.rgb*=.72+.56*gr;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{vec3 q=vObj*uGrain;float e=.12,g0=soft(q);vec3 gd=vec3(soft(q+vec3(e,0,0)),soft(q+vec3(0,e,0)),soft(q+vec3(0,0,e)))-g0;
normal=normalize(normal-uBump*uGrain*normalMatrix*(gd/e));}`)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),2.6);
outgoingLight+=uRim*fr*uRimK*(1.+.5*uHi)+diffuseColor.rgb*(uGlow+.22*uHi);
outgoingLight*=mix(1.,.16,uDim);
#include <opaque_fragment>`);
  };
  return m;
}

// ---------- the cell ----------
export const CELL_R = V(11.5, 9.3, 8.8);
const OPEN = 1.12; // half-angle of the cut that lets you look inside
const cellRad = d => { const e = 1 / Math.hypot(d.x / CELL_R.x, d.y / CELL_R.y, d.z / CELL_R.z); return e * (1 + .035 * wob(d, 3.1, 1.3) + .012 * wob(d, 8, 4)); };
export const NUC = V(-2.7, .8, -1.2);
const NUC_R = 3.5, NUC_AXIS = V(.42, .16, 1).normalize(), NUC_OPEN = 1.02;

// lite: fewer small balls, for phones
export function buildCell(scene, lite = false) {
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

  // --- cell membrane: a two-layered skin, cut open ---
  const TH = .62;
  const memMat = skin({ rough: .55, grain: 2.4, bump: .16, rim: '#ffb98a', rimK: .5 });
  reg('membrane', new THREE.Mesh(shell(cellRad, OPEN, TH, { nf: 200, nt: 80, cOut: '#d8794e', cIn: '#4a2140', cRim: '#5b2a3c' }), memMat), { cast: false });
  const heads = [], tails = [];
  const onCell = (t, f, off) => { const d = V(Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)); return d.multiplyScalar(cellRad(d) + off); };
  const NH = 230;
  for (let i = 0; i < NH; i++) for (let k = 0; k < 2; k++) {
    const f = (i + k * .5) / NH * 2 * PI, t = OPEN - .012 + k * .022;
    const a = onCell(t, f, .06), b = onCell(t, f, -TH - .06), dir = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.clone().normalize());
    heads.push([a, null, rr(.95, 1.1), '#ffb27c'], [b, null, rr(.95, 1.1), '#ff9d86']);
    for (const s of [.27, .73]) tails.push([a.clone().addScaledVector(dir, s), q, 1, '#ffe2b8']);
  }
  // the outside is covered with the same round heads
  for (let i = 0; i < (lite ? 1300 : 2600); i++) { const t = OPEN + .04 + rnd() * .5, f = rnd() * 2 * PI; heads.push([onCell(t, f, .01), null, rr(.7, 1), rnd() < .5 ? '#f0935f' : '#e2814f']); }
  inst('membrane', ball(.135, 1), skin({ rough: .3, bump: 0, rim: '#ffd9b8', rimK: .5 }), heads, { cast: false });
  inst('membrane', new THREE.CylinderGeometry(.03, .03, .25, 5), skin({ bump: 0, rimK: .1 }), tails, { cast: false });
  // membrane proteins: gates and antennas
  const prot = [];
  for (let i = 0; i < 46; i++) {
    const f = i / 46 * 2 * PI + rr(-.05, .05), t = i % 2 ? OPEN + rr(.05, .1) : OPEN + rr(.12, .55), d = onCell(t, f, 0).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d);
    prot.push([onCell(t, f, -TH / 2), q, V(1, 1, 1).multiplyScalar(rr(.85, 1.15)), ['#b58cff', '#7fb8ff', '#ff7fa8'][i % 3]]);
  }
  const pg = join([[new THREE.CapsuleGeometry(.17, 1.0, 6, 10), V(.17, 0, 0)], [new THREE.CapsuleGeometry(.17, .9, 6, 10), V(-.17, .03, .06)], [new THREE.CapsuleGeometry(.15, .95, 6, 10), V(0, 0, -.2)], [ball(.13, 2), V(.2, .85, .05)], [ball(.1, 2), V(-.12, .82, .1)]]);
  inst('membrane', pg, skin({ rough: .35, bump: .03 }), prot, { cast: false });
  // faint outline of the half that was cut away
  const ghost = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true, uniforms: { k: { value: 1 } },
    vertexShader: 'varying vec3 n,v;varying float z;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);z=position.z;gl_Position=projectionMatrix*m;}',
    fragmentShader: 'uniform float k;varying vec3 n,v;varying float z;void main(){float f=pow(1.-abs(dot(n,v)),3.);gl_FragColor=vec4(vec3(1.,.62,.45)*f*.35*k*smoothstep(.3,.5,z),0.);}'
  }));
  ghost.scale.copy(CELL_R).multiplyScalar(1.01); ghost.userData.pick = false; group.add(ghost);

  // --- nucleus ---
  const nr = r => d => r * (1 + .018 * wob(d, 5, 2));
  const nucMat = skin({ rough: .38, grain: 2.2, bump: .08, rim: '#b9a4ff', rimK: .7 });
  const nucOpt = { axis: NUC_AXIS, nf: 100, nt: 40 };
  const outer = new THREE.Mesh(shell(nr(NUC_R), NUC_OPEN, .13, { ...nucOpt, cOut: '#7a5cf0', cIn: '#5e44c8', cRim: '#a48dff' }), nucMat);
  const inner = new THREE.Mesh(shell(nr(NUC_R - .26), NUC_OPEN + .012, .13, { ...nucOpt, cOut: '#6b4fe0', cIn: '#2c1d6e', cRim: '#8f77ff' }), nucMat);
  for (const m of [outer, inner]) { m.position.copy(NUC); reg('nucleus', m); }
  const pores = [], nq = turnTo(NUC_AXIS), NP = 210;
  for (let i = 0; i < NP; i++) {
    const z = 1 - 2 * (i + .5) / NP, t = Math.acos(z), f = i * 2.39996; if (t < NUC_OPEN + .1) continue;
    const d = V(Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)).applyQuaternion(nq), q = turnTo(d);
    pores.push([d.clone().multiplyScalar(nr(NUC_R)(d) + .01).add(NUC), q, 1, '#c9b8ff'], [d.clone().multiplyScalar(nr(NUC_R)(d) - .4).add(NUC), q, 1, '#8f78f2']);
  }
  const poreGeo = join([[new THREE.TorusGeometry(.13, .05, 6, 14)], [new THREE.CircleGeometry(.1, 14), null, '#140a3a']]);
  inst('pores', poreGeo, skin({ rough: .3, bump: 0, rim: '#d8ccff', rimK: .6 }), pores, { cast: false });
  // DNA: tangled threads
  const dna = [], cols = ['#6f8bff', '#8a6cff', '#b06cff', '#5fa8ff', '#d06cf0'];
  for (let i = 0; i < 26; i++) {
    const pts = []; let p = V(rr(-1, 1), rr(-1, 1), rr(-1, 1)).normalize().multiplyScalar(rr(.8, 2.5)), v = V(rr(-1, 1), rr(-1, 1), rr(-1, 1)).normalize();
    for (let k = 0; k < 15; k++) { pts.push(p.clone()); v.add(V(rr(-1, 1), rr(-1, 1), rr(-1, 1)).multiplyScalar(.9)).normalize(); p = p.clone().addScaledVector(v, .48); if (p.length() > 2.6) { p.setLength(2.6); v.addScaledVector(p, -.5).normalize(); } const c = p.dot(NUC_AXIS); if (c > 1.75) p.addScaledVector(NUC_AXIS, 1.75 - c); }
    dna.push([tube(pts, .095, 110, 7), null, cols[i % 5]]);
  }
  const dnaM = new THREE.Mesh(join(dna), skin({ rough: .35, grain: 9, bump: .05, rim: '#c4d0ff', rimK: .6, glow: .12 })); dnaM.position.copy(NUC); reg('dna', dnaM);
  const nlPos = NUC.clone().add(V(.75, -.5, .95));
  const nl = new THREE.Mesh(shell(d => 1.08 * (1 + .09 * wob(d, 4.5, 3) + .04 * wob(d, 11, 1)), .001, .1, { nf: 64, nt: 40, cOut: '#ff7fc0' }), skin({ rough: .5, grain: 5, bump: .14, rim: '#ffc0e4', rimK: .7, glow: .1 }));
  nl.position.copy(nlPos); reg('nucleolus', nl);

  // --- rough ER: folded sheets around the nucleus, dotted with ribosomes ---
  const er = [], ribo = [], erRim = [];
  for (let i = 0; i < 5; i++) {
    const R = 4.2 + i * .6, fc = -1.45 + i * .06, fw = 1.72 - i * .2, t0 = 1.02 + i * .015, t1 = 2.0 - i * .1;
    const at = (u, v, off = 0) => {
      const f = fc + u * fw, tA = t0 + .05 * Math.sin(f * 7 + i * 2), t = tA + (t1 - tA) * (v + 1) / 2;
      const n = V(Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t));
      const r = R + .13 * Math.sin(f * 6 + i * .5) + .08 * Math.sin(t * 7 + f * 3) + off;
      return { p: n.clone().multiplyScalar(r).add(NUC), n };
    };
    er.push([sheet(at, .15, 130, 22), null, ['#3f8fe6', '#3a86dd', '#357dd4', '#3176cc', '#2d6fc4'][i]]);
    for (let k = 0; k < (lite ? 170 : 330); k++) { const s = rnd() < .5 ? 1 : -1, { p } = at(rr(-.98, .98), rr(-.97, .95), s * .2); ribo.push([p, euler(rr(0, 6), rr(0, 6), 0), 1, '#ffd98a']); }
    for (let k = 0; k < 62; k++) { const { p } = at(-.98 + 1.96 * k / 61, -1, rr(-.07, .07)); p.z += .06; erRim.push([p, euler(rr(0, 6), rr(0, 6), 0), 1, '#ffe3a6']); }
  }
  for (const f of [-2.6, -1.9, -1.1, -.4]) { const d = V(Math.sin(1.3) * Math.cos(f), Math.sin(1.3) * Math.sin(f), Math.cos(1.3)); er.push([tube([d.clone().multiplyScalar(3.42).add(NUC), d.clone().multiplyScalar(3.8).add(NUC), d.clone().multiplyScalar(4.2).add(NUC)], .16, 8, 10), null, '#4f86ea']); }
  reg('rough-er', new THREE.Mesh(join(er), skin({ rough: .36, grain: 2.6, bump: .05, rim: '#a8e0ff', rimK: .6 })));

  // --- free ribosomes ---
  const inCell = (k = .86) => { for (;;) { const p = V(rr(-1, 1), rr(-1, 1), rr(-1, .32)); if (p.length() < k && p.length() > .2) { p.multiply(CELL_R); if (p.distanceTo(NUC) > 4) return p; } } };
  const free = []; for (let i = 0; i < 420; i++) free.push([inCell(), euler(rr(0, 6), rr(0, 6), 0), 1.05, '#ffcf73']);
  const riboGeo = join([[new THREE.SphereGeometry(.085, 8, 6), V(0, .03, 0)], [new THREE.SphereGeometry(.06, 6, 4), V(0, -.075, 0), '#f0a860']]);
  const riboMat = skin({ rough: .4, bump: 0, rim: '#fff0c8', rimK: .35, glow: .08 });
  inst('ribosomes', riboGeo, riboMat, [...ribo, ...erRim, ...free], { cast: false });

  // --- smooth ER: a net of tubes ---
  const ser = [], node = {}, SC = V(4.1, -4.7, -.5);
  for (let x = 0; x < 5; x++) for (let y = 0; y < 4; y++) for (let z = 0; z < 2; z++) node[[x, y, z]] = V(SC.x + (x - 2) * 1.02 + rr(-.27, .27) + (y - 1.5) * .15, SC.y + (y - 1.5) * .95 + rr(-.25, .25) + (x - 2) * .16, SC.z + (z - .5) * 1.25 + rr(-.25, .25));
  const link = (a, b) => { if (!a || !b) return; const m = a.clone().lerp(b, .5).add(V(rr(-.2, .2), rr(-.2, .2), rr(-.2, .2))); ser.push([tube([a, m, b], .175, 10, 9)]); };
  for (const k in node) { const [x, y, z] = k.split(',').map(Number); ser.push([ball(.235, 2), node[k]]); if (rnd() < .85) link(node[k], node[[x + 1, y, z]]); if (rnd() < .8) link(node[k], node[[x, y + 1, z]]); if (rnd() < .6) link(node[k], node[[x, y, z + 1]]); }
  link(node[[0, 1, 0]], V(.9, -4.6, -.7)); link(node[[0, 2, 0]], V(1.1, -3.6, -.6));
  reg('smooth-er', new THREE.Mesh(join(ser.map(([g, m]) => [g, m, '#27b7c4'])), skin({ rough: .3, grain: 3, bump: .04, rim: '#b8fff6', rimK: .6 })));

  // --- Golgi apparatus: a stack of bent sacs ---
  const GC = V(5.3, 1.3, .1), gq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-.3, .954, 0), V(0, 0, 1), V(.954, .3, 0)));
  const gol = [], gcol = ['#ffb14a', '#ffbd55', '#ffc961', '#ffd36e', '#ffdc80', '#ffe596'];
  for (let i = 0; i < 6; i++) {
    const w = [1.75, 2.15, 2.3, 2.2, 1.95, 1.55][i];
    gol.push([sac(w, w * .62, .085, .1, -.75 + .05 * i, .06), pose(V((i - 2.5) * .42, 0, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), V(.954, .3, 0))).add(GC).add(V(.35, .1, 0)), gq), gcol[i]]);
  }
  reg('golgi', new THREE.Mesh(join(gol), skin({ rough: .34, grain: 2.6, bump: .05, rim: '#fff0c0', rimK: .5 })));

  // --- vesicles ---
  const ves = [], vcol = ['#45d6b5', '#3cc7c0', '#62e0b0'];
  for (let i = 0; i < 44; i++) { const a = rr(0, 2 * PI), q = rr(1.9, 2.9); ves.push([V(GC.x + Math.cos(a) * q * .85, GC.y + Math.sin(a) * q, GC.z + rr(-1.1, 1.2)), null, rr(.14, .3), vcol[i % 3]]); }
  for (let i = 0; i < 34; i++) ves.push([inCell(.88), null, rr(.14, .32), vcol[i % 3]]);
  for (let i = 0; i < 9; i++) { const f = -.5 + i * .13; ves.push([onCell(OPEN + .06 + rr(0, .25), f, -TH - .35), null, rr(.22, .3), vcol[i % 3]]); }
  const vesMat = skin({ rough: .18, grain: 2, bump: .02, rim: '#d0fff0', rimK: .85 });
  inst('vesicles', ball(1, 3), vesMat, ves);

  // --- mitochondria: some whole, some cut open to show the folds ---
  const mitoMat = skin({ rough: .42, grain: 3.2, bump: .09, rim: '#ffc79a', rimK: .5 }), MITO = [
    [V(4.4, 5.3, .5), -.32, 1.12, 1], [V(-6.3, 5.5, .2), .5, 1.08, 1], [V(-.6, 6.5, -1.2), .06, .95, 0], [V(8.6, -2.0, .2), 1.25, 1, 1],
    [V(.1, -7.3, -.2), .1, .86, 1], [V(8.3, 4.1, -1.8), -.8, .85, 0], [V(3.1, -1.6, -2.6), .5, .95, 0], [V(-8.8, 1.7, -1.6), 1.45, .85, 0]];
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
  for (const [p, r, cut] of [[V(2.3, 3.5, 1.1), .72, 1], [V(-8.9, -1.0, .4), .55, 0], [V(7.4, -4.7, .7), .68, 1], [V(1.9, 7.2, .2), .55, 0], [V(-4.0, -6.9, .6), .52, 0]]) {
    const g = [[shell(d => r * (1 + .03 * wob(d, 6, p.y)), cut ? 1.15 : .001, .09, { axis: V(-.1, .1, 1), nf: 56, nt: 30, cOut: '#6fbf3a', cIn: '#28511c', cRim: '#b4f070' })]];
    if (cut) for (let i = 0; i < 26; i++) { const d = V(rr(-1, 1), rr(-1, 1), rr(-1, .35)).multiplyScalar(r * .55); g.push([ball(rr(.05, .13), 1), d, ['#c8f27a', '#e0c060', '#8fd858', '#d88a5a'][i % 4]]); }
    const m = new THREE.Mesh(join(g), lysMat); m.position.copy(p); reg('lysosomes', m);
  }
  const perMat = skin({ rough: .28, grain: 3, bump: .04, rim: '#ffd0f0', rimK: .6 });
  for (const [p, r, cut] of [[V(-3.6, 7.2, .5), .5, 1], [V(2.7, -2.3, 1.5), .5, 1], [V(8.9, 1.3, 1.0), .46, 0], [V(-6.9, -4.6, 1.2), .44, 0]]) {
    const g = [[shell(() => r, cut ? 1.15 : .001, .07, { axis: V(-.1, .1, 1), nf: 48, nt: 26, cOut: '#d0559c', cIn: '#5a1f49', cRim: '#ff9fd0' })]];
    if (cut) g.push([new THREE.BoxGeometry(r * .7, r * .55, r * .6), pose(V(0, 0, 0), euler(.5, .6, .2)), '#ffd6ee']);
    const m = new THREE.Mesh(join(g), perMat); m.position.copy(p); reg('peroxisomes', m);
  }

  // --- centrioles: two barrels of nine triplet tubes ---
  const CEN = V(2.35, .55, 1.5), cg = [];
  for (const [q, o] of [[euler(.95, 0, -.3), V(-.05, .5, 0)], [euler(.2, .75, 1.45), V(.1, -.42, .05)]]) for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) {
    const a = i / 9 * 2 * PI + k * .2, rad = .3 + k * .062; cg.push([new THREE.CylinderGeometry(.043, .043, .95, 8), new THREE.Matrix4().multiplyMatrices(pose(o, q), pose(V(Math.cos(a) * rad, 0, Math.sin(a) * rad))), k ? '#e8f2ff' : '#bcd4ff']);
  }
  const cen = new THREE.Mesh(join(cg), skin({ rough: .3, grain: 6, bump: .02, rim: '#ffffff', rimK: .5, glow: .06 })); cen.position.copy(CEN); reg('centrioles', cen);

  // --- cytoskeleton ---
  const mts = [], sk = [];
  for (let i = 0; i < 26; i++) {
    const f = i / 26 * 2 * PI + rr(-.08, .08), end = onCell(OPEN + rr(.12, .75), f, -TH - .15), start = CEN.clone().add(V(Math.cos(f) * .55, Math.sin(f) * .55, -.25));
    const m = start.clone().lerp(end, .5).add(V(rr(-.6, .6), rr(-.6, .6), rr(-1.1, -.1)));
    // go behind the nucleus instead of through it
    const away = m.clone().sub(NUC); if (away.length() < 4.1 || (f > 2.2 && f < 4.2)) m.copy(NUC).add(V(Math.cos(f) * .8, Math.sin(f) * 2.4, -4.2));
    const c = new THREE.CatmullRomCurve3([start, start.clone().lerp(m, .5).add(V(0, 0, away.length() < 4.1 ? -1.4 : 0)), m, end]); mts.push(c); sk.push([new THREE.TubeGeometry(c, 40, .042, 6), null, '#c9e88a']);
  }
  for (let i = 0; i < 150; i++) { // actin mesh under the membrane
    const f = rr(0, 2 * PI), t = OPEN + rr(.03, .5), a = onCell(t, f, -TH - .1), b = onCell(t + rr(-.16, .2), f + rr(-.22, .22), -TH - .1); sk.push([new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, .024, 5), null, '#ff8f9c']);
  }
  for (let i = 0; i < 12; i++) { // intermediate filaments
    const f = i / 12 * 2 * PI + .2, a = NUC.clone().add(V(Math.cos(f) * 3.3, Math.sin(f) * 3.3, -1.6)), b = onCell(OPEN + .55, f, -TH - .1), pts = [];
    for (let k = 0; k <= 6; k++) pts.push(a.clone().lerp(b, k / 6).add(V(Math.sin(k * 2.2 + i) * .25, Math.cos(k * 1.9 + i) * .25, -.3 * Math.sin(k / 6 * PI)))); sk.push([tube(pts, .06, 40, 6), null, '#9a86d8']);
  }
  reg('cytoskeleton', new THREE.Mesh(join(sk), skin({ rough: .4, grain: 6, bump: .01, rim: '#f2ffd0', rimK: .35 })), { cast: false });

  // --- vesicles riding the microtubules ---
  const riders = new THREE.InstancedMesh((() => { const g = ball(1, 2); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); return g; })(), vesMat, 30);
  const ride = []; for (let i = 0; i < 30; i++) { ride.push({ c: mts[i % mts.length], ph: rnd(), v: rr(.025, .05) * (i % 3 ? 1 : -1), s: rr(.12, .2) }); riders.setColorAt(i, new THREE.Color(vcol[i % 3])); }
  riders.frustumCulled = false; reg('vesicles', riders, { cast: false, pick: false });

  // --- cytoplasm: drifting molecules ---
  const NM = 1500, mp = new Float32Array(NM * 3), mc = new Float32Array(NM * 3), ms = new Float32Array(NM), c = new THREE.Color();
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
    ride.forEach((r, i) => { const u = (((r.ph + t * r.v) % 1) + 1) % 1; riders.setMatrixAt(i, M4.compose(r.c.getPoint(.04 + .92 * u).add(V(0, 0, .16)), Q.identity(), V(r.s, r.s, r.s).multiplyScalar(smooth(0, .06, u) * smooth(1, .94, u) + .001))); });
    riders.instanceMatrix.needsUpdate = true;
  }
  return { group, parts, animate, molMat, ghost, at: { NUC, CEN, GC, SC, nucleolus: nlPos, track: mts[24].getPoint(.6), onCell, OPEN, MITO } };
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
  if (kind === 'co2') return one([[ball(.1, 2), V(-.14, 0, 0), '#9fb4cc'], [ball(.1, 2), null, '#5d6f86'], [ball(.1, 2), V(.14, 0, 0), '#9fb4cc']], { glow: .4, bump: 0 });
  if (kind === 'virus') { const g = [[ball(.27, 3), null, '#ff3b5c']]; for (let i = 0; i < 22; i++) { const t = Math.acos(1 - 2 * (i + .5) / 22), f = i * 2.4; g.push([ball(.065, 1), V(Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)).multiplyScalar(.29), '#ff8a9c']); } return one(g, { rim: '#ffd0d8', glow: .45, bump: 0 }); }
  if (kind === 'rna') { const p = []; for (let i = 0; i <= 12; i++) p.push(V((i / 12 - .5) * .9, Math.sin(i * 1.4) * .12, Math.cos(i) * .1)); return one([[tube(p, .05, 50, 7), null, '#ff4d6a']], { rim: '#ffd0d8', glow: .9, bump: 0 }); }
  if (kind === 'worn') return one([[new THREE.CapsuleGeometry(.34, .6, 8, 20), pose(V(0, 0, 0), euler(0, 0, 1.3)), '#8d8078']], { rim: '#ffc9a0', grain: 4, bump: .15, glow: .1 });
  if (kind === 'bubble') { const m = one([[ball(.42, 3), null, '#8fffe0']], { rim: '#ffffff', rimK: 1.4, rough: .1, bump: 0 }); Object.assign(m.material, { transparent: true, opacity: .3, depthWrite: false }); return m; }
  return one([[ball(.16, 2), null, '#c8f27a']], { glow: .7, bump: 0 });
}
export { THREE, V };

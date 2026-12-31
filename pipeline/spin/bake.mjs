// Makes spin-body.bin, the 3D body that index.html shows while it is being turned.
//   npm i @gltf-transform/core @gltf-transform/extensions meshoptimizer
//   node bake.mjs anatomy-male.glb ../../data.json ../../spin-body.bin [vessels.json]
// vessels.json holds the blood vessels in 3D. ../vessels.py draws the flat picture from it.
// Same source and same units as the flat map (see ../README.md): x = 200 + X*560, y = 970 - Y*560,
// and z = Z*560 toward the viewer, so the 3D body covers the flat one exactly when it faces front.
import fs from 'fs'; import zlib from 'zlib';
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
const [src, dataFile, out, vesselsOut] = process.argv.slice(2);
await MeshoptDecoder.ready; await MeshoptSimplifier.ready; await MeshoptEncoder.ready;
const Q = 32; // steps per map unit
const DATA = JSON.parse(fs.readFileSync(dataFile));
const doc = await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder }).read(src);

// ---- read every structure the map knows, in map units, with doubled points joined ----
const full = {};
// The model has hundreds of small vessels, too many to read. Only the main ones are drawn, as smooth
// tubes along the routes the blood follows, up to the base of the skull: [route, width at the heart, width at the end].
// The other vessel meshes are read for their depth and then left out.
const MAIN = {
  veins_arm: [['ven_hand', 4.6, 2.2]], veins_leg: [['ven_foot', 5.4, 2.4]], arteries_arm: [['art_hand', 4.4, 2]], arteries_leg: [['art_foot', 5.2, 2.2]],
  jugular: [['ven_head', 4, 2.2]], carotid: [['art_head', 3.8, 2]], veins_kidney: [['ven_kidney', 3.6, 2.8]], arteries_kidney: [['art_kidney', 3.4, 2.6]],
};
const VESSEL = /^(arteries|veins|carotid)_/, isVessel = k => VESSEL.test(k) && k !== 'coronary_arteries';
for (const node of doc.getRoot().listNodes()) {
  const mesh = node.getMesh(), k = node.getName(); if (!mesh || !(DATA.outlines[k] || isVessel(k))) continue;
  const m = node.getWorldMatrix(), pos = [], idx = [], seen = new Map();
  for (const p of mesh.listPrimitives()) {
    const P = p.getAttribute('POSITION'), I = p.getIndices(), map = [], v = [];
    for (let i = 0; i < P.getCount(); i++) {
      P.getElement(i, v); const [a, b, c] = v;
      const q = [200 + (m[0] * a + m[4] * b + m[8] * c + m[12]) * 560, 970 - (m[1] * a + m[5] * b + m[9] * c + m[13]) * 560, (m[2] * a + m[6] * b + m[10] * c + m[14]) * 560];
      const id = q.map(x => Math.round(x * 64)).join(); let j = seen.get(id);
      if (j === undefined) { j = pos.length / 3; seen.set(id, j); pos.push(...q); } map.push(j);
    }
    // flipping y turns the triangles inside out, so two corners swap
    for (let i = 0; i < I.getCount(); i += 3) { const [a, b, c] = [0, 2, 1].map(o => map[I.getScalar(i + o)]); if (a !== b && b !== c && a !== c) idx.push(a, b, c); }
  }
  // keep the lung vessels, not the far-off scraps that come with them
  if (k === 'pulmonary_vessels') for (let i = idx.length - 3; i >= 0; i -= 3) if (idx.slice(i, i + 3).some(j => pos[j * 3 + 1] < 180 || pos[j * 3 + 1] > 300)) idx.splice(i, 3);
  full[k] = { pos: new Float32Array(pos), idx: new Uint32Array(idx) };
}
const missing = Object.keys(DATA.outlines).filter(k => !full[k]); if (missing.length) console.log('no mesh for', missing);

// ---- fewer triangles ----
const cap = { skin: 26000, brain: 14000, skull: 9000, liver: 5000, heart: 7000, teeth: 3500, spine_thoracic: 7000, ribs_l: 8000, ribs_r: 8000, back_muscles_l: 7000, back_muscles_r: 7000, cranial_nerves: 3000 };
const meshes = [];
function add(k, pos, idx, extra = {}) {
  const [remap, n] = MeshoptEncoder.reorderMesh(idx = idx.slice(), true, false); const P = new Int16Array(n * 3);
  for (let i = 0; i < remap.length; i++) if (remap[i] !== 0xffffffff) for (let c = 0; c < 3; c++) P[remap[i] * 3 + c] = Math.round(pos[i * 3 + c] * Q);
  if (n > 65535) throw k + ' is too big';
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i++) { lo[i % 3] = Math.min(lo[i % 3], P[i]); hi[i % 3] = Math.max(hi[i % 3], P[i]); }
  meshes.push({ k, g: DATA.outlines[k]?.g, n, t: idx.length, c: lo.map((a, i) => Math.round((a + hi[i]) / 2 / Q)), ...extra, P, I: idx });
}
for (const [k, { pos, idx }] of Object.entries(full)) {
  if (k === 'spinal_cord' || isVessel(k)) continue; // made below
  const scale = MeshoptSimplifier.getScale(pos, 3), g = DATA.outlines[k].g;
  const target = Math.min(idx.length, (cap[k] || 4000) * 3), err = (g === 'circulatory' ? .3 : .35) / scale;
  if (idx.length <= 4500) { add(k, pos, idx); continue; } // already simple; thin tubes would fall apart
  // down to the allowed error, then on to the cap if that is still too many
  let [r] = MeshoptSimplifier.simplify(idx, pos, 3, 0, err); if (r.length > target) [r] = MeshoptSimplifier.simplify(idx, pos, 3, target, 1);
  add(k, pos, r);
}

// ---- tubes and beads for what the model lacks: nerves outside the skull and lymph nodes ----
const V = { sub: (a, b) => a.map((x, i) => x - b[i]), add: (a, b, s = 1) => a.map((x, i) => x + b[i] * s), len: a => Math.hypot(...a), unit: a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] };
function smooth(p, step = 5) {
  const o = [], at = i => p[Math.max(0, Math.min(p.length - 1, i))];
  for (let i = 0; i < p.length - 1; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], n = Math.max(1, Math.round(V.len(V.sub(c, b)) / step));
    for (let j = 0; j < n; j++) { const t = j / n; o.push(b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); } }
  o.push(p.at(-1)); return o;
}
// w is one width, or [start, end]
function tubes(lines, N = 5) {
  const pos = [], idx = [];
  for (const [w, pts] of lines) { const s = smooth(pts), base = pos.length / 3;
    s.forEach((p, i) => { const W = (w.length ? w[0] + (w[1] - w[0]) * i / (s.length - 1) : w) / 2; const d = V.unit(V.sub(s[Math.min(s.length - 1, i + 1)], s[Math.max(0, i - 1)])), u = V.unit(V.cross(d, Math.abs(d[2]) > .8 ? [1, 0, 0] : [0, 0, 1])), v = V.cross(d, u);
      for (let j = 0; j < N; j++) { const a = j / N * 2 * Math.PI; pos.push(...V.add(V.add(p, u, Math.cos(a) * W), v, Math.sin(a) * W)); }
      if (i) for (let j = 0; j < N; j++) { const a = base + (i - 1) * N + j, b = base + (i - 1) * N + (j + 1) % N; idx.push(a, b, a + N, b, b + N, a + N); } }); }
  return [new Float32Array(pos), new Uint32Array(idx)];
}
function beads(list, r) {
  const pos = [], idx = [];
  for (const c of list) { const b = pos.length / 3; for (let i = 0; i <= 5; i++) for (let j = 0; j < 8; j++) { const a = i / 5 * Math.PI, f = j / 8 * 2 * Math.PI; pos.push(c[0] + r * Math.sin(a) * Math.cos(f), c[1] - r * Math.cos(a), c[2] + r * Math.sin(a) * Math.sin(f)); }
    for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) { const a = b + i * 8 + j, q = b + i * 8 + (j + 1) % 8; idx.push(a, q, a + 8, q, q + 8, a + 8); } }
  return [new Float32Array(pos), new Uint32Array(idx)];
}

// depth of the nearest listed structures around a point of the flat map
const cloud = {};
function depth(keys, x, y, pick = 'mid') {
  const id = keys.join(); cloud[id] ||= keys.flatMap(k => { const p = full[k].pos, a = []; for (let i = 0; i < p.length; i += 3) a.push([p[i], p[i + 1], p[i + 2]]); return a; });
  let near = [], best = null, bd = 1e9; for (const p of cloud[id]) { const d = Math.hypot(p[0] - x, p[1] - y); if (d < 5) near.push(p[2]); if (d < bd) { bd = d; best = p; } }
  if (!near.length) near = [best[2]]; near.sort((a, b) => a - b);
  return pick === 'back' ? near[0] : pick === 'front' ? near.at(-1) : near[near.length >> 1];
}
const box = k => { const p = full[k].pos, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < p.length; i++) { lo[i % 3] = Math.min(lo[i % 3], p[i]); hi[i % 3] = Math.max(hi[i % 3], p[i]); } return { lo, hi }; };

// The model's spinal cord is only a stub in the neck, so a new one runs down the canal of the spine
// (the gap between the front and the back of each bone) and ends near the first lumbar bone.
const canal = []; { const pts = ['spine_cervical', 'spine_thoracic', 'spine_lumbar'].flatMap(k => { const p = full[k].pos, a = []; for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i] - 200) < 2.5) a.push([p[i + 1], p[i + 2]]); return a; });
  for (let y = 130; y < 400; y += 5) { const z = pts.filter(p => Math.abs(p[0] - y) < 5).map(p => p[1]).sort((a, b) => a - b); let g = 0, m = null; for (let i = 1; i < z.length; i++) if (z[i] - z[i - 1] > g && z[i] - z[0] > 6) { g = z[i] - z[i - 1]; m = (z[i] + z[i - 1]) / 2; } if (g > 4) canal.push([y, m]); } }
const cordZ = y => { let s = 0, w = 0; for (const [q, z] of canal) { const d = Math.exp(-(((q - y) / 14) ** 2)) + 1e-9; s += z * d; w += d; } return s / w; };
const stem = full.brainstem.pos; let low = [0, 0, 0]; for (let i = 0; i < stem.length; i += 3) if (stem[i + 1] > low[1]) low = [200, stem[i + 1], stem[i + 2]];
const sides = ['l', 'r'], cordEnd = 338;
{ const line = [[low[0], low[1] - 3, low[2]]]; for (let y = Math.max(low[1] + 14, 124); y <= cordEnd; y += 12) line.push([200, y, cordZ(y)]); add('spinal_cord', ...tubes([[5.5, line]])); console.log('cord', line.map(p => p.map(Math.round).join()).join(' ')); }
const nerves = [], routes = {};
for (const d of [-4, -2, 0, 2, 4]) nerves.push([.9, [[200 + d * .3, cordEnd - 4, cordZ(cordEnd)], [200 + d * .7, 370, cordZ(370)], [200 + d, 410, cordZ(400)], [200 + d * 1.2, 430, cordZ(400)]]]); // the bundle below the cord
const R = DATA.routes, thin = (p, n) => p.filter((_, i) => i % n === 0 || i === p.length - 1);
for (const s of sides) {
  const m = s === 'l' ? 1 : -1, arm = ['arteries_arm_' + s, 'forearm_' + s, 'humerus_' + s];
  // arm: out of the neck, then beside the artery to the hand
  const a = R['nrv_hand_' + s].filter(p => (p[0] - 200) * m > 70), path = [...[150, 160, 172].slice(1, 2).map(y => [200, y, cordZ(y)]), ...thin(a, 5).map(([x, y]) => [x, y, depth(arm, x, y)])];
  nerves.push([1.9, path]); routes['nrv_hand_' + s] = path;
  for (const y of [146, 154, 170, 180]) nerves.push([1.1, [[200, y, cordZ(y)], [200 + m * 28, (y + path[1][1]) / 2, (cordZ(y) + path[1][2]) / 2], path[1]]]);
  // leg: the sciatic nerve runs down the BACK of the thigh, then behind the knee and shin
  const f = box('femur_' + s), sh = box('lower_leg_' + s), fx = y => { const p = full['femur_' + s].pos; let q = 0, n = 0, z = 1e9; for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i + 1] - y) < 9) { q += p[i]; n++; z = Math.min(z, p[i + 2]); } return [q / n, z]; };
  const L = [[200 + m * 6, 415, cordZ(400) - 2], [200 + m * 26, 462, depth(['pelvis'], 200 + m * 26, 462, 'back') + 2]];
  for (let y = f.lo[1] + 55; y < f.hi[1] - 6; y += 28) { const [x, z] = fx(y); L.push([x - m * 3, y, z - 9]); }
  const knee = L.at(-1), sx = (sh.lo[0] + sh.hi[0]) / 2;
  const back = y => { const p = full['lower_leg_' + s].pos; let z = 1e9; for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i + 1] - y) < 9) z = Math.min(z, p[i + 2]); return z; };
  for (let y = sh.lo[1] + 25; y < sh.hi[1] - 12; y += 32) L.push([sx - m * 2, y, back(y) - 4]);
  const ankle = L.at(-1), foot = box('foot_' + s); L.push([sx - m * 5, foot.hi[1] - 14, (ankle[2] + foot.lo[2]) / 2 + 6], [(foot.lo[0] + foot.hi[0]) / 2, foot.hi[1] - 6, (foot.lo[2] + foot.hi[2]) / 2]);
  add('sciatic_' + s, ...tubes([[3, L]]), { g: 'nervous' }); routes['nrv_foot_' + s] = L;
  for (const y of [392, 402]) nerves.push([1.3, [[200, y, cordZ(y)], [200 + m * 12, y + 26, (cordZ(400) + L[1][2]) / 2], L[1]]]);
  // the branch round the outside of the knee, and the femoral nerve down the front of the thigh
  nerves.push([1.5, [knee, [sx + m * 12, sh.lo[1] + 22, back(sh.lo[1] + 22) + 4], [sx + m * 10, sh.lo[1] + 80, back(sh.lo[1] + 80) + 12], [sx + m * 5, sh.hi[1] - 20, back(sh.hi[1] - 20) + 14], [sx + m * 6, foot.hi[1] - 12, (foot.lo[2] + foot.hi[2]) / 2 + 14]]]);
  nerves.push([1.7, [[200, 372, cordZ(372)], [200 + m * 28, 420, cordZ(372) + 22], ...[470, 520, 580, 640].map(y => [200 + m * (y < 500 ? 42 : 48), y, depth(['quadriceps_' + s, 'iliopsoas_' + s], 200 + m * 45, y) + 2])]]);
  // a nerve under every other rib, traced round the outside of the chest
  const rp = full['ribs_' + s].pos, zs = box('ribs_' + s), zc = (zs.lo[2] + zs.hi[2]) / 2;
  for (let i = 0; i < 11; i += 2) { const y0 = 190 + i * 12.6, line = [[200, y0 - 6, cordZ(y0 - 6)]];
    for (let q = 0; q <= 8; q++) { const a = -Math.PI / 2 * .8 + q / 8 * (i > 8 ? 1.5 : 2.4), y = y0 + 22 * Math.sin(q / 8 * Math.PI * .6); let r = 0;
      for (let j = 0; j < rp.length; j += 3) { const dx = (rp[j] - 200) * m, dz = rp[j + 2] - zc; if (Math.abs(rp[j + 1] - y) < 7 && Math.abs(Math.atan2(dz, dx) - a) < .1) r = Math.max(r, Math.hypot(dx, dz)); }
      if (r) line.push([200 + m * Math.cos(a) * (r - 1), y, zc + Math.sin(a) * (r - 1)]); }
    nerves.push([1, line]); }
}
add('~nerves', ...tubes(nerves), { g: 'nervous' });
const NODES = [[186,140],[214,140],[180,150],[220,150],[152,214],[248,214],[146,222],[254,222],[200,395],[192,405],[208,402],[168,500],[232,500],[162,508],[238,508],[190,206],[210,208]];
const around = ['veins_arm_l', 'veins_arm_r', 'veins_leg_l', 'veins_leg_r', 'veins_abdomen', 'veins_thorax', 'veins_pelvis', 'neck_muscles_l', 'neck_muscles_r'];
add('~nodes', ...beads(NODES.map(([x, y]) => [x, y, depth(around, x, y)]), 2.6), { g: 'lymphatic' });

// ---- depth for every route, so blood, air, food and signals still flow while the body turns ----
const V_ = ['vena_cava_inferior', 'vena_cava_superior', 'veins_abdomen', 'veins_thorax', 'veins_arm_l', 'veins_arm_r', 'veins_leg_l', 'veins_leg_r', 'veins_pelvis', 'arteries_head'], A_ = ['aorta', 'arteries_abdomen', 'arteries_thorax', 'arteries_head', 'arteries_arm_l', 'arteries_arm_r', 'arteries_leg_l', 'arteries_leg_r', 'arteries_pelvis', 'carotid_l', 'carotid_r'];
const by = [[/^art/, A_], [/^(ven|lym|hrm|imm|mar|nutri)/, V_], [/^pul/, ['pulmonary_vessels', 'heart']], [/^air_tr/, ['pharynx', 'larynx', 'trachea']], [/^air/, ['bronchi', 'lung_l', 'lung_r', 'trachea']], [/^food_eso/, ['pharynx', 'esophagus']], [/^food_st/, ['stomach', 'esophagus']], [/^food_si/, ['small_intestine']], [/^food_c/, ['colon', 'appendix']], [/^uri/, ['ureter_l', 'ureter_r', 'kidney_l', 'kidney_r', 'bladder']], [/^nrv_(eye|tongue)/, ['cranial_nerves', 'eye_l', 'eye_r', 'tongue', 'brain']], [/^nrv_vagus/, ['esophagus', 'pharynx', 'stomach', 'brainstem']], [/^nrv_spine/, null]];
const r1 = v => Math.round(v * 10) / 10;
for (const [k, p] of Object.entries(R)) {
  if (routes[k]) { routes[k] = smooth(routes[k], 8).map(q => q.map(r1)); continue; }
  const keys = by.find(([r]) => r.test(k))?.[1];
  if (keys === null) { routes[k] = p.map(([x, y]) => [x, y, r1(y < 120 ? low[2] : cordZ(y))]); continue; }
  if (!keys) { console.log('route without depth', k); continue; }
  const z = p.map(([x, y]) => depth(keys, x, y));
  const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  routes[k] = p.map(([x, y], i) => { let s = 0, w = 0; for (let j = 0; j < p.length; j++) { const d = Math.exp(-(((L[j] - L[i]) / 12) ** 2)); s += z[j] * d; w += d; } return [r1(x), r1(y), r1(s / w)]; });
}

// ---- the main blood vessels ----
const even = (p, n = 14) => { const o = [p[0]]; for (const q of p) if (Math.hypot(...q.map((v, i) => v - o.at(-1)[i])) >= n) o.push(q); o.push(p.at(-1)); // points n apart, then averaged so a tube has no kinks
  return o.map((q, i) => i && i < o.length - 1 ? q.map((v, c) => (o[i - 1][c] + 2 * v + o[i + 1][c]) / 4) : q); };
const flat = {};
for (const [name, lines] of Object.entries(MAIN)) for (const s of sides) {
  const [pos, idx] = tubes(lines.map(([r, a, b]) => { const vein = r.startsWith('ven'), p = routes[r + '_' + s].filter(q => q[1] > 74); return [vein ? [b, a] : [a, b], even(p)]; }), 8);
  add(name + '_' + s, pos, idx, { g: 'circulatory' }); flat[name + '_' + s] = { pos: [...pos], idx: [...idx] };
}
for (const k of ['heart', 'aorta', 'vena_cava_inferior', 'vena_cava_superior', 'coronary_arteries', 'pulmonary_vessels']) flat[k] = { pos: [...full[k].pos], idx: [...full[k].idx] };
if (vesselsOut) fs.writeFileSync(vesselsOut, JSON.stringify(flat));

// ---- pack: a JSON header, then differences between neighbours with low and high bytes apart, gzipped ----
const nv = meshes.reduce((s, m) => s + m.n * 3, 0), nt = meshes.reduce((s, m) => s + m.t, 0), w = new Uint16Array(nv + nt); let o = 0;
const zig = v => ((v << 1) ^ (v >> 31)) & 0xffff;
for (let c = 0; c < 3; c++) for (const m of meshes) for (let i = 0, p = 0; i < m.n; i++) { const v = m.P[i * 3 + c]; w[o++] = zig((v - p) << 16 >> 16); p = v; }
for (const m of meshes) { let next = 0; for (const i of m.I) { w[o++] = next - i; if (i === next) next++; } } // 0 means "a new point"
const sk = box('skin'), torso = full.skin.pos; let zl = 1e9, zh = -1e9; for (let i = 0; i < torso.length; i += 3) if (torso[i + 1] > 200 && torso[i + 1] < 470 && Math.abs(torso[i] - 200) < 60) { zl = Math.min(zl, torso[i + 2]); zh = Math.max(zh, torso[i + 2]); }
const head = Buffer.from(JSON.stringify({ q: Q, z: Math.round((zl + zh) / 2), meshes: meshes.map(({ P, I, ...m }) => m), routes }));
const lo = Buffer.alloc(w.length), hi = Buffer.alloc(w.length); w.forEach((v, i) => { lo[i] = v & 255; hi[i] = v >> 8; });
const len = Buffer.alloc(4); len.writeUInt32LE(head.length);
fs.writeFileSync(out, zlib.gzipSync(Buffer.concat([len, head, lo, hi]), { level: 9 }));
console.log(meshes.length, 'meshes', nt / 3, 'triangles', nv / 3, 'points', fs.statSync(out).size >> 10, 'KB', 'axis z', (zl + zh) / 2, zl, zh, sk);

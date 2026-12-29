// The cell page: camera, clicking, labels, missions and quiz.
import { THREE, V, buildCell, traveller } from './cell-model.js';
import { buildSimple, flatten } from './cell-simple.js';
import { PARTS, MISSIONS, QUEST, KINDS } from './cell-data.js';

const $ = s => document.querySelector(s);
// the parts in the cell on screen, with the wording for that kind of cell
let kind = 'animal', LIST = [], P = {};
const fits = (p, k) => !p.only || [].concat(p.only).includes(k); // is this part in that kind of cell?
function setWords(k) {
  kind = k; LIST = PARTS.filter(p => fits(p, k)).map(p => p[k] ? { ...p, ...p[k] } : p);
  P = Object.fromEntries(LIST.map(p => [p.id, p])); for (const p of LIST) p.to = p.to.filter(i => P[i]);
}
setWords('animal');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const st = { sel: null, hover: null, scn: null, step: 0, quest: null, hl: [], labels: true };
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };

// ================= SCENE =================
// the Simple button: on unless they picked the detailed look, a choice shared with the body map
let simple = store.get('bkLook') !== 'real';
function showLook() { document.documentElement.toggleAttribute('data-simple', simple); $('#simpleBtn').setAttribute('aria-pressed', simple); }
function setSimple(on) {
  simple = on; store.set('bkLook', on ? 'simple' : 'real'); showLook(); if (!cell) return;
  clearMovers(); st.hover = null; useCell(kind); sharpness();
  if (st.scn) showStep(st.step); else if (st.quest) { if (st.hl.length) view = { ...SPOT[st.hl[0]] }; else view = null; reframe(true); } else { view = st.sel ? { ...SPOT[st.sel] } : null; reframe(true); }
}
$('#simpleBtn').onclick = () => setSimple(!simple);

const cv = $('#stage');
let renderer = null, cell = null;
const scene = new THREE.Scene(), FOV = 30;
const camera = new THREE.PerspectiveCamera(FOV, 1, .3, 200);
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { renderer = null; }

function setupScene() {
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  // soft studio light painted on a small canvas, for reflections
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#9db8e8'); g.addColorStop(.45, '#2c3a62'); g.addColorStop(1, '#1a0f24'); x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  for (const [a, b, r, col] of [[70, 28, 34, '#ffffff'], [190, 40, 26, '#8fc4ff'], [130, 96, 26, '#ff9a78']]) { const q = x.createRadialGradient(a, b, 0, a, b, r); q.addColorStop(0, col); q.addColorStop(1, col + '00'); x.fillStyle = q; x.fillRect(0, 0, 256, 128); }
  const tx = new THREE.CanvasTexture(c); tx.mapping = THREE.EquirectangularReflectionMapping; tx.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(tx).texture; scene.environmentIntensity = .55; pm.dispose(); tx.dispose();
  const key = new THREE.DirectionalLight('#fff1e0', 2.7); key.position.set(-12, 17, 24); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 5, far: 60 }); key.shadow.bias = -.0006; key.shadow.normalBias = .05; key.shadow.radius = 4; key.shadow.intensity = .68;
  const rim = new THREE.DirectionalLight('#5f9dff', 1.5); rim.position.set(14, 4, -14);
  const fill = new THREE.PointLight('#ff9a70', 60, 30); fill.position.set(6, -7, 7);
  nucLight = new THREE.PointLight('#a78bff', 26, 9);
  scene.add(key, rim, fill, nucLight);
  // stars and drifting specks outside the cell
  const n = 700, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const v = V(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize().multiplyScalar(28 + Math.random() * 40); p.set([v.x, v.y, v.z], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(p, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#8fb6e8', size: 1.6, sizeAttenuation: false, transparent: true, opacity: .5, depthWrite: false })));
  renderer.shadowMap.autoUpdate = false;
}
let nucLight; const built = {};
// each cell is built the first time it is shown, then kept
function useCell(k) {
  if (cell) cell.group.visible = false;
  cell = built[k + (simple ? '-simple' : '')] ||= (simple ? buildSimple : buildCell)(scene, k);
  cell.group.visible = true; cell.animate(T); nucLight.position.copy(cell.at.nuc(V(1, .6, 3.4)));
  renderer.shadowMap.needsUpdate = true; if (cell.flat) SPOT = cell.SPOT; else makeSpots();
}

// A second, normal cell next to the cancer cell, for comparing them. Side by side on a wide
// screen, one above the other on a tall one.
let twin = null;
function showTwin() {
  twin = built['animal' + (simple ? '-simple' : '')] ||= (simple ? buildSimple : buildCell)(scene, 'animal');
  extras(false); twin.group.visible = true; twin.molMat.uniforms.px.value = cell.molMat.uniforms.px.value; placeTwin(); renderer.shadowMap.needsUpdate = true; $('#vsA').hidden = $('#vsB').hidden = false;
}
// the vessel and the T cell are left out while comparing
const extras = on => { for (const id of ['vessel', 'tcell']) for (const m of cell.parts[id] || []) m.visible = on; };
function hideTwin() { if (!twin) return; extras(true); twin.group.visible = twin === cell; twin.group.position.set(0, 0, 0); twin = null; $('#vsA').hidden = $('#vsB').hidden = true; }
function placeTwin() {
  const tall = free.h > free.w; twin.group.position.set(tall ? 0 : -28.5, tall ? 25 : 0, 0); twin.group.updateMatrixWorld();
  view = tall ? { p: V(1, 12.2, 0), w: 14, h: 24.5, r: 24 } : { p: V(-12.5, 0, 0), w: 28.5, h: 13, r: 28 };
}
// name tags over the two cells
function drawTwin() {
  if (!twin) return;
  for (const [e, c] of [['#vsA', twin], ['#vsB', cell]]) { tmp.set(0, c.at.R.y + (c === cell ? 1.6 : .9), 0).add(c.group.position).project(camera); $(e).style.transform = `translate(${((tmp.x + 1) / 2 * W).toFixed(1)}px,${((1 - tmp.y) / 2 * H).toFixed(1)}px) translate(-50%,-100%)`; }
}

// ================= CAMERA =================
// az/el turn around the point (x,y,z); d is how far away the camera is.
const HOME = { az: .16, el: .12 };
const cam = { x: 0, y: 0, z: 0, az: .7, el: .3, d: 60 }, tgt = { ...cam };
let W = 1, H = 1, free = { x: 0, y: 0, w: 1, h: 1 };
const box = s => { const e = $(s); if (!e || getComputedStyle(e).display === 'none') return null; const r = e.getBoundingClientRect(); return r.width ? r : null; };
// the part of the screen that no panel covers
function freeRect() {
  let top = (box('#top')?.bottom ?? 0) + 10, l = 12, r = W - 12, b = (box('#cmd')?.top ?? H) - 10;
  const rail = box('#rail'), dos = box('#dos'), story = box('#story');
  if (W > 860) { if (rail) l = rail.right + 12; if (dos && dos.height > 60) r = dos.left - 12; }
  else { if (rail) b = rail.top - 6; if (dos) b = dos.top - 6; }
  const pick = box('#kind'); if (pick) top = Math.max(top, pick.bottom + 6);
  if (story) b = story.top - 10;
  return { x: l, y: top, w: Math.max(120, r - l), h: Math.max(120, b - top) };
}
const TAN = Math.tan(FOV / 2 * Math.PI / 180);
const distFor = (hw, hh) => Math.max(hh / (TAN * free.h / H), hw / (TAN * free.w / H));
const fitD = () => { const r = cell.at.fit || cell.at.R; return distFor(r.x * 1.03, r.y * 1.05) + 2; };
function layout() {
  document.documentElement.style.setProperty('--top', (box('#top').bottom + 10) + 'px');
  document.documentElement.style.setProperty('--cmdh', (H - box('#cmd').top + 10) + 'px');
  free = freeRect();
}
function resize() {
  W = innerWidth; H = innerHeight; layout();
  if (!renderer) return;
  camera.aspect = W / H; sharpness(); reframe();
}
let quality = 1; // drops on slow devices, see pace()
function sharpness() {
  renderer.setPixelRatio(Math.max(.75, Math.min(devicePixelRatio || 1, W < 860 ? 1.75 : 2) * quality)); renderer.setSize(W, H, false);
  cell.molMat.uniforms.px.value = H * renderer.getPixelRatio() * 1.6;
}
// if frames are slow for a while, draw fewer pixels
let slow = 0, seen = 0;
function pace(ms) { if (ms > 400 || quality <= .5) return; seen++; if (ms > 30) slow++; if (seen === 60) { if (slow > 40) { quality -= .17; sharpness(); } seen = slow = 0; } }
let view = null; // what the camera is framing: {p, r, az, el} or null for the whole cell
function reframe(now) {
  free = freeRect(); if (twin) placeTwin();
  if (view) Object.assign(tgt, { x: view.p.x, y: view.p.y, z: view.p.z, az: view.az ?? HOME.az, el: view.el ?? HOME.el, d: distFor(view.w || view.r, view.h || view.r) });
  else Object.assign(tgt, { x: 0, y: 0, z: 0, ...HOME, d: fitD() });
  if (cell.flat) tgt.az = tgt.el = 0; // a flat drawing is always seen straight on
  if (now) Object.assign(cam, tgt);
}
const off = { x: 0, y: 0 };
function placeCamera(dt, t) {
  const k = calm ? 1 : 1 - Math.pow(.012, dt);
  for (const a in cam) cam[a] += (tgt[a] - cam[a]) * k;
  const sway = calm || view || st.quest || cell.flat ? 0 : .05, az = cam.az + Math.sin(t * .22) * sway, el = cam.el + Math.cos(t * .17) * sway * .5;
  camera.position.set(cam.x + cam.d * Math.sin(az) * Math.cos(el), cam.y + cam.d * Math.sin(el), cam.z + cam.d * Math.cos(az) * Math.cos(el));
  camera.lookAt(cam.x, cam.y, cam.z);
  off.x += (W / 2 - (free.x + free.w / 2) - off.x) * k; off.y += (H / 2 - (free.y + free.h / 2) - off.y) * k;
  camera.near = cell.flat ? cam.d * .5 : .3; // flat shapes sit very close together in depth
  camera.setViewOffset(W, H, off.x, off.y, W, H); camera.updateMatrixWorld();
}

// Where to look for each part: centre, radius to show, and angle.
let SPOT = {}; const PD = 4 / 12 * 2 * Math.PI + .12; // one of the tunnels in the wall
function makeSpots() {
  const { CEN, GC, SC, nucleolus, track, onCell, OPEN, MITO, LYS, PER, VES, CHL, VAC, onWall, nuc: N, ns, gs, ss, MUT, ARMS, main, branch, TC, NEI } = cell.at, plant = kind === 'plant', cancer = kind === 'cancer';
  SPOT = {
    membrane: { p: onCell(OPEN, -.12, -.3), r: 2.6, az: -.35, el: .1, lab: onCell(OPEN, .72, -.2) },
    nucleus: { p: N(V(.6, .2, 1.2)), r: 4.6 * ns, az: .3, el: .14, lab: N(V(-1.9, 2.0, 1.9)) },
    dna: { p: N(V(.3, .4, 1.2)), r: 2.6 * ns, az: .35, el: .2, lab: N(V(-.7, 1.1, 1.4)) },
    nucleolus: { p: nucleolus, r: 1.9 * ns, az: .4, el: .1, lab: nucleolus.clone().add(V(0, 0, 1)) },
    pores: { p: N(V(-2.0, .4, .2)), r: 2.0 * ns, az: .75, el: .12, lab: N(V(-2.6, -.3, .4)) },
    'rough-er': { p: N(V(.5, -4.7, .8)), r: 3.2 * ns, az: .15, el: .1, lab: N(V(-1.6, -5.2, 1.4)) },
    ribosomes: { p: N(V(1.6, -5.0, 1.4)), r: 1.3 * ns, az: .1, el: .15, lab: N(V(2.2, -4.1, 1.9)) },
    'smooth-er': { p: SC, r: 2.9 * ss, az: .15, el: 0, lab: SC.clone().add(V(.7, -.6, .8).multiplyScalar(ss)) },
    golgi: { p: GC, r: 3.1 * gs, az: -.1, el: .25, lab: GC.clone().add(V(.4, .8, 1.2).multiplyScalar(gs)) },
    vesicles: { p: VES.clone(), r: 2.0, az: 0, el: .1, lab: VES.clone().add(V(0, 0, .15)) },
    mitochondria: { p: MITO[0][0], r: 2.4, az: .12, el: .08, lab: MITO[0][0].clone().add(V(.5, .1, .4)) },
    peroxisomes: { p: PER[0][0], r: 1.2, az: 0, el: .1, lab: PER[0][0].clone().add(V(.1, -.1, .2)) },
    ...(plant ? {} : { lysosomes: { p: LYS[0][0], r: 1.5, az: 0, el: .1, lab: LYS[0][0].clone().add(V(0, .1, .3)) } }),
    centrioles: { p: CEN, r: 1.6, az: .25, el: .3, lab: CEN.clone().add(V(.1, -.42, .4)) },
    cytoskeleton: { p: plant ? track : V(4.6, -.4, -.6), r: plant ? 3.4 : 5.2, az: -.15, el: .1, lab: track },
    cytoplasm: { p: V(0, 0, 0), r: 9.6, az: -.2, el: .1, lab: plant ? V(-2.6, -4.2, 1.2) : cancer ? V(-.6, -6.3, 1.2) : V(-6.4, 3.4, -1.5) },
    ...(cancer && {
      mutations: { p: MUT[4], r: 2.9, az: .3, el: .12, lab: MUT[1] },
      receptors: { p: onCell(OPEN + .1, 1.25, .4), r: 2.6, az: -.1, el: -.3, lab: onCell(OPEN + .05, 9.5 / 44 * 2 * Math.PI, .3) },
      arms: { p: ARMS[0][2], r: 3.6, az: -.1, el: .1, lab: ARMS[0][2] },
      vessel: { p: branch.getPoint(.3), r: 5.4, az: -.25, el: .05, lab: main.getPoint(.53).add(V(0, 0, 1.3)) },
      tcell: { p: TC.clone().add(V(.8, -.3, -.6)), r: 3.4, az: .1, el: .1, lab: TC.clone().add(V(0, 0, 1.9)) },
      neighbors: { p: NEI.clone(), r: 6.2, az: .25, el: .05, lab: NEI.clone().add(V(-.6, .6, 3.6)) },
    }),
    ...(plant && {
      wall: { p: onWall(.5, -.4), r: 3.2, az: -.25, el: -.15, lab: onWall(.62, -.4) },
      chloroplasts: { p: CHL[0][0], r: 2.5, az: .1, el: .05, lab: CHL[0][0].clone().add(V(.72, .13, .1)) },
      vacuole: { p: VAC, r: 6.4, az: .1, el: .1, lab: VAC.clone().add(V(1.6, .6, 3.6)) },
      plasmodesmata: { p: onWall(PD, -.4), r: 1.9, az: .15, el: .2, lab: onWall(PD, -.1).add(V(0, 0, .42)) },
    }),
  };
}

// ================= HIGHLIGHT =================
function hot() { return st.hl.length ? st.hl : st.sel ? [st.sel] : []; }
// parts drawn inside or on another part stay lit with it
const WITH = { nucleus: ['pores', 'dna', 'nucleolus', 'mutations'], dna: ['mutations'], mutations: ['dna'], 'rough-er': ['ribosomes'], cytoplasm: PARTS.map(p => p.id) };
function lights(dt) {
  const on = hot(), lit = new Set(on.flatMap(i => [i, ...(WITH[i] || [])])), k = 1 - Math.pow(.01, dt);
  for (const c of twin ? [cell, twin] : [cell]) for (const id in c.parts) for (const m of c.parts[id]) {
    const u = m.material.userData.u, dim = on.length && !lit.has(id) ? 1 : 0, hi = on.includes(id) && id !== 'cytoplasm' ? .4 : id === 'cytoplasm' && on.includes(id) ? 1 : !st.quest && st.hover === id ? .5 : st.quest && st.hover === id ? .35 : 0;
    u.uDim.value += (dim * (st.scn ? .72 : .86) - u.uDim.value) * k; u.uHi.value += (hi - u.uHi.value) * k;
  }
}

// ================= PICKING =================
const ray = new THREE.Raycaster(), nd = new THREE.Vector2();
function hitAt(x, y) {
  if (!cell) return null;
  nd.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(nd, camera);
  const h = ray.intersectObjects(cell.group.children.filter(o => o.userData.pick), false)[0]; if (!h) return null;
  let id = h.object.userData.id;
  if (id === 'membrane' && !cell.flat && !h.object.isInstancedMesh) { // the inside of the bowl counts as cytoplasm
    const e = h.point.clone().divide(cell.at.R), facing = ray.ray.direction.dot(h.point); if (facing > 0 && e.z < .4) id = 'cytoplasm';
  }
  return { id, point: h.point };
}
// on touch and in the quiz, near misses count: look in rings around the tap
function hitNear(x, y, want, reach) {
  const h = hitAt(x, y); if (h && (want ? want.includes(h.id) : !['cytoplasm', 'membrane', 'wall', 'vacuole'].includes(h.id))) return h;
  for (const r of reach) for (let a = 0; a < 8; a++) { const q = hitAt(x + r * Math.cos(a * .785), y + r * Math.sin(a * .785)); if (q && (want ? want.includes(q.id) : !['cytoplasm', 'membrane', 'cytoskeleton', 'wall', 'vacuole'].includes(q.id))) return q; }
  return h;
}

const ptr = new Map(); let moved = 0, pinch = 0, lastHover = 0; const tip = $('#tip');
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) moved = 0; else moved = 99; pinch = 0; cv.classList.add('drag'); tip.style.display = 'none'; });
cv.addEventListener('pointermove', e => {
  const o = ptr.get(e.pointerId);
  if (o) {
    const dx = e.clientX - o[0], dy = e.clientY - o[1]; o[0] = e.clientX; o[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (ptr.size === 1) turn(-dx * .006, dy * .006);
    else if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoomBy(pinch / d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; }
    return;
  }
  if (e.pointerType === 'touch' || performance.now() - lastHover < 70) return; lastHover = performance.now();
  const h = hitAt(e.clientX, e.clientY); st.hover = h?.id && h.id !== 'cytoplasm' ? h.id : null; cv.classList.toggle('hot', !!st.hover);
  tip.style.display = st.hover && !st.quest ? 'block' : 'none';
  if (st.hover) { tip.textContent = P[st.hover].n; tip.style.left = Math.min(W - 170, e.clientX + 14) + 'px'; tip.style.top = e.clientY + 14 + 'px'; }
});
const lift = e => {
  if (!ptr.delete(e.pointerId)) return; pinch = 0; if (ptr.size) return; cv.classList.remove('drag');
  if (e.type === 'pointercancel' || moved > 7) return;
  const touch = e.pointerType === 'touch';
  if (st.quest) { answer(hitNear(e.clientX, e.clientY, QUEST[st.quest.order[st.quest.i]][1], touch ? [8, 16, 24] : [6, 12])); return; }
  if (st.scn) return;
  const h = hitNear(e.clientX, e.clientY, null, touch ? [8, 16] : []); select(h ? h.id : null, h?.point); if (h) BKSOUND.part(h.id);
};
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
cv.addEventListener('pointerleave', () => { st.hover = null; tip.style.display = 'none'; });
cv.addEventListener('wheel', e => { e.preventDefault(); zoomBy(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .0032), e.clientX, e.clientY); }, { passive: false });
function turn(a, b) {
  if (cell.flat) { // the flat drawing slides instead of turning, as far as the zoom allows
    const px = 2 * TAN * cam.d / H / .006, k = Math.max(0, 1 - tgt.d / fitD()), R = cell.at.fit || cell.at.R;
    tgt.x = Math.max(-R.x * k, Math.min(R.x * k, tgt.x + a * px)); tgt.y = Math.max(-R.y * k, Math.min(R.y * k, tgt.y + b * px)); return;
  }
  tgt.az = Math.max(-1.25, Math.min(1.25, tgt.az + a)); tgt.el = Math.max(-1.0, Math.min(1.0, tgt.el + b));
}
function zoomBy(f, x, y) {
  const max = twin ? distFor(view.w, view.h) : fitD(), d = Math.max(3.2, Math.min(max, tgt.d * f)), k = d / tgt.d;
  if (k < 1) { const h = x === undefined ? null : hitAt(x, y); if (h) for (const a of 'xyz') tgt[a] += (h.point[a] - tgt[a]) * (1 - k); }
  else { const u = Math.min(1, (d - tgt.d) / Math.max(.01, max - tgt.d)); for (const a of 'xyz') tgt[a] *= 1 - u; }
  tgt.d = d; BKSOUND.zoom(max / d);
}
$('#zin').onclick = () => zoomBy(.72); $('#zout').onclick = () => zoomBy(1.4);
const whole = () => { if (st.scn) endScn(); select(null); };
$('#zfit').onclick = () => { if (st.quest) { view = null; reframe(); } else whole(); }; $('#whole').onclick = whole;
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (st.quest) endQuest(); else whole(); return; }
  if (document.activeElement !== cv) return;
  const k = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12] }[e.key]; if (k) { turn(...k); e.preventDefault(); }
  if (e.key === '+' || e.key === '=') zoomBy(.8); if (e.key === '-') zoomBy(1.25);
});

// ================= LABELS =================
const LB = $('#labels'), NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); LB.append(svg);
let ORDER = [];
const RANK = ['arms', 'tcell', 'vessel', 'receptors', 'mutations', 'neighbors', 'wall', 'chloroplasts', 'vacuole', 'nucleus', 'mitochondria', 'golgi', 'rough-er', 'membrane', 'plasmodesmata', 'smooth-er', 'nucleolus', 'lysosomes', 'ribosomes', 'centrioles', 'dna', 'peroxisomes', 'vesicles', 'cytoskeleton', 'pores', 'cytoplasm'];
let LAB = {}; const tmp = V(0, 0, 0);
function makeLabels() {
  for (const id in LAB) { LAB[id].e.remove(); LAB[id].l.remove(); }
  LAB = {}; ORDER = RANK.filter(id => P[id]);
  for (const id of ORDER) { const e = document.createElement('div'); e.className = 'lbl'; e.style.setProperty('--c', P[id].c); e.append(document.createElement('i'), P[id].n); LB.append(e); const l = document.createElementNS(NS, 'line'); svg.append(l); LAB[id] = { e, l, w: 0, h: 0, on: null }; }
  measure();
}
function measure() { for (const id in LAB) { const L = LAB[id]; L.e.style.display = ''; L.on = null; L.w = L.e.offsetWidth; L.h = L.e.offsetHeight; } }
function drawLabels() {
  const on = hot(), used = [], cx = free.x + free.w / 2, cy = free.y + free.h / 2, small = W < 860;
  const order = twin ? ORDER.filter(i => on.includes(i)) : on.length ? ORDER.filter(i => on.includes(i) || WITH[on[0]]?.includes(i) && on[0] !== 'cytoplasm') : cam.d > fitD() * .8 ? ORDER.slice(0, small ? 6 : 9) : ORDER;
  for (const id of ORDER) {
    const L = LAB[id]; let show = st.labels && !st.quest && order.includes(id) && !(id === 'neighbors' && cell.crowd?.want < 1), bx = 0, by = 0, x = 0, y = 0;
    if (show) {
      tmp.copy(id === st.sel && view && ['membrane', 'vesicles'].includes(id) ? view.p : SPOT[id].lab).project(camera); x = (tmp.x + 1) / 2 * W; y = (1 - tmp.y) / 2 * H;
      show = tmp.z < 1 && x > free.x && x < free.x + free.w && y > free.y && y < free.y + free.h;
    }
    if (show) {
      show = false; const dx = x - cx, dy = y - cy, base = Math.atan2(dy, dx || 1);
      find: for (const r of small ? [26, 44] : [34, 56, 82]) for (const da of [0, .5, -.5, 1, -1, 1.6, -1.6]) {
        const a = base + da; bx = x + Math.cos(a) * r * 1.5 - (Math.cos(a) < 0 ? L.w : 0); by = y + Math.sin(a) * r - L.h / 2;
        if (bx < free.x || by < free.y || bx + L.w > free.x + free.w || by + L.h > free.y + free.h) continue;
        if (used.some(u => bx < u[0] + u[2] + 6 && bx + L.w + 6 > u[0] && by < u[1] + u[3] + 5 && by + L.h + 5 > u[1])) continue;
        show = true; break find;
      }
    }
    if (show) {
      used.push([bx, by, L.w, L.h]); L.e.style.transform = `translate(${bx.toFixed(1)}px,${by.toFixed(1)}px)`;
      const ex = Math.max(bx, Math.min(bx + L.w, x)), ey = by + L.h / 2; L.l.setAttribute('x1', x); L.l.setAttribute('y1', y); L.l.setAttribute('x2', ex); L.l.setAttribute('y2', ey);
    }
    if (L.on !== show) { L.on = show; L.e.style.display = L.l.style.display = show ? '' : 'none'; }
  }
}
$('#lblBtn').onclick = e => { st.labels = !st.labels; e.currentTarget.setAttribute('aria-pressed', st.labels); };

// ================= PANELS =================
const chips = ids => `<div class="chips">${ids.map(i => `<button class="chip" data-go="${i}" style="--c:${P[i].c}"><i></i>${P[i].n}</button>`).join('')}</div>`;
function dossier() {
  const p = P[st.sel];
  $('#dos').innerHTML = p ? `<button id="dosX" aria-label="Close"></button><div class="tag" style="--c:${p.c}"><i></i><span class="hd">${p.job}</span></div><h2>${p.n}</h2><p>${p.does}</p><div class="spot" style="--c:${p.c}"><div class="hd">How to spot it</div><ul>${p.spot.map(x => `<li>${x.replace(/^(Mix-up|Clue words):/, '<b>$1:</b>')}</li>`).join('')}</ul></div><p class="like" style="--c:${p.c}"><b>Think of it as:</b> ${p.like}</p>${p.st.map(([a, b]) => `<div class="st"><span>${a}</span><b>${b}</b></div>`).join('')}<details><summary>Go deeper</summary><p>${p.deep}</p></details><div class="hd">Works with</div>${chips(p.to)}<p class="flatnote">Shapes are simplified in this look.</p>`
    : '';
  $('#dos').scrollTop = 0;
  document.querySelectorAll('.pt').forEach(b => { const on = b.dataset.go === st.sel; b.setAttribute('aria-current', on); if (on) b.scrollIntoView({ block: 'nearest', inline: 'center' }); });
  document.body.classList.toggle('dos-open', !!p); document.body.classList.toggle('dos-none', !p);
}
// addresses: #mitochondria, #plant, #plant-mitochondria, #chloroplasts, #cancer, #cancer-nucleus
const home = p => p.only ? [].concat(p.only)[0] : 'animal'; // the kind a bare #part opens
const hashNow = () => st.sel ? '#' + (home(P[st.sel]) === kind ? '' : kind + '-') + st.sel : kind === 'animal' ? '' : '#' + kind;
function readHash() {
  const [, k, id] = location.hash.match(/^#(?:(plant|cancer|animal)(?:-|$))?(.*)$/) || [], p = PARTS.find(p => p.id === id);
  if (!p) return [k || 'animal', null];
  return k && fits(p, k) ? [k, id] : [home(p), id];
}
function lists() {
  const K = KINDS[kind];
  $('#sub').textContent = K.sub; $('#note').textContent = K.note; $('#stats').innerHTML = K.stats.map(([a, b]) => `<div><em>${a}</em><span>${b}</span></div>`).join('');
  $('#list').innerHTML = LIST.map(p => `<li><button class="pt" data-go="${p.id}" style="--c:${p.c}" aria-label="${p.n}: ${p.job}"><span class="ic">${p.ic}</span><span><b>${p.n.replace(' and vacuoles', '')}${p.tx ? '<span class="flag">TX</span>' : ''}</b><small>${p.job}</small></span></button></li>`).join('');
  $('#missions').innerHTML = (renderer ? `<button class="ms quest" data-ms="quest">Organelle quest</button>` : '') + Object.entries(MISSIONS).filter(([, m]) => m.kind === kind).map(([k, m]) => `<button class="ms" data-ms="${k}">${m.n}</button>`).join('');
  document.querySelectorAll('[data-kind]').forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === kind));
}
function setKind(k, id = null) {
  if (st.scn) endScn(); if (st.quest) endQuest();
  if (k !== kind) { BKSOUND.play('cells'); st.sel = st.hover = null; view = null; setWords(k); lists(); if (renderer) { useCell(k); makeLabels(); sharpness(); } }
  select(id);
}
function select(id, point) {
  st.sel = P[id] ? id : null; st.hl = []; dossier();
  if (st.sel) {
    const s = SPOT[id]; view = s && { ...s };
    // clicking one of many (a mitochondrion, a lysosome) goes to that one
    if (view && point && ['mitochondria', 'lysosomes', 'peroxisomes', 'vesicles', 'ribosomes', 'membrane', 'chloroplasts', 'wall', 'plasmodesmata', 'receptors', 'arms', 'mutations', 'neighbors'].includes(id)) { view.p = point.clone(); if (id === 'membrane' || id === 'wall') { view.az = Math.max(-.5, Math.min(.5, -point.x * .04)); view.el = Math.max(-.4, Math.min(.4, -point.y * .04)); } }
  } else view = null;
  reframe();
  try { history.replaceState(null, '', hashNow() || location.pathname + location.search); } catch { /* not allowed in some frames */ }
}
document.addEventListener('click', e => {
  if (e.target.id === 'dosX') { select(null); return; }
  const go = e.target.closest('[data-go]'); if (go) { if (st.scn) endScn(); select(go.dataset.go); BKSOUND.part(go.dataset.go); return; }
  const kd = e.target.closest('[data-kind]'); if (kd) { if (kd.dataset.kind !== kind) setKind(kd.dataset.kind, PARTS.some(p => p.id === st.sel && fits(p, kd.dataset.kind)) ? st.sel : null); return; }
  const ms = e.target.closest('[data-ms]'); if (ms) { ms.dataset.ms === 'quest' ? startQuest() : startScn(ms.dataset.ms); }
});
addEventListener('hashchange', () => setKind(...readHash()));
const mark = k => document.querySelectorAll('.ms').forEach(b => b.classList.toggle('on', b.dataset.ms === k));

// ================= MISSIONS =================
let movers = [];
const curve = pts => new THREE.CatmullRomCurve3(pts);
function clearMovers() { hideTwin(); if (cell?.vac) cell.vac.want = 1; if (cell?.crowd) cell.crowd.want = 9; for (const m of movers) { m.e?.remove(); scene.remove(m.o); m.o.geometry.dispose(); m.o.material.dispose(); } movers = []; }
// n travellers of one kind along a path; grow makes them appear in place
function send(kind, pts, n = 1, dur = 5, o = {}) { const c = curve(pts); for (let i = 0; i < n; i++) { const m = cell.flat ? flatten(traveller(kind)) : traveller(kind); scene.add(m); movers.push({ tag: i ? null : o.tag, o: m, c, ph: i / n, dur, s: o.s || 1, from: o.from ?? 1, to: o.to ?? 1, hold: o.hold, spin: o.spin ?? .7 }); } }
function scatter(kind, from, n, dist, dur, o) { for (let i = 0; i < n; i++) { const a = i * 2.4, q = dist * (.55 + .45 * ((i * 7 % n) / n)), e = V(from.x + Math.cos(a) * q, from.y + Math.sin(a) * q * .85, from.z + .8 + Math.sin(i * 1.7) * .8); e.x = Math.max(-9.6, Math.min(9.6, e.x)); e.y = Math.max(-7.4, Math.min(7.4, e.y)); send(kind, [from, from.clone().lerp(e, .5).add(V(0, 0, .8)), e], 1, dur, o); movers.at(-1).ph = i / n; } }
// each scene: [camera view, what moves]
function stage(key) {
  const { GC, onCell, OPEN, MITO, nuc, gs, CHL, VAC, onWall } = cell.at, N = (x, y, z) => nuc(V(x, y, z)), G = (x, y, z) => GC.clone().add(V(x, y, z).multiplyScalar(gs)), A = (p, x, y, z) => p.clone().add(V(x, y, z));
  const gate = onCell(OPEN, .12, -.3), out = gate.clone().add(V(1.6, .5, 3)), port = onCell(OPEN, 2.65, -.3), pin = port.clone().add(V(1.7, -.7, 1.1)), M = MITO[0][0], lys = V(2.3, 3.5, 1.1);
  const S = {
    ...(kind === 'plant' && plantStages({ C: CHL[0][0], MITO, VAC, GC, onCell, onWall, OPEN, A, CHL })),
    ...(kind === 'cancer' && cancerStages({ ...cell.at, N, A })),
    'mrna-made': [{ p: N(.3, .4, 1.2), r: 2.8, az: .3, el: .15 }, () => send('mrna', [N(-1, .9, 1.3), N(0, 1.1, 2.0), N(1.1, .5, 2.3)], 2, 6, { from: .1 })],
    'mrna-out': [{ p: N(1.6, -1.8, 1.6), r: 3.4, az: .3, el: 0 }, () => send('mrna', [N(.6, .2, 2.1), N(1.5, -1.2, 2.3), N(2.3, -2.6, 2.1), N(2.0, -3.9, 2.0)], 2, 6)],
    build: [{ p: N(1.7, -4.7, 1.6), r: 2.0, az: .1, el: .15 }, () => { send('mrna', [N(.4, -4.0, 2.3), N(1.7, -4.2, 2.4), N(3.1, -3.9, 2.2)], 2, 8); send('protein', [N(1.7, -4.2, 2.3), N(1.6, -4.7, 2.2), N(1.8, -5.2, 2.0)], 3, 5, { from: .15 }); }],
    'to-golgi': [{ p: V(3.2, -.9, 1), r: 4.6, az: 0, el: .08 }, () => { send('cargo', [N(3.2, -3.9, 1.8), V(2.4, -1.4, 2.3), V(3.4, .2, 2.1), GC.clone().add(V(-1.0, -.2, .9))], 4, 6, { from: .4 }); }],
    'in-golgi': [{ p: GC, r: 3 * gs, az: -.1, el: .25 }, () => { send('protein', [G(-1.3, -.2, 1.5), G(.1, .3, 1.75), G(1.7, .7, 1.5)], 5, 7, { s: gs }); }],
    export: [{ p: V(8.8, 1.3, 2.4), r: 4, az: -.2, el: .08 }, () => { send('cargo', [GC.clone().add(V(1.6, .6, 1.2)), V(8.4, 1.4, 2.6), gate.clone().add(V(-.5, 0, .1))], 3, 5, { to: 1.1 }); send('protein', [gate, gate.clone().add(V(.8, .2, 1.2)), out], 6, 4, { from: .6 }); }],
    'sugar-in': [{ p: gate, r: 3.4, az: -.25, el: .08 }, () => send('glucose', [out, gate.clone().add(V(.3, 0, 1)), gate.clone().add(V(-.7, .1, .3)), gate.clone().add(V(-2.4, .6, .2))], 6, 8, { tag: 'Glucose' })],
    split: [{ p: V(6.8, 3.3, 1.3), r: 3.0, az: 0, el: .1 }, () => { // two pyruvates start where each glucose ends
      const x = V(7.0, 3.1, 2.3); send('glucose', [V(8.9, 1.5, 2.4), V(7.9, 2.4, 2.4), x], 3, 7, { tag: 'Glucose' });
      send('pyruvate', [x, V(6.9, 4.1, 2.3), V(6.6, 5.2, 1.9)], 3, 7, { tag: 'Pyruvate' }); send('pyruvate', [x, V(6.0, 3.3, 2.5), V(4.9, 3.6, 2.0)], 3, 7);
      send('atp', [x, V(7.2, 2.2, 2.6), V(6.7, 1.2, 2.6)], 2, 7, { tag: 'ATP' });
    }],
    'mito-in': [{ p: M, r: 2.8, az: .1, el: .05 }, () => { send('pyruvate', [A(M, 2.6, -1.8, 1.5), A(M, 1.3, -.8, .9), A(M, .5, -.1, .2)], 4, 7, { tag: 'Pyruvate' }); send('oxygen', [A(M, -2.0, 2.2, 1.8), A(M, -1, 1, 1), A(M, -.4, .1, .2)], 5, 7, { tag: 'Oxygen' }); }],
    krebs: [{ p: M, r: 2.6, az: .1, el: .05 }, () => { send('pyruvate', [A(M, 2.4, -1.6, 1.4), A(M, 1.1, -.5, .8), A(M, .2, 0, .3)], 3, 7, { to: .4, tag: 'Pyruvate' }); send('co2', [A(M, 0, 0, .3), A(M, -.7, 1.1, 1), A(M, -1.6, 2.3, 1.6)], 5, 7, { from: .4, tag: 'Carbon dioxide' }); }],
    atp: [{ p: M, r: 2.6, az: .1, el: .05 }, () => {
      scatter('atp', A(M, 0, 0, .15), 20, 2.4, 5); movers[0].tag = 'ATP';
      send('oxygen', [A(M, -2.4, 1.9, 1.8), A(M, -1.2, .8, 1), A(M, -.4, .1, .3)], 4, 7, { to: .5, tag: 'Oxygen' }); send('water', [A(M, .3, 0, .3), A(M, 1.1, -1.1, 1), A(M, 2.1, -2.1, 1.6)], 4, 7, { from: .5, tag: 'Water' });
      if (kind === 'plant') send('co2', [A(M, 0, 0, .3), A(M, .7, 1, 1), A(M, 1.5, 2, 1.6)], 4, 7, { from: .4, tag: 'Carbon dioxide' });
    }],
    'atp-out': [null, () => { for (const i of kind === 'plant' ? [0, 1, 2, 3] : [0, 1, 3, 4]) scatter('atp', MITO[i][0].clone().add(V(0, 0, .3)), 16, 6, 6, { s: 1.3 }); movers[0].tag = 'ATP'; }],
    'v-land': [{ p: port, r: 3.2, az: .3, el: -.05 }, () => send('virus', [port.clone().add(V(-2.4, 1.3, 4)), port.clone().add(V(-.9, .6, 1.6)), port.clone().add(V(0, 0, .5))], 3, 7, { s: 1.5 })],
    'v-in': [{ p: port.clone().lerp(pin, .5), r: 3, az: .3, el: -.05 }, () => { const p = [port.clone().add(V(0, 0, .5)), port.clone().add(V(.5, -.2, .6)), pin]; send('virus', p, 1, 6, { s: 1.1 }); send('bubble', p, 1, 6, { s: 1.4 }); }],
    'v-open': [{ p: pin, r: 2.6, az: .2, el: 0 }, () => { send('virus', [pin, pin.clone().add(V(.1, 0, 0))], 1, 5, { to: .1, s: 1.2 }); send('rna', [pin, pin.clone().add(V(.8, -.6, .8)), pin.clone().add(V(1.9, -1.6, .9))], 2, 5, { from: .4 }); }],
    'v-build': [{ p: N(-1.6, -4.7, 1.5), r: 2.8, az: .15, el: .1 }, () => { send('rna', [N(-3.4, -3.6, 2.4), N(-1.8, -4.2, 2.5), N(-.1, -4.4, 2.4)], 3, 7); scatter('virus', N(-1.7, -4.6, 2.3), 9, 2.2, 6, { s: .7, from: .1 }); }],
    'v-out': [null, () => { for (let i = 0; i < 26; i++) { const f = i * 2.4, e = onCell(OPEN, f, -.2); send('virus', [V(e.x * .55, e.y * .55, 1.8), V(e.x * .85, e.y * .85, 4), V(e.x * 1.25, e.y * 1.25, 6.5)], 1, 6, { s: 1.3, from: .3 }); movers.at(-1).ph = i / 26; } }],
    worn: [{ p: V(5.0, 3.6, 2.2), r: 2.4, az: 0, el: .1 }, () => send('worn', [V(5.0, 3.4, 2.4), V(5.0, 3.7, 2.4), V(5.0, 3.4, 2.4)], 1, 7, { hold: 1, spin: .15 })],
    wrap: [{ p: V(5.0, 3.6, 2.2), r: 2.0, az: 0, el: .1 }, () => { send('worn', [V(5.0, 3.4, 2.4), V(5.0, 3.5, 2.4)], 1, 7, { hold: 1, spin: .1 }); send('bubble', [V(5.0, 3.4, 2.4), V(5.0, 3.5, 2.4)], 1, 7, { hold: 1, s: 2.1 }); }],
    digest: [{ p: lys, r: 2.3, az: 0, el: .1 }, () => { const p = [V(4.8, 3.5, 2.4), V(3.5, 3.7, 2.4), lys.clone().add(V(0, 0, .6))]; send('worn', p, 1, 6, { to: .25, spin: .3 }); send('bubble', p, 1, 6, { s: 2.1, to: .3 }); }],
    reuse: [{ p: lys, r: 4, az: 0, el: .05 }, () => { scatter('bits', lys.clone().add(V(0, 0, .6)), 22, 4, 5); }],
  };
  return S[key];
}
function plantStages({ C, MITO, VAC, GC, onCell, onWall, OPEN, A, CHL }) {
  const over = (f, d) => A(onWall(f, d), 0, 0, 1.4);
  return {
    'sun-in': [{ p: C, r: 2.6, az: .1, el: .05 }, () => { for (let i = 0; i < 9; i++) { const e = A(C, -1.1 + i * .28, i % 2 ? .15 : -.15, .1); send('photon', [A(e, -3.2, 3.9, 4.8), e], 1, 2.6, { spin: 0 }); movers.at(-1).ph = i * 4 % 9 / 9; } }],
    'sun-mix': [{ p: C, r: 3.2, az: .1, el: .05 }, () => { send('water', [A(C, -3.4, -2.6, 2), A(C, -1.8, -1.4, 1.5), A(C, -.5, 0, .3)], 5, 5, { to: .5 }); send('co2', [A(C, 3, 3.4, 3), A(C, 1.8, 1.6, 1.8), A(C, .6, .1, .3)], 5, 5, { to: .5 }); }],
    'sun-split': [{ p: C, r: 2.6, az: .1, el: .05 }, () => { send('water', [A(C, -2.6, -1.8, 1.6), A(C, -1, -.4, .5), A(C, -.5, 0, .3)], 4, 4, { to: .3 }); scatter('oxygen', A(C, .1, 0, .3), 14, 3, 4); }],
    'sun-sugar': [{ p: C, r: 3, az: .1, el: .05 }, () => scatter('sugar', A(C, 0, 0, .25), 12, 3, 5, { from: .2 })],
    'sun-use': [null, () => { for (const i of [0, 1, 3, 4, 6]) scatter('sugar', A(CHL[i][0], 0, 0, .4), 6, 5, 7, { s: 1.4 }); }],
    dry: [null, () => { cell.vac.want = .72; }],
    drink: [null, () => { cell.vac.want = 1; for (let i = 0; i < 20; i++) { const f = i / 20 * 2 * Math.PI, w = over(f, 1.2), m = A(onCell(OPEN, f, -.2), 0, 0, 1), e = m.clone().lerp(VAC, .55); e.z = 2.6; send('water', [w, m, e], 1, 5, { s: 1.6, to: .7 }); movers.at(-1).ph = i * 7 % 20 / 20; } }],
    full: [null, () => { cell.vac.want = 1.035; }],
    hold: [{ p: onWall(.5, -.4), r: 4, az: -.25, el: -.15 }, () => { cell.vac.want = 1.035; for (let i = 0; i < 6; i++) { const f = .1 + i * .16, a = A(onCell(OPEN, f, -1.6), 0, 0, 1.2), b = A(onCell(OPEN, f, -.1), 0, 0, 1); send('water', [a, b, a], 1, 4, { s: 1.2 }); movers.at(-1).ph = i / 6; } }],
    'to-wall': [{ p: GC.clone().lerp(onWall(1.95, 0), .5), r: 3.2, az: .1, el: .1 }, () => { const b = onCell(OPEN, 1.95, -.2); send('cargo', [A(GC, .6, .4, 1.2), A(b, -.1, -.9, .6), A(b, 0, 0, .3)], 4, 5, { s: .9 }); send('protein', [A(b, 0, 0, .3), A(onWall(1.95, -.5), 0, 0, .4)], 4, 5, { s: .9 }); }],
    spin: [{ p: onWall(1.1, -.4), r: 2.8, az: -.1, el: .2 }, () => { for (let r = 0; r < 3; r++) send('sugar', [0, 1, 2, 3, 4].map(k => A(onWall(.85 + k * .13, -.25 - r * .24), 0, 0, .3)), 9, 9, { s: .8, spin: 0 }); }],
    tunnel: [{ p: onWall(PD, -.4), r: 2.4, az: .15, el: .2 }, () => { const a = A(onCell(OPEN, PD, -1), 0, 0, .5), b = A(onWall(PD, 1.6), 0, 0, .5); send('sugar', [a, a.clone().lerp(b, .5), b], 4, 5, { s: .8 }); send('protein', [b, b.clone().lerp(a, .5), a], 3, 6, { s: .8 }); }],
  };
}
function cancerStages({ MUT, ARMS, BR, branch, main, TC, onCell, OPEN, N, A }) {
  const few = n => { cell.crowd.want = n; }, along = (c, a, b) => [0, .25, .5, .75, 1].map(k => A(c.getPoint(a + (b - a) * k), 0, 0, 1.2));
  const rec = i => onCell(OPEN + .05, ((cell.flat ? i & ~1 : i) + .5) / 44 * 2 * Math.PI, 1), dnaView = { p: MUT[4], r: 3.3, az: .3, el: .12 }, meet = onCell(OPEN, 2.62, -.2);
  const lone = go => () => { few(0); go(); };
  // the comparison: n tumor cells around, plus whatever moves. T is a point on the normal cell.
  const pair = (n, go) => [null, () => { few(n); if (!n) cell.crowd.now = 0; showTwin(); go?.(p => p.clone().add(twin.group.position), twin.at); }];
  return {
    'vs-meet': pair(0), 'vs-shape': pair(0), 'vs-nucleus': pair(0), 'vs-why': pair(0),
    'vs-dna': pair(0, (T, B) => { // a repair crew at work in the normal nucleus
      for (let i = 0; i < 3; i++) { const p = T(B.nuc(V(-1.2 + i * 1.1, 1.2 - i * .9, 1.6))); send('protein', [A(p, 2.4, 1.6, 1.4), A(p, .2, .1, .4), A(p, -.3, 0, .4), A(p, -2.2, 1.2, 1.4)], 1, 6, { s: 2 }); movers.at(-1).ph = i / 3; }
    }),
    'vs-grow': pair(0, (T, B) => {
      const g = T(B.onCell(B.OPEN, 1.25, .2)); send('signal', [A(g, 1, 4, 2), A(g, .2, 1.6, 1), g], 1, 7, { s: 2 });
      for (let i = 5; i < 12; i += 2) { const e = rec(i); send('signal', [A(e, 1 - i * .1, 3.6, 2.6), A(e, .2, 1.4, .8), e], 2, 4, { s: 1.6 }); movers.at(-1).ph += i * .13 % .5; }
    }),
    'vs-stop': pair(4),
    'vs-stay': pair(0, () => { for (const p of ARMS.slice(0, 3)) scatter('bits', A(p[3], 0, 0, .3), 6, 1.8, 3.5, { s: 1.1 }); }),
    slip: [dnaView, lone(() => { for (const [i, p] of MUT.entries()) { send('photon', [A(p, -2.6, 3.4, 5), A(p, 0, 0, .2)], 1, 3.4, { spin: 0 }); movers.at(-1).ph = i / 5; } })],
    repair: [dnaView, lone(() => { for (const [i, p] of MUT.entries()) { send('protein', [A(p, 2.2, -1.6, 1.8), A(p, .3, .1, .7), A(p, -.3, .1, .7), A(p, -2, -1.2, 1.8)], 2, 6, { s: 1.3 }); movers.at(-1).ph += i / 9; } })],
    gas: [{ p: onCell(OPEN, 1.25, .2), r: 3.4, az: -.1, el: -.2 }, lone(() => { for (let i = 5; i < 12; i++) { const e = rec(i); send('signal', [A(e, 1 - i * .1, 3.6, 2.6), A(e, .2, 1.4, .8), e], 2, 4); movers.at(-1).ph += i * .13 % .5; } })],
    brake: [{ p: N(.6, .3, 1.2), r: 5.4, az: .25, el: .1 }, lone(() => { for (const [i, p] of MUT.entries()) { send('signal', [A(p, 0, 0, .3), A(p, 1.5, 1, 1.6), A(p, 3, 1.4, 1.2)], 1, 5, { to: .1 }); movers.at(-1).ph = i / 5; } })],
    years: [null, () => few(0)],
    alone: [null, () => few(0)],
    pile: [null, () => few(4)],
    tumor: [null, () => few(9)],
    feed: [{ p: A(BR, 1, -1.6, 0), r: 5.4, az: -.15, el: .05 }, () => { for (let i = 0; i < 3; i++) { const a = onCell(OPEN, .3 + i * .16, .3); send('signal', [a, A(a, 1.2, .3, 1.4), A(main.getPoint(.5 + i * .04), -1.2, 0, 1.2)], 3, 5); } send('oxygen', [...along(branch, 0, 1), A(onCell(OPEN, .55, -1.2), 0, 0, .8)], 5, 6); send('sugar', [...along(branch, 0, 1), A(onCell(OPEN, .42, -1.4), 0, 0, .8)], 4, 7); }],
    benign: [null, () => few(9)],
    push: [{ p: ARMS[0][1], r: 4.6, az: -.1, el: .1 }, () => { for (const p of ARMS.slice(0, 3)) scatter('bits', A(p[3], 0, 0, .3), 7, 1.8, 3.5, { s: .7 }); }],
    enter: [{ p: main.getPoint(.36), r: 5.6, az: -.3, el: .05 }, () => { const a = A(ARMS[0][3], 0, 0, 1.2); send('tumorcell', [a, A(a, 1.6, -.2, 1.4), A(main.getPoint(.36), -.3, 0, 1.5), A(main.getPoint(.42), 0, 0, .3)], 2, 8, { s: .9, from: .5, spin: .3 }); }],
    travel: [{ p: main.getPoint(.5), r: 7.5, az: -.35, el: .05 }, () => { send('tumorcell', along(main, .2, .85).map(p => p.add(V(0, 0, -.9))), 2, 11, { s: .85, to: .3, spin: .5 }); }],
    settle: [null, () => { send('tumorcell', along(main, .3, .95), 3, 10, { s: .9, spin: .4 }); }],
    early: [null, () => few(2)],
    find: [{ p: A(TC, 1, -.4, -1), r: 4.2, az: .1, el: .1 }, () => { for (let i = 0; i < 6; i++) { const a = onCell(OPEN, 2.3 + i * .13, .2); send('protein', [A(a, 0, 0, .3), A(a, -.5, .3, 1.1), A(a, 0, 0, .3)], 1, 6, { s: .9 }); movers.at(-1).ph = i / 6; } }],
    kill: [{ p: A(TC, 1.2, -.6, -1.2), r: 3.6, az: .1, el: .1 }, () => { for (let i = 0; i < 9; i++) { const a = A(TC, 1.1, -.6 + (i % 3) * .3, 1.4); send('protein', [a, A(meet, 0, .2 * (i % 3), 1.2), A(meet, 1.6, -1.2 + i * .2, .7)], 1, 3.6, { s: .8 }); movers.at(-1).ph = i * 4 % 9 / 9; } }],
    unhide: [{ p: A(TC, 1, -.4, -1), r: 4, az: .1, el: .1 }, () => { for (let i = 0; i < 10; i++) { const a = onCell(OPEN, 2.25 + i * .09, .4); send('drug', [A(a, -2.6, 2.2 - i * .3, 5), A(a, -.4, .3, 1.8), A(a, 0, 0, .5)], 1, 5, { s: 1.1 }); movers.at(-1).ph = i * 3 % 10 / 10; } }],
    chemo: [null, () => { few(4); send('drug', [...along(branch, 0, 1), V(7, 4, 3), N(1.2, .6, 3.2), N(.3, .4, 2)], 9, 8, { s: 1.6 }); }],
    hope: [null, () => few(0)],
  };
}
function moveAll(t) {
  for (const m of movers) {
    const u = ((t / m.dur + m.ph) % 1), e = u * u * (3 - 2 * u) * .35 + u * .65; m.c.getPoint(e, m.o.position); if (cell.flat) m.o.position.z = 1.2;
    const fade = m.hold ? 1 : Math.min(1, u / .07, (1 - u) / .07); m.o.scale.setScalar(Math.max(.001, m.s * fade * (m.from + (m.to - m.from) * Math.min(1, u * 1.25))));
    m.o.rotation.set(Math.sin(t * m.spin + m.ph * 9) * .5, Math.sin(t * m.spin * .8 + m.ph * 5) * .6, Math.sin(t * m.spin * .5 + m.ph * 7) * .5);
  }
}
// a name that follows one molecule of each kind, so nobody has to guess what is moving
function drawTags() {
  for (const m of movers) if (m.tag) {
    if (!m.e) { m.e = document.createElement('div'); m.e.className = 'lbl mv'; m.e.textContent = m.tag; LB.append(m.e); }
    tmp.copy(m.o.position).project(camera); const x = (tmp.x + 1) / 2 * W, y = (1 - tmp.y) / 2 * H;
    m.e.style.display = st.labels && m.o.scale.x > .3 && x > free.x && x < free.x + free.w - 60 && y > free.y && y < free.y + free.h ? '' : 'none';
    m.e.style.transform = `translate(${(x + 14).toFixed(1)}px,${(y - 28).toFixed(1)}px)`;
  }
}
function startScn(k) { if (st.quest) endQuest(true); st.scn = k; st.sel = null; dossier(); mark(k); document.body.classList.add('scn'); BKSOUND.play('start'); showStep(0); }
function showStep(i) {
  const m = MISSIONS[st.scn]; st.step = i; const [h, x, hl, key] = m.steps[i]; st.hl = hl;
  $('#stMeta').textContent = `${m.n} · stop ${i + 1} of ${m.steps.length}`; $('#stTitle').textContent = h; $('#stText').textContent = x;
  $('#stDots').innerHTML = m.steps.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('');
  $('#stBack').disabled = !i; $('#stNext').textContent = i === m.steps.length - 1 ? 'Finish' : 'Next stop';
  if (i && hl[0]) BKSOUND.part(hl[0]);
  if (cell) { clearMovers(); const [v, go] = stage(key); view = v; go(); reframe(); }
}
function endScn() { clearMovers(); st.scn = null; st.hl = []; mark(null); document.body.classList.remove('scn'); view = null; reframe(); }

// ================= QUIZ =================
function startQuest() {
  if (st.scn) endScn(); if (!cell) return;
  st.sel = null; dossier(); mark('quest'); document.body.classList.add('quest'); BKSOUND.play('start');
  const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // ten questions, always with the ones that only fit this kind of cell
  const own = [], any = []; QUEST.forEach((q, i) => { if (!q[2]) any.push(i); else if (q[2] === kind) own.push(i); else if (q[2].includes(kind)) any.push(i); });
  const order = mix([...own, ...mix(any)].slice(0, 10));
  st.quest = { order, i: 0, res: [], tries: 0, done: false }; ask();
}
function dots() { const q = st.quest; $('#stDots').innerHTML = q.order.map((_, j) => `<i class="${q.res[j] === 1 ? 'ok' : q.res[j] === 0 ? 'no' : j === q.i ? 'on' : ''}"></i>`).join(''); }
function ask() {
  const q = st.quest; q.tries = 0; q.done = false; st.hl = []; dots();
  $('#stMeta').textContent = `Organelle quest · question ${q.i + 1} of ${q.order.length}`; $('#stTitle').textContent = QUEST[q.order[q.i]][0]; $('#stText').textContent = `Click the answer on the cell. You can ${cell.flat ? 'zoom in and drag it around' : 'turn it and zoom in'}.`; $('#stNext').textContent = 'Skip';
  view = null; reframe();
}
// right answers in a row before this one
function run() { const r = st.quest.res; let n = 0; while (r[r.length - 1 - n] === 1) n++; return n; }
function answer(h) {
  const q = st.quest; if (q.done || q.i >= q.order.length || !h) return; const want = QUEST[q.order[q.i]][1];
  if (want.includes(h.id)) { BKSOUND.play('right', q.tries ? 0 : run()); settle(q.tries ? 0 : 1, `${q.tries ? 'Found it' : 'Yes'}. ${P[want[0]].n}: ${P[want[0]].does}`, want[0], h.point); return; }
  q.tries++; BKSOUND.play(q.tries >= 3 ? 'reveal' : 'wrong'); if (q.tries >= 3) settle(0, `It was here. ${P[want[0]].n}: ${P[want[0]].does}`, want[0]);
  else $('#stText').textContent = `That is ${h.id === 'cytoplasm' ? 'the cytoplasm' : P[h.id].n}. Look for this: ${P[want[0]].spot[0]}`;
}
function settle(ok, text, id, point) {
  const q = st.quest; q.done = true; q.res[q.i] = ok; dots(); st.hl = [id]; $('#stText').textContent = text; $('#stNext').textContent = q.i === q.order.length - 1 ? 'See score' : 'Next question';
  view = { ...SPOT[id] }; if (point && id === 'mitochondria') view.p = point.clone(); reframe();
}
function nextQ() {
  const q = st.quest; if (q.i >= q.order.length) { startQuest(); return; } if (!q.done) q.res[q.i] = 0; q.i++;
  if (q.i < q.order.length) { ask(); return; }
  const n = q.res.filter(Boolean).length, best = Math.max(n, +store.get('bkCellBest') || 0); store.set('bkCellBest', best); BKSOUND.play('done'); st.hl = []; dots(); view = null;
  $('#stMeta').textContent = 'Organelle quest · finished'; $('#stTitle').textContent = `${n} out of ${q.order.length} on the first try`; $('#stText').textContent = `Your best so far is ${best}. Press End to read about the parts, then try again.`; $('#stNext').textContent = 'Play again'; reframe();
}
function endQuest() { st.quest = null; st.hl = []; mark(null); document.body.classList.remove('quest'); view = null; reframe(); }
$('#stNext').onclick = () => { if (st.quest) nextQ(); else if (st.step < MISSIONS[st.scn].steps.length - 1) showStep(st.step + 1); else { BKSOUND.play('done'); endScn(); } };
$('#stBack').onclick = () => { if (st.scn && st.step) showStep(st.step - 1); };
$('#stClose').onclick = () => { st.quest ? endQuest() : endScn(); };

// ================= GO =================
let last = 0, T = 0;
function frame(now) {
  requestAnimationFrame(frame);
  pace(now - last); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; T += dt;
  if (!calm) { cell.animate(T); twin?.animate(T); } moveAll(T); placeCamera(dt, T); lights(dt);
  for (const c of [cell, twin]) if (c?.ghost) c.ghost.material.uniforms.k.value = Math.max(0, Math.min(1, (cam.d - 22) / 12));
  renderer.render(scene, camera); drawTwin(); drawLabels(); drawTags();
}
function start() {
  showLook(); BKSOUND.depth(.6); // the same music, heard from inside a cell
  if (!renderer) { // no 3D on this device: the list and the facts still work
    document.body.classList.add('no3d'); $('#loadTxt').textContent = 'This device cannot show the 3D cell, but you can still read about every part in the list.'; lists(); $('#kind').remove(); $('#simpleBtn').remove(); resize(); dossier(); return;
  }
  const [k, id] = readHash(); setWords(k); setupScene(); useCell(k); lists(); makeLabels(); dossier(); resize(); addEventListener('resize', resize);
  document.fonts?.ready.then(() => { measure(); layout(); reframe(); });
  if (id) select(id); requestAnimationFrame(frame);
  $('#load').style.opacity = 0; setTimeout(() => $('#load').remove(), 500);
}
setTimeout(start, 30); // let the loading text show first

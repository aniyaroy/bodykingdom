// The animal explorer: camera, layers, clicking, labels, the jump into cells, and missions.
// Words are in inside-data.js. Outlines, flow lines and cell labels are in inside-map.json, and the pictures in img/inside/ (made by pipeline/animals/).
'use strict';
{
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = $('#stage'), ctx = cv.getContext('2d');
const sysName = s => A.sys?.[s] || SYS[s][0]; // some animals need their own word, like water flow in a sponge
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t);
const narrow = () => innerWidth <= 860;

// ---------- which animals are open ----------
let pts = 0; try { pts = JSON.parse(localStorage.getItem('bkGame'))?.state?.pts || 0; } catch { /* private mode */ }
const level = BKRULES.levelOf(pts), all = $('meta[name="bk-unlock"]').content === 'all';
const lv = k => ANIMALS.findIndex(a => a.k === k) + 1, isOpen = k => all || lv(k) <= level;

// ---------- state ----------
let MAP, key = '', A, M, organs = []; // A: words, M: shapes, organs: [{k, n, s, d (Path2D), ...}], small ones first
const st = { sel: null, hover: null, labels: true, scn: null, step: 0, wipe: 0, wipeTo: 1, hl: [] }; // wipe: 0 outside, 1 see-through
let W = 0, H = 0, D = 1, fit = 1, moved = false;
const cam = { x: 0, y: 0, s: 1 }, to = { x: 0, y: 0, s: 1 };
let mic = null; // the open cell close-up: { id, im, lb, t, out, x, y, s, tx, ty, ts, min, organ }
const pics = {};
function pic(src) { return pics[src] ||= new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => { delete pics[src]; no(new Error(src)); }; im.src = src; }); }

// ---------- the space the panels leave ----------
function room() {
  const top = el => { const b = el.getBoundingClientRect(); return b.height ? b.top : H; };
  const t = $('#kind').getClientRects().length ? $('#kind').getBoundingClientRect().bottom : $('#top').getBoundingClientRect().bottom;
  if (narrow()) { const story = document.body.classList.contains('scn'), low = story ? $('#story') : document.body.classList.contains('dos-open') ? $('#dos') : $('#rail'); return { l: 8, r: W - 8, t: t + 8, b: top(low) - 8 }; }
  const l = mic && !mic.out ? 14 : $('#rail').getBoundingClientRect().right + 14, dos = $('#dos').getBoundingClientRect(), r = dos.width ? dos.left - 14 : W - 14, low = document.body.classList.contains('scn') ? $('#story') : $('#cmd');
  return { l, r, t: t + 12, b: top(low) - 12 };
}
const side = () => (st.labels && !narrow() ? 128 : 0); // room for the label columns
function whole() {
  const q = room(), [x, y, w, h] = M.box, m = side(); fit = Math.max(.05, Math.min((q.r - q.l - m * 2) / w, (q.b - q.t) / h));
  return { s: fit, x: x + w / 2 - ((q.l + q.r) / 2 - W / 2) / fit, y: y + h / 2 - ((q.t + q.b) / 2 - H / 2) / fit };
}
function near(boxes, k = 3.4) {
  const q = room(), x0 = Math.min(...boxes.map(b => b[0])), y0 = Math.min(...boxes.map(b => b[1])), x1 = Math.max(...boxes.map(b => b[2])), y1 = Math.max(...boxes.map(b => b[3]));
  const w = whole(), s = clamp(Math.min((q.r - q.l) * .56 / (x1 - x0), (q.b - q.t) * .6 / (y1 - y0)), w.s, w.s * k);
  return s <= w.s * 1.04 ? w : { s, x: (x0 + x1) / 2 - ((q.l + q.r) / 2 - W / 2) / s, y: (y0 + y1) / 2 - ((q.t + q.b) / 2 - H / 2) / s };
}
function aim(v, now) { Object.assign(to, v); if (now || calm) Object.assign(cam, v); }
function reframe(now) { moved = false; if (!M) return; const hl = lit(); aim(hl.length ? near(hl.map(k => M.organs[k].box)) : whole(), now); }
const lit = () => (st.scn ? st.hl : st.sel ? [st.sel] : []).filter(k => M.organs[k]);
const w2s = (x, y) => [(x - cam.x) * cam.s + W / 2, (y - cam.y) * cam.s + H / 2], s2w = (x, y) => [(x - W / 2) / cam.s + cam.x, (y - H / 2) / cam.s + cam.y];
function size() {
  document.documentElement.style.setProperty('--top', $('#top').getBoundingClientRect().bottom + 10 + 'px');
  document.documentElement.style.setProperty('--cmdh', $('#cmd').offsetHeight + 22 + 'px');
  D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D;
  if (M && !moved) reframe(true); if (mic) micFit(true);
}

// ---------- drawing ----------
let IM = {}; // layer name -> picture
function layers(alpha) { const [x, y, w, h] = M.box; ctx.globalAlpha = alpha; for (const l of M.layers) if (IM[l]) ctx.drawImage(IM[l], x, y, w, h); ctx.globalAlpha = 1; }
const COL = { blood: ['#ff6b7a', '#9ff0cf'], food: ['#ffcf6b'], air: ['#a9ecff'], nerve: ['#dcc6ff'] };
const spr = {};
function dot(c) {
  if (spr[c]) return spr[c]; const k = document.createElement('canvas'); k.width = k.height = 48; const x = k.getContext('2d'), g = x.createRadialGradient(24, 24, 0, 24, 24, 24);
  g.addColorStop(0, '#fff'); g.addColorStop(.16, c); g.addColorStop(.36, c + '66'); g.addColorStop(1, c + '00'); x.fillStyle = g; x.fillRect(0, 0, 48, 48); return spr[c] = k;
}
const FLOW_OF = { circulatory: 'blood', digestive: 'food', respiratory: 'air', nervous: 'nerve', sensory: 'nerve' };
function flows(now) {
  const hl = lit(), on = new Set(hl.map(k => FLOW_OF[A.o[k].s])); ctx.globalCompositeOperation = 'lighter';
  for (const f of M.lines) {
    const mine = on.has(f.k), dim = hl.length && !mine; if (dim) continue;
    const im = dot(COL[f.k][f.k === 'blood' && key !== 'frog' ? 1 : 0]), r = clamp(9 / cam.s ** .5, 3.5, 26), n = Math.max(2, Math.round(f.len / 130));
    for (let i = 0; i < n; i++) { const u = calm ? (i + .5) / n : (i / n + now * f.v / f.len) % 1, p = f.pts[Math.floor(u * (f.pts.length - 1))]; ctx.globalAlpha = Math.min(1, u * 9, (1 - u) * 9) * (mine ? 1 : .8); ctx.drawImage(im, p[0] - r, p[1] - r, r * 2, r * 2); }
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
function organOn(o, line) { // paint one organ on its own, bright, with a glowing edge
  const [x, y, w, h] = M.box, src = !o.on && o.k !== 'membrane' ? 'inside' : o.on || 'glass'; ctx.save(); ctx.clip(o.d, 'evenodd');
  if (src === 'outside') { ctx.globalAlpha = .75; } if (IM[src]) ctx.drawImage(IM[src], x, y, w, h); ctx.restore();
  ctx.save(); ctx.shadowColor = SYS[o.s][1]; ctx.shadowBlur = 14 * D; ctx.strokeStyle = SYS[o.s][1]; ctx.lineWidth = line / cam.s; ctx.lineJoin = 'round'; ctx.stroke(o.d); ctx.restore();
}
let last = 0, clock = 0;
function frame(ms) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (ms - last) / 1000); last = ms; clock += dt; if (!M) return;
  const k = calm ? 1 : 1 - Math.pow(.0012, dt); for (const q of ['x', 'y']) cam[q] += (to[q] - cam[q]) * k; cam.s *= Math.pow(to.s / cam.s, k);
  st.wipe = calm ? st.wipeTo : st.wipe + clamp(st.wipeTo - st.wipe, -dt * .9, dt * .9);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  const mt = mic ? ease(mic.t) : 0;
  if (mt < 1) {
    ctx.globalAlpha = 1; let s = cam.s; const z = 1 + mt * 5, [cx, cy] = mic ? w2s(...mic.at) : [W / 2, H / 2]; // dive toward the organ
    ctx.setTransform(D * z, 0, 0, D * z, D * cx * (1 - z), D * cy * (1 - z)); ctx.transform(s, 0, 0, s, W / 2 - cam.x * s, H / 2 - cam.y * s);
    const [x, y, w, h] = M.box, breath = key === 'jellyfish' && !calm ? Math.max(0, Math.sin(clock * 1.7)) ** 3 : 0;
    if (breath) { const px = x + w / 2, py = y + h * .28; ctx.translate(px, py); ctx.scale(1 - .045 * breath, 1 + .03 * breath); ctx.translate(-px, -py); }
    const cut = x - 20 + (w + 40) * ease(st.wipe);
    if (st.wipe > 0) {
      ctx.save(); if (st.wipe < 1) { ctx.beginPath(); ctx.rect(x - 40, y - 40, cut - x + 40, h + 80); ctx.clip(); }
      const hl = lit().map(k => organs.find(o => o.k === k)); layers(hl.length ? .24 : 1); for (const o of hl) organOn(o, 2); flows(clock);
      if (st.hover && !hl.includes(st.hover)) organOn(st.hover, 1.6); ctx.restore();
    }
    if (st.wipe < 1 && IM.outside) {
      ctx.save(); if (st.wipe > 0) { ctx.beginPath(); ctx.rect(cut, y - 40, x + w + 60 - cut, h + 80); ctx.clip(); } ctx.drawImage(IM.outside, x, y, w, h); ctx.restore();
      if (st.wipe > 0) { const g = ctx.createLinearGradient(cut - 60, 0, cut + 8, 0); g.addColorStop(0, '#7fe3ff00'); g.addColorStop(.85, '#7fe3ff55'); g.addColorStop(1, '#e8fbff'); ctx.fillStyle = g; ctx.fillRect(cut - 60, y - 20, 64, h + 40); }
    }
  }
  if (mic) drawMic(dt, mt);
  labels();
}

// ---------- labels ----------
const box = $('#labels'); let sig = '';
function labels() {
  let L = [];
  if (mic) { if (mic.t > .9 && !mic.out) L = mic.lb.map(([n, x, y], i) => ({ n, i, c: '#7fe3ff', p: [(x - mic.x) * mic.s + W / 2, (y - mic.y) * mic.s + H / 2], on: mic.pick === i })); }
  else if (st.wipe > .97) {
    const hl = lit(); L = organs.filter(o => hl.length ? hl.includes(o.k) : st.labels && o.l && !narrow() && !moved || o === st.hover && narrow()).map(o => ({ n: o.n, k: o.k, c: SYS[o.s][1], p: w2s(...o.at) }));
  }
  const q = room(); L = L.filter(l => l.p[0] > q.l && l.p[0] < q.r && l.p[1] > q.t - 10 && l.p[1] < q.b + 10);
  const now = JSON.stringify([q, L]); if (now === sig) return; sig = now;
  // two columns beside the animal, or right beside the point when there are only a few
  const cols = !mic && !lit().length && !narrow(), lines = [], html = [], mid = cols ? (() => { const s = L.map(l => l.p[0]).sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; })() : (q.l + q.r) / 2, gap = 27;
  for (const left of [true, false]) {
    const c = L.filter(l => (l.p[0] < mid) === left).sort((a, b) => a.p[1] - b.p[1]); let y = -1e9; c.forEach(l => { l.y = y = Math.max(l.p[1] - (cols ? 0 : 26), y + gap, q.t + 14); });
    let b = q.b - 12; for (const l of [...c].reverse()) { l.y = Math.min(l.y, b); b = l.y - gap; }
    for (const l of c) {
      const w = l.n.length * (narrow() ? 6.4 : 8.1) + 34, x = cols ? (left ? Math.max(q.l, M ? w2s(M.box[0], 0)[0] - 22 - w : 0) : Math.min(q.r - w, w2s(M.box[0] + M.box[2], 0)[0] + 22)) : clamp(left ? l.p[0] - w - 34 : l.p[0] + 34, q.l, q.r - w);
      const ex = clamp(l.p[0], x, x + w); lines.push(`<line x1="${l.p[0]}" y1="${l.p[1]}" x2="${ex === l.p[0] ? ex : left ? x + w : x}" y2="${l.y}"/><circle cx="${l.p[0]}" cy="${l.p[1]}" r="3.4"/>`);
      html.push(`<div class="lbl${l.on ? ' on' : ''}" ${l.k ? `data-k="${l.k}"` : `data-i="${l.i}"`} style="--c:${l.c};left:${x.toFixed(1)}px;top:${(l.y - 12).toFixed(1)}px"><i></i>${esc(l.n)}</div>`);
    }
  }
  box.innerHTML = `<svg>${lines.join('')}</svg>${html.join('')}`;
}
box.onclick = e => { const b = e.target.closest('.lbl'); if (b) b.dataset.k ? select(b.dataset.k) : micPick(+b.dataset.i); };

// ---------- cells ----------
const cellOf = id => id.startsWith('h:') ? { src: `img/micro/${id.slice(2)}-cells.webp`, lb: HUMAN_CELLS[id.slice(2)], human: true } : { src: `img/inside/cells/${id}.webp`, lb: MAP.cells[id] };
async function micOpen(id, organ) {
  if (mic?.id === id && !mic.out) { mic.organ = organ; return; }
  const c = cellOf(id), o = M.organs[organ], want = micOpen.n = (micOpen.n || 0) + 1; let im;
  try { im = await pic(c.src); } catch { $('#note').textContent = 'That picture could not load. Check your connection and try again.'; return; }
  if (want !== micOpen.n) return;
  mic = { id, ...c, im, organ, at: o.at, t: calm ? 1 : 0, out: false, x: 800, y: 500, pick: null }; st.wipe = st.wipeTo = 1; document.body.classList.remove('outside'); document.body.classList.add('mic', 'dos-open'); st.hover = null; card(); micFit(true); BKSOUND.play('cells');
}
function micFit(now) { // on a phone the picture only has to fill the part above the panels, and it starts between the labels
  const q = room(), mx = narrow() ? mic.lb.reduce((n, l) => n + l[1], 0) / mic.lb.length : 800; mic.low = narrow() ? q.b + 20 : H; mic.min = Math.max(W / 1600, mic.low / 1000); Object.assign(mic, { ts: mic.min, tx: mx - ((q.l + q.r) / 2 - W / 2) / mic.min, ty: 500 - ((q.t + q.b) / 2 - H / 2) / mic.min }); micClamp(); if (now) Object.assign(mic, { x: mic.tx, y: mic.ty, s: mic.ts }); }
function micClamp() { mic.ts = clamp(mic.ts, mic.min, mic.min * 4); const a = W / 2 / mic.ts; mic.tx = clamp(mic.tx, a, 1600 - a); mic.ty = clamp(mic.ty, H / 2 / mic.ts, 1000 - (mic.low - H / 2) / mic.ts); }
function micClose(quiet) { micOpen.n = (micOpen.n || 0) + 1; if (!mic || mic.out) return; mic.out = true; document.body.classList.remove('mic'); if (!quiet) BKSOUND.play('rise'); card(); if (calm) mic = null; }
function micPick(i) { mic.pick = i; const [, x, y] = mic.lb[i], q = room(); mic.ts = Math.max(mic.ts, mic.min * 1.35); mic.tx = x - ((q.l + q.r) / 2 - W / 2) / mic.ts; mic.ty = y - ((q.t + q.b) / 2 - H / 2) / mic.ts; micClamp(); card(); BKSOUND.play('tap'); }
function drawMic(dt, mt) {
  mic.t = clamp(mic.t + (mic.out ? -dt : dt) * 1.3, 0, 1); if (mic.out && mic.t === 0) { mic = null; return; }
  const k = calm ? 1 : 1 - Math.pow(.0012, dt); mic.x += (mic.tx - mic.x) * k; mic.y += (mic.ty - mic.y) * k; mic.s *= Math.pow(mic.ts / mic.s, k);
  const [cx, cy] = w2s(...mic.at), z = .3 + .7 * mt, r = Math.hypot(W, H) * mt; ctx.setTransform(D, 0, 0, D, 0, 0); ctx.save(); if (mt < 1) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip(); }
  ctx.globalAlpha = Math.min(1, mt * 2.2); const x = W / 2 - mic.x * mic.s, y = H / 2 - mic.y * mic.s; ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); ctx.drawImage(mic.im, x, y, 1600 * mic.s, 1000 * mic.s); ctx.restore();
  if (mt > .02 && mt < 1) { ctx.strokeStyle = '#7fe3ff'; ctx.globalAlpha = 1 - mt; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
}

// ---------- cards and lists ----------
function card() {
  const d = $('#dos'), x = '<button id="dosX" aria-label="Close"></button>'; let h;
  if (!isOpen(key)) h = `<span class="hd">Level ${lv(key)}</span><h2>${esc(ANIMALS[lv(key) - 1].n)}</h2><p>You will see inside this one when you reach level ${lv(key)}. You are at level ${level} now.</p><a class="btn pri" style="display:grid;place-items:center;text-decoration:none" href="index.html">Play to level up</a>`;
  else if (mic && !mic.out) {
    const o = A.o[mic.organ]; h = `<div class="tag" style="--c:${SYS[o.s][1]}"><i></i><span class="hd">Cells of the ${esc(ANIMALS[lv(key) - 1].n)}</span></div><h2>${esc(o.n)}</h2><button class="btn pri" data-a="out">Back to the ${esc(ANIMALS[lv(key) - 1].n.split(' ').pop().toLowerCase())}</button>
      <div>${mic.lb.map(([n, , , t], i) => `<button class="cl" data-i="${i}" aria-pressed="${mic.pick === i}"><b>${esc(n)}</b>${esc(t)}</button>`).join('')}</div><small class="src">${mic.human ? 'This picture comes from the human map, because these cells look much the same in both.' : 'Drawn for Body Kingdom. Colors are added, and sizes are not to scale.'}</small>`;
  } else if (st.sel) {
    const o = A.o[st.sel], sn = sysName(o.s), c = SYS[o.s][1], same = organs.filter(q => q.s === o.s && q.k !== st.sel); h = `<div class="tag" style="--c:${c}"><i></i><span class="hd">${sn}</span></div><h2>${esc(o.n)}</h2><p>${esc(o.t)}</p>${o.c ? '<button class="btn pri" data-a="cell">Zoom to its cells</button>' : ''}
      <p class="like" style="--c:${c}"><b>Compared with you</b>${esc(o.y)}</p>${same.length ? `<div class="hd">${sn} too</div><div class="chips">${same.map(q => `<button class="chip" data-k="${q.k}" style="--c:${c}"><i></i>${esc(q.n)}</button>`).join('')}</div>` : ''}`;
  } else h = `<span class="hd">Level ${lv(key)} of 52</span><h2>${esc(ANIMALS[lv(key) - 1].n)}</h2><p>${esc(A.t)}</p><div style="--c:#7fe3ff"><div class="hd">What it does not have</div><ul class="no">${A.no.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div><p class="like" style="--c:#ffd166"><b>Try this</b>Click a part, then zoom to its cells.</p><small class="src">${esc(A.view)}</small>`;
  d.innerHTML = x + h; d.scrollTop = 0;
}
$('#dos').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; if (b.id === 'dosX') { if (mic) micClose(); document.body.classList.remove('dos-open'); if (!moved) reframe(); return; }
  if (b.dataset.k) select(b.dataset.k); else if (b.dataset.i) micPick(+b.dataset.i); else if (b.dataset.a === 'cell') micOpen(A.o[st.sel].c, st.sel); else if (b.dataset.a === 'out') micClose();
};
function select(k) {
  if (st.scn) endGo(true); if (mic) micClose(true); if (k && st.wipeTo < 1) skin(false);
  st.sel = k; document.body.classList.toggle('dos-open', !!k); mark(); card(); reframe(); if (k) BKSOUND.play({ excretory: 'urinary', energy: 'energy', glands: 'endocrine', outer: 'integumentary', cell: 'membrane' }[A.o[k].s] || A.o[k].s);
}
function mark() { const hl = lit(); for (const b of document.querySelectorAll('.pt')) b.setAttribute('aria-current', hl.includes(b.dataset.k)); if (st.sel) document.querySelector(`.pt[data-k="${st.sel}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center' }); }
function list() {
  const open = isOpen(key), order = Object.keys(SYS); $('#railHd').textContent = open ? `${organs.length} parts` : 'Still locked';
  $('#list').innerHTML = Object.entries(A.o).filter(([k]) => M.organs[k]).sort((a, b) => order.indexOf(a[1].s) - order.indexOf(b[1].s)).map(([k, o]) => `<li><button class="pt" data-k="${k}" style="--c:${SYS[o.s][1]}" ${open ? '' : 'disabled'} aria-label="${esc(o.n)}"><canvas width="76" height="76"></canvas><span><b>${esc(open ? o.n : '?')}</b><small>${sysName(o.s)}</small></span></button></li>`).join('');
  $('#note').textContent = open ? 'Colors are added so you can tell the parts apart.' : '';
  if (!open) return;
  for (const o of organs) { // a small portrait of each organ
    const c = document.querySelector(`.pt[data-k="${o.k}"] canvas`), im = IM[o.on || (o.k === 'membrane' ? 'glass' : 'inside')]; if (!c || !im) continue;
    const x = c.getContext('2d'), [x0, y0, x1, y1] = o.box, big = Math.max(x1 - x0, y1 - y0), s = big > 260 ? 260 : big * 1.12, [cx, cy] = big > 260 ? o.at : [(x0 + x1) / 2, (y0 + y1) / 2], z = 76 / s, [a, b, w, h] = M.box;
    x.setTransform(z, 0, 0, z, 38 - cx * z, 38 - cy * z); x.clip(o.d, 'evenodd'); x.drawImage(im, a, b, w, h);
  }
}
$('#list').onclick = e => { const b = e.target.closest('.pt'); if (b) select(b.dataset.k === st.sel && !mic ? null : b.dataset.k); };
$('#whole').onclick = () => select(null);
function kinds() {
  $('#kind').innerHTML = INSIDE_READY.map(k => { const i = lv(k) - 1; return `<button data-kind="${k}" aria-pressed="${k === key}" class="${isOpen(k) ? '' : 'lock'}" aria-label="${esc(ANIMALS[i].n)}${isOpen(k) ? '' : `, opens at level ${i + 1}`}"><i class="hx" style="background-position:${i % 8 / 7 * 100}% ${Math.floor(i / 8) / 6 * 100}%"></i>${isOpen(k) ? esc(ANIMALS[i].n.split(' ').pop()) : `Level ${i + 1}`}</button>`; }).join('');
}
$('#kind').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.kind !== key) location.hash = b.dataset.kind; else if (isOpen(key)) { if (st.scn || st.sel) select(null); document.body.classList.toggle('dos-open'); if (!moved) reframe(); } };

// ---------- outside or see-through ----------
function skin(on) { st.wipeTo = on ? 0 : 1; document.body.classList.toggle('outside', on); $('#skinBtn').setAttribute('aria-pressed', on); }
$('#skinBtn').onclick = () => { if (!isOpen(key)) return; if (mic) micClose(true); if (st.scn) endGo(true); if (st.wipeTo) { st.sel = null; mark(); card(); reframe(); skin(true); } else skin(false); };
$('#lblBtn').onclick = () => { st.labels = !st.labels; $('#lblBtn').setAttribute('aria-pressed', st.labels); if (!moved) reframe(); };

// ---------- missions ----------
function missions() { $('#missions').innerHTML = isOpen(key) ? A.go.map((g, i) => `<button class="ms" data-i="${i}">${esc(g.n)}</button>`).join('') : '<span class="note">Missions open with the animal.</span>'; }
$('#missions').onclick = e => { const b = e.target.closest('.ms'); if (b) startGo(+b.dataset.i); };
function startGo(i) { if (mic) micClose(true); skin(false); st.scn = A.go[i]; st.sel = null; st.step = 0; document.body.classList.add('scn'); document.body.classList.remove('dos-open'); document.querySelectorAll('.ms').forEach((b, j) => b.classList.toggle('on', i === j)); BKSOUND.play('start'); stop(); }
function stop() {
  const g = st.scn, [n, t, hl, cell] = g.s[st.step], end = st.step === g.s.length - 1; st.hl = hl; $('#stMeta').textContent = `${g.n} · stop ${st.step + 1} of ${g.s.length}`; $('#stTitle').textContent = n; $('#stText').textContent = t;
  $('#stDots').innerHTML = g.s.map((_, i) => `<i class="${i <= st.step ? 'on' : ''}"></i>`).join(''); $('#stBack').disabled = !st.step; $('#stNext').textContent = end ? 'Finish' : 'Next stop'; mark();
  if (cell) micOpen(cell, hl[0]); else if (mic) micClose(true); else micOpen.n = (micOpen.n || 0) + 1; reframe();
}
function endGo(quiet) { st.scn = null; st.hl = []; document.body.classList.remove('scn'); document.querySelectorAll('.ms').forEach(b => b.classList.remove('on')); if (mic) micClose(true); mark(); card(); if (!quiet) reframe(); }
$('#stNext').onclick = () => { if (st.step < st.scn.s.length - 1) { st.step++; stop(); } else { BKSOUND.play('done'); endGo(); } };
$('#stBack').onclick = () => { if (st.step) { st.step--; stop(); } };
$('#stClose').onclick = () => endGo();

// ---------- pointer, wheel and keys ----------
const down = new Map(); let pinch = 0, start = null;
function pick(sx, sy) {
  if (mic || st.wipeTo < 1 || !isOpen(key)) return null; const [x, y] = s2w(sx, sy); ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const r of [0, 6, 11]) for (let a = 0; a < (r ? 8 : 1); a++) { const px = x + Math.cos(a * .785) * r / cam.s, py = y + Math.sin(a * .785) * r / cam.s, o = organs.find(o => (!r || o.area < 45000) && ctx.isPointInPath(o.d, px, py, 'evenodd')); if (o) return o; }
  return null;
}
function pan(dx, dy) { if (mic) { mic.tx -= dx / mic.ts; mic.ty -= dy / mic.ts; micClamp(); mic.x = mic.tx; mic.y = mic.ty; } else { moved = true; to.x -= dx / cam.s; to.y -= dy / cam.s; cam.x = to.x; cam.y = to.y; } }
function zoom(f, sx, sy) {
  if (!M) return; const q = room(); sx ??= (q.l + q.r) / 2; sy ??= (q.t + q.b) / 2;
  if (mic) { if (mic.out) return; if (f < 1 && mic.ts <= mic.min * 1.01) { if (!st.scn) micClose(); return; } const x = (sx - W / 2) / mic.ts + mic.tx, y = (sy - H / 2) / mic.ts + mic.ty; mic.ts = clamp(mic.ts * f, mic.min, mic.min * 4); mic.tx = x - (sx - W / 2) / mic.ts; mic.ty = y - (sy - H / 2) / mic.ts; micClamp(); return; }
  const full = whole().s, x = (sx - W / 2) / to.s + to.x, y = (sy - H / 2) / to.s + to.y, s = clamp(to.s * f, full * .7, full * 9);
  if (f > 1 && s >= full * 6.5 && !st.scn) { const o = pick(sx, sy); if (o?.c) { st.sel = o.k; mark(); moved = false; reframe(); micOpen(o.c, o.k); return; } } // deep enough: go on into the cells
  moved = true; to.s = s; to.x = x - (sx - W / 2) / s; to.y = y - (sy - H / 2) / s; if (s <= full * .98 && f < 1) { moved = false; aim(whole()); } BKSOUND.zoom?.(s / full);
}
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); down.set(e.pointerId, [e.clientX, e.clientY]); start = down.size === 1 ? [e.clientX, e.clientY] : null; pinch = 0; cv.classList.add('drag'); });
cv.addEventListener('pointermove', e => {
  const p = down.get(e.pointerId);
  if (!p) { const o = pick(e.clientX, e.clientY), t = $('#tip'); st.hover = o; cv.classList.toggle('hot', !!o); t.classList.toggle('show', !!o); if (o) { t.textContent = o.n; t.style.left = Math.min(W - 170, e.clientX + 14) + 'px'; t.style.top = e.clientY + 16 + 'px'; } return; }
  if (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 5) return; start = null; $('#tip').classList.remove('show');
  if (down.size === 1) pan(e.clientX - p[0], e.clientY - p[1]); down.set(e.pointerId, [e.clientX, e.clientY]);
  if (down.size === 2) { const [a, b] = [...down.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; }
});
const up = e => { const tap = start && down.has(e.pointerId) && e.type === 'pointerup'; down.delete(e.pointerId); pinch = 0; if (!down.size) cv.classList.remove('drag'); if (tap && !mic && !st.scn && M) { const o = pick(e.clientX, e.clientY); if (o || st.sel) select(o ? o.k : null); } start = null; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { st.hover = null; $('#tip').classList.remove('show'); });
cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-clamp(e.deltaY, -120, 120) * .0024), e.clientX, e.clientY); }, { passive: false });
$('#zin').onclick = () => zoom(1.5); $('#zout').onclick = () => zoom(1 / 1.5); $('#zfit').onclick = () => { if (mic) micClose(); select(null); };
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (st.scn) endGo(); else if (mic) micClose(); else if (st.sel) select(null); }
  else if (e.target === cv && (e.key === '+' || e.key === '=')) zoom(1.3); else if (e.target === cv && e.key === '-') zoom(1 / 1.3);
  else if (e.target === cv && e.key.startsWith('Arrow')) { e.preventDefault(); pan({ ArrowLeft: 60, ArrowRight: -60 }[e.key] || 0, { ArrowUp: 60, ArrowDown: -60 }[e.key] || 0); }
});

// ---------- open an animal ----------
async function show(k) {
  if (!INSIDE_READY.includes(k)) k = INSIDE_READY.filter(isOpen).pop() || INSIDE_READY[0]; const want = show.k = k;
  if (st.scn) endGo(true); micOpen.n = (micOpen.n || 0) + 1; mic = null; document.body.classList.remove('mic', 'dos-open'); M = null; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); box.innerHTML = sig = '';
  const L = $('#load'); L.style.display = ''; L.style.opacity = 1; $('#loadTxt').textContent = `Meeting the ${ANIMALS[lv(k) - 1].n.toLowerCase()}…`;
  MAP ||= await fetch('inside-map.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const map = MAP.animals[k], names = isOpen(k) ? ['outside', ...map.layers] : ['outside'], got = await Promise.all(names.map(n => pic(`img/inside/${k}/${n}.webp`))); if (want !== show.k) return;
  key = k; A = INSIDE[k]; IM = Object.fromEntries(names.map((n, i) => [n, got[i]])); M = map;
  organs = Object.entries(A.o).filter(([o]) => M.organs[o]).map(([o, w]) => ({ k: o, ...M.organs[o], ...w, d: new Path2D(M.organs[o].d) })).sort((a, b) => a.area - b.area);
  M.lines ||= Object.entries(M.flows).flatMap(([f, ls]) => ls.map(l => { const pts = []; let len = 0; for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / 3)); len += d; for (let j = 0; j < n; j++) pts.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)]); } return { k: f, pts, len, v: { blood: 90, food: 60, air: 80, nerve: 330 }[f] }; }));
  Object.assign(st, { sel: null, hover: null, wipe: 0, wipeTo: isOpen(k) ? 1 : 0 }); document.body.classList.toggle('outside', !isOpen(k)); $('#skinBtn').setAttribute('aria-pressed', false); $('#skinBtn').hidden = !isOpen(k);
  $('#name').textContent = ANIMALS[lv(k) - 1].n; $('#sub').textContent = A.sub; document.title = `Body Kingdom: inside the ${ANIMALS[lv(k) - 1].n.toLowerCase()}`;
  document.body.classList.toggle('dos-open', !isOpen(k)); document.body.classList.toggle('shut', !isOpen(k)); kinds(); list(); missions(); card(); size(); reframe(true); L.style.opacity = 0; setTimeout(() => { if (show.k === k) L.style.display = 'none'; }, 500);
}
const go = () => show(location.hash.slice(1)).catch(() => { $('#loadTxt').textContent = 'This page could not load. Check your connection and try again.'; });
addEventListener('hashchange', go); addEventListener('resize', size); document.fonts?.ready.then(size); size(); go(); requestAnimationFrame(frame);
window.BKINSIDE = { st, organs: () => organs, mic: () => mic, at: k => w2s(...M.organs[k].at) }; // for tests
}

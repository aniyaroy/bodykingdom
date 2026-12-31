// Free flight: steer your own ship, and whatever you pass close to is discovered.
"use strict";
const fly = { on: false, v: 0, push: 0, stick: null, sx: 0, sy: 0, cruise: false, keys: {}, auto: null, bump: 0, bumpOn: null, out: 0, near: null, last: V3(), nz: 0, lead: null, leadT: 0, wait: 0, told: false };
const _f = V3(), _d = V3(), _c = V3(), _p = V3();
const inAll = id => ALL.some(a => a[1].id === id), left = r => ALL.filter(a => a[0] === r && !S.seen[a[1].id]).length;
const camDir = v => v.set(Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), Math.cos(cam.yaw) * Math.cos(cam.pitch));
const canFly = () => started && !seq && !moving && LADDER.includes(here.id);
function found(o) { // the first time you reach a place, however you got there
  const n = nDone(); if (o.id === "earth") done("home"); if (o.id === "saturn") done("ring");
  if (S.seen[o.id] || !inAll(o.id)) return false;
  S.seen[o.id] = 1; S.news[o.id] = 1; save(); count(); makeSeen(); sfx("find"); if (!fly.on && nDone() === n) toast(`New discovery: ${o.d.name}`, "Added to your Atlas"); return true;
}
function startFly() {
  if (fly.on || !canFly()) return; closePanel(); focus = null; labels.forEach(l => l[1].classList.remove("on"));
  cam.free.copy(camera.position).addScaledVector(camDir(_d), -.5); cam.at.copy(cam.free); cam.off.set(0, 0, 0); cam.dist = cam.gDist = .5; cam.gYaw = cam.yaw; cam.gPitch = cam.pitch;
  Object.assign(fly, { on: true, v: 0, push: 0, cruise: false, auto: null, bump: 0, bumpOn: null, out: 0, near: null, lead: null, leadT: 0, wait: 0 }); document.body.classList.add("flying"); stickText();
  if (!fly.told) { fly.told = true; toast("You are flying", matchMedia("(pointer:coarse)").matches ? "Hold Fly and slide your thumb to steer." : "Hold Fly and drag to steer, or use W, A, S and D."); }
}
function stopFly() { if (!fly.on) return; Object.assign(fly, { on: false, cruise: false, auto: null, stick: null, sx: 0, sy: 0, v: 0, push: 0 }); cam.free.set(0, 0, 0); document.body.classList.remove("flying"); $("fcard").classList.remove("open"); stickText(); }
function keepFlying(id, opt = {}) { stopFly(); go(id, { ...opt, then() { if (LADDER.includes(id)) startFly(); } }); }
function stickText() { $("stick").classList.toggle("go", !!(fly.stick || fly.cruise)); $("stickT").textContent = fly.cruise ? "Stop" : "Fly"; }

function flyStep(dt) {
  document.body.classList.toggle("canfly", canFly()); U.fill.value += ((fly.on ? .17 : .035) - U.fill.value) * Math.min(1, dt * 3); // the ship's lamp, so the night side is not pitch black
  if (!fly.on) return; if (seq) return stopFly(); if (moving) return;
  const K = fly.keys, busy = $("modal").classList.contains("open") || document.body.classList.contains("arcade"), pos = _p.copy(cam.free).addScaledVector(camDir(_d), cam.dist), fwd = _f.copy(_d).negate();
  if (busy) { fly.cruise = false; fly.auto = null; stickText(); }
  // steering: the stick, the keys, or the autopilot
  const turn = (K.a ? 1 : 0) - (K.d ? 1 : 0); if (turn || K.w || K.s || fly.stick) fly.auto = null; if (!busy) { cam.gYaw += (turn - fly.sx * 1.3) * 1.25 * dt; cam.gPitch = clamp(cam.gPitch + fly.sy * 1.1 * dt, -1.4, 1.4); }
  if (fly.auto) { const o = fly.auto; if (S.seen[o.id] || o.gone || o.gone2) fly.auto = null; else { _c.copy(o.pos).sub(pos).normalize(); let y = Math.atan2(-_c.x, -_c.z); while (y - cam.gYaw > Math.PI) y -= 6.28318; while (y - cam.gYaw < -Math.PI) y += 6.28318; const k = 1 - Math.exp(-dt * 2.2); cam.gYaw += (y - cam.gYaw) * k; cam.gPitch += (Math.asin(clamp(-_c.y, -.98, .98)) - cam.gPitch) * k; } }
  // speed follows how far away the closest thing is, so you slow down near a planet and race through empty space
  let near = null, nd = 1e9; for (const [o] of labels) { if (o.gone || o.gone2) continue; const d = o.pos.distanceTo(pos) - o.R; if (d < nd) { nd = d; near = o; } }
  const facing = fly.auto ? Math.max(0, fwd.dot(_c)) ** 3 : 1, want = busy ? 0 : K.w || fly.stick || fly.cruise ? 1 : K.s ? -.6 : fly.auto ? facing : clamp(fly.push, -1, 1); fly.push *= Math.exp(-dt * 1.6); fly.v += (want - fly.v) * (1 - Math.exp(-dt * 3.5));
  const speed = clamp(nd * .6, .35, here.max * .07), mv = _d.copy(fwd).multiplyScalar(fly.v * speed * dt);
  if (near && near === fly.near && nd < near.R * 7) mv.add(_c.copy(near.pos).sub(fly.last)); // drift along with a moving planet
  fly.near = near; if (near) fly.last.copy(near.pos); pos.add(mv);
  // too close: rest just above it, and keep pushing to go in. The autopilot slides around instead.
  let hit = null; for (const [o] of labels) { if (o.gone || o.gone2) continue; const r = o.R * (o.u || o.d.enter ? 1.75 : 1.5) + .12, d = o.pos.distanceTo(pos); if (d < r) { _c.copy(pos).sub(o.pos); if (d < 1e-4) _c.copy(fwd).negate(); _c.normalize(); if (fly.auto && fly.auto !== o) { _d.copy(fly.auto.pos).sub(pos); _d.addScaledVector(_c, -_d.dot(_c)); if (_d.length() < .05 * r) _d.set(-_c.z, .6, _c.x); _c.addScaledVector(_d.normalize(), dt * .9).normalize(); } pos.copy(o.pos).addScaledVector(_c, r); if (!fly.auto && fly.v > .4 && fwd.dot(_c) < -.6) hit = o; } }
  const door = hit && (hit.d.enter || (here.id === "solar" && WORLDS[hit.id])); if (door) { if (fly.bumpOn !== hit) { fly.bumpOn = hit; fly.bump = 0; card(hit.d.enter ? "Keep flying to go in" : WORLDS[hit.id].gas ? "Keep flying to dive in" : "Keep flying to land", hit.d.name); } fly.bump += dt; if (fly.bump > 1.6) { const o = hit; if (hit.d.enter) keepFlying(hit.d.enter, { hole: hit.d.hole }); else { stopFly(); land(o); } return; } } else if (!hit) { fly.bumpOn = null; }
  // the edge of this map leads to the next bigger one
  const edge = Math.max(here.dist * 1.2, ...here.objs.map(o => o.pos.length() * 1.3)), up = REALMS[here.id].up, len = pos.length();
  if (len > edge && fly.v > .4 && fwd.dot(pos) > 0) { if (up) { if (!fly.out) card("Keep flying to go farther out", REALMS[up].name); fly.out += dt; if (fly.out > 2) return keepFlying(up); } else { pos.multiplyScalar(edge / len); if (!fly.out) { fly.out = 1; card("This is as far as we can see", "Turn around to keep exploring."); } } } else if (len < edge * .97) fly.out = 0;
  cam.free.copy(pos).addScaledVector(camDir(_d), -cam.dist);
  // anything you come close to, and can see, is yours to discover
  fly.wait -= dt; if (fly.wait <= 0) { let best = null, bd = 1e9; for (const [o] of labels) { if (o.gone || o.gone2 || S.seen[o.id] || !inAll(o.id)) continue; _c.copy(o.pos).sub(pos); const d = _c.length(); if (d < Math.min((o.view || 9) * 1.35, here.max * .06) + o.R && d < bd && _c.dot(fwd) > d * .75) { bd = d; best = o; } } if (best && found(best)) { fly.wait = 2.2; fly.leadT = 0; if (fly.auto === best) fly.auto = null; card(`New discovery: ${best.d.name}`, best.d.facts[0], best); } }
  lead(dt, pos);
}
let cardT; function card(a, b, o) { $("fcT").textContent = a; $("fcB").textContent = b || ""; $("fcGo").hidden = !o; $("fcGo").onclick = () => visit(o); $("fcard").classList.add("open"); clearTimeout(cardT); cardT = setTimeout(() => $("fcard").classList.remove("open"), o ? 9000 : 3500); }

function lead(dt, pos) { // points to the closest thing you have not found yet
  fly.leadT -= dt; if (fly.leadT <= 0) {
    fly.leadT = .4; let o = fly.auto; if (!o) { let bd = 1e9; for (const [x] of labels) { if (x.gone || x.gone2 || S.seen[x.id] || !inAll(x.id)) continue; const d = x.pos.distanceTo(pos) * (x === fly.lead ? .8 : 1) * (x.key || x.parent ? 1 : 1.8); if (d < bd) { bd = d; o = x; } } } fly.lead = o;
    const next = o ? null : [...LADDER.slice(LADDER.indexOf(here.id)), ...LADDER].find(left); fly.next = next; $("lead").disabled = !o && !next; $("leadA").style.visibility = o ? "visible" : "hidden";
    $("leadS").textContent = o ? (fly.auto ? "Flying you there" : `${left(here.id)} left to find here`) : next ? "All found here!" : "You found everything!"; $("leadT").textContent = o ? o.d.type : next ? `Go to ${REALMS[next].name}` : `${ALL.length} of ${ALL.length}`;
  }
  if (fly.lead) { _c.copy(fly.lead.pos).applyMatrix4(camera.matrixWorldInverse); const flat = Math.hypot(_c.x, _c.y), a = Math.atan2(_c.x, _c.y), ahead = _c.z < 0 && flat < -_c.z * .12; $("leadA").style.transform = `rotate(${ahead ? 0 : a}rad)`; $("leadA").classList.toggle("ahead", ahead); }
}

function flySetup() {
  const s = $("stick"); let x = 0, y = 0, t0 = 0, far = 0;
  s.addEventListener("pointerdown", e => { e.preventDefault(); s.setPointerCapture(e.pointerId); if (fly.cruise) { fly.cruise = false; fly.stick = null; t0 = 0; return stickText(); } fly.stick = e.pointerId; x = e.clientX; y = e.clientY; t0 = performance.now(); far = 0; stickText(); });
  s.addEventListener("pointermove", e => { if (fly.stick !== e.pointerId) return; const dx = e.clientX - x, dy = e.clientY - y; far = Math.max(far, Math.hypot(dx, dy)); const dead = v => Math.abs(v) < 6 ? 0 : clamp((v - Math.sign(v) * 6) / 60, -1, 1); fly.sx = dead(dx); fly.sy = dead(dy); $("stickN").style.transform = `translate(${clamp(dx, -26, 26)}px,${clamp(dy, -26, 26)}px)`; });
  const up = e => { if (fly.stick === e.pointerId) { fly.stick = null; fly.sx = fly.sy = 0; $("stickN").style.transform = ""; if (e.type === "pointerup" && performance.now() - t0 < 260 && far < 8) { fly.cruise = true; fly.auto = null; } } stickText(); }; // a quick tap keeps flying until the next tap
  s.addEventListener("pointerup", up); s.addEventListener("pointercancel", up); s.addEventListener("contextmenu", e => e.preventDefault());
  s.addEventListener("click", e => { if (e.detail === 0) { fly.cruise = !fly.cruise; stickText(); } }); // keyboard press
  $("flyGo").onclick = startFly; $("flyEnd").onclick = overview; $("lead").onclick = () => { if (fly.lead) { fly.cruise = false; fly.auto = fly.auto ? null : fly.lead; fly.leadT = 0; stickText(); } else if (fly.next) fly.next === here.id ? 0 : keepFlying(fly.next); };
  const key = e => ({ KeyW: "w", KeyA: "a", KeyS: "s", KeyD: "d" })[e.code];
  addEventListener("keydown", e => { const k = key(e); if (!k || e.ctrlKey || e.metaKey || e.altKey || /INPUT/.test(e.target.tagName) || $("modal").classList.contains("open") || document.body.classList.contains("arcade") || !(fly.on || canFly())) return; if (!fly.on) startFly(); fly.keys[k] = 1; fly.cruise = false; stickText(); });
  addEventListener("keyup", e => { const k = key(e); if (k) fly.keys[k] = 0; }); addEventListener("blur", () => { fly.keys = {}; });
}

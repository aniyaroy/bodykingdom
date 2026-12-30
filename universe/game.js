// The game itself: camera, map labels, panels, events, missions and saving.
"use strict";
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- saved progress (this browser only) ----------
const FRESH = () => ({ seen: {}, done: {}, asked: {}, log: [], scars: {}, sunDead: false, boomed: {}, merged: false, stars: {}, asks: {}, news: {} });
let S = FRESH();
try { S = Object.assign(S, JSON.parse(localStorage.getItem("ryans-universe") || "{}")); } catch (e) {}
const save = () => { try { localStorage.setItem("ryans-universe", JSON.stringify(S)); } catch (e) {} };
const ALL = [...SOLAR.map(d => ["solar", d]), ...STARS.filter(d => d.id !== "sol").map(d => ["stars", d]), ...GALAXY.filter(d => d.id !== "suninmw").map(d => ["galaxy", d]), ...GROUP.map(d => ["group", d]), ...COSMOS.filter(d => d.id !== "home").map(d => ["cosmos", d])];

// ---------- drawing surface and camera ----------
let renderer, camera, here = null, focus = null, W = 1, H = 1, ratio = 1, started = false;
const cam = { yaw: .5, pitch: .4, dist: 60, gYaw: .5, gPitch: .4, gDist: 60, at: V3(), off: V3(), free: V3(), sx: 0, sy: 0, shake: 0 };
function size() {
  W = innerWidth; H = innerHeight; renderer.setPixelRatio(ratio * (here && here.id === "hole" ? .62 : here.id === "land" || here.id === "walk" ? .8 : 1)); renderer.setSize(W, H, false);
  camera.aspect = W / H; U.px.value = H * renderer.getPixelRatio() * 1.2; camera.fov = W < H ? 58 : 45; camera.updateProjectionMatrix();
}
function focusPos(v) { return focus ? v.copy(focus.pos) : v.copy(cam.free); }
function setFocus(o) { stopFly(); const old = cam.at.clone(); focus = o; cam.off.copy(old).sub(focusPos(V3())); }
const minDist = () => here.min || (focus ? focus.R * 1.9 + .3 : 8);

// ---------- moving between places ----------
let moving = false, tries = 0;
function go(id, opt = {}) {
  if (moving) return; endEvent();
  if (here && here.id === id && !opt.hole) { opt.focus ? visit(find(opt.focus)) : overview(); return; }
  moving = true; pour = 0; closePanel(); closeArcade(); sfx("warp"); $("warp").classList.add("on");
  setTimeout(() => { enter(id, opt); setTimeout(() => { $("warp").classList.remove("on"); moving = false; if (opt.focus) visit(find(opt.focus)); if (opt.then) opt.then(); }, 90); }, 390);
}
function place_(id) { if (!R[id]) { const p = BUILD[id](); p.tex = bakeSky(renderer, REALMS[id].sky, 3 + Object.keys(R).length * 7.3); if (id !== "hole") p.scene.add(skyMesh(p.tex)); restore(id); } return R[id]; }
function enter(id, opt = {}) {
  stopFly(); const from = here && here.id, p = place_(id), out = LADDER.indexOf(id) > LADDER.indexOf(from); here = p; focus = null;
  Object.assign(cam, { gYaw: p.yaw, gPitch: p.pitch, gDist: p.dist * (W < H ? 1.3 : 1), yaw: p.yaw - .5, pitch: p.pitch + .12 }); cam.dist = out ? cam.gDist * .3 : cam.gDist * 1.7; cam.at.set(0, 0, 0); cam.off.set(0, 0, 0);
  if (id === "hole") { p.set(opt.hole || "sgra"); const b = HOLES[p.key].back; p.u.t.value = place_(b).tex; $("rName").textContent = HOLES[p.key].name; REALMS.hole.up = b; done(p.key === "ton" ? "ton" : ""); }
  else $("rName").textContent = REALMS[id].name;
  $("rSub").textContent = id === "hole" ? HOLES[p.key].place : REALMS[id].sub; $("scale").textContent = REALMS[id].scale; document.documentElement.style.setProperty("--tint", REALMS[id].tint);
  $("clock").classList.toggle("show", id === "solar"); ladder(); makeLabels(); size();
  document.body.classList.toggle("game", !!REALMS[id].game); document.body.classList.toggle("stage", id === "stage"); if (REALMS[id].game) startLevel(id, opt.mass); if (id === "stage") p.clear(); document.body.classList.toggle("land", id === "land"); if (id === "land") startLand(opt.land, opt.back); document.body.classList.toggle("walk", id === "walk"); if (id === "walk") startWalk(opt.walk); document.body.classList.toggle("inside", id === "inside"); if (id === "inside") startInside(opt.world); if (id === "hole") holePanel(); mission();
}
function overview() { if (here.pick) return insideAll(); setFocus(null); cam.gDist = here.dist * (W < H ? 1.3 : 1); cam.gPitch = here.pitch; if (!REALMS[here.id].lab) closePanel(); }
function visit(o) {
  if (o && here.pick) return here.pick(o); if (!o || seq || here.fly || here.id === "stage") return; setFocus(o); cam.gDist = o.view; if (cam.gPitch > .5 || cam.gPitch < .08) cam.gPitch = .26; if (here.id === "solar" && o.u) litYaw(o); if (o.id === "earth") { const m = find("moon"), a = Math.atan2(-Math.cos(cam.gYaw + .5), Math.sin(cam.gYaw + .5)); m.a0 = a + .15 - here.day / (m.d.T * 365.25) * 6.28318; }
  if (found(o)) o.fresh = true; info(o);
}
function litYaw(o) { const a = Math.atan2(-o.pos.x, -o.pos.z); let t = a + .75; while (t - cam.yaw > Math.PI) t -= 6.28318; while (t - cam.yaw < -Math.PI) t += 6.28318; cam.gYaw = t; }

// ---------- events: a list of timed steps ----------
let seq = null;
function play(steps, after) { closePanel(); seq = { steps, i: -1, t: 0, after }; document.body.classList.add("busy"); $("caption").classList.add("open"); nextStep(); }
function nextStep() {
  if (!seq) return; const s = seq; s.i++; s.t = 0; const k = s.steps[s.i];
  if (!k) { seq = null; hideCap(); s.after && s.after(); return; }
  if (k.say) $("capText").textContent = k.say; $("capSkip").hidden = !!k.noskip; $("capAct").hidden = !k.act; if (k.act) $("capAct").textContent = k.act; k.on && k.on();
}
function hideCap() { $("caption").classList.remove("open"); document.body.classList.remove("busy"); }
function tick(dt) { if (!seq) return; const s = seq, k = s.steps[s.i]; s.t += dt; k.up && k.up(Math.min(1, s.t / k.d), dt); if (seq === s && s.t >= k.d) nextStep(); }
function skip() { if (!seq) return; const s = seq, k = s.steps[s.i]; k.up && k.up(1, 0); if (seq === s) nextStep(); }
function endEvent() { // leaving early cancels the event, so nothing it did is kept
  const before = seq && JSON.stringify(S); let n = 0; while (seq && n++ < 20) { seq.quiet = true; quiet = true; skip(); } quiet = false; if (before) { S = JSON.parse(before); save(); showState(); } closeModal(); if (here && here.id === "solar") { here.hold = false; } }
let quiet = false;
function showState() {
  if (R.solar) { for (const o of R.solar.objs) if (o.u) { applyScars(o); o.u.dust.value = 0; } sunState(S.sunDead); }
  if (R.stars) for (const o of R.stars.objs) if (o.d.boom) { boomState(o, !!S.boomed[o.id]); if (!S.boomed[o.id]) o.mesh.star.set(o.d.size * .62, o.d.color); }
  groupMerged(S.merged); count(); mission();
}

function ask(kind, run) { // guess first, then find out
  const q = ASK[kind]; if (S.asked[kind] !== undefined) return run();
  modal(`<h2>${esc(q.q)}</h2><p>Make a guess, then watch what happens.</p><div class="answers">${q.a.map((a, i) => `<button class="ghost" data-i="${i}">${esc(a)}</button>`).join("")}</div>`);
  $("card").querySelectorAll("[data-i]").forEach(b => b.onclick = () => { S.asked[kind] = +b.dataset.i; save(); closeModal(); run(); });
}
function result(title, paras, kind, buttons) {
  if (kind && S.asked[kind] !== undefined && S.asked[kind] !== "told") { const q = ASK[kind]; paras.push([S.asked[kind] === q.ok ? `You guessed right! ${q.why}` : `Here is the surprise: ${q.why}`, "right"]); S.asked[kind] = "told"; save(); }
  if (quiet) return;
  modal(`<h2>${esc(title)}</h2>${paras.map(p => Array.isArray(p) ? `<p class="right">${esc(p[0])}</p>` : `<p>${esc(p)}</p>`).join("")}<div class="row">${buttons.map((b, i) => `<button class="${i ? "ghost" : "act"}" data-b="${i}">${esc(b[0])}</button>`).join("")}</div>`);
  $("card").querySelectorAll("[data-b]").forEach(b => b.onclick = () => { closeModal(); const f = buttons[+b.dataset.b][1]; f && f(); });
}
function log(t) { S.log.unshift(t); S.log.length = Math.min(S.log.length, 40); save(); }

// ---------- 1. comets and asteroids ----------
const ROCK = { ice: ["Icy comet", 600], stone: ["Stony asteroid", 3000], iron: ["Metal asteroid", 7800] };
const shot = { kind: "ice", L: 1000, v: 30 };
const meters = L => L < 995 ? `${Math.round(L / 5) * 5} m` : `${(L / 1000).toFixed(L < 9950 ? 1 : 0)} km`;
const energy = s => .5 * ROCK[s.kind][1] * Math.PI / 6 * s.L ** 3 * (s.v * 1000) ** 2 / 4.184e15; // megatons
const DINO = energy({ kind: "stone", L: 10000, v: 20 });
function compareE(E) { const x = E / DINO; if (x >= .8) return x < 1.3 ? "About the dinosaur impact" : `${Math.round(x).toLocaleString()} times the dinosaur impact`; const t = E / 12; if (t >= 1.5) return t > 2e4 ? `1/${Math.round(1 / x).toLocaleString()} of the dinosaur impact` : `${Math.round(t).toLocaleString()} Tunguska blasts`; return "Smaller than the 1908 Tunguska blast"; }
const airLimit = { earth: 60, venus: 1500, titan: 600 };
function launcher(o) {
  const gas = !o.d.solid; Object.assign(shot, o.id === "earth" ? { kind: "stone", L: 500, v: 20 } : gas ? { kind: "ice", L: 1000, v: 60 } : { kind: "stone", L: 5000, v: 20 });
  const presets = o.id === "earth" ? [["Chelyabinsk 2013", "stone", 20, 19], ["Tunguska 1908", "stone", 50, 20], ["Dimorphos", "stone", 160, 20], ["Dinosaur asteroid", "stone", 10000, 20]] : gas ? [["Comet piece, 1994", "ice", 1000, 60], ["Halley-sized", "ice", 15000, 60]] : [["Football field", "stone", 100, 20], ["Halley-sized", "ice", 15000, 45]];
  panel(`<h2>Aim at ${esc(o.d.name)}</h2><p class="kind">Comet and asteroid launcher</p>
    <div class="chips" id="kinds">${Object.entries(ROCK).map(([k, r]) => `<button data-k="${k}">${r[0]}</button>`).join("")}</div>
    <label for="sz">Width <output id="szO"></output></label><input id="sz" type="range" min="1.3" max="5" step=".01">
    <label for="sp">Speed <output id="spO"></output></label><input id="sp" type="range" min="12" max="70" step="1">
    <p class="small" style="margin-top:12px">Real ones to try</p><div class="chips" id="pre">${presets.map((p, i) => `<button data-p="${i}">${p[0]}</button>`).join("")}</div>
    <dl><div><dt>Energy</dt><dd id="en"></dd></div><div><dt>${gas ? "Leaves" : "Crater"}</dt><dd id="cr"></dd></div></dl>
    <div class="acts"><button class="act hot" id="fire">Launch it</button><button class="ghost" id="back">Back to ${esc(o.d.name)}</button></div>`);
  const draw = () => {
    $("sz").value = Math.log10(shot.L); $("sp").value = shot.v; $("szO").textContent = meters(shot.L); $("spO").textContent = shot.v + " km/s"; $("en").textContent = compareE(energy(shot));
    const air = shot.L <= (airLimit[o.id] || 0) && shot.kind !== "iron"; $("cr").textContent = gas ? (shot.L < 300 ? "A quick flash" : "A dark scar in the clouds") : air ? "None, breaks up in the air" : `About ${meters(shot.L * 15)} wide`;
    $("kinds").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === shot.kind));
  };
  $("sz").oninput = e => { shot.L = Math.pow(10, +e.target.value); draw(); }; $("sp").oninput = e => { shot.v = +e.target.value; draw(); };
  $("kinds").onclick = e => { const k = e.target.dataset.k; if (k) { shot.kind = k; draw(); } };
  $("pre").onclick = e => { const p = presets[e.target.dataset.p]; if (p) { shot.kind = p[1]; shot.L = p[2]; shot.v = p[3]; draw(); } };
  $("fire").onclick = () => ask("comet", () => impact(o)); $("back").onclick = () => info(o); draw();
}
function impact(o) {
  const p = R.solar, s = { ...shot }, E = energy(s), gas = !o.d.solid, icy = s.kind === "ice", rad = o.R, u = o.u, name = o.d.name, air = !gas && s.L <= (airLimit[o.id] || 0) && s.kind !== "iron", tiny = gas && s.L < 300;
  p.hold = true; setFocus(o); litYaw(o); cam.gPitch = .2; cam.gDist = rad * (W < H ? 11 : 8) + 1;
  const b = new THREE.Group(), sz = rad * clamp(.02 + .035 * Math.log10(s.L / 20), .02, .15), body = new THREE.Mesh(new THREE.IcosahedronGeometry(sz, 1), new THREE.MeshBasicMaterial({ color: icy ? "#d9eefc" : s.kind === "iron" ? "#a79d98" : "#a58a70" }));
  const halo = sprite(GLOW, icy ? "#9fdcff" : "#ffb27a", sz * 7, icy ? .9 : .35), tail = cometTail(rad * (icy ? 3.2 : 1.5), icy ? "#9fdcff" : "#ffa566"); b.add(body, halo, tail); if (!icy) tail.visible = false; p.scene.add(b);
  const flash = sprite(GLOW, "#fff0cf", 1, 0), debris = new Boom(rad * .8, icy ? ["#ffffff", "#ffb27a", "#a9e0ff"] : ["#ffe0a0", "#ff7a3c", "#a58a70"], 900); debris.shell.visible = false; p.scene.add(flash);
  let hit = V3(), from = V3(), side = V3(), defl = 0, saved = false, craft = null;
  const aim = () => { const r = V3().setFromMatrixColumn(camera.matrixWorld, 0), t = V3().setFromMatrixColumn(camera.matrixWorld, 1), z = V3().setFromMatrixColumn(camera.matrixWorld, 2); hit.copy(z).multiplyScalar(.8).addScaledVector(r, -.35).addScaledVector(t, .3).normalize(); from.copy(hit).multiplyScalar(rad * 3.4).addScaledVector(r, -rad * 4.4).addScaledVector(t, rad * 2.1); side.copy(t).multiplyScalar(1).addScaledVector(r, .5).normalize(); };
  const pos = (x, v) => { v.copy(from).lerp(V3().copy(hit).multiplyScalar(rad), x); if (defl) v.addScaledVector(side, rad * 2.6 * Math.pow(Math.max(0, (x - defl) / (1 - defl)), 1.3)); return v.add(o.pos); };
  const clean = () => { for (const x of [b, flash, debris.g, craft]) if (x) p.scene.remove(x); p.hold = false; };
  const place = x => { pos(x, b.position); const q = pos(x + .01, V3()).sub(b.position); if (icy) tail.lookAt(b.position.clone().multiplyScalar(2)); else tail.lookAt(b.position.clone().sub(q)); body.rotation.set(x * 9, x * 6, 0); };
  const scar = () => {
    const local = hit.clone().applyQuaternion(o.mesh.ball.getWorldQuaternion(new THREE.Quaternion()).invert()).normalize(), size = clamp((.035 + .075 * Math.log10(Math.max(1, s.L / 100))) * Math.pow(1 / Math.max(.2, o.d.r), .18) * (gas ? 1.25 : 1), .03, .42), list = S.scars[o.id] || (S.scars[o.id] = []);
    if (air || tiny) return; list.push([local.x, local.y, local.z, size, gas ? 1 : 0]); if (list.length > SCARS) list.shift(); applyScars(o); u.info.value[list.length - 1].z = .001; u.info.value[list.length - 1].y = 1;
  };
  const dust = o.id === "earth" ? clamp((Math.log10(E) - 4.6) / 3.2, 0, 1) : o.id === "mars" ? clamp((Math.log10(E) - 5) / 6, 0, .6) : 0;
  const steps = [
    { d: 2.4, say: `${ROCK[s.kind][0]}, ${meters(s.L)} wide, moving at ${s.v} km every second.`, on() { b.visible = false; }, up(x) { if (x === 1) { b.visible = true; } } },
    { d: 7.5, say: icy ? "Sunlight turns its ice to gas. The tail points away from the Sun." : o.d.atm ? "It will only glow once it hits the air." : "There is no air here to slow it down.", act: "Deflect it", on() { camera.updateMatrixWorld(); aim(); place(0); b.visible = true; o.heal = false; },
      up(x) { if (x > .82 && !icy && !defl && o.d.atm) tail.visible = true; place(x); if (craft) { const k = clamp((x - craft.t0) / .09, 0, 1); craft.position.copy(o.pos).lerp(b.position, k); craft.visible = k < 1; if (k >= 1 && !craft.hit) { craft.hit = true; sfx("tap"); if (s.L <= 1000) { defl = x; saved = true; $("capText").textContent = "A hit! The nudge is tiny, but it has a long way to grow."; } else $("capText").textContent = "A hit, but it barely moved. This one is far too heavy for one spacecraft."; flash.position.copy(b.position); flash.material.opacity = .8; flash.scale.setScalar(rad); } if (craft.hit) flash.material.opacity *= .94; } },
      press(x) { if (craft) return; if (x > .62) { $("capText").textContent = "Too late! It is already too close to nudge."; $("capAct").hidden = true; return; } craft = sprite(FLARE, "#bff0ff", rad * .8, 1); craft.t0 = x; p.scene.add(craft); $("capAct").hidden = true; $("capText").textContent = "Spacecraft away! NASA tried this for real with a mission called DART."; } },
    { d: 5, on() { if (saved) { $("capText").textContent = "It sails right past. Everyone is safe."; return; } b.visible = false; scar(); if (o.id === "earth" || o.id === "mars") u.dust.goal = dust; flash.position.copy(hit).multiplyScalar(rad * 1.02).add(o.pos); debris.g.position.copy(flash.position); if (!tiny) p.scene.add(debris.g); cam.shake = calm ? 0 : clamp(Math.log10(E) / 9, .1, 1); sfx("boom"); $("capText").textContent = air ? "The air stops it. It bursts high above the ground." : gas ? "There is no ground to hit. It explodes in the clouds and a hot plume shoots up." : "Impact! Rock turns to vapor in a moment, and a ring of heat races outward."; },
      up(x) { if (saved) { const y = 1 + x * .8; b.position.copy(pos(1, V3())).addScaledVector(pos(1, V3()).sub(pos(.98, V3())), (y - 1) * 60); b.visible = x < .95; flash.material.opacity = 0; return; } const f = Math.min(1, x * 12) * Math.exp(-x * 5); flash.scale.setScalar(rad * clamp(1 + Math.log10(E) * .5, 1.2, 6) * (.5 + f)); flash.material.opacity = f; debris.at(x * .8); debris.pts.material.uniforms.op.value = (1 - x) * 1.3; if (u.dust.goal) u.dust.value = Math.max(u.dust.value, u.dust.goal * smooth(x * 1.3 - .25)); } },
  ];
  if (dust > .35) steps.push({ d: 5.5, say: o.id === "earth" ? "Dust blocks the sunlight. Days turn dark and cold, and plants stop growing." : "Dust spreads around the whole planet.", up() { if (saved) return; u.dust.value = Math.max(u.dust.value, dust); } });
  play(steps, () => {
    clean(); u.dust.goal = 0; o.heal = true;
    const again = ["Launch another", () => { setFocus(o); launcher(o); }], ok = ["Look around", () => info(o)];
    if (saved) { done("save"); log(`Knocked a ${meters(s.L)} asteroid away from ${name}`); return result(`${name} is safe`, ["You nudged it early, so a small push turned into a big miss. Waiting longer would have needed a much bigger push.", "In 2022 NASA's DART spacecraft hit an asteroid moon called Dimorphos on purpose. Its lap time got 33 minutes shorter. It worked!"], "comet", [ok, again]); }
    if (o.id === "jupiter" && !tiny) done("hit"); log(air || tiny ? `A ${meters(s.L)} ${ROCK[s.kind][0].toLowerCase()} burned up over ${name}` : `${name} was hit by a ${meters(s.L)} ${ROCK[s.kind][0].toLowerCase()}`);
    const t = [];
    if (tiny) t.push(`${name}'s thick clouds swallowed it in a flash. Small objects hit the giant planets like this often.`);
    else if (gas) t.push(`Dark smudges now mark the clouds of ${name}. The winds will slowly pull them apart.`, "This really happened. In July 1994, about 21 pieces of comet Shoemaker-Levy 9 hit Jupiter, one after another. The scars lasted for months.");
    else if (air) t.push(o.id === "earth" ? "It broke apart in the air, so there is no crater. The shock wave can still smash windows, or flatten a forest if the rock is big enough." : `The thick air of ${name} stopped it before it reached the ground.`, o.id === "earth" ? "In 2013 a 20-meter rock burst over Chelyabinsk in Russia. In 1908 a bigger one flattened trees across Tunguska." : "That is why there are so few small craters there.");
    else if (o.id === "earth") t.push(s.L < 1000 ? "It would destroy a whole region, but the rest of the planet would carry on." : s.L < 5000 ? "Dust would cool the whole planet and ruin harvests for years." : s.L < 30000 ? "This is the size of disaster that ended the age of the big dinosaurs. About three quarters of all kinds of plants and animals died out." : "This would be far worse than the dinosaur impact. Perhaps only tiny life deep underground would make it.", "The good news: NASA tracks nearly all the giant asteroids that come near us, and none of them will hit Earth for at least the next 100 years.");
    else t.push(`A new crater about ${meters(s.L * 15)} wide. ${["moon", "mercury", "callisto", "io", "europa", "ganymede", "pluto"].includes(o.id) ? "With no wind or rain, it could stay for a very long time." : "Wind and dust will slowly soften its edges."}`, "Craters are how scientists guess the age of a surface. More craters means older ground.");
    t.push("Your mark is drawn larger than real life so you can see it."); result(air || tiny ? `${name} shrugs it off` : `${name} has a new scar`, t, "comet", [ok, again]);
  });
}
function applyScars(o) { const l = S.scars[o.id] || []; o.u.scar.value.forEach((v, i) => { const s = l[i]; if (s) { v.set(...s.slice(0, 4)); o.u.info.value[i].set(s[4], s[4] ? 1 : .12, 1); } else { v.w = 0; } }); }

// ---------- 2. the Sun grows old ----------
function sunState(on) { // jump straight to the end state, or back
  const p = R.solar; if (!p) return; const by = id => p.objs.find(o => o.id === id);
  for (const id of ["mercury", "venus", "earth", "moon"]) { by(id).gone = on; by(id).mesh.visible = !on; if (p.orbits[id]) p.orbits[id].visible = !on; }
  p.grow = on ? 1.5 : 1; p.light = on ? .3 : 1; for (const k in p.orbits) p.orbits[k].scale.setScalar(p.grow); p.belt.scale.setScalar(p.grow); p.kuiper.scale.setScalar(p.grow); by("earth").u.scorch.value = by("mars").u.scorch.value = 0;
  p.sun.mesh.set(on ? .8 : 5, on ? "#dcebff" : "#ffb648", on ? 1.5 : 1); p.sun.R = on ? .8 : 5; p.sun.view = on ? 9 : 24;
  if (p.pn) { p.scene.remove(p.pn); p.pn = null; } if (on) { p.pn = nebulaCloud(210, "#ff8d6a", "#62d8d0", 1300, true); p.pn.material.uniforms.op.value = .28; p.scene.add(p.pn); }
  if (R.stars) { const s = R.stars.objs.find(o => o.id === "sol"); s.mesh.star.set(on ? .3 : .93, on ? "#dcebff" : "#ffe2a8"); } p.move();
}
function sunDeath() {
  const p = R.solar, sun = p.sun, by = id => p.objs.find(o => o.id === id), z = W < H ? 1.35 : 1; let r0 = 5; const rate = p.rate; p.rate = Math.min(1, rate) * 6; overview(); cam.gPitch = .5; cam.gDist = 84 * z;
  const setR = (r, c) => { sun.mesh.set(r, c); sun.mesh.glow.scale.setScalar(r * (r > 9 ? 4 : 6)); for (const id of ["mercury", "venus", "earth"]) { const o = by(id); if (!o.gone && r > o.pos.length() - .5) { o.gone = true; o.mesh.visible = false; p.orbits[id].visible = false; if (id === "earth") { by("moon").gone = true; by("moon").mesh.visible = false; } sfx("tap"); } } };
  const c = (a, b, x) => "#" + col(a).lerp(col(b), x).getHexString(); let shell = null;
  play([
    { d: 4.5, say: "Today. The Sun turns hydrogen into helium, and that makes sunlight. It has done this for 4.6 billion years." },
    { d: 6, say: "In 1 billion years. The Sun is about 10% brighter. Earth's oceans begin to boil away.", up(x) { setR(lerp(5, 5.8, x), c("#ffb648", "#ffc766", x)); by("earth").u.scorch.value = .8 * smooth(x); } },
    { d: 7, say: "In about 5 billion years. The fuel in the middle runs out. The Sun swells into a red giant.", up(x) { setR(lerp(5.8, 17, smooth(x)), c("#ffc766", "#ff6a3a", x)); by("earth").u.scorch.value = lerp(.8, 1, x); }, on() { sfx("rumble"); } },
    { d: 7, say: "In about 7.5 billion years. The giant Sun swallows Mercury and Venus, and probably Earth too.", up(x) { setR(lerp(17, 29.5, smooth(x)), "#ff5a30"); cam.gDist = lerp(84, 112, x) * z; by("mars").u.scorch.value = .7 * x; } },
    { d: 8, say: "The Sun gently puffs its outer layers into space. They glow, and we call it a planetary nebula.", on() { shell = nebulaCloud(1, "#ff8d6a", "#62d8d0", 2200, true); p.scene.add(shell); for (const id of ["mercury", "venus", "earth", "moon"]) { by(id).gone = true; by(id).mesh.visible = false; if (p.orbits[id]) p.orbits[id].visible = false; } sfx("find"); },
      up(x) { const e = smooth(x); setR(lerp(29.5, .8, Math.pow(x, .5)), c("#ff5a30", "#dcebff", x)); shell.scale.setScalar(lerp(24, 200, e)); shell.material.uniforms.k.value = lerp(24, 200, e); shell.material.uniforms.op.value = lerp(1.2, .35, x); cam.gDist = lerp(112, 250, e) * z; p.grow = lerp(1, 1.5, e); p.light = lerp(1, .3, e); for (const k in p.orbits) p.orbits[k].scale.setScalar(p.grow); p.belt.scale.setScalar(p.grow); p.kuiper.scale.setScalar(p.grow); } },
    { d: 6, say: "All that is left is a white dwarf: a hot ember the size of Earth, with about half the Sun's mass.", up(x) { cam.gDist = lerp(250, 150, smooth(x)) * z; } },
  ], () => { if (shell) p.scene.remove(shell); p.rate = rate; S.sunDead = true; save(); sunState(true); done("sun"); if (!S.log.includes("The Sun became a white dwarf")) log("The Sun became a white dwarf"); makeLabels();
    result("The Sun is a white dwarf", ["The planets that survived have drifted outward, because the smaller Sun cannot pull as hard. Look around the changed solar system.", "Don't worry about the real one. This is billions of years away, far longer than people have existed."], "sun", [["Look around", overview], ["Rewind to today", rewindSun]]); });
}
function rewindSun() { S.sunDead = false; save(); sunState(false); log("Rewound the Sun to today"); makeLabels(); overview(); toast("Back to today", "Mercury, Venus and Earth are home again."); }

// ---------- 3. supernova ----------
function boomState(o, on) {
  const m = o.mesh; if (m.boom) { m.remove(m.boom.g, m.rem); m.boom = m.rem = null; } m.star.visible = !on;
  if (on) { m.boom = new Boom(5.5); m.boom.at(1); m.rem = remnant(o.d.boom, .7); m.add(m.boom.g, m.rem); o.view = 22; }
}
function supernova(o) {
  const p = R.stars, star = o.mesh.star, r = o.d.size * .62, B = new Boom(5.5), ly = o.d.ly, far = o.pos.length(); let wave; setFocus(o); cam.gDist = 15; cam.gPitch = .25;
  play([
    { d: 5, say: `${o.d.name} has burned its fuel down to iron. Iron cannot keep a star shining.`, up(x) { const w = 1 + .07 * Math.sin(x * 26) * x; star.set(r * w * lerp(1, 1.15, x)); }, on() { sfx("rumble"); } },
    { d: 1.8, say: "With nothing pushing outward, the core collapses in less than a second.", up(x) { star.set(r * lerp(1.15, .22, x * x), "#ffffff", 1 + x); } },
    { d: 9, say: "Supernova! For a few weeks one star can shine as brightly as a whole galaxy.", on() { star.visible = false; o.mesh.add(B.g); sfx("boom"); cam.shake = calm ? 0 : .8; cam.gDist = 24; }, up(x) { B.at(x); } },
    { d: 8, say: ly > 5000 ? `The news travels at the speed of light. It needs about ${ly.toLocaleString()} years to reach Earth.` : `The news travels at the speed of light. People on Earth will not see it for about ${ly.toLocaleString()} years.`, on() { wave = sprite(RINGTEX, "#cfe4ff", 1, .9); wave.position.copy(o.pos); p.scene.add(wave); setFocus(null); cam.gDist = 130 * (W < H ? 1.3 : 1); cam.gPitch = .6; }, up(x) { wave.scale.setScalar(far * 2 * x * 1.2); wave.material.opacity = .9 - .5 * x; } },
    { d: 6, say: o.d.boom === "b" ? "The core was so heavy that it crushed itself into a black hole." : "The core is now a neutron star: heavier than the Sun, but only as wide as a city.", on() { p.scene.remove(wave); setFocus(o); cam.gDist = 14; cam.gPitch = .2; } },
  ], () => { if (wave) p.scene.remove(wave); o.mesh.remove(B.g); S.boomed[o.id] = 1; save(); boomState(o, true); if (o.id === "betelgeuse") done("boom"); log(`${o.d.name} exploded and left a ${o.d.boom === "b" ? "black hole" : "neutron star"}`);
    result(`${o.d.name} is gone`, [`A glowing cloud and a ${o.d.boom === "b" ? "black hole" : "neutron star"} have taken its place on your map.`, "The iron in your blood and the calcium in your bones were made inside stars like this one, long before the Sun was born.", `Would Earth be hurt? No. At ${ly.toLocaleString()} light-years away it would just be a dazzling new light in the sky.`], "boom", [["See what is left", () => visit(o)], ["Rewind the explosion", () => unboom(o)]]); });
}
function unboom(o) { delete S.boomed[o.id]; save(); boomState(o, false); o.mesh.star.set(o.d.size * .62, o.d.color); o.view = Math.max(9, o.d.size * .62 * 8); log(`Rewound ${o.d.name} to before it exploded`); visit(o); }

// ---------- 4. star forge ----------
const starColor = m => { const t = [[.08, "#ff5a34"], [.3, "#ff7d4a"], [.7, "#ffa95c"], [1, "#ffd27a"], [1.5, "#fff1d0"], [2.2, "#e2ebff"], [6, "#b5cdff"], [16, "#93b6ff"], [60, "#7fa4ff"]]; for (let i = 1; i < t.length; i++) if (m <= t[i][0]) return "#" + col(t[i-1][1]).lerp(col(t[i][1]), (Math.log(m) - Math.log(t[i-1][0])) / (Math.log(t[i][0]) - Math.log(t[i-1][0]))).getHexString(); return "#7fa4ff"; };
const starTemp = m => Math.min(45000, 5772 * Math.pow(m, m < 1 ? .62 : .54)) - 273, starLife = m => 1e10 * Math.pow(m, -2.5) + 3e6;
const years = y => y >= 1e12 ? "Trillions of years" : y >= 1e9 ? `${(y / 1e9).toFixed(y < 1e10 ? 1 : 0)} billion years` : `${Math.round(y / 1e6)} million years`;
const fate = m => m < .5 ? ["w", "Fades to a white dwarf"] : m < 8 ? ["w", "White dwarf"] : m <= 25 ? ["n", "Neutron star"] : ["b", "Black hole"];
const starR = m => 2 * Math.pow(m, .36); let mass = 1;
function forgePanel(m) {
  const p = R.forge; if (m) mass = clamp(m, .1, 60); p.clear(); p.star.visible = true; p.neb.visible = true; p.neb.scale.setScalar(1); p.neb.material.uniforms.k.value = 1; p.neb.material.uniforms.op.value = .16; cam.gDist = p.dist * (W < H ? 1.35 : 1); cam.gPitch = p.pitch;
  panel(`<h2>Build a star</h2><p class="kind">How much gas will you pile up?</p><label for="ms">Mass <output id="msO"></output></label><input id="ms" type="range" min="-1" max="1.778" step=".01">
    <div class="chips" id="mp">${[["Proxima", .12], ["Our Sun", 1], ["Sirius", 2.1], ["Betelgeuse", 17], ["A giant", 40]].map(([n, v]) => `<button data-m="${v}">${n}</button>`).join("")}</div>
    <dl><div><dt>Surface</dt><dd id="fT"></dd></div><div><dt>Lifetime</dt><dd id="fL"></dd></div><div><dt>Ends as</dt><dd id="fE"></dd></div></dl><p>Heavier stars burn hotter and bluer, and die much sooner.</p><div class="acts"><button class="act" id="lit">Live its whole life</button></div>`, true);
  const draw = () => { $("ms").value = Math.log10(mass); $("msO").textContent = mass < 10 ? `${mass.toFixed(mass < 1 ? 2 : 1)} Suns` : `${Math.round(mass)} Suns`; $("fT").textContent = `${(Math.round(starTemp(mass) / 100) * 100).toLocaleString()} °C`; $("fL").textContent = years(starLife(mass)); $("fE").textContent = Math.abs(mass - 25) < 4 ? "Too close to call!" : fate(mass)[1]; p.star.set(starR(mass), starColor(mass)); };
  $("ms").oninput = e => { mass = Math.pow(10, +e.target.value); draw(); }; $("mp").onclick = e => { if (e.target.dataset.m) { mass = +e.target.dataset.m; draw(); } }; $("lit").onclick = live; draw();
}
function live(judge) {
  if (typeof judge !== "function") judge = null; // the button passes its click here
  const p = R.forge, m = mass, [f, end] = fate(m), r = starR(m), c = starColor(m), z = W < H ? 1.35 : 1, big = m > 8, small = m < .5, gr = Math.min(12, r * 3.1 + 2), life = years(starLife(m)).toLowerCase(), op = p.neb.material.uniforms.op, mix = (a, b, x) => "#" + col(a).lerp(col(b), x).getHexString(); p.clear(); cam.gDist = 36 * z; p.star.visible = true;
  const st = [
    { d: 5, say: "It starts as a cold cloud of gas. Gravity slowly pulls it together.", up(x) { p.neb.scale.setScalar(lerp(1.35, .3, smooth(x))); p.neb.material.uniforms.k.value = p.neb.scale.x; op.value = lerp(.5, .4, x); p.star.set(r * .6 * smooth(x * 2 - 1), mix("#b8321c", c, x)); } },
    { d: 6, say: `The middle gets so hot that hydrogen fuses into helium. A star is born! It will shine for ${life === "trillions of years" ? "trillions of years, far longer than the universe has existed" : "about " + life}.`, on() { sfx("find"); }, up(x) { p.neb.scale.setScalar(.3 + x * 1.4); p.neb.material.uniforms.k.value = p.neb.scale.x; op.value = .3 * (1 - Math.min(1, x * 2)); p.star.set(r * lerp(.6, 1, smooth(x * 3)), c); } },
  ];
  if (small) st.push({ d: 7, say: "Small stars sip their fuel. No star this light has ever died yet, because the universe is only 13.8 billion years old. One day it will fade away quietly.", up(x) { p.star.set(r * lerp(1, .3, smooth(x)), mix(c, "#e8f2ff", x), lerp(1, 1.2, x)); } });
  else {
    st.push({ d: 6, say: `The fuel runs low. The star swells into a red ${big ? "supergiant" : "giant"}.`, on() { sfx("rumble"); cam.gDist = 46 * z; }, up(x) { p.star.set(lerp(r, gr, smooth(x)), mix(c, "#ff5f35", smooth(x * 1.4))); } });
    if (big) st.push({ d: 1.6, say: "The iron core gives way.", up(x) { p.star.set(gr * lerp(1, .15, x * x), mix("#ff5f35", "#ffffff", x), 1 + x); } }, { d: 9, say: "Supernova! In seconds it blasts out more energy than the Sun will in its whole life.", on() { p.star.visible = false; p.boom = new Boom(12); p.scene.add(p.boom.g); sfx("boom"); cam.shake = calm ? 0 : .8; }, up(x) { p.boom.at(x); } });
    else st.push({ d: 8, say: "Too light to explode. It puffs off its outer layers in glowing shells.", on() { p.shell = nebulaCloud(1, "#ff8d6a", "#62d8d0", 2000, true); p.scene.add(p.shell); }, up(x) { p.star.set(lerp(gr, .4, Math.sqrt(x)), mix("#ff5f35", "#e8f2ff", x)); p.shell.scale.setScalar(lerp(gr * .8, 13, smooth(x))); p.shell.material.uniforms.k.value = p.shell.scale.x; p.shell.material.uniforms.op.value = lerp(1.3, .6, x); } });
  }
  st.push({ d: 5.5, say: f === "b" ? "Nothing can hold the core up. It becomes a black hole." : f === "n" ? "The core is squeezed into a neutron star. One teaspoon of it would weigh about as much as a mountain." : "What remains is a white dwarf, about as big as Earth, slowly cooling forever.", on() { p.star.visible = false; p.rem = remnant(f, f === "b" ? 1.5 : 1.3); p.scene.add(p.rem); cam.gDist = 24 * z; } });
  play(st, () => { op.value = 0; if (judge) { if (f === "b") done("forge"); return judge(); } if (f === "b") done("forge"); log(`Built a star of ${m < 10 ? m.toFixed(1) : Math.round(m)} Suns. It became a ${f === "b" ? "black hole" : f === "n" ? "neutron star" : "white dwarf"}`);
    result(f === "b" ? "You made a black hole" : f === "n" ? "You made a neutron star" : "You made a white dwarf", [`Your star lived ${life === "trillions of years" ? life : "about " + life}. ${big ? "Big stars live fast and die young." : small ? "Tiny stars outlive everything else." : "Stars like this live long, steady lives."}`, f === "b" ? "Scientists are still working out which stars end this way. Around 20 to 25 Suns is the usual guess." : "Try changing the mass. What is the lightest star that explodes?"], null, [["Build another", () => forgePanel()], ["Admire it", () => { panel(`<h2>${esc(end)}</h2><p class="kind">Made by you</p><p>Drag to look around it.</p><div class="acts"><button class="act" id="re">Build another star</button></div>`, true); $("re").onclick = () => forgePanel(); }]]); });
}

// ---------- 5. galaxy crash ----------
let aimAt = .3;
function mergePanel() {
  const p = R.merge; p.run = false; p.sim.reset(aimAt); cam.gDist = p.dist * (W < H ? 1.5 : 1);
  panel(`<h2>Crash two galaxies</h2><p class="kind">Milky Way in blue, Andromeda in gold</p><p>Real scientists give this about a 50-50 chance in the next 10 billion years. You decide how close they pass.</p>
    <label for="am">Aim <output id="amO"></output></label><input id="am" type="range" min="0" max="1" step=".01" value="${aimAt}"><div class="acts"><button class="act hot" id="cr">Let gravity go</button></div><p class="small" style="margin-top:14px">Every dot is moved by gravity, live, on your device. Dark matter's extra pull is simplified.</p>`, true);
  const word = () => $("amO").textContent = aimAt < .15 ? "Bullseye" : aimAt < .5 ? "Close hit" : aimAt < .75 ? "Glancing" : "Wide miss"; $("am").oninput = e => { aimAt = +e.target.value; word(); p.sim.reset(aimAt); }; $("cr").onclick = () => ask("merge", crash); word();
}
function crash(judge) {
  const p = R.merge, s = p.sim; if (typeof judge !== "function") { judge = null; s.reset(aimAt); } p.run = true; cam.gDist = 100 * (W < H ? 1.4 : 1); const ago = () => `+${(s.t * .42).toFixed(1)} billion years. `; let near = 99, last = 99, phase = 0, lo = 99, hi = 99, joined = false;
  const say = t => { phase = t; };
  p.endT = 0; play([{ d: 48, say: "The two galaxies fall toward each other.", up(x, dt) {
    if (x === 1) { let n = 0; while (s.t < 34 && !(s.merged && n > 1150) && n++ < 1700) s.step(.02); s.show(); }
    const r = s.a.p.distanceTo(s.b.p); near = Math.min(near, r); if (r > near + .3 && phase === 0 && near < 7) phase = 1; if (phase === 1 && r < last - .001 && r > 1) phase = 2; if (s.merged) phase = 3; last = r;
    if (s.merged) { if (!joined) { joined = true; sfx("merge"); cam.shake = calm ? 0 : 1.4; } } else if (r < lo) lo = r; else if (r > lo + .04) { if (hi > lo + .8 && lo < 7) { sfx("crash", clamp(1.15 - lo / 4, .25, 1)); if (lo < 2) cam.shake = calm ? 0 : 1; hi = r; } hi = Math.max(hi, r); if (hi > lo + .8) lo = r; } // one crash for every close pass, louder when closer
    $("capText").textContent = ago() + ["Gravity pulls the two galaxies together. They speed up.", near < 2.5 ? "They swing past each other. Gravity flings out long tails of stars." : "They pass by. Even without touching, gravity bends their shapes.", "They cannot get away. They fall back for another pass.", "The centers join. One giant galaxy settles down."][phase];
    if (s.t > 34 || (!(judge && level === 2) && s.merged && (p.endT += dt) > 8)) x < 1 && seq && (seq.t = 99); } }],
  () => { p.endT = 0; const won = s.merged; if (judge) { if (won) { S.merged = true; done("crash"); groupMerged(true); } save(); return judge(); } if (won) { S.merged = true; done("crash"); log("The Milky Way and Andromeda merged into one galaxy"); groupMerged(true); } else log("The Milky Way and Andromeda flew past each other"); save();
    result(won ? "Meet the new galaxy" : "They got away, for now", won ? ["Two spirals became one big, round-ish galaxy. Some scientists nickname it Milkomeda. It is now on your Galaxies map.", "The two giant black holes in the middle would circle each other and finally merge too, shaking space itself."] : ["They passed by too far apart to merge in this run. Even so, look how gravity stretched them.", "This is one real possibility. A 2025 study using Hubble and Gaia data says the odds are about even."], "merge", [["Look around", () => { panel(`<h2>${won ? "One new galaxy" : "A near miss"}</h2><p class="kind">You can keep watching</p><p>Drag to look around while gravity keeps working.</p><div class="acts"><button class="act" id="re">Rewind and try again</button></div>`, true); $("re").onclick = mergePanel; }], ["Try a different aim", mergePanel]]); });
}
function groupMerged(on) {
  const p = R.group; if (!p) return; const a = p.objs.find(o => o.id === "mw"), b = p.objs.find(o => o.id === "m31"); b.gone = on; b.mesh.visible = !on; a.mesh.children[0].visible = !on;
  if (a.mesh.mk) { a.mesh.remove(a.mesh.mk); a.mesh.mk = null; } if (on) { a.mesh.mk = galaxyCloud("ell", 5.2, "#ffe2b4", "#ffc0a0", 7000, { dot: 1.3 }); a.mesh.add(a.mesh.mk); } if (here === p) makeLabels();
}

// ---------- 6. inside a black hole's neighborhood ----------
function holePanel() {
  const p = R.hole, h = HOLES[p.key], d = (find(p.key === "ton" ? "ton618" : "sgra") || { d: [...GALAXY, ...COSMOS].find(x => x.hole === p.key) }).d;
  panel(`<h2>${esc(h.name)}</h2><p class="kind">${esc(d.type)}</p><dl>${d.stats.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl><p>The glowing gas behind the hole looks bent up and over it. Gravity is bending the light on its way to you.</p>
    <div class="acts"><button class="act hot" id="feed">Feed it a star</button><button class="ghost" id="cmp" aria-pressed="false">Compare it with our solar system</button><button class="ghost" id="leave">Leave the black hole</button></div>`, true);
  $("feed").onclick = () => ask("feed", feed); $("leave").onclick = () => go(REALMS.hole.up);
  $("cmp").onclick = e => { p.ring.visible = !p.ring.visible; e.target.setAttribute("aria-pressed", p.ring.visible); e.target.textContent = p.ring.visible ? "Hide the solar system" : "Compare it with our solar system"; if (p.ring.visible) { cam.gPitch = .62; if (p.key === "ton") { cam.gDist = 12; const q = cam.gPitch, c = Math.cos(q); p.ring.position.set(Math.sin(cam.gYaw) * c, Math.sin(q), Math.cos(cam.gYaw) * c).multiplyScalar(5); } else { cam.gDist = 20; p.ring.position.set(0, 0, 0); } toast(h.ringName, h.note); } };
}
function feed() {
  const p = R.hole, ton = p.key === "ton"; cam.gDist = 27 * (W < H ? 1.3 : 1); cam.gPitch = .42; p.meal.start();
  play([
    { d: 5, say: "A star drifts too close." }, { d: 6, say: "Gravity pulls harder on its near side than its far side. The star stretches out like spaghetti.", on() { sfx("rumble"); } },
    { d: 9, say: "Some of the gas falls in forever. The rest whips around, heats up and glows.", up(x) { if (x === 1) p.meal.eaten = Math.max(p.meal.eaten, .3); } },
  ], () => { if (!ton) done("feed"); log(`Fed a star to ${HOLES[p.key].name}`); const t = ["Astronomers have really seen this. They call it a tidal disruption event, and it can outshine a whole galaxy for weeks."]; if (ton) t.push("Real giants like TON 618 are so big that they can swallow a Sun-like star whole, before it stretches. We showed the stretching so you can see how it works."); else t.push("Sagittarius A* is on a diet right now. It only sips a little gas, which is why it is so faint."); result("That star is history", t, "feed", [["Keep looking", () => { cam.gDist = 20; holePanel(); }], ["Feed it again", feed]]); });
}
function restore(id) { if (id === "solar") { for (const o of R.solar.objs) if (o.u) applyScars(o); if (S.sunDead) sunState(true); } if (id === "stars") { for (const k in S.boomed) { const o = R.stars.objs.find(x => x.id === k); if (o) boomState(o, true); } if (S.sunDead) R.stars.objs[0].mesh.star.set(.3, "#dcebff"); } if (id === "group" && S.merged) groupMerged(true); }

// ---------- panels ----------
function panel(html, lock) { const p = $("panel"); p.innerHTML = (lock ? "" : `<button class="x" aria-label="Close">×</button>`) + html; p.scrollTop = 0; p.classList.add("open"); document.body.classList.add("panel"); const x = p.querySelector(".x"); if (x) x.onclick = overview; }
function closePanel() { $("panel").classList.remove("open"); document.body.classList.remove("panel"); }
function info(o) {
  const d = o.d; let kind = d.type, facts = d.facts, stats = d.stats, acts = [];
  if (o.id === "sun" && S.sunDead) { kind = "White dwarf"; stats = [["Width", "About 1 Earth"], ["Mass", "About half a Sun"], ["Fuel", "None left"]]; facts = ["The Sun has stopped making energy. It will cool for longer than the universe has existed."]; acts.push(["Rewind to today", rewindSun]); }
  else if (o.id === "sun") acts.push(["Fast-forward the Sun", () => ask("sun", sunDeath), 1], ["Build a star like it", () => openGame("forge", null, 1)]);
  if (INNER[o.id]) acts.unshift(["Look inside", () => lookInside(o.id)]);
  if (WORLDS[o.id]) acts.unshift([WORLDS[o.id].gas ? "Dive into the clouds" : "Go down to the surface", () => land(o)]);
  if (o.u) acts.push(["Send a comet or asteroid", () => launcher(o), 1]);
  if (o.u && (S.scars[o.id] || []).length) acts.push(["Heal its scars", () => { delete S.scars[o.id]; save(); applyScars(o); o.u.dust.value = 0; info(o); }]);
  if (d.boom && S.boomed[o.id]) { const b = d.boom === "b"; kind = b ? "Black hole and a glowing cloud" : "Neutron star and a glowing cloud"; stats = [["Core width", b ? "Too dark to see" : "About 20 km"], ["Before", d.type], ["Cloud", "Growing for thousands of years"]]; facts = ["New stars may form from this cloud one day. That is how our Sun got its iron and gold.", b ? "The core collapsed so far that not even light can leave." : "It spins fast and sweeps beams of light around, like a lighthouse. From Earth it would seem to blink."]; acts.push(["Rewind the explosion", () => unboom(o)]); }
  else if (d.boom) acts.push(["Set off the supernova", () => ask("boom", () => supernova(o)), 1]);
  if (d.mass && !(d.boom && S.boomed[o.id])) if (o.realm === "stars" && o.id !== "sol") acts.push(["See its whole life", () => openGame("forge", null, d.mass)]);
  if (o.id === "mw" && S.merged) { kind = "Merged with Andromeda"; facts = ["You crashed the two galaxies together, and this is what is left."]; acts.push(["Rewind the merger", () => { S.merged = false; save(); groupMerged(false); log("Rewound the galaxy merger"); info(o); }]); }
  if (d.crash) acts.push(["Crash it into the Milky Way", () => openGame("merge", 0), 1]);
  if (d.enter) acts.unshift([{ solar: "Enter our solar system", stars: "Fly to nearby stars", galaxy: "Fly into the Milky Way", group: "Fly to our galaxy group", hole: "Fly up to the black hole" }[d.enter], () => go(d.enter, { hole: d.hole })]);
  panel(`<h2>${esc(o.id === "mw" && S.merged ? "The merged galaxy" : d.name)}</h2><p class="kind">${esc(kind)}</p>${o.fresh ? `<p class="new">New discovery! ${Object.keys(S.seen).length} of ${ALL.length} found</p>` : ""}<dl>${stats.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}<div><dt>Light travel</dt><dd>${esc(d.light)}</dd></div></dl>${facts.map(f => `<p>${esc(f)}</p>`).join("")}<div class="acts">${acts.map((a, i) => `<button class="${a[2] ? "act hot" : i ? "ghost" : "act"}" data-a="${i}">${esc(a[0])}</button>`).join("")}</div>`);
  o.fresh = false; $("panel").querySelectorAll("[data-a]").forEach(b => b.onclick = () => acts[+b.dataset.a][1]()); for (const [x, e] of labels) e.classList.toggle("on", x === o);
}
let back = null;
function modal(html, wide) { back = document.activeElement; $("card").className = wide ? "wide" : ""; $("card").innerHTML = html; $("modal").classList.add("open"); $("card").scrollTop = 0; $("card").focus(); const x = $("card").querySelector(".x"); if (x) x.onclick = closeModal; }
function closeModal() { $("modal").classList.remove("open"); if (back && back.isConnected) back.focus({ preventScroll: true }); }
let toastT; function toast(a, b) { if (quiet) return; $("toast").innerHTML = `<strong>${esc(a)}</strong><span>${esc(b || "")}</span>`; $("toast").classList.add("open"); clearTimeout(toastT); toastT = setTimeout(() => $("toast").classList.remove("open"), 4600); }

function travel(id, realm) { realm = realm || ALL.find(a => a[1].id === id)[0]; const o = place_(realm).objs.find(x => x.id === id); if (o.gone) return toast(`${o.d.name} is gone`, realm === "solar" ? "The Sun swallowed it. Rewind the Sun to bring it back." : "It merged with the Milky Way."); go(realm, { focus: id }); }
const nDone = () => MISSIONS.filter(m => S.done[m.id]).length, rank = () => RANKS.filter(r => r[0] <= nDone()).pop()[1];
function atlas() { // a record to look at: nothing in it can be pressed
  const n = Object.keys(S.news).length, all = Object.keys(S.seen).length;
  modal(`<button class="x" aria-label="Close">×</button><h2>Atlas</h2><p>${all ? `You have found ${all} of ${ALL.length} places.${n ? ` ${n} ${n > 1 ? "are" : "is"} new since you last looked.` : ""}` : "Nothing here yet. Fly around, and every place you discover will be added."}</p>${LADDER.map(r => { const a = ALL.filter(x => x[0] === r); return `<h3 style="color:${REALMS[r].tint}">${esc(REALMS[r].name)} <small>${a.filter(x => S.seen[x[1].id]).length} of ${a.length}</small></h3><ul class="atlas" style="--c:${REALMS[r].tint}">${[...a].sort((x, y) => (S.news[y[1].id] || 0) - (S.news[x[1].id] || 0) || (S.seen[y[1].id] || 0) - (S.seen[x[1].id] || 0)).map(([, d]) => S.seen[d.id] ? `<li class="seen${S.news[d.id] ? " new" : ""}"><strong>${esc(d.name)}${S.news[d.id] ? " <em>New</em>" : ""}</strong><span>${esc(d.type)}</span></li>` : `<li><strong>?</strong><span>Not found yet</span></li>`).join("")}</ul>`; }).join("")}`, true);
  S.news = {}; save(); count();
}
function logbook() {
  modal(`<button class="x" aria-label="Close">×</button><h2>${esc(rank())}</h2><p>${nDone()} of ${MISSIONS.length} missions done. ${Object.keys(S.seen).length} of ${ALL.length} places found.</p><ul class="list">${MISSIONS.map(m => `<li class="${S.done[m.id] ? "ok" : ""}">${esc(m.t)}</li>`).join("")}</ul><h3>What you have changed</h3>${S.log.length ? `<ul class="list">${S.log.slice(0, 12).map(l => `<li class="ok">${esc(l)}</li>`).join("")}</ul>` : "<p>Nothing yet. The universe is just as you found it.</p>"}
    <div class="row"><button class="ghost" id="reset">Start the universe over</button></div><h3>Where the facts and pictures come from</h3><p class="small">${esc(CREDITS)}</p>`, true);
  let sure = false; $("reset").onclick = e => { if (!sure) { sure = true; e.target.textContent = "Erase everything? Press again"; return; } endEvent(); S = FRESH(); save(); showState(); makeLabels(); closeModal(); go("solar"); toast("A fresh universe", "Everything is back the way it was."); };
}

// ---------- missions ----------
function done(id) { if (!id || S.done[id]) return; S.done[id] = 1; const before = rank(); save(); const m = MISSIONS.find(m => m.id === id), up = RANKS.find(r => r[0] === nDone()); toast(`Mission done: ${m.t}`, up ? `New rank: ${before}` : `${nDone()} of ${MISSIONS.length} complete`); sfx("win"); mission(); }
function mission() {
  const m = MISSIONS.find(m => !S.done[m.id]); $("mCount").textContent = m ? `Mission ${nDone() + 1} of ${MISSIONS.length}` : rank(); $("mName").textContent = m ? m.t : "All missions done"; $("mText").textContent = m ? `${m.d} ${m.hint}` : "The universe is yours. Explore, build and crash whatever you like."; $("mGo").textContent = m ? "Take me there" : "Fly around";
  $("mission").onclick = () => m ? (m.game ? openGame(...m.game) : travel(m.go)) : here.fly || here.pick ? go("solar", { then: startFly }) : startFly();
}
function count() { const n = Object.keys(S.news).length; $("found").textContent = `${Object.keys(S.seen).length}/${ALL.length}`; $("fresh").hidden = !n; $("fresh").textContent = n; $("bAtlas").setAttribute("aria-label", `Atlas, ${Object.keys(S.seen).length} of ${ALL.length} places found${n ? `, ${n} new` : ""}`); $("arcN").textContent = wonAll(); }

// ---------- labels on the map ----------
let labels = [];
function makeLabels() {
  $("labels").innerHTML = ""; labels = []; for (const o of here.objs) { if (o.gone) continue; const b = document.createElement("button"); b.innerHTML = "<i></i>"; b.append(o.d.name); b.className = (o.key ? "key " : "") + (S.seen[o.id] ? "seen" : ""); b.onclick = () => visit(o); b.tabIndex = -1; $("labels").append(b); labels.push([o, b]); }
  for (const l of labels) l.w = l[1].offsetWidth; labels.sort((a, b) => (b[0].key ? 1 : 0) - (a[0].key ? 1 : 0));
}
function makeSeen() { for (const [o, e] of labels) e.classList.toggle("seen", !!S.seen[o.id]); }
const _v = V3(), _b = V3();
function drawLabels() {
  const used = [], hide = seq || moving; const list = focus ? [...labels].sort((a, b) => (b[0] === focus) - (a[0] === focus)) : labels;
  for (const l of list) {
    const [o, e] = l; let ok = !(moving || (seq && here.id !== "stage")) && !o.gone2; const fam = !o.parent || (focus && (focus.id === o.parent || focus.parent === o.parent)) || (fly.on && o.pos.distanceTo(camera.position) < 14);
    _v.copy(o.pos).applyMatrix4(camera.matrixWorldInverse); const z = -_v.z; if (z < .1 || !fam) ok = false;
    const px = o.R / Math.max(.1, z) * H * 1.2; _v.applyMatrix4(camera.projectionMatrix); const x = (_v.x + 1) / 2 * W, y = (1 - _v.y) / 2 * H; o.sx = z > .1 && fam && !hide ? x : -999; o.sy = y; o.spx = px;
    if (x < 0 || x > W || y < 58 || y > H - 104) ok = false; if (o === focus && px > 60) ok = false; if (ok && focus && o !== focus && focus.sx > -900 && z > cam.dist && Math.hypot(x - focus.sx, y - focus.sy) < focus.spx * 1.05) ok = false;
    o.sz = z; if (ok && fly.on) for (const [b] of labels) if (b !== o && b.u && b.spx > 40 && b.sz > 0 && z > b.sz && Math.hypot(x - b.bx, y - b.by) < b.spx * .95) { ok = false; break; } // hidden behind a planet
    o.bx = x; o.by = y;
    if (ok && focus && !o.parent && here.id === "solar" && focus !== o && z > cam.dist * 4 && !o.key) ok = false;
    const X = x + Math.min(px, 60) * .75 + 3, Y = y - 16; if (ok) { for (const u of used) if (X < u[0] + u[2] && X + l.w > u[0] && Y < u[1] + 24 && Y + 24 > u[1]) { ok = false; break; } if (ok) used.push([X, Y, l.w]); }
    e.classList.toggle("show", ok); if (ok) e.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;
  }
}

// ---------- zoom ladder ----------
const HEX = '<path d="M22 2 41 13v24L22 48 3 37V13z"/>', ICON = { solar: '<circle cx="22" cy="25" r="5"/><ellipse cx="22" cy="25" rx="13" ry="5" transform="rotate(-20 22 25)"/>', stars: '<path d="M18 15l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM30 27l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>', galaxy: '<path d="M22 25c0-3 5-3 5 1 0 5-9 6-10-1-1-8 12-11 15-3M22 25c0 3-5 3-5-1 0-5 9-6 10 1 1 8-12 11-15 3"/>', group: '<ellipse cx="17" cy="21" rx="7" ry="3" transform="rotate(-30 17 21)"/><ellipse cx="28" cy="31" rx="6" ry="2.500" transform="rotate(25 28 31)"/>', cosmos: '<path d="M11 19l9 4 5-9M20 23l3 11 10-3-13-8M33 31l1-12-9-5"/>', forge: '<path d="M22 14c1 6 7 7 7 14a7 7 0 0 1-14 0c0-4 3-5 3-8 2 1 3 2 3 4 1-3 1-6 1-10z"/>', merge: '<path d="M13 32c0-9 6-14 14-13M31 18c0 9-6 14-14 13"/><circle cx="22" cy="25" r="2.500"/>' };
function ladder() {
  $("ladder").innerHTML = LADDER.map(k => `<button data-r="${k}" aria-current="${here.id === k}" aria-label="${REALMS[k].name}"><svg viewBox="0 0 44 50">${HEX}${ICON[k]}</svg>${REALMS[k].name}</button>`).join("");
  $("ladder").querySelectorAll("button").forEach(b => b.onclick = () => { go(b.dataset.r); });
}
const RATES = [[0, "Paused"], [.05, "About 1 hour a second"], [1, "1 day a second"], [15, "15 days a second"], [90, "3 months a second"], [365, "1 year a second"]]; let ri = 2;
function clock() { const p = R.solar; $("date").textContent = S.sunDead ? "Far, far future" : new Date(Date.UTC(2000, 0, 1, 12) + p.day * 864e5).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }); $("speed").textContent = RATES[ri][1]; }
function rate(d) { ri = clamp(ri + d, 0, RATES.length - 1); R.solar.rate = RATES[ri][0]; clock(); }

// ---------- sound (space is silent, these are just for us) ----------
const SOUND = [["Sound on", "Music and effects"], ["Music off", "Effects only"], ["Sound off", "All quiet, like real space"]];
let ac = null, music = null, sound = 0; // 0 music and effects, 1 effects only, 2 silent
try { sound = clamp(+localStorage.getItem("ryans-universe-sound") || 0, 0, 2); } catch (e) {}
function soundSet(v, tell) {
  sound = v; const b = $("bSound"); b.dataset.mode = v; b.setAttribute("aria-label", `${SOUND[v][0]}: ${SOUND[v][1]}. Press to change.`);
  if (!started) return; try { localStorage.setItem("ryans-universe-sound", v); } catch (e) {}
  if (v < 2 && !ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); music = new Music(ac, ac.destination); } catch (e) { ac = null; } }
  if (ac) { ac.resume(); music.play(v === 0); } if (tell) toast(...SOUND[v]);
}
document.addEventListener("visibilitychange", () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
function sfx(k, a = 1) {
  if (sound > 1 || !ac || quiet) return; const t = ac.currentTime, tone = (f, a, d, v = .12, ty = "sine", f2) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.setValueAtTime(f, t + a); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d); g.gain.setValueAtTime(0, t + a); g.gain.linearRampToValueAtTime(v, t + a + .02); g.gain.exponentialRampToValueAtTime(.0005, t + a + d); o.connect(g).connect(ac.destination); o.start(t + a); o.stop(t + a + d + .05); };
  const duck = (v, d) => { if (!music || sound) return; const g = music.out.gain; g.cancelScheduledValues(t); g.setTargetAtTime(.5 - .36 * v, t, .04); g.setTargetAtTime(.5, t + d, .7); }; // the music steps back for big moments
  const noise = (d, v, f) => { const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 2.4); const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = "lowpass"; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(50, t + d); g.gain.value = v; s.connect(q).connect(g).connect(ac.destination); s.start(); };
  ({ find() { tone(660, 0, .5); tone(990, .1, .7); }, win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .8, .1)); }, tap() { tone(300, 0, .25, .15, "triangle", 120); }, warp() { noise(.9, .25, 1400); tone(110, 0, .8, .1, "sine", 330); }, step() { noise(.13, .16 * a, 620); }, rumble() { noise(3, .3, 160); }, boom() { noise(3.6, .6, 900); tone(90, 0, 2.4, .35, "sine", 28); },
    crash() { duck(a, 2.2); noise(2.6, .56 * a, 3200); noise(4.2, .37 * a, 420); tone(190, 0, 2.4, .25 * a, "sine", 34); tone(92, .02, 1.6, .12 * a, "triangle", 30); if (a > .4) [1480, 1175, 1760, 988, 1318].forEach((f, i) => tone(f, .12 + i * .09, 1.1, .035 * a, "sine", f * .7)); },
    merge() { duck(1, 4); tone(50, 0, .7, .2, "sine", 210); noise(.7, .2, 900); setTimeout(() => { if (sound < 2 && ac) sfx("crash"); }, 520); [98, 147, 196, 247, 294].forEach((f, i) => tone(f, .7 + i * .06, 4.5, .06, "triangle")); } })[k]();
}

// ---------- input ----------
function nearest([x, y]) { let best = null, bd = 1e9; for (const [o, e] of labels) { if (!(o.sx > 0 && o.sx < W && o.sy > 0 && o.sy < H) || o.parent) continue; const d = Math.hypot(o.sx - x, o.sy - y) - Math.min(o.spx || 0, 160); if (d < bd) { bd = d; best = o; } } return best; }
function zoom(f, at) {
  if (!started || moving) return; if (here.fly) return landZoom(f); if (fly.on) { fly.auto = null; fly.push = clamp(fly.push - Math.log(f) * 4, -1, 1); return; } const max = here.max * (W < H ? 1.3 : 1);
  if (here.pick && f > 1 && cam.gDist >= max * .985 && !seq) { if (++tries > 4) { tries = 0; leaveInside(); } return; }
  if (f > 1 && cam.gDist >= max * .985 && !seq) { if (++tries > 4 && REALMS[here.id].up) { tries = 0; go(REALMS[here.id].up); } return; }
  if (f < 1 && focus && WORLDS[focus.id] && here.id === "solar" && cam.gDist <= minDist() * 1.05 && !seq) { if (++tries > 2) { tries = 0; land(focus); } return; }
  if (f < 1 && focus && focus.d.enter && cam.gDist <= minDist() * 1.05 && !seq) { if (++tries > 4) { tries = 0; go(focus.d.enter, { hole: focus.d.hole }); } return; }
  tries = 0; cam.gDist = clamp(cam.gDist * f, minDist(), max);
  if (f < 1 && !focus && !seq && !REALMS[here.id].lab && cam.gDist < here.dist * (W < H ? 1.3 : 1) * .72) { const o = nearest(at || [W / 2, H / 2]); if (o) visit(o); } // zooming in picks the place under the pointer
}
function input() {
  const c = $("view"), P = new Map(); let moved = 0, pinch = 0;
  c.addEventListener("pointerdown", e => { c.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) moved = 0; pinch = 0; });
  c.addEventListener("pointermove", e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) { moved += Math.abs(dx) + Math.abs(dy); if (here.fly) { here.gTurn -= dx * .004; here.gLook = clamp(here.gLook + dy * .003, -1.3, 1.2); return; } fly.auto = null; cam.gYaw -= dx * .006; cam.gPitch = clamp(cam.gPitch + dy * .005, -1.45, 1.5); } else { moved = 99; const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(pinch / d, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); pinch = d; } });
  const up = e => { const had = P.delete(e.pointerId); pinch = 0; if (had && e.type === "pointerup" && moved < 8 && !seq && started) { let best = null, bd = 1e9; for (const [o] of labels) { const d = Math.hypot(o.sx - e.clientX, o.sy - e.clientY) - Math.min(o.spx || 0, 200); if (d < 24 && d < bd) { bd = d; best = o; } } if (best) visit(best); } };
  c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
  addEventListener("wheel", e => { if (e.target.closest("#panel,#modal,#arcade,#tips")) return; e.preventDefault(); zoom(Math.exp(clamp(e.deltaY * (e.deltaMode ? 20 : 1), -120, 120) * .0016), [e.clientX, e.clientY]); }, { passive: false });
  addEventListener("keydown", e => { if (e.key === "Escape") { if ($("modal").classList.contains("open")) { if ($("card").querySelector(".x")) closeModal(); } else if (document.body.classList.contains("arcade")) $("leaveArc").click(); else if (here.id === "walk") leaveWalk(); else if (here.fly) leaveLand(); else if (here.pick && !seq && !focus) leaveInside(); else if (started && !seq) overview(); return; } if (/INPUT/.test(e.target.tagName) || $("modal").classList.contains("open") || !started) return; const k = { ArrowLeft: [-.18, 0], ArrowRight: [.18, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12] }[e.key]; if (k && here.fly) { here.gTurn += k[0]; here.gLook = clamp(here.gLook + k[1], -1.3, 1.2); e.preventDefault(); return; } if (k) { cam.gYaw += k[0]; cam.gPitch = clamp(cam.gPitch + k[1], -1.45, 1.5); e.preventDefault(); } if (e.key === "+" || e.key === "=") zoom(.85); if (e.key === "-") zoom(1.18); });
  $("modal").addEventListener("pointerdown", e => { if (e.target.id === "modal" && $("card").querySelector(".x")) closeModal(); });
  $("capSkip").onclick = skip; $("capAct").onclick = () => { const k = seq && seq.steps[seq.i]; if (k && k.press) k.press(seq.t / k.d); };
  $("bArcade").onclick = openArcade; $("gQuit").onclick = openArcade; askSetup(); landSetup(); walkSetup(); flySetup(); $("bAtlas").onclick = atlas; $("bLog").onclick = logbook; $("bSound").onclick = () => soundSet((sound + 1) % 3, true); $("slower").onclick = () => rate(-1); $("faster").onclick = () => rate(1); $("homeBtn").onclick = () => { go("solar"); }; addEventListener("resize", size);
}

// ---------- every frame ----------
let slow = 0, frames = 0, clockT = 0;
function step(dt) {
  U.time.value += dt; tick(dt); flyStep(dt); if (here.fly) { here.fly(dt); walkWatch(dt); return; } gameStep(dt); here.update(dt, focus, camera.position);
  const k = 1 - Math.exp(-dt * 3.6); cam.yaw += (cam.gYaw - cam.yaw) * k; cam.pitch += (cam.gPitch - cam.pitch) * k; cam.dist *= Math.pow(cam.gDist / cam.dist, 1 - Math.exp(-dt * 2.6)); cam.off.multiplyScalar(Math.exp(-dt * 3.2)); if (!started && !calm) cam.gYaw += dt * .015;
  focusPos(cam.at).add(cam.off); if (here.id === "stage" && here.mid) cam.at.add(here.mid); const cp = Math.cos(cam.pitch); camera.position.set(Math.sin(cam.yaw) * cp, Math.sin(cam.pitch), Math.cos(cam.yaw) * cp).multiplyScalar(cam.dist).add(cam.at);
  if (cam.shake > .01) { const s = cam.shake * cam.dist * .006; camera.position.add(V3(rnd(-s, s), rnd(-s, s), rnd(-s, s))); cam.shake *= Math.exp(-dt * 2.4); }
  camera.near = fly.on ? .05 : Math.max(.02, cam.dist * .01); camera.far = 2500; camera.lookAt(cam.at);
  const open = $("panel").classList.contains("open"), phone = W <= 620, tx = !started && !phone ? -W * .2 : open && !phone ? Math.min(190, W * .16) : 0, ty = !started && phone ? H * .2 : open && phone ? H * .19 : seq ? H * .085 : 0; cam.sx += (tx - cam.sx) * k; cam.sy += (ty - cam.sy) * k; camera.setViewOffset(W, H, cam.sx, cam.sy, W, H);
  camera.updateMatrixWorld(); camera.updateProjectionMatrix(); if (here.id === "hole") { here.u.cp.value.copy(camera.position); here.u.inv.value.copy(camera.projectionMatrixInverse).premultiply(camera.matrixWorld); }
  const dv = here.id === "solar" && focus && started && !seq && !moving && (WORLDS[focus.id] || INNER[focus.id]) ? focus.id : ""; if (dv !== diveFor) { diveFor = dv; document.body.classList.toggle("dive", !!dv); if (dv) { $("dLand").hidden = !WORLDS[dv]; $("dLand").textContent = WORLDS[dv] ? WORLDS[dv].gas ? "Dive in" : "Land here" : ""; $("dIn").hidden = !INNER[dv]; } }
  clockT += dt; if (clockT > .15 && R.solar) { clockT = 0; clock(); } drawLabels();
}
let prev = 0, diveFor = "";
function frame(t) {
  requestAnimationFrame(frame); if (window.__hold) return; const raw = (t - prev) / 1000; prev = t; const dt = clamp(raw, .001, .05); step(dt); renderer.render(here.scene, camera);
  if (raw < .5) { frames++; slow += raw; if (frames >= 50) { const avg = slow / frames; if (avg > .03 && ratio > .7) { ratio = Math.max(.7, ratio * .82); size(); } frames = slow = 0; } } // lower the sharpness on slower computers
}

// ---------- start ----------
function boot() {
  document.body.classList.add("title");
  try { renderer = new THREE.WebGLRenderer({ canvas: $("view"), antialias: true, powerPreference: "high-performance" }); } catch (e) { $("start").textContent = "3D is turned off here"; $("title").querySelector("p").textContent = "This game needs WebGL, a browser feature for 3D. Try a different browser or computer."; return; }
  renderer.setClearColor("#050810"); renderer.sortObjects = true; ratio = Math.min(devicePixelRatio || 1, 1.75); camera = new THREE.PerspectiveCamera(45, 1, .1, 2500); initTex(); input(); count(); soundSet(sound);
  const names = ["land", "mercury", "venus", "earth", "night", "moon", "mars", "jupiter", "io", "europa", "ganymede", "callisto", "saturn", "ring", "titan", "uranus", "neptune", "pluto"]; let left = names.length;
  const ready = () => { $("start").textContent = left > 0 ? `Loading planets, ${names.length - left} of ${names.length}` : "Launch"; if (left > 0) return; enter("solar"); const o = find("saturn"); focus = o; litYaw(o); cam.yaw = cam.gYaw; cam.gPitch = cam.pitch = .24; cam.gDist = o.R * (W < H ? 11 : 6.4); cam.dist = cam.gDist * 1.2; $("start").disabled = false; requestAnimationFrame(frame); };
  const L = new THREE.TextureLoader(); for (const n of names) L.load(`tex/${n}.webp`, t => { t.anisotropy = 4; if (n === "ring") t.minFilter = THREE.LinearFilter; T[n] = t; left--; ready(); }, undefined, () => { const d = document.createElement("canvas"); d.width = d.height = 2; const g = d.getContext("2d"); g.fillStyle = "#9a8f86"; g.fillRect(0, 0, 2, 2); T[n] = new THREE.CanvasTexture(d); left--; ready(); });
  $("start").onclick = () => { started = true; $("title").classList.add("gone"); document.body.classList.remove("title"); soundSet(sound); sfx("warp"); overview(); mission(); $("view").focus({ preventScroll: true }); };
}
boot();

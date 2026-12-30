// The arcade: two real games, Star Forge and Galaxy Crash, with levels, goals and stars to win.
"use strict";
const STARSVG = '<svg viewBox="0 0 24 24"><path d="M12 2.500l2.900 6.200 6.700.8-5 4.600 1.400 6.700L12 17.400l-6 3.400 1.400-6.700-5-4.600 6.700-.8z"/></svg>';
const starRow = (n, of = 3) => `<span class="stars" aria-label="${n} of ${of} stars">${Array.from({ length: of }, (_, i) => STARSVG.replace("<svg", `<svg class="${i < n ? "got" : ""}" style="--i:${i}"`)).join("")}</span>`;
const by = (x, cuts) => cuts.filter(c => x <= c).length; // how many of the cut-offs x beats

const GAMES = {
  forge: { name: "Star Forge", line: "Pour in gas, light it, and see what your star becomes.", art: "art/forge.webp", levels: [
    { t: "Twin of the Sun", goal: "Build a star just as heavy as our Sun.", hint: "The Sun glows warm yellow-white.", score: m => by(Math.abs(Math.log10(m)), [.3, .16, .07]), good: "That is a star our Sun would call a sister.", bad: m => m > 1 ? "Too heavy. It would burn hotter and die younger than the Sun." : "Too light. It would be dimmer and redder than the Sun." },
    { t: "Outlive the universe", goal: "Build a star that will shine longer than 13.8 billion years.", hint: "Which sips fuel more slowly, a small star or a big one?", score: m => by(m, [.87, .5, .2]), good: "Little red stars are the slowest burners of all. The smallest can shine for trillions of years.", bad: () => "It burned out too soon. Bigger stars have more fuel, but they burn it far faster." },
    { t: "Blue and blazing", goal: "Build a star hotter than 20,000 °C.", hint: "Red stars are the cool ones. Blue stars are the hot ones.", score: m => by(-m, [-10.2, -15, -22]), good: "Blue-hot! Stars like this light up whole nebulas.", bad: m => `Its surface is only about ${(Math.round(starTemp(m) / 100) * 100).toLocaleString()} °C. Pour in more gas.` },
    { t: "Don't wake the supernova", goal: "Pour in as much as you dare. At 8 Suns, it explodes in the end.", hint: "Stop just below 8 Suns.", score: m => m >= 8 ? 0 : by(-m, [-4, -5.5, -6.8]), good: "So close! It ends quietly as a white dwarf.", bad: m => m >= 8 ? "Too much gas! This one ends with a bang." : "Safe, but you can pour in a lot more." },
    { t: "City-sized star", goal: "Make a star that leaves a neutron star behind.", hint: "It must explode, but not be too heavy.", score: m => m < 8 || m > 25 ? 0 : m >= 10.5 && m <= 19 ? 3 : m >= 9 && m <= 22 ? 2 : 1, good: "The leftover core is only about 20 km wide and heavier than the Sun.", bad: m => m < 8 ? "Too light to explode, so there is no neutron star." : "Too heavy. The core fell all the way into a black hole." },
    { t: "Make a black hole", goal: "Build a star so heavy that nothing can hold its core up.", hint: "Go past 25 Suns. More is safer.", score: m => by(-m, [-25.01, -29, -35]), good: "The core collapsed out of sight. Not even light can leave.", bad: () => "Not heavy enough. Its core stopped short of becoming a black hole." },
  ] },
  merge: { name: "Galaxy Crash", line: "Aim Andromeda at the Milky Way and let gravity do the rest.", art: "art/crash.webp", levels: [
    { t: "Galactic hug", goal: "Make the two galaxies join into one, as fast as you can.", hint: "Aim near the middle.", score: s => s.merged ? 1 + by(s.tMerge * .42, [8, 6.6]) : 0, good: s => `They became one galaxy in ${(s.tMerge * .42).toFixed(1)} billion years.`, bad: () => "They got away from each other. Aim closer or go slower." },
    { t: "Near miss", goal: "Swing past as close as you can without joining.", hint: "More speed helps you escape.", score: s => s.merged ? 0 : 1 + by(s.near, [4, 3]), good: () => "They slipped away, but gravity bent them both. They will never look the same.", bad: () => "They got caught! Go faster or aim wider." },
    { t: "Star fireworks", goal: "Throw as many stars out into space as you can.", hint: "Not a bullseye and not a miss. Somewhere between.", score: s => by(-s.flung(), [-.26, -.34, -.39]), good: s => `${Math.round(s.flung() * 100)}% of the stars were flung out. Real crashes make long tails like these.`, bad: s => `Only ${Math.round(s.flung() * 100)}% of the stars were flung out. Try a different aim.` },
    { t: "Bullseye", goal: "Hit center to center on the very first pass.", hint: "Watch the dotted paths. They curve.", score: s => by(s.near, [1, .5, .22]), good: () => "A direct hit! A bullseye like this made the real Cartwheel Galaxy.", bad: () => "The centers missed each other. Line the dotted paths up." },
    { t: "Slow dance", goal: "Make them circle and join, but as late as you can.", hint: "Go slow and aim wide.", score: s => s.merged ? by(-s.tMerge * .42, [-8.2, -9.3, -10.8]) : 0, good: s => `They danced for ${(s.tMerge * .42).toFixed(1)} billion years before they joined.`, bad: s => s.merged ? "They joined too soon. Aim wider." : "They never joined. Bring them in a bit closer, or slower." },
  ] },
};
const won = id => GAMES[id].levels.reduce((n, _, i) => n + (S.stars[id + i] || 0), 0), wonAll = () => won("forge") + won("merge");

// ---------- the arcade screen ----------
let cameFrom = "solar", level = null, lastGame = "forge";
function openArcade() {
  if (moving) return; endEvent(); if (here && !REALMS[here.id].lab) cameFrom = here.id; pour = 0;
  $("arcade").innerHTML = `<div><header><h2>Arcade</h2><p>${starRow(1, 1)} ${wonAll()} of 33 stars won</p><button class="ghost" id="leaveArc">Back to the map</button></header><div class="cabs">${Object.entries(GAMES).map(([id, g]) => `<button class="cab" data-g="${id}"><img src="${g.art}" alt=""><span><strong>${g.name}</strong><em>${g.line}</em><i>${starRow(1, 1)} ${won(id)} of ${g.levels.length * 3}</i><b class="act">Play</b></span></button>`).join("")}</div></div>`;
  document.body.classList.add("arcade"); $("leaveArc").onclick = () => { closeArcade(); if (REALMS[here.id].lab) go(cameFrom); };
  $("arcade").querySelectorAll("[data-g]").forEach(b => b.onclick = () => openGame(b.dataset.g, nextLevel(b.dataset.g))); $("leaveArc").focus({ preventScroll: true }); sfx("tap");
}
function closeArcade() { document.body.classList.remove("arcade"); }
const nextLevel = id => { const i = GAMES[id].levels.findIndex((_, i) => !S.stars[id + i]); return i < 0 ? 0 : i; };
function openGame(id, lv, m) { if (here && !REALMS[here.id].lab) cameFrom = here.id; lastGame = id; level = lv; closeArcade(); if (here && here.id === id && !moving) { endEvent(); startLevel(id, m); } else go(id, { mass: m }); }

// ---------- inside a game ----------
let lm = -1, pour = 0, speedAt = 1;
function startLevel(id, m) {
  const g = GAMES[id], free = level === null, L = free ? null : g.levels[level], p = here;
  $("gName").textContent = g.name; $("gGoal").innerHTML = free ? "<strong>Free play</strong> Try anything you like." : `<strong>Level ${level + 1}: ${esc(L.t)}</strong> ${esc(L.goal)}`;
  $("gStars").innerHTML = `${starRow(1, 1)} ${won(id)}`;
  const row = `<div class="lv">${g.levels.map((l, i) => `<button data-l="${i}" aria-current="${level === i}" aria-label="Level ${i + 1}: ${esc(l.t)}"><b>${i + 1}</b>${starRow(S.stars[id + i] || 0)}</button>`).join("")}<button data-l="free" class="fr" aria-current="${free}">Free play</button></div>`;
  closePanel(); const c = $("console");
  if (free) c.innerHTML = row;
  else if (id === "forge") c.innerHTML = `<p class="hint">Hint: ${esc(L.hint)}</p><div class="pad"><button class="ghost" id="vent">Let some out</button><button id="pour"><svg viewBox="0 0 120 132"><path d="M60 3 115 34v64L60 129 5 98V34z"/><path id="fill" d="M60 3 115 34v64L60 129 5 98V34z"/></svg><span>Hold to pour gas</span></button><button class="act hot" id="light">Light it</button></div>${row}`;
  else c.innerHTML = `<p class="hint">Hint: ${esc(L.hint)}</p><div class="pad two"><div><label for="gA">Aim <output id="gAo"></output></label><input id="gA" type="range" min="0" max="1" step=".01" value="${aimAt}"></div><div><label for="gS">Speed <output id="gSo"></output></label><input id="gS" type="range" min=".6" max="2" step=".02" value="${speedAt}"></div><button class="act hot" id="launch">Launch</button></div>${row}`;
  c.querySelectorAll("[data-l]").forEach(b => b.onclick = () => { if (seq) return; level = b.dataset.l === "free" ? null : +b.dataset.l; startLevel(id); });
  if (id === "forge") {
    if (free) return forgePanel(m); p.clear(); p.star.visible = p.neb.visible = true; lm = -1; pour = 0; cam.gDist = p.dist * (W < H ? 1.5 : 1); cam.gPitch = p.pitch;
    const hold = (el, v) => { const off = () => { pour = 0; }; el.onpointerdown = e => { e.preventDefault(); el.setPointerCapture(e.pointerId); pour = v; if (v > 0) sfx("tap"); }; el.onpointerup = el.onpointercancel = el.onblur = off; el.onkeydown = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); pour = v; } }; el.onkeyup = off; el.oncontextmenu = e => e.preventDefault(); };
    hold($("pour"), .42); hold($("vent"), -.3); $("light").onclick = () => { pour = 0; mass = Math.pow(10, lm); live(judge); };
  } else {
    if (free) return mergePanel(); p.run = false; cam.gDist = p.dist * (W < H ? 1.6 : .92);
    const set = () => { aimAt = +$("gA").value; speedAt = +$("gS").value; $("gAo").textContent = aimAt < .12 ? "Dead center" : aimAt < .4 ? "Close" : aimAt < .7 ? "Glancing" : "Wide"; $("gSo").textContent = speedAt < .85 ? "Slow" : speedAt < 1.35 ? "Medium" : "Fast"; p.sim.reset(aimAt, speedAt); paths(p); };
    $("gA").oninput = $("gS").oninput = set; $("launch").onclick = () => { paths(p, true); crash(judge); }; set();
  }
}
function paths(p, off) { if (p.lines) p.lines.forEach(l => { p.scene.remove(l); l.geometry.dispose(); }); p.lines = null; if (off) return; p.lines = p.sim.path().map((a, i) => { const l = new THREE.Points(new THREE.BufferGeometry().setFromPoints(a), new THREE.PointsMaterial({ color: i ? "#ffd2a0" : "#8fb9ff", size: 7 * Math.min(2, devicePixelRatio || 1), sizeAttenuation: false, map: GLOW, transparent: true, depthWrite: false })); p.scene.add(l); return l; }); }
function gameStep(dt) { // the forge fills while the button is held
  if (!here || here.id !== "forge" || level === null || seq || document.body.classList.contains("arcade")) return; if (pour) lm = clamp(lm + pour * dt, -1, 1.778); const m = Math.pow(10, lm), p = here, f = $("fill"); if (p.rem || p.boom || p.shell) return;
  p.star.set(starR(m) * (1 + (pour > 0 ? .02 * Math.sin(U.time.value * 40) : 0)), starColor(m)); p.neb.material.uniforms.op.value += ((pour > 0 ? .5 : .14) - p.neb.material.uniforms.op.value) * Math.min(1, dt * 5); const s = pour > 0 ? 1.1 - (U.time.value * 1.6 % 1) * .45 : 1; p.neb.scale.setScalar(s); p.neb.material.uniforms.k.value = s;
  if (f) { f.style.clipPath = `inset(${(1 - (lm + 1) / 2.778) * 100}% 0 0 0)`; f.style.fill = starColor(m); }
}
function judge() {
  const id = here.id, g = GAMES[id], L = g.levels[level], arg = id === "forge" ? mass : here.sim, n = L.score(arg), key = id + level, best = S.stars[key] || 0; if (quiet) return; if (n > best) { S.stars[key] = n; save(); count(); }
  $("gStars").innerHTML = `${starRow(1, 1)} ${won(id)}`; sfx(n ? "win" : "tap"); const cell = document.querySelector(`#console [data-l="${level}"] .stars`); if (cell) cell.outerHTML = starRow(S.stars[key] || 0); const text = n ? (typeof L.good === "function" ? L.good(arg) : L.good) : L.bad(arg), more = level + 1 < g.levels.length, mt = id === "forge" ? `You used ${mass < 10 ? mass.toFixed(mass < 1 ? 2 : 1) : Math.round(mass)} Suns of gas.` : `Closest first pass: ${s1(here.sim.near)}.`;
  modal(`<div class="score">${starRow(n)}<h2>${n === 3 ? "Perfect!" : n === 2 ? "Great work!" : n ? "You did it!" : "So close! Try again"}</h2><p>${esc(text)}</p><p class="small">${esc(mt)}${n && n < 3 ? " You can still win more stars here." : ""}</p><div class="row">${n && more ? '<button class="act" id="nx">Next level</button>' : ""}<button class="${n && more ? "ghost" : "act"}" id="rt">Play again</button><button class="ghost" id="ar">Arcade</button></div></div>`);
  const nx = $("nx"); if (nx) nx.onclick = () => { closeModal(); level++; startLevel(id); }; $("rt").onclick = () => { closeModal(); startLevel(id); }; $("ar").onclick = () => { closeModal(); openArcade(); };
}
const s1 = d => `${Math.round(d * 25).toLocaleString()},000 light-years`.replace(/^0,000/, "Under 1,000"); // one sim unit is about 25,000 light-years

// Builds each place: planets, stars, galaxies, the deep universe and the three labs.
"use strict";

const R = {}; // built places, by id
const T = {}; // loaded textures

const orbR = a => 8 + 20 * Math.pow(a, .55);
function kepler(o, day) { // real position from JPL orbit numbers, in AU
  const D = Math.PI / 180, M = ((o.L - o.w) + 360 * day / (o.T * 365.25)) * D, e = o.e; let E = M + e * Math.sin(M);
  for (let k = 0; k < 9; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  return orbitPoint(o, E);
}
function orbitPoint(o, E) {
  const D = Math.PI / 180, e = o.e, x = o.a * (Math.cos(E) - e), y = o.a * Math.sqrt(1 - e * e) * Math.sin(E), w = (o.w - o.O) * D, O = o.O * D, i = o.i * D;
  const cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(O), sO = Math.sin(O), ci = Math.cos(i), si = Math.sin(i);
  const X = (cw * cO - sw * sO * ci) * x + (-sw * cO - cw * sO * ci) * y, Y = (cw * sO + sw * cO * ci) * x + (-sw * sO + cw * cO * ci) * y, Z = sw * si * x + cw * si * y;
  const v = V3(X, Z, -Y), r = v.length(); return v.multiplyScalar(orbR(r) / r);
}

function place(id, cfg) {
  const p = Object.assign({ id, scene: new THREE.Scene(), objs: [], update() {}, dist: 80, pitch: .45, yaw: .6, max: 220 }, cfg);
  return R[id] = p;
}
function add(p, d, mesh, extra) {
  const o = Object.assign({ d, id: d.id, realm: p.id, key: d.key, mesh, R: 1, pos: V3() }, extra);
  if (mesh) { mesh.position.copy(o.pos); p.scene.add(mesh); }
  p.objs.push(o); return o;
}
const find = id => { for (const k in R) { const o = R[k].objs.find(o => o.id === id); if (o) return o; } };

const TWEAK = { neptune: { desat: .45, tint: [1.05, 1.35, 1.15] }, uranus: { desat: .55, tint: [1.5, 1.3, 1.22] }, jupiter: { tint: [1.12, 1.0, .9] }, mercury: { tint: [1, .95, .9] }, moon: { gain: .95 }, callisto: { gain: 1.9, tint: [1.05, .95, .85] }, ganymede: { gain: 1.45 }, titan: { tint: [1.25, .85, .42] }, europa: { tint: [1.1, 1.02, .92] }, venus: { gain: 1.05 }, pluto: { gain: 1.05 } };

const BUILD = {
  solar() {
    const p = place("solar", { dist: 92, pitch: .55, yaw: .5, max: 330, day: (Date.now() - Date.UTC(2000, 0, 1, 12)) / 864e5, rate: 1, grow: 1, light: 1 });
    p.orbits = {};
    for (const d of SOLAR) {
      if (d.star) { const s = starBody("#ffb648", d.size, 1.1); s.glow.scale.setScalar(d.size * 6); p.sun = add(p, d, s, { R: d.size, key: true, view: 24 }); continue; }
      if (d.belt) {
        const b = cloud(2600, o => { const a = rnd(6.283), r = orbR(rnd(2.15, 3.35) + gauss() * .05); o.p.set(Math.cos(a) * r, gauss() * 1.1, Math.sin(a) * r); o.c.set("#c9b49a").multiplyScalar(rnd(.2, .7)); o.s = rnd(.08, .26); }, { max: 14 });
        p.belt = b; p.scene.add(b);
        const k = cloud(2200, o => { const a = rnd(6.283), r = orbR(rnd(39, 50)); o.p.set(Math.cos(a) * r, gauss() * 7, Math.sin(a) * r); o.c.set("#9db7d6").multiplyScalar(rnd(.1, .35)); o.s = rnd(.15, .5); }, { max: 8 });
        p.kuiper = k; p.scene.add(k);
        add(p, d, null, { R: 1.5, view: 26, where: v => v.set(orbR(2.7) * Math.cos(2.2), 0, orbR(2.7) * Math.sin(2.2)) }); continue;
      }
      if (d.comet) {
        const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.16, 1), new THREE.MeshBasicMaterial({ color: "#cfd8df" })), sprite(GLOW, "#a9dcff", 2, .7));
        g.tail = cometTail(7, "#9fd6ff"); g.add(g.tail); p.halley = add(p, d, g, { R: .3, view: 14, where: v => v.copy(kepler(d, p.day)).multiplyScalar(p.grow) });
      } else {
        const rad = d.parent ? .75 * Math.pow(d.r, .6) : .9 * Math.pow(d.r, .45), g = new THREE.Group(), tw = TWEAK[d.id] || {};
        g.tiltG = new THREE.Group(); g.tiltG.rotation.z = (d.tilt || 0) * Math.PI / 180;
        g.ball = new THREE.Mesh(new THREE.SphereGeometry(rad, d.parent ? 40 : 64, d.parent ? 28 : 44), planetMat(T[d.id], { ...tw, night: d.id === "earth" ? T.night : null, atm: d.atm, ring: d.ring, R: rad }));
        g.tiltG.add(g.ball); g.add(g.tiltG);
        if (d.atm) { g.atm = atmosphere(rad, d.atm, d.id === "earth" ? 1.15 : .6); g.add(g.atm); }
        if (d.ring) { g.ring = ringMesh(rad, T.ring); g.tiltG.add(g.ring); }
        const o = add(p, d, g, { R: rad, key: !d.parent, parent: d.parent, view: rad * (d.ring ? 8.5 : d.parent ? 7 : 6), a0: rnd(6.283) });
        o.u = g.ball.material.uniforms;
        if (d.parent) o.where = v => { const q = p.objs.find(x => x.id === d.parent), a = o.a0 + p.day / (d.T * 365.25) * 6.283; return v.set(Math.cos(a) * d.orb, Math.sin(a) * d.orb * .06, -Math.sin(a) * d.orb).add(q.pos); };
        else o.where = v => v.copy(kepler(d, p.day)).multiplyScalar(p.grow);
      }
      if (!d.parent) { const pts = []; for (let i = 0; i < 220; i++) pts.push(orbitPoint(d, i / 220 * 6.28318)); const l = orbitLine(pts, d.comet ? "#8fc7e6" : "#cfe0f4", d.comet ? .1 : .2); p.orbits[d.id] = l; p.scene.add(l); }
    }
    p.move = () => { for (const o of p.objs) if (o.where) { o.where(o.pos); if (o.mesh) o.mesh.position.copy(o.pos); } };
    p.update = dt => {
      p.day += dt * p.rate * (p.hold ? 0 : 1); p.move(); p.belt.rotation.y += dt * p.rate * .0003 * (p.hold ? 0 : 1);
      for (const o of p.objs) if (o.u) {
        const s = o.d.spin || 600; if (!p.hold) o.mesh.ball.rotation.y += dt * .13 * Math.sign(s) * Math.pow(24 / Math.abs(s), .3) * (p.rate ? 1 : 0);
        o.u.light.value = p.light; if (o.mesh.ring) { o.mesh.ring.material.uniforms.centre.value.copy(o.pos); o.mesh.ring.material.uniforms.light.value = p.light; o.u.centre.value.copy(o.pos); o.u.ringN.value.set(0, 1, 0).applyQuaternion(o.mesh.tiltG.quaternion); }
        for (const w of o.u.info.value) { if (w.z > 0 && w.z < 1) w.z = Math.min(1, w.z + dt * .4); if (w.x < .5 && w.y > .12 && !p.hold) w.y = Math.max(.12, w.y - dt * .07); }
        if (o.heal && o.u.dust.value > 0) o.u.dust.value = Math.max(0, o.u.dust.value - dt * .02);
      }
      const h = p.halley; h.mesh.tail.lookAt(h.pos.clone().multiplyScalar(2)); h.mesh.tail.scale.setScalar(clamp(46 / h.pos.length(), .35, 1.6));
    };
    p.move(); return p;
  },

  stars() {
    const p = place("stars", { dist: 88, pitch: .42, yaw: 2.3, max: 240 }), dist = ly => 26 * Math.log10(1 + ly / 1.5);
    p.scene.add(cloud(2600, o => { const r = rnd(8, 110), v = randDir(); o.p.copy(v).multiplyScalar(r); o.p.y *= .55; o.c.set(["#ffd9b0", "#ffb58a", "#cfe0ff", "#a9c6ff"][Math.floor(rnd(4))]).multiplyScalar(rnd(.12, .5)); o.s = rnd(.12, .42); }, { max: 9 }));
    for (const ly of [10, 100, 1000, 10000]) p.scene.add(orbitLine(circle(dist(ly)), "#9cc6f5", .22));
    for (const d of STARS) {
      const pos = d.ly ? skyDir(d.ra, d.dec).multiplyScalar(dist(d.ly)) : V3(); pos.y *= .7;
      const g = new THREE.Group(); const rad = d.size * .62; let o;
      if (d.nebula) { g.add(nebulaCloud(rad * 3.4, d.nebula[0], d.nebula[1], 900, d.shell)); if (d.pulsar) { g.rem = remnant("n", .5); g.add(g.rem); } else g.add(sprite(GLOW, d.color, rad * 2, .4)); }
      else if (d.blackhole) { g.rem = remnant("b", .55); g.add(g.rem); const s = starBody(d.id === "cygx1" ? "#9fc0ff" : "#ffe3b0", d.id === "cygx1" ? 1 : .55); s.position.set(3.2, 0, 0); g.mate = s; g.add(s); }
      else if (d.cluster) for (let i = 0; i < 7; i++) { const s = starBody(d.color, rnd(.16, .34)); s.position.copy(randDir()).multiplyScalar(rnd(.5, 1.7)); g.add(s); }
      else { g.star = starBody(d.color, rad, .9); g.add(g.star); }
      if (d.id === "trappist") { g.planets = []; for (let i = 0; i < 7; i++) { const r = 1 + i * .32, m = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 8), new THREE.MeshBasicMaterial({ color: ["#c98a66", "#d9b08a", "#8fb8c9", "#7fa8d6", "#93b7c9", "#b8c4cf", "#dfe6ec"][i] })); g.add(orbitLine(circle(r, 48), "#ffb59c", .3), m); g.planets.push([m, r, rnd(6)]); } }
      o = add(p, d, g, { pos, R: d.nebula ? rad * 2.4 : rad, view: Math.max(9, rad * (d.nebula ? 9 : 8)) });
      if (d.ly) { p.scene.add(orbitLine([pos.clone(), V3(pos.x, 0, pos.z)], d.color, .16)); }
    }
    p.update = dt => { for (const o of p.objs) { const m = o.mesh; if (m.rem) m.rem.spin(dt); if (m.mate) { m.mate.t = (m.mate.t || 0) + dt * .5; m.mate.position.set(Math.cos(m.mate.t) * 3.2, 0, Math.sin(m.mate.t) * 3.2); } if (m.planets) for (const q of m.planets) { q[2] += dt * 1.2 / Math.pow(q[1], 1.5); q[0].position.set(Math.cos(q[2]) * q[1], 0, Math.sin(q[2]) * q[1]); } } };
    return p;
  },

  galaxy() {
    const p = place("galaxy", { dist: 108, pitch: .75, yaw: .35, max: 230 });
    const g = new THREE.Group(); g.add(galaxyCloud("bar", 50, "#ffdfa8", "#94b6ff", 60000, { dot: .62, max: 30 }));
    g.add(cloud(700, o => { const r = rnd(9, 46), a = Math.floor(rnd(4)) * 1.571 + Math.log(r / 7) * 1.737 + gauss() * .3; o.p.set(Math.cos(a) * r, gauss() * .6, Math.sin(a) * r); o.c.set(["#6f8fe0", "#8f6fd0", "#d06f95"][Math.floor(rnd(3))]).multiplyScalar(rnd(.02, .055)); o.s = rnd(4, 9); }, { max: 200 }));
    const core = sprite(GLOW, "#ffd79a", 34, .5); g.add(core); p.scene.add(g);
    p.scene.add(cloud(900, o => { const v = randDir(); o.p.copy(v).multiplyScalar(rnd(20, 95)); o.c.set("#cfc4ff").multiplyScalar(rnd(.08, .3)); o.s = rnd(.2, .5); }, { max: 7 }));
    for (const d of GALAXY) {
      const m = new THREE.Group(), pos = V3(...d.at);
      if (d.id === "sgra") m.add(sprite(RINGTEX, "#ffd0a0", 2.2, .9)); else if (d.id === "suninmw") m.add(sprite(GLOW, "#ffe6a8", 2.6, 1), sprite(FLARE, "#ffe6a8", 6, .7));
      else if (/Globular/.test(d.type)) m.add(cloud(900, o => { o.p.copy(randDir()).multiplyScalar(1.5 * Math.pow(Math.random(), 2)); o.c.set("#ffdfae").multiplyScalar(rnd(.3, .8)); o.s = .12; }, { max: 12 }));
      else if (d.id === "halo") p.halo = cloud(1600, o => { o.p.copy(randDir()).multiplyScalar(70 * Math.pow(Math.random(), .6)); o.c.set("#8a7be0").multiplyScalar(rnd(.02, .06)); o.s = rnd(3, 8); }, { max: 140 });
      add(p, d, m, { pos, R: d.ring, view: d.id === "sgra" ? 16 : 26 });
    }
    p.halo.material.uniforms.op.value = 0; p.scene.add(p.halo);
    p.update = (dt, focus) => { const u = p.halo.material.uniforms.op, w = focus && focus.id === "halo" ? 1 : 0; u.value += (w - u.value) * Math.min(1, dt * 2); };
    return p;
  },

  group() {
    const p = place("group", { dist: 118, pitch: .4, yaw: 2.2, max: 200 }), dist = m => 20 * Math.log10(1 + m / .08);
    for (const m of [1, 10, 100]) p.scene.add(orbitLine(circle(dist(m)), "#ffb3c2", .17));
    p.scene.add(cloud(1500, o => { o.p.copy(randDir()).multiplyScalar(rnd(35, 120)); o.c.set(["#ffd0c0", "#c9d6ff", "#ffe6c4"][Math.floor(rnd(3))]).multiplyScalar(rnd(.1, .4)); o.s = rnd(.2, .7); }, { max: 7 }));
    for (const d of GROUP) {
      const [kind, rad, a, b] = d.g, g = new THREE.Group(), pos = d.mly ? skyDir(d.ra, d.dec).multiplyScalar(dist(d.mly)) : V3(); pos.y *= .75;
      const spin = new THREE.Group(); spin.add(galaxyCloud(kind, rad, a, b, d.key ? 7000 : 3600, { dot: 1.5 })); if (d.tilt) spin.rotation.set(d.tilt[0], 0, d.tilt[1]); g.add(spin, sprite(GLOW, a, rad * (kind === "ell" ? 1.7 : .9), .55)); g.spin = spin.children[0];
      if (d.jets) for (const s of [1, -1]) g.add(cloud(500, o => { const u = Math.random(); o.p.set(s * u * rad * 1.3 + gauss() * .1, s * u * rad * 1.5, gauss() * (.06 + u * .28)); o.c.set("#8fb9ff").multiplyScalar(.35 * (1 - u * .7)); o.s = rad * .07; }));
      if (d.buddy) { const m = galaxyCloud("ell", .8, "#ffe0b0", "#ffb890", 900, { dot: 1.8 }); m.position.set(rad * 1.15, .1, -.4); g.add(m); }
      add(p, d, g, { pos, R: rad, view: rad * 3.4 }); if (d.mly) p.scene.add(orbitLine([pos.clone(), V3(pos.x, 0, pos.z)], "#ffc2cd", .13));
    }
    p.update = dt => { for (const o of p.objs) if (!/ell|irr|clash/.test(o.d.g[0]) && o.mesh.spin) o.mesh.spin.rotation.y += dt * .02; };
    return p;
  },

  cosmos() {
    const p = place("cosmos", { dist: 210, pitch: .35, yaw: 1.2, max: 330 }), rad = g => 110 * Math.sqrt(g / 13.8), nodes = [];
    for (let i = 0; i < 230; i++) nodes.push(randDir().multiplyScalar(108 * Math.cbrt(Math.random())));
    const links = []; nodes.forEach((n, i) => nodes.map((m, j) => [n.distanceTo(m), j]).sort((a, b) => a[0] - b[0]).slice(1, 4).forEach(([, j]) => { if (i < j || Math.random() < .3) links.push([n, nodes[j], randDir().multiplyScalar(4)]); }));
    p.scene.add(cloud(34000, o => {
      if (Math.random() < .32) { const n = nodes[Math.floor(rnd(nodes.length))]; o.p.copy(randDir()).multiplyScalar(4.2 * Math.pow(Math.random(), 2.2)).add(n); o.s = rnd(.3, .9); o.c.set("#ffe6c0"); }
      else { const [a, b, k] = links[Math.floor(rnd(links.length))], t = Math.random(); o.p.copy(a).lerp(b, t).addScaledVector(k, Math.sin(t * Math.PI)).add(V3(gauss(), gauss(), gauss()).multiplyScalar(.8)); o.s = rnd(.2, .55); o.c.set("#79d9d0").lerp(col("#7f9dff"), rnd()); }
      const f = o.p.length() / 110; o.c.lerp(col("#ff7a5c"), f * f * .65).multiplyScalar(rnd(.2, .6)); }, { max: 16 }));
    p.scene.add(new THREE.Mesh(new THREE.SphereGeometry(112, 64, 40), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
      vertexShader: "varying vec3 o;void main(){o=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: NOISE + "varying vec3 o;void main(){float f=fbm(o*17.)*.6+fbm(o*46.)*.5;vec3 c=mix(vec3(.05,.16,.42),vec3(.95,.42,.12),smoothstep(.36,.66,f));gl_FragColor=vec4(c*.13,1.);}" })));
    for (const d of COSMOS) {
      const pos = d.gly ? skyDir(d.ra, d.dec).multiplyScalar(rad(d.gly)) : V3(), g = new THREE.Group(); let r = 3;
      if (/uasar/.test(d.type)) { g.add(sprite(GLOW, "#cfe0ff", 11, 1), sprite(FLARE, "#ffffff", 30, .8), galaxyCloud("ell", 3, "#ffd6a8", "#ff9c6a", 900, { dot: 1.6 })); }
      else if (/luster/.test(d.type)) g.add(cloud(900, o => { o.p.copy(randDir()).multiplyScalar(4 * Math.pow(Math.random(), 1.5)); if (d.id === "bullet") { o.p.x += Math.random() < .5 ? 3 : -3; o.c.set("#7f9dff"); if (Math.random() < .35) { o.p.multiplyScalar(.45); o.c.set("#ff7fa0"); } } else o.c.set(Math.random() < .5 ? "#ffe0b0" : "#cfe6ff"); o.c.multiplyScalar(rnd(.3, .8)); o.s = rnd(.2, .6); }));
      else if (d.id === "home") g.add(sprite(GLOW, "#bff2e4", 5, .9), sprite(FLARE, "#bff2e4", 13, .6));
      else if (d.id === "bootes") g.add(orbitLine(circle(7), "#86e2cc", .5));
      else if (d.id === "ic1101") g.add(galaxyCloud("ell", 4, "#ffe0b0", "#ffc78a", 2200, { dot: 1.5 }));
      else if (d.id === "momz14") g.add(sprite(GLOW, "#ff6a4a", 4, 1));
      add(p, d, g, { pos, R: r, view: 26 });
    }
    return p;
  },

  forge() {
    const p = place("forge", { dist: 36, pitch: .18, yaw: .4, max: 90 });
    p.star = starBody("#ffb648", 2, 1); p.scene.add(p.star);
    p.neb = nebulaCloud(11, "#ff8fa3", "#86a8ff", 1500); p.scene.add(p.neb);
    p.update = dt => { p.neb.rotation.y += dt * .05; p.star.ball.rotation.y += dt * .1; if (p.rem) p.rem.spin(dt); };
    p.clear = () => { for (const k of ["rem", "boom", "shell"]) if (p[k]) { p.scene.remove(p[k].g || p[k]); p[k] = null; } };
    return p;
  },

  merge() {
    const p = place("merge", { dist: 150, pitch: .6, yaw: .2, max: 260 }), N = 8000;
    p.sim = new Crash(N); p.scene.add(p.sim.pts, p.sim.a.glow, p.sim.b.glow); p.sim.reset(.35);
    p.update = dt => { if (p.run) p.sim.advance(dt); };
    return p;
  },

  hole() {
    const p = place("hole", { dist: 20, pitch: .2, yaw: .5, max: 42, min: 7 }), m = holeMat();
    p.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); p.quad.frustumCulled = false; p.quad.renderOrder = -5; p.scene.add(p.quad); p.u = m.uniforms;
    p.ring = orbitLine(circle(1), "#9fe8ff", 1); p.ring.visible = false; p.scene.add(p.ring);
    p.meal = new Meal(2600); p.scene.add(p.meal.pts, p.meal.glow);
    p.set = key => { const h = HOLES[key]; p.key = key; p.u.hot.value = h.hot; p.u.jet.value = key === "ton" ? 1 : 0; p.u.feed.value = 0; p.ring.scale.setScalar(h.ringAU / h.rsAU); p.ring.visible = false; p.meal.stop(); };
    p.update = (dt, f, cam) => { p.meal.advance(dt, cam); if (p.meal.on) p.u.feed.value += (clamp(p.meal.eaten * 2.4, 0, 1) - p.u.feed.value) * Math.min(1, dt); else p.u.feed.value *= Math.exp(-dt * .05); };
    return p;
  },
};

function cometTail(len, color, n = 420) {
  const g = new THREE.Group(); g.add(cloud(n, o => { const u = Math.pow(Math.random(), 1.4); o.p.set(gauss() * (.05 + u * .55) * len * .14, gauss() * (.05 + u * .55) * len * .14, u * len); o.c.set(color).multiplyScalar(.5 * (1 - u) + .04); o.s = len * (.02 + u * .06); }, { max: 60 })); return g; // points along +z
}

// Two galaxies made of test stars pulled by two moving centers
class Crash {
  constructor(n) {
    this.n = n; this.v = new Float32Array(n * 3); this.S = 9; const mk = c => ({ p: V3(), v: V3(), glow: sprite(GLOW, c, 14, .75) }); this.a = mk("#ffd9a0"); this.b = mk("#ffc0a8"); this.b.M = 1.25; this.a.M = 1;
    this.pts = cloud(n, (o, i) => { const s = Math.random(); o.s = rnd(.16, .5); if (i % 2) o.c.set("#ffd2a0").lerp(col("#ff8fae"), s < .5 ? 0 : s); else o.c.set("#ffe6bd").lerp(col("#7fb0ff"), s < .35 ? 0 : s); o.c.multiplyScalar(rnd(.5, 1.1)); o.s *= 1.35; }, { max: 16 });
  }
  reset(aim, power = 1) { // aim 0 = bullseye, 1 = wide miss; power 1 = about the real closing speed
    this.t = 0; this.merged = false; const b = .3 + aim * 6.2, d = 9.5, v = (.62 + aim * .5) * power; this.near = 99; this.turned = false; this.tMerge = 0; this.a.p.set(-d * .55, 0, -b * .5); this.b.p.set(d * .45, .4, b * .5); this.a.v.set(v * .55, 0, 0); this.b.v.set(-v * .45, 0, 0);
    const P = this.pts.geometry.attributes.position.array, q = V3(), w = V3(), ta = new THREE.Euler(.35, 0, .15), tb = new THREE.Euler(-.75, .3, .5);
    for (let i = 0; i < this.n; i++) { const c = i % 2 ? this.b : this.a, k = i % 2 ? 1.2 : 1, u = Math.random(), bulge = u < .2; let r = bulge ? Math.pow(Math.random(), 1.5) * .7 : .35 + 2.1 * Math.pow(Math.random(), .8); r *= k;
      const a = bulge ? rnd(6.283) : Math.floor(rnd(2)) * Math.PI + Math.log(r) * 2 + gauss() * .55, s = Math.sqrt(c.M * r * r / Math.pow(r * r + .12, 1.5)); q.set(Math.cos(a) * r, gauss() * (bulge ? .3 : .06), Math.sin(a) * r); w.set(-Math.sin(a) * s, 0, Math.cos(a) * s); const e = i % 2 ? tb : ta; q.applyEuler(e); w.applyEuler(e);
      P[i*3] = c.p.x + q.x; P[i*3+1] = c.p.y + q.y; P[i*3+2] = c.p.z + q.z; this.v[i*3] = c.v.x + w.x; this.v[i*3+1] = c.v.y + w.y; this.v[i*3+2] = c.v.z + w.z; }
    this.show();
  }
  flung() { const P = this.pts.geometry.attributes.position.array; let k = 0; for (let i = 0; i < P.length; i += 3) { const A = Math.hypot(P[i] - this.a.p.x, P[i+1] - this.a.p.y, P[i+2] - this.a.p.z), B = Math.hypot(P[i] - this.b.p.x, P[i+1] - this.b.p.y, P[i+2] - this.b.p.z); if (Math.min(A, B) > 5) k++; } return k / this.n; } // share of stars thrown clear of both centers
  path(n = 900) { // where the two centers are heading, before anything is launched
    const a = { p: this.a.p.clone(), v: this.a.v.clone() }, b = { p: this.b.p.clone(), v: this.b.v.clone() }, A = [], B = [], d = V3(); let low = 99, past = 0; for (let i = 0; i < n && past < 45; i++) { d.subVectors(b.p, a.p); const q = d.length(); if (q < low) low = q; else past++; const f = .02 / Math.pow(d.lengthSq() + .5, 1.5); a.v.addScaledVector(d, this.b.M * f); b.v.addScaledVector(d, -this.a.M * f); a.p.addScaledVector(a.v, .02); b.p.addScaledVector(b.v, .02); if (i % 12 === 0) { A.push(a.p.clone().multiplyScalar(this.S)); B.push(b.p.clone().multiplyScalar(this.S)); } } return [A, B]; }
  show() { this.pts.scale.setScalar(this.S); this.pts.geometry.attributes.position.needsUpdate = true; for (const c of [this.a, this.b]) c.glow.position.copy(c.p).multiplyScalar(this.S); }
  advance(dt) { const h = .02, k = Math.min(4, Math.max(1, Math.round(dt * 1.35 / h))); for (let i = 0; i < k; i++) this.step(h); this.show(); }
  step(h) {
    const { a, b, v } = this; const P = this.pts.geometry.attributes.position.array, d = V3().subVectors(b.p, a.p), r2 = d.lengthSq(), r = Math.sqrt(r2); this.t += h; if (!this.turned) { if (r < this.near) this.near = r; else if (r > this.near + .03) this.turned = true; } // closest first pass
    if (!this.merged) {
      const f = 1 / Math.pow(r2 + .5, 1.5); a.v.addScaledVector(d, b.M * f * h); b.v.addScaledVector(d, -a.M * f * h);
      if (r < 3.4) { const rel = V3().subVectors(b.v, a.v), k = .32 * Math.pow(1 - r / 3.4, .7) * h; a.v.addScaledVector(rel, k * b.M / 2.25); b.v.addScaledVector(rel, -k * a.M / 2.25); if (r < .22 && rel.length() < 1.1) { this.merged = true; this.tMerge = this.t; const c = a.v.clone().multiplyScalar(a.M / 2.25).addScaledVector(b.v, b.M / 2.25); a.v.copy(c); b.v.copy(c); } }
    } else { b.p.lerp(a.p, .05); b.v.copy(a.v); }
    a.p.addScaledVector(a.v, h); b.p.addScaledVector(b.v, h);
    const ax = a.p.x, ay = a.p.y, az = a.p.z, bx = b.p.x, by = b.p.y, bz = b.p.z, A = a.M * h, B = b.M * h;
    for (let i = 0; i < P.length; i += 3) { let x = ax - P[i], y = ay - P[i+1], z = az - P[i+2], q = x*x + y*y + z*z + .12, g = A / (q * Math.sqrt(q)), X = x*g, Y = y*g, Z = z*g; x = bx - P[i]; y = by - P[i+1]; z = bz - P[i+2]; q = x*x + y*y + z*z + .12; g = B / (q * Math.sqrt(q)); v[i] += X + x*g; v[i+1] += Y + y*g; v[i+2] += Z + z*g; P[i] += v[i]*h; P[i+1] += v[i+1]*h; P[i+2] += v[i+2]*h; }
  }
}

// A star that falls in and gets stretched
class Meal {
  constructor(n) { this.n = n; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.pts = cloud(n, o => { o.p.set(0, 0, 0); o.c.set("#ffcf8a").lerp(col("#ff7a4a"), rnd()).multiplyScalar(rnd(.35, .9)); o.s = rnd(.07, .2); }, { max: 30 }); this.glow = sprite(GLOW, "#ffd08a", 5, .9); this.stop(); }
  stop() { this.on = false; this.eaten = 0; this.pts.visible = this.glow.visible = false; }
  start() { this.on = true; this.loose = false; this.eaten = 0; this.t = 0; this.pts.visible = this.glow.visible = true; this.c = V3(-16, 2.2, 9); const s = Math.sqrt(2 * 20 / (this.c.length() - 1)), inw = this.c.clone().normalize().negate(), side = V3(-inw.z, .06, inw.x).normalize(); this.cv = inw.multiplyScalar(s * .86).addScaledVector(side, s * .51); this.off = []; for (let i = 0; i < this.n; i++) this.off.push(randDir().multiplyScalar(.85 * Math.cbrt(Math.random()))); }
  acc(x, y, z) { const r = Math.sqrt(x*x + y*y + z*z); return -20 / (r * Math.pow(Math.max(.15, r - 1), 2)); }
  advance(dt, cam) {
    if (!this.on) return; this.t += dt; const K = 5, h = Math.min(dt, .05) / K, P = this.p, V = this.v, c = this.c, cv = this.cv;
    for (let k = 0; k < K; k++) {
      if (!this.loose) { const g = this.acc(c.x, c.y, c.z); cv.addScaledVector(c, g * h); c.addScaledVector(cv, h); if (c.length() < 15) { this.loose = true; for (let i = 0; i < this.n; i++) { const o = this.off[i]; P.set([c.x + o.x, c.y + o.y, c.z + o.z], i * 3); V.set([cv.x + o.x * .45, cv.y + o.y * .2, cv.z + o.z * .45], i * 3); } } }
      else for (let i = 0; i < P.length; i += 3) { if (V[i] === 1e9) continue; const x = P[i], y = P[i+1], z = P[i+2], r = Math.sqrt(x*x + y*y + z*z); if (r < 1.25) { V[i] = 1e9; this.eaten += 1 / this.n; continue; } const g = this.acc(x, y, z), vr = (x * V[i] + y * V[i+1] + z * V[i+2]) / r, dr = r < 8 ? .55 * h : 0; V[i] += x * g * h - x / r * vr * dr; V[i+1] += y * g * h - y / r * vr * dr - V[i+1] * dr * .8; V[i+2] += z * g * h - z / r * vr * dr; if (r < 8) { const k2 = 1 - .05 * h; V[i] *= k2; V[i+2] *= k2; } P[i] += V[i] * h; P[i+1] += V[i+1] * h; P[i+2] += V[i+2] * h; }
    }
    const O = this.pts.geometry.attributes.position.array, q = V3(), dir = cam.clone().normalize();
    for (let i = 0; i < this.n; i++) { if (!this.loose) q.copy(c).add(this.off[i]); else if (V[i*3] === 1e9) q.set(0, 1e5, 0); else q.set(P[i*3], P[i*3+1], P[i*3+2]); const s = q.dot(dir); if (s < 0 && q.lengthSq() - s * s < 7.5) q.set(0, 1e5, 0); q.toArray(O, i * 3); }
    this.pts.geometry.attributes.position.needsUpdate = true; this.glow.visible = !this.loose; this.glow.position.copy(c);
  }
}

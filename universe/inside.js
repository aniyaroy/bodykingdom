// The cutaway view: a world with a quarter taken out, so you can watch its layers move.
"use strict";
REALMS.inside = { name: "Inside", sub: "", tint: "#ffc37a", lab: true, scale: "", sky: [[.03,.03,.07],[.16,.08,.12],[.06,.08,.20]] };
const NL = 5;
function cutMat() {
  const u = { map: { value: null }, nse: { value: NTEX }, tm: U.time, n: { value: 0 }, sel: { value: -1 }, tint: { value: V3(1, 1, 1) }, gain: { value: 1 }, desat: { value: 0 }, star: { value: 0 }, sun: { value: V3(.5, .55, .75).normalize() }, qk: { value: -1 }, plume: { value: 0 }, pc: { value: V3(1, .4, .1) }, pr: { value: V3(.5, 1, 0) }, rain: { value: 0 }, rc: { value: V3(1, 1, 1) }, rr: { value: new THREE.Vector2(.2, .8) }, liqR: { value: new THREE.Vector2(0, 0) },
    rad: { value: Array(NL).fill(0) }, kind: { value: Array(NL).fill(0) }, ca: { value: Array.from({ length: NL }, () => V3()) }, cb: { value: Array.from({ length: NL }, () => V3()) } };
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, side: THREE.BackSide, transparent: true,
    vertexShader: "out vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `precision highp float;precision highp sampler3D;in vec3 p;out vec4 o;uniform sampler2D map;uniform sampler3D nse;uniform float tm,gain,desat,star,qk,plume,rain;uniform int n,sel;uniform vec3 tint,sun,pc,pr,rc;uniform vec2 rr,liqR;uniform float rad[${NL}],kind[${NL}];uniform vec3 ca[${NL}],cb[${NL}];
    float N(vec3 q){return texture(nse,q/16.).x;}
    float fb(vec3 q){return N(q)*.55+N(q*2.1+3.)*.3+N(q*4.3+7.)*.15;}
    vec2 ball(vec3 c,vec3 d,float r){float b=dot(c,d),h=b*b-dot(c,c)+r*r;if(h<0.)return vec2(1e9,-1e9);h=sqrt(h);return vec2(-b-h,-b+h);}
    bool cut(vec3 q){return q.x>0.&&q.z>0.;}
    vec3 skin(vec3 q){vec2 u=vec2(atan(q.z,-q.x)/6.2831853+.5,asin(clamp(q.y,-1.,1.))/3.14159265+.5);if(star>.5){float f=fb(q*7.+fb(q*7.+tm*.1)*2.);return vec3(1.,.62,.2)*(1.+f*.7)+vec3(.3)*max(0.,f);}vec3 c=textureLod(map,u,0.).rgb;return mix(c,vec3(dot(c,vec3(.3,.59,.11))),desat)*tint*gain;}
    vec3 look(vec3 q,float r,int i){float k=kind[i],R1=rad[i],R0=i+1<n?rad[i+1]:0.,f,x=(r-R0)/max(.001,R1-R0);vec3 d=q/max(r,.001);
      if(k<.5){f=fb(q*16.)*.8+N(q*50.)*.25;}
      else if(k<1.5){vec3 w=vec3(fb(d*3.+vec3(0.,0.,tm*.03)),fb(d*3.+9.),0.);float up=fb(d*5.+w*1.2-vec3(r*1.5)+tm*.025);f=up*1.5+.25*fb(q*13.-d*tm*.10);f+=.5*smoothstep(.10,.55,up)*(1.-abs(x-.5));}
      else if(k<2.5){vec3 w=vec3(fb(q*5.+tm*.07),fb(q*5.+4.-tm*.06),fb(q*5.+8.+tm*.05));f=fb(q*7.+w*2.6+tm*.05)*1.6;}
      else if(k<3.5){f=fb(vec3(q.x*3.,q.y*15.,q.z*3.)+vec3(tm*.05,0.,0.))*1.2*smoothstep(.0,.8,x+.2)+fb(q*8.+tm*.05)*.4;}
      else if(k<4.5){f=fb(q*12.)*.7;f-=smoothstep(.05,.0,abs(N(q*13.+5.)))*.55;}
      else if(k<5.5){f=fb(q*9.+vec3(tm*.08,-tm*.05,tm*.04)+fb(q*5.+tm*.05)*1.5)*1.3;}
      else if(k<6.5){f=i==0?fb(d*8.+vec3(fb(q*8.+tm*.12))*1.6-d*tm*.22)*1.7:fb(q*14.+vec3(sin(tm*.6),cos(tm*.5),0.)*.5)*1.2;}
      else f=fb(q*22.)*.5;
      vec3 c=mix(cb[i],ca[i],clamp(.5+f,0.,1.15));if(k>.5&&k<2.5)c+=ca[i]*max(0.,f-.35)*.7;if(k>5.5&&k<6.5)c*=1.05+.25*(1.-x);return c;}
    void main(){vec3 c=cameraPosition,d=normalize(p-c);vec2 h=ball(c,d,1.);if(h.y<0.||h.x>h.y)discard;vec3 q=c+d*max(h.x,0.);vec3 col;float edge=1.;bool flat_=false;float core=rad[n-1];bool hasBall=kind[n-1]>6.5||star>.5;
      if(!cut(q)||h.x<0.){float df=max(0.,dot(q,sun));vec3 V=-d;col=skin(q)*(star>.5?1.05:df*1.15+.16);col*=mix(1.,.55,pow(1.-max(0.,dot(q,V)),3.)*(1.-star));}
      else{float t=1e9;int side=0;float ta=-c.z/d.z;vec3 a=c+d*ta;if(ta>h.x&&a.x>=0.&&dot(a,a)<=1.){t=ta;side=1;}float tb=-c.x/d.x;vec3 b=c+d*tb;if(tb>h.x&&b.z>=0.&&dot(b,b)<=1.&&tb<t){t=tb;side=2;}
        vec2 e=ball(c,d,core);bool bl=hasBall&&e.x>h.x&&e.x<t;if(bl){q=c+d*e.x;}else if(t<1e8)q=c+d*t;else discard;float r=length(q);int L=n-1;if(!bl)for(int i=0;i<${NL};i++){if(i>=n)break;if(r<=rad[i])L=i;}
        col=look(q,r,L);if(bl){vec3 nn=q/core;float g=dot(nn,-d);col*=.62+.55*g;}
        else{flat_=true;float w=fwidth(r)*1.2;for(int i=0;i<n;i++)col=mix(col,vec3(1.,.93,.82),.55*smoothstep(w*1.4,w*.3,abs(r-rad[i])));col*=side==1?1.:.84;col*=.8+.2*smoothstep(0.,.25,min(length(q.xy),length(q.yz)));}
        if(sel>=0)col*=L==sel?1.22:.55;
        float hot=0.; // plume of hot rock or water climbing to the surface
        if(plume>0.){vec3 a2=normalize(vec3(pr.xy,0.));float al=dot(q,a2),off=length(q-a2*al);float base=n>2?rad[min(n-1,2)]:.5;if(plume>0.&&pr.z>1.5)base=0.;float top=mix(pr.z>.0?pr.z:base,1.,plume);float wob=fb(q*9.-a2*tm*.7)*.045;float ww=.022+.05*smoothstep(top-.16,top,al)*step(al,top);if(al>(pr.z>0.?pr.z:base)&&al<top&&off+wob<ww){hot=1.;}col=mix(col,pc*(1.1+.3*fb(q*20.-a2*tm*2.)),hot);}
        if(rain>0.&&r>rr.x&&r<rr.y&&!bl){float an=side==1?atan(q.y,q.x):atan(q.y,q.z);float cx=floor(an*24.),ch=fract(sin(cx*78.233+1.7)*43758.5);vec2 g=vec2(an*24.,(r+tm*(.04+.03*ch))*30.+ch*17.);vec2 id=floor(g);float s=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5);vec2 f=fract(g)-.5-vec2((s-.5)*.5,0.);f.x*=r*1.25;float dd=smoothstep(.24,.05,length(f*vec2(1.,.55)));col=mix(col,rc*(.9+.5*s),dd*step(.55,s)*rain);}
        if(qk>=0.&&!bl&&side==1){vec2 s0=normalize(vec2(.62,.78))*.985;float ds=length(q.xy-s0);float P=qk*1.0,S=qk*.57;float pw=exp(-pow((ds-P)*26.,2.)),sw=exp(-pow((ds-S)*26.,2.));bool wet=r<liqR.x&&r>liqR.y;vec2 m=q.xy-s0;float tt=clamp(-dot(s0,m)/dot(m,m),0.,1.);float near=length(s0+m*tt);if(near<liqR.x)sw=0.;float fade=smoothstep(2.1,1.5,qk);col=mix(col,vec3(.35,.80,1.),pw*fade);col=mix(col,vec3(1.,.92,.2),sw*fade);col+=vec3(1.,.4,.2)*exp(-pow(ds*16.,2.))*exp(-qk*2.)*2.;}
      }
      o=vec4(col,1.);}` });
}
BUILD.inside = () => {
  initNoise(); const p = place("inside", { dist: 3.7, pitch: .16, yaw: Math.PI / 4, max: 7, min: 1.15 }), m = cutMat(), u = p.u = m.uniforms; p.scene.add(p.mesh = new THREE.Mesh(new THREE.BoxGeometry(2.02, 2.02, 2.02), m)); p.mesh.renderOrder = 1;
  p.glow = sprite(GLOW, "#ffae4a", 5.4, 0); p.glow.renderOrder = -1; p.scene.add(p.glow); p.extra = new THREE.Group(); p.scene.add(p.extra); p.fx = [];
  p.set = id => {
    const w = p.w = INNER[id], L = w.layers, tw = TWEAK[id] || {}; p.world = id; p.sel = -1; u.sel.value = -1; u.n.value = L.length; u.star.value = id === "sun" ? 1 : 0; u.map.value = T[id] || T.earth; u.tint.value.set(...(tw.tint || [1, 1, 1])); u.gain.value = (tw.gain || 1) * (id === "earth" ? 1.35 : 1.1); u.desat.value = tw.desat || 0; p.reset();
    for (let i = 0; i < NL; i++) { const l = L[i]; u.rad.value[i] = l ? l[1] : 0; u.kind.value[i] = l ? l[5] : 0; if (l) { const a = col(l[3]), b = col(l[4]); u.ca.value[i].set(a.r, a.g, a.b); u.cb.value[i].set(b.r, b.g, b.b); } }
    const li = L.findIndex(l => l[5] === 2), solid = L.findIndex(l => l[5] === 7); u.liqR.value.set(li >= 0 ? L[li][1] : 0, solid >= 0 ? L[solid][1] : 0); p.glow.material.opacity = id === "sun" ? .8 : 0;
    p.objs.length = 0; L.forEach((l, i) => { const a = L.length === 1 ? 0 : lerp(.95, -.5, i / (L.length - 1)), next = L[i + 1] ? L[i + 1][1] : 0, r = i === L.length - 1 ? l[1] * .6 : (l[1] + next) / 2; p.objs.push({ id: "in-" + i, i, d: { name: l[0] }, R: .02, key: true, pos: V3(Math.cos(a) * r, Math.sin(a) * r, .002), view: clamp((l[1] - next) * 2.6, 1.15, 2.2) }); });
    p.body = null; while (p.extra.children.length) p.extra.remove(p.extra.children[0]); if (w.field) p.extra.add(p.field = fieldLines(w.field)); else p.field = null; if (p.field) p.field.visible = false;
  };
  p.reset = () => { u.qk.value = -1; u.plume.value = 0; u.rain.value = 0; for (const f of p.fx) p.scene.remove(f); p.fx = []; if (p.field) { p.field.visible = false; } };
  p.pick = o => pickLayer(o.i);
  p.update = dt => { if (p.field && p.field.visible) p.field.userData.step(dt); };
  return p;
};
function fieldLines([size, tilt, shift]) { // curved lines of a magnet, with sparks running along them
  const g = new THREE.Group(), lines = [], pts = 26; for (let k = 0; k < 10; k++) for (const L of [1.35, 1.9, 2.7]) { const f = k / 10 * Math.PI * 2, l = L * (1 + (size - 1) * .3), a = []; for (let i = 0; i <= 60; i++) { const th = lerp(.12, Math.PI - .12, i / 60), r = l * Math.sin(th) ** 2; a.push(V3(r * Math.sin(th) * Math.cos(f), r * Math.cos(th), r * Math.sin(th) * Math.sin(f))); } lines.push(a); const q = new THREE.Line(new THREE.BufferGeometry().setFromPoints(a), new THREE.LineBasicMaterial({ color: "#7fd0ff", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); g.add(q); }
  const n = lines.length * 3, sparks = cloud(n, o => { o.s = .035; o.c.set("#bfeaff"); }, {}); sparks.material.depthTest = true; g.add(sparks); let t = 0; const ph = Array.from({ length: n }, () => Math.random());
  g.rotation.z = -tilt * Math.PI / 180; g.position.y = -shift * .5; g.renderOrder = 2; g.traverse(o => { o.renderOrder = 2; });
  g.userData.fade = x => { g.children.forEach(c => { if (c.isLine) c.material.opacity = .5 * x; }); sparks.material.uniforms.op.value = x; }; g.userData.step = dt => { t += dt * .07; const P = sparks.geometry.attributes.position; for (let i = 0; i < n; i++) { const a = lines[Math.floor(i / 3)], x = ((ph[i] + t) % 1) * 60, j = Math.min(59, Math.floor(x)); _v.copy(a[j]).lerp(a[j + 1], x - j); P.setXYZ(i, _v.x, _v.y, _v.z); } P.needsUpdate = true; };
  return g;
}

let insideFrom = "earth";
function lookInside(id) { if (!INNER[id] || moving || seq) return; insideFrom = id; go("inside", { world: id }); }
function startInside(id) { const p = here, d = SOLAR.find(s => s.id === id), nm = d.name.replace("The ", "the "); p.set(id); $("rName").textContent = `Inside ${nm}`; $("rSub").textContent = p.w.thin ? "Thin layers are drawn thicker so you can see them" : "One quarter is cut away"; cam.gDist = p.dist * (W < H ? 1.75 : 1); makeLabels(); insidePanel(); done(id === "earth" ? "inside" : ""); }
const PLAYS = { quake: ["Set off a quake", quake], volcano: ["Feed a volcano", plume], geyser: ["Send up a water jet", plume], field: ["Show the magnetic shield", shield], helium: ["Watch helium rain", rain], diamonds: ["Watch diamond rain", rain], light: ["Follow a beam of light", photon] };
function insidePanel(i = -1) {
  const p = here, w = p.w, L = w.layers, l = L[i], d = SOLAR.find(s => s.id === p.world); p.sel = i; p.u.sel.value = i;
  panel(`<p class="small">Layers, from the outside in</p><div class="chips" id="lay">${L.map((x, k) => `<button data-k="${k}" aria-pressed="${k === i}">${esc(x[0])}</button>`).join("")}</div>${l ? `<h2>${esc(l[0])}</h2><dl><div><dt>Where</dt><dd>${esc(l[2])}</dd></div><div><dt>Heat</dt><dd>${esc(l[6])}</dd></div></dl><p>${esc(l[7])}</p><h3>What is happening</h3><p>${esc(l[8])}</p>` : `<h2>Inside ${esc(d.name.replace("The ", "the "))}</h2><p>Pick a layer, or ride all the way down.${w.note ? " " + esc(w.note) : ""}</p>`}
    <div class="acts"><button class="act" id="ride">Ride to the center</button>${w.play.map(k => `<button class="act hot" data-p="${k}">${PLAYS[k][0].replace("magnetic shield", p.world === "mercury" || p.world === "ganymede" ? "magnetic field" : "magnetic shield")}</button>`).join("")}${l ? '<button class="ghost" id="whole">See the whole thing</button>' : ""}${WORLDS[p.world] ? `<button class="ghost" id="surf">${WORLDS[p.world].gas ? "Dive into the clouds" : "Go down to the surface"}</button>` : ""}<button class="ghost" id="outI">Back to space</button></div>`, true);
  $("lay").querySelectorAll("button").forEach(b => b.onclick = () => pickLayer(+b.dataset.k)); $("ride").onclick = ride; $("panel").querySelectorAll("[data-p]").forEach(b => b.onclick = () => PLAYS[b.dataset.p][1](b.dataset.p)); if (l) $("whole").onclick = insideAll; if ($("surf")) $("surf").onclick = () => { landFrom = p.world; go("land", { land: p.world }); }; $("outI").onclick = leaveInside;
  labels.forEach(([o, e]) => e.classList.toggle("on", o.i === i));
}
function leaveInside() { go("solar", { focus: insideFrom }); }
function faceCut() { let y = Math.PI / 4; while (y - cam.yaw > Math.PI) y -= 6.28318; while (y - cam.yaw < -Math.PI) y += 6.28318; cam.gYaw = y; cam.gPitch = .16; }
function insideAll() { if (seq) return; setFocus(null); faceCut(); cam.gDist = here.dist * (W < H ? 1.75 : 1); insidePanel(); }
function pickLayer(i) { if (seq || moving) return; const o = here.objs[i]; setFocus(o); faceCut(); cam.gYaw -= .32; cam.gDist = o.view * (W < H ? 1.5 : 1); insidePanel(i); sfx("tap"); }
const wide = () => { setFocus(null); faceCut(); cam.gDist = here.dist * (W < H ? 1.75 : 1); here.sel = here.u.sel.value = -1; };
const after = i => () => { here.reset && here.reset(); if (!quiet) { insidePanel(i ?? -1); } };
function ride() {
  const p = here, L = p.w.layers; play(L.map((l, i) => ({ d: Math.max(7, (l[0].length + l[8].length) / 17 + 3), say: `${l[0]}. ${l[8]}`, on() { setFocus(p.objs[i]); faceCut(); cam.gYaw -= .32; cam.gDist = p.objs[i].view * (W < H ? 1.5 : 1); p.u.sel.value = i; sfx(i ? "warp" : "tap"); } })), () => { p.u.sel.value = -1; if (quiet) return; toast("You reached the center", `Of ${SOLAR.find(s => s.id === p.world).name.replace("The ", "the ")}`); wide(); insidePanel(L.length - 1); });
}
function quake() {
  const p = here, id = p.world, name = id === "moon" ? "moonquake" : id === "mars" ? "marsquake" : "quake", q = p.u.qk; play([
    { d: 4, say: id === "earth" ? "Rocks slip deep in the crust. An earthquake starts!" : `The ground shakes! A ${name} starts near the surface.`, on() { wide(); p.u.sel.value = 99; }, up(u) { q.value = u * .12; cam.shake = calm ? 0 : Math.max(cam.shake, u < .3 ? .5 : 0); if (u === 1) sfx("rumble"); } },
    { d: 9, say: "Two kinds of waves race through the planet. The fast blue ones push. The slower yellow ones wiggle from side to side.", up(u) { q.value = .12 + u * .78; } },
    { d: 9, say: "Look at the liquid core. The blue waves go through it, but the yellow ones stop. Liquid can't wiggle back.", up(u) { q.value = .9 + u * 1.2; } },
    { d: 6, say: id === "earth" ? "That is how scientists found out that Earth's outer core is liquid, without ever going there." : id === "mars" ? "NASA's InSight lander used waves like these to find the core of Mars." : id === "moon" ? "Apollo astronauts left instruments that recorded waves like these on the Moon." : "Nobody has recorded one on Mercury yet. This is how it should work.", up() { q.value = -1; } }], after());
}
function plume(k) {
  const p = here, w = k === "geyser", io = p.world === "io", u = p.u, dir = V3(.34, .94, 0).normalize(), hs = [0, 0], start = w ? .90 : p.w.layers.find((l, i) => i > 1) ? p.w.layers[2][1] : .5; u.pr.value.set(dir.x, dir.y, start); // z holds the starting depth
  const c = w ? [.75, .92, 1] : [1, .42, .08]; u.pc.value.set(...c); const n = 700, v = [], pt = cloud(n, o => { v.push([rnd(), rnd(.25, 1), gauss() * (io || w ? .5 : .26), gauss() * .3]); o.s = .03; o.c.set(w ? "#cfeeff" : Math.random() < .4 ? "#ffd27a" : "#ff7a34"); }, { op: 0 }); pt.renderOrder = 3; p.scene.add(pt); p.fx.push(pt); const tan = V3(dir.y, -dir.x, 0), top = io ? .5 : w ? .42 : .24;
  const spray = a => { const P = pt.geometry.attributes.position; pt.material.uniforms.op.value = a; for (let i = 0; i < n; i++) { const s = v[i], t = (s[0] + U.time.value * .28) % 1, h = top * s[1] * 4 * t * (1 - t); _v.copy(dir).multiplyScalar(1 + h).addScaledVector(tan, s[2] * t * top * 1.5); P.setXYZ(i, _v.x, _v.y, _v.z + s[3] * t * top * 1.5); } P.needsUpdate = true; };
  play([
    { d: 5, say: w ? "Jupiter's gravity squeezes Europa, and a crack opens deep in the ice." : io ? "Jupiter's gravity squeezes and stretches Io. The rock inside heats up." : "Deep down, a blob of hot rock starts to rise, because hot rock is lighter.", on() { wide(); cam.gDist *= 1.22; u.sel.value = 99; }, up(x) { u.plume.value = .02 + x * .1; } },
    { d: 9, say: w ? "Water from the hidden ocean pushes up through the crack." : io ? "Melted rock pushes up through the crust." : "It climbs only a few centimeters a year. A trip like this takes millions of years. We sped it up.", up(x) { u.plume.value = .12 + smooth(x) * .88; } },
    { d: 9, say: w ? "It sprays into space and freezes into sparkling ice. Hubble may have seen jets like this, but scientists are not sure yet." : io ? "It blasts sulfur up to 400 km high. That is about as high as the space station flies above Earth." : p.world === "earth" ? "Near the top, the rock melts and bursts out as lava. This is how Hawaii was built." : p.world === "mars" ? "Lava pours out. On Mars, plumes like this built Olympus Mons." : "Lava pours out over the plains. This may still be happening on Venus today.", on() { sfx("boom"); cam.shake = calm ? 0 : .5; }, up(x) { u.plume.value = 1; spray(Math.min(1, x * 6) * Math.min(1, (1 - x) * 6 + .02)); } }], after());
}
function shield() {
  const p = here, f = p.field, id = p.world, ice = id === "uranus" || id === "neptune", src = { earth: "The liquid iron in the outer core", mercury: "The liquid iron in the core", ganymede: "The liquid iron in the core", jupiter: "The metallic hydrogen", saturn: "The metallic hydrogen", uranus: "The hot, salty liquid inside", neptune: "The hot, salty liquid inside" }[id]; play([
    { d: 6, say: `${src} swirls around and carries electricity.`, on() { wide(); f.visible = true; f.userData.fade(0); } },
    { d: 8, say: "Moving electricity makes magnetism. The planet turns into a giant magnet.".replace("planet", id === "ganymede" ? "moon" : "planet"), on() { cam.gDist = Math.min(here.max, here.dist * 1.8 * (W < H ? 1.4 : 1)); sfx("find"); }, up(u) { f.userData.fade(u); } },
    { d: 9, say: id === "earth" ? "The invisible field turns away most of the solar wind. Some of it slides down near the poles and lights up the sky as auroras." : ice ? "This magnet is tilted far to the side and does not even go through the middle of the planet. Nobody expected that!" : id === "jupiter" ? "Jupiter's field is the strongest of all the planets. Its auroras never stop." : id === "saturn" ? "Saturn's field lines up almost perfectly with its spin. Scientists are still puzzled by that." : id === "mercury" ? "Mercury's field is weak, so the solar wind can sometimes reach the ground." : "It makes a small magnetic bubble inside Jupiter's giant one.", up() { f.userData.fade(1); } }], after());
}
function rain(k) {
  const p = here, dia = k === "diamonds", L = p.w.layers, u = p.u; play([
    { d: 6, say: dia ? "Methane has carbon in it. Deep inside, it is crushed by millions of times the pressure of our air." : "Deep inside, the pressure is so high that helium stops mixing with hydrogen.", on() { wide(); u.rr.value.set(dia ? L[2][1] : L[2][1] * .72, dia ? .74 : L[1][1]); const c = col(dia ? "#eaffff" : "#fff0b8"); u.rc.value.set(c.r, c.g, c.b); }, up(x) { u.rain.value = smooth(x * 2 - 1); } },
    { d: 9, say: dia ? "The carbon is squeezed into diamonds, and they sink like hail." : "It forms drops that fall like rain, for thousands of kilometers.", on() { cam.gDist = 2.5 * (W < H ? 1.6 : 1); }, up() { u.rain.value = 1; } },
    { d: 7, say: dia ? "Nobody has seen this happen. But scientists have made tiny diamonds in the lab in much the same way." : "We can't see this from outside. Scientists worked it out from lab tests and from how little helium is left on top.", up(x) { u.rain.value = 1 - smooth(x * 3 - 2); } }], after());
}
function photon() {
  const p = here, pts = [V3(.05, .02, .012)], spark = sprite(GLOW, "#ffffff", .16, 1); let q = pts[0].clone(), seed = 5; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647; while (q.length() < .99 && pts.length < 420) { const a = r() * 6.283, s = q.length() > .7 ? .05 : .035; q = q.clone().add(V3(Math.cos(a) * s + .0065, Math.sin(a) * s + .0035, 0)); if (q.x < .01) q.x = .02; q.z = .012; pts.push(q); } const end = pts[pts.length - 1].clone(), fine = pts.flatMap((a, i) => i ? [a.clone().lerp(pts[i - 1], .66), a.clone().lerp(pts[i - 1], .33), a] : [a]), line = cloud(fine.length, (o, i) => { o.p.copy(fine[i]); o.s = .022; }, {}); line.material.blending = THREE.NormalBlending; line.material.fragmentShader = "varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(.05,.2,.95,1.-r*.5);}"; line.material.depthTest = spark.material.depthTest = false; line.renderOrder = 3; spark.renderOrder = 4; line.geometry.setDrawRange(0, 0); p.scene.add(line, spark); p.fx.push(line, spark); spark.position.copy(pts[0]);
  play([
    { d: 5, say: "In the core, hydrogen turns into helium and makes a tiny bit of light.", on() { wide(); p.u.sel.value = 99; cam.gDist = 1.9 * (W < H ? 1.6 : 1); } },
    { d: 13, say: "The light can't go straight out. It bumps into something, turns, and bumps again. This takes about 100,000 years or more!", on() { cam.gDist = 2.9 * (W < H ? 1.6 : 1); }, up(u) { const i = Math.min(pts.length - 1, Math.floor(u * pts.length)); line.geometry.setDrawRange(0, i * 3 + 1); spark.position.copy(pts[i]); } },
    { d: 8, say: "At last it escapes. From here, it reaches Earth in only 8 minutes and 20 seconds.", on() { cam.gDist = 4.6 * (W < H ? 1.4 : 1); sfx("win"); }, up(u) { spark.position.copy(end).addScaledVector(end.clone().normalize(), u * u * 3); } }], after());
}

// Drawing helpers: shaders, particles, galaxies, explosions. Needs three.js (global THREE).
"use strict";

const NOISE = `
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
`;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * .87;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const col = c => new THREE.Color(c);
function randDir() { const z = rnd(-1, 1), a = rnd(Math.PI * 2), s = Math.sqrt(1 - z * z); return V3(s * Math.cos(a), z, s * Math.sin(a)); }
function skyDir(ra, dec) { ra *= Math.PI / 180; dec *= Math.PI / 180; return V3(Math.cos(dec) * Math.cos(ra), Math.sin(dec), -Math.cos(dec) * Math.sin(ra)); }

const U = { fill: { value: .035 }, time: { value: 0 }, px: { value: 800 } }; // shared by every shader

// ---- sky, painted once into a texture for each place ----
function bakeSky(renderer, c, seed) {
  const rt = new THREE.WebGLRenderTarget(2048, 1024, { depthBuffer: false });
  const m = new THREE.ShaderMaterial({
    uniforms: { a: { value: V3(...c[0]) }, b: { value: V3(...c[1]) }, c: { value: V3(...c[2]) }, s: { value: seed } },
    vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: NOISE + `varying vec2 v;uniform vec3 a,b,c;uniform float s;
    void main(){float t=(v.x-.5)*6.28318,p=(v.y-.5)*3.14159;vec3 d=vec3(cos(p)*cos(t),sin(p),cos(p)*sin(t));
      vec3 q=d*1.7+s;vec3 w=vec3(fbm(q+3.),fbm(q+9.),fbm(q+17.));
      float n=fbm(q+w*1.9),n2=fbm(q*1.6+w*2.4+21.),dark=fbm(q*2.6+w*1.5+40.);
      vec3 o=a+b*pow(smoothstep(.36,.82,n),1.5)*1.25+c*pow(smoothstep(.36,.8,n2),1.4);
      o*=mix(.35,1.1,smoothstep(.32,.62,dark));
      vec3 g=d*190.;vec3 cell=floor(g);float h=hash(cell+s);
      if(h>.988){float r=length(fract(g)-.5);o+=vec3(.75,.85,1.)*smoothstep(.42,.0,r)*pow((h-.988)/.012,3.)*.9;}
      gl_FragColor=vec4(o,1.);}`, depthTest: false });
  const sc = new THREE.Scene(); sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m));
  renderer.setRenderTarget(rt); renderer.render(sc, new THREE.Camera()); renderer.setRenderTarget(null);
  rt.texture.wrapS = THREE.RepeatWrapping;
  return rt.texture;
}
function skyMesh(tex) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.ShaderMaterial({
    uniforms: { t: { value: tex } }, side: THREE.BackSide, depthWrite: false, depthTest: false, glslVersion: THREE.GLSL3,
    vertexShader: "out vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}",
    fragmentShader: "out vec4 o;in vec3 d;uniform sampler2D t;void main(){vec3 n=normalize(d);vec2 u=vec2(atan(n.z,n.x)/6.28318+.5,asin(clamp(n.y,-1.,1.))/3.14159+.5);o=vec4(textureLod(t,u,0.).rgb,1.);}" }));
  m.frustumCulled = false; m.renderOrder = -10; return m;
}

// ---- glow sprites ----
function canvasTex(n, draw) { const c = document.createElement("canvas"); c.width = c.height = n; draw(c.getContext("2d"), n); return new THREE.CanvasTexture(c); }
let GLOW, FLARE, RINGTEX;
function initTex() {
  GLOW = canvasTex(256, (g, n) => { const r = g.createRadialGradient(n/2, n/2, 0, n/2, n/2, n/2);
    r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.12, "rgba(255,255,255,.62)"); r.addColorStop(.32, "rgba(255,255,255,.2)"); r.addColorStop(.62, "rgba(255,255,255,.05)"); r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r; g.fillRect(0, 0, n, n); });
  FLARE = canvasTex(256, (g, n) => { g.globalCompositeOperation = "lighter";
    for (const [w, h] of [[n, 5], [5, n]]) { const r = g.createRadialGradient(0, 0, 0, 0, 0, n/2); r.addColorStop(0, "rgba(255,255,255,.9)"); r.addColorStop(1, "rgba(255,255,255,0)");
      g.save(); g.translate(n/2, n/2); g.scale(w/n, h/n); g.fillStyle = r; g.fillRect(-n/2, -n/2, n, n); g.restore(); } });
  RINGTEX = canvasTex(256, (g, n) => { const r = g.createRadialGradient(n/2, n/2, n*.36, n/2, n/2, n/2); r.addColorStop(0, "rgba(255,255,255,0)"); r.addColorStop(.75, "rgba(255,255,255,.9)"); r.addColorStop(.84, "rgba(255,255,255,.35)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, n, n); });
}
function sprite(tex, color, size, op = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col(color), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.setScalar(size); return s;
}

// ---- soft round particles ----
function pointsMat(opts = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { px: U.px, op: { value: opts.op ?? 1 }, k: { value: opts.k ?? 1 } },
    vertexShader: `attribute float size;attribute vec3 color;varying vec3 c;varying float f;uniform float px,k;
      void main(){vec4 p=modelViewMatrix*vec4(position,1.);float s=size*k*px/max(.01,-p.z);f=min(1.,s/1.6);gl_PointSize=clamp(s,1.6,${opts.max || 60}.);c=color;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec3 c;varying float f;uniform float op;void main(){float r=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-r);gl_FragColor=vec4(c*a*a*f*op*1.5,1.);}`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
}
function cloud(n, fn, opts) {
  const p = new Float32Array(n * 3), c = new Float32Array(n * 3), s = new Float32Array(n), o = { p: V3(), c: new THREE.Color(1, 1, 1), s: 1 };
  for (let i = 0; i < n; i++) { fn(o, i); o.p.toArray(p, i * 3); o.c.toArray(c, i * 3); s[i] = o.s; }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); g.setAttribute("size", new THREE.BufferAttribute(s, 1));
  const m = new THREE.Points(g, pointsMat(opts)); m.frustumCulled = false; return m;
}

// ---- planets, with real NASA maps, day and night, impact scars and dust ----
const SCARS = 6;
function planetMat(map, o) {
  const sc = [], si = [];
  for (let i = 0; i < SCARS; i++) { sc.push(new THREE.Vector4(0, 1, 0, 0)); si.push(V3(0, 0, 0)); }
  return new THREE.ShaderMaterial({
    uniforms: { fill: U.fill, map: { value: map }, night: { value: o.night || null }, earth: { value: o.night ? 1 : 0 }, tint: { value: V3(...(o.tint || [1, 1, 1])) }, desat: { value: o.desat || 0 }, gain: { value: o.gain || 1 },
      time: U.time, scar: { value: sc }, info: { value: si }, dust: { value: 0 }, scorch: { value: 0 }, light: { value: 1 }, ringS: { value: o.ring ? 1 : 0 }, ringN: { value: V3(0, 1, 0) }, ringR: { value: o.R || 1 }, centre: { value: V3() }, sun: { value: V3() }, atm: { value: o.atm ? col(o.atm) : col("#000") } },
    vertexShader: "varying vec2 v;varying vec3 n,o,w;void main(){v=uv;o=normalize(position);n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}",
    fragmentShader: NOISE + `varying vec2 v;varying vec3 n,o,w;uniform sampler2D map,night;uniform float fill,earth,desat,gain,time,dust,scorch,light,ringS,ringR;uniform vec3 tint,ringN,centre,sun,atm;uniform vec4 scar[${SCARS}];uniform vec3 info[${SCARS}];
    void main(){vec3 N=normalize(n),O=normalize(o),L=normalize(sun-w),E=normalize(cameraPosition-w);
      vec3 c=texture2D(map,v).rgb;c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),desat)*tint*gain;
      float nl=dot(N,L),day=smoothstep(-.12,.9,nl);float city=0.;
      if(earth>.5){float water=smoothstep(.02,.16,c.b-max(c.r,c.g*.8));c=mix(c*1.25+.015,c*vec3(1.1,1.5,1.6)+vec3(0.,.02,.05),water);
        float sp=pow(max(0.,dot(reflect(-L,N),E)),24.)*water*(1.-dust);
        vec3 q=O*3.2+vec3(time*.006,0.,time*.004);float cl=smoothstep(.5,.74,fbm(q+fbm(q*2.)*1.3));
        c=mix(c,vec3(.95),cl*.85);c+=sp*vec3(.8,.75,.6)*(1.-cl);
        vec3 nt=texture2D(night,v).rgb;city=smoothstep(.16,.5,nt.r)*(1.-cl*.7)*(1.-day)*(1.-dust)*(1.-min(1.,scorch*2.));}
      float glow=0.;
      for(int i=0;i<${SCARS};i++){float R=scar[i].w;if(R<=0.)continue;float ww=info[i].z;float d=acos(clamp(dot(O,scar[i].xyz),-1.,1.));
        if(ww>0.&&ww<1.){float a=ww*3.2;glow+=exp(-pow((d-a)*9.,2.))*(1.-ww)*1.3;}
        if(d>R*5.)continue;float j=d/R+(fbm(O*24.+float(i)*5.)-.5)*.7;
        if(info[i].x>.5){float k=smoothstep(1.5,.2,j)*.85+smoothstep(.5,.0,abs(j-2.1))*.35;c=mix(c,vec3(.11,.07,.05),clamp(k,0.,.92)*info[i].y);}
        else{c=mix(c,c*.42,smoothstep(1.05,.75,j));c=mix(c,c*1.7+.09,smoothstep(.22,.0,abs(j-1.05))*.8);c=mix(c,c*1.35+.05,smoothstep(4.5,1.2,j)*.35*step(.5,fbm(vec3(atan(O.y-scar[i].y,O.x-scar[i].x+O.z-scar[i].z)*5.,1.,float(i)))));glow+=smoothstep(1.,0.,d/R)*info[i].y*1.5;}
      }
      c=mix(c,vec3(.23,.17,.12)*(.7+.6*fbm(O*4.+time*.03)),dust*.94);
      if(scorch>0.){float l=fbm(O*7.);c=mix(c,vec3(.10,.055,.04)+vec3(.16,.09,.05)*l,min(1.,scorch*1.4));glow+=smoothstep(.55,.72,l)*max(0.,scorch-.55)*1.6;}
      if(ringS>.5){float t=dot(centre-w,ringN)/dot(L,ringN);if(t>0.){float r=length(w+L*t-centre)/ringR;day*=1.-.62*smoothstep(1.2,1.25,r)*smoothstep(2.28,2.22,r)*(1.-smoothstep(1.94,1.96,r)*smoothstep(2.04,2.02,r)*.8);}}
      float rim=pow(1.-max(0.,dot(N,E)),3.);
      vec3 q=c*(day*1.12*light+fill)+vec3(1.,.78,.42)*city*1.1+vec3(1.,.42,.12)*glow+atm*rim*day*.6*light*(1.-dust*.6);
      gl_FragColor=vec4(q,1.);}` });
}
function atmosphere(R, color, power = 1) {
  return new THREE.Mesh(new THREE.SphereGeometry(R * 1.16, 48, 32), new THREE.ShaderMaterial({
    uniforms: { c: { value: col(color) }, p: { value: power }, sun: { value: V3() } }, side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    vertexShader: "varying vec3 n,w;void main(){n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}",
    fragmentShader: "varying vec3 n,w;uniform vec3 c,sun;uniform float p;void main(){vec3 E=normalize(w-cameraPosition),N=normalize(n);float d=max(0.,dot(N,E));float a=pow(smoothstep(0.,.62,d),2.6);float l=smoothstep(-.35,.6,dot(N,normalize(sun-w)));gl_FragColor=vec4(c*a*l*p*.95,1.);}" }));
}
function ringMesh(R, tex) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(R * 4.7, R * 4.7), new THREE.ShaderMaterial({
    uniforms: { t: { value: tex }, R: { value: R }, centre: { value: V3() }, light: { value: 1 }, sun: { value: V3() } }, side: THREE.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: "varying vec2 p;varying vec3 w;void main(){p=position.xy;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}",
    fragmentShader: NOISE + `varying vec2 p;varying vec3 w;uniform sampler2D t;uniform float R,light;uniform vec3 centre,sun;
    void main(){float r=length(p)/R;if(r<1.24||r>2.28)discard;float u=(r-1.24)/1.04;vec3 c=texture2D(t,vec2(u,.5)).rgb;
      float d=.35+.65*vn(vec3(u*46.,1.,2.))*(.6+.4*vn(vec3(u*170.,3.,1.)));float a=smoothstep(0.,.28,u)*.75+.2;a*=1.-smoothstep(.665,.68,u)*smoothstep(.755,.74,u)*.94;a*=smoothstep(1.,.985,u);a*=d+.25;
      vec3 L=normalize(sun-w);float b=dot(centre-w,L);float s=length(w+L*b-centre);float sh=(b>0.&&s<R)?.12:1.;
      gl_FragColor=vec4(c*sh*light*1.02,clamp(a,0.,.96));}` }));
  m.rotation.x = -Math.PI / 2; return m;
}
function starMat(color, spots = 1) {
  return new THREE.ShaderMaterial({ uniforms: { time: U.time, c: { value: col(color) }, k: { value: spots }, b: { value: 1 } },
    vertexShader: "varying vec3 n,o,w;void main(){o=normalize(position);n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}",
    fragmentShader: NOISE + `varying vec3 n,o,w;uniform vec3 c;uniform float time,k,b;void main(){float d=max(0.,dot(normalize(n),normalize(cameraPosition-w)));
      vec3 q=o*5.*k;float f=fbm(q+fbm(q+time*.05)*1.6+time*.03);float g=fbm(q*4.+time*.08);
      vec3 h=c*(.55+f*.95)+vec3(1.)*pow(max(0.,f-.32),2.)*1.8+c*(g-.5)*.4;h=mix(h,h*1.1+vec3(.22),pow(d,1.5)*.6);h*=.62+.38*sqrt(d);h+=c*pow(1.-d,3.)*.9;gl_FragColor=vec4(h*b,1.);}` });
}
function starBody(color, R, spots) {
  const g = new THREE.Group();
  g.ball = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), starMat(color, spots)); g.ball.scale.setScalar(R);
  g.glow = sprite(GLOW, color, R * 7, .75); g.flare = sprite(FLARE, color, R * 11, .28); g.add(g.ball, g.glow, g.flare);
  g.set = (r, c, b = 1) => { g.ball.scale.setScalar(Math.max(r, .0001)); g.glow.scale.setScalar(r * 7); g.flare.scale.setScalar(r * 11); if (c) { g.ball.material.uniforms.c.value.set(c); g.glow.material.color.set(c); g.flare.material.color.set(c); } g.ball.material.uniforms.b.value = b; };
  return g;
}

// ---- galaxies made of points ----
function galaxyCloud(kind, R, core, arm, n, opts = {}) {
  const A = col(core), B = col(arm), P = col("#ff7f9d"), arms = kind === "bar" ? 4 : 2, wind = kind === "bar" ? 3.3 : 4.2;
  return cloud(n, o => {
    const t = Math.random(); o.s = R * .014 * (opts.dot || 1) * rnd(.5, 1.4);
    if (kind === "ell") { const r = R * Math.pow(Math.random(), 1.9); o.p.copy(randDir()).multiplyScalar(r); o.p.y *= .78; o.c.copy(A).lerp(B, rnd(.6)).multiplyScalar(.2 + .3 * (1 - r / R)); return; }
    if (kind === "irr") { const blob = Math.random() < .5; o.p.set(gauss() * R * (blob ? .55 : 1), gauss() * R * .3, gauss() * R * (blob ? .16 : .6)); o.c.copy(blob ? A : B).multiplyScalar(rnd(.25, .6)); if (Math.random() < .03) { o.c.copy(P); o.s *= 2; } return; }
    if (kind === "ring") { const rr = t < .2 ? Math.abs(gauss()) * R * .2 : t < .32 ? rnd(.2, .85) * R : R * (.88 + gauss() * .09); let a = rnd(6.283); if (t >= .2 && t < .32) a = Math.floor(rnd(9)) * .698 + rr / R * .8 + gauss() * .1; o.p.set(Math.cos(a) * rr, gauss() * R * .03, Math.sin(a) * rr); o.c.copy(t < .2 ? A : B).multiplyScalar(rnd(.3, .7)); if (t > .92) o.c.copy(P); return; }
    if (kind === "clash") { const s = t < .5 ? 1 : -1, q = Math.random(); if (q < .55) { o.p.set(s * R * .24 + gauss() * R * .24, gauss() * R * .1, gauss() * R * .22); o.c.copy(A).lerp(P, Math.random() < .25 ? 1 : 0).multiplyScalar(rnd(.3, .7)); } else { const u = (q - .55) / .45, a = u * 2.7; o.p.set(s * (R * .24 + Math.sin(a) * R * .75) + gauss() * R * .07, u * R * .3 * s, s * (-R * .2 - (1 - Math.cos(a)) * R * .62) + gauss() * R * .07); o.c.copy(col("#8fb0ff")).multiplyScalar(.4 * (1 - u) + .12); } return; }
    const bulge = kind === "hat" ? .5 : .24;
    if (t < bulge) { const r = Math.pow(Math.random(), 1.7) * R * (kind === "hat" ? .75 : .3); o.p.copy(randDir()).multiplyScalar(r); o.p.y *= .6;
      if (kind === "bar") { o.p.set(o.p.x * 1.25, o.p.y * .8, o.p.z * .5); o.p.applyAxisAngle(V3(0, 1, 0), .55); }
      o.c.copy(A).multiplyScalar(.2 + .42 * (1 - r / R / .8)); return; }
    let r = R * (.14 + .86 * Math.pow(Math.random(), .75)), a;
    if (kind === "hat") { r = R * (.75 + gauss() * .14); a = rnd(6.283); o.c.copy(B).multiplyScalar(rnd(.2, .5)); }
    else if (t < (kind === "bar" ? .84 : .74)) { const k = Math.floor(Math.random() * arms), major = kind !== "bar" || k % 2 === 0; a = k / arms * 6.283 + Math.log(r / R / .14) * wind / 1.9 + gauss() * (kind !== "bar" ? .52 : major ? .36 : .48) * (1.15 - .4 * r / R); o.c.copy(A).lerp(B, clamp(r / R * 1.5, 0, 1)).multiplyScalar(rnd(.22, .62)); if (Math.random() < .018) { o.c.copy(P).multiplyScalar(.8); o.s *= 1.9; } }
    else { a = rnd(6.283); o.c.copy(A).lerp(B, .5).multiplyScalar(rnd(.1, .26)); }
    o.p.set(Math.cos(a) * r, gauss() * R * .022, Math.sin(a) * r);
  }, { max: 24, ...opts });
}

// ---- supernova: flash, shock shell, flying gas, leftover core ----
class Boom {
  constructor(R, colors = ["#ffd9a0", "#ff7a52", "#69b4ff"], n = 2800) {
    this.g = new THREE.Group(); this.R = R; this.t = 0; const C = colors.map(col); this.vel = new Float32Array(n * 3);
    this.pts = cloud(n, (o, i) => { const d = randDir(), k = fbmLike(d), s = Math.pow(Math.random(), .35) * (.45 + .75 * k); d.toArray(this.vel, i * 3); for (let j = 0; j < 3; j++) this.vel[i * 3 + j] *= s; o.p.set(0, 0, 0);
      o.c.copy(C[0]).lerp(C[1], clamp(s * 1.3, 0, 1)); if (Math.random() < .35) o.c.copy(C[2]); const big = Math.random() < .8; o.c.multiplyScalar(big ? rnd(.02, .065) : rnd(.3, .8)); o.s = R * (big ? rnd(.12, .34) : rnd(.015, .035)); }, { max: 150 });
    this.flash = sprite(GLOW, "#fff6e6", 1, 0); this.rays = sprite(FLARE, "#ffffff", 1, 0);
    this.shell = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ uniforms: { time: U.time, a: { value: 0 }, c: { value: C[2] } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: "varying vec3 n,o,w;void main(){o=position;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}",
      fragmentShader: NOISE + "varying vec3 n,o,w;uniform float a,time;uniform vec3 c;void main(){float d=abs(dot(normalize(n),normalize(cameraPosition-w)));float f=pow(1.-d,2.2);gl_FragColor=vec4((c*.8+vec3(.25,.12,.1))*f*(.35+fbm(o*4.+time*.1))*a,1.);}" }));
    this.g.add(this.pts, this.shell, this.flash, this.rays); this.at(0);
  }
  // u = 0..1 through the blast; 1 is the settled nebula
  at(u) {
    const e = 1 - Math.pow(1 - clamp(u, 0, 1), 2.6), r = Math.max(.001, e * this.R), p = this.pts.geometry.attributes.position.array;
    for (let i = 0; i < p.length; i++) p[i] = this.vel[i] * r; this.pts.geometry.attributes.position.needsUpdate = true;
    this.pts.material.uniforms.op.value = u <= 0 ? 0 : lerp(1.6, .62, u); this.pts.material.uniforms.k.value = lerp(.35, 1, e);
    this.shell.scale.setScalar(r * 1.06); this.shell.material.uniforms.a.value = u <= 0 ? 0 : lerp(1.3, .35, u);
    const f = u <= 0 ? 0 : u < .05 ? u / .05 : Math.exp(-(u - .05) * 9); this.flash.scale.setScalar(this.R * (1 + 4.5 * f)); this.flash.material.opacity = f; this.rays.scale.setScalar(this.R * (2 + 6 * f)); this.rays.material.opacity = f * .8;
  }
}
function fbmLike(d) { return .5 + .5 * Math.sin(d.x * 5 + Math.sin(d.y * 7 + 1) * 1.7) * Math.cos(d.z * 6 + Math.sin(d.x * 4) * 1.5); }

function nebulaCloud(R, a, b, n = 900, shell) {
  const A = col(a), B = col(b);
  return cloud(n, o => { const d = randDir(); o.p.copy(d).multiplyScalar(shell ? R * (.72 + gauss() * .12) : R * Math.pow(Math.random(), .6) * (.35 + fbmLike(d))); if (shell) o.p.y *= .85; o.c.copy(A).lerp(B, shell ? (Math.random() < .5 ? 1 : 0) : clamp(.5 + d.y * .7 + gauss() * .3, 0, 1)).multiplyScalar(rnd(.02, shell ? .06 : .085)); o.s = R * rnd(.12, .5); if (!shell && Math.random() < .06) { o.c.set("#ffffff"); o.s = R * .05; } }, { max: 120 });
}
function orbitLine(pts, color, op) {
  const g = new THREE.BufferGeometry().setFromPoints(pts);
  return new THREE.LineLoop(g, new THREE.LineBasicMaterial({ color: col(color), transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
}
const circle = (r, n = 128) => Array.from({ length: n }, (_, i) => V3(Math.cos(i / n * 6.28318) * r, 0, Math.sin(i / n * 6.28318) * r));

// ---- pulsar and tiny leftovers ----
function remnant(kind, R) {
  const g = new THREE.Group();
  if (kind === "b") {
    g.add(new THREE.Mesh(new THREE.SphereGeometry(R, 32, 24), new THREE.MeshBasicMaterial({ color: 0 })));
    const h = sprite(RINGTEX, "#ffc890", R * 3.1, .95); h.renderOrder = 3; g.add(h);
    const disc = cloud(1400, o => { const r = R * rnd(1.9, 4.4), a = rnd(6.283); o.p.set(Math.cos(a) * r, gauss() * R * .05, Math.sin(a) * r); o.c.set("#ffb36b").lerp(col("#ff5a3c"), (r / R - 1.9) / 2.5).multiplyScalar(rnd(.2, .6)); o.s = R * .2; }); disc.rotation.z = .25; g.add(disc); g.spin = d => disc.rotation.y += d * .9;
  } else {
    const c = kind === "n" ? "#bfe0ff" : "#e8f2ff"; g.add(new THREE.Mesh(new THREE.SphereGeometry(R * .32, 24, 16), new THREE.MeshBasicMaterial({ color: "#ffffff" })), sprite(GLOW, c, R * 4, .9));
    if (kind === "n") { const beams = new THREE.Group(); for (const s of [1, -1]) { const b = new THREE.Mesh(new THREE.ConeGeometry(R * .55, R * 6, 24, 1, true), new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, vertexShader: "varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying float y;void main(){gl_FragColor=vec4(vec3(.55,.8,1.)*pow(y,2.2)*.55,1.);}" })); b.position.y = -s * R * 3.1; if (s < 0) b.rotation.x = Math.PI; b.position.y = s * R * -3.1; beams.add(b); } const tilt = new THREE.Group(); beams.rotation.z = .6; tilt.add(beams); g.add(tilt); g.spin = d => tilt.rotation.y += d * 4; }
    else g.spin = () => {};
  }
  return g;
}

// ---- black hole: bends light rays pixel by pixel ----
function holeMat() {
  return new THREE.ShaderMaterial({ depthTest: false, depthWrite: false,
    uniforms: { t: { value: null }, time: U.time, cp: { value: V3() }, inv: { value: new THREE.Matrix4() }, hot: { value: .3 }, feed: { value: 0 }, jet: { value: 0 } },
    vertexShader: "varying vec3 d;uniform mat4 inv;uniform vec3 cp;void main(){vec4 q=inv*vec4(position.xy,1.,1.);d=q.xyz/q.w-cp;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: NOISE + `varying vec3 d;uniform sampler2D t;uniform float time,hot,feed,jet;uniform vec3 cp;
    vec3 sky(vec3 n){return texture2D(t,vec2(atan(n.z,n.x)/6.28318+.5,asin(clamp(n.y,-1.,1.))/3.14159+.5),-9.).rgb;}
    vec4 disc(vec3 p,vec3 v){float r=length(p.xz);if(r<2.7||r>10.)return vec4(0.);float a=atan(p.z,p.x),w=time*5./pow(r,1.5);
      float n=fbm(vec3(cos(a-w)*r*.9,sin(a-w)*r*.9,r*2.4))*.75+.45*vn(vec3(r*7.,cos(a-w)*3.,sin(a-w)*3.));
      float e=smoothstep(2.7,3.3,r)*smoothstep(10.,5.2,r);vec3 tan_=normalize(vec3(-p.z,0.,p.x));float dop=1.+.62*dot(tan_,-v)/sqrt(r*.42);
      float h=pow(3.3/r,1.15)*(.75+hot*.5+feed*.3);vec3 c=mix(vec3(.95,.24,.06),vec3(1.,.68,.34),smoothstep(.2,.75,h));c=mix(c,vec3(.86,.93,1.),smoothstep(.75,1.5,h));
      float b=e*n*pow(max(dop,.12),2.6)*h*(1.1+feed*.7);return vec4(c*b*1.5,clamp(e*n*1.05,0.,.94));}
    void main(){vec3 p=cp,v=normalize(d);vec3 col=vec3(0.);float a=1.;vec3 hv=cross(p,v);float h2=dot(hv,hv);bool in_=false;
      float b=dot(p,v);if(b<0.&&length(p)>16.){float s=max(0.,-b-sqrt(max(0.,256.-max(0.,dot(p,p)-b*b))));p+=v*s;}
      for(int i=0;i<130;i++){float r=length(p);if(r<1.){in_=true;break;}if(r>17.&&dot(p,v)>0.)break;
        float s=clamp((r-.85)*.16,.035,1.1);vec3 v2=v-1.5*h2*p/pow(r,5.)*s;vec3 q=p+v2*s;
        if(p.y*q.y<0.){vec3 x=mix(p,q,p.y/(p.y-q.y));vec4 k=disc(x,normalize(v2));col+=k.rgb*a;a*=1.-k.a;}
        if(jet>0.){float rr=length(q.xz);float y=abs(q.y);float w=.16+y*.1;col+=vec3(.42,.62,1.)*exp(-rr*rr/(w*w))*jet*.05*s/(.3+w)*smoothstep(.8,2.,y)*exp(-y*.09)*a*(.6+.8*vn(vec3(q.x*2.,y*1.4-time*4.,q.z*2.)));}
        p=q;v=v2;if(a<.03)break;}
      if(!in_)col+=sky(normalize(v))*a*1.15;
      float m=max(max(col.r,col.g),col.b)+1e-4;col*=(1.-exp(-m*1.05))/m;col+=vec3(.16)*smoothstep(1.4,4.5,m);gl_FragColor=vec4(col,1.);}` });
}

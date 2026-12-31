// Flying down: one patch of ground follows the ship, from orbit to just above the surface.
// The shape comes from real height maps. Hills smaller than the maps can show are filled in with noise.
// The same height code runs here and on the graphics card, so the ship never hits a hill it cannot see.
"use strict";
REALMS.land = { name: "Landing", sub: "", tint: "#9fe3ff", lab: true, scale: "", sky: [[.02,.03,.06],[.07,.09,.17],[.10,.07,.16]] };

const NT = 64, NC = 16; // a 3D block of noise, 16 bumps wide, that repeats
let NDATA = null, NTEX = null, CDATA = null, CTEX = null;
function initNoise() {
  if (NTEX) return; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, L = Float32Array.from({ length: NC ** 3 }, () => r() * 2 - 1), at = (i, j, k) => L[((k & 15) << 8) | ((j & 15) << 4) | (i & 15)];
  NDATA = new Float32Array(NT ** 3 * 4); const half = new Uint16Array(NDATA.length), q = NC / NT, f = t => t * t * t * (t * (t * 6 - 15) + 10), g = t => 30 * t * t * (t - 1) * (t - 1);
  for (let k = 0, o = 0; k < NT; k++) for (let j = 0; j < NT; j++) for (let i = 0; i < NT; i++, o += 4) {
    const X = i * q, Y = j * q, Z = k * q, a = X | 0, b = Y | 0, c = Z | 0, x = X - a, y = Y - b, z = Z - c, u = f(x), v = f(y), w = f(z);
    const A = at(a,b,c), B = at(a+1,b,c), C = at(a,b+1,c), D = at(a+1,b+1,c), E = at(a,b,c+1), F = at(a+1,b,c+1), G = at(a,b+1,c+1), H = at(a+1,b+1,c+1);
    const k1 = B-A, k2 = C-A, k3 = E-A, k4 = A-B-C+D, k5 = A-C-E+G, k6 = A-B-E+F, k7 = -A+B+C-D+E-F-G+H;
    NDATA[o] = A + k1*u + k2*v + k3*w + k4*u*v + k5*v*w + k6*w*u + k7*u*v*w; NDATA[o+1] = g(x) * (k1 + k4*v + k6*w + k7*v*w); NDATA[o+2] = g(y) * (k2 + k5*w + k4*u + k7*w*u); NDATA[o+3] = g(z) * (k3 + k6*u + k5*v + k7*u*v);
  }
  for (let i = 0; i < half.length; i++) half[i] = THREE.DataUtils.toHalfFloat(NDATA[i]);
  NTEX = new THREE.Data3DTexture(half, NT, NT, NT); Object.assign(NTEX, { format: THREE.RGBAFormat, type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, wrapR: THREE.RepeatWrapping, unpackAlignment: 1, needsUpdate: true });
  CDATA = new Uint8Array(32 ** 3 * 4); for (let i = 0; i < CDATA.length; i++) CDATA[i] = r() * 256; // where craters go
  CTEX = new THREE.Data3DTexture(CDATA, 32, 32, 32); Object.assign(CTEX, { format: THREE.RGBAFormat, type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, unpackAlignment: 1, needsUpdate: true });
}
const NO = [0, 0, 0, 0];
function noiseJS(x, y, z, out) { // the same blend the graphics card does
  const m = NT - 1, k = NT / NC; x *= k; y *= k; z *= k; const i = Math.floor(x), j = Math.floor(y), l = Math.floor(z), u = x - i, v = y - j, w = z - l; out[0] = out[1] = out[2] = out[3] = 0;
  for (let c = 0; c < 8; c++) { const f = (c & 1 ? u : 1 - u) * (c & 2 ? v : 1 - v) * (c & 4 ? w : 1 - w), o = ((((l + (c >> 2)) & m) * NT + ((j + (c >> 1 & 1)) & m)) * NT + ((i + (c & 1)) & m)) * 4; out[0] += f * NDATA[o]; out[1] += f * NDATA[o + 1]; out[2] += f * NDATA[o + 2]; out[3] += f * NDATA[o + 3]; } return out;
}

const TERRAIN = `
precision highp float;precision highp sampler3D;
uniform sampler2D dem,pat;uniform sampler3D nse,crt;uniform vec3 pC,pE,pN;uniform float R,pOn,pS,Lp,L0,amp,flatK,crat,pits,cracks,lakes,hasDem,sea,tm,gas;
vec2 uvOf(vec3 d){return vec2(atan(d.y,d.x)/6.2831853+.5,asin(clamp(d.z,-1.,1.))/3.14159265+.5);}
struct Ter{float h;vec3 g;float v;float line;float w;};
Ter terrain(vec3 d,float fp){Ter o;o.h=0.;o.g=vec3(0.);o.v=0.;o.line=0.;o.w=0.;
  if(hasDem>.5){vec4 a=textureLod(dem,uvOf(d),0.);vec3 e=normalize(vec3(-d.y,d.x,1e-9)),n=cross(d,e);o.h=a.x;o.g=e*a.y+n*a.z;}
  if(pOn>.5&&dot(d,pC)>0.){vec2 q=vec2(dot(d,pE),dot(d,pN))*R/pS;float m=max(abs(q.x),abs(q.y));if(m<.5){o.w=smoothstep(.5,.38,m)*pOn;vec4 a=textureLod(pat,q+.5,0.);o.h=mix(o.h,a.x,o.w);o.g=mix(o.g,pE*a.y+pN*a.z,o.w);}}
  float ro=mix(flatK,1.,smoothstep(.003,.06,length(o.g))),L=L0,a=amp;
  for(int i=0;i<13;i++){float f=smoothstep(2.,5.,L/fp);if(f<=0.)break;f*=mix(1.-o.w,1.,smoothstep(Lp*1.6,Lp*.8,L));if(f>0.){vec3 p=d*(R/L)+float(i)*3.7;if(gas>.5)p=p*vec3(1.,1.,2.2)+vec3(tm*.02*float(i+1),0.,0.);vec4 s=texture(nse,p/16.);
      if(cracks>0.&&i<4){float k=abs(s.x),r=smoothstep(.09,.0,k);o.line=max(o.line,r*f*cracks);float b=.25*a*cracks;o.h+=b*r*f;if(k<.09)o.g-=b*f*sign(s.x)*s.yzw/L/.09;}
      o.h+=a*ro*f*s.x;o.g+=a*ro*f*s.yzw/L;o.v+=s.x*f*pow(.8,float(i));}
    L/=2.03;a*=.5;}
  if(crat>0.||pits>0.){float M=L0*1.4;for(int i=0;i<7;i++){float f=smoothstep(3.,8.,M/fp);if(f<=0.)break;f*=mix(1.-o.w,1.,smoothstep(Lp*3.,Lp*1.5,M));vec3 p=d*(R/M)+float(i)*11.3;vec3 c=floor(p);vec4 z=texelFetch(crt,ivec3(c)&31,0);
      if(z.w<.62&&f>0.){float r=.13+.17*z.w/.62;vec3 q=p-c-.5-(z.xyz-.5)*.36;float l=length(q),x=l/r;if(x<1.9){float D=r*M*2.,dep=.2*D/(1.+D/14.)*(pits>0.?pits*.5:crat)*f;
        float e=exp(-pow((x-1.)/.2,2.)),y,gx;if(x<1.){float x4=x*x*x*x;y=x4-1.+.25*e;gx=4.*x*x*x-.25*e*2.*(x-1.)/.04;}else{y=.25*e;gx=-.25*e*2.*(x-1.)/.04;}
        o.h+=dep*y;o.g+=dep*gx*q/max(l,1e-4)/(r*M);if(pits>0.)o.line=max(o.line,smoothstep(.8,.5,x));else o.v+=.5*e*f*step(.4,z.x);}}M/=2.3;}}
  if(lakes>0.){float q=smoothstep(.80,.88,abs(d.z));o.h+=.7-1.05*q;}
  return o;}`;
const AIR = `
uniform vec3 zen,hor,sunL;uniform float H,fogB,skyB,agl,day,Rk;uniform vec3 deckC;uniform float inC;
float airTo(float ha,float hb,float dist){if(H<=0.)return 0.;float a=exp(-max(ha,0.)/H),b=exp(-max(hb,0.)/H),dh=hb-ha;return fogB*dist*(abs(dh)<.01*H?a:H*(a-b)/dh);}
float skyT(float y){if(H<=0.)return 0.;float e=sqrt(2.*H/(3.1416*Rk)),a=exp(-agl/H)*H/(abs(y)+e);if(y>=0.)return skyB*a;float hm=max((Rk+agl)*sqrt(max(0.,1.-y*y))-Rk,0.);return skyB*max(0.,2.*exp(-hm/H)*H/e-a);}
vec3 airCol(vec3 v,float T){float s=max(0.,dot(v,sunL));vec3 c=mix(zen,hor,pow(1.-clamp(abs(v.y),0.,1.),4.)*.85+.15*T);return (c+vec3(1.,.85,.6)*(pow(s,60.)*.35+pow(s,8.)*.12))*day;}`;
const GRIDV = `uniform vec3 C,E,N;uniform float az,spread,s0,s1,ex;attribute vec2 g;
  vec3 dirAt(out float th,out float sa,out float ca){float s=g.x<=0.?0.:s0*pow(s1/s0,(g.x-.01)/.99);float a=az+spread*g.y;th=s/R;sa=sin(a);ca=cos(a);return normalize(C*cos(th)+(E*sa+N*ca)*sin(th));}
  vec3 posAt(float th,float sa,float ca,float h){float q=sin(th*.5);return vec3(sa*sin(th)*(R+h),h*cos(th)-2.*R*q*q,-ca*sin(th)*(R+h));}`;

function groundMat() {
  const u = {}; for (const k of ["dem","pat","nse","crt","map"]) u[k] = { value: null }; for (const k of ["pC","pE","pN","C","E","N","sunW","sunL"]) u[k] = { value: V3() }; for (const k of ["zen","hor","deckC","rock","tint","liq"]) u[k] = { value: V3(1, 1, 1) };
  for (const k of "R Rk pOn pS Lp L0 amp flatK crat pits cracks lakes hasDem sea tm gas az spread s0 s1 ex H fogB skyB agl day pxA gain desat earth inC spec".split(" ")) u[k] = { value: 0 };
  const g = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u,
    vertexShader: TERRAIN + GRIDV + `out vec3 vd,vp;out float vh;void main(){float th,sa,ca;vec3 d=dirAt(th,sa,ca);float s=th*R;Ter t=terrain(d,max(s*log(s1/s0)/250.,s*spread/150.)+s0*.02);float h=max(t.h,sea);vd=d;vh=h;vec3 p=posAt(th,sa,ca,h*ex);vp=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: TERRAIN + AIR + `uniform sampler2D map;uniform vec3 C,E,N,sunW,rock,tint,liq;uniform float ex,pxA,gain,desat,earth,spec;in vec3 vd,vp;in float vh;out vec4 outC;
    void main(){vec3 d=normalize(vd),V=vp-cameraPosition;float dist=length(V);V/=dist;float fp=max(dist*pxA/max(.18,abs(V.y)),1e-4)*.8;Ter t=terrain(d,fp);
      vec2 uv=uvOf(d);float lod=clamp(log2(fp/(6.2831853*R/float(textureSize(map,0).x))),0.,6.);vec3 c=textureLod(map,uv,lod).rgb;c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),desat)*tint*gain;
      vec3 g=t.g-d*dot(t.g,d);float slope=length(g),lat=abs(d.z);bool wet=t.h<=sea;float near=smoothstep(9.,.6,fp);
      vec3 n=normalize(d-g*ex);float nl=dot(n,sunW);
      if(wet){float dp=sea-t.h;vec3 deep=liq*.55,sh=liq*1.3+vec3(.0,.05,.045)*earth;c=mix(sh,deep,1.-exp(-dp*5.));vec4 w1=texture(nse,(d*R/1.7+vec3(tm*.05,0.,tm*.04))/16.),w2=texture(nse,(d*R/.45-vec3(0.,tm*.09,0.))/16.);
        vec3 wn=normalize(d+(w1.yzw*.010+w2.yzw*.014)*smoothstep(1.5,.05,fp));nl=dot(wn,sunW);vec3 Vw=E*V.x+C*V.y-N*V.z;float fr=pow(1.-max(0.,-dot(wn,Vw)),5.);vec3 rf=reflect(Vw,wn);
        c=mix(c,hor*day,fr*.6*step(.001,H))*1.05;c+=vec3(1.,.93,.75)*pow(max(0.,dot(rf,sunW)),140.)*.9*spec;if(earth>.5){float ice=smoothstep(.955,.985,lat+t.v*.012);c=mix(c,vec3(.86,.92,.97),ice);c=mix(c,vec3(.9,.95,.95),smoothstep(.012,.0,dp)*near*.5);}}
      else{float hs=t.h-(earth>.5?0.:0.);c*=1.+(gas>.5?.5:.30)*t.v*mix(.35,1.,near);c=mix(c,rock*(.8+.4*t.v),smoothstep(.28,.8,slope)*.75*(gas>.5?0.:1.));
        if(gas>.5)c=min(c,vec3(.74,.70,.64));if(earth>.5){float l2=lat*lat,line=6.3-3.*l2-4.*l2*l2;float sn=smoothstep(line-.5,line+.5,hs+t.v*.35-slope*.7);c=mix(c,vec3(.93,.95,.98),sn);float grn=smoothstep(.0,.06,c.g-max(c.r*.98,c.b));c*=1.-grn*near*.35*smoothstep(-.1,.5,texture(nse,d*R/.18/16.).x);}
        if(cracks>0.)c=mix(c,vec3(.50,.30,.20),t.line*.5);if(pits>0.)c=mix(c,vec3(.12,.07,.05),t.line*.85);if(gas>.5)c=mix(c,deckC*(.75+.5*t.v*.5),inC);}
      vec3 amb=mix(vec3(.10),zen*.45+.14,step(.001,H))*day;vec3 q=c*(vec3(1.,.95,.88)*max(0.,nl)*1.35*day+amb);if(pits>0.)q+=vec3(1.,.35,.06)*smoothstep(.75,1.,t.line)*smoothstep(.1,.5,texture(nse,d*R/6./16.).x)*1.3;
      float T=1.-exp(-airTo(agl,vh,dist));q=mix(q,airCol(normalize(vec3(V.x,min(V.y,0.)*.15,V.z)),1.),T);outC=vec4(q,1.);}` });
  const deck = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...u, dh: { value: 0 }, cov: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: "precision highp float;uniform float R,dh;" + GRIDV + `out vec3 vd,vp;void main(){float th,sa,ca;vd=dirAt(th,sa,ca);vp=posAt(th,sa,ca,dh);gl_Position=projectionMatrix*viewMatrix*vec4(vp,1.);}`,
    fragmentShader: "precision highp float;precision highp sampler3D;uniform sampler3D nse;uniform float R,tm;" + AIR + `uniform vec3 sunW;uniform float cov,ex,dh,pxA;in vec3 vd,vp;out vec4 outC;
    float dens(vec3 d,float fp){float s=0.,a=.5,L=900.*min(1.,R/3000.);vec3 m=vec3(tm*.004,tm*.003,0.);for(int i=0;i<9;i++){float f=smoothstep(1.5,4.,L/fp);if(f<=0.)break;s+=a*f*texture(nse,(d*R/L+m*float(i+1)+float(i)*5.1)/16.).x;L/=2.1;a*=.62;}return s;}
    void main(){vec3 d=normalize(vd),V=vp-cameraPosition;float dist=length(V);V/=dist;float fp=dist*pxA/max(.2,abs(V.y));float a=dens(d,fp),b=dens(normalize(d+sunW*max(fp*3.,12.)/R),fp);
      float al=cov>.99?1.:smoothstep(.06,.30,a+(cov-.5));float lit=clamp(.80+(a-b)*1.2,.42,1.02);vec3 c=deckC*lit*mix(.75,1.,step(dh,cameraPosition.y))*day;float T=1.-exp(-airTo(agl,dh/ex,dist)*.7);c=mix(c,airCol(V,1.),T);
      al*=smoothstep(.0,.35,dist/max(dh*.6,.1));al*=mix(1.,.0,cov>.99?0.:smoothstep(.5,1.,T));outC=vec4(c,al);}` });
  const sky = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...u, st: { value: null }, rad: { value: .0047 } }, side: THREE.BackSide, depthWrite: false, depthTest: false,
    vertexShader: "out vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}",
    fragmentShader: "precision highp float;" + AIR + `uniform sampler2D st;uniform float rad;in vec3 d;out vec4 o;void main(){vec3 v=normalize(d);vec2 u=vec2(atan(v.z,v.x)/6.28318+.5,asin(clamp(v.y,-1.,1.))/3.14159+.5);vec3 s=textureLod(st,u,0.).rgb*.8;float a=acos(clamp(dot(v,sunL),-1.,1.));
      float T=1.-exp(-skyT(v.y));vec3 c=mix(s,airCol(v,T),T);float vis=mix(1.,.0,smoothstep(.85,1.,T));c+=vec3(1.,.96,.86)*vis*(smoothstep(rad*1.25,rad,a)*2.+exp(-a/rad*.35)*.5+exp(-a*9.)*.16);o=vec4(c,1.);}` });
  return { u, g, deck, sky };
}
function polarGrid(n, m) { // rings around the point below the ship, closer together near it
  const g = new Float32Array((n + 1) * (m + 1) * 2), ix = new Uint32Array(n * m * 6); let o = 0; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { g[o++] = i ? .01 + .99 * (i - 1) / (n - 1) : 0; g[o++] = j / m * 2 - 1; }
  o = 0; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; ix[o++] = a; ix[o++] = a + 1; ix[o++] = b; ix[o++] = a + 1; ix[o++] = b + 1; ix[o++] = b; }
  const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.BufferAttribute(new Float32Array(g.length / 2 * 3), 3)); q.setAttribute("g", new THREE.BufferAttribute(g, 2)); q.setIndex(new THREE.BufferAttribute(ix, 1)); return q;
}

// Height maps are pictures: red and green together hold the height in meters, plus 15,000
const DEMS = {};
function loadDem(name, km, wrap) { // km = [east, north] size of one pixel, or a function of the row
  return DEMS[name] || (DEMS[name] = new Promise((ok, no) => { const im = new Image(); im.onload = () => {
    const w = im.width, h = im.height, c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0); const p = g.getImageData(0, 0, w, h).data, a = new Float32Array(w * h), half = new Uint16Array(w * h * 4), D = new Float32Array(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = ((h - 1 - y) * w + x) * 4; a[y * w + x] = (p[o] * 256 + p[o + 1] - 15000) / 1000; } // row 0 is south
    for (let y = 0; y < h; y++) { const s = km(y), n = Math.min(h - 1, y + 1), b = Math.max(0, y - 1); for (let x = 0; x < w; x++) { const l = wrap ? (x + w - 1) % w : Math.max(0, x - 1), r = wrap ? (x + 1) % w : Math.min(w - 1, x + 1), o = (y * w + x) * 4; D[o] = a[y * w + x]; D[o + 1] = (a[y * w + r] - a[y * w + l]) / (2 * s[0]); D[o + 2] = (a[n * w + x] - a[b * w + x]) / ((n - b) * s[1]); } }
    for (let i = 0; i < half.length; i++) half[i] = THREE.DataUtils.toHalfFloat(D[i]); const t = new THREE.DataTexture(half, w, h, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.needsUpdate = true; ok({ D, w, h, t, wrap });
  }; im.onerror = () => { delete DEMS[name]; no(new Error("map " + name)); }; im.src = `dem/${name}.png`; }));
}
function sampleDem(m, u, v, out) { let x = u * m.w - .5, y = clamp(v * m.h - .5, 0, m.h - 1.001); if (!m.wrap) x = clamp(x, 0, m.w - 1.001); const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, X = k => ((k % m.w) + m.w) % m.w; for (let c = 0; c < 3; c++) { const g = (p, q) => m.D[(q * m.w + X(p)) * 4 + c]; out[c] = (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; } return out; }
const geo = (lat, lon) => { const a = lat * Math.PI / 180, o = lon * Math.PI / 180; return V3(Math.cos(a) * Math.cos(o), Math.cos(a) * Math.sin(o), Math.sin(a)); };
const frameAt = C => { const E = V3(-C.y, C.x, 0); if (E.lengthSq() < 1e-9) E.set(0, 1, 0); E.normalize(); return [E, V3().crossVectors(C, E)]; };

BUILD.land = () => {
  initNoise(); const p = place("land", { dist: 1, pitch: 0, yaw: 0, max: 1 }), M = groundMat(), geoG = polarGrid(260, 300), geoD = polarGrid(70, 120), u = M.u; p.objs.length = 0;
  const G = new THREE.Mesh(geoG, M.g), D = new THREE.Mesh(geoD, M.deck), K = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), M.sky); M.g.side = THREE.DoubleSide; for (const m of [G, D, K]) m.frustumCulled = false; K.renderOrder = -9; D.renderOrder = 5; p.scene.add(K, G, D);
  const blank = new THREE.DataTexture(new Uint16Array(4), 1, 1, THREE.RGBAFormat, THREE.HalfFloatType); blank.needsUpdate = true; u.nse.value = NTEX; u.crt.value = CTEX; u.dem.value = u.pat.value = blank;
  Object.assign(p, { C: V3(1, 0, 0), F: V3(0, 0, 1), agl: 1, gAgl: 1, look: 0, gLook: 0, gTurn: 0, glide: true, layer: 0, auto: false, ground: 0, ex: 1, id: "land", M, body: null, patch: null, demJ: null });

  p.set = id => { // get a world ready
    const w = p.w = WORLDS[id]; p.world = id; p.layer = 0; p.demJ = p.patch = null; p.site = null; u.dem.value = u.pat.value = blank; u.pOn.value = 0; u.map.value = T[w.map || id]; T[w.map || id].wrapS = THREE.RepeatWrapping;
    const set = { R: w.R, Rk: w.R, L0: w.L0, amp: w.amp, flatK: w.flat, crat: w.crat || 0, pits: w.pits || 0, cracks: w.cracks || 0, lakes: w.lakes || 0, hasDem: 0, sea: w.sea ?? -99, gas: w.gas ? 1 : 0, H: w.H || 0, fogB: w.fog || 0, skyB: w.sky || 0, gain: w.gain, desat: w.desat || 0, earth: id === "earth" ? 1 : 0, day: w.dim || 1, spec: id === "titan" ? .25 : 1, Lp: 0, inC: 0 }; for (const k in set) u[k].value = set[k];
    const c3 = (k, h) => { const c = col(h); u[k].value.set(c.r, c.g, c.b); }; c3("zen", w.zen || "#000"); c3("hor", w.hor || "#000"); c3("rock", w.rock || "#888"); c3("liq", w.liquid || "#0d3f73"); c3("deckC", w.gas ? w.gas[0][4] : w.deck ? w.deck[2] : "#fff"); u.tint.value.set(...(w.tint || [1, 1, 1]));
    D.visible = !!w.deck; M.deck.uniforms.cov.value = w.deck ? w.deck[1] : 0; if (p.body) { p.scene.remove(p.body); p.body = null; } if (w.body) { const [b, deg] = w.body; p.body = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), planetMat(T[b], { ...(TWEAK[b] || {}), night: b === "earth" ? T.night : null, atm: b === "earth" ? "#6fb7ff" : "#e8c9a5" })); p.body.deg = deg; p.body.renderOrder = -5; p.body.material.depthWrite = false; p.scene.add(p.body); }
    M.sky.uniforms.st.value = p.tex; M.sky.uniforms.rad.value = .0047 / ({ mercury: .387, venus: .72, earth: 1, moon: 1, mars: 1.52, pluto: 12 }[id] || 5);
    if (w.dem) loadDem(id, y => { const f = Math.max(.03, Math.cos((y + .5) / 512 * Math.PI - Math.PI / 2)), k = Math.PI * w.R / 512; return [k * f, k]; }, true).then(m => { if (p.world === id) { p.demJ = m; u.dem.value = m.t; u.hasDem.value = 1; } }, () => toast("Part of the height map did not load", "The hills here are only a guess"));
  };
  p.goSite = (i, fly) => { const s = p.w.sites[i], S0 = geo(s[2], s[3]), [E0, N0] = frameAt(S0), dir = N0.clone().multiplyScalar(.85).addScaledVector(E0, .5).normalize(), back = (s[4] ? s[4] * (s[6] || .2) : p.w.gas ? 0 : 40) / p.w.R, C = S0.clone().multiplyScalar(Math.cos(back)).addScaledVector(dir, -Math.sin(back)); p.siteI = i; if (fly) { p.jump = { a: p.C.clone(), b: C, f: dir, t: 0 }; p.auto = false; p.kept = 0; p.aim = false; } else { p.C.copy(C); p.F.copy(dir); } p.usePatch(s); };
  p.usePatch = s => { if (p.site === s) return; p.site = s; p.patch = null; p.wantP = 0; if (!s || !s[0]) { return; } const w = p.world; loadDem(s[0], () => [s[4] / 384, s[4] / 384], false).then(m => { if (p.world !== w || p.site !== s) return; const C = geo(s[2], s[3]), [E, N] = frameAt(C); p.patch = { m, C, E, N, S: s[4] }; u.pat.value = m.t; u.pC.value.copy(C); u.pE.value.copy(E); u.pN.value.copy(N); u.pS.value = s[4]; u.Lp.value = s[4] / 384 * 3; u.pOn.value = 1; }, () => {}); };
  const q3 = [0, 0, 0], q4 = [0, 0, 0, 0];
  p.height = (d, fp) => { // must match terrain() in the shader
    const w = p.w, R = w.R; let h = 0, gx = 0, gy = 0, gz = 0, W = 0; const sm = (a, b, x) => smooth((x - a) / (b - a));
    if (p.demJ) { sampleDem(p.demJ, Math.atan2(d.y, d.x) / 6.2831853 + .5, Math.asin(clamp(d.z, -1, 1)) / Math.PI + .5, q3); const [E, N] = frameAt(d); h = q3[0]; gx = E.x * q3[1] + N.x * q3[2]; gy = E.y * q3[1] + N.y * q3[2]; gz = E.z * q3[1] + N.z * q3[2]; }
    const P = p.patch; if (P && d.dot(P.C) > 0) { const x = d.dot(P.E) * R / P.S, y = d.dot(P.N) * R / P.S, m = Math.max(Math.abs(x), Math.abs(y)); if (m < .5) { W = sm(.5, .38, m); sampleDem(P.m, x + .5, y + .5, q3); h = lerp(h, q3[0], W); const k = [q3[1], q3[2]]; gx = lerp(gx, P.E.x * k[0] + P.N.x * k[1], W); gy = lerp(gy, P.E.y * k[0] + P.N.y * k[1], W); gz = lerp(gz, P.E.z * k[0] + P.N.z * k[1], W); } }
    const Lp = u.Lp.value, ro = lerp(w.flat, 1, sm(.003, .06, Math.hypot(gx, gy, gz))); let L = w.L0, a = w.amp;
    for (let i = 0; i < 13; i++) { let f = sm(2, 5, L / fp); if (f <= 0) break; if (Lp) f *= lerp(1 - W, 1, sm(Lp * 1.6, Lp * .8, L)); if (f > 0) { const k = R / L, o = i * 3.7; let x = d.x * k + o, y = d.y * k + o, z = d.z * k + o; if (w.gas) { x += U.time.value * .02 * (i + 1); z *= 2.2; } noiseJS(x, y, z, q4); if (w.cracks && i < 4) h += .25 * a * w.cracks * sm(.09, 0, Math.abs(q4[0])) * f; h += a * ro * f * q4[0]; } L /= 2.03; a *= .5; }
    if (w.crat || w.pits) { let Q = w.L0 * 1.4; for (let i = 0; i < 7; i++) { let f = sm(3, 8, Q / fp); if (f <= 0) break; if (Lp) f *= lerp(1 - W, 1, sm(Lp * 3, Lp * 1.5, Q)); const k = R / Q, o = i * 11.3, x = d.x * k + o, y = d.y * k + o, z = d.z * k + o, a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), t = (((c & 31) * 32 + (b & 31)) * 32 + (a & 31)) * 4, zw = CDATA[t + 3] / 255;
      if (zw < .62) { const r = .13 + .17 * zw / .62, l = Math.hypot(x - a - .5 - (CDATA[t] / 255 - .5) * .36, y - b - .5 - (CDATA[t + 1] / 255 - .5) * .36, z - c - .5 - (CDATA[t + 2] / 255 - .5) * .36), e = l / r; if (e < 1.9) { const D = r * Q * 2, dep = .2 * D / (1 + D / 14) * (w.pits ? w.pits * .5 : w.crat) * f, rim = .25 * Math.exp(-(((e - 1) / .2) ** 2)); h += dep * (e < 1 ? e ** 4 - 1 + rim : rim); } } Q /= 2.3; } }
    if (w.lakes) h += .7 - 1.05 * sm(.80, .88, Math.abs(d.z)); return h;
  };
  p.surf = d => Math.max(p.height(d, .15), u.sea.value);
  p.minA = () => p.w.gas ? 30 : p.w.R < 2000 ? .9 : 1.2; p.maxA = () => p.w.R * 2.4;

  p.fly = dt => {
    const w = p.w; if (!w) return; if (p.held) { p.auto = false; p.gAgl *= Math.exp(p.held * dt * 1.15); }
    if (p.auto) { const low = w.gas ? 260 : clamp((p.site && p.site[4] || 280) * .07, 8, 34); p.gAgl = Math.max(low, p.gAgl * Math.exp(-dt * .42)); if (p.gAgl <= low * 1.01) p.auto = false; }
    if (w.gas && p.gAgl < p.minA() * .999 && p.agl < p.minA() * 1.6 && !p.sink) deeper(1); p.gAgl = clamp(p.gAgl, p.minA(), p.maxA()); p.agl *= Math.pow(p.gAgl / p.agl, 1 - Math.exp(-dt * (p.drag ? 4.5 : 2.4))); const agl = p.agl;
    if (p.jump) { const j = p.jump; j.t += dt / 3.2; const k = smooth(j.t), an = j.a.angleTo(j.b); if (an > 1e-6) p.C.copy(j.a).multiplyScalar(Math.sin((1 - k) * an)).addScaledVector(j.b, Math.sin(k * an)).normalize(); const up = w.R * Math.min(1.2, an) * Math.sin(Math.PI * clamp(j.t, 0, 1)); if (j.t < .75) p.gAgl = Math.max(p.gAgl, up * .8 + 2); p.F.lerp(j.f, Math.min(1, dt * 2)); if (j.t >= 1) { p.jump = null; p.F.copy(j.f); p.auto = !p.kept; if (p.kept) { p.gAgl = p.kept; p.kept = 0; } } }
    let [E, N] = frameAt(p.C); p.F.addScaledVector(p.C, -p.F.dot(p.C)).normalize(); const Rt = V3().crossVectors(p.F, p.C), turn = p.gTurn * Math.min(1, dt * 5); p.gTurn -= turn; p.F.addScaledVector(Rt, Math.tan(turn)).normalize();
    if (p.glide && !p.jump && !p.auto) { const a = Math.min(agl * .16, w.R * .03) * dt / w.R; const c = p.C.clone(); p.C.multiplyScalar(Math.cos(a)).addScaledVector(p.F, Math.sin(a)).normalize(); p.F.multiplyScalar(Math.cos(a)).addScaledVector(c, -Math.sin(a)); [E, N] = frameAt(p.C); }
    if (!p.jump && (p.chk = (p.chk || 0) + dt) > 1) { p.chk = 0; const s = w.sites.find(s => s[4] && p.C.angleTo(geo(s[2], s[3])) * w.R < s[4] * .7); if (s && s !== p.site) p.usePatch(s); }
    const want = w.gas ? 1 : clamp(1.35 * Math.pow(Math.max(1, agl / 6), .36), 1.35, clamp(w.R / 550, 4.5, 11)); p.ex = p.ex + (want - p.ex) * Math.min(1, dt * 3); const ex = p.ex, az = Math.atan2(p.F.dot(E), p.F.dot(N));
    let g = p.surf(p.C); for (const k of [.6, 1.4]) { const c = p.C.clone().addScaledVector(p.F, agl * k / w.R).normalize(); g = Math.max(g, p.surf(c) - agl * k * .25 / ex); } if (p.snap || !Number.isFinite(p.gSm)) { p.gSm = g; p.snap = false; } p.gSm += (g - p.gSm) * Math.min(1, dt * (g > p.gSm ? 5 : 1.6)); p.ground = p.surf(p.C);
    const y = Math.max(p.gSm * ex + agl, p.ground * ex + agl * .45), hz = Math.acos(w.R / (w.R + Math.max(y, .01))), hi = Math.acos(w.R / (w.R + (w.gas ? 40 : 9 * ex))), t = clamp(Math.log10(agl / (w.R * .004)) / 2.1, 0, 1), base = lerp(-.24, -1.5, smooth(t)); p.look += (p.gLook - p.look) * Math.min(1, dt * 5); const pit = clamp(base + p.look, -1.54, .5);
    const cd = w.deck ? w.deck[0] * ex * (p.world === "earth" ? 1.2 : 1) : 0; camera.position.set(0, y, 0); if (cam.shake > .01) { camera.position.y += rnd(-1, 1) * agl * .003 * cam.shake; cam.shake *= Math.exp(-dt * 1.6); } const cp = Math.cos(pit); camera.up.set(0, 1, 0); if (pit < -1.2) camera.up.set(Math.sin(az), .001, -Math.cos(az)); camera.near = Math.max(.01, agl * .04); camera.far = Math.max(200, 3.2 * (w.R * (hz + hi) + y)); camera.lookAt(Math.sin(az) * cp, y + Math.sin(pit), -Math.cos(az) * cp);
    const phone = W <= 620, open = $("panel").classList.contains("open"); cam.sx += ((open && !phone ? Math.min(180, W * .15) : 0) - cam.sx) * Math.min(1, dt * 4); camera.setViewOffset(W, H, cam.sx, 0, W, H); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
    u.C.value.copy(p.C); u.E.value.copy(E); u.N.value.copy(N); u.az.value = az; u.spread.value = lerp(1.35, Math.PI, smooth((-pit - .3) / .5)); u.s0.value = Math.max(agl * .06, 1e-3); u.s1.value = w.R * Math.min(1.5, hz + hi); u.ex.value = ex; u.agl.value = Math.max(0, p.gSm + agl); u.tm.value = U.time.value; u.pxA.value = 2 * Math.tan(camera.fov * Math.PI / 360) / (H * renderer.getPixelRatio());
    const sa = az + 1.05, se = .62; u.sunL.value.set(Math.sin(p.sunA = p.sunA === undefined ? sa : p.sunA) * Math.cos(se), Math.sin(se), -Math.cos(p.sunA) * Math.cos(se)); const s = u.sunL.value; u.sunW.value.copy(E).multiplyScalar(s.x).addScaledVector(p.C, s.y).addScaledVector(N, -s.z);
    if (w.deck) { M.deck.uniforms.dh.value = cd; } if (p.body) { const b = p.body, f = camera.far * .8, a2 = (p.bodyA ?? (p.bodyA = az - .28)), el = .2; b.position.set(Math.sin(a2) * Math.cos(el), Math.sin(el), -Math.cos(a2) * Math.cos(el)).multiplyScalar(f).add(camera.position); b.scale.setScalar(f * Math.tan(b.deg * Math.PI / 360)); b.rotation.y = U.time.value * .01 + a2; b.material.uniforms.sun.value.copy(s).multiplyScalar(1e7); }
    let fogIn = 0; if (w.deck) { const th = w.deck[1] > .9 ? .16 : .10; fogIn = Math.exp(-(((y - cd) / (cd * th)) ** 2)) * (w.deck[1] > .9 ? 1 : .75 * clamp(Math.abs(Math.log(p.gAgl / agl)) * 8, 0, 1)); } // thin clouds only fill the window while passing through
    if (p.sink) { p.sink.t += dt / 1.6; fogIn = Math.sin(Math.PI * clamp(p.sink.t, 0, 1)) ** .5; if (p.sink.t > .5 && !p.sink.did) { p.sink.did = true; p.layer = p.sink.to; const L = w.gas[p.layer]; const c = col(L[4]); u.deckC.value.set(c.r, c.g, c.b); u.inC.value = p.layer ? .8 : 0; u.day.value = [1, .8, .55][p.layer] * (w.dim || 1); if (p.sink.dir > 0) { p.agl = p.gAgl = 420; } else p.gAgl = Math.max(p.gAgl, 500); toast(L[0], `Pressure: ${L[2]}. Temperature: ${L[3]}`); } if (p.sink.t >= 1) p.sink = null; }
    p.whiteC = p.sink ? w.gas[p.sink.to][4] : w.deck ? w.deck[2] : "#fff"; hud(dt, fogIn);
  };
  const deeper = d => { const w = p.w, to = p.layer + d; if (to > 2) { p.gAgl = 400; cam.shake = calm ? 0 : 1; sfx("rumble"); toast("Too deep! Going back up", "Below here, the heat and pressure would crush any spaceship"); return; } if (to < 0) return; p.sink = { t: 0, to, dir: d }; sfx("warp"); }; p.deeper = deeper;
  p.update = () => {};
  return p;
};

// ---------- getting there and the flight screen ----------
let landFrom = "earth";
function land(o) {
  const id = o.id, w = WORLDS[id]; if (!w || moving || seq) return; landFrom = id; go("land", { land: id });
}
function startLand(id, back) {
  const p = here, w = WORLDS[id], d = SOLAR.find(s => s.id === id); p.set(id); p.goSite(0); p.agl = p.gAgl = calm ? 60 : p.maxA() * .8; p.ex = calm ? 3 : 8; p.look = p.gLook = p.gTurn = 0; p.glide = true; p.auto = !calm; p.jump = p.sink = null; p.drag = p.aim = false; p.kept = 0; p.snap = true; p.held = 0; p.sunA = p.bodyA = undefined; p.seenL = w.air.map(() => 0); p.lastAlt = 1e9; p.water = false;
  $("rName").textContent = w.gas ? `Diving into ${d.name}` : `Flying over ${d.name.replace("The ", "the ")}`; $("rSub").textContent = w.guess ? "No full height map exists yet, so the hills are a guess" : w.gas ? "A world with no ground" : "Real heights, measured from space"; $("fGlide").setAttribute("aria-pressed", "true"); closePanel(); if (back) { p.C.copy(back.C); p.F.copy(back.F); p.auto = p.glide = false; p.agl = p.minA(); p.gAgl = 3; p.ex = 1.4; p.lastAlt = 0; $("fGlide").setAttribute("aria-pressed", "false"); return; } if (W > 620) landPanel();
}
function sites() { if ($("fSites")) $("fSites").innerHTML = here.w.sites.map((s, i) => `<button data-s="${i}" aria-pressed="${here.siteI === i}">${esc(s[1])}</button>`).join(""); if ($("fSites")) $("fSites").querySelectorAll("button").forEach(b => b.onclick = () => { here.goSite(+b.dataset.s, true); W > 620 ? landPanel() : closePanel(); }); }
function landPanel() {
  const w = here.w, s = w.sites[here.siteI], fill = w.fill !== undefined;
  panel(`${w.sites.length > 1 ? '<p class="small">Fly to</p><div class="chips" id="fSites"></div>' : ""}<h2>${esc(s[1])}</h2><p>${esc(s[5])}</p><h3>${w.gas ? "What is down there" : "The ground"}</h3><p>${esc(w.ground)}</p><h3>Water</h3><p>${esc(w.water)}</p>${fill ? `<button class="ghost" id="ocean">${here.water ? "Drain the ocean" : "Bring back the ancient ocean"}</button>` : ""}<h3>Highs and lows</h3><p>${esc(w.relief)}</p>`);
  sites(); if (fill) $("ocean").onclick = () => { here.water = !here.water; here.M.u.sea.value = here.water ? w.fill : -99; const c = col("#1c4a5c"); here.M.u.liq.value.set(c.r, c.g, c.b); if (here.water) toast("Mars with an ocean", "Some scientists think it looked like this. Others are not sure. Fly north to see it."); landPanel(); };
}
const km = x => { const a = Math.abs(x); return a < 1 ? `${Math.round(a * 1000 / 10) * 10} m` : a < 20 ? `${a.toFixed(1)} km` : `${Math.round(a).toLocaleString()} km`; };
function groundKind(p) {
  const w = p.w, id = p.world, h = p.ground, u = Math.atan2(p.C.y, p.C.x) / 6.2831853 + .5, v = .5 - Math.asin(clamp(p.C.z, -1, 1)) / Math.PI; if (w.gas) return w.gas[p.layer][0];
  if (h <= p.M.u.sea.value + .001) return id === "titan" ? "Methane sea" : id === "mars" ? "Ancient ocean" : Math.abs(p.C.z) > .965 ? "Sea ice" : "Ocean";
  const e = p.F.clone().multiplyScalar(2 / w.R), sl = Math.abs(p.surf(p.C.clone().add(e).normalize()) - h) / 2; const c = pick(w.map || id, u, v), [r, g, b] = c, lum = (r + g + b) / 3;
  if (id === "earth") return lum > 185 || h > 6.3 - 3 * p.C.z ** 2 - 4 * p.C.z ** 4 ? "Snow and ice" : sl > .25 ? "Rocky mountains" : g > r * .98 && lum < 95 ? "Forest" : r > 150 ? "Desert" : g > r * .9 && lum < 125 ? "Grass and trees" : "Dry land";
  if (sl > .3) return id === "pluto" ? "Ice mountains" : "Steep cliffs"; return { moon: lum < 105 ? "Old lava plain" : "Bright highlands", mars: lum > 175 ? "Polar ice" : lum < 85 ? "Dark volcanic sand" : "Rusty dust", mercury: "Cratered rock", venus: "Volcanic rock", pluto: lum < 90 ? "Dark red ice" : "Nitrogen ice", io: "Sulfur frost", europa: "Water ice", ganymede: "Ice and rock", callisto: "Dusty ice", titan: "Icy sand" }[id];
}
const PICK = {}; function pick(n, u, v) { let q = PICK[n]; if (!q) { const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(T[n].image, 0, 0, 512, 256); q = PICK[n] = g.getImageData(0, 0, 512, 256).data; } const o = (clamp(v * 256 | 0, 0, 255) * 512 + (u * 512 & 511)) * 4; return [q[o], q[o + 1], q[o + 2]]; }

let hudT = 0;
function hud(dt, fogIn) {
  const p = here, w = p.w, alt = p.gSm + p.agl, white = $("white"); white.style.background = p.whiteC; white.style.opacity = (fogIn * .96).toFixed(3); const falling = p.lastAlt - alt, hot = w.H && !w.gas && p.auto ? clamp(1 - Math.abs(Math.log(alt / (w.H * 9))) / .55, 0, 1) : 0; $("heat").style.opacity = (hot * .85).toFixed(3); if (hot > .5 && !calm) cam.shake = Math.max(cam.shake, .5);
  w.air.forEach((a, i) => { if (!p.jump && p.lastAlt < 1e8 && (p.lastAlt > a[0]) !== (alt > a[0]) && falling > 0 && !p.seenL[i]) { p.seenL[i] = 1; $("layer").innerHTML = `<strong>${esc(a[1])}</strong><span>${esc(a[2])}</span>`; $("layer").classList.add("open"); clearTimeout(hud.t); hud.t = setTimeout(() => $("layer").classList.remove("open"), 5200); sfx("tap"); } }); p.lastAlt = alt;
  if (p.site && p.world === "mars" && p.siteI === 0 && p.agl < 60 && !p.jump) done("land"); hudT += dt; if (hudT < .12) return; hudT = 0;
  $("fAlt").textContent = km(p.agl); $("fAltL").textContent = w.gas ? "above the clouds" : "above the ground"; const sea = p.world === "earth", h = p.ground;
  $("fGround").textContent = w.gas ? w.gas[p.layer][3] : `${km(h)} ${h < 0 ? "low" : "high"}`; $("fGroundL").textContent = w.gas ? "temperature here" : sea ? (h <= 0 ? "at sea level" : "ground above sea level") : "ground, from average level"; if (sea && h <= 0) $("fGround").textContent = `${km(Math.min(0, p.height(p.C, .15)))} deep`; if (sea && h <= 0) $("fGroundL").textContent = "sea floor below you"; if (w.guess) $("fGroundL").textContent = "ground, a guess"; $("fKind").textContent = groundKind(p); $("fKindL").textContent = w.gas ? `Pressure: ${w.gas[p.layer][2]}` : "below you";
  // the gauge on the left: where you are in the air
const g = $("gauge"), s = scaleOf(p); if (p.gaugeW !== p.world) { p.gaugeW = p.world; g.innerHTML = `${w.air.map(a => `<span style="bottom:${s.at(a[0])}%"><b>${esc(a[1])}</b>${km(a[0])}</span>`).join("")}<i id="gNow" role="slider" tabindex="0" aria-orientation="vertical" aria-label="Height" aria-valuemin="0" aria-valuemax="100"><svg viewBox="0 0 24 24"><path d="M8 10l4-4 4 4M8 14l4 4 4-4"/></svg><b id="gTip"></b></i>`; }
  dot(p); profile(p);
}
// the height scale: every step between two marks is the same length, and heights inside a step are spread evenly by ratio
const scaleOf = p => { const air = p.w.air.map(a => a[0]).reverse(), st = [Math.min(p.minA(), air[0] * .6), ...air, p.maxA()], n = st.length - 1; return {
  at(x) { x = clamp(x, st[0], st[n]); let i = 1; while (i < n && x > st[i]) i++; return (i - 1 + Math.log(x / st[i - 1]) / Math.log(st[i] / st[i - 1])) / n * 100; },
  height(q) { q = clamp(q, 0, 1) * n; const i = Math.min(n - 1, Math.floor(q)); return st[i] * Math.pow(st[i + 1] / st[i], q - i); } }; };
function dot(p) { // the red dot shows where you are, or where you are heading right after you move it
  const e = $("gNow"); if (!e || !p.w) return; if (p.aim && !p.drag && (p.auto || p.held || Math.abs(Math.log(p.gAgl / p.agl)) < .03)) p.aim = false; const x = p.aim ? p.gAgl : p.agl, q = scaleOf(p).at(x); e.style.bottom = q + "%"; e.classList.toggle("aim", !!p.aim); e.classList.toggle("tip", !!p.aim || !S.dotUsed); $("gTip").textContent = p.aim ? km(x) : "Drag me"; e.setAttribute("aria-valuenow", Math.round(q)); e.setAttribute("aria-valuetext", km(x));
}
function setHeight(p, x) { p.auto = false; p.held = 0; p.aim = true; p.gAgl = clamp(x, p.minA(), p.maxA()); if (p.jump) p.kept = p.gAgl; if (!S.dotUsed) { S.dotUsed = 1; save(); } dot(p); }
function dotSetup() {
  const g = $("gauge"); let id = null, off = 0; const to = e => { const r = g.getBoundingClientRect(); setHeight(here, scaleOf(here).height((r.bottom - e.clientY - off) / r.height)); };
  g.addEventListener("pointerdown", e => { if (!here.fly || !here.w || here.sink) return; e.preventDefault(); id = e.pointerId; g.setPointerCapture(id); const n = $("gNow"), r = n.getBoundingClientRect(); off = n.contains(e.target) ? r.top + r.height / 2 - e.clientY : 0; here.drag = true; n.focus({ preventScroll: true }); if (!off) to(e); });
  g.addEventListener("pointermove", e => { if (e.pointerId === id && here.fly && !here.sink) to(e); });
  const up = e => { if (e.pointerId !== id) return; id = null; if (R.land) R.land.drag = false; }; g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up);
  g.addEventListener("keydown", e => { const k = { ArrowUp: .04, ArrowDown: -.04, PageUp: .15, PageDown: -.15, Home: -2, End: 2 }[e.key]; if (!k || !here.fly) return; e.preventDefault(); e.stopPropagation(); const s = scaleOf(here); setHeight(here, s.height(s.at(here.gAgl) / 100 + k)); });
}
function profile(p) { // a slice of the ground ahead
  const c = $("prof"), w = p.w; c.hidden = !!w.gas; $("profL").hidden = !!w.gas; if (w.gas) return; const X = c.clientWidth, Y = c.clientHeight, dpr = Math.min(2, devicePixelRatio || 1); if (!X) return; if (c.width !== Math.round(X * dpr)) { c.width = Math.round(X * dpr); c.height = Math.round(Y * dpr); }
  const len = clamp(p.agl * 14, 60, w.R * .8), n = 90, a = []; let lo = 1e9, hi = -1e9, lowSea = p.M.u.sea.value; for (let i = 0; i <= n; i++) { const t = len * i / n / w.R, d = p.C.clone().multiplyScalar(Math.cos(t)).addScaledVector(p.F, Math.sin(t)); const h = p.height(d, len / n); a.push(h); lo = Math.min(lo, h); hi = Math.max(hi, h); } const span = Math.max(hi - lo, .4), g = c.getContext("2d"), yy = h => Y - 4 - (h - lo) / span * (Y - 12); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, X, Y);
  if (lowSea > lo) { g.fillStyle = p.world === "titan" ? "#6b4a22" : "#2f7fc0"; g.fillRect(0, yy(Math.min(lowSea, hi)), X, Y); } g.beginPath(); g.moveTo(0, Y); a.forEach((h, i) => g.lineTo(X * i / n, yy(h))); g.lineTo(X, Y); g.fillStyle = "rgba(255,190,130,.34)"; g.fill(); g.beginPath(); a.forEach((h, i) => g[i ? "lineTo" : "moveTo"](X * i / n, yy(h))); g.strokeStyle = "#ffcf9e"; g.lineWidth = 1.6; g.stroke();
  $("profL").textContent = `Next ${km(len)}: lowest ${lo < 0 ? "−" : ""}${km(lo)}, highest ${hi < 0 ? "−" : ""}${km(hi)}. ${p.ex > 1.3 ? `Hills outside drawn ${p.ex.toFixed(p.ex < 3 ? 1 : 0)}× taller.` : ""}`;
}
function landSetup() {
  dotSetup();
  const hold = (id, v) => { const b = $(id), off = () => { if (R.land) R.land.held = 0; }; b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); R.land.held = v; }; b.onpointerup = b.onpointercancel = b.onblur = off; b.onkeydown = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); R.land.held = v; } }; b.onkeyup = off; b.oncontextmenu = e => e.preventDefault(); };
  hold("fDown", -1); hold("fUp", 1); $("fGlide").onclick = () => { const p = here; p.glide = !p.glide; $("fGlide").setAttribute("aria-pressed", p.glide); $("fGlide").textContent = p.glide ? "Stop" : "Glide"; }; $("fFacts").onclick = () => $("panel").classList.contains("open") ? closePanel() : landPanel(); $("fBack").onclick = leaveLand; $("fIn").onclick = () => lookInside(here.world); $("dLand").onclick = () => focus && land(focus); $("dIn").onclick = () => focus && lookInside(focus.id);
}
function leaveLand() { go("solar", { focus: landFrom }); }
function landZoom(f) { const p = here; if (p.id === "walk") return; p.auto = false; if (f > 1 && p.gAgl >= p.maxA() * .98) { if (++tries > 4) { tries = 0; leaveLand(); } return; } tries = 0; if (f > 1 && p.w.gas && p.layer > 0 && p.gAgl > 900 && !p.sink) return p.deeper(-1); p.gAgl *= f; }

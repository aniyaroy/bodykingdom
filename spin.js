// The 3D body that index.html shows while you spin it. app.js owns the angle, the camera and
// the choice of layers; this file loads spin-body.bin (made by pipeline/spin/bake.mjs), draws
// one picture with WebGL and answers which part is under the pointer. It uses the same map
// units as the flat body, so facing front the two line up.
window.BodySpin=(()=>{
let gl=null,cv=null,prog=null,U={},vao=null,M=[],BY={},META=null,loading=null,pickFb=null,lastKey='';
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 p;layout(location=1) in vec3 n;
uniform vec4 cam;uniform vec4 rot;uniform vec4 age;uniform vec4 yk;uniform vec4 yv;uniform vec4 off;
out vec3 vn;out float vy;
// the age slider, the same bends as wp() in app.js
float sx(float y){float a=mix(age.y,age.z,smoothstep(118.,160.,y));return mix(a,age.w,smoothstep(470.,530.,y));}
float yn(float y){return y<yk.y?yv.x+(y-yk.x)*(yv.y-yv.x)/(yk.y-yk.x):y<yk.z?yv.y+(y-yk.y)*(yv.z-yv.y)/(yk.z-yk.y):yv.z+(y-yk.z)*(yv.w-yv.z)/(yk.w-yk.z);}
void main(){vec3 q=p*rot.w;float k=age.x*sx(q.y);
  float x=(q.x-200.)*k,z=(q.z-rot.z)*k,y=yk.w-(yk.w-yn(q.y))*age.x;
  vec3 r=vec3(x*rot.x+z*rot.y,y,z*rot.x-x*rot.y);
  vn=vec3(n.x*rot.x+n.z*rot.y,-n.y,n.z*rot.x-n.x*rot.y);vy=q.y;
  vec2 c=vec2((200.+r.x-cam.x)*cam.z,(cam.y-r.y)*cam.w);
  gl_Position=vec4((c-off.xy)*off.zw,-r.z/400.,1.);}`;
const FS=`#version 300 es
precision highp float;
in vec3 vn;in float vy;out vec4 o;
uniform vec4 col;uniform vec4 glow;uniform int mode;uniform vec3 gap;
void main(){
  if(mode==9){o=col;return;}
  vec3 n=normalize(vn);if(n.z<0.)n=-n;float edge=1.-n.z;
  float d=clamp(dot(n,normalize(vec3(-.45,.55,.70))),0.,1.);
  vec3 c=col.rgb;float a=col.a;
  if(mode==0){c=mix(c*(.72+.36*d),gap,smoothstep(.55,1.,edge)*.75);}           // simple look
  else if(mode==1){float s=pow(clamp(dot(n,normalize(vec3(-.45,.55,1.70))),0.,1.),24.),t=min(1.,pow(edge,1.6)*.55);
    c=mix(c*(.22+.78*(d*.75+.25)),mix(c,vec3(1.),.35),t)+s*.4;}                // detailed look
  else if(mode==2){a*=pow(edge,2.6);}                                          // glassy skin, brightest at the edge
  else if(mode==3){c*=.7+.55*d;}                                               // the body behind the organs
  c=mix(c,glow.rgb,glow.a*(.35+.65*edge));
  o=vec4(c*a,a);}`;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);

async function unpack(url){
  const r=await fetch(url);if(!r.ok)throw Error('no 3D body');
  const b=new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const hl=new DataView(b.buffer).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(b.subarray(4,4+hl))),n=(b.length-4-hl)/2,lo=b.subarray(4+hl,4+hl+n),hi=b.subarray(4+hl+n);
  const nv=head.meshes.reduce((s,m)=>s+m.n,0),nt=head.meshes.reduce((s,m)=>s+m.t,0),P=new Int16Array(nv*4),I=new Uint32Array(nt);let o=0;
  for(let c=0;c<3;c++){let v=0;for(const m of head.meshes){m.v0=v;for(let i=0,p=0;i<m.n;i++,v++){const w=lo[o]|hi[o++]<<8;p=(p+((w>>>1)^-(w&1)))<<16>>16;P[v*4+c]=p}}}
  let t=0;for(const m of head.meshes){m.i0=t;let next=0;for(let i=0;i<m.t;i++,t++){const w=lo[o]|hi[o++]<<8;I[t]=m.v0+next-w;if(!w)next++}}
  // smooth normals from the triangles
  const N=new Float32Array(nv*3),B=new Int8Array(nv*4);
  for(let i=0;i<nt;i+=3){const a=I[i]*4,b=I[i+1]*4,c=I[i+2]*4,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
    for(const q of [a,b,c]){const j=q/4*3;N[j]+=x;N[j+1]+=y;N[j+2]+=z}}
  for(let i=0;i<nv;i++){const x=N[i*3],y=N[i*3+1],z=N[i*3+2],l=127/(Math.hypot(x,y,z)||1);B[i*4]=x*l;B[i*4+1]=y*l;B[i*4+2]=z*l}
  return {head,P,I,B}}

function start({head,P,I,B}){
  cv=document.createElement('canvas');gl=cv.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true});if(!gl)throw Error('no WebGL');
  // if the graphics chip drops the picture, app.js goes back to the flat body and the next spin loads it again
  cv.addEventListener('webglcontextlost',()=>{META=null;loading=null});
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
  prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);for(const u of ['cam','rot','age','yk','yv','off','col','glow','mode','gap'])U[u]=gl.getUniformLocation(prog,u);
  vao=gl.createVertexArray();gl.bindVertexArray(vao);const buf=(t,d)=>{gl.bindBuffer(t,gl.createBuffer());gl.bufferData(t,d,gl.STATIC_DRAW)};
  buf(gl.ARRAY_BUFFER,P);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,false,8,0);
  buf(gl.ARRAY_BUFFER,B);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,4,0);buf(gl.ELEMENT_ARRAY_BUFFER,I);
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,1,1);const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,1,1);
  pickFb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,pickFb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  M=head.meshes;BY=Object.fromEntries(M.map(m=>[m.k,m]));META=head;lastKey=''}
const load=()=>loading||(loading=unpack('spin-body.bin').then(start).catch(e=>{loading=null;throw e}));

// v: {w,h: canvas size, x,y,s: camera in map units and pixels, a: angle, g,sxH,sxT,sxL,yk: age}
function view(v,px,py){
  gl.uniform4f(U.cam,v.x,v.y,2*v.s/v.w,2*v.s/v.h);gl.uniform4f(U.rot,Math.cos(v.a),Math.sin(v.a),META.z,1/META.q);
  gl.uniform4f(U.age,v.g,v.sxH,v.sxT,v.sxL);gl.uniform4f(U.yk,...v.yk.map(k=>k[0]));gl.uniform4f(U.yv,...v.yk.map(k=>k[1]));
  if(px===undefined)gl.uniform4f(U.off,0,0,1,1);else gl.uniform4f(U.off,(px+.5)/v.w*2-1,1-(py+.5)/v.h*2,v.w,v.h)}
const mesh=m=>gl.drawElements(gl.TRIANGLES,m.t,gl.UNSIGNED_INT,m.i0*4);

// parts: [{k,c: color,a: alpha,glow: [color,amount]}], skin: {back,edge,ba,ea} or null
function draw(v,parts,skin,o){
  const key=JSON.stringify([v,parts,skin,o]);if(key===lastKey)return cv;lastKey=key;
  if(cv.width!==v.w||cv.height!==v.h){cv.width=v.w;cv.height=v.h}
  gl.viewport(0,0,v.w,v.h);gl.clearColor(0,0,0,0);gl.depthMask(true);gl.colorMask(true,true,true,true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthFunc(gl.LEQUAL);view(v);gl.uniform3fv(U.gap,hex('#0a1a2b'));
  const style=(c,a,mode,glow)=>{gl.uniform4f(U.col,...hex(c),a);gl.uniform1i(U.mode,mode);gl.uniform4f(U.glow,...(glow?[...hex(glow[0]),glow[1]]:[0,0,0,0]))};
  const layer=(ms,each)=>{gl.colorMask(false,false,false,false);ms.forEach(mesh);gl.colorMask(true,true,true,true);ms.forEach(m=>{each(m);mesh(m)})};
  if(skin&&skin.ba>0){style(skin.back,skin.ba,3);layer([BY.skin],()=>{});gl.clear(gl.DEPTH_BUFFER_BIT)}
  const mode=o.simple?0:1;
  for(const p of parts)if(p.a>=.99){style(p.c,1,mode,p.glow);mesh(BY[p.k])}
  // see-through layers: only the nearest surface of each layer shows, so it stays readable
  const soft={};for(const p of parts)if(p.a<.99)(soft[BY[p.k].g+p.a]||=[]).push(p);
  for(const ps of Object.values(soft)){const by=new Map(ps.map(p=>[BY[p.k],p]));layer([...by.keys()],m=>{const p=by.get(m);style(p.c,p.a,mode,p.glow)})}
  if(skin&&skin.ea>0){style(skin.edge,skin.ea,2,skin.glow);layer([BY.skin],()=>{})}
  // a chosen part shines through whatever covers it
  gl.disable(gl.DEPTH_TEST);for(const p of parts)if(p.through){style(p.glow[0],.22,2);mesh(BY[p.k])}
  return cv}

// the part under a pixel; skin only counts when nothing else is there
function pick(v,px,py,keys){
  gl.bindFramebuffer(gl.FRAMEBUFFER,pickFb);gl.viewport(0,0,1,1);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);view(v,px,py);gl.uniform1i(U.mode,9);const out=new Uint8Array(4);
  const go=ks=>{gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);for(const k of ks){const i=M.indexOf(BY[k])+1;gl.uniform4f(U.col,(i&255)/255,0,0,1);mesh(BY[k])}gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,out);return out[0]?M[out[0]-1].k:null};
  const k=go(keys.filter(k=>k!=='skin'))||(keys.includes('skin')?go(['skin']):null);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);return k}
// which parts can be seen from here: {k: {n: size, x, y: a point on it, in map units}}
let seenFb=null;const SW=220,SH=440;
function seen(v,keys){
  if(!seenFb){const c=gl.createRenderbuffer(),d=gl.createRenderbuffer();seenFb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,seenFb);
    gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,SW,SH);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);
    gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,SW,SH);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,seenFb);gl.viewport(0,0,SW,SH);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
  // the whole body in map units, whatever the zoom
  view({...v,w:SW,h:SH,x:200,y:490,s:.44});gl.uniform1i(U.mode,9);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  for(const k of keys){gl.uniform4f(U.col,(M.indexOf(BY[k])+1)/255,0,0,1);mesh(BY[k])}
  const px=new Uint8Array(SW*SH*4),A={};gl.readPixels(0,0,SW,SH,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  for(let i=0;i<SW*SH;i++){const id=px[i*4];if(id)(A[id]||=[]).push(i)}
  const out={};for(const [id,a] of Object.entries(A)){let x=0,y=0;for(const i of a){x+=i%SW;y+=i/SW|0}x/=a.length;y/=a.length;
    let b=a[0],bd=1e9;for(const i of a){const d=(i%SW-x)**2+((i/SW|0)-y)**2;if(d<bd){bd=d;b=i}} // the seen pixel nearest its middle
    out[M[id-1].k]={n:a.length,x:200+(b%SW+.5-SW/2)/.44,y:490-((b/SW|0)+.5-SH/2)/.44}}
  return out}
return {load,draw,pick,seen,get ready(){return !!META},get meta(){return META},get parts(){return M},part:k=>BY[k]};
})();

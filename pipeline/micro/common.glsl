#version 300 es
precision highp float;
uniform vec2 uOff;uniform vec3 uWin;uniform float uSize;out vec4 O;
#define PI 3.14159265
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return ns(p)*.5+ns(p*2.03+7.)*.27+ns(p*4.1+3.)*.14+ns(p*8.2)*.07;}
// F1, F2-F1, random id of the nearest point
vec3 vor(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z),o=h33(i+g)*.8+.1,r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;id=o.x*7.+o.y*3.;}else if(d<b)b=d;}
 return vec3(sqrt(a),sqrt(b)-sqrt(a),fract(id));}
vec3 vor2(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 g=vec2(x,y),o=h22(i+g)*.7+.15,r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;id=o.x*7.+o.y*3.;}else if(d<b)b=d;}
 return vec3(sqrt(a),sqrt(b)-sqrt(a),fract(id));}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float sph(vec3 p,float r){return length(p)-r;}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/max(k1,1e-4);}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,c=b-a;return length(q-c*clamp(dot(q,c)/dot(c,c),0.,1.))-r;}
// tapering capsule
float tap(vec3 p,vec3 a,vec3 b,float r,float s){vec3 q=p-a,c=b-a;float h=clamp(dot(q,c)/dot(c,c),0.,1.);return length(q-c*h)-mix(r,s,h);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float tor(vec3 p,float R,float r){return length(vec2(length(p.xy)-R,p.z))-r;}
// red blood cell, flat axis z
float rbc(vec3 p,float R){float r=length(p.xy);float t=R*(.13+.16*smoothstep(0.,.7*R,r));vec2 q=vec2(max(r-R*.72,0.),p.z);return (length(vec2(q.x,q.y))-t)*.7;}
void U(inout vec2 r,float d,float id){if(d<r.x)r=vec2(d,id);}
// jittered xy grid: returns local position, c = cell centre
vec2 grid(vec2 p,float g,float sd,float j,out vec2 c,out float rnd,out float edge){vec2 i=floor(p/g);vec2 h=h22(i+sd);c=(i+.5+(h-.5)*j)*g;rnd=h2(i+sd+3.7);vec2 b=.5-abs(fract(p/g)-.5);edge=min(b.x,b.y)*g;return p-c;}
// two crossed gyroids: a tangle of thin tubes (capillary nets)
float tangle(vec3 p,float f,float r){vec3 q=p*f;float a=dot(sin(q),cos(q.yzx)),b=dot(sin(q.zxy*1.13+1.7),cos(q.yxz*1.13+.6));return (length(vec2(a,b))/f-r)*.55;}
// cell sheet: base colour with random tint, dark borders and a nucleus in each cell
vec3 cells(vec3 v,vec3 a,vec3 b,vec3 nu,float ns0){vec3 c=mix(a,b,v.z)*(.4+.65*smoothstep(0.,.14,v.y));return mix(c,nu,smoothstep(ns0,ns0-.07,v.x)*.9);}
float cellH(vec3 v){return smoothstep(0.,.3,v.y)+.35*smoothstep(.3,.1,v.x);}

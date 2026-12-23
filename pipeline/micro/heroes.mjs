// The cell that is cut open in each close-up: where it is, its outline, and which organelles go inside.
// `at` and `close` frame the picture (they must match MICRO in app.js), `col` is the colour of the cell.
// ring(part, direction, distance 0..1, size) and put(part, x, y, angle, size) place organelles:
//   1 mitochondrion, 2 Golgi, 3 lysosome, 4 vesicle, 5 centrioles, 6 granule, 7 swallowed germ, 8 smooth ER
// Outline of one cell of a painted vor2() sheet: the polygon around the site nearest to SEED.
const poly = `vec2 siteOf(vec2 i){return i+h22(i)*.7+.15;}
vec2 near(vec2 u){vec2 i=floor(u),b=vec2(0);float m=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 s=siteOf(i+vec2(x,y));float d=length(s-u);if(d<m){m=d;b=s;}}return b;}
void setSite(vec2 seed){SITE=near(seed);vec2 i=floor(SITE);NN=0;for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){if(x==0&&y==0)continue;vec2 n=(siteOf(i+vec2(x,y))-SITE)*2.;if(length(n)<3.4)NB[NN++]=n;}}
float shape(vec3 q){float l=length(q.xy);if(l>2.6)return l-2.2;float d=-9.;for(int k=0;k<NN;k++){float m=length(NB[k]);d=smax(d,dot(q.xy,NB[k]/m)-m*.5,.1);}return d+.05;}
vec2 mid(){vec3 s=vec3(0);for(int x=-20;x<=20;x++)for(int y=-20;y<=20;y++){vec2 c=vec2(x,y)*.1;if(shape(vec3(c,0))<0.)s+=vec3(c,1);}return s.xy/s.z;}`;
const std = `ring(1,.1,.62,.26);ring(1,1.25,.7,.24);ring(1,4.1,.7,.25);ring(1,5.0,.75,.22);ring(2,5.7,.6,.22);ring(3,.75,.75,.13);ring(3,4.6,.8,.12);ring(5,1.75,.62,.13);ring(4,3.6,.85,.09);ring(4,6.05,.9,.08);`;
// Outline of a brick-shaped cell, x by y.
const brick = (x, y) => `float shape(vec3 q){vec2 a=abs(q.xy)-vec2(${x.toFixed(2)},${y.toFixed(2)})+.22;return length(max(a,0.))+min(max(a.x,a.y),0.)-.22;}`;
export const HEROES = {
 skin: { at: [-0.393, 0.36], close: 0.061, S: 1 / 50, col: [1, .62, .45], code: poly + `
float JN(float x){return .1+.075*sin(x*11.)+.03*sin(x*23.+1.);}
vec2 uv(vec3 p){float j=JN(p.x);float top=.6+.022*sin(p.x*13.+sin(p.z*9.)*1.5);float u=(p.y-j)/(top-.1-j);return vec2(p.x*(19.-7.*u),p.y*(17.+11.*u));}
vec3 fr(vec3 p){p.yz*=rot(-.32);return vec3((uv(p)-SITE)*2.,(p.z-.004)*28.);}
void init(){vec3 s=vec3(-.383,.357,0);s.y/=cos(.32);setSite(uv(s));NU=vec4(mid()+vec2(-.06,.03),.36,.32);${std}}` },
 bone: { at: [0.246, 0.215], close: 0.054, S: .0135, grow: .1, wipe: `min(d,length(q.xy/vec2(1.8,.85))-1.)`, col: [1, .5, .3], code: `
vec2 HX(vec2 p,float s){vec2 k=vec2(1.,1.732)*s;vec2 a=mod(p,k)-k*.5,b=mod(p-k*.5,k)-k*.5;return dot(a,a)<dot(b,b)?a:b;}
vec3 LC(vec2 q){float R=length(q),a=atan(q.y,q.x);float w=.088,g=floor((R-.02)/w),n=4.+g*5.,u=(a/(2.*PI)+h1(g+3.))*n,i=floor(u),f=fract(u)-.5+(h1(i+g*9.)-.5)*.35;return vec3(f*2.*PI*R/n,R-.02-(g+.5)*w+(h1(i*3.+g)-.5)*.02,h1(i+g*31.));}
vec3 lp(vec3 p){p.xy*=rot(.2);return LC(HX(p.xy,1.02));}
vec3 fr(vec3 p){vec3 l=lp(p);return abs(l.z-SITE.x)>1e-4?vec3(9.):vec3(l.xy,p.z-.002)/.0135;}
float shape(vec3 q){float l=length(q);if(l>5.)return l-4.;float d=ell(q+vec3(0,0,.3),vec3(1.95,.98,1.3));for(int i=0;i<8;i++){float a=float(i)*.785+SITE.x;vec2 e=vec2(cos(a),sin(a));d=smin(d,tap(q,vec3(e.x*1.3,e.y*.6,-.25),vec3(e.x*4.,e.y*2.9,-.3),.24,.1),.25);}return d;}
void init(){SITE.x=lp(vec3(.27,.2,0)).z;NU=vec4(-.1,0,.6,.46);ER=vec4(3.1,.75,3.,.1);put(1,.95,.3,.5,.27);put(1,.95,-.32,-.5,.25);put(1,-1.25,.42,.5,.2);put(2,.55,.55,1.9,.17);put(3,1.4,.0,0.,.13);put(3,.4,-.62,0.,.11);put(4,1.2,.0,0.,.08);put(4,-1.45,-.2,0.,.08);}` },
 muscle: { at: [-0.128, 0.0], close: 0.23, soft: .5, S: .085, col: [.95, .36, .32], code: `
vec3 fr(vec3 p){p.xy*=rot(-.16);return vec3(p.x+.13,p.y-.014*sin(p.x*3.),p.z-.1)/.085;}
float shape(vec3 q){return ell(vec3(q.xy,0),vec3(2.1,1.1,1.));}
void extra(inout vec2 r,vec3 q){float y=q.y-.02;float i=clamp(round(y/.52),-1.,1.);U(r,length(vec2(y-i*.52,q.z+.2))-.15-.008*cos(q.x*9.),20.);}
void init(){NU=vec4(-.95,.77,.4,.13);ER.z=0.;for(int j=0;j<2;j++)for(int i=0;i<4;i++){float y=j==0?.27:-.25;put(i==1?8:1,-1.2+.8*float(i)+.25*float(j),y,0.,i==1?.17:.2);}put(1,.2,.86,0.,.18);put(1,-.35,-.86,0.,.18);put(1,.55,-.8,.1,.18);put(2,.75,.78,1.4,.13);}`,
   xmat: `if(id>119.){vec3 q=fr(p);float u=fract(q.x*1.43);vec3 c=mix(vec3(1.,.7,.6),vec3(.75,.13,.2),smoothstep(.2,.27,u)*smoothstep(.8,.73,u));return vec4(mix(c,vec3(.3,.08,.25),smoothstep(.05,.0,min(u,1.-u))),.1);}` },
 heart: { at: [-0.365, 0.0], close: 0.207, S: .075, col: [.95, .33, .3], code: `
float FY(float x){return .078*sin(x*4.3);}
vec3 fr(vec3 p){p.xy*=rot(.22);return vec3(p.x+.36,p.y-FY(p.x),p.z-.055)/.075;}
float shape(vec3 q){return ell(vec3(q.xy,0),vec3(2.3,1.06,1.));}
void extra(inout vec2 r,vec3 q){float i=q.y>0.?1.:-1.;U(r,length(vec2(q.y-i*.54,q.z+.2))-.13-.008*cos(q.x*9.),20.);if(abs(q.x)>.75)U(r,length(vec2(q.y,q.z+.24))-.1-.008*cos(q.x*9.),20.);}
void init(){NU=vec4(0,0,.52,.3);ER.z=0.;for(int j=0;j<2;j++){float s=j==0?1.:-1.;put(1,-1.55,.25*s,0.,.2);put(1,-1.0,.26*s,0.,.21);put(1,1.0,.26*s,0.,.21);put(1,1.55,.25*s,0.,.2);put(1,-.75,.81*s,.08*s,.18);put(1,-.1,.86*s,0.,.18);put(1,.55,.83*s,-.08*s,.18);}put(2,.72,.0,0.,.12);put(8,-.72,.0,1.57,.14);}`,
   xmat: `if(id>119.){vec3 q=fr(p);float u=fract(q.x*1.43);vec3 c=mix(vec3(1.,.66,.55),vec3(.72,.1,.16),smoothstep(.2,.27,u)*smoothstep(.8,.73,u));return vec4(mix(c,vec3(.3,.08,.25),smoothstep(.05,.0,min(u,1.-u))),.1);}` },
 blood: { at: [0.22, 0.06], close: 0.273, S: .17, grow: .14, col: [.62, .72, 1], code: `
vec3 fr(vec3 p){p.xy*=rot(-.12);return (p-vec3(.26,.03,.19))/.17;}
float shape(vec3 q){return length(q+vec3(0,0,.3))-1.02;}
void extra(inout vec2 r,vec3 q){nuc(r,q,vec4(.1,-.42,.27,.24));U(r,cap(q,vec3(-.3,.25,-.2),vec3(.2,.34,-.2),.07),3.);U(r,cap(q,vec3(.36,.22,-.2),vec3(.12,-.32,-.2),.07),3.);}
void init(){NU=vec4(-.36,.22,.29,.26);NU2=vec4(.36,.3,.27,.25);ER.z=0.;put(1,-.5,-.35,.7,.19);put(1,.62,-.25,1.2,.18);put(2,-.12,-.08,.5,.15);
 for(int i=0;i<13;i++){float a=float(i)*.483+.2;put(i%3==0?3:6,cos(a)*.78,sin(a)*.78,0.,i%3==0?.075:.055);}}` },
 lung: { at: [0.134, 0.229], close: 0.156, S: .078, grow: .1, col: [.86, .72, .98], code: `
vec3 fr(vec3 p){return (p-vec3(.14,.24,-.225))/.078;}
float shape(vec3 q){float m=length(q+vec3(0,0,.2))-1.08;if(m>2.)return m-.9;for(int k=0;k<7;k++){float a=float(k)*.9+.3;m=smin(m,tap(q+vec3(0,0,.2),vec3(0),vec3(cos(a),sin(a),-.25)*1.95,.4,.1),.35);}return m;}
void init(){NU=vec4(-.2,.12,.38,.33);ER=vec4(2.6,.8,3.,.08);put(7,.5,.3,.6,.24);put(3,.62,-.1,0.,.13);put(3,.1,.72,0.,.12);put(3,-.05,-.75,0.,.11);put(3,-.75,-.3,0.,.1);put(1,.2,-.5,.4,.22);put(1,-.42,-.55,-.6,.2);put(1,-.35,.72,.2,.18);put(2,.5,-.42,.9,.16);put(4,.85,.1,0.,.07);}` },
 airway: { at: [-0.085, 0.1], close: 0.468, S: .079, col: [.42, .72, 1], code: `
vec3 fr(vec3 p){p.yz*=rot(-.42);p.y-=.12;return vec3(p.x+.085,p.y+.075,p.z)/.079;}
` + brick(.98, 3.3) + `
void extra(inout vec2 r,vec3 q){if(q.y>2.6){float x=q.x-clamp(round(q.x/.27),-3.,3.)*.27;U(r,cap(vec3(x,q.y,q.z+.12),vec3(0,2.82,0),vec3(0,3.12,0),.07),12.);}}
void init(){NU=vec4(0,-1.35,.55,.75);ER=vec4(1.57,.8,3.,.11);put(1,-.45,2.25,1.4,.28);put(1,.1,2.3,1.7,.28);put(1,.55,2.15,1.5,.27);put(1,-.5,1.45,1.6,.27);put(1,.05,1.5,1.3,.28);put(1,.55,1.35,1.7,.26);put(2,.1,.55,1.57,.27);put(3,-.6,.75,0.,.14);put(3,.62,.5,0.,.12);put(4,-.35,.1,0.,.09);put(4,.6,.0,0.,.09);put(1,-.6,-2.65,.6,.22);put(1,.4,-2.75,-.3,.22);}` },
 stomach: { at: [-0.225, 0.055], close: 0.102, S: .04, col: [1, .48, .26], code: `
const float YR=.04;float row(){float h=h1(-1.);return (floor(YR/.072+h)+.5-h)*.072;}
vec3 fr(vec3 p){p.yz*=rot(-.45);float x=(fract(p.x/.33)-.5)*.33+.018*sin(p.y*8.-2.);return p.x>-.165||p.x<-.33?vec3(5,(p.y-row())/.04,0):vec3(x+.067,p.y-row(),p.z-.002)/.04;}
` + brick(1.24, .92) + `
void init(){NU=vec4(-.35,-.05,.33,.33);ER=vec4(3.1,.6,2.,.09);put(8,.62,.0,1.57,.42);put(1,.05,.6,.1,.24);put(1,.62,.62,-.1,.23);put(1,.1,-.6,-.1,.24);put(1,.7,-.62,.1,.23);put(1,-.55,.62,.2,.22);put(1,-.6,-.62,-.3,.22);put(1,.18,.05,1.5,.2);put(1,.98,.1,1.57,.2);put(2,-.95,.45,.8,.13);put(3,-.98,-.42,0.,.11);}` },
 gut: { at: [0.378, 0.237], close: 0.09, S: .03, col: [1, .58, .28], code: `
vec3 fr(vec3 p){p.y+=.12*p.z;float rn=h1(2.);float x=p.x-(.22+(rn-.5)*.06+.05*sin(p.y*2.5+rn*9.));return vec3(x-(.155+.012*sin(p.y*17.+rn*20.))+.036,p.y-.24,p.z-.03)/.03;}
` + brick(1.3, .95) + `
void outer(inout vec2 r,vec3 q){float i=clamp(round(q.y/.13),-6.,6.);float z=clamp(round((q.z+.6)/.13),-4.,4.)*.13-.6;U(r,cap(vec3(q.x,q.y-i*.13,q.z-z),vec3(1.2,0,0),vec3(1.68,0,0),.042),1.);}
void init(){NU=vec4(-.5,0,.4,.36);ER=vec4(.0,.75,3.,.09);put(1,.75,.55,.1,.24);put(1,.8,-.55,-.1,.24);put(1,.2,.68,.1,.2);put(1,.1,-.68,.0,.2);put(1,1.0,.0,1.57,.2);put(2,.62,.02,0.,.17);put(3,-.95,.6,0.,.12);put(4,-1.0,-.55,0.,.1);put(4,-.7,-.7,0.,.08);put(3,-.45,.7,0.,.1);}` },
 colon: { at: [-0.337, 0.052], close: 0.102, S: .036, col: [1, .55, .36], code: `
float row(){float h=h1(-1.);return (floor(.03/.068+h)+.5-h)*.068;}
vec3 fr(vec3 p){p.yz*=rot(-.45);float x=(fract(p.x/.48)-.5)*.48+.018*sin(p.y*8.-2.);return p.x>-.24||p.x<-.48?vec3(5,(p.y-row())/.036,0):vec3(x+.1165,p.y-row(),p.z-.002)/.036;}
` + brick(1.38, .96) + `
void outer(inout vec2 r,vec3 q){float i=clamp(round(q.y/.13),-6.,6.);float z=clamp(round((q.z+.6)/.13),-4.,4.)*.13-.6;U(r,cap(vec3(q.x,q.y-i*.13,q.z-z),vec3(1.28,0,0),vec3(1.6,0,0),.042),1.);}
void init(){NU=vec4(-.65,0,.4,.36);ER=vec4(.0,.75,3.,.09);put(1,.7,.55,.1,.24);put(1,.75,-.55,-.1,.24);put(1,.1,.68,.1,.2);put(1,.0,-.68,.0,.2);put(2,.52,.02,0.,.17);put(3,-1.05,.6,0.,.12);put(4,-1.1,-.5,0.,.1);put(4,1.1,.1,0.,.09);put(4,1.1,-.15,0.,.08);put(3,-.6,.7,0.,.1);}` },
 liver: { at: [0.343, 0.114], close: 0.094, S: 1 / 26, col: [1, .56, .34], code: poly + `
vec3 fr(vec3 p){return vec3((p.xy*13.-SITE)*2.,(p.z-.066)*26.);}
void init(){setSite(vec2(.33,.1)*13.);NU=vec4(mid()+vec2(-.08,.05),.36,.36);ring(1,.1,.62,.24);ring(1,.8,.75,.22);ring(1,1.35,.7,.22);ring(1,4.1,.7,.24);ring(1,4.9,.75,.22);ring(8,5.5,.55,.24);ring(2,6.0,.85,.18);ring(3,.45,.95,.11);ring(3,4.5,.9,.11);ring(4,3.7,.9,.09);ring(6,1.75,.8,.06);ring(6,1.9,.95,.06);ring(6,1.65,.98,.06);}` },
 kidney: { at: [-0.133, 0.08], close: 0.126, S: .045, col: [.62, .5, 1], code: `
vec3 nk(float f){float y=1.-2.*(f+.5)/15.,a=f*2.4;return vec3(sqrt(1.-y*y)*cos(a),y,sqrt(1.-y*y)*sin(a));}
vec3 fr(vec3 p){return (p-nk(SITE.x)*.485-vec3(0,0,.008))/.045;}
float shape(vec3 q){float l=length(q);if(l>4.6)return l-4.;vec3 n=nk(SITE.x);q.z+=.18;float d=l=length(q)-1.02;vec3 u=normalize(cross(n,vec3(.3,1,.2))),w=cross(n,u);for(int k=0;k<7;k++){float b=float(k)*.9+SITE.x;vec3 e=((u*cos(b)+w*sin(b))*.15-n*.05)/.045;d=smin(d,tap(q,vec3(0),e,.4,.13),.4);}return d;}
void init(){float m=9.;for(int i=0;i<15;i++){vec3 k=nk(float(i));float d=length(k.xy*.485-vec2(-.126,.08));if(k.z>.1&&d<m){m=d;SITE.x=float(i);}}NU=vec4(-.12,.08,.4,.37);ER=vec4(2.6,.85,3.,.08);${"put(1,.55,.3,1.,.22);put(1,.0,-.62,.1,.22);put(1,.12,.72,.2,.2);put(2,.52,-.3,.7,.17);put(3,-.5,-.55,0.,.11);put(3,.75,.0,0.,.1);put(4,.42,-.68,0.,.08);put(4,.45,.65,0.,.08);"}}` },
 bladder: { at: [-0.218, 0.43], close: 0.27, soft: .5, step: '.4', S: .11, col: [1, .76, .4], code: `
vec3 fr(vec3 p){p.yz*=rot(-.26);return vec3(p.x+.21,p.y-.44,p.z)/.11;}
float shape(vec3 q){float x=q.x*.11,X=x-.21;float u=x/.42+.5;float f=abs(fract(u)-.5)*2.;float t=.49+.075*sqrt(max(1.-f*f*.96,0.));float b=.33+.03*sin(X*15.);float y=q.y*.11+.44;return smax(smax(abs(x)-.203,(y-t)*.8,.03),(b-y)*.9,.03)/.11;}
void init(){NU=vec4(-.68,.02,.36,.34);NU2=vec4(.5,.05,.34,.32);ER=vec4(2.9,.8,3.,.08);put(1,-.08,.5,.1,.22);put(1,-.1,-.42,.2,.22);put(1,1.25,.35,1.2,.21);put(1,1.3,-.35,-.6,.2);put(1,-1.3,-.5,.5,.2);put(2,-.08,.02,0.,.17);put(3,1.05,-.5,0.,.12);put(3,-1.55,-.1,0.,.11);for(int i=0;i<5;i++)put(4,.45+.24*float(i)-.02*float(i*i),.62-.03*float(i*i)*.6,0.,.075);put(3,.35,-.5,0.,.1);put(4,.95,.1,0.,.08);}` },
 immune: { at: [0.02, -0.005], close: 0.345, S: .16, grow: .14, col: [1, .72, .42], code: `
vec3 fr(vec3 p){return (p-vec3(0,0,.085))/.16;}
float shape(vec3 k){vec3 q=k*.16+vec3(0,0,.035);float d=ell(q,vec3(.19,.16,.12));if(d>.35)return (d-.1)/.16;for(int i=0;i<9;i++){float f=float(i);float a=f*.7+.2*h1(f);vec3 b=vec3(cos(a),sin(a),.25*sin(f*2.));vec3 w=vec3(.02*sin(q.y*30.+f),.02*sin(q.x*30.+f),0);d=smin(d,tap(q+w,b*.12,b*(.3+.13*h1(f+3.)),.045,.01),.05);}return d/.16;}
void init(){NU=vec4(-.3,.12,.4,.32);ER=vec4(2.7,.8,3.,.075);put(7,.48,.42,.6,.24);put(7,.72,-.15,-.5,.2);put(3,.2,.72,0.,.12);put(3,.32,.02,0.,.11);put(3,.95,.3,0.,.1);put(3,-.62,-.5,0.,.12);put(3,.45,-.62,0.,.11);put(1,-.1,-.5,.2,.22);put(1,-.45,.7,.3,.2);put(1,.2,-.78,-.1,.19);put(1,-.95,-.12,1.3,.19);put(2,.28,-.33,.9,.15);put(4,.62,.12,0.,.07);}` },
 islet: { at: [0.024, 0.032], close: 0.102, S: 1 / 22, col: [.36, .92, .6], code: poly + `
vec3 fr(vec3 p){return vec3((p.xy*11.-SITE)*2.,(p.z-.112)*22.);}
void init(){setSite(vec2(.06,.05)*11.);NU=vec4(mid()+vec2(-.12,.06),.36,.34);ring(1,.2,.5,.22);ring(1,1.3,.6,.21);ring(1,4.2,.55,.22);ring(2,5.6,.4,.2);for(int i=0;i<16;i++){float a=4.4+float(i)*.27;ring(6,a,i%2==0?1.02:.82,.06);}}` },
 brain: { at: [0.0, 0.0], close: 0.228, S: .1, col: [.74, .56, 1], code: `
float NE(vec3 p){float d=ell(p,vec3(.085,.105,.08));if(d>.4)return d-.1;for(int i=0;i<6;i++){float f=float(i),a=f*1.047+h1(1.+f)*.8;vec3 b=vec3(cos(a),sin(a),(h1(1.+f*3.)-.5)*.8);vec3 m=b*.24+vec3(.03*sin(p.y*20.+1.),.03*sin(p.x*18.+f),0);d=smin(d,tap(p,b*.05,m,.03,.013),.035);float a2=a+.5+.3*h1(f+2.),a3=a-.45;vec3 e1=m+vec3(cos(a2),sin(a2),b.z)*.22,e2=m+vec3(cos(a3),sin(a3),-b.z)*.2;vec3 w=vec3(.018*sin(p.y*31.+f),.018*sin(p.x*27.+1.),0);d=smin(d,tap(p+w,m,e1,.012,.004),.02);d=smin(d,tap(p+w,m,e2,.012,.004),.02);}return d;}
vec3 fr(vec3 p){return (p-vec3(0,0,.03))/.1;}
float shape(vec3 q){return NE(q*.1+vec3(0,0,.03))*10.;}
void init(){NU=vec4(0,.05,.37,.37);ER=vec4(2.5,.95,3.,.08);put(1,.62,.25,1.3,.2);put(1,.1,-.62,.1,.21);put(1,.3,.78,.5,.2);put(1,-.55,-.5,-.7,.19);put(2,.5,-.35,.8,.16);put(3,-.2,-.72,0.,.09);put(3,.68,-.08,0.,.09);put(4,.42,-.75,0.,.07);put(4,-.1,.85,0.,.07);}` },
 retina: { at: [-0.25, 0.2], close: 0.305, S: .032, col: [.68, .7, 1], code: `
vec3 fr(vec3 p){return vec3(p.x+.2625,p.y-.2,p.z-.004)/.032;}
float shape(vec3 q){vec3 k=q+vec3(0,0,.12);float d=cap(k,vec3(0,-.1,0),vec3(0,2.9,0),1.02);return smin(d,ell(k-vec3(0,-3.75,0),vec3(1.42,1.6,1.42)),1.);}
void init(){NU=vec4(0,-3.75,.92,1.05);ER=vec4(1.57,.7,2.,.13);DEP=.24;for(int i=0;i<4;i++)put(1,0.,3.2-.66*float(i),0.,.42);put(2,.0,.2,1.57,.28);put(3,-.5,-.55,0.,.13);put(4,.5,-.5,0.,.1);put(4,.1,-.95,0.,.1);}` },
 taste: { at: [0.06, 0.06], close: 0.234, S: .044, col: [1, .76, .36], code: `
vec3 fr(vec3 p){p.yz*=rot(-.2);float yy=(p.y-.02)/.47;float w=sqrt(max(1.-yy*yy,0.));return vec3(p.x-.062*w,p.y-.05,p.z+.046)/.044;}
float shape(vec3 q){float yy=(q.y*.044+.03)/.47;float w=max(1.-yy*yy,0.);return smax(abs(q.x)-(.0125+.034*w)/.044,abs(q.y)-2.7,.5);}
void init(){NU=vec4(0,-.3,.46,.72);ER=vec4(1.57,.85,3.,.1);put(1,-.38,2.1,1.5,.25);put(1,.35,2.0,1.6,.24);put(1,.02,1.55,.2,.22);put(2,.0,-1.45,-1.57,.22);put(1,-.4,-1.85,1.4,.22);put(1,.4,-2.0,1.7,.22);put(3,.5,.95,0.,.11);put(3,-.5,-1.2,0.,.1);for(int i=0;i<5;i++)put(4,-.3+.16*float(i),-2.35+.06*float(i%2),0.,.07);}` },
 testis: { at: [0.325, 0.034], close: 0.078, S: .0145, grow: .3, wipe: `q.x>-20.?min(d,length(q.yz)-2.2):d`, col: [.62, .84, 1], code: `
float HX0(){return .37-.05*h1(5.);}
vec3 fr(vec3 p){float a=.5*2.*PI/30.;vec2 q=vec2(cos(a)*p.x+sin(a)*p.y,-sin(a)*p.x+cos(a)*p.y);return vec3(q-vec2(HX0(),0),p.z-.022)/.0145;}
float shape(vec3 q){vec3 k=q+vec3(0,0,.1);float d=ell(k,vec3(1.95,1.14,1.));return smin(d,cap(k,vec3(-1.6,0,0),vec3(-4.6,0,0),.62),.3);}
void extra(inout vec2 r,vec3 q){float e=ell(vec3(q.xy,q.z+.1),vec3(1.85,1.05,.8));U(r,max(max(abs(e+.12)-.06,.35-q.x),q.z+.02),20.);if(q.x<-1.9)U(r,cap(q,vec3(-1.95,0,-.2),vec3(-4.6,0,-.2),.09),12.);}
void outer(inout vec2 r,vec3 q){float x=q.x*.0145+HX0();float w=.012*sin(x*42.+h1(5.)*20.)/.0145*smoothstep(-4.8,-7.,q.x);U(r,length(vec3(max(q.x+4.9,0.),q.y-w,q.z+.1))-.3,1.);}
void init(){NU=vec4(.1,0,1.25,.7);ER.z=0.;DEP=.3;put(5,-1.72,0.,0.,.2);for(int i=0;i<6;i++){float x=-2.2-.42*float(i);put(1,x,.31,1.57,.19);put(1,x,-.31,1.57,.19);}}`,
   xmat: `if(id>119.)return vec4(.4,.95,.75,.15);` },
};

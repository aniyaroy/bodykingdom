// One cut-open cell inside a tissue scene. heroes.mjs says which cell, its outline and what is inside.
//   vec3 fr(vec3 p)     tissue coordinates to the cell's own (about -1..1, cut at z=0, +z toward the camera)
//   float shape(vec3 q) the outline of the cell, in its own coordinates
//   void init()         places the parts
// Colours follow the parts in cell-data.js, so a part looks the same here and on the cell page.
// ids: 1 membrane 2 cytoplasm 3 nucleus 4 DNA 5 nucleolus 6 mitochondrion 7 its folds 8 rough ER 9 Golgi
//      10 lysosome 11 vesicle 12 centrioles 13 granule 14 bacterium 15 smooth ER, 20+ extras of one scene
vec3 fr(vec3 p);float shape(vec3 q);void extra(inout vec2 r,vec3 q);
vec4 NU=vec4(0,0,.38,.38),NU2=vec4(0);   // x, y, radius x, radius y
vec4 ER=vec4(2.4,.95,3.,.085);           // direction, half angle, sheets, spacing
vec4 OP[24];int OT[24];int ON=0;         // x, y, angle, size
vec2 SITE=vec2(0),NB[24];int NN=0;   // painted sheets: the cell's centre and its neighbours
float DEP=.24,RIM=.07;                   // depth of the bowl, thickness of the edge
void put(int t,float x,float y,float a,float s){if(ON<24){OP[ON]=vec4(x,y,a,s);OT[ON]=t;ON++;}}
// put a part in direction a, a share f of the way from the nucleus to the edge
void ring(int t,float a,float f,float s){vec2 d=vec2(cos(a),sin(a));float t0=length(NU.zw*d)*.9,x=t0;for(int i=0;i<26;i++){if(shape(vec3(NU.xy+d*x,0))>-.1-s*.55)break;x+=.05;}
 vec2 c=NU.xy+d*mix(t0,x,f);put(t,c.x,c.y,a+1.57+(h1(a*7.)-.5)*.7,s);}
float nuc(inout vec2 r,vec3 q,vec4 N){if(N.z<=0.)return 9.;vec3 k=q-vec3(N.xy,-.12);float R=min(N.z,N.w);float d=ell(k,vec3(N.zw,R));float w=.035+.03*R;
 U(r,smax(max(d,-(d+w)),k.z-R*.42,.02),3.);U(r,max(d+w*.8,k.z-R*.2-.05*sin(k.x*11./R*.4)*sin(k.y*9./R*.4+1.)),4.);U(r,length(k-vec3(N.z*.22,-N.w*.18,R*.2))-R*.27,5.);return d;}
void hero(inout vec2 r,vec3 q){float d0=shape(q);if(d0>.4){r.x=min(r.x,d0-.05);return;}
 U(r,smax(abs(d0+RIM*.5)-RIM*.5,q.z,.03),1.);
 float fl=-DEP;U(r,max(d0+RIM*.8,q.z-fl-.05*smoothstep(-.35,-.05,d0)),2.);
 if(q.z>.5){r.x=min(r.x,q.z-.35);return;}
 vec2 o=vec2(9,0);float n1=nuc(o,q,NU);nuc(o,q,NU2);
 // rough ER: folded sheets around the nucleus
 if(ER.z>0.){vec2 k=q.xy-NU.xy;float a=atan(k.y,k.x);float R=length(k/NU.zw)*min(NU.z,NU.w),base=min(NU.z,NU.w)+ER.w*1.05;float rr=R-base+ER.w*.22*sin(a*9.);float i=clamp(round(rr/ER.w),0.,ER.z-1.);
  float da=abs(mod(a-ER.x+PI,2.*PI)-PI);float over=(da-ER.y+.09*i)*(base+i*ER.w);float e=length(vec2(max(abs(rr-i*ER.w)-.004,0.),max(over,0.)));
  U(o,smax(e-ER.w*.25,abs(q.z-fl)-.13+.02*i,.02)*.8,8.);}
 for(int i=0;i<ON;i++){vec4 P=OP[i];int t=OT[i];P.w*=t==1?1.22:t==2?1.3:1.1;vec3 l=vec3(q.xy-P.xy,q.z-fl);float s=P.w;float b=length(l)-s*1.25;if(b>.12){o.x=min(o.x,b);continue;}l.xy*=rot(P.z);
  if(t==1){l.y+=l.x*l.x*.35/s;l.z-=s*.12;float L=.62*s,R=.38*s;float d=length(vec3(max(abs(l.x)-L,0.),l.yz))-R;float top=l.z-R*.35;U(o,smax(max(d,-(d+R*.24)),top,.01),6.);
   float w=l.x*8./s;float f=abs(l.y-R*.5*sin(w))/sqrt(1.+pow(R*.5*8./s*cos(w),2.));U(o,max(max(d+R*.12,f-R*.13),l.z-R*.25)*.8,7.);U(o,max(d+R*.1,l.z+R*.05),16.);}
  else if(t==2){float k0=s*.27;vec2 g=l.xy+vec2(s*1.3,0);float rr=length(g)-s*1.3;float k=clamp(round(rr/k0),-2.,2.);float over=(abs(atan(g.y,g.x))-.62+.09*abs(k))*s*1.3;
   float e=length(vec2(rr-k*k0,max(over,0.)))-k0*.3;U(o,smax(e,abs(l.z)-.12,.02)*.85,9.);U(o,length(l-vec3(s*.78,s*.45,.05))-s*.13,11.);U(o,length(l-vec3(s*.86,-.1*s,.05))-s*.11,11.);}
  else if(t==3)U(o,length(l-vec3(0,0,s*.3))-s*.8,10.);
  else if(t==4)U(o,length(l-vec3(0,0,s*.3))-s*.8,11.);
  else if(t==5){vec3 k=l-vec3(-s*.3,0,s*.25);float a=atan(k.z,k.y),c=.5+.12*cos(a*9.);U(o,max(length(k.yz)-s*c*.62,abs(k.x)-s*.24)*.8,12.);k=l-vec3(s*.45,0,s*.25);a=atan(k.y,k.x);U(o,max(length(k.xy)-s*(.5+.12*cos(a*9.))*.62,abs(k.z)-s*.3)*.8,12.);}
  else if(t==6)U(o,length(l-vec3(0,0,s*.3))-s*.8,13.);
  else if(t==7){float d=length(l-vec3(0,0,s*.1))-s;U(o,smax(max(d,-(d+s*.12)),l.z-s*.25,.01),11.);U(o,cap(l,vec3(-s*.38,0,s*.05),vec3(s*.38,0,s*.05),s*.27),14.);}
  else if(t==8){float e=9.;for(int k=0;k<3;k++){float y=(float(k)-1.)*s*.42;e=min(e,length(vec2(l.y-y-s*.14*sin(l.x*9./s+float(k)*2.),l.z-s*.1))-s*.1);}U(o,max(e,abs(l.x)-s*.8)*.7,15.);}
 }
 extra(o,q);
 o.x=max(o.x,d0+RIM*.6);U(r,o.x,o.y);}
vec4 orgCol(float id,vec3 q,vec3 cell){vec3 c;
 if(id<1.5)return vec4(mix(cell,vec3(1.),.22),.12);
 if(id<2.5)return vec4(mix(cell*.66,vec3(.2,.2,.42),.14)*(1.+.25*smoothstep(-.6,0.,shape(q))),.06);
 if(id<3.5)return vec4(.50,.42,1.,.12);if(id<4.5)return vec4(mix(vec3(.2,.15,.62),vec3(.36,.3,.95),smoothstep(.35,.65,ns(q*9.))),.1);if(id<5.5)return vec4(1.,.42,.72,.12);
 if(id<6.5)return vec4(1.,.36,.14,.14);if(id<7.5)return vec4(1.,.84,.6,.16);
 if(id<8.5){vec2 k=q.xy-NU.xy;float a=atan(k.y,k.x);return vec4(mix(vec3(.15,.42,1.),vec3(1.,.86,.5),smoothstep(.3,.18,length(vec2(fract(a*14.)-.5,(fract(length(k)*22.)-.5))))*.85),.14);}
 if(id<9.5)return vec4(1.,.72,.24,.14);if(id<10.5)return vec4(.48,.88,.25,.12);if(id<11.5)return vec4(.2,.88,.68,.14);if(id<12.5)return vec4(.8,.88,1.,.15);
 if(id<13.5)return vec4(1.,.9,.55,.14);if(id<14.5)return vec4(1.,.25,.6,.25);if(id<15.5)return vec4(.2,.82,.86,.14);return vec4(.93,.44,.2,.12);}
// init() is slow, so bake.mjs runs it once and hands the result back as uniforms
uniform vec4 uI[80];
vec4 pack(int i){if(i==0)return NU;if(i==1)return NU2;if(i==2)return ER;if(i==3)return vec4(SITE,ON,NN);if(i<28)return OP[i-4];if(i<52)return vec4(OT[i-28],0,0,0);return i<76?vec4(NB[i-52],0,0):vec4(0);}
void load(){NU=uI[0];NU2=uI[1];ER=uI[2];SITE=uI[3].xy;ON=int(uI[3].z);NN=int(uI[3].w);for(int i=0;i<24;i++){OP[i]=uI[4+i];OT[i]=int(uI[28+i].x);NB[i]=uI[52+i].xy;}}

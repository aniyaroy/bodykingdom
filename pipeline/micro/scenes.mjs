// 3D scenes (signed distance fields) for the tissue zoom. The view is x,y in -1..1 at z=0, camera on +z.
// `at` and CLOSE frame a close-up that has no entry in heroes.mjs, which cuts one cell open.
// map() returns distance + material id, mat() colour + glow, bump() fine relief.
export const CLOSE = .25;
// Pictures are wider than tall: x runs from -ASPECT to ASPECT.
export const ASPECT = 1.6;
export const SCENES = {
 gut:{at:[.37,.36],fog:[.5,1.9],code:`
vec2 map(vec3 p){vec2 r=vec2(9,0);
 // villi: fingers rising from the gut wall, front ones cut open
 p.y+=.12*p.z;
 for(int l=0;l<3;l++){float z=-float(l)*.42;float w=.44;float sx=p.x+float(l)*.21;float i=floor(sx/w);
  for(int k=0;k<2;k++){float j=i+float(k)*(fract(sx/w)>.5?1.:-1.);float rn=h1(j+float(l)*17.+2.);float cx=(j+.5)*w-float(l)*.21+(rn-.5)*.06;float top=.42+.22*rn-.1*float(l)*0.;
   vec3 q=p-vec3(cx+.05*sin(p.y*2.5+rn*9.),0,z);float d=cap(q,vec3(0,-1.6,0),vec3(0,top,0),.155+.012*sin(p.y*17.+rn*20.));
   if(l==0){float sh=max(max(d,-(d+.05)),q.z-.03);U(r,sh,1.);U(r,max(d+.045,q.z+.035),2.);
     float a=cap(vec3(abs(q.x)-.062,q.y,q.z+.03),vec3(0,-1.6,0),vec3(0,top-.05,0),.017);float tp=max(tor(q-vec3(0,top-.05,-.03),.062,.017),top-.05-q.y);
     U(r,min(a,tp),q.x>0.?3.:4.);U(r,cap(q+vec3(0,0,.03),vec3(0,-1.6,0),vec3(0,top-.12,0),.022),5.);
     float yy=mod(q.y+rn,.16)-.08;U(r,max(cap(vec3(abs(q.x),yy,q.z+.03),vec3(0,.02,0),vec3(.062,-.02,0),.009),q.y-top+.1),q.x>0.?3.:4.);
   }else U(r,d,1.);}}
 U(r,p.y+1.02+.05*sin(p.x*9.),2.);return r;}
vec4 mat(float id,vec3 p){p.y+=.12*p.z;if(id<1.5){vec3 v=vor(p*vec3(15,15,15));vec3 c=mix(vec3(.95,.42,.2),vec3(1.,.62,.34),v.z);c*=.45+.6*smoothstep(0.,.16,v.y);c=mix(c,vec3(.45,.2,.75),smoothstep(.3,.2,v.x)*.85);if(v.z>.86)c=mix(c,vec3(.6,.95,.9),.7);return vec4(c,.05);}
 if(id<2.5)return vec4(vec3(.62,.2,.22)*(.6+.8*fbm(p*18.)),0.);if(id<3.5)return vec4(1.,.12,.16,.15);if(id<4.5)return vec4(.25,.38,1.,.2);return vec4(.95,.9,.45,.15);}
float bump(float id,vec3 p){p.y+=.12*p.z;return id<1.5?.012*smoothstep(0.,.25,vor(p*15.).y):id<2.5?.006*fbm(p*40.):0.;}`},
 brain:{at:[0,0],fog:[.3,2.2],step:'.7',code:`
float neu(vec3 p,float s){float d=ell(p,vec3(.085,.105,.08));
 for(int i=0;i<6;i++){float f=float(i),a=f*1.047+h1(s+f)*.8;vec3 b=vec3(cos(a),sin(a),(h1(s+f*3.)-.5)*.8);vec3 m=b*.24+vec3(.03*sin(p.y*20.+s),.03*sin(p.x*18.+f),0);
  d=smin(d,tap(p,b*.05,m,.03,.013),.035);float a2=a+.5+.3*h1(f+s*2.),a3=a-.45;
  vec3 e1=m+vec3(cos(a2),sin(a2),b.z)*.22,e2=m+vec3(cos(a3),sin(a3),-b.z)*.2;
  vec3 w=vec3(.018*sin(p.y*31.+f),.018*sin(p.x*27.+s),0);d=smin(d,tap(p+w,m,e1,.012,.004),.02);d=smin(d,tap(p+w,m,e2,.012,.004),.02);}
 return d;}
vec2 map(vec3 p){vec2 r=vec2(9,0);
 for(int i=0;i<15;i++){float f=float(i);vec3 c=i==7?vec3(0):vec3((mod(f,5.)-2.)*.72+(h1(f)-.5)*.3,(floor(f/5.)-1.)*.68+(h1(f+9.)-.5)*.25,-.25-.55*h1(f+4.));
  vec3 q=p-c;float b=length(q)-.55;if(b>.12){r.x=min(r.x,b);continue;}U(r,neu(q,i==7?1.:f+2.),i==7?1.:2.);}
 // axons with myelin
 for(int i=0;i<4;i++){float f=float(i);float y=-.62+.43*f+.12*sin(p.x*2.3+f*2.)+.04*sin(p.x*6.+f);float z=-.35-.18*h1(f+2.);float s=mod(p.x+f*.17,.3)-.15;float rr=.012+.022*smoothstep(.142,.118,abs(s));U(r,(length(vec2(p.y-y,p.z-z))-rr)*.75,3.);}
 // star-shaped glia
 for(int i=0;i<3;i++){float f=float(i);vec3 q=p-vec3(-.45+.5*f,.42-.75*mod(f,2.),-.18);float d=sph(q,.035);if(d<.3)for(int k=0;k<8;k++){float a=float(k)*.785+f;d=smin(d,tap(q,vec3(0),vec3(cos(a),sin(a),.4*sin(a*3.))*.17,.012,.003),.02);}U(r,d,4.);}
 return r;}
vec4 mat(float id,vec3 p){if(id<1.5){float d=length(p);return vec4(mix(vec3(.98,.8,1.),vec3(.58,.36,1.),smoothstep(.02,.3,d)),.25);}if(id<2.5)return vec4(.42,.34,.95,.1);if(id<3.5){return vec4(vec3(.95,.85,.62),.05);}return vec4(.2,.85,.75,.12);}
float bump(float id,vec3 p){return .004*fbm(p*50.);}`},

 skin:{light:'-.5,.4,1.05',at:[-.42,.36],code:`
float jn(float x){return .1+.075*sin(x*11.)+.03*sin(x*23.+1.);}
vec2 map(vec3 p){vec2 r=vec2(9,0);p.yz*=rot(-.32);
 float top=.6+.022*sin(p.x*13.+sin(p.z*9.)*1.5)+.015*sin(p.z*21.+p.x*5.);
 float d=max(p.z,p.y-top);
 vec3 a=vec3(.42,-.42,.03),b=vec3(.66,1.3,.03);float fo=tap(p,a,b,.1,.085);d=smax(d,-max(fo-.0,-p.z-.16),.02);U(r,d*.8,1.);
 U(r,max(tap(p,a,b,.115,.1),max(-(tap(p,a,b,.075,.06)),max(p.z-.02,p.y-top-.01))),2.);
 U(r,tap(p,a+vec3(0,.08,-.02),b-vec3(0,0,.02),.04,.034),3.);U(r,sph(p-a-vec3(0,-.02,-.02),.105),4.);
 // blood vessel with loops, red out and blue back
 float y=-.36+.03*sin(p.x*7.);U(r,length(vec2(p.y-y,p.z))-.03,5.);U(r,length(vec2(p.y-y+.085,p.z))-.035,6.);
 {float g=.285;float i=round(p.x/g);if(abs(i-1.5)>1.2){float x=p.x-i*g;float w=.012*sin(p.y*30.);U(r,max(cap(vec3(x-.022+w,p.y,p.z),vec3(0,-.36,0),vec3(0,.02,0),.011),0.*p.x),5.);U(r,cap(vec3(x+.022+w,p.y,p.z),vec3(0,-.44,0),vec3(0,.02,0),.011),6.);U(r,max(tor(vec3(x+w,p.y-.02,p.z),.022,.011),.02-p.y),5.);}}
 // sweat gland: coil and duct
 {vec3 q=p-vec3(-.12,-.55,0);float a2=atan(q.y,q.x);float rr=length(q.xy);float k=clamp(round((rr-.03-a2*.0085)/.053),0.,2.);U(r,length(vec2(rr-.03-a2*.0085-k*.053,q.z))-.024,7.);float w=.018*sin(p.y*22.);U(r,cap(p+vec3(w,0,0),vec3(-.12,-.45,.0),vec3(-.12,.62,0),.018),7.);}
 // fat
 {vec2 c;float rn,e;vec2 q=grid(p.xy,.21,2.,.15,c,rn,e);if(c.y<-.66){U(r,sph(vec3(q,p.z+.03),.098+.02*rn),8.);r.x=min(r.x,max(e+.01,.004));}}
 // touch sensor
 U(r,ell(p-vec3(-.78,.0,0),vec3(.045,.075,.05))+.006*sin(p.y*90.),9.);U(r,cap(p+vec3(.02*sin(p.y*9.),0,0),vec3(-.78,-.07,0),vec3(-.7,-1.2,0),.012),9.);
 return r;}
vec4 mat(float id,vec3 p){p.yz*=rot(-.32);
 if(id<1.5){float j=jn(p.x);float top=.6+.022*sin(p.x*13.+sin(p.z*9.)*1.5);
  if(p.z<-.012&&p.y>.4)return vec4(vec3(.95,.62,.45)*(.6+.6*fbm(p*20.)),0.);
  if(p.y>top-.1){float k=sin((p.y+.012*sin(p.x*17.))*190.);return vec4(mix(vec3(.9,.66,.48),vec3(1.,.86,.7),k*.5+.5),0.);}
  if(p.y>j){float u=(p.y-j)/(top-.1-j);vec3 q=vec3(p.x*(19.-7.*u),p.y*(17.+11.*u),0);vec3 v=vor2(q.xy);vec3 c=cells(v,mix(vec3(.85,.36,.34),vec3(.95,.62,.42),u),mix(vec3(.95,.45,.4),vec3(1.,.72,.5),u),vec3(.38,.18,.62),.34-.2*u);
    if(p.y-j<.05&&v.z>.72)c=mix(vec3(.24,.12,.09),c,.25);return vec4(c,.05);}
  float f=ns(vec3(p.x*7.+3.*ns(p*5.),p.y*46.+8.*ns(p*4.),1.));return vec4(mix(vec3(.55,.17,.24),vec3(.95,.55,.55),smoothstep(.35,.75,f)),0.);}
 if(id<2.5)return vec4(cells(vor2(p.xy*24.),vec3(.8,.36,.3),vec3(.95,.5,.4),vec3(.4,.2,.6),.3),0.);
 if(id<3.5)return vec4(vec3(.36,.2,.12)*(.7+.6*step(.5,fract(p.y*16.+p.x*3.))),0.);if(id<4.5)return vec4(.9,.42,.5,.05);
 if(id<5.5)return vec4(1.,.13,.17,.12);if(id<6.5)return vec4(.25,.4,1.,.15);if(id<7.5)return vec4(.35,.8,.95,.08);if(id<8.5)return vec4(1.,.82,.38,.05);return vec4(.98,.95,.5,.15);}
float bump(float id,vec3 p){p.yz*=rot(-.32);if(id<1.5){float j=jn(p.x);float top=.6+.022*sin(p.x*13.+sin(p.z*9.)*1.5);if(p.y>top-.1)return .004*sin((p.y+.012*sin(p.x*17.))*190.);if(p.y>j){float u=(p.y-j)/(top-.1-j);return .012*cellH(vor2(vec2(p.x*(19.-7.*u),p.y*(17.+11.*u))));}return .008*ns(vec3(p.x*7.+3.*ns(p*5.),p.y*46.+8.*ns(p*4.),1.));}return id>1.5&&id<2.5?.006*cellH(vor2(p.xy*24.)):0.;}`},

 bone:{at:[.27,.2],code:`
vec2 hexc(vec2 p,float s){vec2 k=vec2(1.,1.732)*s;vec2 a=mod(p,k)-k*.5,b=mod(p-k*.5,k)-k*.5;return dot(a,a)<dot(b,b)?a:b;}
// polar grid of lacunae: local coords in tangent, radial direction
vec3 lac(vec2 q,out float ring){float R=length(q),a=atan(q.y,q.x);float w=.088;ring=floor((R-.02)/w);float n=4.+ring*5.;float u=(a/(2.*PI)+h1(ring+3.))*n;float i=floor(u);float f=fract(u)-.5+(h1(i+ring*9.)-.5)*.35;return vec3(f*2.*PI*R/n,R-.02-(ring+.5)*w+(h1(i*3.+ring)-.5)*.02,h1(i+ring*31.));}
vec2 map(vec3 p){vec2 r=vec2(9,0);p.xy*=rot(.2);vec2 q=hexc(p.xy,1.02);float R=length(q);
 float s=p.z-.012*sin(R*71.)*smoothstep(.1,.16,R)*smoothstep(.55,.47,R);
 s=smax(s,-max(R-.105,-p.z-.7),.02);float ring;vec3 l=lac(q,ring);
 if(R<.5&&ring>.5){float e=ell(vec3(l.xy,p.z),vec3(.032,.0155,.028));s=smax(s,-e,.006);U(r,ell(vec3(l.xy,p.z+.004),vec3(.024,.0105,.02)),2.);
  for(int i=0;i<8;i++){float a=float(i)*.785+l.z;vec2 d=vec2(cos(a),sin(a));vec2 o=vec2(d.x*.02,d.y*.009);vec2 t=l.xy-o;float al=clamp(dot(t,d),0.,.03);U(r,length(vec3(t-d*al,p.z-.002))-.0028*(1.-al*16.),2.);}}
 U(r,s*.55,1.);
 U(r,length(vec2(length(q-vec2(-.036,.02))-.0,0.))-.042+.0*p.z+max(p.z+.03,0.),3.);U(r,length(q-vec2(.045,.03))-.036+max(p.z+.05,0.),4.);U(r,length(q-vec2(.01,-.05))-.022+max(p.z+.02,0.),5.);
 return r;}
vec4 mat(float id,vec3 p){p.xy*=rot(.2);vec2 q=hexc(p.xy,1.02);float R=length(q);
 if(id<1.5){float f=smoothstep(.45,.5,R);vec3 c=mix(vec3(.98,.85,.64),vec3(.84,.64,.44),.5+.5*sin(R*71.));c=mix(c,vec3(.72,.58,.46)*(.7+.5*ns(vec3(p.xy*24.,1.))),smoothstep(.485,.5,R));
  float ring;vec3 l=lac(q,ring);float a=atan(q.y,q.x);float rr=abs(fract(a*18.+.6*ns(vec3(q*26.,2.)))-.5);c=mix(c,vec3(.42,.2,.12),smoothstep(.09,.02,rr)*.5*(1.-f)*smoothstep(.12,.16,R));c*=.7+.4*fbm(vec3(p.xy*9.,1.));if(p.z<-.03)c*=vec3(.8,.5,.4);return vec4(c,0.);}
 if(id<2.5)return vec4(1.,.38,.2,.35);if(id<3.5)return vec4(1.,.12,.16,.2);if(id<4.5)return vec4(.25,.4,1.,.2);return vec4(1.,.92,.4,.2);}
float bump(float id,vec3 p){return id<1.5?.003*fbm(p*40.):0.;}`},

 muscle:{at:[.3,.02],code:`
vec2 map(vec3 p){vec2 r=vec2(9,0);p.xy*=rot(-.16);
 for(int l=0;l<3;l++){float z=-float(l)*.27;float g=.36;float i=round((p.y-float(l)*.18)/g);
  for(int k=-1;k<2;k++){float j=i+float(k);vec3 q=p-vec3(0,j*g+float(l)*.18+.014*sin(p.x*3.+j*2.),z);bool open=l==0&&abs(j)<.5;float R=.165;float d=length(q.yz)-R;d+=.0022*sin(p.x*150.);
   if(open){U(r,max(d,q.x-.06-.02*sin(atan(q.z,q.y)*5.)),1.);
     // myofibrils
     vec2 h=q.yz;float s=.056;vec2 kk=vec2(1.,1.732)*s;vec2 a=mod(h,kk)-kk*.5,b=mod(h-kk*.5,kk)-kk*.5;vec2 ha=dot(a,a)<dot(b,b)?a:b;vec2 id=h-ha;float len=.62+.04*sin(id.x*60.)*cos(id.y*50.);
     float f=length(ha)-.0245-.002*cos(p.x*75.);U(r,max(max(f,length(id)-.145),q.x-len)*.85,3.);}
   else U(r,d,1.);
   // nuclei pressed under the membrane
   if(l<2){float gx=.47;float ix=floor(p.x/gx+j*.37);float cx=(ix+.5+(h1(ix+j*7.)-.5)*.5-j*.37)*gx;if(!open||cx<-.05)U(r,ell(q-vec3(cx,(h1(ix*3.+j)-.5)*.15,R-.012),vec3(.052,.022,.02)),2.);}}}
 // capillaries in the grooves
 for(int i=0;i<4;i++){float y=(float(i)-1.5)*.36;U(r,length(vec2(p.y-y-.02*sin(p.x*5.+float(i)),p.z-.05))-.018,4.);}
 return r;}
vec4 mat(float id,vec3 p){p.xy*=rot(-.16);if(id<1.5){float s=sin(p.x*150.);return vec4(mix(vec3(.62,.12,.14),vec3(1.,.5,.42),smoothstep(-.5,.6,s))*(.8+.4*ns(vec3(p.x*4.,p.yz*40.))),0.);}
 if(id<2.5)return vec4(.42,.25,.85,.12);if(id<3.5){float u=fract(p.x*75./(2.*PI));vec3 c=mix(vec3(1.,.72,.6),vec3(.72,.14,.2),smoothstep(.2,.27,u)*smoothstep(.8,.73,u));c=mix(c,vec3(.3,.1,.3),smoothstep(.035,.0,min(u,1.-u)));return vec4(c,.08);}return vec4(1.,.1,.14,.2);}
float bump(float id,vec3 p){return id<1.5?.0018*ns(vec3(p.x*4.,p.yz*70.)):0.;}`},

 heart:{at:[-.08,.06],code:`
float fy(float i,float x){return i*.29+.078*sin(x*4.3+i*PI)*(1.);}
vec2 map(vec3 p){vec2 r=vec2(9,0);p.xy*=rot(.22);
 for(int l=0;l<2;l++){vec3 q=p+vec3(float(l)*.5,float(l)*.14,float(l)*.33);float i=round(q.y/.29);float d=9.,nd=9.;
  for(int k=-2;k<3;k++){float j=i+float(k);float y=fy(j,q.x);d=smin(d,length(vec2(q.y-y,q.z))-.105,.05);
   float g=.73;float ix=floor(q.x/g+j*.5);float cx=(ix+.5-j*.5)*g;nd=min(nd,ell(q-vec3(cx,fy(j,cx),.085),vec3(.06,.034,.036)));}
  d+=.002*sin(q.x*140.);U(r,d*.8,l==0?1.:5.);if(l==0)U(r,nd,2.);}
 for(int i=0;i<5;i++){float f=float(i)-2.;U(r,length(vec2(p.y-(f+.5)*.29-.05*sin(p.x*4.+f),p.z+.12))-.024,4.);}
 return r;}
float disc(vec3 p){float j=round(p.y/.29);float y=fy(j,p.x);float j2=j+(p.y>y?1.:-1.);if(abs(p.y-fy(j2,p.x))<abs(p.y-y))j=j2;float g=.73;float u=fract(p.x/g+j*.5);float st=.013*asin(sin(p.y*90.));return abs(min(u,1.-u)*g*(u<.5?1.:-1.)+st);}
vec4 mat(float id,vec3 p){p.xy*=rot(.22);if(id<1.5||id>4.5){float s=sin(p.x*140.);vec3 c=mix(vec3(.55,.08,.12),vec3(.98,.4,.36),smoothstep(-.5,.6,s))*(.8+.4*ns(vec3(p.x*5.,p.yz*40.)));if(id<1.5)c=mix(c,vec3(1.,.86,.5),smoothstep(.016,.01,disc(p)));else c*=.55;return vec4(c,0.);}
 if(id<2.5)return vec4(.45,.28,.9,.15);return vec4(1.,.16,.2,.15);}
float bump(float id,vec3 p){p.xy*=rot(.22);return id<1.5?.004*smoothstep(.013,.006,disc(p))+.0015*ns(vec3(p.x*5.,p.yz*70.)):0.;}`},

 blood:{at:[.05,-.03],fog:[.6,2.2],code:`
vec2 map(vec3 p){vec2 r=vec2(9,0);p.xy*=rot(-.12);vec3 q=p;q.y+=.03*sin(p.x*2.);float R=length(q.yz);
 float w=max(R-.93,-(R-.56-.008*sin(p.x*9.)));U(r,max(w,q.z-.02),1.);
 if(R<.6){float g=.31;vec3 i=floor(p/g+vec3(0,.5,.5));vec3 h=h33(i+5.);vec3 c=(i+vec3(.5,0,0)+(h-.5)*.22)*g;vec3 l=p-c;vec3 b=.5-abs(fract(p/g+vec3(0,.5,.5))-.5);float e=min(b.x,min(b.y,b.z))*g;float rc=length(c.yz);
  bool wc=length(c-vec3(.2,.02,.12))<.27;
  if(rc<.44&&h.x>.12&&!wc&&c.z<.35){l.xz*=rot(h.x*6.);l.yz*=rot(h.y*6.);U(r,rbc(l,.125),2.);}r.x=min(r.x,max(e+.02,.004));}
 {vec3 l=p-vec3(.26,.03,.14);float d=sph(l,.17);if(d<.05)d-=.016*ns(l*28.)+.006*ns(l*60.);U(r,d*.75,3.);}
 for(int i=0;i<9;i++){float f=float(i);vec3 c=vec3((h1(f)-.5)*1.7,(h1(f+4.)-.5)*.75,.2+.18*h1(f+8.));U(r,ell(p-c,vec3(.036,.022,.03))-.004*ns(p*70.),4.);}
 return r;}
vec4 mat(float id,vec3 p){p.xy*=rot(-.12);vec3 q=p;q.y+=.03*sin(p.x*2.);float R=length(q.yz);
 if(id<1.5){if(q.z<-.0&&R<.6){float a=atan(q.y,-q.z);vec3 v=vor2(vec2(p.x*4.,a*4.5));return vec4(cells(v,vec3(.85,.3,.34),vec3(.98,.45,.44),vec3(.4,.2,.65),.2),0.);}
  if(R<.6)return vec4(1.,.62,.58,.1);if(R<.8){float f=ns(vec3(p.x*9.,R*70.,1.));vec3 v=vor2(vec2(p.x*5.,R*26.));return vec4(mix(vec3(.68,.13,.18),vec3(.98,.42,.4),f)*(.7+.4*smoothstep(0.,.15,v.y))*(v.x<.16?vec3(.6,.5,1.6):vec3(1)),0.);}
  return vec4(mix(vec3(.75,.55,.45),vec3(1.,.86,.72),ns(vec3(p.x*8.+R*9.,R*60.,3.))),0.);}
 if(id<2.5)return vec4(vec3(.95,.1,.09),.1);if(id<3.5)return vec4(mix(vec3(.75,.88,1.),vec3(.55,.45,.95),smoothstep(.4,.7,ns(p*14.))),.12);return vec4(1.,.85,.45,.15);}
float bump(float id,vec3 p){p.xy*=rot(-.12);vec3 q=p;q.y+=.03*sin(p.x*2.);float R=length(q.yz);if(id<1.5&&q.z<0.&&R<.6)return .012*cellH(vor2(vec2(p.x*4.,atan(q.y,-q.z)*4.5)));return id<1.5?.005*ns(vec3(p.x*9.,R*70.,1.)):0.;}`},

 lung:{at:[.125,.22],fog:[.35,1.1],code:`
float cave(vec3 p){float g=.5;vec2 i=floor(p.xy/g);float d=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 j=i+vec2(x,y);vec2 h=h22(j+4.);if(j==vec2(0))h=vec2(.5);vec2 c=(j+.5+vec2(mod(j.y,2.)*.5-.25,0)+(h-.5)*.2)*g;float e=length(p-vec3(c,-.13-.05*h.y))-.262*(.92+.2*h.x);d=min(d,e);}return d;}
vec2 map(vec3 p){vec2 r=vec2(9,0);float s=p.z-.02*sin(p.x*4.)*cos(p.y*5.);float c=cave(p);float d=smax(s,-c,.03);
 float net=vor(p*8.5).y;d-=.012*smoothstep(.16,.03,net)*smoothstep(.0,.04,-s+.02);U(r,d*.6,1.);
 // surfactant cells: round bumps on the wall
 {vec2 g;float rn,e;vec2 q=grid(p.xy,.27,8.,.7,g,rn,e);if(rn>.45){float best=0.;vec3 cc=vec3(g,-.02);for(int k=0;k<4;k++){float v=smax(cc.z-.02*sin(cc.x*4.)*cos(cc.y*5.),-cave(cc),.03);cc.z-=v*.9;}if(cc.z>-.3)U(r,length(p-cc)-.034,2.);}r.x=min(r.x,max(e+.03,.004));}
 // macrophage
 {vec3 q=p-vec3(.14,.24,-.24);float m=sph(q,.078);if(m<.2){for(int k=0;k<7;k++){float a=float(k)*.9+.3;m=smin(m,tap(q,vec3(0),vec3(cos(a),sin(a),-.25)*.15,.03,.007),.03);}m-=.008*ns(q*40.);}U(r,m*.8,3.);}
 return r;}
vec4 mat(float id,vec3 p){if(id<1.5){vec3 v=vor(p*8.5);float cap0=smoothstep(.2,.07,v.y);vec3 c=mix(vec3(.98,.62,.64),vec3(.92,.09,.14),cap0);float beads=smoothstep(.45,.6,ns(p*46.));c=mix(c,vec3(1.,.28,.25),cap0*beads*.8);if(cap0<.3)c=mix(c,vec3(.55,.32,.75),smoothstep(.2,.13,v.x)*.7);return vec4(c,.03);}
 if(id<2.5)return vec4(.3,.75,1.,.12);return vec4(mix(vec3(.98,.9,.55),vec3(.75,.5,.95),smoothstep(.55,.7,ns(p*12.+2.))),.15);}
float bump(float id,vec3 p){return id<1.5?.003*ns(p*46.):.003*ns(p*60.);}`},

 airway:{light:'-.5,.4,1.05',at:[-.12,.32],step:'.7',code:`
vec2 map(vec3 p){vec2 r=vec2(9,0);p.yz*=rot(-.42);p.y-=.12;
 float g=.17;float rx=floor(p.x/g),rz=floor((p.z+.02)/g);
 for(int k=0;k<2;k++){float ix=rx+(k==0?0.:(fract(p.x/g)>.5?1.:-1.));float rn=h2(vec2(ix,rz)+7.);bool gob=rn>.76;vec3 q=p-vec3((ix+.5)*g,0,(rz+.5)*g-.02);if(p.z>.05)q.z=p.z-(-.5*g-.02);
  float top=.18+.02*rn;float R=.079*(gob?mix(.62,1.03,smoothstep(-.3,.1,p.y)):mix(1.03,.98,smoothstep(-.4,.1,p.y)));
  float d=max(box(vec3(q.x,p.y-(top-.36),q.z),vec3(R,.36,.079),.045),p.z-.0);if(p.z<.3&&p.z>-1.6)U(r,d*.8,gob?2.:1.);
  if(gob)U(r,max(ell(q-vec3(0,top+.01,0),vec3(.066,.06,.066))-.01*ns(p*30.),p.z-.09),3.);}
 r.x=min(r.x,9.);
 // cilia
 if(p.y>.1&&p.z<.02&&p.z>-1.6){float c=.0243;vec2 pp=p.xz;float bend=.05*pow(max(p.y-.18,0.)/.2,1.5)*sin(p.x*4.+p.z*3.);pp.x-=bend;vec2 i=floor(pp/c);vec2 q=(fract(pp/c)-.5)*c;float rn=h2(floor(vec2((i.x+.5)*c/g,((i.y+.5)*c+.02)/g))+7.);float e=.5*c;if(rn<=.76){U(r,max(length(vec3(q,max(p.y-.385,0.)))-.0062,.15-p.y)*.7,4.);r.x=min(r.x,max(p.y-.41,.007));}else r.x=min(r.x,.03);}
 // basal cells, basement membrane, tissue below
 {vec2 c;float rn,e;vec2 q=grid(p.xy,.17,5.,.2,c,rn,e);}
 float x=mod(p.x,.17)-.085;U(r,ell(vec3(x,p.y+.5,p.z+.02),vec3(.062,.06,.05)),5.);
 U(r,max(p.y+.55,p.z-.0),6.);
 // dust caught in mucus
 for(int i=0;i<6;i++){float f=float(i);vec3 c=vec3((h1(f+2.)-.5)*1.7,.47+.04*h1(f),-.1-.4*h1(f+5.));U(r,sph(p-c,.028+.015*h1(f+9.))-.012*ns(p*50.),7.);}
 return r;}
vec4 mat(float id,vec3 p){p.yz*=rot(-.42);p.y-=.12;if(id<2.5){float g=.17;vec2 i=floor(vec2(p.x/g,(p.z+.02)/g));float x=(fract(p.x/g)-.5)*g;float rn=h2(i+9.);float ny=-.2+.14*rn;vec3 c=id<1.5?mix(vec3(.3,.6,.95),vec3(.45,.78,1.),rn):vec3(.95,.72,.4);c*=.7+.5*fbm(p*12.);float n=length(vec2(x*1.5,p.y-ny));if(p.z>-.03)c=mix(c,vec3(.36,.24,.85),smoothstep(.06,.05,n));return vec4(c,.03);}
 if(id<3.5)return vec4(.7,1.,.75,.12);if(id<4.5)return vec4(mix(vec3(.45,.75,1.),vec3(.95,1.,1.),smoothstep(.2,.4,p.y)),.12);if(id<5.5)return vec4(.5,.36,.9,.05);
 if(id<6.5)return vec4(mix(vec3(.5,.15,.22),vec3(.92,.5,.5),smoothstep(.35,.75,ns(vec3(p.x*7.+3.*ns(p*5.),p.y*40.,1.)))),0.);return vec4(.42,.36,.3,0.);}
float bump(float id,vec3 p){p.yz*=rot(-.42);p.y-=.12;return id>5.5&&id<6.5?.006*ns(vec3(p.x*8.,p.y*50.,1.)):id<2.5?.003*fbm(p*30.):0.;}`},

 colon:{light:'-.5,.4,1.05',at:[-.24,.03],code:`
#define ST 0
float g0(){return ST==1?.33:.48;}
vec2 tube(vec3 p,out float i){float g=g0();i=floor(p.x/g);float w=.018*sin(p.y*8.+i*2.);return vec2((fract(p.x/g)-.5)*g+w,p.z);}
float lum(float y){return ST==1?mix(.016,.075,smoothstep(.12,.55,y)):mix(.045,.08,smoothstep(.2,.55,y));}
float bot(){return ST==1?-.78:-.6;}
vec2 map(vec3 p){vec2 r=vec2(9,0);p.yz*=rot(-.45);float g=g0();
 float top=.5;float i;vec2 t=tube(p,i);float R=length(t);
 // holes in the surface behind the cut
 vec2 h=vec2(t.x,(fract(p.z/g)-.5)*g);float mound=.05*smoothstep(.06,.2,length(p.z>-.12?t:h));
 float s=max(p.z,p.y-top-mound+.05);
 float L=lum(p.y);float hole=p.z<-.5*g?length(h)-.075:9.;s=smax(s,-max(hole,.1-p.y),.03);
 s=smax(s,-max(R-L,bot()+L-p.y),.02);U(r,s*.65,1.);
 // goblet mucus being released (colon) / acid cells bulging (stomach)
 if(ST==0){float y=mod(p.y,.21)-.105;float iy=floor(p.y/.21);float sd=h2(vec2(i,iy))>.5?1.:-1.;if(p.y>-.5&&p.y<.4)U(r,ell(vec3(t.x-sd*.108,y,p.z),vec3(.044,.031,.03)),2.);}
 for(int k=0;k<2;k++){float x=(fract(p.x/g+.5)-.5)*g;U(r,length(vec2(x+(k==0?.016:-.016)+.01*sin(p.y*17.+float(k)),p.z))-.01+max(p.y-.36,0.),k==0?3.:4.);}
 U(r,length(vec2(p.y+.9-.02*sin(p.x*5.),p.z))-.07,5.);return r;}
vec3 cl(vec3 p,out float sd,out float i){vec2 t=tube(p,i);float cs=ST==1?.072:.068;float th=ST==1?.118:.165;float y=p.y;sd=length(vec2(t.x,max(bot()+.1-p.y,0.)));float iy=floor(y/cs+h1(i+(t.x>0.?5.:0.)));float e=.5-abs(fract(y/cs+h1(i+(t.x>0.?5.:0.)))-.5);return vec3((fract(y/cs+h1(i+(t.x>0.?5.:0.)))-.5)*cs,e*cs,h2(vec2(iy,i*2.+(t.x>0.?1.:0.))));}
vec4 mat(float id,vec3 p){p.yz*=rot(-.45);
 if(id<1.5){if(p.z<-.02&&p.y>.38)return vec4(cells(vor(p*20.),ST==1?vec3(.95,.55,.5):vec3(.95,.5,.35),ST==1?vec3(1.,.7,.62):vec3(1.,.66,.45),vec3(.45,.22,.75),.25),.02);
  float sd,i;vec3 c=cl(p,sd,i);float th=ST==1?.118:.165;float L=lum(p.y);
  if(sd<th&&p.y>bot()-.02){vec3 b;if(ST==1){b=p.y>.18?vec3(1.,.66,.6):c.z>.5&&p.y>-.45?vec3(1.,.36,.2):p.y<-.12?vec3(.5,.45,1.):vec3(1.,.66,.6);}else b=mix(vec3(.95,.45,.3),vec3(1.,.6,.4),c.z);
   if(sd<L+.004)return vec4(b*.8,0.);b*=.45+.6*smoothstep(0.,.01,min(c.y,th-sd));b*=.8+.4*fbm(p*30.);b=mix(b,vec3(.38,.2,.75),smoothstep(.02,.015,length(vec2(c.x,sd-(ST==1?mix(L,th,.55):.142)))));return vec4(b,.03);}
  return vec4(mix(vec3(.5,.15,.22),vec3(.92,.5,.5),smoothstep(.35,.75,ns(vec3(p.x*9.,p.y*30.,1.)))),0.);}
 if(id<2.5)return vec4(.6,.95,.9,.12);if(id<3.5)return vec4(1.,.13,.17,.12);if(id<4.5)return vec4(.25,.4,1.,.15);return vec4(vec3(.85,.3,.3)*(.6+.6*ns(vec3(p.x*5.,p.yz*60.))),0.);}
float bump(float id,vec3 p){p.yz*=rot(-.45);if(id<1.5){if(p.z<-.02&&p.y>.38)return .008*cellH(vor(p*20.));float sd,i;vec3 c=cl(p,sd,i);float th=ST==1?.118:.165;if(sd<th&&p.y>bot()-.02&&sd>lum(p.y)+.004)return .012*smoothstep(0.,.02,min(c.y,th-sd));return .005*ns(vec3(p.x*9.,p.y*30.,1.));}return 0.;}`},
 stomach:{light:'-.5,.4,1.05',at:[-.17,-.12],code:`
#define ST 1
float g0(){return ST==1?.33:.48;}
vec2 tube(vec3 p,out float i){float g=g0();i=floor(p.x/g);float w=.018*sin(p.y*8.+i*2.);return vec2((fract(p.x/g)-.5)*g+w,p.z);}
float lum(float y){return ST==1?mix(.016,.075,smoothstep(.12,.55,y)):mix(.045,.08,smoothstep(.2,.55,y));}
float bot(){return ST==1?-.78:-.6;}
vec2 map(vec3 p){vec2 r=vec2(9,0);p.yz*=rot(-.45);float g=g0();
 float top=.5;float i;vec2 t=tube(p,i);float R=length(t);
 // holes in the surface behind the cut
 vec2 h=vec2(t.x,(fract(p.z/g)-.5)*g);float mound=.05*smoothstep(.06,.2,length(p.z>-.12?t:h));
 float s=max(p.z,p.y-top-mound+.05);
 float L=lum(p.y);float hole=p.z<-.5*g?length(h)-.075:9.;s=smax(s,-max(hole,.1-p.y),.03);
 s=smax(s,-max(R-L,bot()+L-p.y),.02);U(r,s*.65,1.);
 // goblet mucus being released (colon) / acid cells bulging (stomach)
 if(ST==0){float y=mod(p.y,.21)-.105;float iy=floor(p.y/.21);float sd=h2(vec2(i,iy))>.5?1.:-1.;if(p.y>-.5&&p.y<.4)U(r,ell(vec3(t.x-sd*.108,y,p.z),vec3(.044,.031,.03)),2.);}
 for(int k=0;k<2;k++){float x=(fract(p.x/g+.5)-.5)*g;U(r,length(vec2(x+(k==0?.016:-.016)+.01*sin(p.y*17.+float(k)),p.z))-.01+max(p.y-.36,0.),k==0?3.:4.);}
 U(r,length(vec2(p.y+.9-.02*sin(p.x*5.),p.z))-.07,5.);return r;}
vec3 cl(vec3 p,out float sd,out float i){vec2 t=tube(p,i);float cs=ST==1?.072:.068;float th=ST==1?.118:.165;float y=p.y;sd=length(vec2(t.x,max(bot()+.1-p.y,0.)));float iy=floor(y/cs+h1(i+(t.x>0.?5.:0.)));float e=.5-abs(fract(y/cs+h1(i+(t.x>0.?5.:0.)))-.5);return vec3((fract(y/cs+h1(i+(t.x>0.?5.:0.)))-.5)*cs,e*cs,h2(vec2(iy,i*2.+(t.x>0.?1.:0.))));}
vec4 mat(float id,vec3 p){p.yz*=rot(-.45);
 if(id<1.5){if(p.z<-.02&&p.y>.38)return vec4(cells(vor(p*20.),ST==1?vec3(.95,.55,.5):vec3(.95,.5,.35),ST==1?vec3(1.,.7,.62):vec3(1.,.66,.45),vec3(.45,.22,.75),.25),.02);
  float sd,i;vec3 c=cl(p,sd,i);float th=ST==1?.118:.165;float L=lum(p.y);
  if(sd<th&&p.y>bot()-.02){vec3 b;if(ST==1){b=p.y>.18?vec3(1.,.66,.6):c.z>.5&&p.y>-.45?vec3(1.,.36,.2):p.y<-.12?vec3(.5,.45,1.):vec3(1.,.66,.6);}else b=mix(vec3(.95,.45,.3),vec3(1.,.6,.4),c.z);
   if(sd<L+.004)return vec4(b*.8,0.);b*=.45+.6*smoothstep(0.,.01,min(c.y,th-sd));b*=.8+.4*fbm(p*30.);b=mix(b,vec3(.38,.2,.75),smoothstep(.02,.015,length(vec2(c.x,sd-(ST==1?mix(L,th,.55):.142)))));return vec4(b,.03);}
  return vec4(mix(vec3(.5,.15,.22),vec3(.92,.5,.5),smoothstep(.35,.75,ns(vec3(p.x*9.,p.y*30.,1.)))),0.);}
 if(id<2.5)return vec4(.6,.95,.9,.12);if(id<3.5)return vec4(1.,.13,.17,.12);if(id<4.5)return vec4(.25,.4,1.,.15);return vec4(vec3(.85,.3,.3)*(.6+.6*ns(vec3(p.x*5.,p.yz*60.))),0.);}
float bump(float id,vec3 p){p.yz*=rot(-.45);if(id<1.5){if(p.z<-.02&&p.y>.38)return .008*cellH(vor(p*20.));float sd,i;vec3 c=cl(p,sd,i);float th=ST==1?.118:.165;if(sd<th&&p.y>bot()-.02&&sd>lum(p.y)+.004)return .012*smoothstep(0.,.02,min(c.y,th-sd));return .005*ns(vec3(p.x*9.,p.y*30.,1.));}return 0.;}`},

 liver:{at:[.3,.12],code:`
vec2 hexc(vec2 p,float s){vec2 k=vec2(1.732,1.)*s;vec2 a=mod(p,k)-k*.5,b=mod(p-k*.5,k)-k*.5;return dot(a,a)<dot(b,b)?a:b;}
float hexd(vec2 p){p=abs(p);return max(p.y,dot(p,vec2(.866,.5)));}
float gap(vec2 q){float R=length(q),a=atan(q.y,q.x)+.05*sin(R*15.)+.02*sin(R*31.);float n=R<.34?14.:R<.66?28.:44.;return abs(fract(a*n/(2.*PI))-.5)*2.*PI*R/n;}
float ht(vec2 p,out vec2 q,out vec3 v,out float g){q=hexc(p,1.56);float R=length(q);g=gap(q);float sn=smoothstep(.0,.02,g-.004);v=vor2(p*13.);float h=(.05+.022*cellH(v))*sn;h*=smoothstep(.1,.15,R);h*=smoothstep(.0,.035,.78-hexd(q));return h;}
vec2 tri(vec2 q){return vec2(9);}
vec2 map(vec3 p){vec2 r=vec2(9,0);vec2 q;vec3 v;float g;float h=ht(p.xy,q,v,g);float R=length(q);float s=p.z-h;if(R<.13)s=max(s,-(max(R-.1,-p.z-.5)));U(r,s*.45,1.);
 // red cells in the sinusoids
 {vec2 c;float rn,e;vec2 l=grid(p.xy,.07,2.,.4,c,rn,e);vec2 q2=hexc(c,1.56);if(gap(q2)<.012&&length(q2)>.14&&hexd(q2)<.75){vec3 k=vec3(l,p.z-.03);k.xz*=rot(rn*5.);U(r,rbc(k,.019),2.);}r.x=min(r.x,max(e+.01,.003));}
 // portal triads on the corners
 {float a=atan(q.y,q.x);float k=(floor(a/(PI/3.))+.5)*(PI/3.);k=round(a/(PI/3.))*(PI/3.);vec2 c=vec2(cos(k),sin(k))*.9;vec2 l=q-c;U(r,max(abs(length(l-vec2(.0,.055))-.05)-.012,p.z-.09),3.);U(r,max(abs(length(l-vec2(-.05,-.045))-.028)-.01,p.z-.1),4.);U(r,max(abs(length(l-vec2(.05,-.045))-.026)-.012,p.z-.1),5.);}
 return r;}
vec4 mat(float id,vec3 p){vec2 q;vec3 v;float g;float h=ht(p.xy,q,v,g);float R=length(q);if(id<1.5){if(R<.13)return vec4(.25,.36,.95,.1);if(hexd(q)>.76)return vec4(vec3(.9,.66,.6)*(.6+.6*fbm(p*25.)),0.);vec3 c=cells(v,vec3(.95,.42,.24),vec3(1.,.62,.36),vec3(.42,.24,.85),.26)*1.25;c*=.8+.45*ns(p*90.);c=mix(vec3(.7,.05,.1),c,smoothstep(.0,.018,g-.002));
   c=mix(c,vec3(.35,.95,.4),smoothstep(.05,.02,v.y)*.55*smoothstep(.02,.03,g));return vec4(c,.03);}
 if(id<2.5)return vec4(1.,.14,.12,.15);if(id<3.5)return vec4(.3,.42,1.,.12);if(id<4.5)return vec4(1.,.2,.2,.12);return vec4(.4,.95,.4,.12);}`},

 kidney:{at:[.02,.05],fog:[.5,1.4],step:'.75',code:`
vec2 map(vec3 p){vec2 r=vec2(9,0);
 // Bowman's capsule, cut open
 float R=length(p);U(r,max(abs(R-.6)-.022,p.z-.12-.03*sin(atan(p.y,p.x)*6.)),1.);
 // capillary knot
 if(R<.6){float t=smax(tangle(p+vec3(.05,.1,0),13.,.04),R-.49,.06);U(r,t,2.);
  for(int i=0;i<15;i++){float f=float(i);float y=1.-2.*(f+.5)/15.,a=f*2.4;vec3 n=vec3(sqrt(1.-y*y)*cos(a),y,sqrt(1.-y*y)*sin(a));if(n.z<.1)continue;vec3 q=p-n*.485;float d=sph(q,.045);if(d<.16){vec3 u=normalize(cross(n,vec3(.3,1,.2))),w=cross(n,u);for(int k=0;k<7;k++){float b=float(k)*.9+f;vec3 e=(u*cos(b)+w*sin(b))*.15-n*.05;d=smin(d,tap(q,vec3(0),e,.018,.006),.02);}}U(r,d*.8,3.);}}
 else r.x=min(r.x,max(R-.6,.02));
 // arterioles in and out
 {vec3 q=p+vec3(0,.02*sin(p.x*12.),0);U(r,tap(q,vec3(-.42,.3,0),vec3(-2.2,1.15,.05),.075,.1),4.);U(r,tap(q,vec3(-.48,.12,0),vec3(-2.2,.29,.1),.05,.07),5.);}
 // tubules, cut across
 {float g=.42;vec2 c;float rn,e;vec2 l=grid(p.xy,g,3.,.2,c,rn,e);if(length(c)>.72&&!(c.x<-.4&&c.y>.02&&c.y<1.15)){float d=length(l);float o=.155+.02*rn;float a=atan(l.y,l.x);float sh=max(max(d-o,-(d-.075-.008*cos(a*9.+rn*9.))),p.z+.02);U(r,sh*.8,rn>.45?6.:7.);U(r,max(d-.08,p.z+.4),6.);}r.x=min(r.x,max(e+.03,.004));}
 U(r,p.z+.55+.04*fbm(p*8.),8.);return r;}
vec4 mat(float id,vec3 p){if(id<1.5)return vec4(cells(vor(p*9.),vec3(.85,.65,.35),vec3(1.,.8,.5),vec3(.45,.3,.8),.25),.02);if(id<2.5)return vec4(mix(vec3(.85,.08,.12),vec3(1.,.3,.25),smoothstep(.4,.6,ns(p*36.))),.1);if(id<3.5)return vec4(.55,.42,1.,.16);if(id<4.5)return vec4(1.,.16,.18,.1);if(id<5.5)return vec4(.85,.2,.4,.1);
 if(id<7.5){float g=.42;vec2 c;float rn,e;vec2 l=grid(p.xy,g,3.,.2,c,rn,e);float a=atan(l.y,l.x)*9./(2.*PI)+rn*9./(2.*PI);float f=abs(fract(a)-.5);vec3 b=id<6.5?vec3(.98,.72,.3):vec3(.35,.8,.85);b*=.5+.6*smoothstep(.5,.42,f);float d=length(l)-.118;b=mix(b,vec3(.42,.24,.8),smoothstep(.028,.02,length(vec2((fract(a)-.5)*.08,d))));if(length(l)<.09&&id<6.5)b=mix(b,vec3(1.,.95,.7),.5);return vec4(b,.02);}
 return vec4(vec3(.5,.16,.22)*(.5+.8*fbm(p*12.)),0.);}
float bump(float id,vec3 p){return id<1.5?.008*cellH(vor(p*9.)):.002*ns(p*50.);}`},

 bladder:{light:'-.5,.4,1.05',at:[-.05,.36],code:`
float srf(float x){float u=x/.42;float f=abs(fract(u)-.5)*2.;return .52+.075*sqrt(max(1.-f*f*.96,0.))-.03;}
vec2 map(vec3 p){vec2 r=vec2(9,0);p.yz*=rot(-.26);float z0=floor(p.z/.42+.5);float xx=p.x+(p.z<-.0?mod(z0,2.)*.21:0.);float s=srf(xx);if(p.z<0.)s=.49+.075*sqrt(max(1.-pow(abs(fract(xx/.42)-.5)*2.,2.),0.))*1.-.05*pow(abs(fract(p.z/.42+.5)-.5)*2.,3.);
 U(r,max(p.z,p.y-s)*.7,1.);
 // muscle bundles
 for(int i=0;i<3;i++){float f=float(i);float y=-.98+f*.17+.02*sin(p.x*4.+f);U(r,length(vec2(p.y-y,(p.z+.0)*.9))-.075,2.);}
 for(int i=0;i<2;i++){float f=float(i);U(r,length(vec2(p.y+.32+.09*f-.03*sin(p.x*6.+f),p.z))-.022,f<.5?3.:4.);}
 return r;}
vec3 lay(vec3 p,out float k){float s=p.y;if(s>.3){k=0.;float u=p.x/.42;return vec3((fract(u)-.5)*.42,s-.44,h1(floor(u)));}k=1.;return vec3(0);}
vec4 mat(float id,vec3 p){p.yz*=rot(-.26);if(id<1.5){if(p.z<-.012&&p.y>.3)return vec4(vec3(1.,.66,.4)*(.75+.4*fbm(p*22.)),.08);
  if(p.y>.33+.03*sin(p.x*15.)){float k;vec3 l=lay(p,k);vec3 c=mix(vec3(.95,.62,.28),vec3(1.,.78,.4),l.z);c*=.75+.4*fbm(p*20.);float x=abs(l.x);c*=.45+.55*smoothstep(.21,.196,x);c=mix(c,vec3(.42,.24,.8),smoothstep(.05,.042,length(l.xy*vec2(.75,1.)+vec2((l.z>.5?.07:0.),0.))));if(l.z>.5)c=mix(c,vec3(.42,.24,.8),smoothstep(.05,.042,length(l.xy*vec2(.75,1.)-vec2(.07,0.))));return vec4(c,.03);}
  float b=-.14+.025*sin(p.x*9.);if(p.y>b){float u=(p.y-b)/.47;vec3 v=vor2(vec2(p.x*(14.-5.*u),p.y*(9.)));return vec4(cells(v,mix(vec3(.85,.36,.4),vec3(.95,.58,.35),u),mix(vec3(.95,.46,.45),vec3(1.,.7,.4),u),vec3(.42,.22,.75),.3),.02);}
  return vec4(mix(vec3(.5,.17,.24),vec3(.95,.58,.55),smoothstep(.35,.75,ns(vec3(p.x*7.+3.*ns(p*5.),p.y*46.,1.)))),0.);}
 if(id<2.5){vec3 v=vor2(vec2(p.x*4.,p.y*30.));return vec4(mix(vec3(.72,.18,.2),vec3(1.,.48,.42),v.z)*(.5+.6*smoothstep(0.,.2,v.y))*(v.x<.15?vec3(.6,.55,1.7):vec3(1)),0.);}if(id<3.5)return vec4(1.,.13,.17,.12);return vec4(.25,.4,1.,.15);}
float bump(float id,vec3 p){p.yz*=rot(-.26);if(id<1.5){if(p.y>.33+.03*sin(p.x*15.)){float k;return .012*smoothstep(.21,.18,abs(lay(p,k).x));}float b=-.14+.025*sin(p.x*9.);if(p.y>b){float u=(p.y-b)/.47;return .012*cellH(vor2(vec2(p.x*(14.-5.*u),p.y*9.)));}return .006*ns(vec3(p.x*7.,p.y*46.,1.));}return id<2.5?.01*smoothstep(0.,.3,vor2(vec2(p.x*4.,p.y*30.)).y):0.;}`},

 immune:{at:[.24,.1],fog:[.3,1.5],code:`
vec2 map(vec3 p){vec2 r=vec2(9,0);
 for(int l=0;l<2;l++){float g=.2;vec3 q=p+vec3(float(l)*.1,float(l)*.13,float(l)*.2+.06);vec2 i=floor(q.xy/g);
  for(int x=0;x<2;x++)for(int y=0;y<2;y++){vec2 j=i+vec2(x,y)*sign(fract(q.xy/g)-.5);vec3 h=h33(vec3(j,float(l)+2.));vec3 c=vec3((j+.5+(h.xy-.5)*.35)*g,(h.z-.5)*.16);if(length(c.xy-vec2(float(l)*.1,float(l)*.13))<.24)continue;if(h.x<.07)continue;
   if(h.y>.93){vec3 k=q-c;k.xz*=rot(h.x*7.);k.yz*=rot(h.z*5.);U(r,rbc(k,.08),6.);}else{float d=sph(q-c,.078+.016*h.z);if(d<.03)d-=.006*ns(q*70.);U(r,d,h.x>.5?1.:2.);}}}
 // macrophage swallowing bacteria
 {vec3 q=p-vec3(.0,-.0,.05);float d=ell(q,vec3(.19,.16,.12));if(d<.35){for(int k=0;k<9;k++){float f=float(k);float a=f*.7+.2*h1(f);vec3 b=vec3(cos(a),sin(a),.25*sin(f*2.));vec3 w=vec3(.02*sin(p.y*30.+f),.02*sin(p.x*30.+f),0);d=smin(d,tap(q+w,b*.12,b*(.3+.13*h1(f+3.)),.045,.01),.05);}d-=.01*ns(q*26.);}U(r,d*.75,3.);}
 for(int i=0;i<5;i++){float f=float(i);float a=f*1.3+.5;vec3 c=vec3(cos(a)*.36,sin(a)*.33,.17);vec3 u=vec3(cos(f*2.),sin(f*2.),.2)*.035;U(r,cap(p-c,-u,u,.02),4.);}
 // reticular fibres
 U(r,smax(tangle(p*vec3(1,1,.7)+3.,6.,.011),.44-length(p.xy),.05),5.);
 return r;}
vec4 mat(float id,vec3 p){if(id<1.5)return vec4(mix(vec3(.3,.42,1.),vec3(.5,.7,1.),ns(p*18.)),.08);if(id<2.5)return vec4(mix(vec3(.35,.8,.3),vec3(.75,.98,.42),ns(p*18.)),.06);if(id<3.5)return vec4(mix(vec3(1.,.62,.3),vec3(1.,.86,.55),ns(p*14.)),.08);if(id<4.5)return vec4(1.,.25,.6,.3);if(id<5.5)return vec4(.85,.75,.7,0.);return vec4(.95,.1,.1,.08);}
float bump(float id,vec3 p){return .004*ns(p*50.);}`},

 islet:{at:[.06,.05],code:`
float ht(vec2 p,out float k,out vec3 v,out vec3 b){float R=length(p-vec2(0,0))+.03*sin(atan(p.y,p.x)*5.);k=0.;v=vec3(0);b=vec3(0);
 if(R<.47){k=1.;v=vor2(p*11.);return .06+.045*sqrt(clamp(1.-v.x*v.x*2.2,0.,1.))*smoothstep(0.,.12,v.y)+.03*(1.-R/.47);}
 // acini: rosettes of wedge-shaped cells
 vec2 g=p/.36;vec2 i=floor(g),f=fract(g);float a=9.,a2=9.;vec2 bc=vec2(0);float rn=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 h=h22(i+vec2(x,y)+2.);vec2 o=vec2(x,y)+.5+(h-.5)*.45-f;float d=length(o);if(d<a){a2=a;a=d;bc=-o;rn=h.x;}else if(d<a2)a2=d;}
 float an=atan(bc.y,bc.x)*8./(2.*PI)+rn*8.;float e=(a2-a);float w=abs(fract(an)-.5);v=vec3(a,min(e*.8,(.5-w)*a*.9),fract(floor(an)*.37+rn));b=vec3((fract(an)-.5)*a*.8,a,rn);
 return .075*smoothstep(0.,.16,e)*smoothstep(.0,.06,(.5-w)*a+.0)*smoothstep(.03,.12,a)*smoothstep(.47,.53,R);}
vec2 map(vec3 p){vec2 r=vec2(9,0);float k;vec3 v,b;float h=ht(p.xy,k,v,b);U(r,(p.z-h)*.4,1.);
 float R=length(p.xy);if(R<.62)U(r,max(tangle(p+vec3(.2,.4,.1),8.,.026),max(R-.52,p.z-.16)),2.);
 U(r,length(vec2(p.y+.62-.12*sin(p.x*3.),p.z-.06))-.045,3.);return r;}
vec4 mat(float id,vec3 p){if(id>2.5)return vec4(.98,.86,.4,.05);if(id>1.5)return vec4(1.,.12,.16,.12);float k;vec3 v,b;ht(p.xy,k,v,b);
 if(k>.5){vec3 c=v.z<.72?vec3(.3,.88,.55):v.z<.92?vec3(1.,.4,.7):vec3(.45,.65,1.);c*=.55+.5*smoothstep(0.,.14,v.y);c=mix(c,c*1.6+.12,smoothstep(.68,.78,ns(vec3(p.xy*120.,1.)))*smoothstep(.2,.3,v.x));c=mix(c,vec3(.35,.22,.72),smoothstep(.2,.14,v.x));return vec4(c,.08);}
 vec3 c=mix(vec3(.62,.3,.62),vec3(.98,.5,.55),smoothstep(.42,.16,b.y));c=mix(c,vec3(1.,.72,.5),smoothstep(.6,.72,ns(vec3(p.xy*75.,1.)))*smoothstep(.34,.2,b.y));c*=.5+.6*smoothstep(0.,.03,v.y);c=mix(c,vec3(.34,.2,.75),smoothstep(.075,.055,length(vec2(b.x,b.y-.38))));return vec4(c,.02);}
float bump(float id,vec3 p){return id<1.5?.002*ns(p*70.):0.;}`},

 retina:{at:[-.03,.34],code:`
vec2 map(vec3 p){vec2 r=vec2(9,0);
 for(int l=0;l<3;l++){float g=.105;float z=-float(l)*.12;float sx=p.x+float(l)*.045;float i=floor(sx/g);float rn=h2(vec2(i,l)+1.);vec3 q=vec3((fract(sx/g)-.5)*g,p.y,p.z-z);bool cone=mod(i+float(l),4.)<.5;
  if(cone){U(r,tap(q,vec3(0,.33,0),vec3(0,.6,0),.041,.012)+.0015*sin(p.y*330.),l==2?2.:2.);U(r,ell(q-vec3(0,.24,0),vec3(.045,.1,.045)),3.);}
  else{U(r,cap(q,vec3(0,.36,0),vec3(0,.76,0),.031)+.0015*sin(p.y*330.),1.);U(r,cap(q,vec3(0,.2,0),vec3(0,.29,0),.029),4.);U(r,cap(q,vec3(0,.28,0),vec3(0,.36,0),.01),4.);}
  U(r,cap(q,vec3(0,-.15,0),vec3(0,.2,0),.0085),4.);
  float y=.08-.085*mod(i+float(l),3.);U(r,ell(q-vec3(0,y,0),vec3(.045,.05,.045)),cone?6.:5.);U(r,sph(q-vec3(0,-.17,0),.024),4.);
  r.x=min(r.x,max(.5*g-abs(q.x)+.012,.004));}
 // bipolar cells
 {float g=.15;for(int l=0;l<2;l++){float sx=p.x+float(l)*.07;float i=floor(sx/g);vec3 q=vec3((fract(sx/g)-.5)*g,p.y,p.z+float(l)*.13);float y=-.36-.07*mod(i,2.);float d=ell(q-vec3(0,y,0),vec3(.043,.055,.043));d=smin(d,cap(q+vec3(.01*sin(p.y*30.),0,0),vec3(0,-.2,0),vec3(0,-.6,0),.009),.03);d=smin(d,tap(q,vec3(0,-.24,0),vec3(.055,-.19,0),.007,.004),.02);d=smin(d,tap(q,vec3(0,-.24,0),vec3(-.055,-.19,0),.007,.004),.02);U(r,d*.85,7.);r.x=min(r.x,max(.5*g-abs(q.x)+.015,.004));}}
 // ganglion cells and their axons
 {float g=.34;float i=floor(p.x/g);vec3 q=vec3((fract(p.x/g)-.5)*g,p.y+.76,p.z);float d=ell(q,vec3(.075,.065,.065));for(int k=0;k<5;k++){float a=.5+float(k)*.54;d=smin(d,tap(q+vec3(.01*sin(p.y*40.),0,0),vec3(0),vec3(cos(a)*.15,sin(a)*.15,.0),.018,.005),.03);}d=smin(d,tap(q,vec3(0),vec3(.05,-.17,0),.02,.012),.03);U(r,d*.85,8.);r.x=min(r.x,max(.5*g-abs(q.x)+.02,.004));}
 for(int i=0;i<4;i++)U(r,length(vec2(p.y+.92+.035*float(i)-.008*sin(p.x*9.+float(i)),p.z-.02*float(i)))-.016,8.);
 // pigment layer
 U(r,max(-p.y+.8+.015*sin(p.x*40.),p.z-.05),9.);U(r,p.z+.42,10.);return r;}
vec4 mat(float id,vec3 p){if(id<1.5)return vec4(mix(vec3(.55,.45,1.),vec3(.85,.8,1.),.5+.5*sin(p.y*330.)),.15);if(id<2.5){float k=mod(floor(p.x/.42+20.),3.);vec3 c=k<.5?vec3(1.,.3,.25):k<1.5?vec3(.3,.95,.4):vec3(.3,.5,1.);return vec4(c*(.75+.3*sin(p.y*330.)),.2);}if(id<3.5)return vec4(1.,.82,.5,.08);if(id<4.5)return vec4(.75,.78,1.,.06);if(id<5.5)return vec4(.45,.35,.9,.05);if(id<6.5)return vec4(.95,.6,.35,.05);if(id<7.5)return vec4(.25,.85,.8,.08);if(id<8.5)return vec4(1.,.72,.3,.1);if(id<9.5){vec3 v=vor2(vec2(p.x*7.,p.y*5.));return vec4(mix(vec3(.05,.03,.03),vec3(.35,.18,.1),smoothstep(.45,.6,ns(p*70.)))*(.6+.5*smoothstep(0.,.1,v.y)),0.);}return vec4(vec3(.05,.08,.17)*(.6+.6*fbm(p*8.)),0.);}`},

 taste:{light:'-.5,.4,1.05',at:[0,.12],code:`
float bud(vec3 p){vec2 c=vec2(0,.02);return ell(vec3(p.xy-c,p.z),vec3(.36,.5,.3));}
vec2 map(vec3 p){vec2 r=vec2(9,0);p.yz*=rot(-.2);float top=.56+.02*sin(p.x*9.)-.06*smoothstep(.12,.0,abs(p.x));
 float s=max(p.z,p.y-top);s=smax(s,-bud(p),.02);s=smax(s,-cap(p,vec3(0,.45,0),vec3(0,.8,0),.045),.015);U(r,s*.75,1.);
 // spindle-shaped taste cells
 for(int i=0;i<11;i++){float f=float(i)-5.;float back=mod(float(i),2.);float yy=(p.y-.02)/.47;float w=sqrt(max(1.-yy*yy,0.));float x=f*.062*w*(1.+.0*yy);float wd=.012+.034*pow(w,2.);float d=length(vec2(p.x-x,(p.z+.06+back*.07)*.9))-wd;d=max(d,abs(p.y-.02)-.47);U(r,d*.6,2.+mod(float(i)*2.,3.));U(r,ell(p-vec3(f*.062*.95,.1*sin(float(i)*2.3)-.02,wd*1.05-.055-back*.07),vec3(.026,.06,.016)),9.);
  U(r,cap(p,vec3(f*.005,.47,-.05),vec3(f*.0085,.585+.015*back,-.04),.0042),5.);}
 // nerve fibres
 for(int i=0;i<4;i++){float f=float(i)-1.5;vec3 q=p+vec3(.02*sin(p.y*14.+f),0,0);U(r,tap(q,vec3(f*.07,-.3,.03),vec3(f*.03,-1.2,.03),.011,.016),6.);}
 U(r,length(vec2(p.y+.78-.04*sin(p.x*5.),p.z))-.035,7.);
 // food molecules
 for(int i=0;i<9;i++){float f=float(i);U(r,sph(p-vec3((h1(f)-.5)*.6,.66+.16*h1(f+3.),-.05+.1*h1(f+6.)),.016),8.);}
 return r;}
float bas(float x){return -.52+.05*sin(x*8.);}
vec4 mat(float id,vec3 p){p.yz*=rot(-.2);if(id<1.5){if(p.z<-.012&&p.y>.45)return vec4(vec3(.98,.55,.55)*(.7+.5*fbm(p*18.)),0.);float b=bas(p.x);if(p.y>b){float u=(p.y-b)/1.05;vec3 v=vor2(vec2(p.x*(15.-8.5*u),p.y*(12.+10.*u)));return vec4(cells(v,mix(vec3(.8,.3,.4),vec3(.98,.6,.55),u),mix(vec3(.92,.4,.45),vec3(1.,.72,.62),u),vec3(.42,.2,.68),.32-.12*u),.02);}return vec4(mix(vec3(.5,.15,.22),vec3(.92,.5,.5),smoothstep(.35,.75,ns(vec3(p.x*7.+3.*ns(p*5.),p.y*46.,1.)))),0.);}
 if(id<4.5){vec3 c=id<2.5?vec3(1.,.72,.3):id<3.5?vec3(.3,.82,.85):vec3(.72,.5,1.);c*=.75+.4*fbm(p*20.);return vec4(c,.08);}if(id<5.5)return vec4(1.,.95,.8,.25);if(id<6.5)return vec4(1.,.95,.45,.2);if(id<7.5)return vec4(1.,.13,.17,.12);if(id>8.5)return vec4(.45,.26,.88,.1);return vec4(.6,1.,.6,.5);}
float bump(float id,vec3 p){p.yz*=rot(-.2);if(id<1.5){float b=bas(p.x);if(p.y>b){float u=(p.y-b)/1.05;return .013*cellH(vor2(vec2(p.x*(15.-8.5*u),p.y*(12.+10.*u))));}return .006*ns(vec3(p.x*7.,p.y*46.,1.));}return 0.;}`},

 testis:{at:[.3,.02],code:`
vec2 map(vec3 p){if(p.z>.1)return vec2(p.z-.07,1.);vec2 r=vec2(9,0);float R=length(p.xy),a=atan(p.y,p.x);
 float o=.86+.02*sin(a*5.);
 U(r,max(max(R-o,-(R-o+.035)),p.z-.06)*.9,1.);
 // germ cells: three rings, smaller toward the middle
 for(int k=0;k<4;k++){float f=float(k);float rr=.765-f*.107;float n=k==0?38.:k==1?32.:k==2?34.:36.;float u=a/(2.*PI)*n+f*.5;float i=floor(u);float rn=h2(vec2(i,f)+3.);float an=(i+.5-f*.5+(rn-.5)*.3)*2.*PI/n;vec3 c=vec3(cos(an),sin(an),0)*(rr+(rn-.5)*.03);c.z=-.03+.05*rn;float s=k==0?.056:k==1?.056:k==2?.04:.027;U(r,sph(p-c,s*(.92+.16*rn)),2.+f);
  float e=abs(fract(u)-.5);r.x=min(r.x,max((.5-e)*2.*PI*max(R,.2)/n+.012,.009));}
 // sperm: heads toward the wall, tails into the middle
 {float n=30.;float u=a/(2.*PI)*n;float i=floor(u);float rn=h1(i+5.);float an=(i+.5)*2.*PI/n;vec2 q=vec2(cos(an)*p.x+sin(an)*p.y,-sin(an)*p.x+cos(an)*p.y);if(rn>.2){float x0=.37-.05*rn;float w=.012*sin((q.x)*42.+rn*20.)*smoothstep(.0,.06,x0-q.x);vec3 l=vec3(q.x-x0,q.y,p.z-.02);U(r,ell(l,vec3(.027,.015,.009)),6.);l.y-=w;U(r,cap(l,vec3(-.02,0,0),vec3(-.065,0,0),.0065),7.);U(r,tap(l,vec3(-.06,0,0),vec3(-.25,0,0),.0038,.0016)*.8,8.);}r.x=min(r.x,max((.5-abs(fract(u)-.5))*2.*PI*max(R,.05)/n+.006,.007));}
 // outside: hormone cells and vessels
 if(R>.8){vec2 c;float rn,e;vec2 q=grid(p.xy,.125,4.,.3,c,rn,e);if(length(c)>.97){float d=sph(vec3(q,p.z+.03),.055+.012*rn);U(r,d,rn>.88?10.:9.);}r.x=min(r.x,max(e+.012,.009));}
 U(r,p.z+.12-(R<.8&&R>.4?.05:0.)*smoothstep(.4,.48,R),11.);return r;}
vec4 mat(float id,vec3 p){float n=ns(p*30.);if(id<1.5)return vec4(.95,.6,.6,.02);if(id<2.5)return vec4(mix(vec3(.75,.35,.95),vec3(.45,.2,.75),smoothstep(.45,.6,n)),.04);if(id<3.5)return vec4(mix(vec3(1.,.5,.72),vec3(.55,.22,.7),smoothstep(.45,.6,n)),.04);if(id<4.5)return vec4(mix(vec3(1.,.66,.6),vec3(.7,.3,.6),smoothstep(.5,.6,n)),.04);if(id<5.5)return vec4(1.,.78,.62,.05);if(id<6.5)return vec4(.6,.85,1.,.25);if(id<7.5)return vec4(1.,.6,.3,.2);if(id<8.5)return vec4(.8,.95,1.,.2);if(id<9.5)return vec4(mix(vec3(1.,.75,.35),vec3(.8,.5,.2),n),.04);if(id<10.5)return vec4(1.,.14,.18,.1);float R=length(p.xy);return vec4(R<.42?vec3(.06,.09,.2):R<.86?vec3(.55,.22,.4)*(.6+.6*fbm(p*14.)):vec3(.5,.18,.25)*(.5+.7*fbm(p*12.)),0.);}
float bump(float id,vec3 p){return id<5.5?.003*ns(p*60.):0.;}`},
};

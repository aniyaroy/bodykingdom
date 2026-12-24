vec3 nrm(vec3 p,float K){vec2 e=vec2(.0012,-.0012)*min(.3+.7*uWin.z,K*2.);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
void main(){INIT
 vec2 px=(gl_FragCoord.xy+uOff)/uSize;vec2 uv=uWin.xy+(px*2.-vec2(ASPECT,1.))*uWin.z;
 vec3 ro=vec3(0,0,5.),rd=normalize(vec3(uv,-5.));
 vec3 bg=mix(vec3(.012,.022,.05),vec3(.03,.075,.14),fbm(vec3(uv*1.6,4.)))*1.1;
 float t=3.4;vec2 h=vec2(0);bool hit=false;
 for(int i=0;i<480;i++){vec3 p=ro+rd*t;h=map(p);if(h.x<.0009*uWin.z){hit=true;break;}t+=h.x*STEP;if(t>8.)break;}
 vec3 col=bg;
#ifdef IDS
 O=vec4(vec3(hit?h.y/255.:0.),1);return;
#endif
 if(hit){
  // shading works at the size of the organelles inside the cut-open cell, and at the size of the tissue around it
  float K=h.y>99.?NEAR:max(NEAR,SOFT);
  vec3 p=ro+rd*t,n=nrm(p,K);
  {vec2 e=vec2(.002*(.25*min(1.,K*3.)+.75*uWin.z),0);float b=bump(h.y,p);vec3 g=vec3(bump(h.y,p+e.xyy)-b,bump(h.y,p+e.yxy)-b,bump(h.y,p+e.yyx)-b)/e.x;n=normalize(n-(g-n*dot(g,n)));}
  vec4 m=mat(h.y,p);vec3 c=m.rgb;float em=m.a;
  vec3 L=normalize(vec3(LIGHT)),B=normalize(vec3(.8,-.25,.15));
  float df=max(dot(n,L),0.),wr=max((dot(n,L)+.45)/1.45,0.);
  float sh=1.;{float s=.02*K;for(int i=0;i<18;i++){float d=map(p+n*max(.006*K,min(.006,.0018))+L*s).x;sh=min(sh,9.*d/s);s+=clamp(d,.015*K,.09*K);if(sh<.02||s>.9*K)break;}sh=clamp(sh,0.,1.);}
  float ao=0.,sc=1.;for(int i=1;i<6;i++){float d=.028*K*float(i);ao+=(d-map(p+n*d).x)*sc;sc*=.75;}ao=clamp(1.-3.4*ao/K,0.,1.);
  float ss=clamp(.5+map(p-(n*.06-L*.05)*K).x*7./K,0.,1.);
  float f=pow(1.-max(dot(n,-rd),0.),2.6);vec3 H=normalize(L-rd);
  float sp=pow(max(dot(n,H),0.),70.)*.55+pow(max(dot(n,H),0.),14.)*.12;
  col=c*(vec3(.16,.2,.3)*ao+vec3(1.12,1.04,.95)*mix(wr*.35,df,.75)*mix(.25,1.,sh)*mix(.5,1.,ao))+c*c*ss*.3*ao;
  col+=c*vec3(.35,.6,1.)*max(dot(n,B),0.)*.45*ao;
  col+=mix(vec3(.5,.85,1.),c,.35)*f*.75*ao+sp*sh*vec3(.9,.97,1.)*ao;
  col+=c*em;
  float fog=smoothstep(FOG0,FOG1,-p.z);col=mix(col,bg,fog);
 }
 col=col/(1.+col*.32)*1.18;col=pow(clamp(col,0.,1.),vec3(1./1.75));
 col=mix(col,col*col*(3.-2.*col),.45);
 O=vec4(col,1);}

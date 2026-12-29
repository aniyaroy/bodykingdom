// Simple look for the body map: a clean diagram with real proportions.
// Every organ is a simple hand-placed shape in the same 400 x 980 map as the real
// anatomy, so clicking, missions, routes and the age slider work the same in both looks.
// app.js swaps in outlines(), routes() and heat() from here, and calls draw() for each pass.
window.BodySimple=(()=>{
const GAP='#0a1a2b'; // thin dark gap that keeps overlapping organs apart
const r1=n=>Math.round(n*10)/10;
const flip=pts=>pts.map(([x,y])=>[400-x,y]);
// smooth closed or open curve through points (Catmull-Rom to Bezier), absolute commands only
function curve(p,closed){const n=p.length,at=i=>closed?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))];let d=`M${r1(p[0][0])} ${r1(p[0][1])}`;
  for(let i=0;i<(closed?n:n-1);i++){const a=at(i-1),b=at(i),c=at(i+1),e=at(i+2);
    d+=`C${r1(b[0]+(c[0]-a[0])/6)} ${r1(b[1]+(c[1]-a[1])/6)} ${r1(c[0]-(e[0]-b[0])/6)} ${r1(c[1]-(e[1]-b[1])/6)} ${r1(c[0])} ${r1(c[1])}`}
  return d+(closed?'Z':'')}
// points along the same open curve, for particles
function sample(p,step=6){const out=[];const at=i=>p[Math.max(0,Math.min(p.length-1,i))];
  for(let i=0;i<p.length-1;i++){const [a,b,c,e]=[at(i-1),at(i),at(i+1),at(i+2)];const n=Math.max(1,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/step));
    for(let j=0;j<n;j++){const t=j/n,f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-e[k])*t*t+(3*b[k]-a[k]-3*c[k]+e[k])*t*t*t);out.push([f(0),f(1)])}}
  out.push(p[p.length-1]);return out}
const oval=(cx,cy,rx,ry,rot=0)=>Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,x=Math.cos(a)*rx,y=Math.sin(a)*ry;return [cx+x*Math.cos(rot)-y*Math.sin(rot),cy+x*Math.sin(rot)+y*Math.cos(rot)]});
const box=(cx,cy,w,h)=>{const a=w/2,b=h/2,q=Math.min(a,b)*.55;return [[cx-a+q,cy-b],[cx+a-q,cy-b],[cx+a,cy-b+q],[cx+a,cy+b-q],[cx+a-q,cy+b],[cx-a+q,cy+b],[cx-a,cy+b-q],[cx-a,cy-b+q]]};
// long bone: a shaft with two knobs at each end
function longBone(x0,y0,x1,y1,w,k=1.5){const L=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/L,uy=(y1-y0)/L,h=w/2,b=h*k;const P=(t,s)=>[x0+ux*t-uy*s,y0+uy*t+ux*s];
  return [P(0,0),P(-b*.55,b*.6),P(b*.3,b*1.15),P(b*1.7,h),P(L-b*1.7,h),P(L-b*.3,b*1.15),P(L+b*.55,b*.6),P(L,0),P(L+b*.55,-b*.6),P(L-b*.3,-b*1.15),P(L-b*1.7,-h),P(b*1.7,-h),P(b*.3,-b*1.15),P(-b*.55,-b*.6)]}

// ================= ROUTES (particles follow these, and the tubes are drawn along them) =================
const limb={
  art_hand:[[207,214],[220,196],[255,190],[292,200],[311,238],[319,300],[331,370],[341,440],[346,500],[350,534]],
  ven_hand:[[353,532],[353,498],[349,440],[339,370],[327,300],[319,236],[296,192],[255,182],[215,196],[193,222]],
  nrv_hand:[[200,160],[222,176],[256,197],[285,208],[303,242],[311,300],[323,370],[333,440],[339,500],[343,530]],
  lym_arm:[[360,528],[359,498],[356,440],[346,370],[334,300],[326,234],[300,186],[255,175],[218,186],[193,216]],
  art_foot:[[207,214],[206,300],[206,384],[222,430],[238,480],[244,560],[246,650],[246,740],[248,830],[248,910],[262,956]],
  ven_foot:[[270,956],[256,912],[256,830],[254,740],[254,650],[252,560],[246,476],[226,420],[196,384],[194,300],[192,226]],
  nrv_foot:[[200,380],[216,436],[230,484],[236,560],[238,650],[238,740],[240,830],[240,912],[252,957]],
  lym_leg:[[278,957],[264,910],[264,830],[262,740],[262,650],[260,560],[253,474],[230,412],[200,376],[199,300],[196,222]],
};
const RT={};
for(const [k,p] of Object.entries(limb)){RT[k+'_l']=p;RT[k+'_r']=flip(p)}
// both sides start or end at the same heart and trunk vessels
const trunk=(k,from,to)=>{const p=RT[k];from&&from.forEach((q,i)=>p[i]=q);to&&to.forEach((q,i)=>p[p.length-to.length+i]=q)};
trunk('art_hand_r',[[207,214],[196,194],[150,190]]);trunk('ven_hand_r',null,[[150,182],[180,192],[193,222]]);
trunk('art_foot_r',[[207,214],[206,300],[206,384],[184,430]]);trunk('ven_foot_r',null,[[172,420],[194,384],[194,300],[192,226]]);
Object.assign(RT,{
  art_head_l:[[207,214],[210,170],[212,142],[222,120],[230,102],[234,82]],art_head_r:[[207,214],[192,170],[188,142],[178,120],[170,102],[166,82]],
  ven_head_l:[[228,82],[225,99],[217,117],[206,140],[202,172],[192,222]],ven_head_r:[[172,82],[175,99],[183,117],[194,140],[190,172],[192,222]],
  art_kidney_l:[[207,214],[206,300],[210,342],[232,350]],art_kidney_r:[[207,214],[206,300],[200,342],[170,350]],
  ven_kidney_l:[[232,358],[212,352],[196,336],[194,290],[192,226]],ven_kidney_r:[[170,358],[186,352],[194,336],[194,290],[192,226]],
  art_gut:[[207,214],[206,300],[205,360],[204,410]],ven_gut:[[196,414],[195,360],[194,300],[192,226]],
  air_trachea:[[200,104],[200,150],[200,204]],air_lung_r:[[200,104],[200,204],[180,222],[164,244]],
  food_eso:[[200,112],[200,150],[204,220],[212,290]],food_stomach:[[212,290],[238,302],[240,324],[218,338],[200,352]],
  food_si:[[200,352],[196,376],[204,394],[230,398],[232,411],[200,412],[170,413],[169,426],[200,426],[230,427],[231,440],[200,441],[174,443],[152,448]],
  food_colon:[[152,450],[147,420],[147,388],[158,374],[200,383],[242,374],[253,388],[253,424],[246,450],[222,464],[204,474],[200,506]],
  uri_l:[[232,360],[222,396],[216,440],[206,478]],uri_r:[[170,360],[178,396],[184,440],[194,478]],
  hrm_repro:[[200,506],[194,440],[194,320],[193,235]],
  lym_duct:[[200,470],[199,380],[199,280],[212,192]],
  mar_femur_l:[[250,640],[247,560],[240,500],[222,440],[194,394]],mar_femur_r:[[150,640],[153,560],[160,500],[178,440],[194,394]],
  nrv_eye_l:[[217,80],[210,54]],nrv_eye_r:[[183,80],[190,54]],nrv_tongue:[[200,114],[200,60]],
});
// ---- nerve branches: [name, width, points], drawn for the left side and mirrored ----
const NERVES=[
  // arm: roots join in the shoulder (brachial plexus), then split into the main arm nerves
  ['root',1.2,[[203,150],[222,166],[242,186],[256,197]]],['root',1.2,[[203,170],[224,182],[256,197]]],['root',1.2,[[203,180],[228,190],[262,201],[285,208]]],
  ['radial',1.5,[[285,208],[308,224],[324,268],[331,318],[338,366],[344,410],[347,462]]],['radial_thumb',1,[[331,318],[328,368],[322,430],[323,480],[321,524]]],
  ['ulnar',1.5,[[285,208],[296,252],[303,312],[312,370],[327,416],[345,456],[354,496],[366,518],[370,541]]],
  ['finger',.9,[[339,500],[337,520],[335,545]]],['finger',.9,[[339,500],[346,524],[347,554]]],['finger',.9,[[354,496],[358,522],[360,552]]],['finger',.9,[[339,500],[329,508],[321,524]]],
  // leg: femoral nerve in front, sciatic nerve behind (that is nrv_foot), then the shin and toes
  ['root',1.2,[[203,350],[218,384],[236,436]]],['root',1.2,[[203,364],[220,398],[236,436]]],
  ['femoral',1.7,[[236,436],[246,474],[252,512],[256,580],[257,650],[252,700]]],['femoral',1.1,[[250,500],[264,546],[271,610],[266,672]]],['femoral',1.1,[[250,500],[245,560],[247,620]]],
  ['saphenous',1.1,[[250,500],[232,580],[225,660],[224,720],[226,800],[229,890],[233,950]]],
  ['thigh_skin',1,[[203,344],[232,384],[262,440],[281,510],[283,590],[275,660]]],
  ['fibular',1.4,[[238,680],[252,726],[266,768],[264,836],[255,900],[266,946],[278,962]]],
  ['root',1.2,[[202,396],[212,430],[224,468],[232,500]]],['root',1.2,[[202,408],[208,440],[220,476],[232,500]]],
  ['toe',.8,[[246,938],[244,954],[241,966]]],['toe',.8,[[252,950],[252,968]]],['toe',.8,[[266,946],[262,956],[262,968]]],['toe',.8,[[266,946],[272,958],[272,967]]],
  // neck, face and the vagus nerve to the heart, lungs and stomach
  ['neck',1.1,[[203,140],[230,154],[264,166],[292,177]]],['neck',.9,[[203,132],[214,126],[226,108],[232,88]]],
  ['face',.9,[[204,84],[216,96],[227,92],[232,74],[229,58]]],['face',.8,[[227,92],[220,90],[211,92]]],['face',.8,[[222,97],[214,102],[206,103]]],['face',.8,[[219,98],[216,109],[208,114]]],
  ['vagus',1.4,[[203,88],[210,122],[211,170],[214,220],[209,280],[212,320]]],['vagus',.9,[[211,196],[226,208],[240,232]]],['vagus',.9,[[210,270],[226,290],[238,308]]],
];
// one nerve between each pair of ribs, curving round the chest, and more round the belly
[34,46,55,61,66,69,70,69,68,68,70,72].forEach((x,i)=>{const y=184+i*13.4;NERVES.push(['rib',i<11?1.1:1.2,[[203,y],[200+x*.55,y-2],[200+x,y+13],[200+x*.86,y+27],[200+x*.55,y+33]]])});
for(const [n,,p] of NERVES)if(['radial','ulnar','fibular','saphenous','femoral'].includes(n)&&!RT['nrv_'+n+'_l']){RT['nrv_'+n+'_l']=p;RT['nrv_'+n+'_r']=flip(p)}
for(const i of [1,4,7,10]){const p=NERVES.filter(n=>n[0]==='rib')[i][2];RT['nrv_rib'+i+'_l']=p;RT['nrv_rib'+i+'_r']=flip(p)}
// signals on the extra branches (only in this look)
const FLOWS=Object.keys(RT).filter(k=>/^nrv_(radial|ulnar|fibular|saphenous|femoral|rib)/.test(k)).map(r=>({s:'nervous',r,c:'#c9a8ff',n:k_n(r),v:k_n(r)>1?150:70,z:1,rev:/saph|ulnar/.test(r)?1:0,ph:(r.length*7+r.charCodeAt(r.length-3))%10/10,extra:1}));
function k_n(r){return r.includes('rib')?1:3}
const airL=[[244,196],[258,226],[264,262],[250,280]],airR=[[158,196],[144,226],[138,262],[166,276]];
RT.air_bronchus_l=[[200,204],[212,212],[232,214]];RT.air_bronchus_r=[[200,204],[188,212],[172,220]];
for(let i=0;i<8;i++){const L=airL[i%4],R=airR[i%4];RT['air_br_l'+i]=[[232,214],[(232+L[0])/2+3,(214+L[1])/2],L];RT['air_br_r'+i]=[[172,220],[(172+R[0])/2-3,(220+R[1])/2],R]}

// ================= SHAPES =================
// {ps:several tubes in one shape, fine:only drawn when there is room for detail}
// {k:structure key, g:layer, z:pass, p:closed points | t:tube points + w, c:color, ln:detail lines}
const SH=[];
const blob=(k,g,c,p,o={})=>SH.push({k,g,c,p,z:0,...o});
const tube=(k,g,c,w,t,o={})=>SH.push({k,g,c,w,t,z:0,...o});
const both=(k,fn)=>{fn(k+'_l',p=>p);fn(k+'_r',flip)};

// ---- skin ----
const half=[[200,7],[214,9],[230,19],[241,34],[244,54],[240,80],[234,104],[229,120],[230,134],[242,145],[268,158],[300,171],[322,186],[333,212],[335,258],[343,310],[354,372],[357,432],[361,468],[375,490],[383,519],[376,543],[364,557],[348,561],[335,556],[328,546],[321,547],[318,534],[323,512],[326,490],[325,468],[315,424],[303,384],[297,342],[288,314],[280,340],[278,368],[282,408],[291,456],[295,540],[287,626],[274,690],[277,735],[279,780],[271,838],[261,900],[262,926],[278,948],[296,963],[288,971],[252,970],[226,967],[221,946],[223,900],[220,836],[212,776],[214,728],[210,690],[208,620],[204,566],[200,540]];
const SKIN=[...half,...flip(half.slice(1,-1)).reverse()];
const BODY='#17344c';
blob('skin','integumentary',BODY,SKIN,{soft:1});

// ---- skeleton ----
const BONE='#a9b8c9';
both('scapula',(k,m)=>blob(k,'skeletal',BONE,m([[246,184],[284,180],[296,192],[280,216],[266,252],[256,240]])));
both('ribs',(k,m)=>{for(let i=0;i<6;i++){const y=182+i*18,x=[30,44,54,62,67,66][i];tube(k,'skeletal',BONE,7,m([[204,y],[200+x*.62,y-3],[200+x,y+15],[200+x*.8,y+31],[207,y+(i<4?25:33)]]))}});
const vert=(k,y0,y1,n,w)=>{const s=(y1-y0)/n;for(let i=0;i<n;i++)blob(k,'skeletal',BONE,box(200,y0+s*(i+.5),w,s*.8))};
vert('spine_cervical',126,166,4,17);vert('spine_thoracic',166,312,9,20);vert('spine_lumbar',312,392,4,25);
blob('sternum','skeletal',BONE,[[192,176],[208,176],[206,205],[206,250],[200,264],[194,250],[194,205]]);
both('clavicle',(k,m)=>tube(k,'skeletal',BONE,8,m([[208,176],[236,170],[262,175],[288,180]])));
blob('pelvis','skeletal',BONE,(()=>{const h=[[200,398],[218,396],[240,390],[266,398],[274,418],[264,442],[250,462],[244,486],[230,500],[210,496],[200,488]];return [...h,...flip(h.slice(1,-1)).reverse()]})());
both('humerus',(k,m)=>blob(k,'skeletal',BONE,m(longBone(306,200,327,338,12))));
both('forearm',(k,m)=>{blob(k,'skeletal',BONE,m(longBone(324,352,340,472,8)));blob(k,'skeletal',BONE,m(longBone(336,350,352,472,9)))});
both('hand',(k,m)=>{[[338,522,335,546],[348,524,347,555],[358,522,360,553],[366,516,371,542]].forEach(f=>tube(k,'skeletal',BONE,7.5,m([[f[0],f[1]],[f[2],f[3]]])));tube(k,'skeletal',BONE,7.5,m([[332,502],[320,526]]));blob(k,'skeletal',BONE,m(box(350,500,28,36)))});
both('femur',(k,m)=>blob(k,'skeletal',BONE,m([[238,482],[250,478],[256,490],[264,492],[269,504],[260,522],[258,600],[257,670],[265,694],[260,706],[250,700],[240,706],[235,694],[245,670],[246,600],[247,520],[236,498]])));
both('lower_leg',(k,m)=>{blob(k,'skeletal',BONE,m(longBone(263,734,266,922,7)));blob(k,'skeletal',BONE,m(longBone(246,728,249,928,14)))});
both('patella',(k,m)=>blob(k,'skeletal',BONE,m(oval(250,714,9,10))));
both('foot',(k,m)=>{[[242,966],[252,968],[262,968],[272,967],[282,965]].forEach(([x,y])=>blob(k,'skeletal',BONE,m(oval(x,y,5,5))));blob(k,'skeletal',BONE,m([[242,940],[262,936],[278,948],[286,960],[262,964],[240,962]]))});

blob('skull','skeletal',BONE,[[200,12],[222,16],[236,33],[239,56],[235,80],[229,100],[215,119],[200,124],[185,119],[171,100],[165,80],[161,56],[164,33],[178,16]]);
blob('mandible','skeletal','#8d9eb2',[[173,97],[186,108],[200,110],[214,108],[227,97],[224,109],[214,119],[200,123],[186,119],[176,109]],{flat:1});
both('skull',(k,m)=>blob('skull','skeletal','#1c2f45',m(oval(217,80,9,8)),{hit:0,flat:1}));
blob('teeth','skeletal','#c3cedb',box(200,105,22,5),{flat:1});

// ---- muscles ----
const MUS='#b9625c';
both('trapezius',(k,m)=>blob(k,'muscular',MUS,m([[206,138],[214,142],[222,156],[258,166],[280,172],[250,182],[212,178]])));
both('neck_muscles',(k,m)=>blob(k,'muscular',MUS,m([[208,130],[217,131],[219,148],[212,166],[204,167],[204,148]])));
both('forearm_muscles',(k,m)=>blob(k,'muscular',MUS,m([[321,352],[336,344],[350,360],[359,400],[360,450],[356,474],[338,474],[329,440],[319,396]]),{ln:[m([[334,362],[343,410],[347,462]])]}));
both('upper_arm_muscles',(k,m)=>blob(k,'muscular',MUS,m([[299,230],[318,224],[333,250],[339,296],[338,336],[322,342],[309,318],[298,272]]),{ln:[m([[314,244],[324,290],[328,330]])]}));
both('deltoid',(k,m)=>blob(k,'muscular',MUS,m([[280,174],[308,178],[327,198],[332,226],[318,248],[302,232],[288,206]]),{ln:[m([[298,186],[311,206],[316,234]])]}));
both('chest_muscles',(k,m)=>blob(k,'muscular',MUS,m([[204,188],[230,180],[272,182],[289,202],[288,228],[268,248],[232,250],[206,242]]),{ln:[m([[222,206],[254,204],[280,212]]),m([[222,226],[250,226],[274,226]])]}));
for(let r=0;r<4;r++)for(const s of [-1,1])blob('abdominal_muscles','muscular',MUS,box(200+s*16,272+r*42,28,36));
both('abdominal_muscles',(k,m)=>blob('abdominal_muscles','muscular',MUS,m([[236,258],[272,250],[280,280],[272,330],[271,380],[278,420],[256,418],[236,400],[234,330]]),{ln:[m([[248,280],[268,300]]),m([[246,320],[264,340]]),m([[246,360],[264,380]])]}));
both('gluteal',(k,m)=>blob(k,'muscular',MUS,m([[258,436],[280,432],[290,470],[290,510],[276,500],[262,470]])));
both('adductors',(k,m)=>blob(k,'muscular',MUS,m([[206,500],[224,496],[230,560],[232,640],[222,650],[213,600]])));
both('quadriceps',(k,m)=>blob(k,'muscular',MUS,m([[234,480],[262,474],[284,506],[287,570],[280,650],[264,700],[242,702],[232,650],[228,560]]),{ln:[m([[252,496],[252,590],[252,680]]),m([[272,520],[273,590],[264,670]])]}));
both('calf',(k,m)=>blob(k,'muscular',MUS,m([[232,744],[250,734],[270,742],[281,780],[277,840],[266,900],[262,930],[242,930],[236,890],[227,820],[226,776]]),{ln:[m([[252,752],[254,830],[252,910]])]}));

// ---- nerves ----
const NRV='#a48fdc';
// side twigs along a nerve, kept only where they stay inside the body
const inBody=([x,y])=>{let c=false;for(let i=0,j=SKIN.length-1;i<SKIN.length;j=i++){const [a,b]=SKIN[i],[d,e]=SKIN[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
function twigs(p,gap,len){const s=sample(p,4),out=[];let side=1,n=0;for(let i=Math.round(gap/4);i<s.length-3;i+=Math.round(gap/4)){side=-side;n++;
    const a=Math.atan2(s[i+2][1]-s[i-1][1],s[i+2][0]-s[i-1][0]),l=len*(.75+.25*((n*37)%5)/2),at=(q,t,d)=>[q[0]+Math.cos(a+side*t)*d,q[1]+Math.sin(a+side*t)*d];
    const m=at(s[i],.75,l*.5),e=at(m,.4,l*.6),f=at(m,1.15,l*.42);
    if(inBody(at(m,.4,l*.85)))out.push([s[i],m,e]);if(inBody(at(m,1.15,l*.65)))out.push([m,at(m,.95,l*.22),f])}
  return out}
const nerves=(ps,w,o)=>SH.push({g:'nervous',c:NRV,z:0,k:null,ps,t:ps.flat(),w,...o});
both('nerve',(k,m)=>{const A=RT.nrv_hand_l,L=RT.nrv_foot_l,all=n=>NERVES.filter(x=>x[0]===n).map(x=>x[2]);
  const main=[A,L,...['radial','ulnar','femoral','saphenous','fibular','thigh_skin'].flatMap(all)];
  // arms and legs are separate shapes so line widths follow the age slider in each part
  const arm=p=>p[p.length-1][0]>300,T=main.flatMap(p=>twigs(p,20,17)),rib=all('rib').flatMap(p=>twigs(p,24,9));
  nerves(T.filter(arm).map(m),.6,{fine:1});nerves(T.filter(p=>!arm(p)).map(m),.6,{fine:1});nerves(rib.map(m),.5,{fine:1})});
for(const [n,w,p] of NERVES)for(const q of [p,flip(p)])nerves([q],w,{fine:/toe|finger|face|neck/.test(n)?1:0});
for(const r of ['nrv_hand_l','nrv_hand_r','nrv_foot_l','nrv_foot_r'])nerves([RT[r]],r.includes('foot')?2.4:1.9);
// the cord itself ends near the waist; below it a bundle of roots runs on (the horse's tail)
nerves([-4,-2,0,2,4].map(d=>[[200+d*.4,330],[200+d*.8,370],[200+d*1.3,410],[200+d*1.6,440]]),1);
tube('spinal_cord','nervous',NRV,7,[[200,126],[200,160],[200,250],[200,338]]);
tube('brainstem','nervous','#8b74cc',9,[[200,62],[200,87]],{z:1});
blob('cerebellum','nervous','#8b74cc',[[191.6,57],[200,55],[208.4,57],[210.9,63],[205.9,68],[200,67],[194.1,68],[189.1,63]],{z:1,ln:[[[192.4,62],[207.6,62]]]});
both('brain',(k,m)=>blob('brain','nervous',NRV,m([[200,21],[206.7,16],[216,17],[225.2,22],[231.9,31],[235.3,42],[233.6,50],[226,56],[216,54],[207.6,58],[200,55]]),{z:1,ln:[m([[205.9,30],[212.6,27],[216.8,33],[223.5,31]]),m([[206.7,46],[213.4,41],[219.3,46],[218.5,53]]),m([[223.5,42],[228.6,40],[229.4,47]])]}));

// ---- blood ----
const ART='#e2596b',VEN='#5f86d8';
for(const [r,k] of [['ven_hand_l','veins_arm_l'],['ven_hand_r','veins_arm_r'],['ven_foot_l','veins_leg_l'],['ven_foot_r','veins_leg_r']])tube(k,'circulatory',VEN,2.8,RT[r]);
['ven_head_l','ven_head_r','ven_kidney_l','ven_kidney_r'].forEach(r=>tube(null,'circulatory',VEN,2.4,RT[r]));
for(const [r,k] of [['art_hand_l','arteries_arm_l'],['art_hand_r','arteries_arm_r'],['art_foot_l','arteries_leg_l'],['art_foot_r','arteries_leg_r'],['art_head_l','carotid_l'],['art_head_r','carotid_r']])tube(k,'circulatory',ART,r.includes('head')?2.4:2.8,RT[r]);
['art_kidney_l','art_kidney_r'].forEach(r=>tube(null,'circulatory',ART,2.4,RT[r]));
tube('vena_cava_inferior','circulatory',VEN,9,[[194,268],[194,330],[195,386]]);
tube('aorta','circulatory',ART,9,[[206,262],[206,330],[206,386]]);
tube('vena_cava_superior','circulatory',VEN,9,[[194,196],[194,226]],{z:1});
tube('aorta','circulatory',ART,10,[[209,232],[206,206],[214,196],[225,203],[226,216]],{z:1});
blob('heart','circulatory',ART,[[194,220],[204,211],[216,216],[229,211],[242,222],[243,242],[232,261],[220,273],[207,262],[195,244]],{z:1,ln:[[[218,222],[213,238],[221,262]]]});

// ---- food ----
tube('salivary_glands','digestive','#dcae78',5,[[176,108],[179,113]]);tube('salivary_glands','digestive','#dcae78',5,[[224,108],[221,113]]);
tube('pharynx','digestive','#dc9a55',10,[[200,121],[200,136]]);
tube('esophagus','digestive','#dc9a55',9,RT.food_eso.slice(1));
tube('colon','digestive','#c08350',19,RT.food_colon,{z:1});
tube('appendix','digestive','#c08350',6,[[150,452],[157,462],[166,464]],{z:1});
tube('small_intestine','digestive','#e0b07a',11.5,RT.food_si,{z:1,area:[[164,390],[236,390],[240,420],[236,447],[164,448],[160,420]]});
blob('stomach','digestive','#dc9a55',[[207,282],[217,282],[224,290],[240,280],[256,290],[260,312],[250,334],[228,347],[206,350],[199,342],[204,333],[217,328],[222,314],[214,298]],{z:1});
blob('pancreas','digestive','#e2cc8c',[[196,352],[208,348],[228,350],[248,340],[254,346],[240,358],[218,362],[200,364]],{z:1});
blob('gallbladder','digestive','#93b765',oval(176,336,6.5,10,.3),{z:1});
blob('liver','digestive','#a9564a',[[132,302],[146,285],[174,280],[204,284],[220,294],[212,307],[190,316],[172,330],[150,343],[135,334]],{z:1,ln:[[[188,286],[186,300],[180,318]]]});

// ---- air ----
const LUNG='#7db4d6';
tube('diaphragm','respiratory','#5d8fb5',8,[[128,312],[148,298],[200,290],[252,298],[272,312]]);
blob('lung_l','respiratory',LUNG,[[216,184],[230,176],[246,188],[262,216],[272,252],[274,286],[262,293],[244,284],[241,268],[247,244],[245,222],[232,208],[220,206]]);
blob('lung_r','respiratory',LUNG,[[184,184],[170,176],[154,188],[138,216],[128,252],[126,286],[138,293],[160,286],[182,276],[189,250],[189,215]]);
for(let i=0;i<4;i++){tube('bronchi','respiratory','#cfe4f0',2.6,RT['air_br_l'+i]);tube('bronchi','respiratory','#cfe4f0',2.6,RT['air_br_r'+i])}
tube('bronchi','respiratory','#cfe4f0',7,RT.air_bronchus_l);tube('bronchi','respiratory','#cfe4f0',7,RT.air_bronchus_r);
tube('trachea','respiratory','#cfe4f0',11,[[200,152],[200,204]],{bumps:1});
blob('larynx','respiratory','#a9cfe2',[[191,136],[200,140],[209,136],[211,148],[200,157],[189,148]]);

// ---- the rest ----
const URI='#e3c36c';
tube('ureter_l','urinary',URI,4,RT.uri_l);tube('ureter_r','urinary',URI,4,RT.uri_r);
both('kidney',(k,m)=>blob(k,'urinary','#c27a5a',m([[236,338],[247,343],[251,356],[246,370],[236,374],[229,367],[233,356],[228,345]])));
blob('bladder','urinary',URI,[[200,470],[213,474],[219,486],[212,498],[200,502],[188,498],[181,486],[187,474]]);
both('reproductive',(k,m)=>{tube('reproductive','reproductive','#d089b4',3.6,m([[205,503],[220,492],[228,504],[220,518],[211,524]]));blob('reproductive','reproductive','#d089b4',m(oval(210,530,7,9)))});
blob('prostate','reproductive','#dba9c8',oval(200,508,7,5.5));
const END='#66c79a';
both('adrenal',(k,m)=>blob(k,'endocrine',END,m([[228,342],[234,331],[243,332],[248,344],[238,338]])));
both('thymus',(k,m)=>blob('thymus','endocrine',END,m([[200,184],[207,180],[211,188],[209,201],[202,204]])));
blob('pituitary','endocrine',END,oval(200,76,4.5,4.5));
blob('spleen','immune','#a7b96a',oval(264,322,8,15,-.35));

// ---- senses ----
both('eye',(k,m)=>blob(k,'sensory','#8fb0c6',m(oval(217,80,6.5,5))));
blob('tongue','sensory','#c97f8c',oval(200,117,9,4));

// ================= OUTLINES for clicking, hover and labels =================
function tubePoly(t,w){const s=sample(t,8),L=[],R=[];s.forEach((p,i)=>{const a=s[Math.max(0,i-1)],b=s[Math.min(s.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*w/2,ny=(b[0]-a[0])/l*w/2;L.push([p[0]+nx,p[1]+ny]);R.push([p[0]-nx,p[1]-ny])});return [...L,...R.reverse()]}
const polyD=p=>'M'+p.map(q=>r1(q[0])+' '+r1(q[1])).join('L')+'Z';
const polyA=p=>Math.abs(p.reduce((s,q,i)=>{const n=p[(i+1)%p.length];return s+q[0]*n[1]-n[0]*q[1]},0)/2);
function outlines(real){const out={};
  for(const s of SH){if(!s.k||s.hit===0||!real[s.k])continue;const p=s.area||s.p||tubePoly(s.t,s.w+2);const d=s.p||s.area?curve(p,true):polyD(p);const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);
    const o=out[s.k]||(out[s.k]={...real[s.k],d:'',area:0,bx:[1e9,1e9,-1e9,-1e9]});o.d+=d;o.area+=polyA(p);o.bx=[Math.min(o.bx[0],...xs),Math.min(o.bx[1],...ys),Math.max(o.bx[2],...xs),Math.max(o.bx[3],...ys)];o.cx=(o.bx[0]+o.bx[2])/2;o.cy=(o.bx[1]+o.bx[3])/2}
  if(out.colon){out.colon.cx=253;out.colon.cy=410}if(out.lung_l){out.lung_l.cx=258;out.lung_l.cy=240}if(out.aorta){out.aorta.cx=206;out.aorta.cy=300}
  return out}
const routes=real=>({...Object.fromEntries(FLOWS.map(f=>[f.r,sample(RT[f.r])])),...Object.fromEntries(Object.entries(real).map(([k,p])=>[k,RT[k]?sample(RT[k]):p]))});
// lymph nodes: neck, armpits, belly, groin
const NODES=[[190,146],[210,146],[183,158],[217,158],[290,232],[298,220],[110,232],[102,220],[200,372],[191,384],[209,384],[262,486],[264,500],[138,486],[136,500],[190,206],[212,206]];
const heat=()=>SKIN.filter((_,i)=>i%2===0);

// ================= DRAWING =================
// back to front; a system can be drawn in two passes so the heart sits in front of the gullet
const ORDER=[['integumentary',0],['skeletal',0],['muscular',0],['nervous',0],['circulatory',0],['digestive',0],['respiratory',0],['circulatory',1],['digestive',1],['urinary',0],['reproductive',0],['endocrine',0],['immune',0],['nervous',1],['sensory',0]];
for(const s of SH)s.d=s.ps?s.ps.map(p=>curve(p,false)).join(''):s.p?curve(s.p,true):curve(s.t,false);
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t))})`};
const cols={};const pal=c=>cols[c]||(cols[c]={line:mix(c,GAP,.35),lite:mix(c,'#ffffff',.16),dark:mix(c,GAP,.16)});
// warp: {key, d(path string) -> warped path string, k(y) -> local scale, y(y) -> local height}
function prep(s,warp){if(s.key===warp.key)return;s.key=warp.key;s.path=new Path2D(warp.d(s.d));const p=s.p||s.t,ys=p.map(q=>q[1]),lo=Math.min(...ys),hi=Math.max(...ys);s.f=warp.k((lo+hi)/2);s.y0=warp.y(lo);s.y1=warp.y(hi);s.lines=(s.ln||[]).map(l=>new Path2D(warp.d(curve(l,false))))}
function drawShape(x,s){const c=pal(s.c),f=s.f;x.lineJoin=x.lineCap='round';
  if(s.t){if(s.w>1.3){x.strokeStyle=GAP;x.lineWidth=(s.w+1.6)*f;x.stroke(s.path)}x.strokeStyle=s.c;x.lineWidth=s.w*f;x.stroke(s.path);return}
  if(s.flat){x.fillStyle=s.c;x.fill(s.path);return}
  if(s.soft){x.fillStyle=s.c;x.fill(s.path);x.strokeStyle='#5f8fae';x.lineWidth=1.4*f;x.stroke(s.path);return}
  // soft top-to-bottom shade, no outline
  const g=x.createLinearGradient(0,s.y0,0,s.y1);g.addColorStop(0,c.lite);g.addColorStop(1,c.dark);
  x.strokeStyle=GAP;x.lineWidth=1.6*f;x.stroke(s.path);x.fillStyle=g;x.fill(s.path);
  x.strokeStyle=c.line;x.lineWidth=.8*f;for(const l of s.lines)x.stroke(l)}
function draw(x,[g,z],warp,fine){for(const s of SH)if(s.g===g&&s.z===z&&(fine||!s.fine)){prep(s,warp);drawShape(x,s)}}
// one flat color per structure, for the 3D body in spin.js
const COLORS={};for(const s of SH)if(s.k&&s.hit!==0)COLORS[s.k]??=s.c;
return {COLORS,FLOWS,ORDER,NODES,outlines,routes,heat,draw};
})();

import numpy as np, cv2, json
R=json.load(open('/home/user/work/routes.json'))
O=json.load(open('/home/user/work/outlines.json'))
M=np.load('/home/user/work/meshes.npy',allow_pickle=True).item()
S=560.0
def mask(keys,sc=2):
    m=np.zeros((980*sc,400*sc),np.uint8)
    for k in keys:
        v,t=M[k]; p=np.c_[(200+v[:,0]*S)*sc,(970-v[:,1]*S)*sc]; cv2.fillPoly(m,list(p[t].astype(np.int32)),1)
    return cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
def off(p,d):
    P=np.array(p,float); n=np.zeros_like(P)
    t=np.gradient(P,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-9
    n[:,0]=-t[:,1]; n[:,1]=t[:,0]
    return (P+n*d).round(1).tolist()
def rev(p): return p[::-1]
def chaikin(p,it=2):
    P=np.array(p,float)
    for _ in range(it):
        Q=[P[0]]
        for a,b in zip(P[:-1],P[1:]): Q+= [0.75*a+0.25*b,0.25*a+0.75*b]
        Q.append(P[-1]); P=np.array(Q)
    return P.round(1).tolist()
F={}
for k,v in R.items():
    if v: F[k]=chaikin(v,1)
# head arteries / veins
F['art_head_l']=chaikin([[205,215],[208,196],[210,170],[209,140],[207,110],[205,85],[202,60],[200,40]])
F['art_head_r']=chaikin([[203,212],[194,195],[190,170],[191,140],[193,110],[195,85],[198,60],[200,40]])
F['ven_head_l']=chaikin([[202,38],[210,62],[214,95],[214,140],[208,180],[196,205],[192,222]])
F['ven_head_r']=chaikin([[198,38],[188,62],[185,95],[185,140],[188,180],[191,205],[192,222]])
# air
tr=[[200,96],[200,118],[200,140],[200,165],[200,190],[200,207]]
F['air_trachea']=tr
lm={'l':mask(['lung_l']),'r':mask(['lung_r'])}
rng=np.random.default_rng(7)
for s,(bx,by) in {'l':(222,222),'r':(178,222)}.items():
    F['air_bronchus_'+s]=chaikin([[200,207],[(200+bx)/2,214],[bx,by]])
    ys,xs=np.nonzero(lm[s]); pts=np.c_[xs,ys]/2
    for i in range(8):
        tx,ty=pts[rng.integers(len(pts))]
        mx=bx+(tx-bx)*0.45+rng.normal(0,4); my=by+(ty-by)*0.45+rng.normal(0,4)
        F[f'air_br_{s}{i}']=chaikin([[bx,by],[mx,my],[float(tx),float(ty)]])
# food
F['food_eso']=chaikin(R['food_eso'],1)
F['food_stomach']=chaikin([F['food_eso'][-1],[228,300],[246,312],[244,330],[226,338],[208,338],[196,346],[200,358]])
t=np.linspace(0,1,160)
xs=207+34*np.sin(t*23)+9*np.cos(t*57+1)
ys=364+92*t+8*np.sin(t*41)
xs[-12:]=np.linspace(xs[-12],168,12); ys[-12:]=np.linspace(ys[-12],444,12)
F['food_si']=[[200,358]]+np.c_[xs,ys].round(1).tolist()
F['food_colon']=chaikin([[168,444],[150,428],[144,396],[146,362],[154,344],[176,350],[205,356],[236,348],[256,342],[260,362],[259,400],[256,436],[248,462],[232,478],[214,486],[204,498],[201,516]],2)
F['nutri_portal']=chaikin([[205,400],[196,370],[188,345],[180,320],[170,300]])
F['nutri_liver_ivc']=chaikin([[170,300],[185,292],[193,280],[193,255],[193,235]])
# nerves
F['nrv_spine']=chaikin([[200,70],[200,95],[200,140],[200,200],[200,260],[200,330],[200,400],[200,470]])
for s in ['hand_l','hand_r','foot_l','foot_r']:
    p=F['art_'+s]; d=4 if s.endswith('_l') else -4
    F['nrv_'+s]=chaikin(off(p,d))
F['nrv_eye_l']=chaikin([[217,78],[210,66],[202,56]]); F['nrv_eye_r']=chaikin([[183,78],[190,66],[198,56]])
F['nrv_tongue']=chaikin([[200,120],[200,100],[200,80],[200,60]])
F['nrv_vagus']=chaikin([[202,80],[206,120],[206,170],[210,230],[214,300],[210,360]])
# lymph
F['lym_leg_l']=chaikin(rev(off(F['ven_foot_l'][::-1],-5))[::-1]) if False else chaikin(off(F['ven_foot_l'],-5))
F['lym_leg_r']=chaikin(off(F['ven_foot_r'],5))
F['lym_arm_l']=chaikin(off(F['ven_hand_l'],5)); F['lym_arm_r']=chaikin(off(F['ven_hand_r'],-5))
F['lym_duct']=chaikin([[200,470],[200,420],[199,372],[198,345],[197,300],[196,250],[200,210],[212,196],[224,192]])
F['lym_gut']=chaikin([[205,410],[200,385],[198,350]])
F['hrm_pituitary']=chaikin([[200,70],[203,90],[207,120],[208,160],[206,195],[205,215]])
F['hrm_adrenal_l']=chaikin([[228,318],[214,322],[198,322],[194,300],[193,260],[193,235]])
F['hrm_pancreas']=chaikin([[201,340],[196,325],[193,295],[193,255],[193,235]])
F['hrm_repro']=chaikin([[200,505],[198,480],[196,440],[194,394],[193,330],[193,260],[193,235]])
F['imm_spleen']=chaikin([[249,320],[238,330],[220,340],[200,345],[196,320],[193,280],[193,235]])
F['imm_thymus']=chaikin([[201,203],[196,212],[192,222]])
F['mar_femur_l']=chaikin([[252,600],[249,560],[244,520]]+[pt for pt in F['ven_foot_l'] if pt[1]<510][:0]+[[236,490],[214,470],[198,430],[194,394]])
F['mar_femur_r']=chaikin([[148,600],[151,560],[156,520],[164,490],[186,470],[196,430],[194,394]])
# heat points from skin outline
sk=O['skin']['d'].split('Z')[0][1:].split()
pts=np.array(list(map(float,sk))).reshape(-1,2)
heat=pts[::max(1,len(pts)//90)].round(1).tolist()
json.dump({'routes':F,'heat':heat},open('/home/user/work/routes2.json','w'),separators=(',',':'))
print(len(F),'routes', len(json.dumps(F))//1024,'KB', len(heat),'heat pts')

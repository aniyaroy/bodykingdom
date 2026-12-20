import numpy as np, cv2, json
from skimage.morphology import skeletonize
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
M=np.load('/home/user/work/meshes.npy',allow_pickle=True).item()
S=560.0; SC=3; W,H=400*SC,980*SC
def mask(keys,dil=0):
    m=np.zeros((H,W),np.uint8)
    for k in keys:
        v,t=M[k]; p=np.c_[(200+v[:,0]*S)*SC,(970-v[:,1]*S)*SC]
        cv2.fillPoly(m,list(p[t].astype(np.int32)),1)
    if dil: m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*dil+1,2*dil+1)))
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
    return m
class G:
    def __init__(s,m,thin=True):
        sk=skeletonize(m>0) if thin else (m>0)
        ys,xs=np.nonzero(sk); s.pts=np.c_[xs,ys]; idx=-np.ones(sk.shape,int); idx[ys,xs]=np.arange(len(xs))
        r=[];c=[];w=[]
        for dy in (-1,0,1):
            for dx in (-1,0,1):
                if dx==0 and dy==0: continue
                y2=ys+dy; x2=xs+dx; ok=(y2>=0)&(y2<H)&(x2>=0)&(x2<W)
                j=idx[y2[ok],x2[ok]]; good=j>=0
                r+=list(np.arange(len(xs))[ok][good]); c+=list(j[good]); w+=[np.hypot(dx,dy)]*int(good.sum())
        s.A=coo_matrix((w,(r,c)),shape=(len(xs),len(xs))).tocsr()
    def snap(s,x,y):
        d=np.hypot(s.pts[:,0]-x*SC,s.pts[:,1]-y*SC); return int(d.argmin())
    def path(s,a,b):
        i=s.snap(*a); j=s.snap(*b)
        dist,pred=dijkstra(s.A,indices=i,return_predecessors=True)
        if np.isinf(dist[j]): return None
        out=[j]
        while out[-1]!=i: out.append(pred[out[-1]])
        P=s.pts[out[::-1]]/SC
        # smooth + simplify
        P=cv2.approxPolyDP(P.astype(np.float32).reshape(-1,1,2)*10,6,False).reshape(-1,2)/10
        return [[round(float(x),1),round(float(y),1)] for x,y in P]
R={}
art=G(mask(['aorta','arteries_abdomen','arteries_thorax','arteries_head','arteries_arm_l','arteries_arm_r','arteries_leg_l','arteries_leg_r','arteries_pelvis','carotid_l','carotid_r'],dil=2))
ART_START=(205,215)  # aortic root area
targets={'head':(200,35),'hand_l':(352,540),'hand_r':(48,540),'foot_l':(262,955),'foot_r':(138,955),'kidney_l':(228,345),'kidney_r':(172,352),'gut':(200,410)}
for k,t in targets.items():
    p=art.path(ART_START,t); R['art_'+k]=p; print('art',k,None if p is None else len(p))
ven=G(mask(['vena_cava_inferior','vena_cava_superior','veins_abdomen','veins_thorax','veins_arm_l','veins_arm_r','veins_leg_l','veins_leg_r','veins_pelvis','arteries_head'],dil=2))
V_END=(192,225)
for k,t in targets.items():
    p=ven.path(t,V_END); R['ven_'+k]=p; print('ven',k,None if p is None else len(p))
air=G(mask(['pharynx','larynx','trachea','bronchi'],dil=1))
for k,t in {'lung_l':(232,240),'lung_r':(168,240)}.items():
    p=air.path((200,100),t); R['air_'+k]=p; print('air',k,None if p is None else len(p))
eso=G(mask(['pharynx','esophagus'],dil=1)); R['food_eso']=eso.path((200,105),(212,295)); print('eso',len(R['food_eso']))
col=G(mask(['colon','appendix'],dil=1)); R['food_colon']=col.path((165,440),(200,500)); print('colon',len(R['food_colon']))
for side,(a,b) in {'l':((232,355),(205,480)),'r':((170,362),(196,480))}.items():
    u=G(mask(['ureter_'+side,'kidney_'+side,'bladder'],dil=1)); R['uri_'+side]=u.path(a,b); print('uri',side,len(R['uri_'+side]))
pul=G(mask(['pulmonary_vessels','heart'],dil=1))
for k,t in {'l':(250,230),'r':(160,230)}.items():
    p=pul.path((208,232),t); R['pul_'+k]=p; print('pul',k,None if p is None else len(p))
json.dump(R,open('/home/user/work/routes.json','w'))

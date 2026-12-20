import numpy as np, cv2, json
M=np.load('/home/user/work/meshes.npy',allow_pickle=True).item()
cat={c['key']:c for c in json.load(open('/home/user/dl/oa3d/package/catalog.json'))}
for k in ['eye_l','spinal_cord','heart','skin']:
    v=M[k][0]; print(k,'mean',v.mean(0).round(3),'zmin',v[:,2].min().round(3),'zmax',v[:,2].max().round(3))
S=560.0; R=6 # raster supersample
W,H=400,980
def tosvg(v): return np.c_[200+v[:,0]*S, 970-v[:,1]*S]
res={}
for k,(v,t) in M.items():
    p=tosvg(v)*R
    mask=np.zeros((H*R,W*R),np.uint8)
    tri=p[t].astype(np.int32)
    cv2.fillPoly(mask,list(tri),255)
    mask=cv2.morphologyEx(mask,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*R+1,2*R+1)))
    cs,hier=cv2.findContours(mask,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    paths=[]
    for ci,c in enumerate(cs):
        isHole = hier[0][ci][3]!=-1
        ar=cv2.contourArea(c)/(R*R)
        if (isHole and ar<12) or ar<1.5: continue
        a=cv2.approxPolyDP(c,0.5*R,True).reshape(-1,2)/R
        if len(a)<3: continue
        paths.append('M'+' '.join(f'{x:.1f} {y:.1f}' for x,y in a)+'Z')
    z=float(v[:,2].mean()); c2=v.mean(0); bb=tosvg(v)
    res[k]=dict(d=''.join(paths), z=z, cx=float(bb[:,0].mean()), cy=float(bb[:,1].mean()),
      bbox=[float(bb[:,0].min()),float(bb[:,1].min()),float(bb[:,0].max()),float(bb[:,1].max())],
      system=cat.get(k,{}).get('system'), category=cat.get(k,{}).get('category'), label=cat.get(k,{}).get('label',k))
json.dump(res,open('/home/user/work/shapes.json','w'))
tot=sum(len(r['d']) for r in res.values()); print('total path chars',tot)
for k in sorted(res,key=lambda k:-len(res[k]['d']))[:15]: print(k,len(res[k]['d']))

import numpy as np, cv2, json
M=np.load('/home/user/work/meshes.npy',allow_pickle=True).item()
GR=json.load(open('/home/user/work/groups.json'))
cat={c['key']:c for c in json.load(open('/home/user/dl/oa3d/package/catalog.json'))}
S=560.0; R=4; W,H=400,980
group_of={}
for g,ks in GR.items():
    for k in ks: group_of.setdefault(k,g)
out={}
for k,g in group_of.items():
    v,t=M[k]; p=np.c_[(200+v[:,0]*S)*R,(970-v[:,1]*S)*R]
    m=np.zeros((H*R,W*R),np.uint8); cv2.fillPoly(m,list(p[t].astype(np.int32)),255)
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(4*R+1,4*R+1)))
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    ds=[]
    for c in cs:
        if cv2.contourArea(c)/(R*R)<2: continue
        a=cv2.approxPolyDP(c,0.9*R,True).reshape(-1,2)/R
        if len(a)>=3: ds.append('M'+' '.join(f'{x:.0f} {y:.0f}' for x,y in a)+'Z')
    bb=p/R
    out[k]=dict(g=g,label=cat[k]['label'],d=''.join(ds),cx=round(float(bb[:,0].mean()),1),cy=round(float(bb[:,1].mean()),1),
       area=float(sum(cv2.contourArea(c) for c in cs)/(R*R)))
json.dump(out,open('/home/user/work/outlines.json','w'),separators=(',',':'))
print(len(json.dumps(out))//1024,'KB')

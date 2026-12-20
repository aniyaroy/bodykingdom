import sys, json, numpy as np, pygltflib, cv2
g = pygltflib.GLTF2().load(sys.argv[1])
blob = g.binary_blob()
def acc(i):
    a=g.accessors[i]; bv=g.bufferViews[a.bufferView]
    comp={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8,5122:np.int16}[a.componentType]
    n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a.type]
    off=(bv.byteOffset or 0)+(a.byteOffset or 0)
    stride=bv.byteStride
    itemsize=np.dtype(comp).itemsize*n
    if stride and stride!=itemsize:
        raw=np.lib.stride_tricks.as_strided(np.frombuffer(blob,dtype=np.uint8,count=stride*(a.count-1)+itemsize,offset=off),shape=(a.count,itemsize),strides=(stride,1))
        return np.frombuffer(raw.tobytes(),dtype=comp).reshape(a.count,n)
    return np.frombuffer(blob,dtype=comp,count=a.count*n,offset=off).reshape(a.count,n)
def mat(node):
    if node.matrix: return np.array(node.matrix).reshape(4,4).T
    M=np.eye(4)
    t=node.translation or [0,0,0]; r=node.rotation or [0,0,0,1]; s=node.scale or [1,1,1]
    x,y,z,w=r
    R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
    M[:3,:3]=R*np.array(s); M[:3,3]=t; return M
parent={}
for i,n in enumerate(g.nodes):
    for c in (n.children or []): parent[c]=i
def world(i):
    M=mat(g.nodes[i])
    while i in parent: i=parent[i]; M=mat(g.nodes[i])@M
    return M
out={}
for i,n in enumerate(g.nodes):
    if n.mesh is None: continue
    m=g.meshes[n.mesh]; W=world(i)
    P=[];T=[]
    base=0
    for p in m.primitives:
        v=acc(p.attributes.POSITION).astype(np.float64)
        v=(W@np.c_[v,np.ones(len(v))].T).T[:,:3]
        idx=acc(p.indices).reshape(-1,3)
        P.append(v);T.append(idx+base);base+=len(v)
    out[n.name or m.name]=(np.vstack(P),np.vstack(T))
np.save('/home/user/work/meshes.npy',{k:(v[0],v[1]) for k,v in out.items()},allow_pickle=True)
allv=np.vstack([v for v,_ in out.values()])
print(len(out),'meshes; bounds',allv.min(0),allv.max(0))
print(sorted(out.keys())[:200])

import numpy as np, json, cv2
from PIL import Image
S=560.0; SC=2  # svg units -> px
W,H=400*SC,980*SC
GROUPS={
 'integumentary':['skin'],
 'skeletal':['skull','mandible','teeth','spine_cervical','spine_thoracic','spine_lumbar','clavicle_l','clavicle_r','scapula_l','scapula_r','sternum','ribs_l','ribs_r','humerus_l','humerus_r','forearm_l','forearm_r','hand_l','hand_r','pelvis','femur_l','femur_r','patella_l','patella_r','lower_leg_l','lower_leg_r','foot_l','foot_r'],
 'muscular':['abdominal_muscles','adductors_l','adductors_r','calf_l','calf_r','chest_muscles_l','chest_muscles_r','deltoid_l','deltoid_r','foot_muscles_l','foot_muscles_r','forearm_muscles_l','forearm_muscles_r','gluteal_l','gluteal_r','hamstrings_l','hamstrings_r','hand_muscles_l','hand_muscles_r','iliopsoas_l','iliopsoas_r','neck_muscles_l','neck_muscles_r','quadriceps_l','quadriceps_r','rotator_cuff_l','rotator_cuff_r','shin_muscles_l','shin_muscles_r','shoulder_muscles_l','shoulder_muscles_r','trapezius_l','trapezius_r','upper_arm_muscles_l','upper_arm_muscles_r','back_muscles_l','back_muscles_r','pelvic_floor'],
 'nervous':['brain','brainstem','cerebellum','spinal_cord','cranial_nerves'],
 'sensory':['eye_l','eye_r','tongue'],
 'circulatory':['heart','aorta','arteries_abdomen','arteries_thorax','arteries_head','arteries_arm_l','arteries_arm_r','arteries_leg_l','arteries_leg_r','arteries_pelvis','carotid_l','carotid_r','coronary_arteries','vena_cava_inferior','vena_cava_superior','veins_abdomen','veins_thorax','veins_arm_l','veins_arm_r','veins_leg_l','veins_leg_r','veins_pelvis','pulmonary_vessels'],
 'respiratory':['lung_l','lung_r','trachea','bronchi','larynx','diaphragm'],
 'digestive':['esophagus','stomach','liver','gallbladder','small_intestine','colon','appendix','salivary_glands','pharynx','pancreas'],
 'endocrine':['pituitary','adrenal_l','adrenal_r','pancreas','thymus'],
 'immune':['spleen','thymus'],
 'urinary':['kidney_l','kidney_r','ureter_l','ureter_r','bladder'],
 'reproductive':['prostate','reproductive'],
}
L=np.array([-0.45,0.55,0.70]); L/=np.linalg.norm(L)
rng=np.random.default_rng(1)
# with owner, also returns which key shows at each pixel (its place in keys, or -1)
def render(keys,M,owner=False):
    own=np.full(H*W,-1); zb=np.full(H*W,-9.0); val=np.zeros((H*W,3),np.float32)
    for ki,k in enumerate(keys):
        v,t=M[k]
        # vertex normals
        fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
        vn=np.zeros_like(v); 
        for i in range(3): np.add.at(vn,t[:,i],fn)
        vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-12
        p=np.c_[(200+v[:,0]*S)*SC,(970-v[:,1]*S)*SC]
        a=p[t]; e1=a[:,1]-a[:,0]; e2=a[:,2]-a[:,0]; area=np.abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0])/2
        n=np.clip(np.ceil(area*6).astype(int),3,4000)
        tri=np.repeat(np.arange(len(t)),n)
        r1=rng.random(len(tri)); r2=rng.random(len(tri)); m=r1+r2>1; r1[m]=1-r1[m]; r2[m]=1-r2[m]
        b0=1-r1-r2
        T=t[tri]
        P=b0[:,None]*p[T[:,0]]+r1[:,None]*p[T[:,1]]+r2[:,None]*p[T[:,2]]
        Z=b0*v[T[:,0],2]+r1*v[T[:,1],2]+r2*v[T[:,2],2]
        N=b0[:,None]*vn[T[:,0]]+r1[:,None]*vn[T[:,1]]+r2[:,None]*vn[T[:,2]]
        N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
        xi=P[:,0].astype(int); yi=P[:,1].astype(int)
        ok=(xi>=0)&(xi<W)&(yi>=0)&(yi<H)
        idx=(yi*W+xi)[ok]; Z=Z[ok]; N=N[ok]
        # keep max Z per pixel
        order=np.lexsort((Z,idx)); idx=idx[order]; Z=Z[order]; N=N[order]
        last=np.r_[idx[1:]!=idx[:-1],True]
        idx=idx[last]; Z=Z[last]; N=N[last]
        upd=Z>zb[idx]
        idx=idx[upd]; Z=Z[upd]; N=N[upd]
        zb[idx]=Z; own[idx]=ki
        dif=np.clip(N@L,0,1)*0.75+0.25
        rim=np.clip(1-np.abs(N[:,2]),0,1)**1.6
        h=(L+np.array([0,0,1])); h/=np.linalg.norm(h)
        spec=np.clip(N@h,0,1)**24
        val[idx]=np.c_[dif,rim,spec]
    cov=(zb>-9).reshape(H,W).astype(np.uint8)*255
    img=(val.reshape(H,W,3)*255).astype(np.uint8)
    # fill pinholes
    k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3))
    cov2=cv2.morphologyEx(cov,cv2.MORPH_CLOSE,k)
    holes=(cov2>0)&(cov==0)
    if holes.any():
        blur=cv2.dilate(img,k)
        img[holes]=blur[holes]
    img=cv2.medianBlur(img,3)
    rgba=np.dstack([img,cv2.GaussianBlur(cov2,(3,3),0)])
    return (rgba,own.reshape(H,W)) if owner else rgba
if __name__=='__main__':
    M=np.load('/home/user/work/meshes.npy',allow_pickle=True).item()
    import os; os.makedirs('/home/user/bk2/img',exist_ok=True)
    for g,keys in GROUPS.items():
        if g=='circulatory': continue # vessels.py draws this one
        im=render(keys,M)
        Image.fromarray(im,'RGBA').save(f'/home/user/bk2/img/{g}.webp',quality=82,method=6)
        print(g, os.path.getsize(f'/home/user/bk2/img/{g}.webp')//1024,'KB')
    json.dump(GROUPS,open('/home/user/work/groups.json','w'))

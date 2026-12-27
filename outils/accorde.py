"""Accorde une carte trop lisse et contrastée au style aquarelle des premières planches."""
import sys,cv2,numpy as np
def accorde(q,graine=1):
  a=q.astype(np.float32)/255;h=cv2.cvtColor(a,cv2.COLOR_BGR2LAB);L=h[...,0]/100;N=q.shape[0]
  enc=1-np.clip((1-L)/.12,0,1) # le blanc reste blanc
  L2=.10+.90*L**.90;r=np.random.default_rng(graine);g=cv2.GaussianBlur(r.normal(0,1,(N,N)).astype(np.float32),(0,0),1.1);g/=g.std();t=cv2.GaussianBlur(r.normal(0,1,(N,N)).astype(np.float32),(0,0),9);t/=t.std()
  L2=np.where(L>.985,L,L2+(1-enc)*(g*.022+t*.012));net=L2-cv2.GaussianBlur(L2.astype(np.float32),(0,0),1.2);L2=L2+.35*net
  h[...,0]=np.clip(L2,0,1)*100;h[...,1]*=.90;h[...,2]*=.84
  return (np.clip(cv2.cvtColor(h.astype(np.float32),cv2.COLOR_LAB2BGR),0,1)*255).astype(np.uint8)
if __name__=='__main__':
  for i,f in enumerate(sys.argv[1:]):cv2.imwrite(f,accorde(cv2.imread(f),i),[cv2.IMWRITE_WEBP_QUALITY,86])

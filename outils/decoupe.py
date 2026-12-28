"""Découpe une planche de 3 x 3 dessins sur fond blanc en 9 cartes carrées.
python3 outils/decoupe.py planches/01.png sortie/ [premier numéro]"""
import sys,os,cv2,numpy as np
src,out,n0=sys.argv[1],sys.argv[2],int(sys.argv[3]) if len(sys.argv)>3 else 0
os.makedirs(out,exist_ok=True)
im=cv2.imread(src).astype(np.float32);H,W=im.shape[:2]
blanc=np.median(im[im.min(2)>235],0);im=np.clip(im*(255/np.minimum(blanc-2,253)),0,255)
flou=cv2.GaussianBlur(im,(0,0),1.5);M=((255-flou.min(2))>9).astype(np.uint8)
D=cv2.dilate(M,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)));n,l,s,c=cv2.connectedComponentsWithStats(D)
case=np.full(n,-1);
for i in range(1,n):
  if s[i,4]>150:
    k=min(2,int(c[i][1]*3/H))*3+min(2,int(c[i][0]*3/W));case[i]=k
    if s[i,2]>W*.5 or s[i,3]>H*.5:print('attention : deux dessins se touchent, case',k+1)
carte=case[l]
for k in range(9):
  m=(carte==k)
  if not m.any():print('case vide',k+1);continue
  y,x=np.where(m&(M>0));y0,y1,x0,x1=y.min(),y.max()+1,x.min(),x.max()+1
  a=cv2.GaussianBlur(cv2.dilate(m.astype(np.uint8),np.ones((5,5))).astype(np.float32),(0,0),1.5)[...,None]
  z=(im*a+255*(1-a))[y0:y1,x0:x1];h,w=z.shape[:2];t=int(max(h,w)*1.10);q=np.full((t,t,3),255,np.float32);q[(t-h)//2:(t-h)//2+h,(t-w)//2:(t-w)//2+w]=z
  q=cv2.resize(q,(400,400),interpolation=cv2.INTER_AREA if t>400 else cv2.INTER_CUBIC);cv2.imwrite(f'{out}/{n0+k}.webp',np.clip(q,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,101])

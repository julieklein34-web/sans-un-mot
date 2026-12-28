"""Refait la série « Aquarelles » : une ligne de noms.txt par planche (planches/01.png, 02.png…).
python3 outils/serie.py"""
import json,re,os,shutil,subprocess,sys,cv2,numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));sys.path.insert(0,'outils');sys.dont_write_bytecode=True
from accorde import accorde
PAPIER='fbf8f3' # teinte du fond, la même que --papier dans style.css
O='images/aquarelles';A_ACCORDER={3} # planches trop lisses
B=[l.strip() for l in open('outils/noms.txt') if l.strip()] # « +18:: » en début de ligne : toute la planche est réservée aux parties +18 ; « +18: » devant un nom : cette carte seulement ; « -: » : carte retirée du jeu, qui garde son numéro
T=[('+18:' if l.startswith('+18::') else '')+n for l in B for n in l.removeprefix('+18::').split('|')]
L=[[n.removeprefix('+18:').removeprefix('-:') for n in T[i:i+9]] for i in range(0,len(T),9)];retirees=[i for i,n in enumerate(T) if n.startswith('-:')];adultes=[i for i,n in enumerate(T) if n.startswith('+18:')];shutil.rmtree(O,ignore_errors=True)
for p,noms in enumerate(L,1):
  assert len(noms)==9 and B[p-1].count('|')==8,p
  subprocess.run([sys.executable,'outils/decoupe.py',f'planches/{p:02d}.png',O,str((p-1)*9)],check=True)
  if p in A_ACCORDER:
    for i in range((p-1)*9,p*9):cv2.imwrite(f'{O}/{i}.webp',accorde(cv2.imread(f'{O}/{i}.webp'),i),[cv2.IMWRITE_WEBP_QUALITY,101])
teinte=np.array([int(PAPIER[i:i+2],16) for i in(4,2,0)],np.float32)/255
for f in os.listdir(O):
  cv2.imwrite(f'{O}/{f}',np.round(cv2.imread(f'{O}/{f}')*teinte).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86])
noms=sum(L,[]);assert len(set(noms))==len(noms)==len(os.listdir(O))
t=open('js/images.js').read();t,k=re.subn(r"  (objets|aquarelles): .*\n",lambda m:"  aquarelles: { nom: 'Aquarelles', dossier: 'images/aquarelles/', noms: "+json.dumps(noms,ensure_ascii=False)+(", adultes: "+json.dumps(adultes) if adultes else "")+(", retirees: "+json.dumps(retirees) if retirees else "")+" },\n",t);assert k==1
open('js/images.js','w').write(t);print(len(noms)-len(retirees),'cartes en jeu')

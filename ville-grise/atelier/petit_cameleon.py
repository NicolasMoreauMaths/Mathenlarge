# À lancer après assemble.py : détoure le caméléon gris pour la barre du haut (cameleon-gris.webp) et note sa place dans scenes.js.
import json,os,numpy as np
from PIL import Image
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); J=D+'/scenes.js'; tete,s=open(J).read().split('window.SCENES = '); R=json.loads(s.rstrip().rstrip(';'))
g=np.array(Image.open(D+'/q1-gris.webp').convert('RGBA')); H,W=g.shape[:2]; a=np.zeros((H,W))
for i,b in enumerate(R['1']['bandes']):
    m=np.array(Image.open(f'{D}/q1-bande-{i+1:02d}.webp').convert('RGBA'))[...,3]; x,y=round(b[0]*W/100),round(b[1]*H/100); h,w=m.shape; a[y:y+h,x:x+w]+=m
a=np.minimum(a,255); plein=a>40
def etale(z):
    n=z.copy(); n[1:]|=z[:-1]; n[:-1]|=z[1:]; n[:,1:]|=z[:,:-1]; n[:,:-1]|=z[:,1:]; return n
# l'œil et la bouche ne sont dans aucune bande : on bouche ces trous (pas celui de la queue enroulée)
dehors=np.zeros_like(plein); dehors[0]=True
while 1:
    n=etale(dehors)&~plein
    if n.sum()==dehors.sum(): break
    dehors=n
x=np.arange(W)/W*100; trou=~plein&~dehors&(x<37)[None,:]
for _ in range(3): trou=etale(trou)
a[trou&~dehors]=255; g[...,3]=a
ys,xs=np.where(a>8); X0,X1,Y0,Y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
Image.fromarray(g[Y0:Y1,X0:X1]).save(D+'/cameleon-gris.webp',quality=84,alpha_quality=92,method=6)
R['cameleon']=[round(float(v),3) for v in (X0/W*100,Y0/H*100,(X1-X0)/W*100,(Y1-Y0)/H*100)]; print(R['cameleon'],X1-X0,Y1-Y0)
open(J,'w').write(tete+'window.SCENES = '+json.dumps(R,separators=(',',':'))+';\n')

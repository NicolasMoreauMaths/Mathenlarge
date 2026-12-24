# Découpe les rendus en calques : une image grise, puis pour chaque question l'élément peint et la bande du caméléon.
import sys,json,os,numpy as np
from PIL import Image
SP,SORTIE=sys.argv[1],sys.argv[2]; SRC=sys.argv[3] if len(sys.argv)>3 else 'final'; os.makedirs(SORTIE,exist_ok=True); B=json.load(open(SP+'/ville/bandes.json')); OEIL=(33.24,62.4)
lis=lambda f: np.array(Image.open(f'{SP}/ville/{SRC}/{f}.png').convert('RGBA')).astype(float)
# même cadre pour les quatre quartiers
bas=[lis(f'q{q}-gris')[...,3] for q in range(1,5)]; A=np.max(bas,0)>8; ys,xs=np.where(A); H,W=A.shape; x0,x1,y0,y1=max(0,xs.min()-6),min(W,xs.max()+7),max(0,ys.min()-6),min(H,ys.max()+7); w,h=x1-x0,y1-y0; print('cadre',x0,x1,y0,y1,w,h)
R={'l':int(w),'h':int(h),'oeil':[round((OEIL[0]/100*W-x0)/w*100,2),round((OEIL[1]/100*H-y0)/h*100,2)],'pupille':round(1.05*W/w,2)}
def ecrit(a,nom,q=84): Image.fromarray(np.clip(a,0,255).round().astype('uint8'),'RGBA').save(f'{SORTIE}/{nom}.webp',quality=q,alpha_quality=92,method=6)
for q in range(1,5):
    n=len(B[str(q)]); g=lis(f'q{q}-gris')[y0:y1,x0:x1]; c=lis(f'q{q}-couleur')[y0:y1,x0:x1]; ecrit(g,f'q{q}-gris'); L={'objets':[],'bandes':[]}
    for nom,a in (('gris',g),('couleur',c)):
        im=Image.fromarray(a.round().astype('uint8'),'RGBA'); im=im.resize((420,round(420*h/w)),Image.LANCZOS); im.save(f'{SORTIE}/q{q}-mini-{nom}.webp',quality=80,method=6)
    for t,cle in (('objet','objets'),('bande','bandes')):
        for i in range(n):
            m=lis(f'q{q}-{t}{i//3}')[y0:y1,x0:x1]; a=m[...,i%3]/255*m[...,3]/255; a=1-(1-a)**2.3; a[a<.03]=0; ys,xs=np.where(a>0)
            if not len(ys): print('VIDE',q,t,i); L[cle].append(None); continue
            X0,X1,Y0,Y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; o=c.copy(); o[...,3]=a*255; o[a==0,:3]=o[a>0,:3].mean(0); ecrit(o[Y0:Y1,X0:X1],f'q{q}-{t}-{i+1:02d}',82)
            sy,sx=np.where(a>.5); L[cle].append([round(float(v),3) for v in (X0/w*100,Y0/h*100,(X1-X0)/w*100,(Y1-Y0)/h*100)]); 
            if len(sy)<300: print('petit',q,t,i+1,len(sy))
    R[q]=L
open(SORTIE+'/scenes.js','w').write('// Fabriqué par atelier/assemble.py : place de chaque calque, en % de la scène [gauche, haut, largeur, hauteur]\nwindow.SCENES = '+json.dumps(R,separators=(',',':'))+';\n')

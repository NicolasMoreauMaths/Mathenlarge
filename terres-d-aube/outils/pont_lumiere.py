# Le pont de lumière de Mirelac : le calque rendu par calque.py devient une passerelle dorée, avec des bords et des marches qui brillent.
import os,sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import numpy as np;from PIL import Image,ImageDraw;from scipy.ndimage import distance_transform_edt as dt,gaussian_filter as gf
S=__import__('os').environ['ATELIER'];f=S+'/jeu/images/calques/pont_lumiere.webp';src=S+'/rendu/pont_brut.png'
if not os.path.exists(src):Image.open(f).convert('RGBA').save(src)
a=np.asarray(Image.open(src)).astype(np.float32)/255;al=a[...,3];h,w=al.shape
BG,HG,HD,BD=[np.array(p,float) for p in((90,632),(365,51),(519,88),(255,640))] # les quatre coins, dans l'image
def poly(P):i=Image.new('L',(w*4,h*4));ImageDraw.Draw(i).polygon([(x*4,y*4) for x,y in P],fill=255);return np.asarray(i.resize((w,h),Image.BOX)).astype(np.float32)/255
pont=poly([BG,HG,HD,BD]);bois=(a[...,0]<.80)&(a[...,0]>a[...,2]*.98)&(np.mgrid[:h,:w][0]>505);pont=pont*(1-gf(bois.astype(np.float32),.7)) # le quai passe devant
u=(BG-HG);lo=np.linalg.norm(u);yy,xx=np.mgrid[:h,:w];n=np.array([(HD-HG)[1],-(HD-HG)[0]]);n=n/np.linalg.norm(n);n=n if n@u>0 else -n;q=((xx-HG[0])*n[0]+(yy-HG[1])*n[1])/(u@n) # 0 en haut, 1 en bas
N=9;fr=(q*N)%1;joint=np.minimum(fr,1-fr)*lo/N;marche=np.exp(-(joint/3.2)**2);bord=np.exp(-np.maximum(dt(pont>.5)-2,0)/6.)
g=np.random.default_rng(4);nuage=gf(g.normal(size=(h,w)),14);nuage=nuage/nuage.std();ton=np.clip(.5+.16*nuage+.35*(.5-np.abs(fr-.5)*1.4),0,1)[...,None]
co=np.array([1.,.74,.30],np.float32)*(1-ton)+np.array([1.,.90,.58],np.float32)*ton;k=np.clip(np.maximum(bord,marche*.8),0,1)[...,None];co=co*(1-k)+np.array([1,.98,.84],np.float32)*k
px=pont[...,None];o=a[...,:3]*(1-px)+co*px;halo=(np.exp(-dt(pont<.5)/20.)*(1-pont)*.6*(~bois))[...,None];o=o*(1-halo)+np.array([1,.88,.52],np.float32)*halo
Image.fromarray((np.clip(np.concatenate([o,al[...,None]],-1),0,1)*255+.5).astype(np.uint8)).save(f,quality=90,method=5);print(os.path.getsize(f)//1024,'Ko')
# Le pont ne bouge pas avec l'eau : même valeur que le bois du quai dans les données.
fd=S+'/jeu/images/calques/pont_lumiere_donnees.webp';d=np.asarray(Image.open(fd)).copy();H,W=d.shape[:2];z=np.asarray(Image.fromarray(((dt(pont<.5)<7)*255).astype(np.uint8)).resize((W,H),Image.BOX))>90;d[z]=d[int(H*.96),int(W*.28)];Image.fromarray(d).save(fd,lossless=True);print(d[int(H*.96),int(W*.28)],d[int(H*.5),int(W*.9)])

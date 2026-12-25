# Le décor de la boutique de Fanchon : le mur de son atelier (gros plan « atelier_fanchon »), derrière le comptoir de bois.
import os,sys
import numpy as np;from PIL import Image,ImageFilter
S=__import__('os').environ['ATELIER']
R=S+'/jeu/peintures/duel/';COUPE=474/1080
for q in('','_l','_g'):
    fc,ff=R+f'comptoir_aube{q}.webp',R+f'atelier_fanchon_aube{q}.webp'
    if not os.path.exists(fc) or not os.path.exists(ff):continue
    c=Image.open(fc).convert('RGB');W,H=c.size;f=Image.open(ff).convert('RGB').resize((W,H),Image.LANCZOS);k=H/1080
    a=np.asarray(f).astype(np.float32);x0,x1,d=int(1158*k),int(1254*k),int(-96*k);p=a.copy();p[:,x0:x1]=a[:,x0+d:x1+d];m=np.zeros((H,W,1),np.float32);m[int(322*k):,x0:x1]=1;m=np.asarray(Image.fromarray((m[...,0]*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3*k))).astype(np.float32)[...,None]/255;a=a*(1-m)+p*m;a=np.asarray(Image.fromarray(np.clip(a,0,255).astype(np.uint8)).crop((int(50*k),0,W,H)).resize((W,H),Image.LANCZOS)).astype(np.float32) # la scie, vue par la tranche
    h=int(COUPE*H);dy=int(146*k);b=np.asarray(c).astype(np.float32)*np.array([1.04,.94,.82],np.float32);haut=a[dy:dy+h+int(6*k)]
    v=np.arange(H)[:,None,None];o=b.copy();o[:haut.shape[0]]=haut;t=np.clip((v-h)/(3*k),0,1);o=o*(1-t)+b*t;o[:h]*=(1-.28*np.clip((v[:h]-h+60*k)/(60*k),0,1)) # l'ombre du comptoir sur le mur
    Image.fromarray(np.clip(o,0,255).astype(np.uint8)).save(R+f'comptoir_fanchon_aube{q}.webp',quality=88);print(q,W,H)
D=Image.open(R+'comptoir_donnees.webp');E=np.asarray(D).copy();g=np.asarray(Image.open(R+'atelier_fanchon_donnees.webp').convert(D.mode).resize(D.size));h=int(COUPE*D.height);dy=int(146/1080*D.height);E[:h]=g[dy:dy+h];Image.fromarray(E).save(R+'comptoir_fanchon_donnees.webp',lossless=True)

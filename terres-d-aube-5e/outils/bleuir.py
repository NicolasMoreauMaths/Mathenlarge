# Aucun jaune chez Naël : les teintes chaudes d'une image glissent vers le mauve.  bleuir.py image.webp …
import sys,numpy as np;from PIL import Image
for f in sys.argv[1:]:
    i=Image.open(f).convert('RGBA');h=np.asarray(i.convert('RGB').convert('HSV')).astype(np.float32);d=h[...,0]/255*360;d=np.where(d>340,d-360,d);w=np.clip((d+14)/8,0,1)*np.clip((78-d)/14,0,1);n=np.where(w>.02,(272+(d-40)*.5)*1.0,d);g=np.where(w>.02,n,d);o=h.copy();o[...,0]=(g%360)/360*255;o[...,1]=h[...,1]*(1-.22*w)
    r=Image.fromarray(np.clip(o,0,255).astype(np.uint8),'HSV').convert('RGB');r.putalpha(i.getchannel('A'));r.save(f,quality=90,method=5);print(f[-20:],int((w>.5).mean()*100),'%')

"""Trame de journal : python trame.py <photos.png…>  →  journal-college/*.webp, noir et blanc, points de 3 pixels d'écran"""
import sys,math,numpy as np
from PIL import Image,ImageFilter,ImageOps
for f in sys.argv[1:]:
    g=ImageOps.autocontrast(Image.open(f).convert('L').resize((600,400)),cutoff=(1,1)).filter(ImageFilter.GaussianBlur(.7));a=np.asarray(g,float)/255;a=a**.78;h,w=a.shape;y,x=np.mgrid[:h,:w];p=5.2;t=math.radians(45)
    u=(x*math.cos(t)+y*math.sin(t))*2*math.pi/p;v=(-x*math.sin(t)+y*math.cos(t))*2*math.pi/p;s=(np.cos(u)+np.cos(v))/4+.5
    k=np.clip((a-s*.86-.07)*3.2+.5,0,1);k=.62*k+.38*a;o=28+k*(250-28);n=f.split('/')[-1][:-4]
    Image.fromarray(o.astype('uint8')).save(f'journal-college/{n}.webp',quality=72);print(n,end=' ')

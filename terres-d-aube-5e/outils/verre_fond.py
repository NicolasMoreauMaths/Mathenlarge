# Rend transparent le fond des cuves et de la colonne (images/objets) : on voit la lumière jusqu'en bas. Part des images d'origine gardées dans rendu/obj5/orig.
from PIL import Image,ImageFilter;import numpy as np;S='/atelier/'
for n in('colonne','cuve_a','cuve_b'):
    im=Image.open(S+f'rendu/obj5/orig/{n}.webp').convert('RGBA');a=np.asarray(im).astype(np.float32);w=a.shape[1]//3;q=a[:,:w]
    rb=q[...,0]-q[...,2];blanc=q[...,:3].min(-1)>222;fond=(q[...,3]>150)&(rb<92)&~blanc;m=Image.fromarray((fond*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(.8));k=np.asarray(m)/255.;k[blanc]=0
    q[...,3]*=1-k*.88;a[:,:w]=q;Image.fromarray(a.clip(0,255).astype(np.uint8)).save(S+f'essai5/images/objets/{n}.webp',quality=92,method=5)

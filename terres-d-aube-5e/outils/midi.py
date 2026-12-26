# Fabrique le portrait de Midi : celui d'Hélène, passé en lumière bleue avec des lignes d'écran.
from PIL import Image;import numpy as np;D='/atelier/essai5/portraits/'
im=Image.open(D+'helene_calme.webp').convert('RGBA');a=np.asarray(im).astype(np.float32)/255;y=a[...,:3]@np.array([.3,.59,.11],np.float32);h,w=y.shape
r=np.stack([np.clip(y*1.15-.18,0,1)**1.3,np.clip(y*1.05+.1,0,1),np.clip(y*.75+.42,0,1)],-1);l=(np.arange(h)%6<2)[:,None];r=np.clip(r*np.where(l,.8,1.06)[...,None],0,1);al=a[...,3]*np.where(l,.82,.95)
Image.fromarray((np.concatenate([r,al[...,None]],-1)*255+.5).astype(np.uint8)).save(D+'midi_calme.webp',quality=88,method=5)

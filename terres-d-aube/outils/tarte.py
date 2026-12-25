# La tarte vue de dessus : on ôte le plat blanc, on dore la pâte, on rougit la confiture.  python3 tarte.py
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
S=__import__('os').environ['ATELIER']+'/jeu/images/manip/';i=Image.open(S+'tarte.webp').convert('RGBA');n=min(i.size);r=int(n*.452);c=i.width//2,i.height//2;i=i.crop((c[0]-r,c[1]-r,c[0]+r,c[1]+r)).resize((640,640),Image.LANCZOS)
a=np.asarray(i).astype(float)/255;y,x=np.mgrid[0:640,0:640];d=np.hypot(x-319.5,y-319.5)/320;rgb=a[...,:3];l=rgb@np.array([.3,.59,.11]);creme=(rgb[...,2]>.62)&(rgb[...,1]>.85);conf=(rgb[...,1]<.68)&(d<.66)
C=np.where(creme[...,None],np.array([.99,.80,.46])*(.86+.18*(1-d[...,None])),np.where(conf[...,None],np.array([.80,.13,.20]),np.array([.93,.62,.27])*(l[...,None]/.78)**1.8)) # croisillon doré, confiture rouge dans les trous
C=C*(1-.35*np.clip((d-.86)/.14,0,1)[...,None]);m=Image.new('L',(2560,2560));ImageDraw.Draw(m).ellipse((8,8,2551,2551),fill=255);m=m.resize((640,640),Image.LANCZOS)
o=Image.fromarray((np.clip(C,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1)).convert('RGBA');o.putalpha(m);o.save(S+'tarte.webp',quality=92)
import sys
if 'pierre' not in sys.argv:sys.exit() # python3 tarte.py pierre : la Pierre devient grise, pour prendre la couleur que le jeu lui donne
b=Image.open(S+'pierre_aube.webp').convert('RGBA');q=np.asarray(b).astype(float);g=np.clip(q[...,:3]@np.array([.3,.59,.11])*1.12,0,255);Image.fromarray(np.dstack([g,g,g,q[...,3]]).astype(np.uint8)).save(S+'pierre_aube.webp',quality=92)

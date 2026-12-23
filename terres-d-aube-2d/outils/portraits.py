# Grands portraits des dialogues : buste détouré, léger aspect peint.  python portraits.py
import os,sys,glob;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import numpy as np;from PIL import Image,ImageFilter
from peinture import peindre
S=os.environ['ATELIER'];R=S+'/jeu/portraits/grand/';os.makedirs(R,exist_ok=True)
for d in sorted(glob.glob(S+'/rendu/portraits/*')):
    if not glob.glob(d+"/*.png"):continue
    n=os.path.basename(d);im=Image.open(sorted(glob.glob(d+'/*.png'))[0]).convert('RGBA');im=im.crop(im.getchannel('A').getbbox());hum=im.height>im.width*1.2 or n=='pecheur'
    if hum:im=im.crop((0,0,im.width,min(im.height,int(im.height*(.66 if n!='pecheur' else .74)))))
    a=np.asarray(im).astype(np.float32)/255;al=a[...,3:];rgb=np.clip(peindre(a[...,:3]*al,3,.45,.5)/np.maximum(al,.02),0,1);rgb=np.where(al>.02,rgb,0)
    if hum:rgb,al=rgb[:-5],al[:-5];im=im.crop((0,0,im.width,im.height-5)) # bord bas net
    H=748;W=790 if n=='ysee' else 616;k=min(W/im.width,(H-6)/im.height);q=Image.fromarray((np.concatenate([rgb,al],-1)*255+.5).astype(np.uint8)).resize((int(im.width*k),int(im.height*k)),Image.LANCZOS)
    o=Image.new('RGBA',(W,H));o.paste(q,((W-q.width)//2,H-q.height));o.save(R+n+'.webp',quality=90);print(n,im.size,os.path.getsize(R+n+'.webp')//1024,'Ko')

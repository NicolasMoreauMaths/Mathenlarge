# Aperçus des décors de duel (exr) côte à côte : voir_arene.py <largeur> <noms…> -> rendu/pl.png
import sys,os,OpenEXR,numpy as np
from PIL import Image
S=__import__('os').environ['ATELIER'];S+='/rendu/';W=sys.argv[1];L=[]
for n in sys.argv[2:]:
    p=np.nan_to_num(OpenEXR.File(S+f"decor/arene_{n if n.endswith('_nuit') else n+'_aube'}_{W}.exr").channels()['ViewLayer.Combined'].pixels[...,:3]);p=np.clip(p,0,None)**(1/2.2);L.append(Image.fromarray((np.clip(p,0,1)*255).astype('uint8')).resize((800,450)))
o=Image.new('RGB',(1600,450*((len(L)+1)//2)))
for i,k in enumerate(L):o.paste(k,(i%2*800,i//2*450))
o.save(S+'pl.png')

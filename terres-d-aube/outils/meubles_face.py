# À lancer après meubles_chambre.py : trois modèles sont faits de dos ; on les présente de face (le premier des quatre côtés), et on bouche les petits éclats noirs.
import json,os
import numpy as np;from PIL import Image
from scipy import ndimage as N
S=__import__('os').environ['ATELIER']
for n in('fauteuil','canape','lit_haut'):
    fj=S+f'/rendu/meubles/{n}.json';d=json.load(open(fj));fi=S+f'/jeu/images/meubles/{n}.webp';a=np.asarray(Image.open(fi).convert('RGBA')).copy()
    m=(a[...,3]>200)&(a[...,:3].max(-1)<26)
    if n=='fauteuil' and m.any():
        m=N.binary_dilation(m,iterations=2);i=N.distance_transform_edt(m|(a[...,3]<200),return_distances=False,return_indices=True);a[...,:3][m]=a[...,:3][i[0][m],i[1][m]];Image.fromarray(a).save(fi,quality=92)
    if not d.get('face'):d['cadres']=d['cadres'][2:]+d['cadres'][:2];d['face']=2;json.dump(d,open(fj,'w'))
    x,y,w,h=d['cadres'][0][:4];Image.fromarray(a).crop((x,y,x+w,y+h)).save(S+f'/jeu/images/objets/m_{n}.webp',quality=92);print(n,d['cadres'][0])

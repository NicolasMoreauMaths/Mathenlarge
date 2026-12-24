# Un morceau de décor dans un autre état (le pont cassé), à poser par-dessus la peinture : bords fondus, mêmes couleurs que emballer.py decor.
#   python calque.py <rendu recadré.png> <nom>
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import numpy as np;from PIL import Image;from peinture import peindre
S=__import__('os').environ['ATELIER'];im=Image.open(S+'/rendu/decor/'+sys.argv[1]).convert('RGB');a=np.asarray(im).astype(np.float32)/255;a=peindre(a,2,.35,.8)
lu=(a@np.array([.3,.59,.11],np.float32))[...,None];a=a+np.array([.055,.05,.13],np.float32)*(1-lu)**4;a=a*(1+(np.array([1.05,1.01,.94],np.float32)-1)*lu);a=np.clip(lu+(a-lu)*1.06,0,1)
h,w=a.shape[:2];y,x=np.mgrid[:h,:w];d=np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y));al=np.clip(d/55,0,1);al=al*al*(3-2*al)
import os;os.makedirs(S+'/jeu/images/calques',exist_ok=True)
o=Image.fromarray((np.concatenate([a,al[...,None]],-1)*255+.5).astype(np.uint8));o.save(S+f'/jeu/images/calques/{sys.argv[2]}.webp',quality=88,method=5);print(o.size,os.path.getsize(S+f'/jeu/images/calques/{sys.argv[2]}.webp')//1024,'Ko')
if len(sys.argv)>3: # et ses données (vent dans l'herbe, eau qui bouge), à 40 points par mètre
    import OpenEXR;from scipy.ndimage import gaussian_filter,distance_transform_edt
    ch={}
    for p in OpenEXR.File(S+'/rendu/decor/'+sys.argv[3]).parts:ch.update(p.channels)
    un=lambda m:(lambda v:v[...,0] if v.ndim==3 else v)(np.asarray(next(c.pixels for k,c in ch.items() if m in k),np.float32))
    k=next(k for k in ch if 'Position' in k);P=np.asarray(ch[k].pixels);Z=P[...,2] if P.ndim==3 else np.asarray(next(c.pixels for q,c in ch.items() if 'Position' in q and q.endswith('.Z')))
    ix=np.rint(un('Object Index')).astype(int);ma=np.rint(un('Material Index')).astype(int);ix=np.where((ix==5)&(ma==3),3,ix);ii=distance_transform_edt(ix==0,return_distances=False,return_indices=True);Z=Z[tuple(ii)];ix=ix[tuple(ii)]
    G=gaussian_filter(np.where(ix==3,np.clip((Z-.3)/3,.15,1),np.where(ix==4,.35*np.clip(Z/.3,0,1),np.where(ix==6,.8*np.clip(Z/.7,0,1),0))),2.);B=np.where(ix!=2,0,gaussian_filter(np.where(ix==2,.28,0),.8))
    d=Image.fromarray((np.stack([G*0+1,G,B],-1)*255+.5).astype(np.uint8));d.save(S+f'/jeu/images/calques/{sys.argv[2]}_donnees.webp',lossless=True,quality=100);print('donnees',d.size,(ix==2).mean())

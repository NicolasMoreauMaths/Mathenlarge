# Le carnet : livre peint « 2D Magic Book » d'OsAnimate (CC0), détouré proprement.  python livre.py <dossier du paquet>
import sys,numpy as np;from PIL import Image;from scipy.ndimage import label,gaussian_filter,binary_opening,binary_fill_holes
S=__import__('os').environ['ATELIER']
def net(f):
    a=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32);m=binary_opening(a[...,3]>170,iterations=6);l,n=label(m);k=np.argmax(np.bincount(l.ravel())[1:])+1;m=binary_fill_holes(l==k)
    a[...,3]=np.clip((gaussian_filter(m.astype(np.float32),1.6)-.35)/.5,0,1)*255;ys,xs=np.where(a[...,3]>8);return Image.fromarray(a[ys.min():ys.max()+1,xs.min():xs.max()+1].astype(np.uint8))
o=net(sys.argv[1]+'/book1.png');o.thumbnail((1600,1600),Image.LANCZOS);o.save(S+'/jeu/images/menus/livre.webp',quality=88)
k=net(sys.argv[1]+'/book2.png');k.thumbnail((320,320),Image.LANCZOS);k.save(S+'/jeu/images/objets/carnet.webp',quality=90);print(o.size,k.size)
p=Image.new('RGBA',(1100,620),(60,80,140,255));p.paste(o.resize((800,800*o.height//o.width)),(0,0),o.resize((800,800*o.height//o.width)));p.paste(k,(810,0),k);p.save(S+'/rendu/pl.png')

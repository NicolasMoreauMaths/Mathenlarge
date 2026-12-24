# Peint un décor de duel : brume avec la distance, étoiles, filtre peinture, couleurs. python finir_arene.py <nom> <nuit|aube> <largeur> [suffixe]
import sys,os,json;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import numpy as np,OpenEXR;from PIL import Image;from scipy.ndimage import gaussian_filter,median_filter,minimum_filter;from peinture import peindre
S=__import__('os').environ['ATELIER']
def lire(nom,q,W,suf=''):
    f=OpenEXR.File(S+f'/rendu/decor/arene_{nom}_{q}_{W}{suf}.exr');ch={}
    for p in f.parts:ch.update(p.channels)
    k=next(k for k in ch if 'Combined' in k and np.asarray(ch[k].pixels).ndim==3);z=next(np.asarray(c.pixels,np.float32) for n,c in ch.items() if 'Depth' in n or n.endswith('.Z') or n=='Z')
    a=np.nan_to_num(np.asarray(ch[k].pixels,np.float32)[...,:3]);z=z[...,0] if z.ndim==3 else z
    # un morceau repeint après coup (un objet ôté) est recollé avec un bord fondu
    mo=S+f'/rendu/decor/arene_{nom}_{q}_{W}_morceau.exr'
    if os.path.exists(mo):
        f2=OpenEXR.File(mo);c2={}
        for p in f2.parts:c2.update(p.channels)
        b=np.nan_to_num(np.asarray(c2[k].pixels,np.float32));zb=next(np.asarray(c.pixels,np.float32) for n,c in c2.items() if 'Depth' in n or n.endswith('.Z') or n=='Z');zb=zb[...,0] if zb.ndim==3 else zb;m=(b[...,:3].sum(-1)>0);ys,xs=np.where(m);m=np.zeros(m.shape,np.float32);g=W//80;m[ys.min()+g:ys.max()-g,xs.min()+g:xs.max()-g]=1;m=gaussian_filter(m,g/2.5);a=a*(1-m[...,None])+b[...,:3]*m[...,None];z=np.where(m>.5,zb,z)
    # la jointure entre la mer du village et le large se voit comme un fil clair : on l'efface dans l'eau lointaine
    if np.median(z)>60:return a,z*0+5 # vu du ciel : ni brume, ni retouche de l'eau
    x=next((np.asarray(c.pixels,np.float32) for n,c in ch.items() if 'Object Index' in n),None)
    if x is not None:
        x=x[...,0] if x.ndim==3 else x;m=(np.rint(x)==2)&(z>18)&(z<1e4);n=W//110|1;ys=np.where(m.any(1))[0]
        if len(ys):
            y0,y1=max(0,ys[0]),ys[-1]+1;f=np.stack([median_filter(a[y0:y1,:,c],(n,1)) for c in range(3)],-1);bon=minimum_filter(m[y0:y1].astype(np.uint8),(n,1))[...,None]>0;a=a.copy();a[y0:y1]=np.where(bon,f,a[y0:y1])
    return a,z
def peint(nom,q,W,suf='',expo=0):
    a,z=lire(nom,q,W,suf);a=np.clip(a*2**expo,0,None);a=np.where(a<=.0031308,a*12.92,1.055*np.maximum(a,1e-6)**(1/2.4)-.055);a=np.minimum(a,1)
    H=a.shape[0];ciel=z>1e4;zz=np.where(ciel,1e4,z)
    h=np.array([.33,.46,.80] if q=='nuit' else [1.,.84,.68],np.float32);b=(1-np.exp(-np.maximum(0,zz-9)/ (60 if q=='nuit' else 55)))*(.62);b=np.where(ciel,0,b);b=gaussian_filter(b,W/900)[...,None];a=a*(1-b)+h*b
    if q=='nuit':
        r=np.random.default_rng(4);e=np.zeros((H,W),np.float32);n=200;ys=(r.random(n)**1.3*H*.6).astype(int);xs=(r.random(n)*W).astype(int);e[ys,xs]=r.random(n)**2*.9+.1;c=gaussian_filter(e,W/4200);c=c/c.max()*1.6;c+=gaussian_filter(e,W/500)/max(1e-6,gaussian_filter(e,W/500).max())*.18
        m=gaussian_filter(ciel.astype(np.float32),1)[...,None]>.98;a=a+m*np.minimum(c,1)[...,None]*np.array([.9,.95,1.])*.8
    a=peindre(np.clip(a,0,1),2,.5,.5) if W>900 else a
    lu=(a@np.array([.3,.59,.11],np.float32))[...,None];om=np.array([.055,.05,.13] if q=='aube' else [.02,.04,.14],np.float32);cl=np.array([1.05,1.01,.94] if q=='aube' else [1.,1.,1.04],np.float32)
    a=a+om*(1-lu)**4;a=a*(1+(cl-1)*lu);a=lu+(a-lu)*1.08;return np.clip(a,0,1),z
if __name__=='__main__':
    im=lambda a:Image.fromarray((a*255+.5).astype(np.uint8));nom,q,W=sys.argv[1],sys.argv[2],int(sys.argv[3])
    if len(sys.argv)>4:
        ims=[im(peint(nom,q,W,s)[0]) for s in sys.argv[4:]];w,h=ims[0].size;P=Image.new('RGB',(w*2+4,(h+4)*((len(ims)+1)//2)))
        for i,x in enumerate(ims):P.paste(x,((i%2)*(w+4),i//2*(h+4)))
        P.save(S+'/rendu/ar.png')
    else:im(peint(nom,q,W)[0]).save(S+'/rendu/ar.png')

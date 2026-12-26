# les retouches après rendu : l'écharpe rouge et ses deux bandes claires, la statue du dormeur
from PIL import Image,ImageFilter
import numpy as np,os,glob
P='essai5/images/objets/'
i=Image.open('rendu/obj5/foulard.png').convert('RGBA');a=np.asarray(i).astype(float)/255;c=a[...,:3];l=(c*[.3,.6,.1]).sum(-1);s=c.max(-1)-c.min(-1);b=np.clip((s-.12)*9,0,1)[...,None]
n=(l/l[a[...,3]>.9].mean())[...,None];r=np.clip(n**1.05*np.array([.74,.13,.15])+np.clip(n-1.25,0,1)*.3,0,1);w=np.clip((l[...,None]/.36)*np.array([.93,.86,.74]),0,1)
a[...,:3]=r*(1-b)+w*b;o=Image.fromarray((a*255).astype('uint8'));o=o.crop(o.getchannel('A').getbbox());o.thumbnail((420,420));o.save(P+'foulard.webp',quality=88)
f=sorted(glob.glob('rendu/persos/givrot/Idle_0_*.png'))[0];g=Image.open(f).convert('RGBA');g=g.crop(g.getchannel('A').getbbox());a=np.asarray(g).astype(float);l=(a[...,:3]*[.3,.6,.1]).sum(-1)/255
r=np.random.default_rng(3).normal(0,.05,l.shape);r=np.asarray(Image.fromarray(((r+.3)*255).clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(1)))/255-.3;h=np.linspace(1,0,l.shape[0])[:,None];l=(.18+.62*l**.8+r*1.6+.2*h**2).clip(0,1)
for k,(m,d) in enumerate([(205,15),(215,18),(240,22)]):a[...,k]=l*m+d
Image.fromarray(a.clip(0,255).astype('uint8')).save(P+'dormeur.webp',quality=90)
M=Image.new('RGB',(800,340),'#3a4a78');x=0
for n in['foulard','dormeur']:
    j=Image.open(P+n+'.webp').convert('RGBA');M.paste(j,(x,10),j);x+=460
M.save('rendu/m.jpg')
# la neige et la glace du quartier gelé : plus claires, pour se lire la nuit
for s,d,g,k in[('neige_tas','neige_nuit',.78,(1.12,1.1,1.06)),('glacon','glace_nuit',1.1,(.82,1.12,1.06))]:
    a=np.asarray(Image.open(P+s+'.webp').convert('RGBA')).astype(float)/255;c=a[...,:3];l=(c*[.3,.6,.1]).sum(-1,keepdims=True)
    if s=='glacon':c=np.clip((c-l)*.75+(l-.62)*1.9+.62,0,1)
    a[...,:3]=np.clip(c**g*np.array(k),0,1);Image.fromarray((a*255).astype('uint8')).save(P+d+'.webp',quality=90)

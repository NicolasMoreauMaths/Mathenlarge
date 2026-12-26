# Le plan de la ligne, pour l'épreuve de la brume : un morceau de la peinture du lieu, passé en sépia comme un vieux tirage.
# 1 cm du plan = 20 m en vrai = 4 m du jeu ; le cadre du plan est écrit dans contenu/voyages/ligne5.json (plan : x0, x1, voie).
import json,os,numpy as np;from PIL import Image,ImageFilter;Image.MAX_IMAGE_PIXELS=None
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
V=json.load(open(S+'essai5/contenu/voyages/ligne5.json'));C=json.load(open(S+'jeu/contenu/zones/ligne5/carte.json'));Q=V['plan']
a=Image.open(S+'rendu/decor/ligne5_aube_80.png').convert('RGB');W,H=a.size;K=C['cadre'] if 'cadre' in C else None
ouest,nord,sud=-36,23,-20;px=W/72;py=H/(nord-sud)
b=a.crop((int((Q['x0']-ouest)*px),int((nord-Q['y1'])*py),int((Q['x1']-ouest)*px),int((nord-Q['y0'])*py)));b=b.resize((1400,round(1400*b.height/b.width)),Image.LANCZOS)
g=np.asarray(b.convert('L'),float)/255;g=np.clip((g-.25)/.7,0,1)**.9
# un peu de grain et des bords plus sombres
rng=np.random.default_rng(5);g=np.clip(g+rng.normal(0,.025,g.shape),0,1);h,w=g.shape;yy,xx=np.mgrid[0:h,0:w];bord=np.minimum(np.minimum(xx,w-1-xx)/(w*.05),np.minimum(yy,h-1-yy)/(h*.16)).clip(0,1);g*=.82+.18*bord
enc=np.array([70,52,34.]);pap=np.array([236,221,186.]);o=enc+(pap-enc)*g[...,None]
Image.fromarray(o.astype('uint8')).filter(ImageFilter.GaussianBlur(.6)).save(S+'essai5/images/objets/plan_ligne.webp',quality=82)
print('plan',b.size,'voie à',round((Q['y1']-13.8)/(Q['y1']-Q['y0']),3))

# Range les pièces du salon : pour chacune, une planche en gris neutre et une planche de zones (rouge : première couleur, vert : peau).
# python emballer_tenues.py corps:Rogue tete:raie …   ->  jeu/persos/tenues/<piece>[_t].webp, _d (duel), _dl (duel, téléphone), _p (portrait), et tenues.json
import sys,json,os,glob,re;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import numpy as np;from PIL import Image,ImageFilter
from peinture import peindre
S=__import__('os').environ['ATELIER'];O=S+'/jeu/persos/tenues/';os.makedirs(O,exist_ok=True)
LIEU={'':'persos','_d':'duel','_p':'portraits','_g':'luge'};REP={'':(145,216.9),'_d':None,'_p':None}
SOUS={'tete':['c_corps_Rogue'],'cape':['c_corps_Rogue'],'chapeau':['c_tete_casque_court','c_corps_Rogue'],'corps':[]} # là où une autre pièce est derrière, pas de liseré
def ranger(n,suf):
    d=f'{S}/rendu/{LIEU[suf]}/{n}';fs=sorted(glob.glob(d+'/*.png'));P=[]
    for f in fs:
        b=os.path.basename(f);m=re.match(r'(.*?)(?:_(\d))?_(\d\d)\.png',b);g,di,i=m.group(1),m.group(2) or '0',int(m.group(3));im=Image.open(f).convert('RGBA');C=im.width
        if suf=='':pied=(145,216.9)
        elif suf=='_d':pied=(C/2,C/2+.86*np.cos(np.radians(11))*360)
        else:pied=(C/2,C/2)
        a=np.asarray(im).astype(np.float32)/255;al=a[...,3:];rgb=a[...,:3]
        if al.max()<.02:P.append((g,di,i,None,None,0,0));continue
        z=np.asarray(Image.open(f'{S}/rendu/{LIEU[suf]}/{n}_t/{b}').convert('RGBA')).astype(np.float32)/255;z=z[...,:3]*z[...,3:]
        if suf in('_d','_g'):rgb=np.clip(rgb*1.12,0,1)**.86;l=(rgb@np.array([.3,.59,.11],np.float32))[...,None];rgb=np.clip(l+(rgb-l)*1.18,0,1)
        pr=peindre(rgb*al,3 if suf=='_p' else 2,.4 if suf=='_d' else .45,.5)
        if suf=='_p':m_=0*al
        else:
            m_=np.asarray(im.getchannel('A').filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.8 if suf=='_d' else .6))).astype(np.float32)[...,None]/255*(.6 if suf=='_d' else .55)
            for q in SOUS[n.split('_')[1]]:
                p=f'{S}/rendu/{LIEU[suf]}/{q}/{b}'
                if os.path.exists(p):m_=m_*(1-np.asarray(Image.open(p).convert('RGBA').getchannel('A')).astype(np.float32)[...,None]/255)
        tot=al+m_*(1-al);out=pr+np.array([.10,.07,.14])*m_*(1-al);o=Image.fromarray((np.concatenate([np.clip(out/np.maximum(tot,1e-4),0,1),tot],-1)*255+.5).astype(np.uint8))
        z=z/np.maximum(z.max(-1,keepdims=True),1e-3)*np.clip(al,0,1)/np.maximum(al,1e-3)*(z.max(-1,keepdims=True)>.05);t=Image.fromarray((np.clip(z,0,1)*255).astype(np.uint8))
        bb=o.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox();bb=(bb[0]//2*2,bb[1]//2*2,(bb[2]+1)//2*2,(bb[3]+1)//2*2);P.append((g,di,i,o.crop(bb),t.crop(bb),bb[0]-pied[0],bb[1]-pied[1]))
    V=[p for p in P if p[3]];surf=sum((p[3].width+4)*(p[3].height+4) for p in V);W=min(4096,max(256,int(surf**.5*1.08)//4*4));W=max(W,max(p[3].width for p in V)+4);V.sort(key=lambda p:-p[3].height);x=y=h=0;G={}
    pos=[]
    for p in V:
        if x+p[3].width+4>W:x=0;y+=h;h=0
        pos.append((x+2,y+2));x+=p[3].width+4;h=max(h,p[3].height+4)
    H=(y+h+3)//4*4;A=Image.new('RGBA',(W,H));T=Image.new('RGB',(W,H))
    for p,(px,py) in zip(V,pos):A.paste(p[3],(px,py));T.paste(p[4],(px,py));G.setdefault(p[0],{}).setdefault(p[1],{})[p[2]]=[px,py,p[3].width,p[3].height,round(p[5],1),round(p[6],1)]
    for p in P:
        if not p[3]:G.setdefault(p[0],{}).setdefault(p[1],{})[p[2]]=0
    A.save(O+n[2:]+suf+'.webp',quality=82,method=5,alpha_quality=92);T.resize((W//2,H//2),Image.BOX).save(O+n[2:]+suf+'_t.webp',quality=62,method=5)
    if suf=='_d':A.resize((W//2,H//2),Image.LANCZOS).save(O+n[2:]+'_dl.webp',quality=82,method=5,alpha_quality=90);T.resize((W//4,H//4),Image.BOX).save(O+n[2:]+'_dl_t.webp',quality=62,method=5)
    return {g:{d:[v[i] for i in sorted(v)] for d,v in q.items()} for g,q in G.items()},(W,H),len(P)
def dossier(c):return 'c_'+c.replace(':','_')
if __name__=='__main__':
    for c in sys.argv[1:]:
        n=dossier(c);R={}
        for suf,k in(('','monde'),('_d','duel'),('_p','portrait'),('_g','luge')):R[k],t,nb=ranger(n,suf);print(c,k,t,nb,os.path.getsize(O+n[2:]+suf+'.webp')//1024,'Ko')
        json.dump(R,open(O+n[2:]+'.json','w'),separators=(',',':'))

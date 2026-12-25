# Range les images de duel.  python emballer_duel.py persos | decor <nom> <largeur rendue> [nuit|aube]
import sys,json,os,glob,re;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import numpy as np;from PIL import Image,ImageFilter;from scipy.ndimage import gaussian_filter
from peinture import peindre
S=__import__('os').environ['ATELIER'];J=S+'/jeu/';FAM=json.load(open(J+'contenu/familiers.json'))['familiers']
if sys.argv[1]=='persos':
    O=J+'persos/duel/';os.makedirs(O,exist_ok=True);D={'_lisez-moi':"Fabriqué par outils/emballer_duel.py. images = [x, y, largeur, hauteur dans la planche, décalage x, décalage y depuis les pieds]. haut = hauteur du personnage au repos. Les planches _l (téléphone) sont deux fois plus petites."}
    DUREE={'Idle':1.8,'Bite_Front':.55,'HitRecieve':.5,'Death':.8,'Dance':1.3,'Jump':.6,'Throw':.95,'Cheer':1.4,'Hit_A':.7,'Sit_Floor_Idle':2.6}
    if os.path.exists(O+'duel.json') and len(sys.argv)>2:D=json.load(open(O+'duel.json'))
    for dos in sorted(glob.glob(S+'/rendu/duel/*')):
        n=os.path.basename(dos)
        if len(sys.argv)>2 and n not in sys.argv[2:]:continue
        fs=sorted(glob.glob(dos+'/*.png'));P=[]
        if not fs:continue
        fam=n in FAM;TE=np.array(FAM.get(n,{}).get('nuance',[1,1,1]),np.float32)
        for f in fs:
            g,i=re.match(r'(.*)_(\d\d)\.png',os.path.basename(f)).groups();g='Idle' if g=='Flying' else g;im=Image.open(f).convert('RGBA');C=im.width;pp=500 if fam else 360;z=.42+(C-850)/1000 if fam else .86;c=np.cos(np.radians({'habitante':30,'fruitiere':24,'boulanger':24,'crieur':24}.get(n,11)));pied=(C/2,C/2+z*c*pp)
            a=np.asarray(im).astype(np.float32)/255;al=a[...,3:];rgb=a[...,:3]
            ec=json.load(open(S+'/atelier/monstres.json')).get(n,{}).get('eclat',[1.12,.86]);rgb=np.clip(rgb*ec[0],0,1)**ec[1];l=(rgb@np.array([.3,.59,.11],np.float32))[...,None];rgb=np.clip(l+(rgb-l)*1.18,0,1) *TE;rgb=np.clip(rgb,0,1) # plus clair et plus vif : il se bat la nuit
            pr=peindre(rgb*al,2,.4,.5)
            m=np.asarray(im.getchannel('A').filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.8))).astype(np.float32)[...,None]/255*.6
            tot=al+m*(1-al);out=pr+np.array([.09,.06,.15])*m*(1-al);o=np.concatenate([np.clip(out/np.maximum(tot,1e-4),0,1),tot],-1);im=Image.fromarray((o*255+.5).astype(np.uint8))
            b=im.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox();b=(b[0]//2*2,b[1]//2*2,(b[2]+1)//2*2,(b[3]+1)//2*2);P.append((g,int(i),im.crop(b),b[0]-pied[0],b[1]-pied[1]))
        if FAM.get(n,{}).get('vole'): # il vole : le bout de ses ailes reste au-dessus du sol, et il ne s'y pose que quand il est battu
            haut=max(0,70+max(p[4]+p[2].height for p in P if p[0]=='Idle'));nd=max([p[1] for p in P if p[0]=='Death'],default=1) or 1
            P=[(g,i,im,x,y-haut*(1-i/nd if g=='Death' else 1)) for g,i,im,x,y in P]
        surf=sum((p[2].width+4)*(p[2].height+4) for p in P);W=min(4096,max(1024,int(surf**.5*1.06)//4*4));P.sort(key=lambda p:-p[2].height);x=y=h=0;pos=[]
        vues=[] # deux poses identiques (à peine un grain d'écart) partagent la même place
        for p in P:
            a=np.asarray(p[2]).astype(np.int16);deja=next((q for b,q in vues if b.shape==a.shape and np.abs(a-b).mean()<1.2),None)
            if deja:pos.append(deja);continue
            if x+p[2].width+4>W:x=0;y+=h;h=0
            pos.append((x+2,y+2));vues.append((a,pos[-1]));x+=p[2].width+4;h=max(h,p[2].height+4)
        if y+h>8192:sys.exit(f'{n} : planche trop haute ({y+h}). Au-delà de 8192, beaucoup de cartes graphiques affichent un carré noir.')
        pl=Image.new('RGBA',(W,(y+h+3)//4*4));G={}
        for p,(px,py) in zip(P,pos):pl.paste(p[2],(px,py));G.setdefault(p[0],{})[p[1]]=[px,py,p[2].width,p[2].height,round(p[3],1),round(p[4],1)]
        idle=G['Idle'][0];D[n]={'haut':round(-idle[5]),'gestes':{g:{'duree':DUREE[g],'images':[v[i] for i in sorted(v)]} for g,v in G.items()}}
        pl.save(O+n+'.webp',quality=86,method=5,alpha_quality=90);pl.resize((pl.width//2,pl.height//2),Image.LANCZOS).save(O+n+'_l.webp',quality=86,method=5,alpha_quality=90);print(n,len(P),pl.size,os.path.getsize(O+n+'.webp')//1024,os.path.getsize(O+n+'_l.webp')//1024,'Ko')
    json.dump(D,open(O+'duel.json','w'),ensure_ascii=False,separators=(',',':'))
else:
    from finir_arene import peint,lire;import OpenEXR
    O=J+'peintures/duel/';os.makedirs(O,exist_ok=True);nom,W=sys.argv[2],int(sys.argv[3])
    for q in sys.argv[4:] or('nuit','aube'):
        a,z=peint(nom,q,W)
        VE=json.load(open(J+'contenu/zones/'+os.environ.get('ZONE','village')+'/carte.json')).get('arenes',{}).get(nom,{}).get('veillee') # une cave : tout est bleu sombre, sauf autour des lanternes [x, y, rayon, force], en part de l'image
        if VE:
            h_,w_=a.shape[:2];y_,x_=np.mgrid[:h_,:w_].astype(np.float32);L=np.zeros((h_,w_),np.float32)
            for X_,Y_,R_,F_ in VE:L+=F_*np.exp(-(((x_/w_-X_)*16/9)**2+(y_/h_-Y_)**2)/R_**2)
            a=np.clip(a*(np.array([.36,.38,.58],np.float32)+L[...,None]*np.array([1,.74,.42],np.float32)),0,1)
        im=Image.fromarray((a*255+.5).astype(np.uint8))
        for suf,w in(('_g',2560),('',1920),('_l',1280)):im.resize((w,w*9//16),Image.LANCZOS).save(O+f'{nom}_{q}{suf}.webp',quality=86,method=5);print(q+suf,os.path.getsize(O+f'{nom}_{q}{suf}.webp')//1024,'Ko')
        # rouge : proche (1) ou lointain (0) ; vert : plantes ; bleu : mer
        f=OpenEXR.File(S+f'/rendu/decor/arene_{nom}_{q}_{W}.exr');ch={}
        for p in f.parts:ch.update(p.channels)
        ca=lambda m:(lambda v:v[...,0] if v.ndim==3 else v)(np.asarray(next(c.pixels for k,c in ch.items() if m in k),np.float32))
        ix=np.rint(ca('Object Index'));R=np.clip(5/np.maximum(z,1),0,1);R=np.where(z>1e4,0,R);G=(ix==4)|(ix==3);B=(ix==2)&(z<1e4)
        d=np.stack([gaussian_filter(R,W/320),gaussian_filter(G.astype(np.float32),W/900),gaussian_filter(B.astype(np.float32),W/1600)],-1);Image.fromarray((d*255).astype(np.uint8)).resize((640,360),Image.BILINEAR).save(O+nom+'_donnees.webp',quality=92,method=5)

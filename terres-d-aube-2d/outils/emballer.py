# Range les rendus Blender pour le jeu.  python emballer.py persos | decor <ppm> | donnees
import sys,json,os,glob,re;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import numpy as np;from PIL import Image,ImageFilter
from scipy.ndimage import gaussian_filter,zoom
from peinture import peindre
Image.MAX_IMAGE_PIXELS=None
S=os.environ['ATELIER'];J=S+'/jeu/';V=json.load(open(J+'contenu/village.json'));K=V['cadre'];quoi=sys.argv[1]
if quoi=='persos':
    os.makedirs(J+'persos',exist_ok=True);os.makedirs(J+'portraits',exist_ok=True)
    DUREE={'Idle':1.9,'Walking_A':1.0,'Running_A':.72,'Walk':.8,'Cheer':1.4,'Interact':1.3,'Dance':1.6,'Sit_Floor_Idle':2.6};HUM=.84
    METRES={'Walking_A':2.5,'Running_A':3.7,'Walk':1.15}
    D={'_lisez-moi':'Fabriqué par outils/emballer.py. images[direction] = [x, y, largeur, hauteur dans la planche, décalage x, décalage y depuis les pieds]. metres : distance parcourue pendant un tour du geste.','points_par_metre':100}
    for dos in sorted(glob.glob(S+'/rendu/persos/*')):
        n=os.path.basename(dos);fs=sorted(glob.glob(dos+'/*.png'))
        if not fs:continue
        C=Image.open(fs[0]).width;hum=C==290;pied=(145,216.9) if hum else (105,145.4);P=[]
        for f in fs:
            g,d,i=re.match(r'(.*)_(\d)_(\d\d)\.png',os.path.basename(f)).groups();im=Image.open(f).convert('RGBA')
            a=np.asarray(im).astype(np.float32)/255;rgb,al=a[...,:3],a[...,3:]
            pr=peindre(rgb*al,2,.45,.5)
            # fin liseré sombre : le personnage se détache du décor peint
            m=np.asarray(im.getchannel('A').filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.6))).astype(np.float32)[...,None]/255*.55
            tot=al+m*(1-al);out=pr*1.0+np.array([.10,.07,.14])*m*(1-al);o=np.concatenate([np.clip(out/np.maximum(tot,1e-4),0,1),tot],-1);im=Image.fromarray((o*255+.5).astype(np.uint8))
            b=im.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox();P.append((g,int(d),int(i),im.crop(b),b[0]-pied[0],b[1]-pied[1]))
        surf=sum((p[3].width+2)*(p[3].height+2) for p in P);W=min(2048,max(512,int(surf**.5*1.08)));P.sort(key=lambda p:-p[3].height);x=y=h=0;pos=[]
        for p in P:
            if x+p[3].width+2>W:x=0;y+=h;h=0
            pos.append((x+1,y+1));x+=p[3].width+2;h=max(h,p[3].height+2)
        pl=Image.new('RGBA',(W,y+h));G={}
        for p,(px,py) in zip(P,pos):
            pl.paste(p[3],(px,py));q=G.setdefault(p[0],{'duree':DUREE[p[0]],**({'metres':METRES[p[0]]*(1 if hum else .7)} if p[0] in METRES else {}),'images':{}})['images'].setdefault(p[1],{});q[p[2]]=[px,py,p[3].width,p[3].height,round(p[4],1),round(p[5],1)]
        for g in G.values():g['images']={str(d):[v[i] for i in sorted(v)] for d,v in sorted(g['images'].items())}
        pl.save(J+f'persos/{n}.webp',quality=90,method=6,alpha_quality=95);D[n]={'echelle':HUM if hum else 1,'large':.42 if hum else .4,'gestes':G}
        g0='Idle' if 'Idle' in G else 'Sit_Floor_Idle';im=next(p for p in P if p[0]==g0 and p[1]==0 and p[2]==0)[3]
        if hum:w=im.width;t=im.crop((0,0,w,min(im.height,int(w*1.0))))
        else:t=im
        c=max(t.size);q=Image.new('RGBA',(c,c));q.paste(t,((c-t.width)//2,c-t.height));q.resize((220,220),Image.LANCZOS).save(J+f'portraits/{n}.webp',quality=90);print(n,len(P),pl.size,os.path.getsize(J+f'persos/{n}.webp')//1024,'Ko')
    json.dump(D,open(J+'persos/persos.json','w'),ensure_ascii=False,separators=(',',':'))
if quoi=='decor':
    # 80 points par mètre : la peinture normale et la légère (_l). 120 : la grande (_g), pour les ordinateurs à grand écran.
    ppm=sys.argv[2];os.makedirs(J+'peintures',exist_ok=True);L={};grand=int(ppm)>K['points_par_metre']
    PPM=int(ppm) if grand else K['points_par_metre'];W,H=(K['est']-K['ouest'])*PPM,round((K['nord']-K['sud'])*PPM*2**-.5)
    for q in sys.argv[3:] or('nuit','aube'):
        im=Image.open(S+f'/rendu/decor/{q}_{ppm}.png').convert('RGB');im=im.resize((W,H),Image.LANCZOS) if im.size!=(W,H) else im;a=np.asarray(im).astype(np.float32)/255
        a=peindre(a,2,.35,.8) if grand else peindre(a,2,.5,.5) # la grande garde plus de détails
        # Couleurs : ombres relevées et teintées, clairs dorés, un peu plus vif.
        lu=a@np.array([.3,.59,.11],np.float32);lu=lu[...,None];om=np.array([.055,.05,.13] if q=='aube' else [.02,.04,.14],np.float32);cl=np.array([1.05,1.01,.94] if q=='aube' else [1.,1.,1.04],np.float32)
        a=a+om*(1-lu)**4;a=a*(1+(cl-1)*lu);a=lu+(a-lu)*1.06;a=np.clip(a,0,1);im=Image.fromarray((a*255+.5).astype(np.uint8))
        if grand:
            for i in range(2):im.crop((i*W//2,0,(i+1)*W//2,H)).save(J+f'peintures/{q}_{i}_g.webp',quality=86,method=4)
            continue
        for i in range(2):
            t=im.crop((i*W//2,0,(i+1)*W//2,H));t.save(J+f'peintures/{q}_{i}.webp',quality=88,method=4);t.resize((round(W/2*.6),round(H*.6)),Image.LANCZOS).save(J+f'peintures/{q}_{i}_l.webp',quality=86,method=4)
        # lumière au sol : clarté locale floutée, 1 = plein soleil
        l=np.stack([gaussian_filter(a[...,c],45,truncate=2)[20::40,20::40] for c in range(3)],-1);y=l@np.array([.3,.59,.11])
        base=np.array([.50,.58,.92]) if q=='nuit' else np.array([1.05,.97,.88]);r=y/np.percentile(y,75);k=np.clip(.55+.45*r,.6,1.25)[...,None]
        ch=np.clip((l[...,0]-l[...,2])*3.2,0,1)[...,None] if q=='nuit' else 0
        t=base*k if q=='aube' else (base*.92*(1-ch)+np.array([1.12,.86,.62])*ch)*np.clip(k,.75,1.25);L[q]=[round(float(v),3) for v in t.ravel()];L['largeur'],L['hauteur']=l.shape[1],l.shape[0]
        im.resize((1280,round(H/4)),Image.LANCZOS).save(S+f'/rendu/vue_{q}.png')
    if not grand:json.dump({'_lisez-moi':'Fabriqué par outils/emballer.py : couleur de la lumière reçue par un personnage, du haut de l’image vers le bas.',**L},open(J+'contenu/lumiere.json','w'),ensure_ascii=False,separators=(',',':'));print({f:os.path.getsize(J+'peintures/'+f)//1024 for f in os.listdir(J+'peintures')})
if quoi=='donnees':
    import OpenEXR
    f=OpenEXR.File(S+f'/rendu/decor/donnees_{sys.argv[2]}.exr');ch={}
    for p in f.parts:ch.update(p.channels)
    print(list(ch));g=lambda *m:next(np.asarray(c.pixels,np.float32) for k,c in ch.items() if all(x in k for x in m))
    np.save(S+'/rendu/ch.npy',0);pk=next(k for k in ch if 'Position' in k);pos=np.asarray(ch[pk].pixels) if np.asarray(ch[pk].pixels).ndim==3 else np.stack([g('Position','.'+c) for c in 'XYZ'],-1);idx=np.rint(g('Object Index')).astype(int);mat=np.rint(g('Material Index')).astype(int);idx=np.where((idx==5)&(mat==3),3,idx)
    from scipy.ndimage import distance_transform_edt
    # vitres et trous : on reprend le point plein le plus proche
    ii=distance_transform_edt(idx==0,return_distances=False,return_indices=True);pos=pos[tuple(ii)];idx=idx[tuple(ii)]
    Y=pos[...,1];Z=pos[...,2];X=pos[...,0];R=np.clip((Y-K['sud']+3)/(K['nord']-K['sud']+3)*.98,0,.98);R=np.where(np.isin(idx,(1,2,4))|(idx==0),1,R)
    dur=(idx==5)&(Z<.12);R=np.where(dur,1,R)
    C=V['cote'];co=C['x']+C.get('penche',0)*Y+sum(a*np.sin(Y/l*2*np.pi+p) for a,l,p in C['vagues']);dist=X-co
    po=V['ponton'];pl=(idx==5)&(X>po['de'][0]-.3)&(np.abs(Y-po['de'][1])<1.3)&(Z<po['hauteur']+.06);R=np.where(pl,1,R)
    G=np.where(idx==3,np.clip((Z-.3)/3,.15,1),np.where(idx==4,.35*np.clip(Z/.3,0,1),0));G=gaussian_filter(G,2.)
    m=idx==2;d0=np.percentile(dist[m],.5);dm=np.max(dist[m])-d0;B=np.where(dist>d0,.07+.93*np.clip((dist-d0)/dm,0,1),.07*np.clip(1+(dist-d0)/.35,0,1));B=np.where((idx==5)|(idx==3),0,gaussian_filter(B,.8));print('rivage',d0)
    o=(np.stack([R,G,B],-1)*255+.5).astype(np.uint8);im=Image.fromarray(o)
    W,H=(K['est']-K['ouest'])*40,round((K['nord']-K['sud'])*40*2**-.5);im=im.resize((W,H),Image.NEAREST) if im.size!=(W,H) else im
    im.save(J+'peintures/donnees.webp',lossless=True,quality=100,method=6);print(im.size,os.path.getsize(J+'peintures/donnees.webp')//1024,'Ko')

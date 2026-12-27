# Range les images de l'essai.  python emballer5.py lieux | persos | portraits
import sys,json,os,glob,re;sys.path.insert(0,'/atelier/atelier')
import numpy as np;from PIL import Image,ImageFilter
from scipy.ndimage import gaussian_filter,distance_transform_edt
from peinture import peindre
S='/atelier';J=S+'/essai5/';quoi=sys.argv[1];Image.MAX_IMAGE_PIXELS=None
if quoi=='lieux':
    import OpenEXR
    EP={}
    for n,src in(('usine','usine_aube'),('zenith','zenith_nuit')):
        V=json.load(open(S+f'/cinq/zones/{n}/carte.json'));PL=json.load(open(S+f'/cinq/zones/{n}/plan.json'));K=V['cadre'];D=J+'peintures/'+n+'/';os.makedirs(D,exist_ok=True);PPM=80;W,H=(K['est']-K['ouest'])*PPM,round((K['nord']-K['sud'])*PPM*2**-.5)
        def habiller(im):
            a=np.asarray(im.convert('RGB')).astype(np.float32)/255;a=peindre(a,2,.5,.5) if n=='usine' else peindre(a,2,.3,.6);lu=(a@np.array([.3,.59,.11],np.float32))[...,None]
            if n=='usine':a=a+np.array([.055,.05,.13],np.float32)*(1-lu)**4;a=a*(1+(np.array([1.05,1.01,.94],np.float32)-1)*lu);a=lu+(a-lu)*1.06
            else:a=a+np.array([.012,.02,.055],np.float32)*(1-lu)**4;a=np.clip(a,0,1)**.92
            return np.clip(a,0,1)
        a=habiller(Image.open(S+f'/rendu/decor/{src}_80.png').resize((W,H)));im=Image.fromarray((a*255+.5).astype(np.uint8))
        for i in range(2):
            t=im.crop((i*W//2,0,(i+1)*W//2,H));t.save(D+f'aube_{i}.webp',quality=88,method=5);t.resize((round(t.width*.6),round(t.height*.6)),Image.LANCZOS).save(D+f'aube_{i}_l.webp',quality=86,method=5)
        im.resize((1200,round(H/2)),Image.LANCZOS).save(S+f'/rendu/vue5_{n}.png')
        # le même lieu, rempart coupé : la bande de la coupe se fond dans la peinture entière
        q=f'{S}/rendu/decor/{src}_80_0_0.44_coupe.png';B=np.asarray(im).astype(np.float32)/255
        if os.path.exists(q):
            c=habiller(Image.open(q));y1=round(H*(1-.44));y0=y1-c.shape[0];w=np.ones(c.shape[0],np.float32);w[:30]=np.linspace(0,1,30);w[-30:]=np.linspace(1,0,30);w=w[:,None,None];B=B.copy();B[y0:y1]=B[y0:y1]*(1-w)+c*w
        ic=Image.fromarray((B*255+.5).astype(np.uint8));ic.resize((1200,round(H/2)),Image.LANCZOS).save(S+f'/rendu/vue5_{n}_coupe.png')
        for i in range(2):
            t=ic.crop((i*W//2,0,(i+1)*W//2,H));t.save(D+f'coupe_{i}.webp',quality=88,method=5);t.resize((round(t.width*.6),round(t.height*.6)),Image.LANCZOS).save(D+f'coupe_{i}_l.webp',quality=86,method=5)
        # la porte fermée, posée par-dessus la peinture : bords fondus
        f=S+f'/rendu/decor/{src}_80_0.42_0.42.png';b=habiller(Image.open(f));h,w=b.shape[:2];y,x=np.mgrid[:h,:w];d=np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y));al=np.clip(d/26,0,1);al=al*al*(3-2*al)
        Image.fromarray((np.concatenate([b,al[...,None]],-1)*255+.5).astype(np.uint8)).save(D+'porte.webp',quality=90,method=5)
        # ce qui cache les personnages
        RR=[]
        for suf in('_coupe',''):
            ch={}
            for p in OpenEXR.File(S+f'/rendu/decor/{n}_donnees_40{suf}.exr').parts:ch.update(p.channels)
            g=lambda *m:next(np.asarray(c.pixels,np.float32) for k,c in ch.items() if all(q in k for q in m));k_=next(k for k in ch if 'Position' in k);pos=np.asarray(ch[k_].pixels);pos=pos if pos.ndim==3 else np.stack([g('Position','.'+c) for c in 'XYZ'],-1)
            un=lambda v:v[...,0] if v.ndim==3 else v;idx=np.rint(un(g('Object Index'))).astype(int);ii=distance_transform_edt(idx==0,return_distances=False,return_indices=True);pos=pos[tuple(ii)];idx=idx[tuple(ii)];Y=pos[...,1];Z=pos[...,2]
            R=np.clip((Y-K['sud']+3)/(K['nord']-K['sud']+3)*.98,0,.98);R=np.where(np.isin(idx,(1,2,4))|(idx==0)|(Z<.12),1,R);G=gaussian_filter(np.where(idx==3,np.clip((Z-.3)/3,.15,1),np.where(idx==4,.35*np.clip(Z/.3,0,1),0)),2.) if n=='usine' else R*0
            RR.append(R)
        Image.fromarray((np.stack([R,G,RR[0]],-1)*255+.5).astype(np.uint8)).save(D+'donnees.webp',lossless=True,quality=100,method=5)
        # la lumière reçue par les personnages
        l=np.stack([gaussian_filter(a[...,c],45,truncate=2)[20::40,20::40] for c in range(3)],-1);y=l@np.array([.3,.59,.11]);r=(y/np.percentile(y,75))[...,None]
        t=np.array([1.05,.97,.88])*np.clip(.55+.45*r,.6,1.25) if n=='usine' else (np.array([.62,.68,.98])*.62+.38*1.5*l/np.maximum(l.max(-1,keepdims=True),.02)*np.array([.9,.9,1.05]))*np.clip(.8+.25*r,.85,1.25)
        EP[n]={'carte':{'cadre':K},'plan':{k:PL[k] for k in('pas','grille') if k in PL},'lumiere':{'largeur':l.shape[1],'hauteur':l.shape[0],'t':[round(float(v),2) for v in t.ravel()]}};print(n,W,H,t.min(),t.max(),{f:os.path.getsize(D+f)//1024 for f in os.listdir(D)})
    from murs import murs
    for n in EP:EP[n]['plan'].update(murs(n))
    json.dump({'_lisez-moi':'Fabriqué par outils/emballer5.py : le cadre des deux époques, où l’on marche, ce qui arrête la lumière.',**EP},open(J+'contenu/epoques.json','w'),ensure_ascii=False,separators=(',',':'))
if quoi=='persos':
    DUREE={'Idle':1.9,'Walking_A':1.0,'Running_A':.72,'Interact':1.3,'Hit_A':.7,'Accroupi':1.0,'Accroupi_Idle':2.9,'Cheer':1.4,'Throw':.75,'Sit_Floor_Idle':2.6,'Assis':2.8,'Walk':.8,'Picore':1.3,'Chante':1.6,'Non':1.0,'Oui':1.0,'Danse':1.6,'Vol':.7,'Saut':1.2};METRES={'Walking_A':2.5,'Running_A':2.4,'Accroupi':1.75,'Walk':1.15}
    BETES={'flocon':1.1,'ko7':1.1,'ronce':1.1,'chat':.9,'chat2':.9,'chien':1.2,'poule':.55,'coq':.6,'cheval':2.3,'vache':2.2,'oiseau':.5,'aigle':.45,'rat':.6};LARGE={'flocon':.4,'ko7':.5,'ronce':.42,'chat':.32,'chat2':.32,'chien':.42,'poule':.26,'coq':.28,'cheval':.95,'vache':.95,'oiseau':.18,'aigle':.4,'rat':.2};BAS=('Accroupi','Accroupi_Idle');HUM=.84
    D={'_lisez-moi':'Fabriqué par outils/emballer5.py. images[direction] = [x, y, largeur, hauteur, décalage x, décalage y depuis les pieds].','points_par_metre':100}
    if os.path.exists(J+'persos/persos.json'):D.update({k:v for k,v in json.load(open(J+'persos/persos.json')).items() if isinstance(v,dict)})
    for n in sys.argv[2:] or('celeste','nael','garde','livreur','drone','robot'):
        dos=S+('/rendu/persos5/' if n in('drone','robot') or n in BETES else '/rendu/persos/')+n;P=[]
        for f in sorted(glob.glob(dos+'/*.png')):
            g,d,i=re.match(r'(.*)_([\d.]+)_(\d\d)\.png',os.path.basename(f)).groups();im=Image.open(f).convert('RGBA');hum=n not in('drone','robot') and n not in BETES;pied=(145,216.9) if hum else(im.width/2,im.height/2+.45*np.cos(np.radians(26))*100) if n in BETES else(105,145.4);a=np.asarray(im).astype(np.float32)/255;rgb,al=a[...,:3],a[...,3:];pr=peindre(rgb*al,2,.45,.5)
            m=np.asarray(im.getchannel('A').filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.6))).astype(np.float32)[...,None]/255*.55;tot=al+m*(1-al);o=np.concatenate([np.clip((pr+np.array([.10,.07,.14])*m*(1-al))/np.maximum(tot,1e-4),0,1),tot],-1);im=Image.fromarray((o*255+.5).astype(np.uint8));b=im.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox();P.append((g,float(d),int(i),im.crop(b),b[0]-pied[0],b[1]-pied[1]))
        G={}
        # une planche ne dépasse pas 4096 points (limite de certains téléphones) : les gestes accroupis ont la leur
        for suf,P_ in(('',[p for p in P if p[0] not in BAS and not(n=='celeste' and p[0]=='Running_A')]),('_bas',[p for p in P if p[0] in BAS and not(n=='celeste' and p[0]=='Accroupi_Idle' and float(p[1])%1)]),('_course',[p for p in P if n=='celeste' and p[0]=='Running_A'])):
            if not P_:continue
            A_=sum((p[3].width+2)*(p[3].height+2) for p in P_);W=min(4000,max(512,int(A_**.5*1.04)));P_.sort(key=lambda p:-p[3].height);x=y=h=0;pos=[]
            for p in P_:
                if x+p[3].width+2>W:x=0;y+=h;h=0
                pos.append((x+1,y+1));x+=p[3].width+2;h=max(h,p[3].height+2)
            pl=Image.new('RGBA',(W,y+h));assert y+h<4096,(n,suf,W,y+h)
            for p,(px,py) in zip(P_,pos):pl.paste(p[3],(px,py));G.setdefault(p[0],{'duree':DUREE[p[0]],**({'metres':METRES[p[0]]} if p[0] in METRES else {}),**({'planche':n+suf} if suf else {}),**({'bas':1} if p[0] in BAS else {}),'images':{}})['images'].setdefault(p[1],{})[p[2]]=[px,py,p[3].width,p[3].height,round(p[4],1),round(p[5],1)]
            pl.save(J+f'persos/{n+suf}.webp',quality=84,method=5,alpha_quality=90);print(n+suf,len(P_),pl.size)
        for g in G.values():g['images']={f'{d:g}':[v[i] for i in sorted(v)] for d,v in sorted(g['images'].items())}
        hum=n not in('drone','robot') and n not in BETES;D[n]={'echelle':HUM if hum else 1,'large':.42 if hum else LARGE.get(n,.5),'gestes':G}
        if n in('oiseau','aigle'):G['Idle']=G['Vol']
        if n in BETES and 'Walk' in G:G['Walk']['metres']={'poule':.45,'coq':.5,'cheval':2.2,'vache':1.7,'chien':1.1,'chat':.9,'chat2':.9,'rat':.5}.get(n,1.15)
    json.dump(D,open(J+'persos/persos.json','w'),ensure_ascii=False,separators=(',',':'))
if quoi=='portraits':
    POSES={'celeste20':{'calme':'Idle_1_00','fiere':'Interact_1_01','touchee':'Hit_A_1_02','surprise':'Hit_A_1_03'},'celeste35':{'calme':'Idle_1_00','fiere':'Interact_1_01','touchee':'Hit_A_1_02'},'celeste50':{'calme':'Idle_1_00','fiere':'Interact_1_01','touchee':'Hit_A_1_02'},'armel':{'calme':'Idle_7_00','fier':'Interact_7_01'},'clotilde':{'calme':'Idle_7_00','fier':'Interact_7_01'},'yuka':{'calme':'Idle_7_00','fier':'Interact_7_01'},'pia':{'calme':'Idle_7_00','fier':'Interact_7_01'},'solene':{'calme':'Idle_7_00'},'moineau':{'calme':'Idle_7_00','fier':'Interact_7_01'},'sidoine':{'calme':'Idle_7_00','fier':'Interact_7_01'},'tonin':{'calme':'Idle_7_00','fier':'Interact_7_01'},'bertille':{'calme':'Idle_7_00','fier':'Interact_7_01'},'hippolyte':{'calme':'Idle_7_00','fier':'Interact_7_01'},'mathurin':{'calme':'Idle_7_00','fier':'Interact_7_01'},'nour':{'calme':'Idle_7_00','fier':'Interact_7_01'},'ondine':{'calme':'Idle_7_00','fier':'Interact_7_01'},'leonce':{'calme':'Idle_7_00','fier':'Interact_7_01'},'leon':{'calme':'Idle_7_00','fier':'Interact_7_01'},'vesper_v':{'calme':'Idle_7_00','fier':'Interact_7_01','surpris':'Hit_A_7_01','touche':'Hit_A_7_02'},'firmin':{'calme':'Idle_7_00','fier':'Interact_7_01'},'odette':{'calme':'Idle_7_00'},'basile':{'calme':'Idle_7_00'},'veilleur':{'calme':'Idle_7_00'},'celeste':{'calme':'Idle_1_00','fiere':'Interact_1_01','surprise':'Hit_A_1_03','touchee':'Hit_A_1_02'},'nael':{'calme':'Idle_7_00','inquiet':'Unarmed_Idle_0_01','surpris':'Hit_A_0_01','fier':'Idle_0_00'},'garde':{'calme':'Idle_7_00','fier':'Interact_7_01','surpris':'Hit_A_7_01','touche':'Hit_A_7_02'},'livreur':{'calme':'Idle_7_00'},'mamina':{'calme':'Idle_7_00','tendre':'Interact_7_01','perdue':'Hit_A_7_01'},'rivet':{'calme':'Idle_7_00'},'okto':{'calme':'Idle_7_00'},'helene':{'calme':'Idle_7_00','inquiete':'Interact_7_01','touchee':'Interact_7_02'},'aieul':{'calme':'Idle_7_00','fier':'Interact_7_01'},'aieule':{'calme':'Idle_7_00','fier':'Interact_7_01'},'vieux_malo':{'calme':'Idle_7_00','fier':'Interact_7_01','surpris':'Hit_A_7_01','touche':'Hit_A_7_02'},'gontran':{'calme':'Idle_7_00','fier':'Interact_7_01','surpris':'Hit_A_7_01','touche':'Hit_A_7_02'},'anatole':{'calme':'Idle_7_00','fier':'Interact_7_01'},'rosalie':{'calme':'Idle_7_00'},'suie':{'calme':'Idle_7_00'},'passant_z1':{'calme':'Idle_7_00'},'passant_z2':{'calme':'Idle_7_00'},'passant_z3':{'calme':'Idle_7_00'},'pim':{'calme':'Idle_7_00'},'prosper':{'calme':'Idle_7_00','fier':'Interact_7_01','surpris':'Hit_A_7_01','touche':'Hit_A_7_02'},'gisele':{'calme':'Idle_7_00'},'perrine':{'calme':'Idle_7_00'},'blaise':{'calme':'Idle_7_00','fier':'Interact_7_01'},'ambroise':{'calme':'Idle_7_00'},'ivalu_v':{'calme':'Idle_7_00','fier':'Interact_7_01'},'zephirin':{'calme':'Idle_7_00','fier':'Interact_7_01','surpris':'Hit_A_7_01','touche':'Hit_A_7_02'},'mila':{'calme':'Idle_7_00','fier':'Interact_7_01'},'oscar':{'calme':'Idle_7_00'},'anouk':{'calme':'Idle_7_00'},'flocon':{'calme':'Idle_7_00'}}
    for n,L in POSES.items():
        if len(sys.argv)>2 and n not in sys.argv[2:]:continue
        for p,f in L.items():
            g=S+f'/rendu/portraits/{n}/{f}.png'
            if not os.path.exists(g):print('manque',n,p);continue
            im=Image.open(g).convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox());a=np.asarray(im).astype(np.float32)/255;al=a[...,3:];c=np.clip(peindre(a[...,:3]*al,3,.5,.55)/np.maximum(al,.02),0,1)
            if n in('mamina','rivet','okto'):c=c[:,::-1];al=al[:,::-1]
            im=Image.fromarray((np.concatenate([np.where(al>.02,c,0),al],-1)*255+.5).astype(np.uint8));im.thumbnail((620,620),Image.LANCZOS);im.save(J+f'portraits/{n}_{p}.webp',quality=90);print(n,p,im.size)

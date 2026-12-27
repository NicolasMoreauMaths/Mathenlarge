# Range un lieu du chapitre 1.  python emballer_lieux.py fonds | m_mamina | aurore | m_celeste
# -> essai5/peintures/<lieu>/ (tuiles, donnees) et essai5/contenu/lieux/<lieu>.json (cadre, murs, lumière)
import sys,json,os;S='/atelier';sys.path[:0]=[S+'/atelier',S+'/cinq']
import numpy as np;from PIL import Image;from scipy.ndimage import gaussian_filter,distance_transform_edt
from peinture import peindre
import OpenEXR,shutil;import murs as MU
J=S+'/essai5/';Image.MAX_IMAGE_PIXELS=None
# lieu : peintures (état du jeu -> rendu), points par mètre, points par mètre dans le jeu, ambiance claire ?
L={'fonds':({'aube':'fonds_nuit_80'},80,'nuit'),'m_mamina':({'aube':'m_mamina_nuit_110'},110,'nuit'),
   'aurore':({'aube':'aurore_jour_80','coupe':'aurore_soir_80'},80,'jour'),'m_celeste':({'aube':'m_celeste_aube_100','coupe':'m_celeste_soir_100'},100,'jour'),
   'grotte5':({'aube':'grotte5_aube_80','coupe':'grotte5_soir_80'},80,'nuit'),'metro':({'aube':'metro_aube_80','coupe':'metro_soir_80'},80,'nuit'),
   'halle5':({'aube':'halle5_aube_80','coupe':'halle5_soir_80'},80,'jour'),'verriere':({'aube':'verriere_nuit_80'},80,'nuit'),
   'givrepic5':({'aube':'givrepic5_aube_80','coupe':'givrepic5_soir_80'},80,'jour'),'givre':({'aube':'givre_nuit_80'},80,'nuit'),'m_ruine':({'aube':'m_ruine_aube_100'},100,'nuit'),
   'machine5':({'aube':'machine5_aube_100','coupe':'machine5_soir_100'},100,'jour'),'chiffres':({'aube':'chiffres_nuit_100'},100,'nuit'),'m_galerie':({'aube':'m_galerie_aube_100'},100,'nuit'),
   'navire6':({'aube':'navire6_aube_80'},80,'nuit'),'ile6':({'aube':'ile6_aube_80','coupe':'ile6_soir_80'},80,'jour'),'sommet6':({'aube':'sommet6_nuit_80'},80,'nuit'),
   'vive3':({'aube':'vive3_aube_80'},80,'jour'),'echasses3':({'aube':'echasses3_aube_80'},80,'jour'),'ligne5':({'aube':'ligne5_aube_80'},80,'jour'),'toits5':({'aube':'toits5_nuit_80'},80,'nuit'),'cimes4':({'aube':'cimes4_aube_80'},80,'jour'),'piste4':({'aube':'piste4_aube_80'},80,'jour'),
   'port7':({'aube':'port7_aube_80'},80,'nuit'),'sec7':({'aube':'sec7_nuit_80'},80,'nuit'),
   'lac8s':({'aube':'lac8s_aube_80'},80,'jour'),'lac8':({'aube':'lac8_nuit_80'},80,'nuit'),'aube8':({'aube':'aube8_nuit_80'},80,'jour')}
PONT=1.5 # le navire : tout se passe sur le pont ; on compte les y à cette hauteur-là, et l'on n'a plus à y penser
def pont6(K,pas=.25): # le pont du navire, relevé à la main
    murs=[[-4.7,6.1,-2.6,9],[-2.5,3.1,-.75,5.6],[-4.4,2,-3.1,3.2],[-4.55,4.5,-4.1,4.9],[4.1,4.5,4.55,4.9],[-4.2,-3.1,-3.7,-2.6],[3.7,-3.1,4.2,-2.6],[2.9,5.3,4.7,9],[-.55,5.9,.55,6.5],[-2.5,-7.2,-1,-5.6],[1.4,-6.9,2.6,-5.7]];G=[]
    for j in range(round((K['nord']-K['sud'])/pas)):
        y=K['sud']+(j+.5)*pas;q=4.55 if y>-4 else 4.55*max(0,1-(max(0,-4-y)/5.0)**1.7);G.append(''.join('1' if abs(K['ouest']+(i+.5)*pas)<q and y<8.4 and not any(a-.3<K['ouest']+(i+.5)*pas<c+.3 and b-.3<y<d+.3 for a,b,c,d in murs) else '0' for i in range(round((K['est']-K['ouest'])/pas))))
    bord=[[-6,-10,-4.9,9],[4.9,-10,6,9],[-6,8.7,6,10]]+[[s*(4.55*(1-((k+1)/10)**1.7))-(1.2 if s<0 else 0),-4-(k+1)*.5,s*(4.55*(1-((k+1)/10)**1.7))+(1.2 if s>0 else 0),-4-k*.5] for k in range(10) for s in(-1,1)]
    return {'pas':pas,'rayon':.3,'grille':G,'murs':murs+bord,'caches':[]}
def mauve(a): # aucun jaune chez Naël : les pierres et le bois beiges virent au mauve
    M,m=a.max(-1),a.min(-1);s=(M-m)/np.maximum(M,1e-4);r,g,b=a[...,0],a[...,1],a[...,2];w=np.clip((r-b)/np.maximum(M,.02)*7,0,1)*np.clip((g-b)/np.maximum(M,.02)*9,0,1);l=(a@np.array([.3,.59,.11],np.float32))[...,None];return a+(l*np.array([.86,.88,1.32],np.float32)*.86-a)*w[...,None]
for n in sys.argv[1:]:
    for f_ in('carte.json','plan.json'): # la copie de travail suit la carte quand on l'a refaite
        a_,b_=S+f'/jeu/contenu/zones/{n}/'+f_,S+f'/cinq/zones/{n}/'+f_
        if os.path.exists(a_) and os.path.exists(b_) and os.path.getmtime(a_)>os.path.getmtime(b_):shutil.copy(a_,b_)
    P,PPM,am=L[n];z=S+f'/cinq/zones/{n}/' if os.path.exists(S+f'/cinq/zones/{n}') else S+f'/jeu/contenu/zones/{n}/';V=json.load(open(z+'carte.json'));PL=json.load(open(z+'plan.json'));K=dict(V['cadre']);NC,NR=K.get('tuiles',[2,1]) if n!='aurore' else(2,1);K['tuiles']=[NC,NR];K['points_par_metre']=PPM
    D=J+'peintures/'+n+'/';os.makedirs(D,exist_ok=True);W,H=round((K['est']-K['ouest'])*PPM),round((K['nord']-K['sud'])*PPM*2**-.5);lum={}
    for q,f in P.items():
        clair=am=='jour';g_=S+f'/rendu/decor/{f}.png';g_=g_ if os.path.exists(g_) else S+'/rendu/decor/'+{'grotte5':'grotte5_aube_20','metro':'metro_aube_24','verriere':'verriere_nuit_20','givrepic5':'givrepic5_aube_20','givre':'givre_nuit_20','m_ruine':'m_ruine_aube_40','machine5':'machine5_aube_40','chiffres':'chiffres_nuit_40','m_galerie':'m_galerie_aube_34','vive3':'vive3_aube_16','echasses3':'echasses3_aube_16','navire6':'navire6_aube_26','ile6':'ile6_soir_24' if q=='coupe' else 'ile6_aube_24','sommet6':'sommet6_nuit_22','toits5':'toits5_nuit_16'}[n]+'.png';i_=Image.open(g_).convert('RGB').resize((W,H));c_=S+f'/rendu/decor/{f}_0.515_0.462.png';(n=='grotte5' and os.path.exists(c_) and i_.paste(Image.open(c_).convert('RGB'),(round(.515*W),round((1-.645)*H))));a=np.asarray(i_).astype(np.float32)/255;a=mauve(a) if n in('metro','verriere','givre','m_ruine','chiffres','sommet6') else a;a=peindre(a,2,.45,.55) if clair else peindre(a,2,.3,.6);lu=(a@np.array([.3,.59,.11],np.float32))[...,None]
        if clair:a=a+np.array([.055,.05,.13] if q=='aube' else [.04,.03,.12],np.float32)*(1-lu)**4;a=a*(1+(np.array([1.05,1.01,.94],np.float32)-1)*lu);a=lu+(a-lu)*1.06
        else:a=a+np.array([.012,.02,.055],np.float32)*(1-lu)**4;a=np.clip(a,0,1)**(.86 if n in('fonds','verriere') else .95)
        a=np.clip(a,0,1);im=Image.fromarray((a*255+.5).astype(np.uint8))
        for i in range(NC*NR):
            c,r=i%NC,i//NC;t=im.crop((c*W//NC,r*H//NR,(c+1)*W//NC,(r+1)*H//NR));t.save(D+f'{q}_{i}.webp',quality=86,method=5);t.resize((round(t.width*.6),round(t.height*.6)),Image.LANCZOS).save(D+f'{q}_{i}_l.webp',quality=84,method=5)
        if n=='metro' and q=='coupe': # la grille fermée : seulement ce qui diffère de la peinture sans grille
            lit=lambda f:np.asarray(Image.open(S+'/rendu/decor/'+f).convert('RGB')).astype(np.float32)/255;b=lit('metro_soir_80_0.3906_0.43.png');h_,w_=b.shape[:2];x0,y0=round(.3906*W),round((1-.6)*H);v_=lit('metro_soir_80.png')[y0:y0+h_,x0:x0+w_]
            d_=gaussian_filter(np.abs(b-v_).max(-1),1.2);d_=np.clip(gaussian_filter(np.clip((d_-.035)/.05,0,1),1.5)*1.6,0,1);b=peindre(mauve(b),2,.3,.6);lb=(b@np.array([.3,.59,.11],np.float32))[...,None];b=np.clip(b+np.array([.012,.02,.055],np.float32)*(1-lb)**4,0,1)**.95
            y_,x_=np.mgrid[:h_,:w_];d_*=np.clip(np.minimum(np.minimum(x_,w_-1-x_),np.minimum(y_,h_-1-y_))/10,0,1);Image.fromarray((np.concatenate([b,d_[...,None]],-1)*255+.5).astype(np.uint8)).save(D+'grille.webp',quality=90,method=5)
        if n in('fonds','verriere'): # la grille fermée, peinte à part puis posée par-dessus : bords fondus
            b=np.asarray(Image.open(S+'/rendu/decor/'+{'fonds':'fonds_nuit_80_0.7625_0.258','verriere':'verriere_nuit_80_0.44_0.03'}[n]+'.png').convert('RGB')).astype(np.float32)/255;b=peindre(b,2,.3,.6);lb=(b@np.array([.3,.59,.11],np.float32))[...,None];b=np.clip(b+np.array([.012,.02,.055],np.float32)*(1-lb)**4,0,1)**.86
            h_,w_=b.shape[:2];y_,x_=np.mgrid[:h_,:w_];d_=np.clip(np.minimum(np.minimum(x_,w_-1-x_),np.minimum(y_,h_-1-y_))/22,0,1);d_=d_*d_*(3-2*d_);Image.fromarray((np.concatenate([b,d_[...,None]],-1)*255+.5).astype(np.uint8)).save(D+'porte.webp',quality=90,method=5);print('porte',w_,h_)
        im.resize((1200,round(1200*H/W)),Image.LANCZOS).save(S+f'/rendu/vue5_{n}_{q}.png')
        st=round(PPM/2);l=np.stack([gaussian_filter(a[...,c],PPM*.55,truncate=2)[st//2::st,st//2::st] for c in range(3)],-1);y=l@np.array([.3,.59,.11]);r=(y/np.percentile(y,75))[...,None]
        t=np.array([1.05,.97,.88])*np.clip(.55+.45*r,.6,1.2) if clair and q=='aube' else (np.array([.98,.82,.86])*np.clip(.5+.5*r,.6,1.3)) if clair else (np.array([.62,.68,.98])*.62+.38*1.5*l/np.maximum(l.max(-1,keepdims=True),.02)*np.array([.9,.9,1.05]))*np.clip(.8+.25*r,.85,1.25)
        if n=='m_mamina':t=np.array([1.08,.9,.82])*np.clip(.6+.4*r,.7,1.2)
        if n=='fonds':t=t*.72+.28*t.mean(-1,keepdims=True)*1.02
        lum[q]={'largeur':l.shape[1],'hauteur':l.shape[0],'pas':st,'t':[round(float(v),2) for v in t.ravel()]}
    ch={}
    for p in OpenEXR.File(S+f'/rendu/decor/{n}_donnees_40.exr').parts:ch.update(p.channels)
    g=lambda *m:next(np.asarray(c.pixels,np.float32) for k,c in ch.items() if all(q in k for q in m));k_=next(k for k in ch if 'Position' in k);pos=np.asarray(ch[k_].pixels);pos=pos if pos.ndim==3 else np.stack([g('Position','.'+c) for c in 'XYZ'],-1)
    un=lambda v:v[...,0] if v.ndim==3 else v;idx=np.rint(un(g('Object Index'))).astype(int);vide=idx==0
    try:mat=np.rint(un(g('Material Index'))).astype(int)
    except StopIteration:mat=idx*0
    if n=='aurore':idx=np.where((idx==5)&(mat==3),3,idx)
    ii=distance_transform_edt(vide,return_distances=False,return_indices=True);pos=pos[tuple(ii)];idx=idx[tuple(ii)];X,Y,Z=pos[...,0],pos[...,1],pos[...,2];Y,Z=(Y+PONT,Z-PONT) if n=='navire6' else (Y,Z)
    R=np.clip((Y-K['sud']+3)/(K['nord']-K['sud']+3)*.98,0,.98);R=np.where(np.isin(idx,(1,2,4))|(idx==0)|(Z<.12),1,R);G=R*0;B=R
    if n=='aurore':
        G=gaussian_filter(np.where(idx==3,np.clip((Z-.3)/3,.15,1),np.where(idx==4,.35*np.clip(Z/.3,0,1),np.where(idx==6,.8*np.clip(Z/.7,0,1),0))),2.)
        C=V['cote'];co=C['x']+C.get('penche',0)*Y+sum(a*np.sin(Y/l*2*np.pi+p) for a,l,p in C['vagues']);dist=X-co;po=V['ponton'];pl=(idx==5)&(X>po['de'][0]-.3)&(np.abs(Y-po['de'][1])<1.3)&(Z<po['hauteur']+.06);R=np.where(pl,1,R)
        m=idx==2;d0=np.percentile(dist[m],.5);dm=np.max(dist[m])-d0;B=np.where(dist>d0,.07+.93*np.clip((dist-d0)/dm,0,1),.07*np.clip(1+(dist-d0)/.35,0,1));B=np.where((idx==5)|(idx==3),0,gaussian_filter(B,.8))
    Image.fromarray((np.stack([R,G,B],-1)*255+.5).astype(np.uint8)).save(D+'donnees.webp',lossless=True,quality=100,method=5)
    MU.S=S
    if n=='navire6':PL=pont6(K)
    # les murs : rectangles exacts si la carte les donne, sinon les cases de la grille
    if n=='navire6':mu={k:v for k,v in PL.items() if k!='pas'}
    dossier=S+f'/cinq/zones/{n}'
    if not os.path.exists(dossier):os.makedirs(dossier);[json.dump(o,open(dossier+'/'+f,'w')) for o,f in((V,'carte.json'),(PL,'plan.json'))]
    q=V.get('marche')
    if isinstance(q,list):o=json.loads(json.dumps(V));o['marche']={'ouest':K['ouest']-1,'est':K['est']+1,'sud':K['sud']-1,'nord':K['nord']+1};json.dump(o,open(dossier+'/carte.json','w'))
    mu=mu if n=='navire6' else MU.murs(n)
    # ce que la carte avait oublié d'arrêter : des rochers au fond de la mer
    for r in {'fonds':[[27.9,-14,31,-12.2],[24.9,-10.4,26.1,-9.4],[31.3,4,32.4,5],[32.4,-8.4,35.2,-6.6],[30.2,17.8,32.4,19],[31.6,16.4,33.4,17.6],[34.4,13.2,35.6,14]]}.get(n,[]):
        mu['murs'].append(r)
        for j in range(len(mu['grille'])):
            y=K['sud']+(j+.5)*PL['pas']
            if r[1]-.3<y<r[3]+.3:l=mu['grille'][j];mu['grille'][j]=''.join('0' if r[0]-.3<K['ouest']+(i+.5)*PL['pas']<r[2]+.3 else c for i,c in enumerate(l))
    plan={'pas':PL['pas'],**mu}
    json.dump({'_lisez-moi':'Fabriqué par outils/emballer_lieux.py : le cadre du lieu, où l’on marche, la lumière reçue.','carte':{'cadre':K},'nuit':'coupe' in P,'eau':n=='aurore','interieur':n[:2]=='m_' or n in('machine5','chiffres'),**({'vue':1.32} if n in('machine5','chiffres') else {}),**({'qui':'celeste'} if n in('grotte5','halle5','givrepic5','machine5','m_galerie','navire6','port7','lac8s','ile6','vive3','echasses3','cimes4','piste4','ligne5') else {}),'plan':plan,'lumiere':lum['aube'],**({'lumiere_soir':lum['coupe']} if 'coupe' in lum else {})},open(J+f'contenu/lieux/{n}.json','w'),ensure_ascii=False,separators=(',',':'))
    print(n,W,H,len(mu['murs']),'murs',{f:os.path.getsize(D+f)//1024 for f in sorted(os.listdir(D))},flush=True)

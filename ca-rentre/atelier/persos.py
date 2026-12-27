# Sculpte les personnages : formes lisses fondues entre elles, puis maillage, normales et poids des os -> modeles/persos.bin
import numpy as np, json, struct, sys
from skimage.measure import marching_cubes
import fast_simplification as fs
A=np.array
def ell(p,c,r): q=(p-A(c))/A(r); k0=np.linalg.norm(q,axis=-1); k1=np.linalg.norm(q/A(r),axis=-1); return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(p,a,b,ra,rb):
    a,b=A(a,float),A(b,float); d=b-a; h=np.clip(((p-a)@d)/(d@d),0,1); return np.linalg.norm(p-a-h[...,None]*d,axis=-1)-(ra+(rb-ra)*h)
def boite(p,c,h,r): q=np.abs(p-A(c))-A(h)+r; return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def u(k,*d):
    o=d[0]
    for e in d[1:]: h=np.maximum(k-np.abs(o-e),0)/k; o=np.minimum(o,e)-h*h*k*.25
    return o
def moins(k,a,b): h=np.maximum(k-np.abs(a+b),0)/k; return np.maximum(a,-b)+h*h*k*.25
def mx(a,b,k=.012): h=np.maximum(k-np.abs(a-b),0)/k; return np.maximum(a,b)+h*h*k*.25   # coupe nette mais arrondie
mir=lambda p:np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1)

OS=dict(hanches=(0,.80,0),dos=(0,.93,0),buste=(0,1.07,0),cou=(0,1.255,0),tete=(0,1.31,0))
for s,n in((-1,'D'),(1,'G')): OS.update({f'bras{n}':(s*.165,1.19,0),f'avant{n}':(s*.385,1.19,0),f'main{n}':(s*.585,1.19,0),f'cuisse{n}':(s*.09,.78,0),f'jambe{n}':(s*.095,.44,.0),f'pied{n}':(s*.095,.085,-.01)})
PAR=dict(dos='hanches',buste='dos',cou='buste',tete='cou'); 
for n in 'DG': PAR.update({f'bras{n}':'buste',f'avant{n}':f'bras{n}',f'main{n}':f'avant{n}',f'cuisse{n}':'hanches',f'jambe{n}':f'cuisse{n}',f'pied{n}':f'jambe{n}'})
BOUT=dict(hanches=(0,.90,0),dos=(0,1.05,0),buste=(0,1.2,0),cou=(0,1.31,0),tete=(0,1.6,0))
for s,n in((-1,'D'),(1,'G')): BOUT.update({f'bras{n}':OS[f'avant{n}'],f'avant{n}':OS[f'main{n}'],f'main{n}':(s*.73,1.19,0),f'cuisse{n}':OS[f'jambe{n}'],f'jambe{n}':OS[f'pied{n}'],f'pied{n}':(s*.1,.05,.14)})
NOM=list(OS)
T=(0,1.515,.0)   # centre de la tête
def crane(p): return u(.09,ell(p,(0,1.535,-.005),(.215,.215,.205)),ell(p,(0,1.455,.018),(.178,.145,.165)))
def peau(p):
    m=mir(p); t=u(.05,crane(p),ell(m,(.212,1.485,-.01),(.03,.048,.034))); t=u(.03,t,ell(p,(0,1.475,.19),(.021,.018,.022)))
    c=u(.05,t,cap(p,(0,1.2,-.012),(0,1.36,-.008),.06,.056))
    b=u(.03,cap(m,(.16,1.19,0),(.385,1.19,0),.05,.043),cap(m,(.385,1.19,0),(.585,1.19,0),.043,.036))
    main=ell(m,(.655,1.188,.004),(.066,.036,.056)); 
    for z in(-.036,-.012,.013,.037): main=u(.018,main,cap(m,(.67,1.188,z),(.738-abs(z)*.35,1.184,z*1.08),.0185,.0165))
    main=u(.025,main,cap(m,(.625,1.184,.04),(.675,1.18,.083),.021,.018)); b=u(.035,b,main)
    l=u(.05,cap(m,(.09,.76,0),(.095,.44,.004),.076,.055),cap(m,(.095,.42,-.006),(.095,.10,-.012),.057,.038)); l=u(.05,l,ell(m,(.095,.335,-.022),(.05,.09,.047)))
    return np.minimum(np.minimum(c,b),l)
def torse(p): return u(.09,ell(p,(0,1.115,0),(.158,.135,.108)),ell(p,(0,.94,0),(.138,.16,.103)),ell(p,(0,.83,0),(.147,.1,.108)))
def haut(p):
    m=mir(p); d=u(.06,torse(p)-.012,cap(m,(.10,1.175,0),(.31,1.19,0),.085,.07)); d=u(.02,d,cap(p,(0,1.19,-.01),(0,1.243,-.012),.075,.074))
    d=mx(d,m[...,0]-.295); d=mx(d,.775-p[...,1]); return mx(d,p[...,1]-1.258)
def debard(p):
    m=mir(p); d=u(.05,torse(p)-.012,cap(m,(.09,1.17,0),(.15,1.195,0),.082,.075)); d=mx(d,m[...,0]-.158-.03*np.clip((1.22-p[...,1])/.12,0,1)); d=mx(d,.775-p[...,1]); return mx(d,p[...,1]-1.246)
def short(p):
    m=mir(p); d=u(.05,ell(p,(0,.80,0),(.151,.10,.112)),cap(m,(.088,.77,0),(.105,.5,.004),.096,.099)); return mx(mx(d,.545-p[...,1]),p[...,1]-.86)
def jupe(p):
    h=np.clip((.88-p[...,1])/.30,0,1); a=np.arctan2(p[...,0],p[...,2]); r=.150+.10*h**1.25+.010*h*np.cos(a*18); q=np.sqrt(p[...,0]**2+(p[...,2]*1.18)**2)-r; return mx(mx(q*.85,.60-p[...,1]),p[...,1]-.86)
def chausse(p): m=mir(p); return mx(mx(cap(m,(.095,.05,-.012),(.095,.24,-.014),.049,.057),p[...,1]-.215),.03-p[...,1])
def pied(p):
    m=mir(p); d=u(.06,ell(m,(.095,.078,-.02),(.06,.062,.075)),ell(m,(.1,.056,.085),(.063,.052,.09)),cap(m,(.095,.08,-.018),(.095,.135,-.018),.056,.057)); return mx(mx(d,.026-p[...,1]),p[...,1]-.14)
def semelle(p): m=mir(p); d=u(.05,ell(m,(.095,.02,-.022),(.067,.06,.084)),ell(m,(.1,.02,.088),(.071,.06,.098))); return mx(mx(d,.0-p[...,1]),p[...,1]-.034)
# --- coiffures : la calotte, puis les mèches
def calotte(p,e=.022,front=1.60,nuque=1.46,cotes=.10):
    d=crane(p)-e; z=p[...,2]; lim=np.where(z>cotes,front,np.where(z>-.03,front+(1.50-front)*np.clip((cotes-z)/(cotes+.03),0,1),1.50+(nuque-1.50)*np.clip((-.03-z)/.1,0,1))); return moins(.03,d,p[...,1]*-1+lim-.0) if 0 else np.maximum(d,(lim-p[...,1])*.8)
def meche(p,a,b,ra,rb): return cap(p,a,b,ra,rb)
def c_court(p):   # frange en bataille
    d=calotte(p,.026,1.62,1.43)
    for x,y,z,X,Y,Z,r in((-.11,1.68,.10,-.185,1.60,.135,.05),(-.03,1.70,.12,-.09,1.605,.205,.052),(.05,1.71,.12,.02,1.61,.225,.052),(.12,1.68,.10,.125,1.605,.185,.048),(0,1.74,0,-.05,1.80,.03,.055),(.08,1.72,-.03,.09,1.79,-.02,.05),(-.08,1.72,-.05,-.12,1.78,-.07,.05),(.02,1.70,-.12,.02,1.76,-.15,.05),(.17,1.60,.04,.20,1.52,.075,.038),(-.17,1.60,.04,-.20,1.52,.075,.038)): d=u(.03,d,meche(p,(x,y,z),(X,Y,Z),r,r*.35))
    return d
def c_queue(p):   # queue de cheval et mèches de côté
    d=calotte(p,.022,1.625,1.44); m=mir(p); d=u(.04,d,ell(p,(-.075,1.655,.13),(.115,.06,.085)),ell(p,(.095,1.655,.12),(.09,.055,.08)))
    d=u(.03,d,meche(m,(.185,1.60,.075),(.205,1.43,.075),.034,.012)); d=u(.03,d,ell(p,(0,1.64,-.225),(.05,.05,.05)))
    return u(.05,d,cap(p,(0,1.64,-.27),(0,1.52,-.335),.06,.075),cap(p,(0,1.52,-.335),(.0,1.32,-.29),.075,.018))
def c_afro(p):
    d=ell(p,(0,1.62,-.035),(.285,.245,.27)); r=A([(.2,.12,.05),(-.2,.12,.05),(0,.22,.03),(.13,.2,-.08),(-.13,.2,-.08),(.24,0,-.05),(-.24,0,-.05),(0,.16,-.2),(.16,.05,-.2),(-.16,.05,-.2),(0,-.03,-.25),(.1,.17,.12),(-.1,.17,.12)])
    for c in r: d=u(.05,d,ell(p,A((0,1.62,-.035))+c*1.0,(.105,.1,.1)))
    vis=ell(p,(0,1.455,.2),(.19,.165,.19)); return moins(.04,d,vis)
def c_chignon(p):
    d=calotte(p,.024,1.63,1.44); d=u(.03,d,ell(p,(0,1.655,.115),(.16,.05,.085))); return u(.03,d,ell(p,(0,1.79,-.07),(.095,.085,.095)))
def c_carre(p):   # carré avec frange droite
    d=crane(p)-.032; q=u(.06,d,ell(mir(p),(.165,1.43,-.03),(.07,.13,.12)),ell(p,(0,1.45,-.14),(.19,.15,.1))); y,z=p[...,1],p[...,2]
    q=np.maximum(q,1.345-y+.25*np.maximum(z,0)); vis=boite(p,(0,1.44,.27),(.158,.135,.2),.06); return moins(.03,q,vis)
def c_ras(p): return calotte(p,.012,1.615,1.45,.085)
def c_pointes(p):  # cheveux dressés
    d=calotte(p,.022,1.62,1.45)
    for x,z,X,Y,Z in((0,.12,0,1.85,.20),(.09,.09,.13,1.84,.15),(-.09,.09,-.13,1.84,.15),(0,.02,.0,1.89,.06),(.12,.0,.19,1.82,.02),(-.12,.0,-.19,1.82,.02),(.06,-.08,.09,1.86,-.09),(-.06,-.08,-.09,1.86,-.09),(0,-.15,0,1.8,-.22),(.13,-.1,.2,1.74,-.16),(-.13,-.1,-.2,1.74,-.16)): d=u(.03,d,meche(p,(x,1.69-abs(x)*.25,z),(X,Y,Z),.066,.012))
    return d
def c_tresses(p):  # deux tresses
    d=calotte(p,.022,1.625,1.44); d=u(.03,d,ell(mir(p),(.075,1.655,.115),(.1,.055,.085))); m=mir(p)
    for i in range(6): d=u(.018,d,ell(m,(.205+.012*np.sin(i),1.44-.052*i,-.05+.012*i),(.042-.003*i,.036,.042-.003*i)))
    return d
def casquette(p):
    d=np.maximum(crane(p)-.036,1.60-p[...,1]+.10*p[...,2]); v=ell(p,(0,1.612,.235),(.165,.016,.145)); return u(.02,np.maximum(d,-(crane(p)-.02)),np.maximum(v,-(crane(p)-.02)))
def bandeau(p): d=np.abs(crane(p)-.03)-.012; return mx(d,np.abs(p[...,1]-1.605+.09*p[...,2])-.026)
def visage(p): return np.maximum(crane(p)-.0035,np.maximum(np.abs(p[...,0])-.17,np.maximum(1.385-p[...,1],np.maximum(p[...,1]-1.64,.03-p[...,2]))))

TR=[n for n in('hanches','dos','buste')]; BR=[f'{a}{n}' for a in('bras','avant','main') for n in 'DG']; JB=[f'{a}{n}' for a in('cuisse','jambe','pied') for n in 'DG']
P=[('peau',peau,(-.8,-.02,-.3,.8,1.8,.3),.0085,5200,['cou','tete']+BR+JB),('haut',haut,(-.36,.7,-.2,.36,1.3,.2),.006,3200,TR+['brasD','brasG']),('debard',debard,(-.3,.7,-.2,.3,1.3,.2),.006,2800,TR+['brasD','brasG']),('short',short,(-.3,.5,-.2,.3,.9,.2),.006,2800,['hanches','cuisseD','cuisseG']),('jupe',jupe,(-.36,.55,-.36,.36,.9,.36),.006,3600,['hanches','cuisseD','cuisseG']),
 ('chausse',chausse,(-.2,0,-.12,.2,.26,.12),.005,1200,['jambeD','jambeG','piedD','piedG']),('pied',pied,(-.2,-.01,-.15,.2,.18,.22),.0055,1500,['piedD','piedG']),('semelle',semelle,(-.2,-.01,-.15,.2,.06,.24),.0055,900,['piedD','piedG'])]
C=(-.42,1.1,-.42,.42,1.95,.4)
for n,f,t in(('court',c_court,2600),('queue',c_queue,2600),('afro',c_afro,2200),('chignon',c_chignon,1800),('carre',c_carre,2000),('ras',c_ras,1200),('pointes',c_pointes,2600),('tresses',c_tresses,3000)): P.append(('c_'+n,f,C,.0085,t,['tete']))
P+=[('casquette',casquette,C,.006,2000,['tete']),('bandeau',bandeau,C,.0045,2600,['tete']),('visage',visage,C,.006,1400,['tete'])]
def maille(f,b,h,cible):
    b=A(b,float); ax=[np.arange(b[i],b[i+3]+h,h) for i in range(3)]; g=np.stack(np.meshgrid(*ax,indexing='ij'),-1); d=f(g)
    v,t,_,_=marching_cubes(d,0,spacing=(h,)*3); v=v+b[:3]; t=t[:,::-1]
    if len(t)>cible: v,t=fs.simplify(v.astype('f4'),t.astype('i4'),target_count=cible)
    v=v.astype(float); e=.004; n=np.stack([f(v+A(o)*e)-f(v-A(o)*e) for o in np.eye(3)],-1); n/=np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-9)
    a,b_,c=v[t[:,0]],v[t[:,1]],v[t[:,2]]; fn=np.cross(b_-a,c-a); s=(fn*n[t].mean(1)).sum(-1)
    if (s<0).sum()>len(t)/2: t=t[:,::-1]
    return v,n,t
def poids(v,noms):
    d=np.stack([np.maximum(cap(v,OS[n],BOUT[n],0,0),1e-3) for n in noms],-1); w=d**-7.; 
    for i,n in enumerate(noms):   # un côté ne tire pas l'autre
        if n[-1] in 'DG' and n not in('dos',): s=-1 if n[-1]=='D' else 1; w[:,i]*=np.clip(v[:,0]*s/.03+.5,0,1)**2+1e-9
    if 'tete' in noms and len(noms)>1:   # la tête ne suit que la tête, le cou se fond en dessous
        ce=(v[:,1]>1.13)&(np.abs(v[:,0])<.145)|(v[:,1]>1.30)&(np.abs(v[:,0])<.3); h=np.clip((v[:,1]-1.27)/.07,0,1); w[ce]=1e-9; w[ce,noms.index('tete')]=h[ce]+1e-9; w[ce,noms.index('cou')]=1-h[ce]+1e-9; w[~ce,noms.index('tete')]=1e-9; w[~ce,noms.index('cou')]=1e-9
    k=min(4,len(noms)); o=np.argsort(-w,1)[:,:k]; w=np.take_along_axis(w,o,1); w/=w.sum(1,keepdims=True); J=A([NOM.index(n) for n in noms])[o]
    if k<4: w=np.pad(w,((0,0),(0,4-k))); J=np.pad(J,((0,0),(0,4-k)))
    return J,w
if __name__=='__main__':
    tete={'os':[[n,PAR.get(n),[round(x-(OS[PAR[n]][i] if n in PAR else 0),5) for i,x in enumerate(OS[n])]] for n in NOM],'m':[]}; B=b''
    for n,f,b,h,c,noms in P:
        v,nn,t=maille(f,b,h,c); J,w=poids(v,noms); W=np.round(w*255).astype(int); W[:,0]+=255-W.sum(1)
        while len(B)%4: B+=b'\0'
        tete['m'].append([n,len(v),len(t),len(B)]); B+=np.round(v*16000).astype('<i2').tobytes()+np.round(nn*127).astype('i1').tobytes()+J.astype('u1').tobytes()+W.astype('u1').tobytes(); 
        while len(B)%4: B+=b'\0'
        B+=t.astype('<u2').tobytes(); print(n,len(v),len(t),flush=True)
    H=json.dumps(tete,separators=(',',':')).encode(); H+=b' '*(-len(H)%4); open(sys.argv[1] if len(sys.argv)>1 else 'modeles/persos.bin','wb').write(struct.pack('<I',len(H))+H+B); print(len(B)//1024,'ko')

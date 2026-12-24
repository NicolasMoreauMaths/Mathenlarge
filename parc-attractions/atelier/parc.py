# La scène du parc : éléments 1 à 18 (feuille 1). Élément -1 : le terrain. Élément 0 : le matériel de chantier.
import math,numpy as np,bpy
from mathutils import Vector,Matrix
import trace as TR
FILE_BARRIERES=[((-7.32,-3.42),(-2.75,-3.42)),((-6.55,-4.2),(-2.1,-4.2)),((-7.32,-4.98),(-2.1,-4.98)),((-7.32,-3.42),(-7.32,-4.98)),((-2.1,-3.42),(-2.1,-4.2))]
def plaque(O,x0,x1,y0,y1,r,z0,z1,m,bis):               # un rectangle aux coins ronds, bien net
    P=[(cx+r*math.cos(math.radians(a)),cy+r*math.sin(math.radians(a))) for cx,cy,a0 in ((x1-r,y0+r,-90),(x1-r,y1-r,0),(x0+r,y1-r,90),(x0+r,y0+r,180)) for a in range(a0,a0+91,6)]
    n=len(P); me=bpy.data.meshes.new('p'); me.from_pydata([(*p,z) for z in (z0,z1) for p in P],[],[list(range(n))[::-1],list(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]); o=bpy.data.objects.new('p',me); O.S.collection.objects.link(o); me.materials.append(m)
    B=o.modifiers.new('b','BEVEL'); B.width=bis; B.segments=3; B.limit_method='ANGLE'; B.angle_limit=.9; return O.note(o)
def fait(O,M,PHI=0):
    e,b,c=O.element,O.boite,O.cyl; F=lambda f,p,s,r=0:O.prends('fair',f,p,s,r); s,Q,D,U,T,_=TR.courbe(); B=np.cross(D,U)
    rail=O.mat('rail','#2f6fe4',.35); trav=O.mat('trav','#5b93f5',.4); pot=O.mat('pot','#f3f6fb',.5); beton=O.mat('beton','#cfd6de',.85); terre=O.mat('terre','#e2bf8b',.95); allee=O.mat('allee','#f4e3c3',.9); lac=M['mer']
    e(-1); plaque(O,-8.9,8.9,-5.3,5.6,1.7,-1.0,-.42,O.mat('socle','#eef2f7',.8),.1); plaque(O,-8.72,8.72,-5.12,5.42,1.6,-.44,-.05,terre,.06)
    # 1 les allées, 2 les fondations
    e(1); O.ruban([(-6.6,-4.15),(-3,-4.0),(1,-4.05),(4.5,-4.0),(7.0,-3.7)],1.25,-.08,.0,allee); O.ruban([(3.0,-4.4),(2.9,-1.4),(1.6,.3),(-1.0,.55),(-3.4,.2)],.95,-.08,.004,allee); O.ruban([(-2.4,-4.2),(-2.4,-3.0)],1.0,-.08,.004,allee)
    ps=[]                                                                      # les poteaux : tous les ~1,25 le long du tracé
    k=np.searchsorted(T,5.2)
    for t0 in np.r_[np.interp(np.arange(s[k],s[np.searchsorted(T,21.4)],1.22),s,T),31.0,32.2,33.3,34.4,35.5,36.6]: ps.append((t0,int(np.searchsorted(T,t0))))
    e(2)
    for t0,i in ps: x,y,z=Q[i]; b((x,y,.02),(.62,.62,.16),beton,.04); c((x,y,.14),.2,.1,pot)
    for dx in (-.75,.75): b((TR.XL-.25+dx,TR.YF+1.35,.02),(.7,.6,.16),beton,.04)
    # 3 à 5 les poteaux
    for t0,i in ps:
        e(3 if t0<17.9 else 4 if t0<22 else 5); p=Vector(Q[i])-Vector(U[i])*.2; O.barre((p.x,p.y,.1),p,.085,pot); O.boule(p,.11,pot)
        if p.z>2.6 and t0<22:
            q=Vector((p.x,p.y,0)); w=Vector((0,.62,0)); O.barre(q+w,p-Vector((0,0,.25)),.055,pot); b((q+w)[:2]+(.02,),(.4,.4,.14),beton,.03)
            for z in np.arange(1.2,p.z-.8,1.15): f=(z)/(p.z-.25); O.barre((p.x,p.y,z),(p.x,p.y+.62*(1-f),z),.032,pot,8)
    e(5); xt=TR.XL-.25; yt=TR.YF+.3; zt=TR.Z0+20/TR.ECH+.2
    for dx in (-.75,.75): O.barre((xt+dx,yt+1.05,.1),(xt,yt+.6,zt+.02),.085,pot)
    O.barre((xt,yt-.05,zt),(xt,yt+.62,zt+.02),.085,pot); O.boule((xt,yt+.6,zt+.02),.11,pot); O.barre((xt-.42,yt+.85,2.05),(xt+.42,yt+.85,2.05),.05,pot)
    # 6 le quai, 7 la gare
    e(6)
    for i in range(3):
        F('station',(-1.95-1.05*i,TR.YF,.12),1.05,math.pi/2); 
    b((-3.0,TR.YF,.03),(3.3,1.75,.16),beton,.03)
    e(7)
    for x in (-1.6,-4.4):
        for y in (-.93,.93): O.barre((x,TR.YF+y,.1),(x,TR.YF+y,2.0),.07,M['orange'])
    import bmesh
    me=bpy.data.meshes.new('toit'); X0,X1,y0,y1=-4.75,-1.25,TR.YF-1.2,TR.YF+1.2; V=[(X0,y0,1.95),(X1,y0,1.95),(X1,y1,1.95),(X0,y1,1.95),(X0+.35,TR.YF,2.65),(X1-.35,TR.YF,2.65)]; me.from_pydata(V,[],[(3,2,1,0),(0,1,5,4),(1,2,5),(2,3,4,5),(3,0,4)]); o=bpy.data.objects.new('toit',me); O.S.collection.objects.link(o); me.materials.append(O.mat('toit','#ff6b5e',.5)); z=o.modifiers.new('b','BEVEL'); z.width=.05; z.segments=3; O.note(o)
    O.enseigne('GRAND 8',(-3.0,TR.YF-1.24,2.0),1.7,.42,M['blanc'],M['noir'],.34)
    # 8 à 12 les rails
    def voie(t0,t1,el):
        e(el); i0,i1=np.searchsorted(T,t0),min(len(T)-1,np.searchsorted(T,t1)); I=np.arange(i0,i1+1)
        for w in (-.2,.2): O.fil([Q[i]+B[i]*w for i in I],.05,rail)
        O.fil([Q[i]-U[i]*.17 for i in I],.065,rail)
        for i in I[::7]: O.barre(Q[i]-B[i]*.2,Q[i]-U[i]*.17,.026,trav,8); O.barre(Q[i]+B[i]*.2,Q[i]-U[i]*.17,.026,trav,8); O.barre(Q[i]-B[i]*.2,Q[i]+B[i]*.2,.026,trav,8)
    voie(36.9,42,8); voie(0,5.0,8); voie(5.0,17.9,9); voie(17.9,22,10); voie(22,30,11); voie(30,36.9,12)
    # 13 le train : posé à part (wagon). 14 les stands et la file d'attente
    e(14); F('stall-food',(.35,-4.4,0),1.0,math.pi); F('stall-drinks',(4.75,-4.4,0),1.0,math.pi); F('stall-information',(6.35,-4.15,0),1.0,math.pi)
    g=O.mat('tapis','#8fb4f7',.8); 
    b((-4.62,-3.78,.0),(5.34,.7,.07),g,.02); b((-4.62,-4.61,.0),(5.34,.7,.07),g,.02); b((-6.94,-4.2,-.004),(.68,.2,.07),g,.0)
    for (x0,y0),(x1,y1) in FILE_BARRIERES:
        n=max(1,round(math.dist((x0,y0),(x1,y1))/.62))
        for k in range(n+1): f=k/n; O.barre((x0+(x1-x0)*f,y0+(y1-y0)*f,0),(x0+(x1-x0)*f,y0+(y1-y0)*f,.34),.028,M['orange'],8)
        O.barre((x0,y0,.32),(x1,y1,.32),.026,M['orange'],8)
    # 16 le manège
    e(15); x,y=-.95,.6; T2=2*math.pi; C=[M[k] for k in ('rouge','jaune','vert','bleu','violet','orange')]; z=.92
    c((x,y,.1),1.35*z,.2,M['rose'],seg=64); c((x,y,.22),1.27*z,.05,M['creme'],seg=64); c((x,y,1.0),.24,1.6,M['creme']); c((x,y,2.12),1.5*z,.72,M['violet'],.1,seg=16,rot=(0,0,PHI*math.pi/2)); O.anneau((x,y,1.78),1.45*z,.07,M['jaune']); O.boule((x,y,2.57),.12,M['jaune'])
    for k in range(8): a=k*T2/8+PHI*math.pi/2; O.barre((x+1.505*z*math.cos(a),y+1.505*z*math.sin(a),1.79),(x+.12*math.cos(a),y+.12*math.sin(a),2.48),.045,M['blanc'],8)
    for k in range(8):
        a=k*T2/8+.2+PHI*math.pi/2; px,py=x+.98*z*math.cos(a),y+.98*z*math.sin(a); h=.6+.12*math.sin(math.pi*(k%2)+PHI*T2); m=C[(1,4)[k%2]]; t=(-math.sin(a),math.cos(a)); O.barre((px,py,.2),(px,py,1.8),.022,M['jaune'],10); O.boule((px,py,h+.05),.17,m,(1.5*abs(math.sin(a))+.75,1.5*abs(math.cos(a))+.75,.85)); O.boule((px+.24*t[0],py+.24*t[1],h+.25),.1,m,(1,1,1.2)); O.barre((px+.12*t[0],py+.12*t[1],h+.08),(px+.24*t[0],py+.24*t[1],h+.25),.06,m,12)
    # 16 la grande roue
    e(16); x,y,z,RR=-6.55,4.15,2.75,2.2
    for u in (-.3,.3): O.anneau((x,y+u,z),RR,.05,M['blanc'],(math.pi/2,0,0)); O.anneau((x,y+u,z),RR*.55,.03,M['blanc'],(math.pi/2,0,0))
    c((x,y,z),.2,.9,M['rouge'],rot=(math.pi/2,0,0))
    for k in range(12):
        a=k*T2/12+.26-PHI*math.pi/2; dx,dz=math.cos(a),math.sin(a)
        for u in (-.3,.3): O.barre((x,y+u,z),(x+RR*dx,y+u,z+RR*dz),.022,M['blanc'],10)
        O.barre((x+RR*dx,y-.34,z+RR*dz),(x+RR*dx,y+.34,z+RR*dz),.03,M['ardoise'],10); px,pz=x+RR*dx,z+RR*dz-.27; m=C[(0,1,3)[k%3]]
        b((px,y,pz-.07),(.38,.46,.18),m,.06); c((px,y,pz+.2),.26,.12,m,.05); [O.barre((px+u,y,pz-.02),(px+u,y,pz+.16),.012,M['blanc'],8) for u in (-.15,.15)]
    for u in (-.58,.58):
        for v in (-1.15,1.15): O.barre((x,y+u,z),(x+v,y+u,.0),.07,M['bleu'])
    b((x,y,.04),(3.0,1.5,.14),M['bleu'],.04)
    # 17 la pelouse, les arbres et l'étang
    e(17); plaque(O,-8.62,8.62,-5.02,5.32,1.52,-.2,-.03,M['herbe'],.06); O.dalle([(3.6,.2),(5.0,-.2),(6.2,.5),(5.9,1.5),(4.6,1.75),(3.5,1.2)],-.1,-.012,lac,.02)
    for x,y,k,f in ((-8.0,.4,1.35,'tree-large'),(-4.3,4.5,1.25,'tree'),(-2.4,4.7,1.5,'tree-large'),(.4,4.6,1.35,'tree'),(2.9,4.75,1.5,'tree-large'),(7.9,4.4,1.5,'tree-large'),(8.05,-2.9,1.25,'tree'),(-8.05,-2.3,1.2,'tree'),(-5.2,.9,1.2,'tree'),(-6.1,-.2,1.2,'tree'),(2.4,1.25,1.15,'tree'),(6.6,-.4,1.1,'tree')): F(f,(x,y,-.02),k,x)
    for x,y in ((-1.2,-4.75),(-.7,-3.5),(3.4,2.0),(5.9,-.55),(-4.0,-.7),(7.6,-4.3),(-8.1,-4.3),(.9,-1.0)): F('flowers',(x,y,-.02),1.3,x)
    for x in (-.2,5.6): F('bench',(x,-3.3 if x<0 else -3.05,0),.85,math.pi)
    # 18 l'entrée du parc
    e(18); F('park-entrance',(2.55,-4.5,0),.95,math.pi)
    for x,y,m in ((-8.2,-4.3,M['rouge']),(7.9,-4.35,M['jaune'])): O.barre((x,y,0),(x,y,1.9),.03,M['blanc'],8); b((x+.31,y,1.72),(.6,.03,.34),m,.01)
    # 0 le matériel de chantier
    e(0)
    for i in range(5): O.barre((-2.2,1.55+.2*(i%3),.07+.14*(i//3)),(.4,1.55+.2*(i%3),.07+.14*(i//3)),.07,rail)
    for i in range(6): O.barre((3.9,-.1+.2*(i%3),.08+.16*(i//3)),(6.1,.1+.2*(i%3),.08+.16*(i//3)),.08,pot)
    cone=O.mat('cone','#ff7a2f',.5)
    for x,y in ((-7.9,-3.4),(-6.2,-.2),(1.2,-1.0),(7.9,-3.6),(-7.8,3.9),(7.9,4.1),(-3.4,1.2)): b((x,y,-.02),(.42,.42,.06),cone,.02); c((x,y,.24),.15,.48,cone,.04); c((x,y,.24),.118,.13,M['blanc'],.092)
def wagon(O,nom,sx,haut_rail=.05,ech=.72):             # un wagon ; place(sx) le pose à la longueur sx sur les rails
    v=O.prends('fair',nom,(0,0,0),1); s,Q,D,U,T,_=TR.courbe()
    def place(x):
        x=x%s[-1]; q=np.array([np.interp(x,s,Q[:,i]) for i in range(3)]); d=np.array([np.interp(x,s,D[:,i]) for i in range(3)]); u=np.array([np.interp(x,s,U[:,i]) for i in range(3)]); d/=np.linalg.norm(d); u-=u@d*d; u/=np.linalg.norm(u); w=np.cross(d,u); q=q+u*haut_rail
        v.matrix_world=Matrix([[w[i]*ech,d[i]*ech,u[i]*ech,q[i]] for i in range(3)]+[[0,0,0,1]])
    place(sx); return v,place

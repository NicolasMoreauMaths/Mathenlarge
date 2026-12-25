# Feuille 3 : l'aquarium, les vélos, la montagne et le ressort
import math,random,bpy,numpy as np
def montagne(O,c,rx,ry,h,graine=3):
    n=34; r=np.random.RandomState(graine); g=np.linspace(-1,1,n); X,Y=np.meshgrid(g,g); Z=np.zeros_like(X)
    for px,py,ph,pr in ((.05,.1,1,.95),(-.5,.2,.62,.6),(.55,.3,.7,.55),(.3,-.4,.38,.5),(-.35,-.35,.34,.5)): Z=np.maximum(Z,ph*np.clip(1-np.hypot(X-px,Y-py)/pr,0,None)**.92)
    Z*=1+.0; Z+=(r.rand(n,n)-.5)*.10*(Z>.03); bord=np.clip((1-np.hypot(X,Y))/.18,0,1); Z=np.clip(Z*bord,0,None); jx=(r.rand(n,n)-.5)*.03; jy=(r.rand(n,n)-.5)*.03
    V=[(c[0]+rx*(X[j,i]+jx[j,i]),c[1]+ry*(Y[j,i]+jy[j,i]),c[2]+h*Z[j,i]-.05) for j in range(n) for i in range(n)]; F=[]; I=[]
    for j in range(n-1):
        for i in range(n-1):
            a=j*n+i
            for t in ((a,a+1,a+n+1),(a,a+n+1,a+n)):
                z=[(V[k][2]-c[2])/h for k in t]
                if max(z)<.01: continue
                m=sum(z)/3; pente=max(z)-min(z); F.append(t); I.append(2 if m>.62+.07*math.sin(i*1.7+j) else (0 if m<.2 and pente<.13 else (1 if (i+j)%3 else 3)))
    me=bpy.data.meshes.new('mont'); me.from_pydata(V,[],F); [me.materials.append(m) for m in (O.mat('pre','#7cc25a',.95),O.mat('roche','#8d8fa8',.9),O.mat('neige','#ffffff',.6),O.mat('roche2','#7b7d98',.9))]; me.polygons.foreach_set('material_index',I); me.update(); o=bpy.data.objects.new('mont',me); O.S.collection.objects.link(o); O.note(o)
def poisson(O,f,p,l,rot,coul=None): return O.prends_obj(O.K+'animated-fish/Animated Fish Pack by @Quaternius/OBJ/%s.obj'%f,p,l,rot,coul)
def fait(O,M):
    e,b,c=O.element,O.boite,O.cyl; Y=1.55
    # Exercice 1 : l'aquarium (une grande vitrine ouverte devant)
    x,y,L,P,H=-6.25,-.75,3.3,1.35,1.75; z0=.32
    e(1); b((x,y+P/2-.06,z0+H*.47),(L-.12,.08,H*.9),O.mat('eau1','#35b9e6',.2),.01); b((x-L/2+.1,y,z0+H*.47),(.06,P-.1,H*.9),O.mat('eau2','#54c9ee',.2),.01); b((x+L/2-.1,y,z0+H*.47),(.06,P-.1,H*.9),O.mat('eau3','#54c9ee',.2),.01)
    for k in range(9): O.boule((x-1.25+.06*math.sin(k*2),y-.1+.1*math.cos(k),z0+.35+k*.13),.03+.012*(k%3),O.mat('bulle','#d9f4ff',.1))
    e(2); poisson(O,'Fish1',(x-.55,y-.25,z0+.95),.85,math.radians(-78)); poisson(O,'Fish2',(x+.55,y-.2,z0+.62),.8,math.radians(82)); poisson(O,'Fish3',(x+.72,y,z0+1.15),.62,math.radians(-80)); poisson(O,'Manta ray',(x-.2,y+.2,z0+.45),.8,math.radians(60))
    e(3); b((x,y,.16),(L+.2,P+.2,.32),M['bois2'],.05); b((x,y+P/2,z0+H/2),(L,.05,H),M['ardoise'],.01)
    for s in (-1,1):
        for t in (-1,1): b((x+s*(L/2-.03),y+t*(P/2-.03),z0+H/2),(.09,.09,H),M['ardoise'],.02)
        b((x+s*(L/2-.03),y,z0+H),(.12,P+.04,.1),M['ardoise'],.02)
    for t in (-1,1): b((x,y+t*(P/2-.03),z0+H),(L+.05,.12,.1),M['ardoise'],.02)
    e(4); b((x,y,z0+.06),(L-.1,P-.1,.13),M['sable'],.03)
    for k,(dx,dy,h) in enumerate([(-1.2,.2,.75),(-.95,-.1,.5),(1.25,.3,.85),(1.0,.05,.55),(.1,.35,.7)]): O.fil([(x+dx+.07*math.sin(t*1.3+k),y+dy,z0+.1+h*t/9) for t in range(10)],.05,[M['vert'],O.mat('alg','#7fd06a',.6)][k%2])
    for k,(dx,dy) in enumerate([(-.45,-.32),(.35,-.35),(1.3,-.32),(-1.35,-.35)]):
        m=[M['rose'],M['orange'],M['violet'],M['rouge']][k]
        for j in range(5): a=j*1.256; O.barre((x+dx,y+dy,z0+.1),(x+dx+.13*math.cos(a),y+dy+.1*math.sin(a),z0+.3+.05*(j%2)),.035,m,10); O.boule((x+dx+.13*math.cos(a),y+dy+.1*math.sin(a),z0+.31+.05*(j%2)),.05,m)
    # Exercice 2 : les deux magasins de vélos
    for q,x,f,mu,to,t,fo in ((5,-6.6,'d','#ff9d6e','#e2553d','ROULE VITE',M['blanc']),(6,-3.2,'b','#ffd76a','#2f9e8f','VÉLO SOLEIL',M['blanc'])):
        e(q); O.prends('sub','building-type-'+f,(x,4.15,0),1.95,0,O.palette('v%d'%q,mu,to)); O.enseigne(t,(x+(.25 if q==5 else -.45),2.92,1.4),2.25,.42,fo,M['noir'],.3)
    e(7); O.route(M,Y,-8.3,1.6,(-7.6,-.6)); d=O.K+'lowpoly-public-transport/Public Transport/OBJ/'
    for k,x in enumerate((-7.4,-4.35,-3.2,-2.05,.55)): O.prends_obj(d+'Bicycle.obj',(x,Y+(-.3 if k%2 else .2),.03),1.15,math.radians(75+8*(k%3)),dict(bike=['#f2545b','#2f7fe0','#ffb400','#2fae6a','#8a63d9'][k],wheel='#262c38',handle='#262c38',material='#4a5262'))
    # Exercice 3 : la randonnée
    e(8); O.prends('nat','tent_detailedOpen',(6.55,-1.35,.03),1.75,-.35); O.prends('sur','campfire-pit',(5.15,-2.0,0),2.2); c((5.15,-2.0,.22),.12,.38,O.mat('feu','#ff9a2e',.4,**{'Emission Color':O.lin('#ff8a1e'),'Emission Strength':1.0}),.01,seg=8); O.prends('sur','tree-log',(4.45,-1.55,.12),1.0,1.1); O.prends('sur','tree-log',(5.5,-2.85,.12),1.0,1.75); O.prends('sur','bedroll-packed',(5.75,-1.0,0),1.8,.8)
    e(9); montagne(O,(5.15,3.35,0),3.3,2.6,4.4)
    e(10); O.ruban([(3.2,-4.0),(3.45,-3.1),(3.1,-2.2),(3.35,-1.3),(4.3,-.7),(5.0,.0),(4.7,.75),(4.0,1.0)],.55,-.1,.03,M['sable']); O.prends('sur','signpost',(2.7,-2.75,0),2.6,.25)
    for x,y,s,f in ((7.75,.3,1.35,'A_detailed'),(7.1,.05,1.1,'A_detailed'),(6.3,.35,1.0,'A_detailed'),(7.95,-2.2,1.25,'A_detailed'),(7.6,-3.0,1.05,'A_detailed'),(2.3,.45,1.05,'A_detailed'),(2.75,1.15,1.3,'A_detailed'),(8.0,1.4,1.4,'A_detailed')): O.prends('nat','tree_pineTall'+f,(x,y,.04),s*1.15,x)
    # Exercice 4 : le ressort géant de Lina
    e(11); x,y=.55,3.75; [O.barre((x+s*1.05,y,0),(x+s*1.05,y,3.15),.085,M['bleu']) for s in (-1,1)]; b((x,y,3.17),(2.5,.24,.2),M['bleu'],.04); [b((x+s*1.05,y,.07),(.55,.75,.14),M['ardoise'],.03) for s in (-1,1)]; O.barre((x-.15,y,3.1),(x-.15,y,2.95),.03,M['metal']); O.fil([(x-.15+.26*math.cos(t*.35),y+.26*math.sin(t*.35),2.95-1.35*t/160) for t in range(161)],.045,O.mat('ressort','#ff4f6b',.3)); O.barre((x-.15,y,1.62),(x-.15,y,1.42),.03,M['metal'])
    e(12); b((x+.62,y-.05,1.62),(.32,.06,2.8),M['jaune'],.02); [b((x+.55 if k%5 else x+.6,y-.085,.35+k*.127),(.12 if k%5 else .22,.012,.022),M['noir'],.002) for k in range(21)]
    e(13); c((x-.15,y,1.2),.32,.42,M['violet'],.3); c((x-.15,y,1.42),.1,.08,M['metal']); O.texte('750 g',(x-.15,y-.33,1.19),.19,M['blanc'],gras=.004); c((x-.75,y-.75,.19),.24,.36,M['orange'],.22); c((x-.75,y-.75,.4),.08,.08,M['metal']); c((x-.2,y-.85,.14),.18,.26,M['vert'],.17); c((x-.2,y-.85,.3),.06,.07,M['metal'])
    e(14); O.dalle(O.rect(-8.4,8.4,-4.5,5.7,1.45),-.44,-.005,M['herbe'],.12)
    for x,y,s,t in ((-8.0,2.75,2.1,'small'),(-4.9,3.0,1.9,'small'),(-4.85,5.05,2.8,'large'),(-1.35,3.1,2.0,'small'),(-1.1,5.0,2.8,'large'),(-8.0,5.0,2.6,'large')): O.arbre(x,y,s,t)
    O.fleurs([(-3.9+i*.62,-1.3+.3*math.sin(i*2.1)) for i in range(9)]+[(-7.6+i*.6,-2.35+.15*math.sin(i*2.1)) for i in range(5)]+[(1.5+i*.35,-1.9+.3*math.sin(i*2)) for i in range(4)]+[(4.3+i*.6,-3.8+.15*math.sin(i*2)) for i in range(5)])

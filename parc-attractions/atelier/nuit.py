# Les 18 lumières de la feuille 2, allumées une par une. Élément 100+k = lumière k ; 100 = toujours allumé (la lune et la lampe de la file).
import bpy,math,numpy as np
from mathutils import Vector
import trace as TR
def em(O,n,h,f):
    if n in bpy.data.materials: return bpy.data.materials[n]
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); e=t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=O.lin(h); e.inputs[1].default_value=f; t.links.new(e.outputs[0],t.nodes.new('ShaderNodeOutputMaterial').inputs[0]); return m
def lampe(O,p,c,w,r=.12):
    l=bpy.data.lights.new('l','POINT'); l.energy=w; l.color=O.lin(c)[:3]; l.shadow_soft_size=r; o=bpy.data.objects.new('l',l); o.location=p; O.S.collection.objects.link(o); return O.note(o)
def fait(O,M,PHI=0):
    e=lambda k:O.element(100+k); B=O.boule; OR,CR,RO,BL,VE,VI='#ffc55a','#fff0c8','#ff5a78','#5ad1ff','#7dff9a','#b98cff'
    E={k:em(O,'em'+k,c,f) for k,c,f in (('or',OR,1.7),('cr',CR,1.5),('ro',RO,1.7),('bl',BL,1.6),('ve',VE,1.4),('vi',VI,1.7))}; H=dict(zip(('or','cr','ro','bl','ve','vi'),(OR,CR,RO,BL,VE,VI)))
    s,Q,D,U,T,_=TR.courbe(); N=np.cross(D,U)
    def rail(t0,t1,k,w):                               # ampoules le long des rails + quelques lampes
        i0,i1=np.searchsorted(T,t0),min(len(T)-1,np.searchsorted(T,t1))
        for i in range(i0,i1,6):
            for v in (-.27,.27): B(Q[i]+N[i]*v-U[i]*.06,.045,E[k])
        for i in range(i0+8,i1,26): lampe(O,Q[i]-U[i]*.45,H[k],w)
    def mat(x,y,h=1.45,k='cr',w=26):
        O.barre((x,y,0),(x,y,h),.03,M['ardoise'],10); B((x,y,h+.06),.1,E[k]); lampe(O,(x,y,h+.05),H[k],w)
    e(0); mat(-7.6,-3.3,1.5); mat(-1.85,-3.15,1.5,'cr',20); mat(-4.9,-5.0+.02,.9,'or',10)
    e(1); [mat(*p) for p in ((-.75,-3.35),(1.55,-3.1),(4.3,-3.05),(7.35,-3.1),(1.9,-.6),(-3.2,1.05))]
    e(2)
    for u in np.linspace(-1.35,1.35,10): B((2.55+u,-5.16+.0,.98+.95*(1-(abs(u)/1.35)**2)*.55),.055,E['or'])
    lampe(O,(2.55,-5.5,1.5),OR,45); lampe(O,(1.6,-4.4,2.6),RO,14); lampe(O,(3.5,-4.4,2.6),RO,14)
    for k,x,y,c in ((3,.35,-4.4,'ro'),(4,4.75,-4.4,'bl'),(5,6.35,-4.15,'vi')):
        e(k); [B((x+u,y-.64,.86),.045,E['or' if j%2 else c]) for j,u in enumerate(np.linspace(-.5,.5,8))]; lampe(O,(x,y-1.0,1.1),H[c],22); lampe(O,(x,y-.35,.62),CR,7); lampe(O,(x+.3,y-.6,1.7),H[c],10)
    e(6); x,y=-3.0,TR.YF-1.24
    for u in np.linspace(-.92,.92,12): [B((x+u,y-.06,2.0+v),.042,E['or']) for v in (-.27,.27)]
    lampe(O,(x,y-.7,2.1),OR,20)
    e(7)
    for u in np.linspace(-1.7,1.7,18): B((x+u,TR.YF-1.2,1.9),.04,E['cr'])
    for u in (-1.1,0,1.1): lampe(O,(x+u,TR.YF,1.75),OR,24)
    e(8); rail(4.4,11.5,'bl',9)
    e(9); rail(11.5,18.6,'bl',9)
    e(10); rail(18.6,22,'vi',10)
    e(11); rail(22,30,'ro',8); lampe(O,(TR.XL-.4,TR.YF+.2,TR.Z0+2.2),RO,30)
    e(12); rail(30,37,'vi',9)
    e(13); x,y,z=-.95,.6,.92
    for k in range(28): a=k*math.tau/28; B((x+1.5*z*math.cos(a),y+1.5*z*math.sin(a),1.78),.05,E['or' if k%2 else 'cr'])
    for k in range(20): a=k*math.tau/20; B((x+1.36*z*math.cos(a),y+1.36*z*math.sin(a),.2),.04,E['ro'])
    for k in range(4): a=k*math.tau/4+.6; lampe(O,(x+.7*math.cos(a),y+.7*math.sin(a),1.6),OR,16)
    lampe(O,(x,y-1.0,3.0),VI,18)
    x,y,z,R=-6.55,4.15,2.75,2.2
    e(14)
    for k in range(48): a=k*math.tau/48-PHI*math.pi/2; B((x+R*math.cos(a),y-.36,z+R*math.sin(a)),.05,E[('ro','or','bl')[k%3]])
    lampe(O,(x,y-1.3,z+1.2),RO,26); lampe(O,(x,y-1.3,z-1.2),BL,26)
    e(15)
    for k in range(12):
        a=k*math.tau/12+.26-PHI*math.pi/2
        for r in (.55,.95,1.35,1.75): B((x+r*math.cos(a),y-.34,z+r*math.sin(a)),.042,E[('cr','vi','or')[k%3]])
    lampe(O,(x,y-.9,z),VI,30)
    e(16)
    for x,y,k in ((4.0,.55,'bl'),(4.75,.2,'ve'),(5.6,.6,'bl'),(5.2,1.25,'ve'),(4.3,1.2,'bl')): B((x,y,.02),.07,E[k]); lampe(O,(x,y,.28),H[k],9)
    e(17)
    for j,(x,y,r,h) in enumerate(((-8.0,.4,.6,1.35),(-4.3,4.5,.52,1.0),(-2.4,4.7,.66,1.5),(.4,4.6,.56,1.05),(2.9,4.75,.66,1.5),(7.9,4.4,.66,1.5),(8.05,-2.9,.52,1.0),(-5.2,.9,.5,.95),(-6.1,-.2,.5,.95),(2.4,1.25,.48,.9),(6.6,-.4,.46,.85))):
        for i in range(26): f=i/25; a=f*math.tau*3.2+j; z0=h*.55+f*h*1.05; rr=r*math.sin(math.pi*(.16+.74*f)); B((x+rr*math.cos(a),y+rr*math.sin(a),z0),.036,E[('or','ro','ve','bl')[i%4]])
        lampe(O,(x+.2,y-r-.35,h),OR,6)
    e(18)
    for x,y,c in ((-8.2,-4.3,'ro'),(7.9,-4.35,'or')): B((x,y,1.98),.12,E[c]); lampe(O,(x,y,2.0),H[c],16)
    P=[(-8.2,-4.3,1.95),(-5.6,-4.9,1.75),(-1.0,-4.9,1.75),(1.4,-4.75,2.0),(3.7,-4.75,2.0),(7.9,-4.35,1.95)]
    for x,y,z in P[1:3]: O.barre((x,y-.12,0),(x,y-.12,z),.026,M['ardoise'],8)
    n=0
    for a,b in zip(P,P[1:]):
        a=Vector(a); b=Vector(b); m=max(3,round((b-a).length/.3)); pts=[]
        for i in range(m+1): f=i/m; p=a.lerp(b,f); p.z-=.42*4*f*(1-f)*min(1,(b-a).length/3); pts.append(p); B(p-Vector((0,0,.05)),.05,E[('or','ro','bl','ve')[n%4]]); n+=1
        O.fil(pts,.012,M['ardoise'])

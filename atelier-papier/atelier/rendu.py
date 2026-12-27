"""L'atelier de papier : les images du thème, avec Blender en module Python (pip install bpy pillow).

    python rendu.py <hero|fond1|fond2|fond3|mur> [largeur] [échantillons]

Modèle « Stationery Supplies » de Poly Haven (CC0) à placer dans <DOSSIER>/sym/dl/ph/stationery_supplies.
Rendus écrits dans <DOSSIER>/sym/r, à passer ensuite en WebP.
"""
import sys,math,random,os
R=os.environ.get('DOSSIER','.')+'/'
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../aire-de-jeux/atelier'))
import bpy,outils as O
from mathutils import Vector
quoi=sys.argv[1];L=int(sys.argv[2]) if len(sys.argv)>2 else 800;ECH=int(sys.argv[3]) if len(sys.argv)>3 else 24
O.debut(R+'dl/');S=O.S;M=O.mat;pi=math.pi
C=dict(corail='#f2543d',jaune='#ffc22e',bleu='#2c62d6',blanc='#fbfbf7',rose='#ff9fb2',ciel='#8fd0ee',vert='#3aa57a')
P={k:M(k,c,.9) for k,c in C.items()};acier=M('acier','#cfd4d8',.22,Metallic=.85);noir=M('noir','#23262b',.45);poig=M('poig','#f2543d',.35)
tapis=O.tachete('tapis','#07463b','#0a4d41',.08,.75);trait=M('trait','#5fae97',.8);table=O.bois('table','#d9b48a','#e6c49b',.12);mur=M('mur','#bcd6dc',.95);laiton=M('laiton','#d9a441',.3,Metallic=.8)
def groupe(av,x,y,z=0,rot=(0,0,0),e=1):
    g=bpy.data.objects.new('g',None);S.collection.objects.link(g)
    for o in [o for o in bpy.data.objects if o not in av and o is not g and o.parent is None]:o.parent=g
    g.location=(x,y,z);g.rotation_euler=rot;g.scale=(e,)*3;return g
def feuille(x,y,w,h,m,rot=0,z=0,ep=.03):
    a=set(bpy.data.objects);O.boite((0,0,ep/2),(w,h,ep),m,.004);return groupe(a,x,y,z,(0,0,rot))
def pile(x,y,w,h,ms,rot=0,z=0):
    for k,m in enumerate(ms):feuille(x+random.uniform(-.2,.2),y+random.uniform(-.2,.2),w,h,P[m],rot+random.uniform(-.05,.05),z+k*.12,.11)
def decoupe(contour,trous,m,ep=.02):
    cu=bpy.data.curves.new('k','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=ep
    for pts in [contour]+trous:
        s=cu.splines.new('POLY');s.points.add(len(pts)-1);s.use_cyclic_u=True
        for p,q in zip(s.points,pts):p.co=(*q,0,1)
    cu.materials.append(m);o=bpy.data.objects.new('k',cu);S.collection.objects.link(o);return o
def rond(cx,cy,r,n=28):return [(cx+r*math.cos(2*pi*k/n),cy+r*math.sin(2*pi*k/n)) for k in range(n)]
def flocon(n,r,m,genre=0):
    """Napperon à n axes : chaque trou est répété par les plis."""
    T=[]
    def pet(a,r0,r1,l):
        u=(math.cos(a),math.sin(a));v=(-u[1],u[0]);mi=(r0+r1)/2
        return [(u[0]*r0,u[1]*r0),(u[0]*mi+v[0]*l,u[1]*mi+v[1]*l),(u[0]*r1,u[1]*r1),(u[0]*mi-v[0]*l,u[1]*mi-v[1]*l)]
    for k in range(n):
        a=2*pi*k/n
        T.append(pet(a,r*.2,r*.62,r*.55/n*1.7 if n>4 else r*.16))
        T.append(rond(math.cos(a+pi/n)*r*.72,math.sin(a+pi/n)*r*.72,r*.11 if genre else r*.085))
        if genre:T.append(pet(a,r*.7,r*.9,r*.06))
        else:T.append(rond(math.cos(a)*r*.8,math.sin(a)*r*.8,r*.06))
    c=[(math.cos(2*pi*k/180)*r*(1+.05*math.cos(n*2*(2*pi*k/180))),math.sin(2*pi*k/180)*r*(1+.05*math.cos(n*2*(2*pi*k/180)))) for k in range(180)]
    return decoupe(c,T,m)
def papillon(r,m):
    d=[(0,.2),(.12,.45),(.45,1.0),(1.15,1.05),(1.15,.4),(.62,.02),(.95,-.25),(.85,-.9),(.35,-.95),(.1,-.35),(0,-.4)]
    for _ in range(2):
        q=[d[0]]
        for a,b in zip(d,d[1:]):q+=[(a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75)]
        d=q+[d[-1]]
    c=[(x*r,y*r) for x,y in d]+[(-x*r,y*r) for x,y in d[::-1] if x>.001]
    t=[]
    for s in(1,-1):t+=[rond(s*.7*r,.6*r,.13*r),rond(s*.5*r,-.42*r,.1*r),[(s*.2*r,.2*r),(s*.62*r,.3*r),(s*.45*r,.05*r)]]
    return decoupe(c,t,m)
def grue(x,y,z,rot,m,e=1,incl=0):
    v=[(.95,0,1.0),(-.95,0,1.0),(0,0,2.0),(0,.42,.55),(0,-.42,.55),(0,0,0),
       (0,3.3,2.5),(0,-3.3,2.5),(.75,.3,1.1),(-.75,.3,1.1),(.75,-.3,1.1),(-.75,-.3,1.1),
       (2.35,0,3.0),(2.2,0,2.55),(3.0,0,2.45),(-2.9,0,3.1),(.35,.22,.35),(.35,-.22,.35),(-.35,.22,.35),(-.35,-.22,.35),(1.0,0,1.5),(-1.0,0,1.5)]
    f=[(2,8,6),(2,6,9),(8,3,6),(3,9,6),(2,7,10),(2,11,7),(10,7,4),(4,7,11),(0,2,8),(0,10,2),(1,9,2),(1,2,11),(3,8,0),(4,0,10),(3,1,9),(4,11,1),(5,3,4),
       (16,12,20),(17,20,12),(16,17,12),(5,16,17),(12,13,14),(16,20,2),(17,2,20),(18,21,15),(19,15,21),(18,15,19),(18,2,21),(19,21,2),(5,0,3),(5,4,0),(5,3,1),(5,1,4)]
    me=bpy.data.meshes.new('g');me.from_pydata(v,[],f);o=bpy.data.objects.new('g',me);S.collection.objects.link(o);me.materials.append(m);sd=o.modifiers.new('s','SOLIDIFY');sd.thickness=.03;sd.offset=0
    o.location=(x,y,z);o.rotation_euler=(incl,0,rot);o.scale=(e,)*3;return o
def ciseaux(x,y,rot,e=1,ouv=.24):
    a=set(bpy.data.objects)
    for s in(1,-1):
        b=set(bpy.data.objects)
        O.plaque([(-1.2,-.42),(1,-.5),(8.6,-.04),(8.7,.08),(1,.34),(-1.2,.34)],0,.16,acier,.03)
        O.fil([(-.9,0,.1),(-3,.1*s,.1),(-4.2,-.4*s,.1)],.4,poig)
        O.fil([(-6-1.75*math.cos(t),-1.15*s+1.25*math.sin(t),.15) for t in[2*pi*k/24 for k in range(25)]],.36,poig)
        groupe(b,0,0,.18 if s>0 else 0,(0,0,s*ouv))
    O.cyl((0,0,.4),.33,.16,laiton);return groupe(a,x,y,.12,(0,0,rot),e)
def compas(x,y,rot,e=1,ouv=.3):
    a=set(bpy.data.objects)
    for s in(1,-1):
        O.barre((0,0,.4),(9*math.cos(s*ouv),9*math.sin(s*ouv),.4),.26,acier)
        O.barre((9*math.cos(s*ouv),9*math.sin(s*ouv),.4),(10.6*math.cos(s*ouv),10.6*math.sin(s*ouv),.3),.09 if s>0 else .2,acier if s>0 else noir)
    O.cyl((0,0,.4),.75,.7,laiton);O.barre((-.6,0,.4),(-2.2,0,.4),.28,noir);return groupe(a,x,y,0,(0,0,rot),e)
def equerre(x,y,rot,e=1):
    m=M('plex','#a9dcf2',.08,**{'Transmission Weight':.85,'IOR':1.1});a=set(bpy.data.objects)
    cu=decoupe([(0,0),(14,0),(0,9)],[[(2,2),(8,2),(2,5.9)]],m,.1);cu.location.z=.4
    for k in range(1,26):O.boite((.5*k,.3 if k%2 else .42,.24),(.05,.5 if k%2 else .75,.01),noir,.001)
    return groupe(a,x,y,0,(0,0,rot),e)
ST={}
def fournitures():
    a=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=R+'sym/dl/ph/stationery_supplies/stationery_supplies.gltf')
    for o in [o for o in bpy.data.objects if o not in a]:
        if o.type=='MESH':
            mw=o.matrix_world.copy();o.parent=None;o.rotation_mode='XYZ';o.data.transform(mw.to_3x3().to_4x4());o.matrix_world=__import__('mathutils').Matrix.Identity(4)
            v=[Vector(c.co) for c in o.data.vertices];lo=[min(c[i] for c in v) for i in range(3)];hi=[max(c[i] for c in v) for i in range(3)]
            for c in o.data.vertices:c.co=Vector([(c.co[i]-(lo[i]+hi[i])/2)*100 for i in range(3)])
            o['h']=(hi[2]-lo[2])*50;o.location=(0,0,-500);ST[o.name.replace('stationery_supplies_','')]=o
def pose(n,x,y,rot=0,z=0,tilt=None):
    s=ST[n];o=s.copy();S.collection.objects.link(o);o.location=(x,y,z+s['h']);o.rotation_euler=tilt or (0,0,rot);return o
def tapis_(x0,x1,y0,y1,pas=2.5):
    O.plaque(O.arrondi(x0,x1,y0,y1,1.2),0,.25,tapis,.06);a0,a1,b0,b1=x0+1.5,x1-1.5,y0+1.5,y1-1.5
    k=0
    while a0+k*pas<=a1+.01:O.boite((a0+k*pas,(b0+b1)/2,.255),(.09 if k%4==0 else .04,b1-b0,.01),trait,.001);k+=1
    k=0
    while b0+k*pas<=b1+.01:O.boite(((a0+a1)/2,b0+k*pas,.255),(a1-a0,.09 if k%4==0 else .04,.01),trait,.001);k+=1
def plateau(x0,x1,y0,y1,l=11):
    y=y0
    while y<y1:O.boite(((x0+x1)/2+random.uniform(-1,1),y+l/2,-.5),(x1-x0+4,l-.05,1),table,.05);y+=l
def soleil(e,rot,ang,amb,cw='#eaf2f5'):
    s=[o for o in bpy.data.objects if o.type=='LIGHT'][0];s.data.energy=e;s.data.color=(1,.95,.87);s.data.angle=ang;s.rotation_euler=[math.radians(a) for a in rot]
    w=S.world.node_tree.nodes['Background'];w.inputs[0].default_value=O.lin(cw);w.inputs[1].default_value=amb;S.render.film_transparent=False
def rend():S.render.filepath=R+'sym/r/'+quoi+'.png';bpy.ops.render.render(write_still=True)
fournitures()
if quoi=='hero':
    plateau(-70,70,-30,34);O.boite((0,36,30),(160,1,80),mur,.05)
    tapis_(-4,42,-17,15)
    pile(33,21,17,17,['blanc','ciel','rose','jaune','corail'],.12)
    f=flocon(8,6.2,P['jaune'],1);f.location=(11,1,.45);f.rotation_euler=(0,0,.2)
    feuille(27,-6,13,13,P['bleu'],.35,.27);ciseaux(33,4.5,2.6,.95)
    grue(48,-7,0,2.5,P['corail'],2.3);grue(-9,13,0,-.5,P['blanc'],1.9);grue(47,14,0,2.9,P['rose'],1.5)
    c=pose('pencilcup',17,24);c['h']
    for n,dx,dy,t in(('pencil_new_a',-.8,.6,(.1,-pi/2-.12,0)),('pencil_new_b',1.2,.2,(-.05,-pi/2+.14,0)),('pen_red',.2,-1,(.12,-pi/2+.02,0)),('pencil_used',-1.6,-.6,(.1,-pi/2-.2,0))):
        o=pose(n,17+dx,24+dy,tilt=t);o.location.z=10.5 if n!='pencil_used' else 7.5
    pose('pencil_old',19,-12,.4,.26);pose('eraser',7,-11.5,-.4,.26)
    # guirlande au mur
    G=[(-62+k*4,33.5,41-7*math.sin(pi*((k*4)%62)/62)) for k in range(32)];O.fil(G,.14,M('ficelle','#b98d5b',.9))
    for k,(x,fn) in enumerate([(-54,lambda:flocon(6,5,P['corail'])),(-41,lambda:papillon(5.6,P['bleu'])),(-27,lambda:flocon(8,5.2,P['blanc'],1)),(-12,lambda:flocon(4,4.6,P['jaune'])),(8,lambda:papillon(5.4,P['corail'])),(21,lambda:flocon(6,5.2,P['ciel'],1)),(34,lambda:flocon(8,5,P['jaune'])),(48,lambda:papillon(5.4,P['rose'])),(60,lambda:flocon(6,4.6,P['bleu']))]):
        z=41-7*math.sin(pi*((x+62)%62)/62);o=fn();o.location=(x,33.2,z-5.2);o.rotation_euler=(pi/2,random.uniform(-.08,.08),random.uniform(-.12,.12));O.boite((x,33,z),(.6,.5,1.8),P['blanc'] if k%2 else table,.1)
    O.lumiere_camera(L,ECH,cible=(3,8,20),dist=104,haut=20,angle=0,focale=43,ratio=.52);soleil(2.7,(50,0,-32),.09,.55)
if quoi.startswith('fond'):
    plateau(-36,36,-26,26);n=quoi[-1]
    if n=='1':tapis_(-25,25,-17.5,17.5);ciseaux(27.2,-9,1.3,.9);pile(-27.5,12,13,13,['ciel','jaune','corail'],.2);pose('pencil_new_a',-27,-7,1.45);grue(26.5,12.5,0,-2.3,P['blanc'],1.5)
    if n=='2':tapis_(-25,25,-17.5,17.5);compas(-28.5,8,-1.45,.95);pile(28,11.5,13,13,['rose','blanc','bleu'],-.2);pose('pencil_new_b',27.5,-8,1.7);pose('eraser',-27.5,-12,.5)
    if n=='3':
        tapis_(-25,25,-17.5,17.5);equerre(23.5,-15.5,.25,.62);f=flocon(8,5.2,P['corail'],1);f.location=(-28,11,.05);f=papillon(4.6,P['jaune']);f.location=(28,11.5,.05);f.rotation_euler=(0,0,-.3);pose('pencil_used',-27.5,-9,1.8)
    O.lumiere_camera(L,ECH,ratio=.68);c=S.camera;c.data.type='ORTHO';c.data.ortho_scale=66;c.location=(0,0,80);c.rotation_euler=(0,0,0);c.data.clip_end=500;soleil(2.4,(38,0,-35),.1,.56)
if quoi=='mur':
    O.boite((0,36,0),(200,1,120),mur,.05);O.fil([(-60+k*4,33.5,6-9*math.sin(pi*k/30)) for k in range(31)],.16,M('ficelle','#b98d5b',.9))
    O.lumiere_camera(L,ECH,ratio=.34);c=S.camera;c.data.type='ORTHO';c.data.ortho_scale=100;c.location=(0,-60,0);c.rotation_euler=(pi/2,0,0);c.data.clip_end=500;soleil(2.8,(52,0,-32),.09,.6)
rend()

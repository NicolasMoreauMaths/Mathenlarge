"""Décors de la caserne (théorème de Pythagore, 4ème).
   python decors.py <dossier des kits> <dossier de sortie> <décor>
   Décors : dortoir, classe, vestiaire, camion, mur, echelle-39, echelle-28, echelle-100, maison, mat, rue, borne, cone, feu, bac, portail, fourmi"""
import sys,os,math
ICI=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(ICI,'../../aire-de-jeux/atelier'))   # outils communs aux décors 3D
import bpy,outils as O
from mathutils import Vector
D,OUT,quoi=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/',sys.argv[3]
O.KITS.update(mini='mini-characters/Models/GLB format/',car='car-kit/Models/GLB format/',com='city-kit-commercial/Models/GLB format/')
O.debut(D);S=O.S
def meuble(n,x,y,h,rot=0,z=0,cols={}):
    av=set(bpy.data.objects);bpy.ops.wm.obj_import(filepath=D+'furniture-kit/Models/'+n+'.obj');nv=[o for o in bpy.data.objects if o not in av]
    bpy.context.view_layer.update()
    P=[o.matrix_world@Vector(c) for o in nv for c in o.bound_box];mi=[min(p[i] for p in P) for i in range(3)];ma=[max(p[i] for p in P) for i in range(3)]
    e=bpy.data.objects.new('e',None);S.collection.objects.link(e);k=h/(ma[2]-mi[2])
    from mathutils import Matrix
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(k,4)@Matrix.Translation((-(mi[0]+ma[0])/2,-(mi[1]+ma[1])/2,-mi[2]))
    for o in nv:
        o.matrix_world=M@o.matrix_world
        for i,s in enumerate(o.material_slots):
            b=s.material.name.split('.')[0].lower()
            for q,c in cols.items():
                if q in b:s.material=O.mat(q,c,.6)
def cam(x0,x1,z0,z1,L,ech=48,tilt=0,ortho=False):
    O.lumiere_camera(L,ech,ratio=(z1-z0)/(x1-x0));c=S.camera
    cx,cz=(x0+x1)/2,(z0+z1)/2;d=30;t=math.radians(tilt)
    c.location=(cx,-d*math.cos(t),cz+d*math.sin(t));c.rotation_euler=(math.pi/2-t,0,0)
    if ortho:c.data.type='ORTHO';c.data.ortho_scale=x1-x0
    else:c.data.lens=36*d/(x1-x0)
    c.data.sensor_fit='HORIZONTAL'
def rends(n):S.render.filepath=OUT+n+'.png';bpy.ops.render.render(write_still=True)
def sol(c,ombre=False):
    bpy.ops.mesh.primitive_plane_add(size=60);o=bpy.context.object;o.is_shadow_catcher=True
acier=O.mat('acier','#5d6b80',.4);rouge=O.mat('r','#d8372f',.4);blanc=O.mat('b','#f4f1ea',.6);bois=O.bois('bo','#c98d55','#b97c46')
def casque(x,y,z):
    O.boule((x,y,z),.17,rouge,(1,1.15,.85));O.cyl((x,y,z-.05),.23,.04,rouge)
if quoi=='dortoir':
    sol(0)
    for x in(-4.3,1.2):meuble('bedBunk',x,1.5,2.1,math.pi/2,cols={'red':'#d8372f','carpet':'#d8372f','bed':'#d8372f'})
    meuble('sideTableDrawers',-1.65,1.6,.75);meuble('lampSquareTable',-1.65,1.6,.55,z=.75)
    for i in range(4):
        x=3.9+i*.62;O.boite((x,1.9,1.05),(.58,.55,2.1),acier if i%2 else rouge,.03)
        for k in range(3):O.boite((x,1.61,1.75-k*.09),(.3,.03,.03),blanc,.005)
        O.boite((x+.2,1.6,1.0),(.04,.05,.18),blanc,.005)
    meuble('rugRounded',-1.6,.2,.04)
    cam(-7,7,-.45,2.75,1500,40,6);rends('dortoir')
if quoi=='classe':
    sol(0)
    for x in(-5,-2.4,.2,2.8):
        meuble('desk',x,.9,.95,math.pi);meuble('chairDesk',x,0,1.25,0,cols={'carpet':'#d8372f','red':'#d8372f'})
    meuble('books',-5.2,.9,.3,0,.95);meuble('laptop',2.8,.9,.35,0,.95);meuble('pottedPlant',5.9,1.5,1.4);meuble('bookcaseOpen',4.7,1.8,2.1)
    cam(-7,7,-.45,2.75,1500,40,6);rends('classe')
if quoi=='vestiaire':
    sol(0)
    O.boite((-2.2,2.0,1.75),(8,.08,.14),bois,.02);O.boite((-2.2,1.85,2.05),(8,.5,.06),bois,.02)
    jau=O.mat('j','#ffd23e',.5);mar=O.mat('m','#22304f',.85);noir=O.mat('n','#1d1f26',.4)
    for i in range(8):
        x=-5.8+i*1.03;casque(x,1.8,2.2)
        O.boite((x,1.82,1.15),(.56,.2,1.0),mar,.09)
        for s in(-1,1):O.boite((x+s*.34,1.82,1.2),(.15,.17,.85),mar,.06,(0,s*-.08,0))
        O.boite((x,1.8,.95),(.58,.22,.08),jau,.01);O.boite((x,1.8,1.3),(.58,.22,.08),jau,.01)
        for s in(-.12,.12):O.boite((x+s,1.5,.13),(.17,.36,.13),noir,.05);O.boite((x+s,1.6,.32),(.17,.17,.36),noir,.05)
    for x in(-4.4,-1.2):O.boite((x,.5,.45),(2.4,.45,.08),bois,.02);[O.boite((x+s,.5,.2),(.08,.4,.42),acier,.01) for s in(-1,1)]
    # tuyaux enroulés
    for k,(x,z) in enumerate([(3.6,.42),(4.6,.42),(5.6,.42),(4.1,1.25),(5.1,1.25)]):
        for r in(.12,.2,.28,.36,.42):
            bpy.ops.mesh.primitive_torus_add(major_radius=r-.03,minor_radius=.045,location=(x,1.7,z),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(O.mat('t','#f0c53a' if k%2 else '#d8372f',.6));bpy.ops.object.shade_smooth()
    cam(-7,7,-.45,2.75,1500,40,6);rends('vestiaire')
if quoi=='camion':
    sol(0);O.prends('car','firetruck',(0,0,0),2.0,-math.pi/2)
    cam(-4.2,4.2,-.4,3.9,1100,48,6);rends('camion')

BRIQUE=O.mat('bri','#c96a4b',.9);JOINT=O.mat('jo','#e9d9c8',.9);ALU=O.mat('alu','#f0b93a',.35)
def briques(x0,x1,h,y):
    O.boite(((x0+x1)/2,y+.7,h/2),(x1-x0-.01,1.4,h),JOINT,.01)
    for r in range(int(h/.15+.01)):
        x=x0-(r%2)*.15
        while x<x1:
            a,b=max(x0,x),min(x1,x+.3);x+=.3
            if b-a>.05:O.boite(((a+b)/2,y,r*.15+.075),(b-a-.025,.04,.125),BRIQUE,.008)
if quoi=='mur':      # vue de côté, 200 pixels par mètre : le mur commence en x = 0, le sol est en z = 0
    briques(0,.75,4.5,-.7);O.boite((-1,0,-.1),(6,3,.2),O.mat('so','#6d7687',.95),0)
    cam(-3.4,1.1,-.12,4.62,900,40,0,True);rends(quoi)
if quoi.startswith('echelle-'):   # échelle couchée, vue de face ; longueur en dixièmes
    L=int(quoi[8:])/10
    for z in(-.19,.19):O.boite((L/2,0,z),(L,.09,.065),ALU,.012)
    n=round(L/.3)
    for i in range(n):x=L/n*(i+.5);O.barre((x,0,-.19),(x,0,.19),.028,O.mat('ba','#fff0c4',.4))
    cam(0,L,-.25,.25,int(L*200),40,0,True);rends(quoi)
if quoi=='maison':   # 200 pixels par mètre : le mur de droite est en x = 0, la gouttière à 2,40 m
    enduit=O.mat('en','#f3dcb2',.9);tuile=O.mat('tu','#b4472f',.7);bois2=O.mat('b2','#7a4a2c',.6)
    O.boite((-1.2,0,1.2),(2.4,2,2.4),enduit,.01)
    for s in(-1,1):
        a=math.atan2(1.0,1.3);O.boite((-1.2+s*.65,0,2.4+.5),(math.hypot(1.0,1.3)+.04,2.2,.1),tuile,.02,(0,s*a,0))
    me=O.plaque([(-2.4,0),(0,0),(-1.2,.92)],-.98,.98,enduit,0);me.rotation_euler=(math.pi/2,0,0);me.location=(0,0,2.4)
    lum=O.mat('lu','#ffd97a',.5);lum.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=O.lin('#ffcf66');lum.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=1.2
    O.boite((-1.75,-1.02,.95),(.72,.08,1.9),bois2,.02);O.boule((-1.5,-1.09,.95),.04,ALU)
    O.boite((-.75,-1.01,1.45),(.8,.06,.8),blanc,.02);O.boite((-.75,-1.04,1.45),(.68,.04,.68),lum,.01)
    for d in((.03,.68),(.68,.03)):O.boite((-.75,-1.07,1.45),(d[0],.03,d[1]),blanc,.004)
    cam(-2.8,2.4,-.1,3.7,1040,40,0,True);rends(quoi)
if quoi=='mat':      # 100 pixels par mètre : le sommet du mât (là où le câble s'attache) est à 6 m
    ac=O.mat('ac','#dfe5ee',.35)
    for k in range(6):O.cyl((0,0,k+.5),.085,1,rouge if k%2 else ac)
    O.cyl((0,0,.06),.26,.12,acier);O.boule((0,0,6.12),.14,O.mat('ph','#ff4a3d',.2));cam(-.5,.5,0,6.4,200,40,0,True);rends(quoi)
if quoi=='rue':
    import random;random.seed(5);x=-15
    N='abcdefghijklmn'
    k=0
    while x<15:
        e=O.prends('com','building-'+N[(k*5)%14],(0,0,0),2.3,0);bpy.context.view_layer.update()
        P=[o.matrix_world@Vector(c) for o in e.children_recursive if o.type=='MESH' and not o.hide_render for c in o.bound_box];l=max(p.x for p in P)-min(p.x for p in P);e.location.x=x-min(p.x for p in P);x+=l+.12;k+=1
    cam(-14,14,-.02,6.2,1900,40,4)
    S.world.node_tree.nodes['Background'].inputs[0].default_value=O.lin('#5a7bd0');S.world.node_tree.nodes['Background'].inputs[1].default_value=.35
    for o in bpy.data.objects:
        if o.type=='LIGHT':o.data.energy=.9;o.data.color=(.55,.68,1)
    for i in range(6):
        l=bpy.data.lights.new('p','POINT');l.energy=80;l.color=(1,.72,.35);l.shadow_soft_size=.4;o=bpy.data.objects.new('p',l);o.location=(-12.5+i*5,-3.2,1.7);S.collection.objects.link(o)
    rends(quoi)
if quoi=='borne':
    sol(0);O.cyl((0,0,.06),.3,.12,rouge);O.cyl((0,0,.5),.2,.85,rouge);O.boule((0,0,.92),.22,rouge,(1,1,.8));O.cyl((0,0,1.12),.07,.1,blanc)
    for s in(-1,1):O.cyl((s*.25,0,.62),.11,.18,blanc,rot=(0,math.pi/2,0))
    O.cyl((0,-.24,.6),.13,.16,ALU,rot=(math.pi/2,0,0));cam(-.8,.8,-.1,1.4,320,40,10);rends(quoi)
if quoi=='cone':
    sol(0);or_=O.mat('or','#ff7a22',.5);O.boite((0,0,.04),(.62,.62,.08),or_,.03)
    for a,b,z0,z1,m in((.24,.19,.08,.3,or_),(.19,.14,.3,.5,blanc),(.14,.09,.5,.7,or_),(.09,.05,.7,.88,or_)):O.cyl((0,0,(z0+z1)/2),a,z1-z0,m,r2=b)
    cam(-.6,.6,-.1,1.0,220,40,12);rends(quoi)
if quoi in('feu','bac'):
    if quoi=='bac':
        sol(0);O.boite((0,0,.28),(2.2,1,.5),acier,.05);O.boite((0,-.51,.28),(2.0,.03,.1),ALU,.01)
        for s in(-.8,.8):O.boite((s,0,.03),(.2,.9,.08),O.mat('n','#1d1f26',.5),.01)
        for i in range(9):O.boite((-.85+i*.21,-.1+(i%3)*.12,.56),(.55,.13,.12),bois,.02,(0,.25*(-1)**i,.5*(-1)**i))
        cam(-1.5,1.5,-.12,1.1,600,40,8);rends(quoi)
    else:
        for c,k,y,f in(('#ff5a1f',1,.12,1.6),('#ff9a1f',.72,0,2.2),('#ffe14d',.42,-.12,3)):
            m=O.mat('f'+c,c,.8);b=m.node_tree.nodes['Principled BSDF'];b.inputs['Emission Color'].default_value=O.lin(c);b.inputs['Emission Strength'].default_value=.75
            for x,h in((-.62,.95),(0,1.6),(.6,1.1)):
                h*=k;r=.42*k;pr=[(0,0),(.75,.12),(1,.3),(.72,.55),(.33,.8),(0,1)];V=[];F=[];n=7
                for i,(rr,zz) in enumerate(pr):
                    for j in range(n):a=2*math.pi*j/n+i*.35;V.append((x+rr*r*math.cos(a)+zz*zz*.12*h,y+rr*r*math.sin(a)*.6,zz*h))
                for i in range(len(pr)-1):
                    for j in range(n):F.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
                me=bpy.data.meshes.new('fl');me.from_pydata(V,[],F);o=bpy.data.objects.new('fl',me);S.collection.objects.link(o);me.materials.append(m)
        cam(-1.2,1.2,0,1.75,480,40,0,True);rends(quoi)
if quoi=='portail':  # 200 pixels par mètre : portail de 2 m sur 1,50 m (axe des barres du cadre)
    v=O.mat('ve','#2c5f8a',.4)
    for z in(0,1.5):O.barre((0,0,z),(2,0,z),.035,v)
    for i in range(11):O.barre((i*.2,0,0),(i*.2,0,1.5),.035 if i in(0,10) else .017,v)
    cam(-.05,2.05,-.05,1.55,840,40,0,True);rends(quoi)
if quoi=='fourmi':
    m=O.mat('fo','#8a3b1c',.35);n=O.mat('no','#2a1a14',.5)
    O.boule((-.42,0,.34),.27,m,(1.25,.9,.9));O.boule((0,0,.33),.15,m,(1.2,.9,.9));O.boule((.36,0,.42),.2,m)
    for s in(-1,1):
        O.boule((.46,-s*.13,.5),.05,n)
        for x in(-.12,.02,.15):O.fil([(x,-s*.1,.3),(x*1.8,-s*.35,.42),(x*3,-s*.5,.02)],.025,n,False)
        O.fil([(.44,-s*.07,.58),(.6,-s*.14,.82),(.78,-s*.18,.8)],.02,n,False)
    cam(-.85,.85,-.05,.95,340,40,18);rends(quoi)

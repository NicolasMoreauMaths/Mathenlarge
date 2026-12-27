"""Objets de la fiche 4. python objets.py <kits> <sortie> <sousmarin|nageur|fond>"""
import os,sys,math,random
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../aire-de-jeux/atelier'))
import bpy,outils as O
from mathutils import Vector
D,OUT,quoi=sys.argv[1].rstrip('/')+'/',sys.argv[2],sys.argv[3]
O.KITS.update(mini='mini-characters/Models/GLB format/',pet='cube-pets/Models/GLB format/')
O.debut(D);S=O.S;M=O.mat;h=lambda x,y:0
noir=M('noir','#22283a',.55);ventre=M('ventre','#fdfdfb',.6);orange=M('orange','#ff9d2e',.5);joue=M('joue','#ffc93b',.6);oeil=M('oeil','#0c0f18',.1)
def manchot(x,y,a=0,e=1.,bras=.25,z=None):
    av=set(bpy.data.objects);B=O.boule
    B((0,0,.62),.4,noir,(1,.88,1.42));B((0,-.085,.57),.36,ventre,(.9,.83,1.38));B((0,0,1.27),.29,noir,(1,.97,.95));
    for s in(-1,1):
        B((s*.13,-.19,1.25),.135,ventre,(1,.75,1.1));B((s*.12,-.285,1.31),.036,oeil);B((s*.24,-.06,1.06),.09,joue,(.6,1,.9));B((s*.16,-.12,.05),.15,orange,(.9,1.35,.35))
        o=B((s*.42,0,.72),.3,noir,(.22,.55,1.15));o.rotation_euler=(0,-s*bras,0);o.location=(s*(.37+bras*.17),0,.72)
    bpy.ops.mesh.primitive_cone_add(vertices=12,radius1=.075,radius2=.01,depth=.24,location=(0,-.38,1.2),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(orange)
    p=bpy.data.objects.new('m',None);S.collection.objects.link(p)
    for o in[o for o in bpy.data.objects if o not in av and o is not p]:o.parent=p
    p.location=(x,y,h(x,y) if z is None else z);p.scale=(e,)*3;p.rotation_euler=(0,0,a)

rouge=M('rouge','#d8392c',.35);jaune=M('jaune','#ffc226',.3);metal=M('metal','#8d9bb0',.3,Metallic=.5);marine=M('marine','#263b5e',.4)
def vue(x0,x1,z0,z1,L,cz=0,az=0):
    O.lumiere_camera(L,40,ratio=(z1-z0)/(x1-x0));c=S.camera;c.data.type='ORTHO';c.data.sensor_fit='HORIZONTAL';c.data.ortho_scale=x1-x0
    T=Vector(((x0+x1)/2,0,(z0+z1)/2));c.location=T+Vector((math.sin(az)*20,-math.cos(az)*20,cz));c.rotation_euler=(T-c.location).to_track_quat('-Z','Y').to_euler()
    w=S.world.node_tree.nodes['Background'];w.inputs[0].default_value=O.lin('#9fd4f0');w.inputs[1].default_value=.8
    S.render.filepath=OUT+'/'+quoi+'.png';bpy.ops.render.render(write_still=True)
if quoi=='sousmarin':
    B=O.boule
    B((0,0,0),1,jaune,(1.75,1,1.02));O.cyl((-.35,0,1.05),.48,.75,jaune);O.cyl((-.35,0,1.45),.54,.1,marine);O.fil([(-.2,0,1.3),(-.2,0,2.1),(-.2,0,2.2),(.15,0,2.2)],.07,metal)
    for x,r in((.75,.42),(-.35,.32),(-1.1,.22)):
        y=-math.sqrt(max(.01,1-(x/1.75)**2))
        O.cyl((x,y-.0,.12),r,.5,metal,rot=(math.pi/2,0,0));g=M('hublot','#7cc4ea',.08);g.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=O.lin('#ffe6a8');g.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.12;O.cyl((x,y-.03,.12),r*.76,.5,g,rot=(math.pi/2,0,0))
    O.boite((-1.75,0,0),(.5,.09,1.5),rouge,.05);O.boite((-1.75,0,0),(.5,1.4,.09),rouge,.05);B((-2.05,0,0),.16,metal)
    for k in range(3):o=O.boite((-2.12,0,0),(.06,.2,1.0),metal,.03,rot=(k*math.pi/3,0,0))
    for y in(-.5,.5):O.barre((-1,y,-1.05),(1.05,y,-1.05),.08,marine);O.barre((-.6,y,-.8),(-.6,y,-1.05),.05,marine);O.barre((.6,y,-.8),(.6,y,-1.05),.05,marine)
    O.cyl((1.72,0,-.25),.2,.3,marine,rot=(0,math.pi/2,0));l=M('lampe','#fff3c0',.2);l.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=O.lin('#fff0b0');l.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=3;O.cyl((1.85,0,-.25),.17,.12,l,rot=(0,math.pi/2,0))
    vue(-2.4,2.1,-1.25,2.4,640,2,.28)
if quoi=='nageur':
    manchot(0,0,0,1,.9);p=[o for o in bpy.data.objects if o.name=='m'][0];p.rotation_euler=(0,math.radians(75),math.radians(20));p.location=(-.7,0,0);vue(-1.1,1.4,-1.0,1.0,360,1)

if quoi=='fond':
    import bmesh
    from mathutils import noise
    sable=M('sable','#5f7f96',.95);V=[];nx,ny=160,50
    H=lambda x,y:.35*noise.noise((x*.35,y*.35,2))+.1*noise.noise((x*1.3,y*1.3,7))+.07*y
    for j in range(ny+1):
        for i in range(nx+1):x=-11+22*i/nx;y=-2.5+9*j/ny;V.append((x,y,H(x,y)))
    F=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]
    me=bpy.data.meshes.new('t');me.from_pydata(V,[],F);t=bpy.data.objects.new('t',me);S.collection.objects.link(t);me.materials.append(sable)
    for p in me.polygons:p.use_smooth=True
    roche=M('roche','#4a5f78',.95)
    for x,y,r,g in((-8.5,2.5,1.5,1),(-6.8,3.4,.9,2),(-3.2,1.2,.45,3),(2.0,3.2,.9,4),(8.6,2.6,1.7,5),(6.6,1.6,.7,6),(4.7,-.6,.3,7),(-9.4,.3,.6,8)):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=r,location=(x,y,H(x,y)));o=bpy.context.object;random.seed(g)
        for v in o.data.vertices:v.co*=random.uniform(.78,1.12)
        o.scale=(1.2,1,.8);o.data.materials.append(roche)
    def etoile(x,y,r,c,a):
        n=10;P=[(0,0,.16*r)]+[(r*(1 if k%2==0 else .42)*math.cos(a+k*math.pi/5),r*(1 if k%2==0 else .42)*math.sin(a+k*math.pi/5),0) for k in range(n)]
        me=bpy.data.meshes.new('e');me.from_pydata(P,[],[(0,k+1,(k+1)%n+1) for k in range(n)]);o=bpy.data.objects.new('e',me);S.collection.objects.link(o);me.materials.append(M('et'+c,c,.7));o.location=(x,y,H(x,y)+.12);o.rotation_euler=(.35,0,0);m=o.modifiers.new('b','BEVEL');m.width=.03
    etoile(-4.6,-.6,.55,'#ff7a45',.3);etoile(.6,-.3,.42,'#ffc93b',1);etoile(7.6,-.9,.5,'#e5487a',.5);etoile(-7.6,-.9,.36,'#e5487a',.1)
    def anemone(x,y,c,e=1):
        random.seed(x*10);m=M('an'+c,c,.6);g=H(x,y);O.boule((x,y,g+.06*e),.34*e,m,(1.15,1,.75))
        for k in range(46):
            a=random.random()*6.28;d=random.uniform(.03,.26)*e;l=random.uniform(.3,.72)*e;O.fil([(x+d*math.cos(a),y+d*math.sin(a),g+.2*e),(x+1.7*d*math.cos(a),y+1.7*d*math.sin(a),g+.22*e+l*.6),(x+2.9*d*math.cos(a),y+2.9*d*math.sin(a),g+.22*e+l)],.035*e,m)
    for x,y,c,e in((-5.6,1.4,'#ff8fb3',1.1),(3.2,1.7,'#ffb14a',1),(-1.4,2.2,'#b18cff',1.2),(5.4,2.4,'#ff8fb3',1),(-2.2,-.7,'#ffb14a',.7)):anemone(x,y,c,e)
    O.KITS.update(wat='watercraft/Models/GLB format/')
    O.lumiere_camera(1500,30,cible=(0,1.5,1.2),dist=16,haut=3.2,angle=0,focale=36,ratio=.26);S.camera.data.sensor_fit='HORIZONTAL'
    w=S.world.node_tree.nodes['Background'];w.inputs[0].default_value=O.lin('#4f9fd0');w.inputs[1].default_value=.8
    l=[o for o in bpy.data.objects if o.type=='LIGHT'][0];l.data.energy=2.2;l.data.color=(.7,.88,1)
    S.render.filepath=OUT+'/fond.png';bpy.ops.render.render(write_still=True)

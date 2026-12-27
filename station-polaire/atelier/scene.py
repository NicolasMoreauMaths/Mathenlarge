"""La station polaire. python scene.py <kits> <sortie> <froid|doux|nuit> <largeur> <échantillons> <cadre>
Cadres : haut (fiche 1, ordinateur), large (fiche 1, téléphone), plein (fiche 2, ordinateur), ciel (fiche 2, téléphone).
Se sert de aire-de-jeux/atelier/outils.py."""
import os,sys,math,random
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../aire-de-jeux/atelier'))
import bpy,bmesh,outils as O
from mathutils import Vector,noise
D,OUT,quoi,L,ECH,CAD=sys.argv[1].rstrip('/')+'/',sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]),sys.argv[6]
O.KITS.update(mini='mini-characters/Models/GLB format/',hol='holiday-kit/Models/GLB format/',wat='watercraft/Models/GLB format/')
O.debut(D);S=O.S;F=quoi=='froid';N=quoi=='nuit';M=O.mat
neige=M('neige','#e4edf8' if F else '#fbfdff',.75);roche=M('roche','#6b6f7d',.9);glace=M('glace','#9fcbe6',.25)
rouge=M('rouge','#d8392c',.42);marine=M('marine','#263b5e',.5);metal=M('metal','#8d9bb0',.4,Metallic=.3);blanc=M('blanc','#f2f4f7',.5);jaune=M('jaune','#ffc93b',.5)
vitre=M('vitre','#ffd98a' if F or N else '#7fc4e8',.15)
if F or N:
    b=vitre.node_tree.nodes['Principled BSDF'];b.inputs['Emission Color'].default_value=O.lin('#ffc361');b.inputs['Emission Strength'].default_value=2.2
def h(x,y):
    c=1/(1+math.exp(-(x+3.2-.25*(y-6)+.9*noise.noise((y*.25,3,1)))*1.7)) if y>1 else 1      # la côte : la mer est à gauche, au fond
    b=.32*noise.noise((x*.22,y*.22,0))+.1*noise.noise((x*.7,y*.7,5))
    if not F:b-=.5*math.exp(-(((x-7.6)/1.7)**2+((y-1.6)/.75)**2)**2)
    return (b+.25+(.35 if F else 0))*c-(1-c)*1.2
def terrain():
    nx,ny=190,150;x0,x1,y0,y1=-24,30,-9,34
    V=[];
    for j in range(ny+1):
        for i in range(nx+1):x=x0+(x1-x0)*i/nx;y=y0+(y1-y0)*j/ny;V.append((x,y,h(x,y)))
    FA=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]
    me=bpy.data.meshes.new('t');me.from_pydata(V,[],FA);o=bpy.data.objects.new('t',me);S.collection.objects.link(o);me.materials.append(neige)
    for p in me.polygons:p.use_smooth=True
terrain()
eau=M('eau','#c9dff0' if F else '#1f8fb8',.6 if F else .08);O.boite((-10,20,-.36 if not F else -.18),(70,60,.2),eau,.0001)
def bloc(x,y,z,r,ech,m,g):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=r,location=(x,y,z));o=bpy.context.object;random.seed(g)
    for v in o.data.vertices:v.co*=random.uniform(.78,1.12)
    o.scale=ech;o.data.materials.append(m);return o
for x,y,r,e,g in((-9,15,1.5,(1.3,1,.95),1),(-14,22,2.4,(1.2,1,1.2),2),(-5.5,24,1.3,(1.4,1,.7),3),(-17,12,1.2,(1.3,1,.8),4),(-7.2,9.5,.5,(1.6,1.2,.5),6)):bloc(x,y,-.2,r,e,glace if g in(1,4,6) else neige,g)
# montagnes : arêtes, neige en haut, roche en bas
random.seed(5)
def montagne(x,y,r,H,g):
    bpy.ops.mesh.primitive_cone_add(vertices=9,radius1=r,radius2=.05*r,depth=H,location=(x,y,H/2-.6));o=bpy.context.object
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.subdivide_edges(bm,edges=bm.edges,cuts=4,use_grid_fill=True)
    for v in bm.verts:
        k=1-(v.co.z/H+.5);v.co.x+=noise.noise((v.co.x*.4+g*9,v.co.y*.4,v.co.z*.4))*r*.3*k;v.co.y+=noise.noise((v.co.y*.4,g*5,v.co.z*.4))*r*.3*k;v.co.z+=noise.noise((v.co.x*.5,v.co.y*.5,g*7))*H*.12*(1-abs(2*k-1))
    bm.to_mesh(o.data);bm.free();o.data.materials.append(neige);o.data.materials.append(M('mr','#7486a6' if F else '#7d869c',.95))
    for p in o.data.polygons:p.material_index=1 if (p.normal.z<.5 and random.random()<(.25 if F else .5)) else 0
for x,y,r,H,g in((2,40,9,9,1),(13,42,11,13,2),(25,40,10,8,3),(-9,46,9,7,4),(34,44,12,12,5)):montagne(x,y,r,H,g)
# la station : trois modules sur pilotis
def module(x,y,l,p,H,m,z=1.55,fen=3):
    O.boite((x,y,z+H/2),(l,p,H),m,.32);O.boite((x,y,z+.1),(l*.9,p*.9,.2),marine,.05)
    for i in range(fen):
        w=l/(fen+.6);O.boite((x-l/2+w*(i+.8),y-p/2-.0,z+H*.56),(w*.66,.12,H*.4),blanc,.05);O.boite((x-l/2+w*(i+.8),y-p/2-.05,z+H*.56),(w*.54,.08,H*.31),vitre,.03)
    for sx in(-.36,.36):
        for sy in(-.3,.3):
            g=h(x+sx*l,y+sy*p);O.barre((x+sx*l,y+sy*p,g-.2),(x+sx*l,y+sy*p,z+.05),.09,marine);O.boite((x+sx*l,y+sy*p,g+.03),(.5,.5,.1),metal,.03)
    if F:O.boite((x,y,z+H+.05),(l*.93,p*.93,.24),neige,.11)
module(5.2,7.4,3.3,2.5,1.5,rouge);module(8.9,7.4,3,2.7,2.35,blanc,fen=2);module(12.5,7.4,3.2,2.5,1.5,rouge)
for x in(7.1,10.65):O.boite((x,7.4,2.3),(.7,1.3,1.0),metal,.1)
# escalier et porte du module central
O.boite((8.9,6.02,2.35),(.02,.02,.02),rouge)
for i in range(7):O.boite((3.2-.27*i,6.9,1.5-.21*i),(.3,1.0,.08),metal,.02)
O.boite((3.53,7.0,2.15),(.1,.75,1.15),marine,.04)
O.poutre((3.35,6.42,2.2),(1.6,6.42,.85),.05,.05,jaune);O.poutre((3.35,7.4,2.2),(1.6,7.4,.85),.05,.05,jaune)
# antenne, dôme, mât météo
O.barre((8.2,7.6,3.9),(8.2,7.6,6.2),.05,metal);O.boule((8.2,7.6,6.25),.1,rouge)
O.boule((9.6,7.4,4.15),.62,blanc)
def mat_meteo(x,y):
    g=h(x,y);O.barre((x,y,g-.2),(x,y,g+3.6),.055,metal);O.poutre((x-.5,y,g+3.1),(x+.5,y,g+3.1),.05,.05,metal)
    O.barre((x-.5,y,g+3.1),(x-.5,y,g+3.4),.03,metal)
    for k in range(3):a=k*2.094+.4;O.boule((x-.5+.2*math.cos(a),y+.2*math.sin(a),g+3.42),.075,rouge)
    O.boite((x,y-.1,g+1.5),(.42,.3,.5),blanc,.04)
    for k in range(4):O.boite((x,y-.26,g+1.34+.11*k),(.34,.03,.05),metal,.01)
    # manche à air
    A=-.35 if F else 1.15;P=[(x+.05,y,g+3.6)]
    for k in range(4):
        d=.33;q=P[-1];n=(q[0]+d*math.cos(A),q[1],q[2]-d*math.sin(A)*(1 if not F else -.15));bpy.ops.mesh.primitive_cone_add(vertices=20,radius1=.17-.025*k,radius2=.145-.025*k,depth=d,location=[(a+b)/2 for a,b in zip(q,n)]);o=bpy.context.object
        o.rotation_euler=(Vector(n)-Vector(q)).to_track_quat('Z','Y').to_euler();o.data.materials.append(jaune if k%2 else rouge);P.append(n)
mat_meteo(2.0,3.6)
O.prends('wat','cargo-container-a',(15.4,8.6,h(15.4,8.6)-.05),.62,.25);O.prends('wat','cargo-container-b',(15.9,10.8,h(15.9,10.8)-.05),.62,-.1)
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
if F:
    for x,y,a,e in((-.3,1.6,.3,1),(.45,1.75,-.2,1.05),(.1,2.35,.1,1.),(.95,2.3,-.5,.95),(-.65,2.4,.6,.95),(.12,1.15,0,.62)):manchot(x,y,a,e,.05)
    O.prends('hol','snowman-hat',(11.2,3.6,h(11.2,3.6)-.05),2.3,-.35)
    for x,y,r in((4.2,5.4,.9),(13.8,5.8,1.1),(7.5,5.6,.7),(10,9.9,1.3)):O.boule((x,y,h(x,y)-.1),r,neige,(1.4,1,.55))
else:
    for x,y,a,e,b in((-1.6,2.2,.7,1,.55),(.4,1.4,-.2,1.05,.2),(-3,4.4,-.8,.95,.9),(1.0,5.6,.2,.95,.3),(-.35,.95,.5,.62,.7),(14.4,4.2,-.4,1,.6)):manchot(x,y,a,e,b)
    for x,y,r,g in((-.5,4.4,.8,11),(3.6,3.0,.5,12),(6.9,3.4,.7,13),(14.2,5.9,.9,14),(-2.2,3.2,.5,15),(12.9,2.7,.4,16),(4.6,9.5,1,17)):bloc(x,y,h(x,y)-.05,r,(1.3,1,.6),roche,g)
    # flaque de fonte, chaise longue, corde à linge
    O.cyl((7.6,1.6,h(7.6,1.6)+.27),2.1,.04,eau,seg=48).scale=(1.3,.62,1)
    x,y=10.7,3.7;g=h(x,y);toile=M('toile','#2f8ed6',.8)
    O.poutre((x-.8,y,g+.35),(x+.35,y,g+.35),.7,.05,toile);O.poutre((x+.3,y,g+.35),(x+.95,y,g+1.0),.7,.05,toile)
    for s in(-.3,.3):O.barre((x-.6,y+s,g-.1),(x-.6,y+s,g+.35),.035,blanc);O.barre((x+.4,y+s,g-.1),(x+.4,y+s,g+.35),.035,blanc)
    O.barre((x+1.3,y+.4,g-.2),(x+1.3,y+.4,g+2.2),.04,blanc)
    for k in range(8):
        a=k*math.pi/4;me=bpy.data.meshes.new('p');R=1.15;me.from_pydata([(0,0,.42),(R*math.cos(a),R*math.sin(a),0),(R*math.cos(a+math.pi/4),R*math.sin(a+math.pi/4),0)],[],[(0,1,2)]);o=bpy.data.objects.new('p',me);S.collection.objects.link(o);me.materials.append(rouge if k%2 else blanc);o.location=(x+1.3,y+.4,g+1.95)
    O.perso('character-female-a',(3.1,2.3,h(3.1,2.3)),.15,'idle',1,2.0)
    O.barre((4.9,4.9,h(4.9,4.9)-.2),(4.9,4.9,h(4.9,4.9)+1.6),.04,metal);O.barre((7.4,4.9,h(7.4,4.9)-.2),(7.4,4.9,h(7.4,4.9)+1.6),.04,metal)
    z=h(6,4.9)+1.5;O.barre((4.9,4.9,z),(7.4,4.9,z),.015,blanc)
    for k,(c,l,H) in enumerate((('#ff9d2e',.5,.55),('#2f8ed6',.36,.7),('#ffc93b',.5,.5),('#d8392c',.36,.65))):O.boite((5.25+.6*k,4.9,z-H/2),(l,.04,H),M('l%d'%k,c,.8),.02)
if CAD=='haut':O.lumiere_camera(L,ECH,cible=(4.6,5.2,3.5),dist=22,haut=6.4,angle=-5,focale=52,ratio=1.4)
elif CAD=='plein':O.lumiere_camera(L,ECH,cible=(14.2,6,4.9),dist=25,haut=3.2,angle=-4,focale=34,ratio=.62)
elif CAD=='ciel':O.lumiere_camera(L,ECH,cible=(3.6,6,5.6),dist=23,haut=2.2,angle=-4,focale=36,ratio=.52)
else:O.lumiere_camera(L,ECH,cible=(4.4,6,2.1),dist=21,haut=3.8,angle=-4,focale=42,ratio=.5)
S.camera.data.sensor_fit='HORIZONTAL'
w=S.world.node_tree.nodes['Background'];w.inputs[0].default_value=O.lin('#5f86c4' if F else '#cfe8ff');w.inputs[1].default_value=.62 if F else .8
s=[o for o in bpy.data.objects if o.type=='LIGHT'][0]
s.data.energy=1.0 if F else 2.0;s.data.color=(.72,.82,1) if F else (1,.95,.86);s.rotation_euler=(math.radians(55),0,math.radians(35))
if N:
    w.inputs[0].default_value=O.lin('#2c4690');w.inputs[1].default_value=.42;s.data.energy=.55;s.data.color=(.62,.75,1)
S.render.filepath=OUT+'/'+quoi+'-'+CAD+'.png';bpy.ops.render.render(write_still=True)

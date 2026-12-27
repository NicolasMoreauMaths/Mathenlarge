"""Bannière : le projecteur Super 8, son faisceau et l'écran. python hero.py <largeur> <echantillons>"""
import sys,math
P='/chemin/vers/dossier-de-travail/';sys.path.insert(0,P+'pyb');sys.path.insert(0,'/home/user/Mathenlarge/aire-de-jeux/atelier')
import bpy,outils as O
from mathutils import Vector
L,ECH=int(sys.argv[1]),int(sys.argv[2]);T=P+'th/';O.debut(P);S=O.S
def importe(f):
    av=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f);N=[o for o in bpy.data.objects if o not in av];g=bpy.data.objects.new('g',None);S.collection.objects.link(g)
    for o in N:
        if o.parent is None:o.parent=g
    return g,N
# le projecteur, posé sur une table, objectif vers +x
g,N=importe(T+'dl/filmstrip_projector_8mm/filmstrip_projector_8mm.gltf');g.scale=(4,)*3;g.rotation_euler=(0,0,math.radians(90));g.location=(-1.6,0,0)
O.boite((-1.8,0,-.06),(2.6,1.7,.12),O.bois('b','#6b3f22','#7d4a28',.3),.02)
# l'écran
E=(5.3,1.6,.95);l,h=3.5,1.97
m=bpy.data.materials.new('e');m.use_nodes=True;nt=m.node_tree;t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(T+'r/ecran.png');b=nt.nodes['Principled BSDF'];nt.links.new(t.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1.0;b.inputs['Base Color'].default_value=(0,0,0,1);b.inputs['Roughness'].default_value=1
D=Vector((-1.02,-.18,.42));C=Vector(E);ax=(C-D);ax.z=0;ax.normalize();cote=Vector((-ax.y,ax.x,0));up=Vector((0,0,1))
co=[C-cote*l/2-up*h/2,C+cote*l/2-up*h/2,C+cote*l/2+up*h/2,C-cote*l/2+up*h/2]
def plan(P_,m,uv):
    me=bpy.data.meshes.new('p');me.from_pydata([tuple(p) for p in P_],[],[(0,1,2,3)]);u=me.uv_layers.new()
    for i,c in enumerate(uv):u.data[i].uv=c
    me.materials.append(m);o=bpy.data.objects.new('p',me);S.collection.objects.link(o);return o
plan(co,m,[(1,0),(0,0),(0,1),(1,1)])
nr=O.mat('noir','#0c0a10',.7);k=ax*.03;plan([C-cote*(l/2+.12)-up*(h/2+.12)+k,C+cote*(l/2+.12)-up*(h/2+.12)+k,C+cote*(l/2+.12)+up*(h/2+.12)+k,C-cote*(l/2+.12)+up*(h/2+.12)+k],nr,[(0,0)]*4)
# le faisceau : une pyramide de lumière, de l'objectif à l'écran
f=bpy.data.materials.new('f');f.use_nodes=True;nt=f.node_tree;nt.nodes.clear();ou=nt.nodes.new('ShaderNodeOutputMaterial');em=nt.nodes.new('ShaderNodeEmission');em.inputs[0].default_value=(1,.86,.6,1)
ge=nt.nodes.new('ShaderNodeNewGeometry');di=nt.nodes.new('ShaderNodeVectorMath');di.operation='DISTANCE';di.inputs[1].default_value=D;nt.links.new(ge.outputs['Position'],di.inputs[0])
po=nt.nodes.new('ShaderNodeMath');po.operation='DIVIDE';po.inputs[0].default_value=.16;nt.links.new(di.outputs['Value'],po.inputs[1]);mi=nt.nodes.new('ShaderNodeMath');mi.operation='MINIMUM';mi.inputs[1].default_value=.5;nt.links.new(po.outputs[0],mi.inputs[0]);nt.links.new(mi.outputs[0],em.inputs[1]);nt.links.new(em.outputs[0],ou.inputs['Volume'])
q=[c-ax*.02 for c in co];me=bpy.data.meshes.new('v');me.from_pydata([tuple(D)]+[tuple(p) for p in q],[],[(0,1,2),(0,2,3),(0,3,4),(0,4,1),(4,3,2,1)]);me.materials.append(f);o=bpy.data.objects.new('v',me);S.collection.objects.link(o);o.visible_shadow=False
# le rideau rouge et le sol
rm=O.mat('rid','#8d1220',.8);import bmesh
me=bpy.data.meshes.new('r');n=600;V=[];F=[]
for i in range(n+1):
    x=-14+28*i/n;y=.16*math.sin(x*5.2)+.05*math.sin(x*11.3)
    V+=[(x,y,-3),(x,y,7)]
    if i:F.append((2*i-2,2*i,2*i+1,2*i-1))
me.from_pydata(V,[],F);me.materials.append(rm);o=bpy.data.objects.new('r',me);S.collection.objects.link(o);bpy.context.view_layer.objects.active=o
for p in me.polygons:p.use_smooth=True
o.location=(3,4.2,0);O.boite((3,0,-1.6),(40,12,.1),O.mat('sol','#2a1712',.35),0)
def zone(p,v,e,t,c):
    a=bpy.data.lights.new('a','AREA');a.energy=e;a.size=t;a.color=c;x=bpy.data.objects.new('a',a);S.collection.objects.link(x);x.location=p;x.rotation_euler=(Vector(v)-Vector(p)).to_track_quat('-Z','Y').to_euler()
zone((-1,-3.4,3),(-1.6,0,.4),110,1.6,(1,.82,.62));zone((3,.5,5.5),(3,4.2,.5),300,6,(1,.6,.5));zone((-4,2,2.2),(-1.6,0,.5),60,1,(.55,.65,1))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.02,.015,.03,1)
c=bpy.data.cameras.new('c');x=bpy.data.objects.new('c',c);S.collection.objects.link(x);S.camera=x;x.location=(-1.2,-6.6,1.3);x.rotation_euler=(Vector((1.55,0,.72))-x.location).to_track_quat('-Z','Y').to_euler();c.lens=36
R=S.render;R.engine='CYCLES';S.cycles.samples=ECH;S.cycles.use_denoising=True;R.resolution_x=L;R.resolution_y=int(L*.36);S.view_settings.view_transform='Standard';S.cycles.max_bounces=3;R.filepath=T+'r/hero.png';bpy.ops.render.render(write_still=True)

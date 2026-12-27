# Les pièces du Soleil-machine (chapitre 6), en laiton : roues dentées dressées, colonnes de verre, socle. -> cinq/pieces/*.glb   python pieces6.py
import sys;S='/atelier';sys.path.insert(0,S+'/atelier')
from commun import *
import bmesh
def m_(n,c,r=.4,k=0,a=1,e=0):
    z=bpy.data.materials.new(n);z.use_nodes=True;b=z.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(c),1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=k;b.inputs['Alpha'].default_value=a
    if e:b.inputs['Emission Color'].default_value=(*lin(c),1);b.inputs['Emission Strength'].default_value=e
    return z
def roue(r,dents,ep,m,z0=0,rayons=6,creux=.66,y=0,tourne=0):
    b=bmesh.new();N=dents*4;V=[]
    for i in range(N):a=2*math.pi*(i-.5)/N+tourne;ra=r*(1.1 if i%4 in(1,2) else .97);V.append((ra*math.cos(a),ra*math.sin(a),a))
    ex=[b.verts.new((u,y-ep/2,z0+v)) for u,v,a in V];tr=[b.verts.new((r*creux*math.cos(a),y-ep/2,z0+r*creux*math.sin(a))) for u,v,a in V];F=[b.faces.new((ex[i],ex[(i+1)%N],tr[(i+1)%N],tr[i])) for i in range(N)]
    for i in range(rayons):
        a=2*math.pi*i/rayons+tourne;u,v=math.cos(a),math.sin(a);w=r*.07;F.append(b.faces.new([b.verts.new((u*p-v*q,y-ep/2,z0+v*p+u*q)) for p,q in((r*.12,-w),(r*(creux+.04),-w),(r*(creux+.04),w),(r*.12,w))]))
    g=bmesh.ops.extrude_face_region(b,geom=F);bmesh.ops.translate(b,vec=(0,ep,0),verts=[x for x in g['geom'] if isinstance(x,bmesh.types.BMVert)]);bmesh.ops.recalc_face_normals(b,faces=b.faces);me=bpy.data.meshes.new('r');b.to_mesh(me);me.materials.append(m);o=bpy.data.objects.new('r',me);s.collection.objects.link(o);v=o.modifiers.new('b','BEVEL');v.width=r*.012;v.segments=2;return o
def cyl(r,h,x,y,z,m,rot=(0,0,0),n=48):bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=(x,y,z),rotation=rot,vertices=n);o=bpy.context.object;o.data.materials.append(m);v=o.modifiers.new('b','BEVEL');v.width=.03;v.segments=2;return o
def tore(R,r,x,y,z,m,rot=(0,0,0)):bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=72,location=(x,y,z),rotation=rot);bpy.context.object.data.materials.append(m)
def sort(n):
    bpy.ops.object.select_all(action='DESELECT')
    for o in s.objects:o.select_set(o.type=='MESH')
    bpy.ops.export_scene.gltf(filepath=S+f'/cinq/pieces/{n}.glb',use_selection=True,export_apply=True);print('PIECE',n)
D=math.pi/2
s=neuve();la,cu,bl=m_('laiton','#c98f3a',.35,.6),m_('cuivre','#a9583a',.4,.5),m_('acier','#4c5a78',.5,.5)
# la grande roue du soleil : une roue, un anneau de miroirs, un moyeu ; sur deux pieds
roue(2.7,30,.26,la,3.5,8);roue(1.35,14,.2,cu,3.5,6,.5,-.3,.2);cyl(.42,.9,0,-.1,3.5,la,(D,0,0));tore(3.15,.1,0,-.1,3.5,cu,(D,0,0))
mi=m_('miroir','#cfe4f4',.08,.9)
for i in range(12):
    a=i*math.pi/6+math.pi/12;bpy.ops.mesh.primitive_uv_sphere_add(radius=.34,location=(3.15*math.cos(a),-.2,3.5+3.15*math.sin(a)));o=bpy.context.object;o.scale=(1,.22,1);o.data.materials.append(mi);bpy.ops.object.shade_smooth();tore(.36,.06,3.15*math.cos(a),-.2,3.5+3.15*math.sin(a),la,(D,0,0))
for k in(-1,1):o=cyl(.17,4.2,k*1.6,.35,1.8,bl,(0,-k*.42,0));cyl(.34,.2,k*2.45,.35,.1,bl)
sort('roue_soleil')
for n,r,d,c in(('roue_m',1.25,14,cu),('roue_p',.8,10,la)):
    s=neuve();la,cu=m_('laiton','#c98f3a',.35,.6),m_('cuivre','#a9583a',.4,.5);m=cu if n=='roue_m' else la;roue(r,d,.2,m,r*1.1,5);cyl(r*.2,.36,0,0,r*1.1,m,(D,0,0));sort(n)
s=neuve();la,ve,lu=m_('laiton','#c98f3a',.35,.6),m_('verre','#dcefff',.05,0,.25),m_('lumiere','#ffd9a0',.5,0,1,1.2);cyl(.5,.22,0,0,.11,la);cyl(.36,2.6,0,0,1.5,ve);cyl(.3,1.7,0,0,1.05,lu)
for z in(.25,1.5,2.8):tore(.38,.06,0,0,z,la)
cyl(.44,.18,0,0,2.9,la);sort('colonne_lumiere')
# le socle de la machine : deux marches rondes cerclées de laiton
s=neuve();la,pi=m_('laiton','#c98f3a',.35,.6),m_('pierre','#8d8a96',.8);cyl(2.75,.16,0,0,.08,pi,n=72);cyl(2.4,.16,0,0,.24,pi,n=72);tore(2.75,.05,0,0,.15,la);tore(2.4,.05,0,0,.31,la);sort('socle_machine')

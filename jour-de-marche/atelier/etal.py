"""Bannière : trois cagettes de fruits et une ardoise. python etal.py <largeur> <hauteur> <echantillons>"""
import sys,math,random
P='/chemin/vers/dossier-de-travail/';sys.path.insert(0,P+'pyb')
import bpy
from mathutils import Vector,Euler,Matrix
W,HH,ECH=map(int,sys.argv[1:4]);random.seed(5)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def imp(n):
    av=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=P+f'pr/m/{n}/{n}.gltf');N=[o for o in bpy.data.objects if o not in av];bpy.context.view_layer.update()
    M=[o for o in N if o.type=='MESH'];C=[o.matrix_world@Vector(c) for o in M for c in o.bound_box];a=Vector([min(c[i] for c in C) for i in range(3)]);b=Vector([max(c[i] for c in C) for i in range(3)])
    print(n,len(M),[round(v,3) for v in a],[round(v,3) for v in b],[o.name for o in M][:4]);return N,M,a,b
def copie(M,mat):
    for o in M:
        c=bpy.data.objects.new(o.name,o.data);c.matrix_world=mat@o.matrix_world;S.collection.objects.link(c)
def cache(N):
    for o in N:o.hide_render=True
N,K,a,b=imp('wooden_crate_02');cache(N);dx,dy,dz=b-a;c0=(a+b)/2
F={k:imp(k) for k in('food_apple_01','lemon','food_pears_asian_01','food_lime_01')}
for v in F.values():cache(v[0])
# trois cagettes ouvertes, faites de planches de la même matière que la caisse
m=bpy.data.materials.new('bois');m.use_nodes=True;nt=m.node_tree;B=nt.nodes['Principled BSDF'];B.inputs['Roughness'].default_value=.8
tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(3,60,60);no=nt.nodes.new('ShaderNodeTexNoise');no.inputs['Detail'].default_value=6;rp=nt.nodes.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].color=(.30,.17,.075,1);rp.color_ramp.elements[1].color=(.62,.42,.22,1);rp.color_ramp.elements[0].position=.32;rp.color_ramp.elements[1].position=.68
oi=nt.nodes.new('ShaderNodeObjectInfo');ad=nt.nodes.new('ShaderNodeVectorMath');nt.links.new(tc.outputs['Object'],ad.inputs[0]);nt.links.new(oi.outputs['Random'],ad.inputs[1]);nt.links.new(ad.outputs[0],mp.inputs[0]);nt.links.new(mp.outputs[0],no.inputs[0]);nt.links.new(no.outputs[0],rp.inputs[0]);nt.links.new(rp.outputs[0],B.inputs['Base Color'])
def pl(c,d,rz=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c,rotation=(0,0,rz));o=bpy.context.object;L=max(d[0],d[1]);
    if d[1]>d[0]:o.rotation_euler.z+=math.pi/2;d=(d[1],d[0],d[2])
    o.scale=d;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);v=o.modifiers.new('b','BEVEL');v.width=.0015;v.segments=2;o.data.materials.append(m)
l,p,h=.40,.29,.12
def cagette(x,fr,pas,ech,etages=2,tilt=.6):
    for z in(.027,.075):
        for y in(-p/2,p/2):pl((x,y,z+.012),(l,.008,.040))
        for s in(-1,1):pl((x+s*l/2,0,z+.012),(.008,p,.040))
    for sx in(-1,1):
        for sy in(-1,1):pl((x+sx*(l/2-.014),sy*(p/2-.014),.065),(.022,.022,.13))
    pl((x,0,.006),(l,p,.008))
    N,M,a,b=F[fr]
    if len(M)>1:
        M=M[:1];C=[M[0].matrix_world@Vector(q) for q in M[0].bound_box];a=Vector([min(v[i] for v in C) for i in range(3)]);b=Vector([max(v[i] for v in C) for i in range(3)]);print(b-a)
    c=(a+b)/2;n=0
    nx,ny=int((l-.03)/pas),int((p-.03)/pas)
    for e in range(etages+1):
        for i in range(nx-(e%2)):
            for j in range(ny-(e%2)):
                X=x+(i-(nx-1-(e%2))/2)*pas+random.uniform(-.1,.1)*pas;Y=(j-(ny-1-(e%2))/2)*pas+random.uniform(-.1,.1)*pas
                Z=.045+e*pas*.66+random.uniform(-.003,.003)+(.012 if e else 0)
                if e==etages and (abs(X-x)>l*.33 or abs(Y)>p*.3) :continue
                r=Euler((random.gauss(0,tilt),random.gauss(0,tilt),random.uniform(0,6.3))).to_matrix().to_4x4()
                copie(M,Matrix.Translation((X,Y,Z))@r@Matrix.Scale(ech,4)@Matrix.Translation(-c));n+=1
cagette(-.45,'food_apple_01',.074,.95);cagette(0,'lemon',.062,.92,2,1.2);cagette(.45,'food_lime_01',.06,1,2,1.2)
cagette(.90,'food_pears_asian_01',.074,1.25)
# l'étal : une planche, et l'ardoise derrière
N,M,a,b=imp('standing_chalkboard_01');cache(N)
bpy.ops.mesh.primitive_plane_add(size=6);g=bpy.context.object;g.data.materials.append(m)
bpy.ops.mesh.primitive_plane_add(size=6,location=(0,1.1,0),rotation=(math.pi/2,0,0));q=bpy.context.object;mq=bpy.data.materials.new('f');mq.use_nodes=True;mq.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.012,.035,.024,1);mq.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.9;q.data.materials.append(mq)
def lum(loc,en,sz,col,vers=(.2,0,.05)):
    d=bpy.data.lights.new('a','AREA');d.energy=en;d.size=sz;d.color=col;o=bpy.data.objects.new('a',d);o.location=loc;o.rotation_euler=(Vector(vers)-Vector(loc)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o)
lum((-1.3,-.6,1.5),75,.5,(1,.90,.76));lum((1.8,-1.2,1.2),28,1.2,(.8,.9,1))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.88,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.6
c=bpy.data.cameras.new('c');c.lens=70;o=bpy.data.objects.new('c',c);S.collection.objects.link(o);S.camera=o;o.location=(.22,-2.1,1.25);o.rotation_euler=(Vector((.22,0,.075))-o.location).to_track_quat('-Z','Y').to_euler();c.lens=60
r=S.render;r.engine='CYCLES';S.cycles.samples=ECH;S.cycles.use_denoising=True;r.resolution_x=W;r.resolution_y=HH;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';r.filepath=P+'pr/r/etal.png';bpy.ops.render.render(write_still=True)

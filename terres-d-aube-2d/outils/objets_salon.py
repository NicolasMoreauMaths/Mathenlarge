# Les objets du salon que l'on prend en main : ciseaux, épingle, étoffe, bocal gradué, pots de pigment, règle.  python objets_salon.py [noms]
import sys,os;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import numpy as np;from PIL import Image;from mathutils import Matrix;from peinture import peindre
OU=S+'/jeu/images/manip/';HP=S+'/src/handpainted-style-textures-3_0/'
def mat(n,c,rug=.5,metal=0,verre=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(c),1);b.inputs['Roughness'].default_value=rug;b.inputs['Metallic'].default_value=metal
    if verre:b.inputs['Alpha'].default_value=verre
    return m
def f(op,m,bis=0,**k):
    op(**k);o=bpy.context.object;o.data.materials.append(m)
    if bis:v=o.modifiers.new('b','BEVEL');v.width=bis;v.segments=4
    for p in o.data.polygons:p.use_smooth=len(p.vertices)==4 or bis>0
    return o
M=bpy.ops.mesh
def lame(pts,ep,m,z):
    me=bpy.data.meshes.new('l');n=len(pts);me.from_pydata([(x,y,z+k) for k in(-ep/2,ep/2) for x,y in pts],[],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]);me.materials.append(m);o=bpy.data.objects.new('l',me);bpy.context.scene.collection.objects.link(o);v=o.modifiers.new('b','BEVEL');v.width=ep*.3;v.segments=3;return o
def ciseaux(a): # ouverts de a degrés, pointe vers la droite
    ac=mat('acier','#cfd6de',.28,.9);cu=mat('cuir','#a8433c',.5);la=mat('laiton','#d9a23f',.3,.9)
    for k in(-1,1):
        L=[lame([(0,-.10*k),(1.55,.015*k),(1.6,.05*k),(1.2,.13*k),(0,.13*k),(-.35,.08*k),(-.35,-.06*k)],.05,ac,.03*k)]
        t=f(M.primitive_torus_add,cu,major_radius=.24,minor_radius=.062,major_segments=40,minor_segments=14,location=(-.86,-.24*k,.03*k));t.scale=(1.35,.95,1);L.append(t);L.append(lame([(-.3,.07*k),(-.3,-.07*k),(-.62,-.21*k),(-.68,-.08*k)],.07,cu,.03*k))
        R=Matrix.Rotation(math.radians(a/2*k),4,'Z');bpy.context.view_layer.update()
        for o in L:o.matrix_world=R@o.matrix_world
    f(M.primitive_cylinder_add,la,.015,radius=.075,depth=.17,location=(0,0,0))
def epingle():
    f(M.primitive_uv_sphere_add,mat('tete','#e2483d',.25),radius=.16,segments=40,ring_count=24,location=(0,0,.72));f(M.primitive_cylinder_add,mat('acier','#dfe5ea',.25,.9),radius=.025,depth=.62,location=(0,0,.31))
def tissage(m,ech):
    N,L=m.node_tree.nodes,m.node_tree.links;b=N['Principled BSDF'];g=N.new('ShaderNodeTexCoord');bu=None
    for rot,am in((0,.16),(math.pi/2,.16)):
        w=N.new('ShaderNodeTexWave');w.inputs['Scale'].default_value=ech;p=N.new('ShaderNodeMapping');p.inputs['Rotation'].default_value[2]=rot;L.new(g.outputs['Object'],p.inputs[0]);L.new(p.outputs[0],w.inputs[0]);q=N.new('ShaderNodeBump');q.inputs['Strength'].default_value=am;q.inputs['Distance'].default_value=.02;L.new(w.outputs['Fac'],q.inputs['Height'])
        if bu:L.new(bu.outputs[0],q.inputs['Normal'])
        bu=q
    n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.3;n.inputs['Detail'].default_value=3;L.new(g.outputs['Object'],n.inputs[0]);q=N.new('ShaderNodeBump');q.inputs['Strength'].default_value=.35;q.inputs['Distance'].default_value=.12;L.new(n.outputs['Fac'],q.inputs['Height']);L.new(bu.outputs[0],q.inputs['Normal']);L.new(q.outputs[0],b.inputs['Normal'])
def etoffe(l,h):
    m=mat('drap','#e4e4e4',.95);tissage(m,14);o=f(M.primitive_grid_add,m,x_subdivisions=120,y_subdivisions=80,size=1);rng=np.random.default_rng(2);A=[(rng.uniform(1,5),rng.uniform(1,5),rng.uniform(0,6),rng.uniform(.004,.014)) for _ in range(7)]
    for v in o.data.vertices:x,y=v.co.x*l,v.co.y*h;b=max(0,abs(v.co.x)*2-.94)/.06+max(0,abs(v.co.y)*2-.94)/.06;v.co=(x+.02*math.sin(y*9),y+.02*math.sin(x*8),sum(a*math.sin(p*x+q*y+r) for p,q,r,a in A)-.03*min(1,b)**2)
    s_=o.modifiers.new('e','SOLIDIFY');s_.thickness=.03
def bocal():
    v=mat('verre','#e8f6ff',.06,0,.17);bo=mat('bois','#8a5a34',.6);f(M.primitive_cylinder_add,bo,.05,vertices=64,radius=.72,depth=.16,location=(0,0,.08))
    o=f(M.primitive_cylinder_add,v,vertices=96,radius=.6,depth=1.9,end_fill_type='NOTHING',location=(0,0,1.11));q=o.modifiers.new('e','SOLIDIFY');q.thickness=.05
    f(M.primitive_torus_add,mat('verre2','#f4fbff',.08,0,.6),major_radius=.6,minor_radius=.045,major_segments=96,location=(0,0,2.06))
def regle():
    b=f(M.primitive_cube_add,mat('bois','#d8ae6c',.55),.02,size=1);b.dimensions=(12,.62,.12);bpy.ops.object.transform_apply(scale=True)
    m=b.data.materials[0];N,L=m.node_tree.nodes,m.node_tree.links;g=N.new('ShaderNodeTexCoord');t=N.new('ShaderNodeTexNoise');p=N.new('ShaderNodeMapping');p.inputs['Scale'].default_value=(.5,9,1);L.new(g.outputs['Object'],p.inputs[0]);L.new(p.outputs[0],t.inputs[0]);r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(*lin('#c08f4c'),1);r.color_ramp.elements[1].color=(*lin('#e9c88a'),1);r.color_ramp.elements[0].position=.35;r.color_ramp.elements[1].position=.65;L.new(t.outputs[0],r.inputs[0]);L.new(r.outputs[0],N['Principled BSDF'].inputs['Base Color'])
    for x in(-5.9,5.9):k=f(M.primitive_cube_add,mat('laiton','#d9a23f',.3,.9),.02,size=1,location=(x,0,.01));k.dimensions=(.22,.66,.14)
def pot(): # un pot de pigment en poudre : la poudre est blanche, le jeu lui donne sa couleur
    bpy.ops.import_scene.gltf(filepath=S+'/src/fantasy_props_megakitstandard/Exports/glTF/Pot_1.gltf');L=[o for o in bpy.context.scene.objects if o.type=='MESH'];bpy.context.view_layer.update();P=[o.matrix_world@Vector(c) for o in L for c in o.bound_box];h=max(p.z for p in P);w=max(p.x for p in P)
    o=f(M.primitive_uv_sphere_add,mat('poudre','#00ff00',.95),radius=1,segments=64,ring_count=32,location=(0,0,h*.62));o.scale=(w*.74,w*.74,h*.42)
O={'ciseaux':(lambda:ciseaux(34),90,560),'ciseaux_f':(lambda:ciseaux(4),90,560),'epingle':(epingle,28,170),'etoffe':(lambda:etoffe(3.2,2.2),90,1500),'bande':(lambda:etoffe(6,1.1),90,1800),'bocal':(bocal,14,900),'regle_salon':(regle,90,1800),'pot_pigment':(pot,32,360)}
for n in sys.argv[1:] or O:
    fn,el,t=O[n];s=neuve();s.cycles.samples=24;fn();bpy.context.view_layer.update();d=bpy.context.evaluated_depsgraph_get();e=math.radians(el);P=np.array([o.matrix_world@Vector(c) for o in s.objects if o.type=='MESH' for c in o.evaluated_get(d).bound_box]);ce=Vector((P.min(0)+P.max(0))/2);u=P@np.array([0,math.sin(e),math.cos(e)]);w=P[:,0].max()-P[:,0].min();h=u.max()-u.min();g=max(w,h)*1.06
    cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=g;cd.clip_end=100;c=bpy.data.objects.new('c',cd);s.collection.objects.link(c);c.location=ce+Vector((0,-math.cos(e),math.sin(e)))*20;c.rotation_euler=(math.pi/2-e,0,0);s.camera=c
    soleil(s,(1,.94,.85),3.2,-128,42,.12);soleil(s,(.65,.8,1),1.6,58,34,.3);fond(s,(.88,.9,1),.75);R=min(2000,int(t*1.5));s.render.resolution_x=R;s.render.resolution_y=max(8,int(R*min(1,h/w*1.02))) if w>h else R;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';p=S+f'/rendu/manip/{n}.png';s.render.filepath=p;bpy.ops.render.render(write_still=True)
    im=Image.open(p).convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox());a=np.asarray(im).astype(np.float32)/255;al=a[...,3:];rgb=np.clip(peindre(a[...,:3]*al,2,.4,.6)/np.maximum(al,.02),0,1)
    if n=='pot_pigment': # la poudre (verte) à part, en gris : <nom>_poudre
        m=np.clip((rgb[...,1]-np.maximum(rgb[...,0],rgb[...,2])-.05)*3.2,0,1)*al[...,0];l=rgb[...,1];l=np.clip(l/np.percentile(l[m>.6],80)*.9,0,1);q=Image.fromarray((np.dstack([l,l,l,m])*255).astype(np.uint8));q.thumbnail((t,t),Image.LANCZOS);q.save(OU+n+'_poudre.webp',quality=90);rgb=np.where(m[...,None]>.05,rgb*.0+np.array([.35,.33,.34])*l[...,None],rgb)
    im=Image.fromarray((np.concatenate([np.where(al>.02,rgb,0),al],-1)*255+.5).astype(np.uint8));im.thumbnail((t,t),Image.LANCZOS);im.save(OU+n+'.webp',quality=88);print('OBJET',n,im.size,flush=True)

# Le coffret de Fanchon : fermé, entrouvert, ouvert ; dans le monde (petit) et de près (grand). python coffret.py  ->  images/manip/coffret_*.webp
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import numpy as np;from PIL import Image;from mathutils import Matrix;from peinture import peindre
PR=S+'/src/fantasy_props_megakitstandard/Exports/glTF/'
def mat(n,c,r,m,e=0):
    q=bpy.data.materials.new(n);q.use_nodes=True;b=q.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(c),1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if e:b.inputs['Emission Color'].default_value=(*lin(c),1);b.inputs['Emission Strength'].default_value=e
    return q
def scene(ouvre,el,large,t,plaque,nom,tourne=0):
    s=neuve();s.cycles.samples=24;bpy.ops.import_scene.gltf(filepath=PR+'Chest_Wood.gltf');bpy.context.view_layer.update()
    for o in list(s.objects):
        if o.name.startswith('Icosphere'):bpy.data.objects.remove(o)
    base,lid=bpy.data.objects['Chest_Wood_Base'],bpy.data.objects['Chest_Wood_Lid']
    for o in(base,lid):o.modifiers.clear();o.parent=None;o.matrix_world=Matrix()
    bpy.context.view_layer.update();P=[Vector(c) for o in(base,) for c in o.bound_box];H=Vector((0,.314,.4286));lid.matrix_world=Matrix.Translation(H)@Matrix.Rotation(math.radians(-ouvre),4,'X')@Matrix.Translation(-H)
    la=mat('laiton','#c98f3a',.32,.85);no=mat('nuit','#1a0f0c',.9,0)
    if plaque: # la plaque de laiton de la serrure, sur le devant
        l,h=plaque
        for d,m,y in((0,la,-.385),(.025,no,-.392)):
            bpy.ops.mesh.primitive_cube_add(size=1,location=(0,y,.17));o=bpy.context.object;o.scale=(l-2*d,.03,h-2*d);v=o.modifiers.new('b','BEVEL');v.width=.015;v.segments=3;o.data.materials.append(m)
        for x in(-1,1):
            for z in(-1,1):bpy.ops.mesh.primitive_uv_sphere_add(radius=.016,location=(x*(l/2-.012),-.402,.17+z*(h/2-.012)));bpy.context.object.data.materials.append(la)
    if ouvre>40: # la lumière qui en sort
        bpy.ops.mesh.primitive_plane_add(size=1,location=(0,0,.2));o=bpy.context.object;o.scale=(1.0,.5,1);o.data.materials.append(mat('or','#ffcf5a',.8,0,3.5));q=bpy.data.lights.new('q','POINT');q.energy=14;q.color=lin('#ffc65a');q.shadow_soft_size=.2;g=bpy.data.objects.new('q',q);g.location=(0,0,.45);s.collection.objects.link(g)
    e=math.radians(el);cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=large;c=bpy.data.objects.new('c',cd);s.collection.objects.link(c);ce=Vector((0,0,.45));a=math.radians(tourne);c.location=ce+Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))*20;c.rotation_euler=(math.pi/2-e,0,a);s.camera=c
    soleil(s,(1,.9,.76),3.0,-120,46,.25);soleil(s,(1,.72,.45),1.4,30,20,.3);fond(s,(.86,.82,.95),.6);r=s.render;r.resolution_x=r.resolution_y=t;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';f=S+f'/rendu/manip/{nom}.png';r.filepath=f;bpy.ops.render.render(write_still=True)
    im=Image.open(f).convert('RGBA');a=np.asarray(im).astype(np.float32)/255;al=a[...,3:];rgb=np.clip(np.clip(peindre(a[...,:3]*al,2,.45,.5)/np.maximum(al,.02),0,1)*1.08,0,1)**.92;l=(rgb@np.array([.3,.59,.11],np.float32))[...,None];rgb=np.clip(l+(rgb-l)*1.08,0,1);im=Image.fromarray((np.concatenate([np.where(al>.02,rgb,0),al],-1)*255+.5).astype(np.uint8));return im
def ranger(L,noms,q=90): # le même cadre pour tous les états : le coffret ne saute pas quand il s'ouvre
    B=[i.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox() for i in L];b=(min(x[0] for x in B),min(x[1] for x in B),max(x[2] for x in B),max(x[3] for x in B))
    for i,n in zip(L,noms):i.crop(b).save(S+f'/jeu/images/manip/{n}.webp',quality=q);print(n,i.crop(b).size)
pl=(.86,.25)
ranger([scene(a,40,2.0,420,pl,'co_m%d'%a) for a in(0,95)],['coffret_monde','coffret_monde_ouvert'])
ranger([scene(a,14,1.75,1300,pl,'co_g%d'%a) for a in(0,14,100)],['coffret','coffret_entre','coffret_ouvert'],88)

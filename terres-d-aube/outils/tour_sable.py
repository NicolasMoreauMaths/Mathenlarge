# Une tour de sable, comme démoulée au seau : c'est une barre du diagramme de la Côte des Dunes. -> jeu/images/manip/tour_sable.webp
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import numpy as np;from PIL import Image;from mathutils import noise;from peinture import peindre
s=neuve();s.cycles.samples=24;H=5.6;W=.62
def bloc(x,y,z,l,p,h,b=.1):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+h/2));o=bpy.context.object;o.scale=(l,p,h);bpy.ops.object.transform_apply(scale=True);m=o.modifiers.new('b','BEVEL');m.width=b;m.segments=4;return o
O=[bloc(0,0,0,2*W,2*W,H-.28),bloc(0,0,H-.36,2*W+.16,2*W+.16,.2,.06)]
for i in(-1,0,1):
    for j in(-1,1):O.append(bloc(i*.47,j*.47,H-.2,.3,.3,.3,.06))
for j in(0,):
    for i in(-1,1):O.append(bloc(i*.47,j*.47,H-.2,.3,.3,.3,.06))
for z in np.arange(.72,H-.5,.72):O.append(bloc(0,0,z,2*W+.05,2*W+.05,.07,.03)) # les couches, une par seau
bpy.ops.object.select_all(action='DESELECT')
for o in O:o.select_set(True)
bpy.context.view_layer.objects.active=O[0];bpy.ops.object.convert(target='MESH');bpy.ops.object.join();o=bpy.context.object
r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=.028;bpy.ops.object.convert(target='MESH')
for v in o.data.vertices:v.co+=Vector(noise.noise_vector(v.co*2.2))*.035+Vector(noise.noise_vector(v.co*11))*.012
for f in o.data.polygons:f.use_smooth=True
m=bpy.data.materials.new('sable');m.use_nodes=True;N,L=m.node_tree.nodes,m.node_tree.links;b=N['Principled BSDF'];b.inputs['Roughness'].default_value=.95;b.inputs['Specular IOR Level'].default_value=.1
g=N.new('ShaderNodeNewGeometry');t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(S+'/src/handpainted-style-textures-3_0/hp_04.png');t.projection='BOX';t.projection_blend=.3;v=N.new('ShaderNodeVectorMath');v.operation='SCALE';v.inputs[3].default_value=.45;L.new(g.outputs['Position'],v.inputs[0]);L.new(v.outputs[0],t.inputs[0])
h=N.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=0;h.inputs['Value'].default_value=1.5;L.new(t.outputs[0],h.inputs['Color']);x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='OVERLAY';x.inputs[0].default_value=.55;x.inputs[6].default_value=(*lin('#e6bd74'),1);L.new(h.outputs[0],x.inputs[7]);L.new(x.outputs[2],b.inputs['Base Color']);o.data.materials.clear();o.data.materials.append(m)
fond(s,lin('#cfe0ff'),.8);soleil(s,lin('#ffd9a0'),3.6,-42,38,math.radians(3))
c=bpy.data.cameras.new('c');k=bpy.data.objects.new('c',c);s.collection.objects.link(k);s.camera=k;c.type='ORTHO';c.ortho_scale=H+.75;el=math.radians(9);ce=Vector((0,0,H/2+.05));k.location=ce+Vector((0,-20*math.cos(el),20*math.sin(el)));k.rotation_euler=(math.radians(90)-el,0,0)
s.render.film_transparent=True;s.render.resolution_x,s.render.resolution_y=360,1300;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';f=S+'/rendu/manip/tour_sable.png';s.render.filepath=f;bpy.ops.render.render(write_still=True)
i=Image.open(f).convert('RGBA');i=i.crop(i.getbbox());print(i.size);i.save(S+'/jeu/images/manip/tour_sable.webp',quality=92)

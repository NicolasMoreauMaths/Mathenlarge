# Le tambour de laiton d'une serrure à code, vu de face : images/manip/anneau.webp
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import numpy as np;from PIL import Image;from peinture import peindre
s=neuve();s.cycles.samples=32;s.render.threads_mode='FIXED';s.render.threads=2
def mat(n,c,r,m):
    q=bpy.data.materials.new(n);q.use_nodes=True;b=q.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(c),1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;return q
la,iv=mat('l','#d09a45',.35,.8),mat('i','#f6e6c2',.6,0)
def tambour(r,l,m,x=0,cotes=64):
    bpy.ops.mesh.primitive_cylinder_add(vertices=cotes,radius=r,depth=l,location=(x,0,0),rotation=(0,math.pi/2,0));o=bpy.context.object;v=o.modifiers.new('b','BEVEL');v.width=.03;v.segments=3;v.limit_method='ANGLE';o.data.materials.append(m)
    if cotes==64:bpy.ops.object.shade_auto_smooth()
tambour(1,1.0,iv);tambour(1.08,.16,la,-.56,28);tambour(1.08,.16,la,.56,28)
cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=2.3;c=bpy.data.objects.new('c',cd);c.location=(0,-10,0);c.rotation_euler=(math.pi/2,0,0);s.collection.objects.link(c);s.camera=c
soleil(s,(1,.9,.76),3.2,-110,32,.25);fond(s,(.8,.74,.86),.55);r=s.render;r.resolution_x=r.resolution_y=520;r.image_settings.color_mode='RGBA';f=S+'/rendu/manip/anneau.png';r.filepath=f;bpy.ops.render.render(write_still=True)
a=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255;al=a[...,3:];c=np.clip(peindre(a[...,:3]*al,2,.45,.5)/np.maximum(al,.02),0,1);im=Image.fromarray((np.concatenate([np.where(al>.02,c,0),al],-1)*255+.5).astype(np.uint8));im=im.crop(im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox());im.save(S+'/jeu/images/manip/anneau.webp',quality=92);print('ANNEAU',im.size)

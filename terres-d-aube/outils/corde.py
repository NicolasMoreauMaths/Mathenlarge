# Un bout de corde tressée, qui se répète bout à bout.  python corde.py -> jeu/images/manip/corde.webp
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import numpy as np;from PIL import Image;from peinture import peindre
s=neuve();s.cycles.samples=24;M=bpy.data.materials.new('corde');M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin('#d9a55c'),1);b.inputs['Roughness'].default_value=.8
for k in range(3): # trois brins qui tournent
    c=bpy.data.curves.new('brin','CURVE');c.dimensions='3D';c.bevel_depth=.062;c.bevel_resolution=4;p=c.splines.new('POLY');T=np.linspace(-1,3,241);p.points.add(len(T)-1)
    for q,t in zip(p.points,T):a=2*math.pi*(t*2+k/3);q.co=(t,.058*math.cos(a),.058*math.sin(a),1)
    o=bpy.data.objects.new('brin',c);s.collection.objects.link(o);c.materials.append(M)
cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=1;c=bpy.data.objects.new('c',cd);s.collection.objects.link(c);c.location=(.5,-10*math.cos(.6),10*math.sin(.6));c.rotation_euler=(math.pi/2-.6,0,0);s.camera=c
soleil(s,(1,.93,.82),3.4,-128,48,.25);soleil(s,(.62,.78,1),2.2,58,30,.3);fond(s,(.86,.88,1),.8);s.render.resolution_x=512;s.render.resolution_y=160;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';f=S+'/rendu/manip/corde.png';s.render.filepath=f;bpy.ops.render.render(write_still=True)
im=Image.open(f).convert('RGBA');a=im.getchannel('A').getbbox();im=im.crop((0,a[1],512,a[3]));im.resize((256,round(im.height/2)),Image.LANCZOS).save(S+'/jeu/images/manip/corde.webp',quality=92);print(im.size)

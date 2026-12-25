# L'hameçon de la pêche : une tige de métal courbée, avec son anneau et sa pointe. -> images/manip/peche_hamecon.webp
import bpy,math,os
from PIL import Image
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
m=bpy.data.materials.new('metal');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.86,.88,.92,1);b.inputs['Metallic'].default_value=.55;b.inputs['Roughness'].default_value=.28
def fil(P,r,ferme=False):
    c=bpy.data.curves.new('f','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=8;c.use_fill_caps=True;s=c.splines.new('POLY');s.points.add(len(P)-1);s.use_cyclic_u=ferme
    for q,(x,z,k) in zip(s.points,P):q.co=(x,0,z,1);q.radius=k
    o=bpy.data.objects.new('f',c);sc.collection.objects.link(o);c.materials.append(m)
fil([(.16*math.cos(a/24*6.283),2.0+.16*math.sin(a/24*6.283),1) for a in range(24)],.055,True)
arc=[(0,1.85,1),(0,1.2,1),(0,.6,1)]+[(-.5+.5*math.cos(-a/20*3.4),.5+.5*math.sin(-a/20*3.4),1) for a in range(21)];x,z,_=arc[-1];fil(arc+[(x+.02,z+.2,.75),(x+.06,z+.42,.05)],.085);fil([(x+.02,z+.22,.9),(x+.24,z+.1,.05)],.06)
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=2.5;co=bpy.data.objects.new('c',cam);co.location=(-.4,-6,1.08);co.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(co);sc.camera=co
for p,e in(((-3,-4,5),420),((4,-3,1),160)):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=3;o=bpy.data.objects.new('l',l);o.location=p;sc.collection.objects.link(o);o.rotation_euler=(__import__('mathutils').Vector((-.3,0,1))-o.location).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.88,1,1)
sc.render.engine='CYCLES';sc.cycles.samples=48;sc.cycles.use_denoising=False;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=320;sc.view_settings.view_transform='Standard';sc.render.filepath=S+'/rendu/hamecon.png';bpy.ops.render.render(write_still=True)
i=Image.open(S+'/rendu/hamecon.png');i.crop(i.getbbox()).save(S+'/jeu/images/manip/peche_hamecon.webp',quality=92);print('OBJET hamecon',i.getbbox())

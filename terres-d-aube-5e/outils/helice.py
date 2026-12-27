# L'hélice de l'éolienne, vue de face, pour que le jeu la fasse tourner.
import sys;sys.path.insert(0,'/atelier/atelier')
from commun import *
import numpy as np
s=neuve();bpy.ops.import_scene.gltf(filepath=S+'/qt/og/city-kit-industrial/z/Models/GLB format/windmill.glb');bpy.context.view_layer.update()
for o in list(s.objects):
    if o.name.startswith('windmill'):o.hide_render=True
b=next(o for o in s.objects if o.name.startswith('blades'));P=np.array([b.matrix_world@v.co for v in b.data.vertices]);lo,hi=P.min(0),P.max(0);print('PALES',lo,hi,b.matrix_world.translation);ax=int(np.argmin(hi-lo));c=np.array(b.matrix_world.translation)
R=2*max(np.linalg.norm(P-c,axis=1));cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=R;o=bpy.data.objects.new('c',cam);s.collection.objects.link(o);d=np.zeros(3);d[ax]=5*(1 if abs(hi[ax])>abs(lo[ax]) else -1);o.location=c+d;o.rotation_euler=Vector(-d).to_track_quat('-Z','Y').to_euler();s.camera=o
l=bpy.data.lights.new('l','SUN');l.energy=3.2;k=bpy.data.objects.new('l',l);s.collection.objects.link(k);k.rotation_euler=(Vector(-d)+Vector((.6,.3,-1.5))*2).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.66,.8,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.8
r=s.render;r.engine='CYCLES';s.cycles.samples=24;r.film_transparent=True;r.resolution_x=r.resolution_y=640;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';r.filepath=S+'/rendu/helice.png';s.view_settings.view_transform='Standard';bpy.ops.render.render(write_still=True)

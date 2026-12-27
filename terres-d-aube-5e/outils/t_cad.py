import sys;sys.path.insert(0,'/atelier/atelier')
from commun import *
s=neuve();s.cycles.samples=16
with bpy.data.libraries.load(S+'/cinq/oga/s_code/padlock.blend') as (a,b):b.objects=a.objects
for o in b.objects:s.collection.objects.link(o)
soleil(s,(1,1,1),3,-60,40);fond(s,(1,1,1),.8);s.render.film_transparent=False
cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=3.4;c=bpy.data.objects.new('c',cd);s.collection.objects.link(c);s.camera=c;s.render.resolution_x=s.render.resolution_y=300
for i,az in enumerate((0,90,180,270)):
    a=math.radians(az);d=Vector((math.cos(a),math.sin(a),0));c.location=Vector((0,-.3,.4))+d*10;c.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();s.render.filepath=S+f'/rendu/obj5/tc_{i}.png';bpy.ops.render.render(write_still=True)

import bpy,math
from mathutils import Vector
RATIO=.60
def pose(O,L,ech,mode='jour'):
    N=mode=='nuit'; S=O.S; w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; F=w.node_tree.nodes['Background']; F.inputs[0].default_value=O.lin('#4a63b8' if N else '#d6e8fa'); F.inputs[1].default_value=.20 if N else .72
    s=bpy.data.lights.new('s','SUN'); s.energy=.55 if N else 3.5; s.angle=.08; s.color=(.55,.68,1) if N else (1,.94,.84); o=bpy.data.objects.new('s',s); o.rotation_euler=(math.radians(46),math.radians(6),math.radians(36)); S.collection.objects.link(o)
    c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); S.collection.objects.link(co); S.camera=co; T=Vector((0,.1,1.75)); a=math.radians(-4); d=31; co.location=T+Vector((math.sin(a)*d,-math.cos(a)*d,14.0)); co.rotation_euler=(T-co.location).to_track_quat('-Z','Y').to_euler(); c.lens=62
    R=S.render; R.engine='CYCLES'; R.resolution_x=L; R.resolution_y=int(L*RATIO); R.film_transparent=True; R.image_settings.color_mode='RGBA'; S.cycles.samples=ech; S.cycles.use_denoising=True; S.cycles.max_bounces=5; S.view_settings.view_transform='Standard'; R.use_persistent_data=True
    if N: R.film_transparent=True; S.cycles.sample_clamp_indirect=3
def ecran(O,p):                                        # point 3D -> (x, y) en fraction de l'image
    from bpy_extras.object_utils import world_to_camera_view as f
    v=f(O.S,O.S.camera,Vector(p)); return v.x,1-v.y

# Réglages partagés par tous les rendus : même angle de vue, même lumière, même finesse.
import bpy,math,os
from mathutils import Vector
S=__import__('os').environ['ATELIER']
ELEV=math.radians(float(os.environ.get('ELEV','45')))  # plongée de la caméra ; les personnages sont pris de moins haut (26)
def neuve():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=6;c.transparent_max_bounces=24;c.use_adaptive_sampling=True;c.adaptive_threshold=.02
    c.caustics_reflective=c.caustics_refractive=False
    s.view_settings.view_transform='AgX' if False else 'Standard';s.render.film_transparent=True
    s.world=bpy.data.worlds.new('M');s.world.use_nodes=True
    return s
def camera(s,cx,cy,larg,px,py,ppm,z=0):
    """Vue sans perspective, centrée au sol sur (cx,cy). px,py : taille en points."""
    cd=bpy.data.cameras.new('cam');cd.type='ORTHO';o=bpy.data.objects.new('cam',cd);s.collection.objects.link(o)
    d=Vector((0,-math.cos(ELEV),math.sin(ELEV)));o.location=Vector((cx,cy,z))+d*120;o.rotation_euler=(math.pi/2-ELEV,0,0);cd.clip_end=400
    s.render.resolution_x=px;s.render.resolution_y=py;s.render.resolution_percentage=100;cd.ortho_scale=max(px,py)/ppm;s.camera=o;return o
def soleil(s,couleur,force,az,el,douceur=.03):
    """az : d'où vient la lumière, en degrés (0 = est, 90 = nord)."""
    l=bpy.data.lights.new('sol','SUN');l.energy=force;l.color=couleur;l.angle=douceur;o=bpy.data.objects.new('sol',l);s.collection.objects.link(o)
    a,e=math.radians(az),math.radians(el);v=Vector((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e)));o.rotation_euler=v.to_track_quat('Z','Y').to_euler();return o
def fond(s,couleur,force):
    n=s.world.node_tree.nodes;b=n.get('Background') or n.new('ShaderNodeBackground');b.inputs[0].default_value=(*couleur,1);b.inputs[1].default_value=force
def lin(h):
    h=h.lstrip('#');return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in (0,2,4)))

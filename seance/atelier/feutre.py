import sys,math
P='/chemin/vers/dossier-de-travail/';sys.path.insert(0,P+'pyb');sys.path.insert(0,'/home/user/Mathenlarge/aire-de-jeux/atelier')
import bpy,outils as O
from mathutils import Vector
nom,c=sys.argv[1:3];O.debut(P);S=O.S;R=(0,math.pi/2,0)
m=O.mat('c',c,.28);b=O.mat('b','#f3f1ec',.35);n=O.mat('n',c,.8)
def cy(x0,x1,r,m,r2=None):O.cyl(((x0+x1)/2,0,0),r,x1-x0,m,r2=r2,seg=64,rot=R)
cy(-3,-2.7,.4,m);cy(-2.7,1.3,.42,b);cy(-1.7,.7,.427,m);cy(1.3,1.75,.42,m,.34);cy(1.75,2.2,.24,b,.2);cy(2.2,2.6,.15,n,.07)
def z(p,e,t):
    a=bpy.data.lights.new('a','AREA');a.energy=e;a.size=t;x=bpy.data.objects.new('a',a);S.collection.objects.link(x);x.location=p;x.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler()
z((0,-4,5),330,3);z((-3,-5,-1),60,3)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.6,.6,.62,1)
k=bpy.data.cameras.new('c');k.type='ORTHO';k.ortho_scale=6;o=bpy.data.objects.new('c',k);S.collection.objects.link(o);S.camera=o;o.location=(-.2,-10,0);o.rotation_euler=(math.pi/2,0,0)
r=S.render;r.engine='CYCLES';S.cycles.samples=32;S.cycles.use_denoising=True;r.resolution_x=300;r.resolution_y=54;r.film_transparent=True;r.image_settings.color_mode='RGBA';S.view_settings.view_transform='Standard';r.filepath=P+f'th/r/{nom}.png';bpy.ops.render.render(write_still=True)
from PIL import Image

# Un Familier du paquet Cute Animated Monsters (.fbx) devient un .glb avec ses gestes.  python convertir.py <Modele> <nom> [couleur]
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
mod,nom=sys.argv[1:3];D=S+'/src/cute_animated_monsters_-_aug_2020/Cute Animated Monsters - Aug 2020/'
s=neuve();bpy.ops.import_scene.fbx(filepath=D+'FBX/'+mod+'.fbx');print([(o.name,o.type) for o in s.objects],[a.name for a in bpy.data.actions])
import numpy as np,colorsys
im=bpy.data.images.load(D+'Textures/'+mod+'_Texture.png');n=im.copy();n.name=nom;a=np.array(im.pixels[:]).reshape(-1,4)
if len(sys.argv)>3: # les couleurs vives prennent la teinte voulue (une pierre, par exemple)
    t,ks,kl=[float(x) for x in sys.argv[3].split(',')];U,inv=np.unique((a[:,:3]*255).round().astype(int),axis=0,return_inverse=True);V=[]
    for u in U/255:
        h,l,q=colorsys.rgb_to_hls(*u);V.append(colorsys.hls_to_rgb(t/360,min(1,l*kl),min(1,q*ks)) if q>.25 and .12<l<.9 else u)
    a[:,:3]=np.array(V)[inv.ravel()]
n.pixels[:]=a.ravel().tolist();n.update();n.pack();M=next(o for o in s.objects if o.type=='MESH');m=M.data.materials[0];m.use_nodes=True;t=m.node_tree;x=t.nodes.new('ShaderNodeTexImage');x.image=n;t.links.new(x.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color'])
arm=next(o for o in s.objects if o.type=='ARMATURE');arm.animation_data_create()
for a_ in list(bpy.data.actions):
    k=a_.name.split('|')[-1];a_.name=k
arm.animation_data.action=None
for a_ in bpy.data.actions:t_=arm.animation_data.nla_tracks.new();t_.name=a_.name;t_.strips.new(a_.name,int(a_.frame_range[0]),a_)
bpy.ops.export_scene.gltf(filepath=S+'/src/glb/'+nom+'.glb',export_animation_mode='NLA_TRACKS');print('FAIT',nom,[a_.name for a_ in bpy.data.actions])

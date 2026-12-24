# Photographie les objets du sac, un par un, sur fond transparent.  python objets.py [nom…]
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import numpy as np;from PIL import Image,ImageFilter;from mathutils import Vector;from peinture import peindre
PROPS=S+'/src/fantasy_props_megakitstandard/Exports/glTF/';NAT=S+'/src/stylized_nature_megakitstandard/glTF/'
# nom : [modèle, tourne (x,y,z en degrés), hauteur de la caméra, matière spéciale]
O={'potion':[PROPS+'Potion_4',(0,14,20),12],'lien':[PROPS+'Rope_1',(0,0,0),52],'lanterne':[PROPS+'Lantern_Wall',(0,0,35),12,'flamme'],'carnet':[PROPS+'Book_7',(62,0,24),24],'sac':[PROPS+'Pouch_Large',(0,0,28),20],'eclat':[NAT+'Pebble_Square_3',(0,18,30),10,'cristal'],'billet':[PROPS+'Scroll_1',(0,0,35),50],'sacoche':[PROPS+'Bag',(0,0,20),18],
 'brin':[NAT+'Petal_1',(20,0,30),50],'potion2':[PROPS+'Potion_1',(0,14,20),12],'potion1':[PROPS+'Potion_2',(0,14,20),12],'livre':[PROPS+'Book_Stack_1',(0,0,30),24],'piece':[PROPS+'Coin',(70,0,20),20],'cle':[PROPS+'Key_Gold',(0,0,40),55],'caisse':[PROPS+'Crate_Wooden',(0,0,24),24],'cage':[PROPS+'Cage_Small',(0,0,24),20],'livre1':[PROPS+'BookStand',(0,0,0),10],'livre2':[PROPS+'BookStand',(0,0,0),55],'banniere':[PROPS+'Banner_1',(0,0,0),5],'coffre':[PROPS+'Chest_Wood',(0,0,24),24]}
os.makedirs(S+'/rendu/objets',exist_ok=True);os.makedirs(S+'/jeu/images/objets',exist_ok=True)
for n in sys.argv[1:] or O:
    m,rot,el,*mat=O[n];s=neuve();s.cycles.samples=64;bpy.ops.import_scene.gltf(filepath=m+'.gltf')
    for o in list(s.objects):
        if o.name.startswith('Icosphere'):bpy.data.objects.remove(o)
    piv=bpy.data.objects.new('p',None);s.collection.objects.link(piv)
    for o in s.objects:
        if o.parent is None and o is not piv:o.parent=piv
    piv.rotation_euler=[math.radians(a) for a in rot];bpy.context.view_layer.update()
    if 'cristal' in mat:
        for o in s.objects:
            if o.type=='MESH':o.scale=(.42,.42,2.9)
        bpy.context.view_layer.update()
    P=[o.matrix_world@Vector(c) for o in s.objects if o.type=='MESH' for c in o.bound_box];lo=Vector([min(p[i] for p in P) for i in range(3)]);hi=Vector([max(p[i] for p in P) for i in range(3)]);ce=(lo+hi)/2;d=(hi-lo).length
    e=math.radians(el);cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=d*1.05;cd.clip_end=100;c=bpy.data.objects.new('c',cd);s.collection.objects.link(c);c.location=ce+Vector((0,-math.cos(e),math.sin(e)))*20;c.rotation_euler=(math.pi/2-e,0,0);s.camera=c
    soleil(s,(1,.93,.82),3.4,-128,48,.25);soleil(s,(.62,.78,1),2.2,58,30,.3);fond(s,(.86,.88,1),.8)
    if 'cristal' in mat:
        for o in s.objects:
            if o.type=='MESH':
                M=bpy.data.materials.new('x');M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin('#e8641a'),1);b.inputs['Roughness'].default_value=.18;b.inputs['Transmission Weight'].default_value=.35;b.inputs['Emission Color'].default_value=(*lin('#ff7a1e'),1);b.inputs['Emission Strength'].default_value=.16
                o.data.materials.clear();o.data.materials.append(M)
                for f in o.data.polygons:f.use_smooth=False
    if 'flamme' in mat:
        l=bpy.data.lights.new('f','POINT');l.color=lin('#ffb055');l.energy=d*d*14;l.shadow_soft_size=.05;o=bpy.data.objects.new('f',l);o.location=ce+Vector((0,-.05,-d*.12));s.collection.objects.link(o)
    s.render.resolution_x=s.render.resolution_y=640;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';f=S+f'/rendu/objets/{n}.png';s.render.filepath=f;bpy.ops.render.render(write_still=True)
    im=Image.open(f).convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox());a=np.asarray(im).astype(np.float32)/255;al=a[...,3:];rgb=np.clip(peindre(a[...,:3]*al,2,.45,.5)/np.maximum(al,.02),0,1);rgb=np.clip(rgb*1.08,0,1)**.92
    im=Image.fromarray((np.concatenate([np.where(al>.02,rgb,0),al],-1)*255+.5).astype(np.uint8));t=96 if n=='brin' else 320;im.thumbnail((t,t),Image.LANCZOS)
    im.save(S+f'/jeu/images/objets/{n}.webp',quality=90);print('OBJET',n,im.size)

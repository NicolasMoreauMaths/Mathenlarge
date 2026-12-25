# Le navire de Coralie vu du ciel, toutes voiles dehors, et sa barre, sur fond transparent -> jeu/images/manip/navire_ciel.webp et barre.webp
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import json,numpy as np;from PIL import Image;from peinture import peindre;import navire
D=json.load(open(S+'/jeu/contenu/zones/navire/carte.json'));NA=D['navire']
def photo(s,nom,ce,D_,el,t):
    cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=D_;cd.clip_end=200;c=bpy.data.objects.new('c',cd);s.collection.objects.link(c);e=math.radians(el);c.location=Vector(ce)+Vector((0,-math.cos(e),math.sin(e)))*60;c.rotation_euler=(math.pi/2-e,0,0);s.camera=c
    soleil(s,(1,.93,.82),3.4,-128,48,.25);soleil(s,(.62,.78,1),1.6,58,30,.3);fond(s,(.86,.88,1),.75);s.cycles.samples=24
    s.render.resolution_x=s.render.resolution_y=t*2;s.render.film_transparent=True;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';f=S+f'/rendu/manip/{nom}.png';s.render.filepath=f;bpy.ops.render.render(write_still=True)
    im=Image.open(f).convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox());a=np.asarray(im).astype(np.float32)/255;al=a[...,3:];rgb=np.clip(peindre(a[...,:3]*al,2,.45,.5)/np.maximum(al,.02),0,1);rgb=np.clip(rgb*1.08,0,1)**.92;l=(rgb@np.array([.3,.59,.11],np.float32))[...,None];rgb=np.clip(l+(rgb-l)*1.08,0,1)
    im=Image.fromarray((np.concatenate([np.where(al>.02,rgb,0),al],-1)*255+.5).astype(np.uint8));im.thumbnail((t,t),Image.LANCZOS);im.save(S+f'/jeu/images/manip/{nom}.webp',quality=90);print('OBJET',nom,im.size,flush=True)
class Rien(dict):
    def __missing__(self,k):
        m=bpy.data.materials.new('bois');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*lin('#8a5a34'),1);me=bpy.data.meshes.new('b');me.materials.append(m);return[(bpy.data.objects.new('b',me),None)]
s=neuve();s.cycles.samples=24;navire.batir(s,{**NA,'mats':[],'voiles':[[0,6.6,7,6.0,4.9],[0,-1.2,7.6,5.4,5.4]]},Rien(),lambda *a,**k:None,lin,[],[]);photo(s,'navire_ciel',(0,-1.5,0),30,89,460)
s=neuve();navire.batir(s,{**NA,'mats':[],'barre':[0,-40]},Rien(),lambda *a,**k:None,lin,[],[])
for o in list(s.objects):
    q=o.matrix_world.translation if o.type=='MESH' else None;bpy.context.view_layer.update();q=o.matrix_world.translation
    if q.y>-39 or (o.type=='MESH' and q.y>-39.97) or q.z<NA['pont']+.1 or len(o.data.vertices)<10:bpy.data.objects.remove(o)
bpy.ops.mesh.primitive_cylinder_add(vertices=40,radius=.2,depth=.2,location=(0,-40.08,NA['pont']+1.15),rotation=(math.pi/2,0,0));o=bpy.context.object;o.data.materials.append(bpy.data.materials['dorure']);[setattr(f,'use_smooth',len(f.vertices)==4) for f in o.data.polygons]
photo(s,'barre',(0,-40,NA['pont']+1.15),2.2,0,520)

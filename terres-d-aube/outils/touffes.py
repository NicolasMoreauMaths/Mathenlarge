# Photographie des touffes d'herbe à poser devant les pieds, dans les duels sur l'herbe : on a alors les pieds DANS l'herbe, pas dessus.
# python touffes.py   ->  jeu/images/effets/touffe_1.webp … touffe_3.webp
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)));import os;os.environ['ELEV']='11'
from commun import *
import numpy as np,random;from PIL import Image;from mathutils import Matrix,Vector;from peinture import peindre
NAT=S+'/src/stylized_nature_megakitstandard/glTF/';L_,PX=2.2,1100 # largeur en mètres, en points
for v in [int(a) for a in sys.argv[1:]] or (1,2,3):
    random.seed(v*7);s=neuve();s.cycles.samples=32;P={}
    for n in('Grass_Wispy_Short','Grass_Common_Short'):
        av=set(s.objects);bpy.ops.import_scene.gltf(filepath=NAT+n+'.gltf');P[n]=[o for o in s.objects if o not in av and o.type=='MESH' and not o.name.startswith('Icosphere')]
    for o in list(s.objects):s.collection.objects.unlink(o)
    # couleur de l'herbe du décor : sombre au pied, plus claire en haut (elle se fond avec le sol peint)
    m=bpy.data.materials.new('herbe');m.use_nodes=True;N,K=m.node_tree.nodes,m.node_tree.links;b=N['Principled BSDF'];g=N.new('ShaderNodeNewGeometry');x=N.new('ShaderNodeSeparateXYZ');K.new(g.outputs['Position'],x.inputs[0]);r=N.new('ShaderNodeValToRGB');K.new(x.outputs[2],r.inputs[0]);e=r.color_ramp.elements;e[0].position=0;e[0].color=(*lin('#35652c'),1);e[1].position=.2;e[1].color=(*lin('#8dba45'),1);K.new(r.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.8;b.inputs['Specular IOR Level'].default_value=.2
    for i in range(40):
        u=random.gauss(0,.42);n=random.choices(list(P),[5,4])[0]
        if abs(u)>.95:continue
        k=.33*(1.05-.5*abs(u))*random.uniform(.6,1.15)
        for o in P[n]:
            q=bpy.data.objects.new('t',o.data);q.matrix_world=Matrix.Translation((u,random.uniform(-.12,.12),0))@Matrix.Rotation(random.random()*6.28,4,'Z')@Matrix.Scale(k,4)@o.matrix_world;s.collection.objects.link(q);q.data.materials.clear();q.data.materials.append(m)
    camera(s,0,0,L_,PX,PX*3//10,PX/L_,z=.2);soleil(s,(1,.93,.82),3.2,-128,48,.25);soleil(s,(.62,.78,1),2.2,58,30,.3);fond(s,(.86,.88,1),.8)
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';f=S+f'/rendu/objets/touffe_{v}.png';s.render.filepath=f;s.render.threads_mode='FIXED';s.render.threads=2;bpy.ops.render.render(write_still=True)
    a=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255;al=a[...,3:];rgb=np.clip(peindre(a[...,:3]*al,2,.45,.5)/np.maximum(al,.02)*1.45,0,1) # claires : la couleur du décor les assombrit ensuite
    H=al.shape[0];y=np.arange(H)[:,None,None];pied=H/2+.2*np.cos(np.radians(11))*PX/L_;al=al*np.clip((pied+6-y)/(H*.2),0,1)**.8 # le pied se fond dans le sol
    im=Image.fromarray((np.concatenate([np.where(al>.02,rgb,0),al],-1)*255+.5).astype(np.uint8)).resize((512,154),Image.LANCZOS);im.save(S+f'/jeu/images/effets/touffe_{v}.webp',quality=88);print('TOUFFE',v,im.getbbox())
# Les mêmes touffes en herbe d'automne : le vert devient doré (touffe_or_1 … 3).
from PIL import Image
for i in(1,2,3):
    im=Image.open(S+f'/jeu/images/effets/touffe_{i}.webp').convert('RGBA');a=np.asarray(im).astype(np.float32)/255;y=(a[...,:3]@np.array([.3,.59,.11],np.float32))[...,None];y=np.clip(y*1.25,0,1)
    o=np.clip(np.array([1.12,.86,.36],np.float32)*y**.9+np.array([.10,.05,.02],np.float32)*(1-y),0,1);Image.fromarray((np.concatenate([o,a[...,3:]],-1)*255+.5).astype(np.uint8)).save(S+f'/jeu/images/effets/touffe_or_{i}.webp',quality=90)

# Une planche de modèles, rangés en grille, avec leur nom.  python catalogue.py <sortie.png> <colonnes> <fichier> ...
import sys;sys.path.insert(0,'/atelier/atelier')
from commun import *
import numpy as np;from mathutils import Matrix
import glob
so,co,F=sys.argv[1],int(sys.argv[2]),[]
for a in sys.argv[3:]: # un fichier, ou  kit:nom,nom,…
    if ':' in a:
        k,L=a.split(':');T={os.path.splitext(os.path.basename(f))[0]:f for e in('fbx','gltf','glb') for f in glob.glob(S+'/qt/og/'+k+'/z/**/*.'+e,recursive=True)};F+=[T[n] for n in (sorted(T) if L=='*' else L.split(','))]
    else:F.append(a)
s=neuve();li=-(-len(F)//co)
for i,p in enumerate(F):
    av=set(s.objects)
    try:(bpy.ops.import_scene.fbx if p.lower().endswith('fbx') else bpy.ops.import_scene.gltf)(filepath=p)
    except Exception as e:print('NON',p,e);continue
    ne=[o for o in s.objects if o not in av];bpy.context.view_layer.update();M=[o for o in ne if o.type=='MESH' and not o.name.startswith('Icosph')]
    if not M:continue
    P=np.array([o.matrix_world@Vector(c) for o in M for c in o.bound_box]);a,b=P.min(0),P.max(0);k=1.5/max(b-a);print(os.path.basename(p),'%.2f %.2f %.2f'%tuple(b-a),[x.name for x in bpy.data.actions][:0])
    T=Matrix.Translation((i%co*2,-(i//co)*2.6,0))@Matrix.Rotation(.5,4,'Z')@Matrix.Scale(k,4)@Matrix.Translation((-(a[0]+b[0])/2,-(a[1]+b[1])/2,-a[2]))
    for o in ne:
        if o.parent is None:o.matrix_world=T@o.matrix_world
    c=bpy.data.curves.new('t','FONT');c.body=os.path.splitext(os.path.basename(p))[0][:19];c.size=.24;c.align_x='CENTER';t=bpy.data.objects.new('t',c);t.location=(i%co*2,-(i//co)*2.6-1.15,.02);t.rotation_euler=(.6,0,0);s.collection.objects.link(t);m=bpy.data.materials.new('n');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(0,0,0,1);c.materials.append(m)
me=bpy.data.meshes.new('s');me.from_pydata([(-9,9,0),(-9,-99,0),(99,-99,0),(99,9,0)],[],[(0,1,2,3)]);o=bpy.data.objects.new('s',me);s.collection.objects.link(o)
soleil(s,lin('#fff4e0'),3,-50,50,.2);fond(s,lin('#c8d8ff'),.8);ppm=1500/(co*2);W=1500;H=int(li*2.6*ppm*math.sin(ELEV)+110);camera(s,co-1,-(li-1)*1.3-.1,0,W,H,ppm);s.cycles.samples=6;s.render.film_transparent=False;s.render.filepath=so;s.render.image_settings.file_format='JPEG';bpy.ops.render.render(write_still=True)

import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import glob,json
s=neuve();R={}
for f in sorted(glob.glob(S+'/src/fantasy_props_megakitstandard/Exports/glTF/*.gltf')):
    av=set(s.objects);bpy.ops.import_scene.gltf(filepath=f);bpy.context.view_layer.update();M=[o for o in s.objects if o not in av and o.type=='MESH' and not o.name.startswith('Icosphere')]
    b=min((o.matrix_world@v.co).z for o in M for v in o.data.vertices);R[os.path.basename(f)[:-5]]=round(-b,3)
    for o in [o for o in s.objects if o not in av]:bpy.data.objects.remove(o)
json.dump({k:v for k,v in R.items() if v>.012 and not any(q in k for q in('Banner','Shelf','Rack','Torch','Chandelier','Lantern'))},open(S+'/atelier/bas.json','w'),indent=0)

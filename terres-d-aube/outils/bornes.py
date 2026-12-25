import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
s=neuve()
for f in sys.argv[1:]:
    av=set(s.objects);bpy.ops.import_scene.gltf(filepath=f);bpy.context.view_layer.update();ne=[o for o in s.objects if o not in av and o.type=='MESH']
    P=[o.matrix_world@Vector(c) for o in ne for c in o.bound_box];print(f.split('/')[-1],*('%.2f..%.2f'%(min(p[k] for p in P),max(p[k] for p in P)) for k in range(3)),[o.name for o in ne][:4])

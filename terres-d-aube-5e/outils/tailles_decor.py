import bpy,sys
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=sys.argv[1])
for n in sys.argv[2:]:
    o=bpy.data.objects.get(n)
    if not o:print('ABSENT',n);continue
    L=[o]+list(o.children_recursive);P=[c.matrix_world@Vector(b) for c in L if c.type=='MESH' for b in c.bound_box]
    print('TAILLE',n,[round(max(p[i] for p in P)-min(p[i] for p in P),2) for i in range(3)],[round(min(p[i] for p in P),2) for i in range(3)])

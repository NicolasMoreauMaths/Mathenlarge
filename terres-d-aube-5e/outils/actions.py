import bpy,sys
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=sys.argv[1])
print(sorted(a.name for a in bpy.data.actions));a=next(o for o in bpy.data.objects if o.type=='ARMATURE')
for b in a.data.bones:print(b.name,b.parent and b.parent.name,[round(v,2) for v in b.head_local],[round(v,2) for v in b.tail_local])

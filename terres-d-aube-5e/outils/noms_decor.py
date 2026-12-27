import bpy,sys
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=sys.argv[1])
print('NOMS',' '.join(sorted(o.name for o in bpy.context.scene.objects if o.parent is None)))

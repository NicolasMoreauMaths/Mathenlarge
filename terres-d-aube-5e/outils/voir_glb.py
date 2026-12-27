import bpy,sys
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=sys.argv[1])
for o in bpy.context.scene.objects:
    if o.parent is None:
        c=[o]+list(o.children_recursive);print(o.name,len(c),[ (x.name,[m.name for m in x.data.materials],len(x.data.polygons)) for x in c if x.type=='MESH'][:5])

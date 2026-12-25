import bpy,sys
bpy.ops.wm.open_mainfile(filepath=sys.argv[1],load_ui=False,use_scripts=False)
for o in bpy.data.objects:print(o.name,o.type,[round(v,2) for v in o.dimensions],[round(v,2) for v in o.location],[round(v,2) for v in o.rotation_euler],o.parent and o.parent.name,[m.name for m in (o.data.materials if o.type=='MESH' else [])],len(o.modifiers))
print([(i.name,i.filepath,i.packed_file is not None,tuple(i.size)) for i in bpy.data.images])

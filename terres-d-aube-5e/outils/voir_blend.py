import bpy,sys
with bpy.data.libraries.load(sys.argv[1]) as(a,b):b.objects=a.objects
for o in b.objects:
    if o:bpy.context.scene.collection.objects.link(o)
bpy.context.view_layer.update()
for o in b.objects:
    if o:print(o.type,o.name,[round(v,2) for v in o.dimensions],[round(v,2) for v in o.matrix_world.translation],len(o.data.polygons) if o.type=='MESH' else '',[m.name+str([round(c,2) for c in m.diffuse_color]) for m in (o.data.materials if o.type=='MESH' else []) if m],[m.type for m in o.modifiers])

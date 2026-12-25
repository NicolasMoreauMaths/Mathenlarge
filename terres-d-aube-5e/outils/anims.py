import bpy,sys,os
for p in sys.argv[1:]:
    bpy.ops.wm.read_factory_settings(use_empty=True);e=p.lower().split('.')[-1]
    try:
        if e=='blend':bpy.ops.wm.open_mainfile(filepath=p)
        elif e=='fbx':bpy.ops.import_scene.fbx(filepath=p)
        else:bpy.ops.import_scene.gltf(filepath=p)
    except Exception as x:print('NON',p,str(x)[:80]);continue
    print('##',os.path.basename(p),[(o.type[:4],o.name,tuple(round(v,2) for v in o.dimensions)) for o in bpy.data.objects if o.type in('MESH','ARMATURE')][:6],[(a.name,round(a.frame_range[1]-a.frame_range[0])) for a in bpy.data.actions])

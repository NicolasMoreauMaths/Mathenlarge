# Sort chaque objet d'un fichier .blend ou .obj en .glb séparé.  python en_glb.py <fichier> <dossier de sortie>
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import bpy,os
f,out=sys.argv[1:3];os.makedirs(out,exist_ok=True)
if f.endswith('.blend'):bpy.ops.wm.open_mainfile(filepath=f,use_scripts=False)
else:
    bpy.ops.wm.read_factory_settings(use_empty=True);(bpy.ops.wm.obj_import if f.endswith('.obj') else bpy.ops.import_scene.gltf)(filepath=f)
for o in [o for o in bpy.data.objects if o.type=='MESH']:
    if o.name not in bpy.context.view_layer.objects:bpy.context.scene.collection.objects.link(o)
    o.hide_set(False);bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    n=''.join(c if c.isalnum() else '_' for c in o.name);print(n,[round(x,2) for x in o.dimensions],len(o.data.polygons),[m.name for m in o.data.materials if m])
    o.parent=None;bpy.ops.export_scene.gltf(filepath=f'{out}/{n}.glb',use_selection=True,export_format='GLB')

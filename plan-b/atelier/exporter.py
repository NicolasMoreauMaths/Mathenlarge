# Exporte un modèle .blend (Quaternius, Buddy Arena) en .glb, avec seulement les gestes utiles au jeu.
#   python3 -I atelier/exporter.py source.blend sortie.glb "Idle,Walk,…" [triangles_max]
import bpy, sys
src, out, gestes = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
maxi = int(sys.argv[4]) if len(sys.argv) > 4 else 0
bpy.ops.wm.open_mainfile(filepath=src)
for o in list(bpy.data.objects):
    if o.type in ('LIGHT', 'CAMERA', 'EMPTY'): bpy.data.objects.remove(o)
for a in list(bpy.data.actions):
    if a.name not in gestes: bpy.data.actions.remove(a)
    else: a.use_fake_user = True
for o in [o for o in bpy.data.objects if o.type == 'MESH']:
    n = sum(max(1, len(p.vertices) - 2) for p in o.data.polygons)
    if maxi and n > maxi:
        m = o.modifiers.new('allege', 'DECIMATE'); m.ratio = maxi / n
        bpy.context.view_layer.objects.active = o
        while o.modifiers[0].name != 'allege': bpy.ops.object.modifier_move_up(modifier='allege')
        if o.data.shape_keys: o.shape_key_clear()
        bpy.ops.object.modifier_apply(modifier='allege')
    print('##', o.name, n, [g.name for g in bpy.data.actions])
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animations=True, export_animation_mode='ACTIONS',
    export_materials='EXPORT', export_image_format='NONE', export_optimize_animation_size=True, export_skins=True, export_yup=True, export_force_sampling=True)

# La statue du héros (modèles libres KayKit et Quaternius), figée dans la pierre, exportée en un seul objet.
import sys;sys.path.insert(0,'/atelier/atelier')
from commun import *
s=neuve();bpy.ops.import_scene.gltf(filepath=S+'/src/glb/humains.glb')
arm=next(o for o in s.objects if o.type=='ARMATURE');G={'Rogue_ArmLeft','Rogue_ArmRight','Rogue_Body','Rogue_LegLeft','Rogue_LegRight','Rogue_Cape','Knight_Head','Knight_Helmet'}
arm.animation_data_create()
for t in list(arm.animation_data.nla_tracks):arm.animation_data.nla_tracks.remove(t)
a=bpy.data.actions['Cheer'];arm.animation_data.action=a;arm.animation_data.action_slot=a.slots[0];s.frame_set(int(a.frame_range[1]*.5));dg=bpy.context.evaluated_depsgraph_get();L=[];print('PIECES',sorted(o.name for o in s.objects if 'elmet' in o.name or 'Hat' in o.name))
for o in list(s.objects):
    if o.type=='MESH' and o.name in G:
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));me.transform(o.matrix_world);L.append(me)
for o in list(s.objects):bpy.data.objects.remove(o)
m=bpy.data.materials.new('pierre_statue');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.55,.56,.6,1);m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.9
for me in L:
    me.materials.clear();me.materials.append(m)
    for p in me.polygons:p.material_index=0
    o=bpy.data.objects.new('statue',me);s.collection.objects.link(o)
bpy.ops.export_scene.gltf(filepath=S+'/cinq/mod/statue.glb')

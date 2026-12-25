# Assemble quelques objets d'un même fichier en un seul .glb.  python en_glb_groupes.py <fichier.gltf> <dossier>
import bpy,sys
from mathutils import Matrix
f,out=sys.argv[1:3];bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f);bpy.context.view_layer.update()
O=bpy.data.objects;s=bpy.context.scene
ETAI=['WoodPost','PostBase','PostBase.001','WoodPostBeams_2','WoodPostBeams_4','WoodShortBeams_2','WoodShortBeams_4']
G={'Wagon':[(['CartFrame','CartWheel_2','CartWheels_1','Cart_1'],0,0)],'Wagon_bas':[(['CartFrame','CartWheel_2','CartWheels_1','Cart_2'],0,0)],
 'Etai':[(ETAI,0,0)],'Portique':[(ETAI,-1.75,0),(ETAI,1.75,0)],'Lampe_mine':[(['WoodPost','PostBase','PostLight_1','PostLight_1.001'],0,0)],'Levier':[(['LeverContraption','Lever'],0,0)],
 'Pioche':[(['ToolHandle','PickAxe'],0,0)]}
for n,L in G.items():
    ne=[]
    for noms,dx,dy in L:
        base=O[noms[0]].matrix_world.translation.copy();base.z=0
        for m in noms:
            o=O[m];c=o.copy();c.data=o.data;c.parent=None;s.collection.objects.link(c);c.matrix_world=Matrix.Translation((dx-base.x,dy-base.y,0))@o.matrix_world;ne.append(c)
    bpy.context.view_layer.update();bpy.ops.object.select_all(action='DESELECT')
    for c in ne:c.select_set(True)
    bpy.context.view_layer.objects.active=ne[0];bpy.ops.export_scene.gltf(filepath=f'{out}/{n}.glb',use_selection=True,export_format='GLB');print('OBJ',n)

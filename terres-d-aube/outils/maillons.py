# Tire un maillon de la chaîne enroulée du Fantasy Props MegaKit (Quaternius, CC0), et le met debout.  python maillons.py  ->  oga7/pieces/maillon.glb, puis manip.py maillon maillon2
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import numpy as np;from mathutils import Matrix
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=S+'/src/fantasy_props_megakitstandard/Exports/glTF/Chain_Coil.gltf')
for o in [o for o in bpy.data.objects if o.type=='MESH']:
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=1e-5);bpy.ops.mesh.separate(type='LOOSE');bpy.ops.object.mode_set(mode='OBJECT')
L=sorted((o for o in bpy.data.objects if o.type=='MESH'),key=lambda o:min(o.dimensions));o=L[0]
P=np.array([o.matrix_world@v.co for v in o.data.vertices]);c=P.mean(0);w,V=np.linalg.eigh(np.cov((P-c).T));print('axes',w) # petit, moyen, grand -> y, x, z
R=Matrix([V[:,1],V[:,0],V[:,2]])
for v,p in zip(o.data.vertices,P):v.co=R@Vector(p-c)
o.parent=None;o.matrix_world=Matrix.Identity(4)
if R.determinant()<0:o.data.flip_normals()
bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.export_scene.gltf(filepath=S+'/oga7/pieces/maillon.glb',use_selection=True,export_format='GLB');print('MAILLON',[round(x,3) for x in o.dimensions],len(o.data.vertices))

import bpy,sys
from mathutils import Matrix
R=__import__('os').environ['ATELIER']+'/';S=R+'oga6/hg/z/hourglass/'
bpy.ops.wm.read_factory_settings(use_empty=True)
with bpy.data.libraries.load(S+'hourglass.blend') as (a,b): b.objects=[n for n in a.objects if n.startswith('hourglass_')]
lin=lambda h:tuple((int(h[i:i+2],16)/255)**2.2 for i in(1,3,5))
def mat(n,c,ro,al=1,me=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(c),1);b.inputs['Roughness'].default_value=ro;b.inputs['Alpha'].default_value=al;b.inputs['Metallic'].default_value=me;return m
MA={'body':mat('bois_sablier','#9a5f30',.8),'posts':mat('dore_sablier','#e0a83c',.45,1,.3),'glass':mat('verre_sablier','#cfeef6',.05,.07),'sand':mat('sable_sablier','#f2c766',.9)}
O=[]
for o in b.objects:
    bpy.context.scene.collection.objects.link(o);k=o.name.split('_')[1];o.data.materials.clear();o.data.materials.append(MA[k]);o.animation_data_clear()
    for m in list(o.modifiers):o.modifiers.remove(m)
    for p in o.data.polygons:p.material_index=0;p.use_smooth=k in('glass','sand','posts')
    O.append(o);zs=[v.co.z for v in o.data.vertices];print(k,min(zs),max(zs))
bpy.ops.export_scene.gltf(filepath=R+'oga6/sablier.glb',export_format='GLB')

import bmesh
def garder(nom,noms,f=None):
    for o in bpy.context.scene.objects:o.select_set(False)
    for o in O:
        if o.name in noms:o.select_set(True)
    if f:
        o=[o for o in O if o.name in noms][0];d=o.data.copy();c=bpy.data.objects.new(nom,d);bpy.context.scene.collection.objects.link(c);b=bmesh.new();b.from_mesh(d);bmesh.ops.delete(b,geom=[v for v in b.verts if not f(v.co.z)],context='VERTS');b.to_mesh(d);zs=[v.co.z for v in d.vertices];print(nom,min(zs),max(zs));o.select_set(False);c.select_set(True)
    bpy.ops.export_scene.gltf(filepath=R+'oga6/'+nom+'.glb',export_format='GLB',use_selection=True)
garder('sablier_cadre',['hourglass_posts','hourglass_glass','hourglass_body'])
print(sorted({round(v.co.z,2) for v in bpy.data.objects['hourglass_sand'].data.vertices}))
garder('sable_haut',['hourglass_sand'],lambda z:z>.24)
garder('sable_bas',['hourglass_sand'],lambda z:z<.2)

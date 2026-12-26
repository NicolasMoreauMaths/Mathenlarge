# Photographie les animaux et robots (modèles libres) sous huit angles, comme les personnages.
# python betes.py <nom> [apercu]     réglages dans betes.json : modele, haut (m), tourne, gestes {nom:[action, images, directions]}, teintes, sans, nuance
import sys,json;sys.path.insert(0,'/atelier/atelier')
from commun import *
import numpy as np
from mathutils import Matrix
B=json.load(open(S+'/cinq/betes.json'));nom=sys.argv[1];C=B[nom];ap=len(sys.argv)>2;s=neuve();f=S+'/'+C['modele'];e=f.lower()
if e.endswith('.blend'):
    with bpy.data.libraries.load(f) as(a,c):c.objects=[n for n in a.objects];c.actions=a.actions
    for o in c.objects:
        if o and o.type in('MESH','ARMATURE','EMPTY'):s.collection.objects.link(o)
elif e.endswith('.fbx'):bpy.ops.import_scene.fbx(filepath=f)
else:bpy.ops.import_scene.gltf(filepath=f)
for o in list(s.objects):
    if o.type in('LIGHT','CAMERA') or o.name.startswith('Icosphere') or any(k in o.name for k in C.get('sans',[])):bpy.data.objects.remove(o)
for m in bpy.data.materials:
    if C.get('image'): # vieille matière : on repart de zéro
        m.use_nodes=True;m.node_tree.nodes.clear();q_=m.node_tree.nodes.new('ShaderNodeBsdfPrincipled');z_=m.node_tree.nodes.new('ShaderNodeOutputMaterial');m.node_tree.links.new(q_.outputs[0],z_.inputs[0])
    if not m.use_nodes:continue
    N,L=m.node_tree.nodes,m.node_tree.links;b=next((x for x in N if x.type=='BSDF_PRINCIPLED'),None)
    if not b:continue
    if not b.inputs['Alpha'].links or C.get('plein'):
        for l in list(b.inputs['Alpha'].links):L.remove(l)
        b.inputs['Alpha'].default_value=1
    b.inputs['Metallic'].default_value=min(b.inputs['Metallic'].default_value,.3);b.inputs['Roughness'].default_value=max(.5,b.inputs['Roughness'].default_value)
    if C.get('image'):
        for l in list(b.inputs['Base Color'].links):L.remove(l)
        t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(S+'/'+C['image'],check_existing=True);L.new(t.outputs[0],b.inputs['Base Color'])
    c=C.get('couleurs',{}).get(m.name.split('.')[0])
    if c:
        for l in list(b.inputs['Base Color'].links):L.remove(l)
        b.inputs['Base Color'].default_value=(*lin(c),1)
    if m.name.split('.')[0] in C.get('luit',{}):b.inputs['Emission Color'].default_value=(*lin(C['luit'][m.name.split('.')[0]]),1);b.inputs['Emission Strength'].default_value=2.5
    if C.get('nuance'):
        h=N.new('ShaderNodeHueSaturation');l=b.inputs['Base Color'].links
        for k,v in zip(('Hue','Saturation','Value'),C['nuance']):h.inputs[k].default_value=v
        if l:L.new(l[0].from_socket,h.inputs['Color'])
        else:h.inputs['Color'].default_value=b.inputs['Base Color'].default_value
        L.new(h.outputs[0],b.inputs['Base Color'])
for o in s.objects:
    if o.type=='MESH' and C.get('image'):
        for q_ in o.material_slots:q_.link='DATA'
        if not o.data.materials or not any(o.data.materials):o.data.materials.clear();o.data.materials.append(bpy.data.materials[0])
        print('FENTES',[(q_.link,q_.material) for q_ in o.material_slots],[u.name for u in o.data.uv_layers])
# LISSE : les facettes disparaissent, sauf les arêtes vives
for o in s.objects:
    if o.type=='MESH' and not C.get('facettes'):
        import bmesh;bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5*max(o.dimensions));bm.to_mesh(o.data);bm.free()
        for k_ in [a_.name for a_ in o.data.attributes if 'custom_normal' in a_.name]:o.data.attributes.remove(o.data.attributes[k_])
        for k_ in('sharp_edge','sharp_face'):
            if k_ in o.data.attributes:o.data.attributes.remove(o.data.attributes[k_])
        for q in o.data.polygons:q.use_smooth=True
        if C.get('rond'):v=o.modifiers.new('r','SUBSURF');v.levels=v.render_levels=C['rond']
print('MATIERES',[m.name for m in bpy.data.materials]);A={a.name.split('|')[-1]:a for a in bpy.data.actions};print('ACTIONS',{k:[round(x) for x in a.frame_range] for k,a in A.items()})
arm=next((o for o in s.objects if o.type=='ARMATURE'),None);piv=bpy.data.objects.new('p',None);s.collection.objects.link(piv)
def jouer(k):
    a=A[k];w=arm or next(o for o in s.objects if o.type=='MESH');w.animation_data_create()
    for t in list(w.animation_data.nla_tracks):w.animation_data.nla_tracks.remove(t)
    w.animation_data.action=a
    if a.slots:w.animation_data.action_slot=a.slots[0]
    return a.frame_range
def boite():
    d=bpy.context.evaluated_depsgraph_get();P=[]
    for o in s.objects:
        if o.type=='MESH':q=o.evaluated_get(d);me=q.to_mesh();P+=[tuple(q.matrix_world@v.co) for v in me.vertices];q.to_mesh_clear()
    P=np.array(P);return P.min(0),P.max(0)
G=C['gestes'];g0=next(iter(G.values()))
if g0[0]:r_=jouer(g0[0]);s.frame_set(int(r_[0]))
bpy.context.view_layer.update();a,b=boite();k=C['haut']/(b[2]-a[2]);T=Matrix.Rotation(math.radians(C.get('tourne',0)),4,'Z')@Matrix.Scale(k,4)@Matrix.Translation((-(a[0]+b[0])/2,-(a[1]+b[1])/2,-a[2]))
for o in [o for o in s.objects if o.parent is None and o is not piv]:o.parent=piv;o.matrix_parent_inverse=Matrix()
base=T.copy()
C_=C.get('toile',210);camera(s,0,0,0,C_,C_,C.get('ppm',100),z=.45);soleil(s,(1,.93,.82),2.9,-128,48,.25);soleil(s,(.62,.78,1),1.5,62,30,.3);fond(s,(.80,.86,1),.62)
D=S+'/rendu/persos5/'+nom;os.makedirs(D,exist_ok=True);r=s.render;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';r.film_transparent=True;s.cycles.samples=int(os.environ.get('ECHANT','14'));r.use_persistent_data=True;r.threads_mode='FIXED';r.threads=int(os.environ.get('FILS','1'))
for g,(act,n,di) in G.items():
    fr=jouer(act) if act else (0,0)
    if ap and g!=next(iter(G)):break
    for d in('07' if ap else di):
        for i in range(1 if ap else n):
            f=fr[0]+(fr[1]-fr[0])*i/n;s.frame_set(int(f),subframe=f%1);z=C.get('vole',0)
            piv.matrix_world=Matrix.Translation((0,0,z))@Matrix.Rotation(math.radians(C.get('penche',0)),4,'X')@Matrix.Rotation(math.radians(45*int(d)),4,'Z')@base;bpy.context.view_layer.update()
            if not act and g=='Walk':piv.matrix_world=Matrix.Translation((0,0,.035*abs(math.sin(math.pi*i/n*2))))@Matrix.Rotation(math.radians(45*int(d)+9*math.sin(2*math.pi*i/n)),4,'Z')@base
            r.filepath=f'{D}/{g}_{d}_{i:02d}.png';bpy.ops.render.render(write_still=True)
print('FAIT',nom)

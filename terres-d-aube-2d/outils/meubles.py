# Charge un meuble de meubles.json : posé au sol, centré, à la bonne hauteur, repeint aux couleurs du jeu.
from commun import *
import json
from mathutils import Matrix
MEUBLES=json.load(open(S+'/atelier/meubles.json'))
def meuble(s,n):
    d=MEUBLES[n];f=S+'/'+d['f'];av=set(s.objects);am=set(bpy.data.materials)
    if f.endswith('.obj'):bpy.ops.wm.obj_import(filepath=f)
    elif f.lower().endswith('.fbx'):bpy.ops.import_scene.fbx(filepath=f)
    else:bpy.ops.import_scene.gltf(filepath=f)
    bpy.context.view_layer.update();M=[o for o in s.objects if o not in av and o.type=='MESH' and not o.name.startswith('Icosphere')]
    P=[o.matrix_world@Vector(c) for o in M for c in o.bound_box];a=Vector([min(p[i] for p in P) for i in range(3)]);b=Vector([max(p[i] for p in P) for i in range(3)])
    k=d['h']/(b.z-a.z) if b.z-a.z>.2 or not f.endswith('.obj') else .2;plat=f.endswith('.obj') and b.z-a.z<=.2
    T=Matrix.Rotation(math.radians(d.get('r',0)),4,'Z')@(Matrix.Diagonal((.235,.235,.3,1)) if plat else Matrix.Scale(k,4))@Matrix.Translation((-(a.x+b.x)/2,-(a.y+b.y)/2,-a.z))
    for m in set(bpy.data.materials)-am:
        q=next((x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None) if m.use_nodes else None
        if not q:continue
        nom=m.name.split('.')[0]
        if nom in d.get('c',{}):
            for l in list(q.inputs['Base Color'].links):m.node_tree.links.remove(l)
            q.inputs['Base Color'].default_value=(*lin(d['c'][nom]),1);q.inputs['Metallic'].default_value=.6 if nom.startswith('metal') else 0;q.inputs['Roughness'].default_value=.45 if nom.startswith('metal') else .72;q.inputs['Alpha'].default_value=1
            if nom.startswith('wood') or nom=='_defaultMat': # le grain du bois des autres meubles
                N,L=m.node_tree.nodes,m.node_tree.links;g=N.new('ShaderNodeNewGeometry');v=N.new('ShaderNodeMapping');v.inputs['Scale'].default_value=(1.3,13,13);no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=2.2;no.inputs['Detail'].default_value=4;L.new(g.outputs['Position'],v.inputs[0]);L.new(v.outputs[0],no.inputs['Vector'])
                r=N.new('ShaderNodeValToRGB');L.new(no.outputs[0],r.inputs[0]);c=lin(d['c'][nom]);e=r.color_ramp.elements;e[0].position=.36;e[0].color=(*[x*.55 for x in c],1);e[1].position=.62;e[1].color=(*[min(1,x*1.18) for x in c],1);L.new(r.outputs[0],q.inputs['Base Color'])
            if nom=='lamp':q.inputs['Emission Color'].default_value=(*lin('#ffc35a'),1);q.inputs['Emission Strength'].default_value=2.2
    R=[]
    for o in M:
        if f.endswith('.obj'): # les angles vifs de ces modèles sont adoucis
            v=o.modifiers.new('b','BEVEL');v.width=.045/k if not plat else .02;v.segments=2;v.limit_method='ANGLE';dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));R.append((me,T@o.matrix_world.copy()))
        else:R.append((o.data,T@o.matrix_world.copy()))
    for o in [o for o in s.objects if o not in av]:bpy.data.objects.remove(o)
    return R

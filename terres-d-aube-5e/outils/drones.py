# Le drone et le robot des archives, sous 8 angles.  python drones.py drone|robot
import sys;sys.path.insert(0,'/atelier/atelier')
import os;os.environ['ELEV']='26'
from commun import *
from mathutils import Matrix
n=sys.argv[1];s=neuve();s.cycles.samples=48
if n=='drone':
    with bpy.data.libraries.load(S+'/cyb/drone/d.blend') as (a,b):b.objects=['Sphere']
    s.collection.objects.link(b.objects[0])
else:bpy.ops.import_scene.gltf(filepath=S+'/cyb/espace/Round Rover.glb')
for o in list(s.objects):
    if o.name.startswith('Icosphere'):bpy.data.objects.remove(o)
bpy.context.view_layer.update()
for m in bpy.data.materials:
    if m.use_nodes:
        for b in m.node_tree.nodes:
            if b.type=='BSDF_PRINCIPLED':
                if not b.inputs['Alpha'].links:b.inputs['Alpha'].default_value=1
                c=tuple(b.inputs['Base Color'].default_value)[:3];print(m.name,[round(v,3) for v in c],round(b.inputs['Emission Strength'].default_value,2),len(b.inputs['Base Color'].links))
                k=None
                if n=='drone':k={'eye':('#ff3fb4',4),'other light':('#2fe0ff',3)}.get(m.name)
                if k:
                    for i in('Base Color','Emission Color'):
                        for l in list(b.inputs[i].links):m.node_tree.links.remove(l)
                        b.inputs[i].default_value=(*lin(k[0]),1)
                    b.inputs['Emission Strength'].default_value=k[1]
                elif not b.inputs['Base Color'].links:
                    g=sum(c)/3;v=max(.05,min(.55,g*(.75 if n=='drone' else .9)));b.inputs['Base Color'].default_value=(v*.82,v*.88,v*1.12,1);b.inputs['Roughness'].default_value=.4;b.inputs['Metallic'].default_value=.3
P=[o.matrix_world@Vector(c) for o in s.objects if o.type=='MESH' for c in o.bound_box];a=[min(p[k] for p in P) for k in range(3)];b=[max(p[k] for p in P) for k in range(3)]
piv=bpy.data.objects.new('p',None);s.collection.objects.link(piv);t={'drone':.85,'robot':1.25}[n]/max(b[0]-a[0],b[1]-a[1])
for o in list(s.objects):
    if o.parent is None and o is not piv:o.parent=piv;o.matrix_parent_inverse=Matrix.Translation((-(a[0]+b[0])/2,-(a[1]+b[1])/2,-a[2]))
piv.scale=(t,)*3
if n=='robot': # deux yeux de lumière
    pass
soleil(s,(.8,.88,1),2.4,-128,48,.25);soleil(s,(.5,.75,1),1.6,62,30,.3);fond(s,(.6,.7,1),.6)
C=210;camera(s,0,0,0,C,C,100,z=.45);D=S+'/rendu/persos5/'+n;os.makedirs(D,exist_ok=True);s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.use_persistent_data=True;s.render.threads_mode='FIXED';s.render.threads=2
for d in range(8):
    piv.rotation_euler[2]=math.radians(45*d+float(os.environ.get('TOUR','0')));s.render.filepath=f'{D}/Idle_{d}_00.png';bpy.ops.render.render(write_still=True)

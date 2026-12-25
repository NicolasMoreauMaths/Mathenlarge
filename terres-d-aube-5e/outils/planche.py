# planche de contact : python planche.py sortie colonnes fichiers...
import sys;sys.path.insert(0,'/atelier/atelier')
from commun import *
import glob
s=neuve();s.cycles.samples=10;out,nc=sys.argv[1],int(sys.argv[2]);F=sys.argv[3:]
for i,f in enumerate(F):
    av=set(s.objects)
    try:(bpy.ops.import_scene.fbx if f.lower().endswith('fbx') else bpy.ops.import_scene.gltf)(filepath=f)
    except Exception as e:print('!!',f,e);continue
    for z in bpy.data.materials:
        if z.use_nodes:
            for b_ in z.node_tree.nodes:
                if b_.type=='BSDF_PRINCIPLED' and not b_.inputs['Alpha'].links:b_.inputs['Alpha'].default_value=1
    ne=[o for o in s.objects if o not in av];bpy.context.view_layer.update();M=[o for o in ne if o.type=='MESH' and not o.name.startswith('Icosphere')]
    if not M:continue
    P=[o.matrix_world@Vector(c) for o in M for c in o.bound_box];a=[min(p[k] for p in P) for k in range(3)];b=[max(p[k] for p in P) for k in range(3)];e=1.55/max(b[0]-a[0],b[1]-a[1],b[2]-a[2],1e-6)
    piv=bpy.data.objects.new('p',None);s.collection.objects.link(piv)
    for o in ne:
        if o.parent is None:o.parent=piv
    c,r=i%nc,i//nc;piv.scale=(e,)*3;piv.location=(c*2-(a[0]+b[0])/2*e,-r*2.6-(a[1]+b[1])/2*e,-a[2]*e);print(i,r,c,f.split('/')[-1],[round(b[k]-a[k],2) for k in range(3)])
nr=(len(F)+nc-1)//nc;soleil(s,(1,.95,.9),3,-120,50,.2);fond(s,(.7,.8,1),.7);s.render.film_transparent=False
camera(s,(nc-1),-(nr-1)*1.3,0,nc*110,int(nr*2.6*.7071*55+60),55);s.render.filepath=out;bpy.ops.render.render(write_still=True)

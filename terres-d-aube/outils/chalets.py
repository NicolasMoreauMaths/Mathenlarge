# Monte des chalets de rondins avec les pièces du kit Holiday (Kenney, CC0) : une couleur par famille. Écrit oga2/chalets/<nom>.glb
import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
from mathutils import Matrix
import bmesh,numpy as np
H=S+'/oga2/holiday/Models/GLB format/cabin-'
PLANS={ # largeur, profondeur, façade avant (gauche -> droite), couleur des cadres
 'chalet_nanouk':(3,2,['window-c','door-rotate','window-a'],'#3f7fb5'),
 'chalet_aput':(4,2,['window-a','overhang-door-rotate','window-large','window-a'],'#c8453a'),
 'chalet_ivalu':(3,2,['window-a','door-rotate','window-c'],'#3f9a62'),
 'chalet_soins':(4,2,['window-large','overhang-door-rotate','wall-wreath','window-c'],'#e0a336'),
 'cabane':(2,2,['door-rotate','window-a'],'#7a6552')}
PAL={}
def lire(f):
    av=set(bpy.context.scene.objects);bpy.ops.import_scene.gltf(filepath=H+f+'.glb');bpy.context.view_layer.update();ne=[o for o in bpy.context.scene.objects if o not in av];R=[]
    for o in ne:
        if o.type!='MESH':continue
        me=o.data.copy();me.transform(o.matrix_world);im=next(x.image for z in me.materials for x in z.node_tree.nodes if x.type=='TEX_IMAGE');px=np.array(im.pixels[:]).reshape(im.size[1],im.size[0],4);uv=me.uv_layers[0].data;K=[]
        for p in me.polygons:
            u=np.mean([uv[l].uv for l in p.loop_indices],0);r,g,b=px[min(im.size[1]-1,int(u[1]%1*im.size[1])),min(im.size[0]-1,int(u[0]%1*im.size[0]))][:3]
            K.append(3 if min(r,g,b)>.78 else 1 if g>r+.08 else 2 if max(r,g,b)-min(r,g,b)<.14 else 0)  # 0 bois, 1 cadre, 2 pierre, 3 neige
        R.append((me,K))
    [bpy.data.objects.remove(o) for o in ne];return R
def matiere(n,c):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(c),1);b.inputs['Roughness'].default_value=.9;return m
os.makedirs(S+'/oga2/chalets',exist_ok=True)
for nom,(l,p,F,co) in PLANS.items():
    s=neuve();PI={};MA=[matiere('chalet_bois','#a5744a'),matiere('chalet_cadre_'+nom,co),matiere('chalet_pierre','#77778c'),matiere('chalet_neige','#f3f7ff')];bm=bmesh.new()
    def met(f,x,y,r=0,z=0,sx=1,sy=1):
        if f not in PI:PI[f]=lire(f)
        M=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(r),4,'Z')@Matrix.Diagonal((sx,sy,1,1))
        for me,K in PI[f]:
            q=me.copy();q.transform(M)
            if sx<0:q.flip_normals()
            q.polygons.foreach_set('material_index',K);bm.from_mesh(q)
    X=[i-(l-1)/2 for i in range(l)];Y=[j-(p-1)/2 for j in range(p)]
    for x,f in zip(X,F):met(f,x,Y[0]);met('wall' ,x,Y[-1],180)
    for i,y in enumerate(Y):
        met('window-a' if i==0 else 'wall',X[-1],y,90);met('window-a' if i==0 else 'wall',X[0],y,-90)
    for x,y,r in((X[0],Y[0],0),(X[-1],Y[0],90),(X[-1],Y[-1],180),(X[0],Y[-1],270)):met('corner-logs',x,y,r)
    # deux pans de toit, le faîte d'est en ouest ; les pignons ferment les deux bouts
    k=(l+.4)/l/1.4
    for i in range(l):
        x=((i+.5)/l-.5)*(l+.4)
        met('roof-snow-chimney' if i==l-2 else 'roof-snow',x,Y[-1],90,1,1,k);met('roof-snow',x,Y[0],-90,1,1,k)
    for x,r,g in((X[0],-90,1),(X[-1],90,-1)):
        met('wall-roof',x,Y[0],r,1,g);met('wall-roof',x,Y[-1],r,1,-g)
    me=bpy.data.meshes.new(nom);bm.to_mesh(me);[me.materials.append(m) for m in MA];o=bpy.data.objects.new(nom,me);s.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.export_scene.gltf(filepath=S+f'/oga2/chalets/{nom}.glb',export_format='GLB',use_selection=True);print(nom,len(me.polygons))

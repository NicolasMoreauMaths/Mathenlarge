# Prépare les pièces libres de l'île : la colonne toscane, les tentes, et la Grande Balance montée avec la colonne, les assiettes et les poutres.
import bpy,math,sys
from mathutils import Matrix,Vector
R=__import__('os').environ['ATELIER']+'/';Q=R+'oga7/pieces/'
lin=lambda h:tuple((int(h[i:i+2],16)/255)**2.2 for i in(1,3,5))
def vide():bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(n,c,ro,me=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(c),1);b.inputs['Roughness'].default_value=ro;b.inputs['Metallic'].default_value=me;return m
def prendre(f,noms):
    with bpy.data.libraries.load(f) as (a,b):b.objects=[n for n in a.objects if n in noms]
    for o in b.objects:bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.update();return list(b.objects)
def sortir(nom,sel=None):
    for o in bpy.context.scene.objects:o.select_set(sel is None or o in sel)
    bpy.ops.export_scene.gltf(filepath=Q+nom+'.glb',export_format='GLB',use_selection=True,export_apply=True)
# la colonne, avec sa pierre peinte
vide();c=prendre(R+'oga7/col.blend',['Cylinder'])[0];
with bpy.data.libraries.load(R+'oga7/col.blend') as (a,b):b.images=[n for n in a.images if 'Difuse' in n]
im=b.images[0];im.scale(1024,1024)
import numpy as np
a=np.array(im.pixels[:]).reshape(-1,4);g=a[:,:3].mean(1,keepdims=True);a[:,:3]=np.clip((.35+.75*np.clip(g*2.6,0,1.1))*np.array([1,.965,.89])*.86,0,1);im=bpy.data.images.new('pierre_claire',1024,1024);im.pixels[:]=a.ravel().tolist();im.update();im.filepath_raw=R+'oga7/pieces/pierre_claire.png';im.file_format='PNG';im.save();im.pack()
m=mat('pierre_colonne','#ffffff',.85);t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=im;m.node_tree.links.new(t.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Base Color']);c.data.materials.clear();c.data.materials.append(m);[setattr(p,'use_smooth',False) for p in c.data.polygons];sortir('colonne')
# les tentes : une toile qui prend n'importe quelle couleur
for nom,noms,co in(('tente_corail',('ClothArched','PolesArched'),'#e8735a'),('tente_or',('ClothArched','PolesArched'),'#f0b848'),('tente_azur',('ClothArched','PolesArched'),'#4f9fd8'),('tente_blanche',('ClothFlat','PolesFlat'),'#f3e6cc')):
    vide();O=prendre(R+'oga7/tentes.blend',noms);to=mat('toile_'+nom,co,.9);bo=mat('bois_tente','#8a5a34',.85)
    for o in O:
        if o.name.startswith('Poles'):
            q=o.modifiers.new('d','DECIMATE');q.ratio=.3
        o.data.materials.clear();o.data.materials.append(to if o.name.startswith('Cloth') else bo);[setattr(p,'material_index',0) for p in o.data.polygons];o.location=(0,0,o.location.z)
    bpy.context.view_layer.update();sortir(nom)
# la Grande Balance : une colonne pour pied, deux colonnes couchées pour fléau, deux assiettes et leurs chaînes
def glb(f):
    av=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f);return [o for o in bpy.data.objects if o not in av and o.type=='MESH']
def dore(o,m):
    o.data=o.data.copy();o.data.materials.clear();o.data.materials.append(m)
    for p in o.data.polygons:p.material_index=0
def cale(o,taille,ou,rot=(0,0,0)):
    P=[o.matrix_world@v.co for v in o.data.vertices];lo=Vector([min(p[i] for p in P) for i in range(3)]);hi=Vector([max(p[i] for p in P) for i in range(3)])
    M=Matrix.Translation(ou)@Matrix.Rotation(math.radians(rot[2]),4,'Z')@Matrix.Rotation(math.radians(rot[1]),4,'Y')@Matrix.Rotation(math.radians(rot[0]),4,'X')@Matrix.Diagonal((*[taille[i]/max(1e-6,(hi-lo)[i]) for i in range(3)],1))@Matrix.Translation(-Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z)))
    w=M@o.matrix_world;o.parent=None;o.matrix_world=w
G=R+'oga7/grave/Models/GLB format/'
def fleau(z,L,or_):
    S=[]
    for k in(-1,1):o=glb(Q+'colonne.glb')[0];dore(o,or_);cale(o,(.34,.34,L/2),(0,0,z),(0,90*k,0));S.append(o)
    o=glb(G+'urn-round.glb')[0];dore(o,or_);cale(o,(.5,.5,.8),(0,0,z-.05));S.append(o);return S
def plateau(x,z,h,d,or_,ch):
    S=[];o=glb(G+'detail-plate.glb')[0];dore(o,or_);cale(o,(d,d,.2),(x,0,z-h));S.append(o)
    for a in(90,210,330):
        A=Vector((x+math.cos(math.radians(a))*d*.45,math.sin(math.radians(a))*d*.45,z-h+.16));B=Vector((x,0,z));v=B-A;bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=.028,depth=v.length,location=(A+B)/2,rotation=v.to_track_quat('Z','Y').to_euler());c=bpy.context.object;c.data.materials.append(ch);S.append(c)
    return S
def neuf():vide();return mat('or_balance','#e9b03e',.42,.25),mat('chaine_balance','#b98a35',.5,.2)
def pied(or_,H):
    o=glb(Q+'colonne.glb')[0];cale(o,(.95,.95,H),(0,0,.55));S=[o]
    for e,h,z in((2.4,.3,0),(1.7,.28,.28)):o=glb(G+'altar-stone.glb')[0];dore(o,mat('socle_balance','#e8dcc4',.9));cale(o,(e,e,h),(0,0,z));S.append(o)
    return S
or_,ch=neuf();pied(or_,3.1);fleau(3.85,4.6,or_);plateau(-2.2,3.85,2.1,1.7,or_,ch);plateau(2.2,3.85,2.1,1.7,or_,ch);sortir('grande_balance')
or_,ch=neuf();pied(or_,3.1);sortir('balance_pied')
or_,ch=neuf();fleau(0,4.6,or_);sortir('balance_fleau')
or_,ch=neuf();plateau(0,2.1,2.1,1.9,or_,ch);sortir('balance_plateau')
# une boule bien ronde et un poids de laiton
vide();bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=28,radius=.5);o=bpy.context.object;[setattr(p,'use_smooth',True) for p in o.data.polygons];o.data.materials.append(mat('boule','#ffffff',.35));sortir('boule')
vide();la=mat('laiton','#e2a93a',.34,.35)
for r,h,z in((.40,.62,.31),(.44,.07,.035),(.42,.05,.60),(.09,.16,.70)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=h,location=(0,0,z));o=bpy.context.object;[setattr(p,'use_smooth',abs(p.normal.z)<.5) for p in o.data.polygons];o.data.materials.append(la);q=o.modifiers.new('b','BEVEL');q.width=.02;q.segments=3;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='b')
bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,radius=.16,location=(0,0,.88));o=bpy.context.object;[setattr(p,'use_smooth',True) for p in o.data.polygons];o.data.materials.append(la);sortir('poids_laiton')

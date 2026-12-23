# Fabrique la main, sa manche et le téléphone (à alléger ensuite avec atelier/alleger.ts).
#   python3 atelier/main.py <dossier des archives dépliées> <sortie.glb>        (module « bpy » de Blender 5 et Pillow)
# Pose la main (bras « low poly arms rigged ») autour du téléphone. Repère : téléphone debout, écran vers +Z, en mètres.
import bpy,sys,math,json,numpy as np
from mathutils import Matrix,Vector
R=sys.argv[-2]+'/'; sortie=sys.argv[-1]
# Pose validée à l'œil : flexion des doigts en degrés, main au repos puis pouce qui appuie
P={"repos": {"tourne": 44, "roule": -6, "penche": 0, "place": [0.056, -0.068, -0.0265], "poignet": [0, -14], "index": [2, 6, 6, 10], "majeur": [6.7, 25.2, 51.2, 14.0], "annulaire": [13.7, 40.8, 48.0, 14.0], "auriculaire": [15.2, 47.7, 38.3, 8.4], "pouce": [[9.3, -45.0, -24.3], [-10.0, -2.9, 8.0], [-10.0, 0.8, 5.0]]}, "appui": {"pouce": [[-20.2, -45.0, 16.4], [45.0, -8.0, 8.0], [-10.0, 4.8, 5.0]]}, "echelle": 0.49, "tel": [-1, 1, 1], "vues": ["f", "g", "d", "a", "b"], "large": 1.1}
bpy.ops.wm.open_mainfile(filepath=R+'x_arms_low_poly_rigged/arms_low_poly.blend')
arm=bpy.data.objects['Arm']; rig=bpy.data.objects['rig']
# maillage de repos avec les poids ; le miroir donne le bras droit
for m in list(arm.modifiers):
    if m.type=='ARMATURE': arm.modifiers.remove(m)
bpy.context.view_layer.objects.active=arm; arm.select_set(True)
if arm.name not in bpy.context.view_layer.objects: bpy.context.scene.collection.objects.link(arm)
bpy.ops.object.modifier_apply(modifier=arm.modifiers[0].name)
sd0=arm.modifiers.new('s0','SUBSURF'); sd0.levels=1; bpy.ops.object.modifier_apply(modifier='s0')
me=arm.data; noms=[g.name for g in arm.vertex_groups]
V=np.array([v.co[:] for v in me.vertices]); W=[[(noms[g.group],g.weight) for g in v.groups if g.weight>0] for v in me.vertices]
O=np.array([-.515,-.392,.481]); s=P['echelle']
loc=lambda p:(np.array(p)-O)*np.array([1,-1,-1])*s
J={b.name:loc(b.head_local) for b in rig.data.bones if b.name.startswith('DEF-') and b.name.endswith(('.R','.R.001'))}
F={'index':'f_index','majeur':'f_middle','annulaire':'f_ring','auriculaire':'f_pinky'}
def rot(ax,a): return np.array(Matrix.Rotation(math.radians(a),3,Vector(ax)))
def pose(Q):
    T={}  # os -> (R,t) dans le repère de la main
    I=np.eye(3)
    for f,n in F.items():
        g=Q[f]; R0,t0=I,np.zeros(3)
        for i in range(3):
            b=f'DEF-{n}.0{i+1}.R'; p=J[b]; r=rot((1,0,0),g[i]); 
            if i==0: r=rot((0,0,1),g[3])@r
            # composition : autour de l'articulation déjà transformée
            Rn=R0@r; tn=R0@p+t0-Rn@p; T[b]=(Rn,tn); R0,t0=Rn,tn
    R0,t0=I,np.zeros(3)
    for i in range(3):
        b=f'DEF-thumb.0{i+1}.R'; p=J[b]; e=Q['pouce'][i]; r=np.array(Matrix.Rotation(math.radians(e[2]),3,'Z')@Matrix.Rotation(math.radians(e[1]),3,'Y')@Matrix.Rotation(math.radians(e[0]),3,'X'))
        Rn=R0@r; tn=R0@p+t0-Rn@p; T[b]=(Rn,tn); R0,t0=Rn,tn
    # avant-bras : pli du poignet
    p=np.zeros(3); r=rot((1,0,0),Q['poignet'][0])@rot((0,0,1),Q['poignet'][1]); 
    for b in J:
        if 'arm' in b: T[b]=(r,p-r@p)
    M=rot((0,0,1),Q['tourne'])@rot((0,1,0),Q['roule'])@rot((1,0,0),Q['penche']); d=np.array(Q['place'])
    out=np.zeros_like(V)
    for i,v in enumerate(V):
        q=(v-O)*np.array([1,-1,-1])*s; a=np.zeros(3); w=0
        for n,k in W[i]:
            Rn,tn=T.get(n,(I,np.zeros(3))); a+=k*(Rn@q+tn); w+=k
        out[i]=M@(a/w if w else q)+d
    return out
droite=V[:,0]<0
long=np.array([-(-(v[1]-O[1]))*s for v in V]) # distance au poignet, vers le coude
A=pose(P['repos']); B=pose({**P['repos'],**P['appui']})
me.vertices.foreach_set('co',A.ravel())
if me.shape_keys is None: arm.shape_key_add(name='Base')
k=arm.shape_key_add(name='appui'); k.data.foreach_set('co',B.ravel())
# ne garder que le bras droit ; (y -> -y, z -> -z est une rotation : les faces gardent leur sens)
import bmesh
bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm,geom=[v for v in bm.verts if not droite[v.index]],context='VERTS'); bm.to_mesh(me); bm.free()

import mathutils
me=arm.data; Q0=np.array([(V[i]-O)*np.array([1,-1,-1])*s for i in range(len(V)) if droite[i]]); Q1=P['repos']
r=rot((1,0,0),Q1['poignet'][0])@rot((0,0,1),Q1['poignet'][1]); M=rot((0,0,1),Q1['tourne'])@rot((0,1,0),Q1['roule'])@rot((1,0,0),Q1['penche']); d=np.array(Q1['place'])
NS=26; an=[]; st=[(.030,-.0005),(.028,.004),(.029,.0085),(.034,.0098),(.043,.0098),(.049,.0085),(.052,.006)]+[(.056+.012*i,.0072+.0022*math.sin(i*1.9)) for i in range(19)]
# tour du bras : rayon des sommets, lissé, dans 26 directions
def tour(l):
    pr=Q0[abs(-Q0[:,1]-l)<.03]; c=(pr.max(0)+pr.min(0))/2; h=(pr.max(0)-pr.min(0))/2; return c[0],c[2],h[0],h[2]
vs=[];fs=[]
for k,(l,e) in enumerate(st):
    cx,cz,hx,hz=tour(max(l,.034))
    for j in range(NS):
        t=2*math.pi*j/NS; p=np.array([cx+(hx+e)*math.cos(t),-l,cz+(hz+e)*math.sin(t)]); 
        if k>7: p+=np.array([math.cos(t),0,math.sin(t)])*.0012*math.sin(3*t+k*2.1)
        vs.append(tuple(M@(r@p)+d))
    if k:
        for j in range(NS): a0=(k-1)*NS+j;b0=(k-1)*NS+(j+1)%NS; fs.append((a0,b0,b0+NS,a0+NS))
mm=bpy.data.meshes.new('manche'); mm.from_pydata(vs,[],fs); man=bpy.data.objects.new('manche',mm); bpy.context.scene.collection.objects.link(man)
bm=bmesh.new(); bm.from_mesh(mm); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(mm); bm.free()
for p in mm.polygons: p.use_smooth=True
mt=bpy.data.materials.new('manche'); mt.use_nodes=True; mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.05,.075,.09,1); mt.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.95; mm.materials.append(mt)
arm.vertex_groups.clear(); arm.matrix_world=Matrix.Identity(4)
for o in list(bpy.data.objects):
    if o is not arm and o is not man: bpy.data.objects.remove(o)
# téléphone
bpy.ops.wm.obj_import(filepath=R+'x_phone/Phone/Phone.obj'); tel=bpy.context.selected_objects[0]
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
print('tel',[round(x,4) for x in tel.dimensions],[tuple(round(c,2) for c in b) for b in (tel.bound_box[0],tel.bound_box[6])])
# import : X longueur, Y épaisseur?, Z largeur
co=np.array([v.co[:] for v in tel.data.vertices]); lo,hi=co.min(0),co.max(0); c=(lo+hi)/2; co=(co-c)*.001*np.where(np.arange(3)==np.argsort(hi-lo)[1],P.get('large',1),1)
ax=np.argsort(hi-lo); e,l,L=ax  # épaisseur, largeur, longueur
N=np.stack([co[:,l]*P['tel'][0],co[:,L]*P['tel'][1],co[:,e]*P['tel'][2]],1); 
Mx=np.zeros((3,3)); Mx[0,l]=P['tel'][0]; Mx[1,L]=P['tel'][1]; Mx[2,e]=P['tel'][2]; print('det',np.linalg.det(Mx)); assert np.linalg.det(Mx)>0
tel.data.vertices.foreach_set('co',N.ravel()); tel.data.update()
m=tel.data.materials[0]; tel.name='telephone'
D=R+'x_phone/Phone/'
def mat(nom,base,rug=None,metal=None):
    q=bpy.data.materials.new(nom); q.use_nodes=True; n=q.node_tree; bs=n.nodes['Principled BSDF']; t=n.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(base); n.links.new(t.outputs[0],bs.inputs['Base Color']); bs.inputs['Roughness'].default_value=.55
    return q
tel.data.materials[0]=mat('tel',D+'Mat_Base_Color.png'); arm.data.materials[0]=mat('peau',R+'x_arms_low_poly_rigged/Hand Texture.png')
arm.name='main'
for p in arm.data.polygons: p.use_smooth=True

from PIL import Image
def webp(src,t,q,f=None):
    i=Image.open(src).convert('RGB').resize((t,t),Image.LANCZOS); i=f(i) if f else i; p=sortie+'_'+__import__('os').path.basename(src).split('.')[0].replace(' ','')+'.webp'; i.save(p,quality=q,method=6); return bpy.data.images.load(p)
for o,src,t in ((tel,D+'Mat_Base_Color.png',512),(arm,R+'x_arms_low_poly_rigged/Hand Texture.png',256)):
    for n in o.data.materials[0].node_tree.nodes:
        if n.type=='TEX_IMAGE': n.image=webp(src,t,84)
for p in tel.data.polygons: p.use_smooth=True
tel.data.set_sharp_from_angle(angle=.6)
bpy.ops.object.select_all(action='DESELECT')
for o in (arm,tel,man): o.select_set(True)
arm.data.shape_keys.key_blocks['appui'].value=0
bpy.ops.export_scene.gltf(filepath=sortie,export_format='GLB',use_selection=True,export_image_format='AUTO',export_yup=False,export_morph=True,export_morph_normal=True,export_apply=False)
import os; print(os.path.getsize(sortie)/1024,'Ko')

# Compose un lieu d'après contenu/zones/<lieu>/carte.json et le peint.
# ZONE=<village|route1> python decor.py <ambiance|donnees|plan> <points par mètre> <échantillons> [x0 y0 x1 y1 en part de l'image]
import sys,json;sys.path.insert(0,'/atelier/atelier')
from commun import *
import numpy as np,time;T0=time.time()
from mathutils import Matrix,noise
from scipy.ndimage import gaussian_filter
quoi,ppm,ech=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]);bord=[float(x) for x in sys.argv[4:8]]
ZONE=os.environ.get('ZONE','village');LIEU=S+'/jeu/contenu/zones/'+ZONE+'/';D=json.load(open(LIEU+'carte.json'));A=D['ambiances'].get(quoi,D['ambiances']['aube']);K=D['cadre'];X0,X1,Y0,Y1=K['ouest'],K['est'],K['sud'],K['nord']
AR=D['arenes'].get(os.environ.get('ARENE',''),{}) # un décor de duel peut ôter des objets de la carte ("oter") et en poser d'autres ("objets", "tapis")
D['objets']+=D.get('fermetures',{}).get(AR.get('avec') or os.environ.get('AVEC',''),{}).get('objets',[]) # une porte fermée, peinte à part
D['objets']=[q for q in D['objets'] if [q[1],q[2]] not in AR.get('oter',[])]+AR.get('objets',[]);D['lanternes']=[q for q in D['lanternes'] if q[:2] not in AR.get('oter',[])]+AR.get('lanternes',[]);D['massifs']=[m for m in D['massifs'] if m['de'] not in AR.get('oter',[])]+AR.get('massifs',[])
D['cristaux']=[q for q in D.get('cristaux',[]) if [q[1],q[2]] not in AR.get('oter',[])]
if AR.get('salles'):D['cavites']['salles']+=AR['salles'] # une grotte : on creuse sous la caméra du duel
if AR.get('avec'):os.environ['AVEC']=AR['avec']
s=neuve();rng=np.random.default_rng(D['vegetation']['graine'])
# --- pièces des paquets libres ---
bpy.ops.import_scene.gltf(filepath=S+'/src/glb/decor_belle.glb')
PIECES={}
NAT=S+'/src/stylized_nature_megakitstandard/glTF/'
for o in list(s.objects):
    if o.parent is None and not o.name.startswith('Icosphere'):
        PIECES[o.name]=[(c,o.matrix_world.inverted()@c.matrix_world) for c in [o]+list(o.children_recursive) if c.type=='MESH']
src=bpy.data.collections.new('src')
# Plantes, arbres et rochers : pièces d'origine du paquet, en pleine finesse.
Vg=D['vegetation'];veut={Vg['herbe']['modele'],*([D['arbre_place']['modele']] if 'arbre_place' in D else []),*([Vg['herbe_haute']['modele']] if 'herbe_haute' in Vg else []),*(m['fleur'] for m in D['massifs'] if not m.get('nu')),*(i[0] for i in Vg['isoles']),*(n for g in Vg.values() if isinstance(g,dict) and 'modeles' in g for n in g['modeles'])}
for n in sorted(veut-set(D.get('modeles',{}))):
    av=set(s.objects);bpy.ops.import_scene.gltf(filepath=NAT+n+'.gltf');ne=[o for o in s.objects if o not in av and not o.name.startswith('Icosphere')]
    PIECES[n]=[(c,c.matrix_world.copy()) for c in ne if c.type=='MESH']
    # Feuillage rond et doux : la lumière tourne autour de la couronne entière, pas de chaque feuille.
    for c in ne:
        if c.type!='MESH':continue
        me=c.data;ml=[('Leaves' in m.name) for m in me.materials]
        if not any(ml):continue
        nv=len(me.vertices);co=np.empty(nv*3);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);nn=np.empty(nv*3);me.vertices.foreach_get('normal',nn);nn=nn.reshape(-1,3);fe=np.zeros(nv,bool)
        for p in me.polygons:
            if ml[p.material_index]:fe[list(p.vertices)]=True
        if fe.sum()<30:continue
        q=co[fe];lo,hi=q.min(0),q.max(0);ce=(lo+hi)/2;up=int(np.argmax(np.abs(np.array(c.matrix_world.inverted().to_3x3()@Vector((0,0,1))))));ce[up]=lo[up]*.7+hi[up]*.3;v=q-ce
        # par paquets : un peu de la direction de la touffe la plus proche garde du relief
        from scipy.spatial import cKDTree
        g=np.random.default_rng(1).choice(len(q),min(26,len(q)),replace=False);_,k=cKDTree(q[g]).query(q);w=q-q[g][k]
        nrm=lambda a:a/np.maximum(1e-6,np.linalg.norm(a,axis=1,keepdims=True));nn[fe]=nrm(nrm(v)*.62+nrm(w)*.5);me.normals_split_custom_set_from_vertices(nn.tolist())
PROPS=S+'/src/fantasy_props_megakitstandard/Exports/glTF/'
def piece_nature(n):
    if n not in PIECES:
        av=set(s.objects);bpy.ops.import_scene.gltf(filepath=NAT+n+'.gltf');bpy.context.view_layer.update();PIECES[n]=[(c,c.matrix_world.copy()) for c in s.objects if c not in av and c.type=='MESH' and not c.name.startswith('Icosphere')]
    return PIECES[n]
# Modèles pris dans d'autres paquets ("modeles" : nom -> [fichier dans oga2, hauteur en mètres, tourne, teinte de clarté]).
for n,q in D.get('modeles',{}).items():
    av=set(s.objects);f=S+'/oga2/'+q[0];(bpy.ops.wm.obj_import if f.lower().endswith('.obj') else bpy.ops.import_scene.fbx if f.lower().endswith('.fbx') else bpy.ops.import_scene.gltf)(filepath=f);ne=[o for o in s.objects if o not in av];bpy.context.view_layer.update()
    for o in ne:
        for sl in o.material_slots:
            for b_ in(sl.material.node_tree.nodes if sl.material and sl.material.use_nodes else []):
                if b_.type=='BSDF_PRINCIPLED' and not b_.inputs['Alpha'].links and 'verre_sablier' not in b_.id_data.name and not any('verre_sablier' in m_.name and m_.node_tree==b_.id_data for m_ in bpy.data.materials):b_.inputs['Alpha'].default_value=1
    M_=[o for o in ne if o.type=='MESH' and not o.name.startswith('Icosphere')];P_=np.array([o.matrix_world@Vector(c) for o in M_ for c in o.bound_box]);a_,b_=P_.min(0),P_.max(0)
    T_=Matrix.Rotation(math.radians(q[2] if len(q)>2 else 0),4,'Z')@Matrix.Scale(q[1]/(b_[2]-a_[2]),4)@Matrix.Translation((-(a_[0]+b_[0])/2,-(a_[1]+b_[1])/2,-a_[2]));op=q[3] if len(q)>3 else {};PIECES[n]=[(o,T_@o.matrix_world.copy()) for o in M_ if not(op.get('sans') and op['sans'] in o.name)]
    for o in M_:
        if op.get('sans') and op['sans'] in o.name:P_=np.array([(T_@o.matrix_world)@v.co for v in o.data.vertices]);print('OTE',n,o.name,P_.min(0).round(2),P_.max(0).round(2))
    if op.get('nuance'): # accorder les couleurs d'un paquet à celles du jeu : [teinte, saturation, clarté]
        for z in{o.data.materials[i] for o in M_ for i in range(len(o.data.materials))}:
            for x in list(z.node_tree.nodes):
                if x.type=='BSDF_PRINCIPLED' and x.inputs['Base Color'].links and not z.get('nuance'):
                    l=x.inputs['Base Color'].links[0].from_socket;h=z.node_tree.nodes.new('ShaderNodeHueSaturation');h.inputs['Hue'].default_value,h.inputs['Saturation'].default_value,h.inputs['Value'].default_value=op['nuance'];z.node_tree.links.new(l,h.inputs['Color']);z.node_tree.links.new(h.outputs[0],x.inputs['Base Color']);z['nuance']=1
    if op.get('peint'): # un modèle en aplats de couleurs : un grain peint à la main par-dessus ; ce qui est vert devient un vrai feuillage (il bouge au vent)
        for z in{o.data.materials[i] for o in M_ for i in range(len(o.data.materials))}:
            if z.get('peint'):continue
            z['peint']=1;N_,L_=z.node_tree.nodes,z.node_tree.links;b_=next(x for x in N_ if x.type=='BSDF_PRINCIPLED');l_=b_.inputs['Base Color'].links;so_=l_[0].from_socket if l_ else None;b_.inputs['Roughness'].default_value=.85;b_.inputs['Metallic'].default_value=0
            t=N_.new('ShaderNodeTexImage');t.image=bpy.data.images.load(S+'/src/handpainted-style-textures-3_0/hp_01.png',check_existing=True);t.projection='BOX';t.projection_blend=.2;g=N_.new('ShaderNodeNewGeometry');v=N_.new('ShaderNodeVectorMath');v.operation='SCALE';v.inputs[3].default_value=op.get('maille',.5);L_.new(g.outputs['Position'],v.inputs[0]);L_.new(v.outputs[0],t.inputs[0]);h=N_.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=0;h.inputs['Value'].default_value=1.3;L_.new(t.outputs[0],h.inputs['Color'])
            c_=N_.new('ShaderNodeHueSaturation');c_.inputs['Hue'].default_value,c_.inputs['Saturation'].default_value,c_.inputs['Value'].default_value=op['peint'] if isinstance(op['peint'],list) else (.5,.85,.95)
            if so_:L_.new(so_,c_.inputs['Color'])
            else:c_.inputs['Color'].default_value=b_.inputs['Base Color'].default_value
            x=N_.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='OVERLAY';x.inputs[0].default_value=op.get('grain',.7);L_.new(c_.outputs[0],x.inputs[6]);L_.new(h.outputs[0],x.inputs[7]);L_.new(x.outputs[2],b_.inputs['Base Color'])
        if op.get('feuilles'):
            for o in M_:
                me=o.data;im_=next(x.image for z in me.materials if z for x in z.node_tree.nodes if x.type=='TEX_IMAGE' and x.image and 'hp_' not in x.image.name);px_=np.array(im_.pixels[:]).reshape(im_.size[1],im_.size[0],4);uv_=me.uv_layers[0].data;z=bpy.data.materials.get('Leaves_Palme')
                if not z:z=me.materials[0].copy();z.name='Leaves_Palme'
                k_=len(me.materials);me.materials.append(z)
                for f_ in me.polygons:
                    u_=np.mean([uv_[l_].uv for l_ in f_.loop_indices],0);r_,g_,b_=px_[min(im_.size[1]-1,int(u_[1]%1*im_.size[1])),min(im_.size[0]-1,int(u_[0]%1*im_.size[0]))][:3]
                    if g_>r_+.04:f_.material_index=k_
            if op.get('couronne'): # les palmes en aplats laissent la place à de vraies feuilles découpées (la grande fougère du paquet Nature)
                import bmesh
                mo_,ec_,mont_=op['couronne'];nm=[z.name.startswith('Leaves_Palme') for z in M_[0].data.materials];haut_=[]
                for o,m in PIECES[n]:
                    b=bmesh.new();b.from_mesh(o.data);V_=[f for f in b.faces if nm[f.material_index]];tr_=[m@v.co for f in b.faces if not nm[f.material_index] for v in f.verts];h_=max(p.z for p in tr_);T_=[p for p in tr_ if p.z>h_-.25];haut_.append(sum(T_,Vector())/len(T_));bmesh.ops.delete(b,geom=V_,context='FACES');b.to_mesh(o.data);b.free()
                fo_=[]
                for k_,(r_,e_,i_) in enumerate(((0,1,0),(37,.82,1),(80,.6,2))):
                    for o,m in piece_nature(mo_):
                        d_=o.data.copy();z=d_.materials[0].copy();z.name='Leaves_Palme';d_.materials[0]=z;c_=bpy.data.objects.new(o.name,d_);s.collection.objects.link(c_);fo_.append((c_,Matrix.Translation(haut_[0]+Vector((0,0,mont_+.12*i_)))@Matrix.Rotation(math.radians(r_),4,'Z')@Matrix.Scale(ec_*e_,4)@Matrix.Diagonal((1,1,.8+.5*i_,1))@m))
                PIECES[n]=PIECES[n]+fo_
    if op.get('touffe'): # une touffe d'épis fondue en un seul objet
        import bmesh;bm=bmesh.new();g_=np.random.default_rng(3)
        for i in range(op['touffe']):
            t_=i*2.4;r_=op['rayon']*math.sqrt((i+.5)/op['touffe'])
            for o,m in PIECES[n]:
                me=o.data.copy();me.transform(Matrix.Translation((r_*math.cos(t_),r_*math.sin(t_),0))@Matrix.Rotation(g_.uniform(0,6.28),4,'Z')@Matrix.Rotation(g_.uniform(-.16,.16),4,'X')@Matrix.Scale(g_.uniform(.82,1.12),4)@m);bm.from_mesh(me)
        me=bpy.data.meshes.new(n);bm.to_mesh(me);me.materials.append(PIECES[n][0][0].data.materials[0]);b_=bpy.data.objects.new(n,me);PIECES[n]=[(b_,Matrix())]
        for x in me.materials[0].node_tree.nodes:
            if x.type=='BSDF_PRINCIPLED':
                for l in list(x.inputs['Base Color'].links):me.materials[0].node_tree.links.remove(l)
                x.inputs['Base Color'].default_value=(*lin(op.get('couleur','#e0ad3f')),1);x.inputs['Roughness'].default_value=.8
    if op.get('chateau'): # le kit de château : chaque aplat de sa palette devient une vraie matière peinte
        PIECES[n]=[(o,(o.data.transform(m),Matrix())[1]) for o,m in PIECES[n]] # la pierre se plaque d'après le sens du modèle : on le redresse d'abord
        for o,m in PIECES[n]:
            me=o.data;im_=next((x.image for z in me.materials if z for x in z.node_tree.nodes if x.type=='TEX_IMAGE' and x.image),None);px_=np.array(im_.pixels[:]).reshape(im_.size[1],im_.size[0],4);uv_=me.uv_layers[0].data;ix_=[]
            for f_ in me.polygons:
                u_=np.mean([uv_[l_].uv for l_ in f_.loop_indices],0);r_,g_,b_=px_[min(im_.size[1]-1,int(u_[1]%1*im_.size[1])),min(im_.size[0]-1,int(u_[0]%1*im_.size[0]))][:3];ix_.append(2 if b_>r_+.08 else 1 if r_+g_+b_>2.2 else 0)
            bois_=op.get('bois');me.materials.clear()
            for nm_,tx_,e_,v_,s_ in((('bois_kit','hp_01.png',.5,1.0,1.0) if bois_ else ('mur_kit','brique',.31,op.get('clarte',.92),.7)),('mur_kit_clair','brique',.31,op.get('clarte',.92)*1.12,.6),('ardoise','hp_02.png',.5,1.25,.9)):
                z=bpy.data.materials.get(nm_+str(op.get('clarte','')))
                if not z:
                    z=bpy.data.materials.new(nm_+str(op.get('clarte','')));z.use_nodes=True;b_=z.node_tree.nodes['Principled BSDF'];b_.inputs['Roughness'].default_value=.9;t=z.node_tree.nodes.new('ShaderNodeTexImage')
                    t.image=next(x.image for x in bpy.data.materials['MI_UnevenBrick'].node_tree.nodes if x.type=='TEX_IMAGE' and x.outputs[0].links and x.outputs[0].links[0].to_node.type in('BSDF_PRINCIPLED','MIX','HUE_SAT')) if tx_=='brique' else bpy.data.images.load(S+'/src/handpainted-style-textures-3_0/'+tx_)
                    t.projection='BOX';t.projection_blend=.2;g=z.node_tree.nodes.new('ShaderNodeNewGeometry');v=z.node_tree.nodes.new('ShaderNodeVectorMath');v.operation='SCALE';v.inputs[3].default_value=e_;z.node_tree.links.new(g.outputs['Position'],v.inputs[0]);z.node_tree.links.new(v.outputs[0],t.inputs[0]);h=z.node_tree.nodes.new('ShaderNodeHueSaturation');h.inputs['Value'].default_value=v_;h.inputs['Saturation'].default_value=s_;z.node_tree.links.new(t.outputs[0],h.inputs['Color']);so_=h.outputs[0]
                    if nm_ in('ardoise','bois_kit'):x=z.node_tree.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=.8;z.node_tree.links.new(so_,x.inputs[6]);x.inputs[7].default_value=(*lin('#6f8fc4' if nm_=='ardoise' else '#a8764a'),1);so_=x.outputs[2]
                    z.node_tree.links.new(so_,b_.inputs['Base Color'])
                me.materials.append(z)
            me.polygons.foreach_set('material_index',ix_)
    if op.get('chalet'): # un chalet de rondins : chaque couleur unie reçoit un grain peint à la main
        for z in{o.data.materials[i] for o in M_ for i in range(len(o.data.materials))}:
            if z.get('grain'):continue
            z['grain']=1;N_,L_=z.node_tree.nodes,z.node_tree.links;b_=N_['Principled BSDF'];t=N_.new('ShaderNodeTexImage');t.image=bpy.data.images.load(S+'/src/handpainted-style-textures-3_0/hp_01.png',check_existing=True);t.projection='BOX';t.projection_blend=.2
            g=N_.new('ShaderNodeNewGeometry');v=N_.new('ShaderNodeVectorMath');v.operation='SCALE';v.inputs[3].default_value=.55;L_.new(g.outputs['Position'],v.inputs[0]);L_.new(v.outputs[0],t.inputs[0]);h=N_.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=0;h.inputs['Value'].default_value=1.35;L_.new(t.outputs[0],h.inputs['Color'])
            x=N_.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='OVERLAY';x.inputs[0].default_value=.15 if 'neige' in z.name else .8;x.inputs[6].default_value=b_.inputs['Base Color'].default_value;L_.new(h.outputs[0],x.inputs[7]);L_.new(x.outputs[2],b_.inputs['Base Color'])
    if op.get('glace'): # le palais : la pierre du kit devient de la glace, plus claire vers le haut
        PIECES[n]=[(o,(o.data.transform(m),Matrix())[1]) for o,m in PIECES[n]];z=bpy.data.materials.get('glace')
        if not z:
            z=bpy.data.materials.new('glace');z.use_nodes=True;N_,L_=z.node_tree.nodes,z.node_tree.links;b_=N_['Principled BSDF'];b_.inputs['Roughness'].default_value=.18;b_.inputs['Specular IOR Level'].default_value=.6
            g=N_.new('ShaderNodeNewGeometry');t=N_.new('ShaderNodeTexImage');t.image=next(x.image for x in bpy.data.materials['MI_UnevenBrick'].node_tree.nodes if x.type=='TEX_IMAGE' and x.outputs[0].links and x.outputs[0].links[0].to_node.type in('BSDF_PRINCIPLED','MIX','HUE_SAT'));t.projection='BOX';t.projection_blend=.2
            v=N_.new('ShaderNodeVectorMath');v.operation='SCALE';v.inputs[3].default_value=.26;L_.new(g.outputs['Position'],v.inputs[0]);L_.new(v.outputs[0],t.inputs[0]);h=N_.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=0;h.inputs['Value'].default_value=1.15;L_.new(t.outputs[0],h.inputs['Color'])
            no_=N_.new('ShaderNodeTexNoise');no_.inputs['Scale'].default_value=.55;no_.inputs['Detail'].default_value=2;L_.new(g.outputs['Position'],no_.inputs['Vector']);r_=N_.new('ShaderNodeValToRGB');L_.new(no_.outputs[0],r_.inputs[0]);e_=r_.color_ramp.elements;e_[0].position=.34;e_[0].color=(*lin('#5fa6dc'),1);e_[1].position=.66;e_[1].color=(*lin('#bfe6fa'),1)
            x=N_.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='OVERLAY';x.inputs[0].default_value=.62;L_.new(r_.outputs[0],x.inputs[6]);L_.new(h.outputs[0],x.inputs[7]);lw=N_.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.3;y=N_.new('ShaderNodeMix');y.data_type='RGBA';L_.new(lw.outputs['Facing'],y.inputs[0]);L_.new(x.outputs[2],y.inputs[6]);y.inputs[7].default_value=(*lin('#eaf8ff'),1);L_.new(y.outputs[2],b_.inputs['Base Color'])
            b_.inputs['Emission Color'].default_value=(*lin('#5fb4ee'),1);b_.inputs['Emission Strength'].default_value=.1
        for o,m in PIECES[n]:o.data.materials.clear();o.data.materials.append(z)
    if op.get('pierre'): # la couleur unie du modèle devient une vraie pierre peinte ; ce qui est bleu devient de l'eau
        for o,m in PIECES[n]:
            me=o.data;bleu=[(lambda c:c[2]-c[0]>.25)(next(x for x in z.node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value) for z in me.materials];print('FONTAINE',[(z.name,b) for z,b in zip(me.materials,bleu)]);ix_=[f_.material_index for f_ in me.polygons];me.materials.clear()
            for nm_,co in(('pierre',None),('eau_fontaine','#3f9fc8')):
                z=bpy.data.materials.new(nm_);z.use_nodes=True;b_=z.node_tree.nodes['Principled BSDF'];b_.inputs['Roughness'].default_value=.12 if co else .9
                if co:b_.inputs['Base Color'].default_value=(*lin(co),1)
                else:
                    t=z.node_tree.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(S+'/src/handpainted-style-textures-3_0/hp_01.png');t.projection='BOX';t.projection_blend=.3;g=z.node_tree.nodes.new('ShaderNodeNewGeometry');v=z.node_tree.nodes.new('ShaderNodeVectorMath');v.operation='SCALE';v.inputs[3].default_value=.42;z.node_tree.links.new(g.outputs['Position'],v.inputs[0]);z.node_tree.links.new(v.outputs[0],t.inputs[0]);h=z.node_tree.nodes.new('ShaderNodeHueSaturation');h.inputs['Value'].default_value=1.7;h.inputs['Saturation'].default_value=.8;z.node_tree.links.new(t.outputs[0],h.inputs['Color']);z.node_tree.links.new(h.outputs[0],b_.inputs['Base Color'])
                me.materials.append(z)
            for f_,k in zip(me.polygons,ix_):f_.material_index=int(bleu[k])
# Maisons du lieu, montées pièce par pièce d'après leur plan (même écriture que maisons.json ; "ouvert" : une halle sur poteaux).
PLANS={**json.load(open(S+'/ref/terres-d-aube-nouvelle/contenu/maisons.json')),**D.get('plans_maisons',{})}
KIT=S+'/src/medieval_village_megakitstandard/glTF/'
def piece(n):
    if n not in PIECES:
        f=next(p+n+'.gltf' for p in(KIT,S+'/src/fantasy_props_megakitstandard/Exports/glTF/') if os.path.exists(p+n+'.gltf'));av=set(s.objects);bpy.ops.import_scene.gltf(filepath=f);bpy.context.view_layer.update();PIECES[n]=[(c,c.matrix_world.copy()) for c in s.objects if c not in av and c.type=='MESH' and not c.name.startswith('Icosphere')]
    return PIECES[n]
for nom,m in D.get('plans_maisons',{}).items():
    if m.get('monte'):continue # déjà monté (atelier/chalets.py) : on ne garde ici que ses lanternes et sa cheminée
    P_=[];E_=m['etages'];Lx,Lz=len(E_[0]['avant'])*2,len(E_[0]['gauche'])*2
    for i,e in enumerate(E_):
        y=i*3.
        if m.get('ouvert'):
            for u in np.linspace(-1,1,len(e['avant'])//2+1):P_+=[('Corner_Exterior_Wood',u*Lx/2,y,k*Lz/2,0) for k in(-1,1)]
            for u in np.linspace(-1,1,len(e['gauche'])//2+1)[1:-1]:P_+=[('Corner_Exterior_Wood',k*Lx/2,y,u*Lz/2,0) for k in(-1,1)]
            continue
        B_=f"Wall_{e['mur']}_"
        for su,cx,cz,r in((e['avant'],0,Lz/2,0),(e['arriere'],0,-Lz/2,180),(e['droite'],Lx/2,0,90),(e['gauche'],-Lx/2,0,-90)):
            a_=math.radians(r)
            for k,c_ in enumerate(su):
                u=(k-(len(su)-1)/2)*2;x_,z_=cx+math.cos(a_)*u,cz-math.sin(a_)*u;q=lambda n,dx=0:P_.append((n,x_+math.cos(a_)*dx,y,z_-math.sin(a_)*dx,r))
                if c_=='p':q(B_+'Door_Round');q('DoorFrame_Round_WoodDark');q('Door_1_Round',-.51)
                elif c_=='F':q(B_+'Window_Wide_Round');q('Window_Wide_Round1');q('WindowShutters_Wide_Round_Open')
                elif c_=='f':q(B_+'Window_Thin_Round');q('Window_Thin_Round1')
                elif c_ in'db':q(B_+('Straight_L' if c_=='d' else 'Straight_R') if e['mur']=='Plaster' else B_+'Straight')
                else:q(B_+('Straight_Base' if e['mur']=='Plaster' else 'Straight'))
        P_+=[('Corner_Exterior_Wood',a*Lx/2,y,b_*Lz/2,0) for a in(-1,1) for b_ in(-1,1)]
    h_=len(E_)*3;P_.append((m['toit'],0,h_,0,0))
    if m.get('pignon'):P_+=[(m['pignon'],0,h_,Lz/2,0),(m['pignon'],0,h_,-Lz/2,180)]
    P_+=[tuple(q) for q in m.get('plus',[])];PIECES[nom]=[(o,Matrix.Translation((x,-z,y))@Matrix.Rotation(math.radians(r),4,'Z')@mt) for n,x,y,z,r in P_ for o,mt in list(piece(n))]
for n in sorted({q[0] for q in D['objets']}|({AR['tapis']['modele']} if 'tapis' in AR else set())):
    if n in PIECES or not os.path.exists(PROPS+n+'.gltf'):continue
    av=set(s.objects);bpy.ops.import_scene.gltf(filepath=PROPS+n+'.gltf');PIECES[n]=[(c,c.matrix_world.copy()) for c in s.objects if c not in av and c.type=='MESH' and not c.name.startswith('Icosphere')]
for o in list(s.objects):
    for c in o.users_collection:c.objects.unlink(o)
PROPS_DITS={q[0] for q in D['objets']};CAT={'sol':1,'eau':2,'feuille':3,'herbe':4,'dur':5,'haute':6}
PERCE=D.get('percees',[]) # sentier ouvert après coup : les plantes tirées au sort restent les mêmes, on retire seulement celles qui le gênent
def perce(x,y,mg=0):
    for q in PERCE:
        for a,b in zip(q['points'],q['points'][1:]):
            vx,vy=b[0]-a[0],b[1]-a[1];t=min(1,max(0,((x-a[0])*vx+(y-a[1])*vy)/(vx*vx+vy*vy)))
            if math.hypot(x-a[0]-t*vx,y-a[1]-t*vy)<q['largeur']+mg:return True
    return False
def poser(nom,x,y,r=0,e=1,z=0,cat=None):
    if PERCE and nom not in PROPS_DITS and nom not in ('Lantern_Wall','Fence_Straight','Corner_Exterior_Wood') and perce(x,y,1.7 if any(k in nom for k in('Pine','Tree')) else .5):return
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(r),4,'Z')@Matrix.Scale(e,4)
    for o,m in (PIECES.get(nom) or piece(nom)):
        n=bpy.data.objects.new(nom,o.data);n.matrix_world=M@m;s.collection.objects.link(n)
        mat=' '.join(z.name for z in o.data.materials if z) if nom.startswith('Palmier') else o.data.materials[0].name if o.data.materials else ''
        n.pass_index=CAT[cat] if cat else (3 if any(k in mat for k in('Leaves','Vine')) else 4 if any(k in mat for k in('Grass','Flower')) else 5)
# --- matières ---
def noeuds(m): return m.node_tree.nodes,m.node_tree.links
for m in bpy.data.materials:
    if not m.use_nodes: continue
    N,L=noeuds(m);b=next((n for n in N if n.type=='BSDF_PRINCIPLED'),None)
    if not b: continue
    if 'WindowGlass' in m.name:
        for l in list(b.inputs['Base Color'].links)+list(b.inputs['Normal'].links):L.remove(l)
        b.inputs['Base Color'].default_value=(*lin('#26365c'),1);b.inputs['Emission Color'].default_value=(*lin('#ffb257'),1);b.inputs['Emission Strength'].default_value=A['fenetres'];b.inputs['Roughness'].default_value=.2
    b.inputs['Specular IOR Level'].default_value=.3
    if any(k in m.name for k in('Leaves','Grass','Vine','Flowers')):
        lien=b.inputs['Base Color'].links;src_c=lien[0].from_socket if lien else None
        info=N.new('ShaderNodeObjectInfo');hs=N.new('ShaderNodeHueSaturation')
        mr=N.new('ShaderNodeMapRange');L.new(info.outputs['Random'],mr.inputs[0]);herbe='Grass' in m.name
        d=.018 if not 'Twisted' in m.name else 0
        mr.inputs[3].default_value=.5-d;mr.inputs[4].default_value=.5+d;L.new(mr.outputs[0],hs.inputs['Hue'])
        mv=N.new('ShaderNodeMapRange');L.new(info.outputs['Random'],mv.inputs[0]);mv.inputs[3].default_value=.9;mv.inputs[4].default_value=1.2;L.new(mv.outputs[0],hs.inputs['Value'])
        tv=next((v for k,v in D['teintes'].items() if k!='_lisez-moi' and k in m.name),[0,1,1.2]);hs.inputs['Saturation'].default_value=tv[1];mr.inputs[3].default_value+=tv[0];mr.inputs[4].default_value+=tv[0];mv.inputs[3].default_value=tv[2]*.88;mv.inputs[4].default_value=tv[2]*1.14
        if src_c: L.new(src_c,hs.inputs['Color'])
        L.new(hs.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.8
        # La lumière traverse un peu les feuilles.
        t=N.new('ShaderNodeBsdfTranslucent');L.new(hs.outputs[0],t.inputs[0]);mx=N.new('ShaderNodeMixShader');mx.inputs[0].default_value=.42
        # Un soupçon de clarté propre : le creux des couronnes reste vert au lieu de tourner au noir.
        ec=N.new('ShaderNodeEmission');L.new(hs.outputs[0],ec.inputs[0]);ec.inputs[1].default_value=A['feuilles'];som=N.new('ShaderNodeAddShader');L.new(mx.outputs[0],som.inputs[0]);L.new(ec.outputs[0],som.inputs[1])
        out=next(n for n in N if n.type=='OUTPUT_MATERIAL');al=b.inputs['Alpha'].links
        if al:
            tr=N.new('ShaderNodeBsdfTransparent');m2=N.new('ShaderNodeMixShader');th=N.new('ShaderNodeMath');th.operation='GREATER_THAN';th.inputs[1].default_value=.45;L.new(al[0].from_socket,th.inputs[0]);sa=al[0].from_socket;L.remove(al[0]);b.inputs['Alpha'].default_value=1
            L.new(b.outputs[0],mx.inputs[1]);L.new(t.outputs[0],mx.inputs[2]);L.new(th.outputs[0],m2.inputs[0]);L.new(tr.outputs[0],m2.inputs[1]);L.new(som.outputs[0],m2.inputs[2]);L.new(m2.outputs[0],out.inputs[0])
        else: L.new(b.outputs[0],mx.inputs[1]);L.new(t.outputs[0],mx.inputs[2]);L.new(som.outputs[0],out.inputs[0])
if D.get('neige'): # la neige se pose sur tout ce qui regarde le ciel
    NE=D['neige']
    for m in bpy.data.materials:
        if not m.use_nodes or 'WindowGlass' in m.name or 'eau' in m.name:continue
        N,L=noeuds(m);b=next((n for n in N if n.type=='BSDF_PRINCIPLED'),None)
        if not b:continue
        l=b.inputs['Base Color'].links;so=l[0].from_socket if l else None;feuille=any(k in m.name for k in('Leaves','Vine'));vers=[x.to_socket for x in so.links] if so else [b.inputs['Base Color']]
        g=N.new('ShaderNodeNewGeometry');z=N.new('ShaderNodeSeparateXYZ');L.new(g.outputs['Normal'],z.inputs[0]);no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=3.2;no.inputs['Detail'].default_value=3;L.new(g.outputs['Position'],no.inputs['Vector'])
        ad=N.new('ShaderNodeMath');ad.operation='MULTIPLY_ADD';L.new(no.outputs[0],ad.inputs[0]);ad.inputs[1].default_value=.7;L.new(z.outputs[2],ad.inputs[2]);mr=N.new('ShaderNodeMapRange');L.new(ad.outputs[0],mr.inputs[0]);mr.inputs[1].default_value,mr.inputs[2].default_value=NE['feuilles'] if feuille else NE['objets'];mr.inputs[4].default_value=NE.get('force',.95)
        fo=mr.outputs[0]
        if AR.get('sans_neige'): # une table à l'abri : pas de neige à moins de r mètres de ce point
            X_,Y_,Z_,r_=AR['sans_neige'];dv=N.new('ShaderNodeVectorMath');dv.operation='DISTANCE';L.new(g.outputs['Position'],dv.inputs[0]);dv.inputs[1].default_value=(X_,Y_,Z_);gt=N.new('ShaderNodeMath');gt.operation='GREATER_THAN';L.new(dv.outputs['Value'],gt.inputs[0]);gt.inputs[1].default_value=r_;mu=N.new('ShaderNodeMath');mu.operation='MULTIPLY';L.new(fo,mu.inputs[0]);L.new(gt.outputs[0],mu.inputs[1]);fo=mu.outputs[0]
        x=N.new('ShaderNodeMix');x.data_type='RGBA';L.new(fo,x.inputs[0]);x.inputs[7].default_value=(*lin(NE['couleur']),1)
        if so:L.new(so,x.inputs[6])
        else:x.inputs[6].default_value=b.inputs['Base Color'].default_value
        for v in vers:L.new(x.outputs[2],v)
# --- cartes du sol : distance aux chemins, pavés, sable ---
R=20 if ZONE=='village' else 16;BX0,BX1,BY0,BY1=X0-14,X1+14,Y0-14,Y1+16;gx=np.arange(BX0,BX1,1/R);gy=np.arange(BY0,BY1,1/R);GX,GY=np.meshgrid(gx,gy)
def segs(P,X,Y):
    d=np.full(np.shape(X),1e9)
    for a,b in zip(P,P[1:]):
        a,b=np.array(a,float),np.array(b,float);v=b-a;t=np.clip(((X-a[0])*v[0]+(Y-a[1])*v[1])/(v@v),0,1);d=np.minimum(d,np.hypot(X-a[0]-t*v[0],Y-a[1]-t*v[1]))
    return d
def lisse(P,n=8):
    if len(P)<3:return P
    Q=[P[0]]+P+[P[-1]];o=[]
    for i in range(1,len(Q)-2):
        p=[np.array(q,float) for q in Q[i-1:i+3]]
        for k in range(n):
            t=k/n;o.append((.5*((2*p[1])+(p[2]-p[0])*t+(2*p[0]-5*p[1]+4*p[2]-p[3])*t*t+(3*p[1]-p[0]-3*p[2]+p[3])*t**3)).tolist())
    return o+[P[-1]]
CH=[(lisse(c['points']),c['largeur']) for c in D['chemins']];C={**D['cote'],**AR.get('cote',{})};DISQ=D.get('disques') or [{**D['place'],'sol':'pave'},{**D['terrasse'],'sol':'pave'}];RU=[(lisse(c['points']),c['largeur']) for c in D.get('ruisseaux',[])]
def dist_chemin(X,Y):
    d=np.full(np.shape(X),1e9)
    for P,l in CH:d=np.minimum(d,segs(P,X,Y)-l)
    for q in DISQ:d=np.minimum(d,np.hypot(X-q['ou'][0],Y-q['ou'][1])-q['rayon'])
    return d
def cote(Y): return C.get('x',0)+C.get('penche',0)*Y+sum(a*np.sin(Y/l*2*np.pi+p) for a,l,p in C.get('vagues',[]))
def signe(P,X,Y):  # distance à un contour fermé, négative dedans
    d=segs(P+[P[0]],X,Y);dd=np.zeros(np.shape(X),bool)
    for a,b in zip(P,P[1:]+[P[0]]):
        with np.errstate(divide='ignore',invalid='ignore'):dd^=((a[1]>Y)!=(b[1]>Y))&(X<(b[0]-a[0])*(Y-a[1])/((b[1]-a[1]) or 1e-9)+a[0])
    return np.where(dd,-d,d)
if C.get('sec'):  # pas de mer ici
    def dmer(X,Y):return np.full(np.shape(X),-50.)
elif 'terres' in C: # un lac : les terres (la rive, les îles) sont des contours fermés
    _T=[lisse(t+[t[0]],5)[:-1] for t in C['terres']]
    _B=[lisse(t+[t[0]],5)[:-1] for t in C.get('bassins',[])] # des trous d'eau dans les terres
    def dmer(X,Y):return np.max([np.min([signe(t,X,Y) for t in _T],0)]+[-signe(b,X,Y) for b in _B],0)
elif 'points' in C:
    _c=lisse(C['points'],4);_mer=_c+[[BX1+60,_c[-1][1]],[BX1+60,_c[0][1]]]
    def dmer(X,Y):return -signe(_mer,X,Y)  # positif en mer
else:
    def dmer(X,Y):return X-cote(Y)
def druis(X,Y):
    d=np.full(np.shape(X),1e9)
    for P,l in RU:d=np.minimum(d,segs(P,X,Y)-l)
    return d
CAV=D.get('cavites') # une grotte : tout est rocher, sauf les salles et les couloirs
def dcav(X,Y):
    d=np.full(np.shape(X),1e9)
    for q in CAV['salles']:rx,ry=q['rayon'];d=np.minimum(d,(np.hypot((X-q['ou'][0])/rx,(Y-q['ou'][1])/ry)-1)*min(rx,ry))
    for q in CAV['couloirs']:d=np.minimum(d,segs(lisse(q['points']),X,Y)-q['largeur'])
    return d
def dplat(X,Y):
    d=np.full(np.shape(X),1e9)
    for q in D.get('plateaux',[]):d=np.minimum(d,signe(q['points'],X,Y))
    if CAV:d=np.minimum(d,-dcav(X,Y))
    return d
def bruit(sig,g):
    b=gaussian_filter(np.random.default_rng(g).standard_normal(GX.shape),sig*R);return b/b.std()
f=lambda x,a,b:np.clip((x-a)/(b-a),0,1)
dc=dist_chemin(GX,GY);n1,n2,n3=bruit(.35,1),bruit(1.4,2),bruit(4,3);dm=dmer(GX,GY);dr=druis(GX,GY)
dc_=dc
for q in PERCE:dc_=np.minimum(dc_,segs(lisse(q['points']),GX,GY)-q['largeur'])
chemin=1-f(dc_+n1*.16+n2*.12,-.28,.22);pave=np.zeros_like(chemin)
for i_,q in enumerate(DISQ):
    if q['sol']=='pave':pave=np.maximum(pave,1-f(np.hypot(GX-q['ou'][0],GY-q['ou'][1])-q['rayon']+n1*.18+n2*(.2 if i_==0 else .15),-.35,.05))
sable=f(dm+n1*.2+n2*.3,-1.9,-.9) if 'falaise' not in C and not C.get('sans_sable') else np.zeros_like(chemin)
for m in D['massifs']:
    a=math.radians(m['tourne']);w,h=(m['colonnes'])*m['pas'][0],(m['rangees'])*m['pas'][1];u=(GX-m['de'][0])*math.cos(a)+(GY-m['de'][1])*math.sin(a)+m['pas'][0]/2;v=-(GX-m['de'][0])*math.sin(a)+(GY-m['de'][1])*math.cos(a)+m['pas'][1]/2
    dd=np.maximum(np.maximum(-u,u-w),np.maximum(-v,v-h));chemin=np.maximum(chemin,(1-f(dd+n1*.06,-.05,.1))*.98)
def carte(nom,*c):
    im=bpy.data.images.new(nom,len(gx),len(gy),float_buffer=True,is_data=True);a=np.ones((len(gy),len(gx),4),np.float32)
    for i,k in enumerate(c):a[...,i]=k
    im.pixels.foreach_set(a.ravel());im.update();return im
# sous-bois (terre brune et aiguilles) loin du sentier, lit du ruisseau
boisb=f(dc+n2*1.1+n3*.8,1.8,5.)*f(-dm,1.,4) if RU else np.zeros_like(dc);lit=1-f(dr+n1*.1,-.1,.35);M3=carte('masques3',boisb,lit,f(-dplat(GX,GY)+n1*.25+n2*.4,*CAV['nuit']) if CAV else np.zeros_like(dc))
M1=carte('masques',chemin,pave,sable);M2=carte('masques2',f(n2,-1.6,1.6),f(n3,-1.6,1.6),f(dm,-3,9))
def tex(nm,im,ech,proj='uv'):
    N,L=nm.nodes,nm.links;t=N.new('ShaderNodeTexImage');t.image=im;g=N.new('ShaderNodeNewGeometry');v=N.new('ShaderNodeVectorMath');v.operation='MULTIPLY_ADD'
    v.inputs[1].default_value=(1/ech[0],1/ech[1],0);v.inputs[2].default_value=(ech[2],ech[3],0);L.new(g.outputs['Position'],v.inputs[0]);L.new(v.outputs[0],t.inputs[0]);return t
CM=(BX1-BX0,BY1-BY0,-BX0/(BX1-BX0),-BY0/(BY1-BY0))
H=S+'/src/handpainted-style-textures-3_0/';ch=lambda f,data=False:(lambda i:(setattr(i.colorspace_settings,'name','Non-Color' if data else 'sRGB'),i)[1])(bpy.data.images.load(f))
msol=bpy.data.materials.new('sol');msol.use_nodes=True;N,L=noeuds(msol);b=N['Principled BSDF'];nt=msol.node_tree
t1,t2=tex(nt,M1,CM),tex(nt,M2,CM);s1,s2=N.new('ShaderNodeSeparateColor'),N.new('ShaderNodeSeparateColor');L.new(t1.outputs[0],s1.inputs[0]);L.new(t2.outputs[0],s2.inputs[0])
def melange(fac,a,bb,mode='MIX'):
    m=N.new('ShaderNodeMix');m.data_type='RGBA';m.blend_type=mode
    for i,v in((0,fac),(6,a),(7,bb)):
        if hasattr(v,'links'):L.new(v,m.inputs[i])
        else:m.inputs[i].default_value=v if i==0 else (*v,1)
    return m.outputs[2]
def lum(sock,mul):  # texture en gris, centrée sur 1 : elle module une teinte choisie
    h=N.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=0;L.new(sock,h.inputs['Color']);g=N.new('ShaderNodeBrightContrast');L.new(h.outputs[0],g.inputs[0]);g.inputs[1].default_value=mul[0];g.inputs[2].default_value=mul[1];return g.outputs[0]
th,tt=tex(nt,ch(H+'hp_03.png'),(4.5,4.5,0,0)),tex(nt,ch(H+'hp_04.png'),(3.4,3.4,0,0))
h1_,h2_=[lin(c) for c in D.get('sol',{}).get('herbe',['#4f8a34','#86ab3c'])];herbe=melange(s2.outputs[1],h1_,h2_);herbe=melange(s2.outputs[0],herbe,melange(.5,herbe,lin('#5f9a3f') if ZONE=='village' else h2_));herbe=melange(D.get('sol',{}).get('grain',.45),herbe,th.outputs[0],'OVERLAY')
terre=melange(s2.outputs[0],*[lin(c_) for c_ in D.get('sol',{}).get('terre',['#b08a58','#cfae7a'])]);terre=melange(.55,terre,tt.outputs[0],'OVERLAY')
pim=[i for i in bpy.data.images if 'UnevenBrick' in i.name];mb=bpy.data.materials['MI_UnevenBrick'];pim=next(n.image for n in mb.node_tree.nodes if n.type=='TEX_IMAGE' and n.outputs[0].links and n.outputs[0].links[0].to_node.type in('BSDF_PRINCIPLED','MIX','HUE_SAT'))
tp=tex(nt,pim,(3.2,3.2,0,0));pav=melange(.35,tp.outputs[0],lin(D.get('sol',{}).get('pave','#d9c4a0')));pav=melange(.3,pav,melange(s2.outputs[0],lin('#8e8474'),lin('#e2d2b4')),'OVERLAY')
sab=melange(s2.outputs[0],lin('#dcc188'),lin('#efdcae'));sab=melange(.25,sab,tt.outputs[0],'OVERLAY')
t3=tex(nt,M3,CM);s3=N.new('ShaderNodeSeparateColor');L.new(t3.outputs[0],s3.inputs[0])
if RU:
    sb=[lin(c) for c in D['sol']['sous_bois']];sousb=melange(.6,melange(s2.outputs[0],*sb),tt.outputs[0],'OVERLAY');fb=N.new('ShaderNodeMath');fb.operation='MULTIPLY';fb.inputs[1].default_value=.72;L.new(s3.outputs[0],fb.inputs[0]);herbe=melange(fb.outputs[0],herbe,sousb)
c=melange(s1.outputs[0],herbe,terre);c=melange(s1.outputs[1],c,pav);c=melange(s1.outputs[2],c,sab);mouille=N.new('ShaderNodeMapRange');L.new(s2.outputs[2],mouille.inputs[0]);mouille.inputs[1].default_value=.28;mouille.inputs[2].default_value=.36;c=melange(mouille.outputs[0],c,melange(.55,c,lin('#8a7350')))
if RU:c=melange(s3.outputs[1],c,melange(.5,tt.outputs[0],lin('#5b6a52')))
if 'falaise' in C or 'plateaux' in D or CAV:  # roche peinte sur tout ce qui est en pente
    geo_=N.new('ShaderNodeNewGeometry');sn=N.new('ShaderNodeSeparateXYZ');L.new(geo_.outputs['Normal'],sn.inputs[0]);rr=N.new('ShaderNodeMapRange');L.new(sn.outputs[2],rr.inputs[0]);rr.inputs[1].default_value=.82;rr.inputs[2].default_value=.6
    def boite(im,e):
        t=N.new('ShaderNodeTexImage');t.image=im;t.projection='BOX';t.projection_blend=.3;v=N.new('ShaderNodeVectorMath');v.operation='SCALE';v.inputs[3].default_value=1/e;L.new(geo_.outputs['Position'],v.inputs[0]);L.new(v.outputs[0],t.inputs[0]);return t
    r1,r2=boite(ch(H+'hp_01.png'),4.2),boite(ch(H+'hp_02.png'),5.4);roche=melange(s2.outputs[0],r1.outputs[0],r2.outputs[0]);roche=melange(D.get('sol',{}).get('roche_force',.35),roche,lin(D.get('sol',{}).get('roche','#b9a68c')),D.get('sol',{}).get('roche_mode','OVERLAY'))
    zz=N.new('ShaderNodeSeparateXYZ');L.new(geo_.outputs['Position'],zz.inputs[0]);bas=N.new('ShaderNodeMapRange');L.new(zz.outputs[2],bas.inputs[0]);bas.inputs[1].default_value=C['mer']+1.3;bas.inputs[2].default_value=C['mer']+.1;roche=melange(bas.outputs[0],roche,melange(.6,roche,lin('#3c4a45')))
    c=melange(rr.outputs[0],c,roche)
    if CAV:c=melange(s3.outputs[2],c,lin(CAV['noir']))
SOL_HERBE=(lin('#4f8a34'),lin('#86ab3c'))
L.new(c,b.inputs['Base Color']);b.inputs['Roughness'].default_value=.95;b.inputs['Specular IOR Level'].default_value=.1
# relief peint : hauteur des textures
hh,hp=tex(nt,ch(H+'hp_03_h.png',True),(4.5,4.5,0,0)),tex(nt,ch(H+'hp_04_h.png',True),(3.4,3.4,0,0));hb=lum(tp.outputs[0],(0,.6))
ht=melange(s1.outputs[0],hh.outputs[0],hp.outputs[0]);ht=melange(s1.outputs[1],ht,hb);bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.55;bu.inputs['Distance'].default_value=.12;L.new(ht,bu.inputs['Height']);L.new(bu.outputs[0],b.inputs['Normal'])
mh=bpy.data.materials.new('brins');mh.use_nodes=True;N,L=noeuds(mh);nt=mh.node_tree;b2=N['Principled BSDF'];q2=tex(nt,M2,CM);se=N.new('ShaderNodeSeparateColor');L.new(q2.outputs[0],se.inputs[0])
pied=melange(se.outputs[1],lin('#4c8632') if ZONE=='village' else h1_,lin('#7fa63a') if ZONE=='village' else h2_);bout=melange(se.outputs[1],*[lin(c_) for c_ in D.get('sol',{}).get('bout',['#7fbf4a','#c0d65c'])]);ge=N.new('ShaderNodeNewGeometry');sx=N.new('ShaderNodeSeparateXYZ');L.new(ge.outputs['Position'],sx.inputs[0]);mz=N.new('ShaderNodeMapRange');L.new(sx.outputs[2],mz.inputs[0]);mz.inputs[1].default_value=.02;mz.inputs[2].default_value=.36 if ZONE=='village' else .62
oi=N.new('ShaderNodeObjectInfo');hv=N.new('ShaderNodeHueSaturation');L.new(melange(mz.outputs[0],pied,bout),hv.inputs['Color']);ma=N.new('ShaderNodeMapRange');L.new(oi.outputs['Random'],ma.inputs[0]);ma.inputs[3].default_value=1.2;ma.inputs[4].default_value=1.6;L.new(ma.outputs[0],hv.inputs['Value']);L.new(hv.outputs[0],b2.inputs['Base Color']);b2.inputs['Roughness'].default_value=.9;b2.inputs['Specular IOR Level'].default_value=.05
tl=N.new('ShaderNodeBsdfTranslucent');L.new(hv.outputs[0],tl.inputs[0]);mk=N.new('ShaderNodeMixShader');mk.inputs[0].default_value=.4;L.new(b2.outputs[0],mk.inputs[1]);L.new(tl.outputs[0],mk.inputs[2]);L.new(mk.outputs[0],next(n for n in N if n.type=='OUTPUT_MATERIAL').inputs[0])
_g=lambda d,a,b:(lambda t:t*t*(3-2*t))(np.clip((d-a)/(b-a),0,1))
if CAV: # la roche monte haut au nord d'une salle, et reste basse au sud : elle ne cache jamais le sol
    _dc=dcav(GX,GY);_vide=_dc<.2;_n=np.full(_vide.shape,99.);_k=np.full(_vide.shape[1],99.)
    for _j in range(len(gy)-1,-1,-1):_k=np.where(_vide[_j],0,_k+1/R);_n[_j]=_k
    HC=gaussian_filter(np.where(_vide,np.nan_to_num(CAV['bas']),np.clip(CAV['bas']+(_n-.4)*CAV.get('monte',.8),CAV['bas'],CAV['haut'])),.3*R)*(1+.09*n2*(_dc>.2))
    from scipy.ndimage import map_coordinates
def ondule(x,y):return .34*np.sin(x*1.7+y*.6)+.24*np.sin(y*2.3-x*.9+1)+.16*np.sin(x*4.1+y*3.3)  # bords de roche irréguliers
def hauteur(x,y):
    if 'falaise' in C:z=-C['falaise']*(.55*_g(dmer(x,y)+ondule(x,y),-.3,.35)+.45*_g(dmer(x,y)+ondule(x*.8,y*.8),.5,1.5))
    else:d=dmer(x,y);z=np.where(d>-1.2,-(d+1.2)*C['pente'],0.)
    if RU:z=z-.62*(1-_g(druis(x,y),-.45,.3))*(1-_g(dmer(x,y),-.6,0))
    for q in D.get('plateaux',[]):d=signe(q['points'],x,y)+ondule(x,y)*.8;z=z+q['hauteur']*(.6*(1-_g(d,-.35,.15))+.4*(1-_g(d,-1.5,-.8)))
    if CAV:x,y=np.asarray(x,float),np.asarray(y,float);d=-dcav(x,y)+ondule(x,y)*.8;z=z+map_coordinates(HC,[((y-BY0)*R).ravel(),((x-BX0)*R).ravel()],order=1,mode='nearest').reshape(np.shape(x))*(.62*(1-_g(d,-.35,.15))+.38*(1-_g(d,-1.3,-.6)))
    return z
def grille(nom,x0,x1,y0,y1,p,fz):
    xs,ys=np.arange(x0,x1+p,p),np.arange(y0,y1+p,p);X,Y=np.meshgrid(xs,ys);V=np.stack([X,Y,fz(X,Y)],-1).reshape(-1,3);w=len(xs);i=np.arange(len(V)).reshape(X.shape)[:-1,:-1].ravel()
    me=bpy.data.meshes.new(nom);me.from_pydata(V.tolist(),[],np.stack([i,i+1,i+w+1,i+w],1).tolist());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o=bpy.data.objects.new(nom,me);s.collection.objects.link(o);return o
o=grille('sol',BX0,BX1,BY0,BY1,.5 if ZONE=='village' else .2,hauteur);o.data.materials.append(msol);o.pass_index=1
# --- mer ---
mm=bpy.data.materials.new('mer');mm.use_nodes=True;N,L=noeuds(mm);nt=mm.node_tree;b=N['Principled BSDF'];t2=tex(nt,M2,CM);sp=N.new('ShaderNodeSeparateColor');L.new(t2.outputs[0],sp.inputs[0]);r=N.new('ShaderNodeValToRGB');L.new(sp.outputs[2],r.inputs[0]);e=r.color_ramp.elements
e[0].position=.36;e[0].color=(*lin('#8fe0cf'),1);e[1].position=1;e[1].color=(*lin('#1d62a3'),1);q=e.new(.52);q.color=(*lin('#3fb3c4'),1);q=e.new(.72);q.color=(*lin('#2787bb'),1)
L.new(r.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.28;b.inputs['Specular IOR Level'].default_value=.35
g=N.new('ShaderNodeNewGeometry');no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=.9;no.inputs['Detail'].default_value=3;mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,2.2,1);L.new(g.outputs['Position'],mp.inputs[0]);L.new(mp.outputs[0],no.inputs['Vector']);bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.35;bu.inputs['Distance'].default_value=.4;L.new(no.outputs[0],bu.inputs['Height']);L.new(bu.outputs[0],b.inputs['Normal'])
tr=N.new('ShaderNodeBsdfTransparent');mx=N.new('ShaderNodeMixShader');al=N.new('ShaderNodeMapRange');L.new(sp.outputs[2],al.inputs[0]);al.inputs[1].default_value=.36;al.inputs[2].default_value=.6;al.inputs[3].default_value=.45;al.inputs[4].default_value=1
L.new(al.outputs[0],mx.inputs[0]);L.new(tr.outputs[0],mx.inputs[1]);L.new(b.outputs[0],mx.inputs[2]);L.new(mx.outputs[0],next(n for n in N if n.type=='OUTPUT_MATERIAL').inputs[0])
o=grille('mer',C['x']-3 if 'x' in C else BX0 if 'terres' in C else BX1+500 if C.get('sec') else min(q[0] for q in C['points'])-3,BX1+(520 if C.get('sec') else 0),BY0,BY1+12,2,lambda x,y:np.full(x.shape,C['mer']));o.data.materials.append(mm);o.pass_index=2;o.visible_shadow=False
if AR.get('au_large'):
    for q in mm.node_tree.nodes:
        if q.type=='TEX_IMAGE' and q.image in(M1,M2):q.extension='EXTEND'
    bpy.data.objects.remove(o);o=grille('mer',BX0-700,BX1,BY0-500,BY1+700,4,lambda x,y:np.full(x.shape,C['mer']));o.data.materials.append(mm);o.pass_index=2;o.visible_shadow=False # la mer continue jusqu'à l'horizon
if AR.get('plafond'): # la voûte de la grotte, avec ses pointes de pierre
    q=AR['plafond'];rv=np.random.default_rng(q.get('graine',3));x0,x1,y0,y1=q['zone'];PS=[(rv.uniform(x0,x1),rv.uniform(y0,y1),rv.uniform(.5,1.9),rv.uniform(.16,.42)) for _ in range(q.get('pointes',60))]
    def voute(x,y):
        z=q['z']-.45*np.sin(x*.8+y*.5)*np.sin(y*.7-x*.3+1)-.4*ondule(x*1.3,y*1.3)
        for a_,b_,h_,r_ in PS:z=z-h_*np.exp(-(np.hypot(x-a_,y-b_)/r_)**1.25)
        return z
    o=grille('voute',x0,x1,y0,y1,.07,voute);mv=bpy.data.materials.new('voute');mv.use_nodes=True;N,L=noeuds(mv);b=N['Principled BSDF'];nv=N.new('ShaderNodeTexNoise');nv.inputs['Scale'].default_value=1.4;nv.inputs['Detail'].default_value=6;gv=N.new('ShaderNodeNewGeometry');L.new(gv.outputs['Position'],nv.inputs['Vector']);L.new(melange(nv.outputs[0],lin('#4d466b'),lin('#8a7fa3')),b.inputs['Base Color']);b.inputs['Roughness'].default_value=.95
    bv=N.new('ShaderNodeBump');bv.inputs['Strength'].default_value=.6;bv.inputs['Distance'].default_value=.15;L.new(nv.outputs[0],bv.inputs['Height']);L.new(bv.outputs[0],b.inputs['Normal']);o.data.materials.append(mv);o.pass_index=1;o.visible_shadow=False;o.visible_diffuse=False
EAUX=[]
for P,l in RU:  # le ruisseau : une nappe d'eau posée dans son lit
    g0=(l+1 if C.get('sec') else 0);x0,x1=min(p[0] for p in P)-g0,max(p[0] for p in P)+g0;y0,y1=min(p[1] for p in P)-2-g0,max(p[1] for p in P)+2+g0;x0,y0=(math.floor(x0*4)/4,math.floor(y0*4)/4) if g0 else (x0,y0);xs,ys=np.arange(max(x0,BX0),x1,.25),np.arange(y0,y1,.25);X,Y=np.meshgrid(xs,ys);w=len(xs);ici=(segs(P,X,Y)<l+.45)&(dmer(X,Y)<-.35);ici&=~np.logical_or.reduce([segs(P_,X,Y)<l_+.45 for P_,l_ in EAUX]) if EAUX else True;EAUX.append((P,l));ok=ici[:-1,:-1].ravel();i=np.arange(X.size).reshape(X.shape)[:-1,:-1].ravel()[ok]
    me=bpy.data.meshes.new('ruisseau');me.from_pydata(np.stack([X,Y,np.full(X.shape,-.2)],-1).reshape(-1,3).tolist(),[],np.stack([i,i+1,i+w+1,i+w],1).tolist());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o=bpy.data.objects.new('ruisseau',me);s.collection.objects.link(o)
    mr_=bpy.data.materials.new('ruisseau');mr_.use_nodes=True;N,L=noeuds(mr_);b=N['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin('#3aa0b4'),1);b.inputs['Roughness'].default_value=.12;b.inputs['Specular IOR Level'].default_value=.5;g_=N.new('ShaderNodeNewGeometry');no_=N.new('ShaderNodeTexNoise');no_.inputs['Scale'].default_value=2.6;L.new(g_.outputs['Position'],no_.inputs['Vector']);bu_=N.new('ShaderNodeBump');bu_.inputs['Strength'].default_value=.3;bu_.inputs['Distance'].default_value=.2;L.new(no_.outputs[0],bu_.inputs['Height']);L.new(bu_.outputs[0],b.inputs['Normal'])
    tr_=N.new('ShaderNodeBsdfTransparent');mx_=N.new('ShaderNodeMixShader');mx_.inputs[0].default_value=.7;L.new(tr_.outputs[0],mx_.inputs[1]);L.new(b.outputs[0],mx_.inputs[2]);L.new(mx_.outputs[0],next(n for n in N if n.type=='OUTPUT_MATERIAL').inputs[0]);me.materials.append(mr_);o.pass_index=2;o.visible_shadow=False
print('sol',time.time()-T0,flush=True)
# --- maisons, objets ---
OBST=[];LAMPES=[];FUMEES=[]  # obstacles : (x,y,r) ; maisons à part
def tourner(x,y,r):a=math.radians(r);return x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a)
def toit_teint(n,t): # la même maison, aux tuiles d'une autre couleur
    k=n+'@'+'_'.join(map(str,t))
    if k not in PIECES:
        L_=[]
        for o,mt in(PIECES.get(n) or piece(n)):
            i=[j for j,z in enumerate(o.data.materials) if z and 'Tile' in z.name]
            if i:
                d=o.data.copy();o2=bpy.data.objects.new(o.name,d)
                for j in i:
                    z=d.materials[j].copy();b=next(x for x in z.node_tree.nodes if x.type=='BSDF_PRINCIPLED');l=b.inputs['Base Color'].links;h=z.node_tree.nodes.new('ShaderNodeHueSaturation')
                    for u,v in zip(('Hue','Saturation','Value'),t):h.inputs[u].default_value=v
                    if l:z.node_tree.links.new(l[0].from_socket,h.inputs['Color']);z.node_tree.links.new(h.outputs[0],b.inputs['Base Color'])
                    d.materials[j]=z
                L_.append((o2,mt))
            else:L_.append((o,mt))
        PIECES[k]=L_
    return k
def pend(a,b,fl,n):a,b=np.array(a,float),np.array(b,float);t=np.linspace(0,1,n+1)[:,None];P=a+(b-a)*t;P[:,2]-=fl*4*(t*(1-t))[:,0];return P
def fil(P,ep,co):
    c=bpy.data.curves.new('fil','CURVE');c.dimensions='3D';c.bevel_depth=ep;q=c.splines.new('POLY');q.points.add(len(P)-1);q.points.foreach_set('co',np.c_[P,np.ones(len(P))].ravel());c.materials.append(uni(co));o=bpy.data.objects.new('fil',c);s.collection.objects.link(o);o.pass_index=5
UNIS={}
def uni(co):
    if co not in UNIS:
        m=bpy.data.materials.new('uni'+co);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(co),1);b.inputs['Roughness'].default_value=.8;UNIS[co]=m
    return UNIS[co]
for a,b,fl in D.get('fils',[]):fil(pend(a,b,fl,14),.03,'#3a3036')
for a,b,fl,cs in D.get('drapeaux',[]): # des fanions de fête, tendus d'un point à l'autre
    n=max(6,int(np.linalg.norm(np.array(a)-np.array(b))/.5));P=pend(a,b,fl,n);fil(P,.018,'#e9dcc0')
    for i in range(n):
        p,q=P[i],P[i+1];m_=(p+q)/2;v=bpy.data.meshes.new('fanion');h=.46;v.from_pydata([(p+(q-p)*.08).tolist(),(p+(q-p)*.92).tolist(),(m_[0]+float(rng.uniform(-.05,.05)),m_[1]-.12,m_[2]-h)],[],[(0,1,2)]);v.materials.append(uni(cs[i%len(cs)]));o=bpy.data.objects.new('fanion',v);s.collection.objects.link(o);o.pass_index=5
for m in D['maisons']:
    x,y=m['ou'];poser(toit_teint(m['modele'],m['toit']) if m.get('toit') else m['modele'],x,y,m['tourne'])
    for q in PLANS[m['modele']]['plus']:
        if q[0]=='Lantern_Wall':dx,dy=tourner(q[1],-(q[3]+.75),m['tourne']);LAMPES.append((x+dx,y+dy,q[2]+.15,1))
        if 'Chimney' in q[0]:dx,dy=tourner(q[1],-q[3],m['tourne']);h=max((mt@Vector(c)).z for o,mt in PIECES[q[0]] for c in o.bound_box) if q[0] in PIECES else 2.2;FUMEES.append((x+dx,y+dy,q[2]+h))
t=D.get('arbre_place')
if t:poser(t['modele'],*t['ou'],t['tourne'],t['echelle']);OBST.append((*t['ou'],t['rayon']))
for q in D['objets']:
    n,x,y,r,e,ra=q[:6];z=q[6] if len(q)>6 else 0;poser(n,x,y,r,e,z+(float(hauteur(x,y)) if z==0 else 0))
    if ra:OBST.append((x,y,ra))
CRIS={};LUEURS=[]
def cristal(coul):
    if coul not in CRIS:
        m=bpy.data.materials.new('cristal');m.use_nodes=True;N,L=noeuds(m);b=N['Principled BSDF'];co=lin(coul);b.inputs['Base Color'].default_value=(*co,1);b.inputs['Roughness'].default_value=.22;b.inputs['Specular IOR Level'].default_value=.6;b.inputs['Emission Color'].default_value=(*co,1)
        g_=N.new('ShaderNodeNewGeometry');lw=N.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.35;oc=N.new('ShaderNodeTexNoise');oc.inputs['Scale'].default_value=2.2;L.new(g_.outputs['Position'],oc.inputs['Vector']);mr=N.new('ShaderNodeMapRange');L.new(oc.outputs[0],mr.inputs[0]);mr.inputs[1].default_value=.3;mr.inputs[2].default_value=.7;mr.inputs[3].default_value=.16*A['cristaux'];mr.inputs[4].default_value=.62*A['cristaux'];L.new(mr.outputs[0],b.inputs['Emission Strength'])
        L.new(melange(lw.outputs['Facing'],co,tuple(min(1,.55+.6*k) for k in co)),b.inputs['Base Color']);CRIS[coul]=m
    return CRIS[coul]
for q in D.get('cristaux',[])+AR.get('cristaux',[])+D.get('fermetures',{}).get(os.environ.get('AVEC',''),{}).get('cristaux',[]): # [modèle, est, nord, tourne, taille, couleur, force de la lueur, encombrement]
    n,x,y,r_,e,co,fo,ra=q[:8];z=q[8] if len(q)>8 else float(hauteur(x,y));M=Matrix.Translation((x,y,z-.06*e))@Matrix.Rotation(math.radians(r_),4,'Z')@Matrix.Scale(e,4)
    for o,m in PIECES[n]:
        d_=o.data.copy();d_.materials.clear();d_.materials.append(cristal(co));w_=bpy.data.objects.new('cristal',d_);w_.matrix_world=M@m;s.collection.objects.link(w_);w_.pass_index=5
    if fo:LUEURS.append((x,y-.5*e,z+.75*e,co,fo))
    if ra:OBST.append((x,y,ra))
for a,b,n,*zz in D.get('rails',[]): # une voie droite : le même tronçon répété ; un quatrième nombre fixe la hauteur (sur un pont)
    a,b=np.array(a,float),np.array(b,float);P_=np.array([m@Vector(c) for o,m in PIECES[n] for c in o.bound_box]);lo_=P_[:,1].max()-P_[:,1].min();l=np.hypot(*(b-a));k_=max(1,round(l/lo_));r_=math.degrees(math.atan2(*(b-a)[::-1]))-90
    for i in range(k_):
        q=a+(b-a)*(i+.5)/k_;M=Matrix.Translation((*q,(zz[0] if zz else float(hauteur(*q))+.02)))@Matrix.Rotation(math.radians(r_),4,'Z')@Matrix.Diagonal((1,l/k_/lo_,1,1))
        for o,m in PIECES[n]:w_=bpy.data.objects.new('rail',o.data);w_.matrix_world=M@m;s.collection.objects.link(w_);w_.pass_index=1
for q in [q for i,q in enumerate(D.get('remparts',[])) if i not in AR.get('sans_remparts',[])]: # {de, a, modele, demi} : le tronçon regarde vers la gauche de sa marche
    a,b,n=np.array(q['de'],float),np.array(q['a'],float),q['modele'];P_=np.array([m@Vector(c) for o,m in PIECES[n] for c in o.bound_box]);lo_=P_[:,1].max()-P_[:,1].min();l=np.hypot(*(b-a));k_=max(1,round(l/lo_));r_=math.degrees(math.atan2(*(b-a)[::-1]))-90
    for i in range(k_):
        w=a+(b-a)*(i+.5)/k_;M=Matrix.Translation((*w,0))@Matrix.Rotation(math.radians(r_),4,'Z')@Matrix.Diagonal((1,l/k_/lo_,1,1))
        for o,m in PIECES[n]:me_=o.data.copy();me_.transform(M@m);w_=bpy.data.objects.new('rempart',me_);s.collection.objects.link(w_);w_.pass_index=5
    for t in np.arange(0,l+.01,.5):w=a+(b-a)*min(1,t/l);OBST.append((float(w[0]),float(w[1]),q['demi']))
if 'tapis' in AR: # une étoffe étendue par terre
    q=AR['tapis'];L_=[(o,m) for o,m in PIECES[q['modele']]];P_=np.array([m@Vector(c) for o,m in L_ for c in o.bound_box]);lo_,hi_=P_.min(0),P_.max(0);d_=hi_-lo_;ep=int(np.argmin(d_));lar,lon_=[i for i in range(3) if i!=ep];B_=np.zeros((4,4));B_[0,lar]=q['taille'][0]/d_[lar];B_[1,lon_]=q['taille'][1]/d_[lon_];B_[2,ep]=q.get('relief',1);B_[3,3]=1;B_[:3,3]=-(B_[:3,:3]@((lo_+hi_)/2))
    M=Matrix.Translation((*q['ou'],q['hauteur']))@Matrix.Rotation(math.radians(q['tourne']),4,'Z')@Matrix(B_.tolist())
    for o,m in L_:n=bpy.data.objects.new('tapis',o.data);n.matrix_world=M@m;s.collection.objects.link(n);n.pass_index=5
for q in AR.get('lueurs',[]):LAMPES.append(tuple(q))
for a,b in D['clotures']:
    a,b=np.array(a),np.array(b);l=np.hypot(*(b-a));n=max(1,round(l/2));r=math.degrees(math.atan2(*(b-a)[::-1]));k=l/n/2
    for i in range(n):
        p=a+(b-a)*(i+.5)/n
        M=Matrix.Translation((*p,0))@Matrix.Rotation(math.radians(r),4,'Z')@Matrix.Diagonal((k,1,1,1))
        for o,mm_ in PIECES['Prop_WoodenFence_Single']:
            z=bpy.data.objects.new('cloture',o.data);z.matrix_world=M@mm_;s.collection.objects.link(z);z.pass_index=5
p=D.get('ponton')
if p:
  z=p['hauteur']
  for i,x in enumerate(np.arange(p['de'][0]+1,p['a'][0],2)):
    poser('Floor_WoodDark',x,p['de'][1],0,1,z)
    for sy in(-.95,.95):poser('Corner_Exterior_Wood',x,p['de'][1]+sy,0,1,z-2.75)
for p in [] if AR.get('sans_planchers') else [p for p in D.get('planchers',[]) if not p.get('invisible')]:  # pont de bois : plancher, puis une rambarde de chaque côté
    a,b=np.array(p['de'],float),np.array(p['a'],float);l=np.hypot(*(b-a));n=max(1,round(l/2));r=math.degrees(math.atan2(*(b-a)[::-1]))
    CA=float(os.environ.get('CASSE','0'));BOUTS=[((l-CA)/4/l,(l-CA)/2/l),(1-(l-CA)/4/l,(l-CA)/2/l)] if CA else [((i+.5)/n,1/n) for i in range(n)]
    for ou_,part_ in BOUTS:
        q=a+(b-a)*ou_;M=Matrix.Translation((*q,p['hauteur']))@Matrix.Rotation(math.radians(r),4,'Z')@Matrix.Diagonal((l*part_/2,p['demi']+.12,1,1))
        for o,mm_ in PIECES['Floor_WoodDark']:z=bpy.data.objects.new('pont',o.data);z.matrix_world=M@mm_;s.collection.objects.link(z);z.pass_index=1
        for c_ in(() if p.get('gradin') else p.get('cotes',(-1,1))):
            u=q+np.array([-math.sin(math.radians(r)),math.cos(math.radians(r))])*c_*(p['demi']+.16);M=Matrix.Translation((*u,p['hauteur']-.1))@Matrix.Rotation(math.radians(r),4,'Z')@Matrix.Diagonal((l*part_/2,1,1,1))
            for o,mm_ in PIECES['Prop_WoodenFence_Single']:z=bpy.data.objects.new('rambarde',o.data);z.matrix_world=M@mm_;s.collection.objects.link(z);z.pass_index=5
for q in D['lanternes']:
    x,y=q[:2];h=q[2] if len(q)>2 else 0;poser('Corner_Exterior_Wood',x,y,0,.85,h-.1);poser('Lantern_Wall',x,y-.1,0,.75,h+1.35);LAMPES.append((x,y-.72,h+1.5,1.25));OBST.append((x,y,.2))
for x,y,z,k in D.get('flammes',[]):LAMPES.append((x,y,z,k)) # un brasero éclaire autour de lui
for m in D['massifs']:
    if m.get('nu'): # terre retournée en sillons, sans fleurs : le jeu les pose lui-même
        px,py=m['pas'];nx,ny=m['colonnes'],m['rangees'];xs=np.linspace(-px*.75,(nx-.25)*px,nx*8);ys=np.linspace(-py*.75,(ny-.25)*py,ny*12);X,Y=np.meshgrid(xs,ys);rb=gaussian_filter(np.random.default_rng(5).standard_normal(X.shape),(1.2,3));rb/=rb.std();bo=np.minimum(np.minimum(X-xs[0],xs[-1]-X),np.minimum(Y-ys[0],ys[-1]-Y));Z=np.clip(bo/.1,-1,1)*.05+.05*np.cos(2*np.pi*Y/py)*np.clip(bo/.12,0,1)+rb*.012+.045
        V_=np.stack([X+m['de'][0],Y+m['de'][1],Z],-1).reshape(-1,3);w=X.shape[1];i=np.arange(len(V_)).reshape(X.shape)[:-1,:-1].ravel();me=bpy.data.meshes.new('labour');me.from_pydata(V_.tolist(),[],np.stack([i,i+1,i+w+1,i+w],1).tolist());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o=bpy.data.objects.new('labour',me);s.collection.objects.link(o);o.pass_index=1
        ml=bpy.data.materials.new('labour');ml.use_nodes=True;N,L=noeuds(ml);nt=ml.node_tree;b=N['Principled BSDF'];tl_=tex(nt,ch(H+'hp_04.png'),(1.7,1.7,0,0));L.new(melange(.7,melange(.35,lin('#7a4c2a'),tl_.outputs[0]),tl_.outputs[0],'OVERLAY'),b.inputs['Base Color']);b.inputs['Roughness'].default_value=.95;me.materials.append(ml);continue
    for i in range(m['colonnes']):
        for j in range(m['rangees']):
            dx,dy=tourner(i*m['pas'][0],j*m['pas'][1],m['tourne']);poser(m['fleur'],m['de'][0]+dx,m['de'][1]+dy,rng.uniform(0,360),m['echelle']*rng.uniform(.88,1.12),0,m.get('cat'))
if D.get('navire') and AR.get('navire',{}) is not None: # un navire entier (navire.py)
    import navire;navire.batir(s,{**D['navire'],**AR.get('navire',{})},PIECES,poser,lin,OBST,LAMPES)
# --- plantes semées ---
def dans_maison(x,y,mg):
    for m in D['maisons']:
        u,v=tourner(x-m['ou'][0],y-m['ou'][1],-m['tourne'])
        if abs(u)<m['demi'][0]+mg and abs(v)<m['demi'][1]+mg:return True
    return False
def masque(x,y,mg):  # une maison cache-t-elle ce point ? ou un arbre cacherait-il une façade ?
    for m in D['maisons']:
        if abs(x-m['ou'][0])<m['demi'][0]+mg and m['ou'][1]-m['demi'][1]-9<y<m['ou'][1]:return True
    return False
V=D['vegetation'];TOUT=[]
def dcr(x,y):return dc[min(len(gy)-1,max(0,int((y-BY0)*R))),min(len(gx)-1,max(0,int((x-BX0)*R)))]
GRE=np.arange(BY0,BY1,1/R);DP=dplat(GX,GY)
def autour_de(M,x,y):return M[min(len(gy)-1,max(0,int((y-BY0)*R))),min(len(gx)-1,max(0,int((x-BX0)*R)))]
def libre(x,y,g,mg):
    if CAV and autour_de(DP,x,y)<.35+g.get('rayon',0):return False # rien ne pousse dans la roche
    if ZONE!='village':
        if autour_de(dr,x,y)<.35+g.get('rayon',0) or -1.7<autour_de(DP,x,y)<g.get('rayon',.1)*1.5+.2 or any(math.hypot(x-a,y-b)<r_+g.get('rayon',0) for a,b,r_ in D['degage'] if g.get('rayon')) or (g.get('rayon') and any(math.hypot(x-h['ou'][0],y-h['ou'][1])<h['rayon']+(1.2 if g.get('recul') else -.6) for h in D['herbes_hautes'])):return False
        # un arbre ne doit pas cacher le sentier, ni les herbes où l'on cherche des Familiers
        if g.get('recul') and autour_de(DP,x,y)>0 and any(autour_de(dc,x+u,y+v)<.4 or any(math.hypot(x+u-h['ou'][0],y+v-h['ou'][1])<h['rayon'] for h in D['herbes_hautes']) or any(math.hypot(x+u-a,y+v-b)<r_-.8 for a,b,r_ in D['degage']) for v in np.arange(1.5,g['recul']+.1,1.5) for u in(-1.2,0,1.2)):return False
    if autour_de(dm,x,y)>(-2.2 if ZONE=='village' else -.9-g.get('rayon',0)) or dcr(x,y)<g['ecart_chemin'] or dans_maison(x,y,mg):return False
    for m in D['massifs']:
        cx,cy=m['de'][0]+m['colonnes']*m['pas'][0]/2,m['de'][1]+m['rangees']*m['pas'][1]/2
        if abs(x-cx)<m['colonnes']*m['pas'][0]/2+.5 and abs(y-cy)<m['rangees']*m['pas'][1]/2+.5:return False
    return all(math.hypot(x-a,y-b)>r+g.get('rayon',.1)+.15 for a,b,r in OBST)
def semer(g,zone,mg):
    E=[];n=0
    for _ in range(g['nombre']*60):
        if n>=g['nombre']:break
        x,y=rng.uniform(BX0+3,BX1),rng.uniform(BY0+3,BY1-2)
        if not zone(x,y) or any(math.hypot(x-a,y-b)<g['ecart_entre'] for a,b in E) or not libre(x,y,g,mg):continue
        E.append((x,y));n+=1;e=rng.uniform(*g['echelle']);poser(g['modeles'][rng.integers(len(g['modeles']))],x,y,rng.uniform(0,360),e,float(hauteur(x,y)) if ZONE!='village' else 0)
        if g.get('rayon'):OBST.append((x,y,g['rayon']*e))
for n,x,y,e in V['isoles']:poser(n,x,y,rng.uniform(0,360),e,float(hauteur(x,y)) if ZONE!='village' else 0);OBST.append((x,y,.5*e))
if ZONE=='village':
    bois=lambda x,y:(x<-20.5 or y>17.5 or y<-15.5) and not(-3<x<5 and y>15)
    semer(V['sapins'],lambda x,y:(y>18.5 or x<-22.5),1.5);semer(V['arbres'],lambda x,y:bois(x,y),2)
    semer(V['rochers'],lambda x,y:not masque(x,y,0),.6)
    semer(V['buissons'],lambda x,y:True,.35);semer(V['fleurs'],lambda x,y:True,.15);semer(V['cailloux'],lambda x,y:True,.2)
else:
    for k in('sapins','arbres','souches','rochers','buissons','champis','fleurs','cailloux'):semer(V[k],lambda x,y:True,.3) if k in V else None
if 'falaise' in V and ZONE!='village':
    g=V['falaise'];P=[np.array(p,float) for p in lisse(C['points'],8)]  # rochers au bord et au pied de la falaise
    for a,b in zip(P,P[1:]):
        for _ in range(max(1,int(np.hypot(*(b-a))/g['pas']))):
            t=rng.random();q=a+(b-a)*t;v=(b-a)/max(1e-6,np.hypot(*(b-a)));nn_=np.array([v[1],-v[0]])
            for dd_,zz_ in((-.05,-.5),(1.0,-3.6),(1.9,C['mer']-.2),(3.2,C['mer']-.5)):
                if rng.random()<{-.5:.5,-3.6:.34}.get(zz_,.8):e=rng.uniform(*g['echelle'])*(.55 if zz_>-1 else 1);w=q+nn_*(dd_+rng.uniform(-.3,.5));poser(g['modeles'][rng.integers(3)],*w,rng.uniform(0,360),e,zz_)
if ZONE!='village':
    g=V.get('falaise') or V['rochers']
    for P,l in RU:
        for a,b in zip(P,P[1:]):
            for _ in range(2):
                q=np.array(a)+(np.array(b)-np.array(a))*rng.random();v=np.array(b)-np.array(a);v=v/max(1e-6,np.hypot(*v));q=q+np.array([-v[1],v[0]])*rng.choice([-1,1])*(l+rng.uniform(-.25,.25))
                if autour_de(dm,*q)<-1.5 and all(float(segs([t['de'],t['a']],np.array([q[0]]),np.array([q[1]]))[0])>t['demi']+.7 for t in D['planchers']):poser(g['modeles'][rng.integers(3)] if rng.random()<.35 else V['cailloux']['modeles'][rng.integers(3)],*q,rng.uniform(0,360),rng.uniform(.18,.4) if 0 else rng.uniform(.22,.5),-.3)
    for x,y in D['champignons']:
        for _ in range(4):e=rng.uniform(.9,1.9);poser('Mushroom_Common',x+rng.uniform(-.45,.45),y+rng.uniform(-.4,.4),rng.uniform(0,360),e)
    for x,y in D['champignons']:LAMPES.append((x,y-.3,.45,-.16))
g=V['herbe'];nb=int(g['densite']*(BX1-BX0)*(BY1-BY0));xs,ys=rng.uniform(BX0,cote(0)+3 if ZONE=='village' else BX1-6,nb),rng.uniform(BY0,BY1,nb);dd=dist_chemin(xs,ys);dmt=dmer(xs,ys);ex=np.minimum(druis(xs,ys)-.15,np.where(dplat(xs,ys)<.4,-1,9) if CAV else np.where(np.abs(dplat(xs,ys)+.8)<1.1,-1,9)) if ZONE!='village' else np.full(nb,9.);dens=np.array([autour_de(boisb,a,b) for a,b in zip(xs,ys)]);tirage=rng.random(nb) if ZONE!='village' else np.ones(nb);bz=np.array([n1[min(len(gy)-1,int((b-BY0)*R)),min(len(gx)-1,int((a-BX0)*R))] for a,b in zip(xs,ys)])
TOUF=[]
for x,y,d,q,dq,xx,ti,de_ in zip(xs,ys,dd,bz,dmt,ex,tirage,dens):
    if xx<0 or ti<de_*.55 or d+q*.2<g['ecart_chemin'] or dq>(-1.7 if ZONE=='village' else -.75)+q*.3 or dans_maison(x,y,-.1):continue
    if any(abs(x-(m['de'][0]+(m['colonnes']-1)*m['pas'][0]/2))<m['colonnes']*m['pas'][0]/2+.1 and abs(y-(m['de'][1]+(m['rangees']-1)*m['pas'][1]/2))<m['rangees']*m['pas'][1]/2+.1 for m in D['massifs']):continue
    TOUF.append((x,y,rng.uniform(0,2*np.pi),rng.uniform(*g['echelle'])*(1 if d>.8 else .75)))
# Les touffes d'herbe sont fondues en 48 objets : des milliers d'objets séparés seraient trop lents.
def fondre(TOUF,modele,cat):
    if not len(TOUF):return # en pleine mer, pas d'herbe
    TOUF=np.array(TOUF)
    for o,m in PIECES[modele]:
        me=o.data;nv,nl,npo=len(me.vertices),len(me.loops),len(me.polygons);co=np.empty(nv*3);me.vertices.foreach_get('co',co);co=co.reshape(-1,3)@np.array(m)[:3,:3].T+np.array(m)[:3,3]
        li=np.empty(nl,int);me.loops.foreach_get('vertex_index',li);ls=np.empty(npo,int);me.polygons.foreach_get('loop_start',ls);uv=np.empty(nl*2);me.uv_layers[0].data.foreach_get('uv',uv)
        for k in range(48):
            T=TOUF[k::48];n=len(T);ca,sa=np.cos(T[:,2]),np.sin(T[:,2]);v=np.empty((n,nv,3))
            v[...,0]=T[:,3,None]*(ca[:,None]*co[:,0]-sa[:,None]*co[:,1])+T[:,0,None];v[...,1]=T[:,3,None]*(sa[:,None]*co[:,0]+ca[:,None]*co[:,1])+T[:,1,None];v[...,2]=T[:,3,None]*co[:,2]+(hauteur(T[:,0],T[:,1])[:,None] if ZONE!='village' else 0)
            w=bpy.data.meshes.new('herbe');w.vertices.add(n*nv);w.vertices.foreach_set('co',v.ravel());w.loops.add(n*nl);w.loops.foreach_set('vertex_index',(li[None]+np.arange(n)[:,None]*nv).ravel());w.polygons.add(n*npo);w.polygons.foreach_set('loop_start',(ls[None]+np.arange(n)[:,None]*nl).ravel())
            w.uv_layers.new().data.foreach_set('uv',np.tile(uv,n));w.materials.append(mh);w.update(calc_edges=True)
            # L'herbe prend la lumière du sol : elle s'y fond au lieu de faire des taches noires.
            w.normals_split_custom_set_from_vertices(np.tile([0,0,1.],(n*nv,1)).tolist())
            z=bpy.data.objects.new('herbe',w);s.collection.objects.link(z);z.pass_index=cat;z.visible_shadow=False
VIDE=AR.get('vide',[]);hors=lambda x,y:all(math.hypot(x-a,y-b)>r_ for a,b,r_ in VIDE) # un décor de duel peut faire place nette
TOUF=[t for t in TOUF if hors(t[0],t[1]) and not perce(t[0],t[1],.1)];fondre(TOUF,g['modele'],4);HAUTES=[]
for h in D.get('herbes_hautes',[]):
    g=V['herbe_haute'];n=int(g['densite']*np.pi*h['rayon']**2);a,q=rng.uniform(0,2*np.pi,n),np.sqrt(rng.random(n))*h['rayon'];bord_=1+.12*np.sin(a*3+h['ou'][0])+.08*np.sin(a*5+1)
    for x,y,e,k in zip(h['ou'][0]+np.cos(a)*q*bord_,h['ou'][1]+np.sin(a)*q*bord_,rng.uniform(*g['echelle'],n),q/h['rayon']):
        if autour_de(dc,x,y)>.25 and autour_de(dr,x,y)>.3 and autour_de(DP,x,y)>.4 and autour_de(dm,x,y)<-1:HAUTES.append((x,y,rng.uniform(0,2*np.pi),e*(1 if k<.8 else .8)))
HAUTES=[t for t in HAUTES if hors(t[0],t[1])]
if HAUTES:fondre(HAUTES,V['herbe_haute']['modele'],6)
print('compose',time.time()-T0,len(TOUF),flush=True)
# LUMIERES_NEON : enseignes, tubes, guirlandes et câbles des lieux de Zénith (mêmes écritures que cinq/ruines.py)
NEO={'cyan':lin('#2fe0ff'),'rose':lin('#ff3fb4'),'violet':lin('#8a5bff'),'bleu':lin('#4f86ff'),'blanc':lin('#cfe0ff')}
def neon(c,f):
    n=f'neon_{c}_{f}';z=bpy.data.materials.get(n)
    if not z:z=bpy.data.materials.new(n);z.use_nodes=True;b=z.node_tree.nodes['Principled BSDF'];k_=NEO.get(c) or lin(c);b.inputs['Base Color'].default_value=(*k_,1);b.inputs['Emission Color'].default_value=(*k_,1);b.inputs['Emission Strength'].default_value=f
    return z
if D.get('enseignes'):FO=bpy.data.fonts.load(S+'/cinq/polices/fredoka-latin-600-normal.ttf')
for t_ in D.get('enseignes',[]): # [texte,x,y,z,taille,couleur,force,rotation]
    c=bpy.data.curves.new('t','FONT');c.body=t_[0];c.font=FO;c.size=t_[4];c.align_x='CENTER';c.align_y='CENTER';c.extrude=.02;c.materials.append(neon(t_[5],t_[6]));o=bpy.data.objects.new('t',c);o.location=t_[1:4];o.rotation_euler=(math.radians(90),0,math.radians(t_[7] if len(t_)>7 else 0));s.collection.objects.link(o);o.pass_index=5
def bloc(q,mat):
    x0,y0,z0,x1,y1,z1=q[:6];me=bpy.data.meshes.new('b');V_=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)];me.from_pydata(V_,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]);me.materials.append(mat);o=bpy.data.objects.new('b',me);s.collection.objects.link(o);o.pass_index=5
for q in D.get('neons',[]):bloc(q,neon(q[6],5))
for q in D.get('fenetres_neon',[]):bloc(q,neon(q[6],1.6))
for q in D.get('panneaux',[]):bloc(q,uni(q[6]))
for a,b,fl,cs in D.get('guirlandes',[]):
    P=pend(a,b,fl,18);fil(P,.018,'#20263e')
    for i,p in enumerate(P[1:-1]):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=6,radius=.085,location=(p[0],p[1],p[2]-.09));o=bpy.context.object;o.data.materials.append(neon(cs[i%len(cs)],7));o.pass_index=5
for a,b,fl,ep in D.get('cables',[]):fil(pend(a,b,fl,16),ep,'#20263e')
for x,y,z,c,f in D.get('lueurs',[]):
    l=bpy.data.lights.new('n','POINT');l.color=NEO.get(c) or lin(c);l.energy=f;l.shadow_soft_size=.3;o=bpy.data.objects.new('n',l);o.location=(x,y,z);s.collection.objects.link(o)
# --- lumières ---
fond(s,lin(A['ciel'][0]),A['ciel'][1]);so=A['soleil'];soleil(s,lin(so[0]),so[1],so[2],so[3],math.radians(so[4]))
if A['lampes']:
    for x,y,z,k in LAMPES:
        l=bpy.data.lights.new('l','POINT');l.color=lin('#ffb055' if k>0 else '#4fe3d0');l.energy=95*abs(k)*A['lampes'];l.shadow_soft_size=.18;o=bpy.data.objects.new('l',l);o.location=(x,y-.1,z+.12);s.collection.objects.link(o)
for x,y,z,co,fo in LUEURS:
    l=bpy.data.lights.new('c','POINT');l.color=lin(co);l.energy=60*fo*A['cristaux'];l.shadow_soft_size=.35;o=bpy.data.objects.new('c',l);o.location=(x,y,z);s.collection.objects.link(o)
s.view_settings.exposure=A['exposition']
# --- ce que le jeu doit savoir : où l'on peut marcher ---
if quoi=='plan':
    p=.25;xs,ys=np.arange(X0,X1,p)+p/2,np.arange(Y0,Y1,p)+p/2;X,Y=np.meshgrid(xs,ys);po=D.get('ponton')
    if ZONE in('village','aurore'):q=D.get('marche') or {'ouest':-21,'sud':-15.4,'nord':17.9};ok=(X-cote(Y)<.8)&(X>q['ouest'])&(Y>q['sud'])&(Y<q['nord']);ok|=(X>po["de"][0]-3)&(X<po['a'][0]-.5)&(abs(Y-po['de'][1])<.72)
    else:
        q=D['marche'];ok=(dmer(X,Y)<-1.)&(X>q['ouest'])&(X<q['est'])&(Y>q['sud'])&(Y<q['nord'])&(druis(X,Y)>.35)&(dplat(X,Y)>.45)
        for t in [t for t in D['planchers'] if not t.get('gradin')]+D.get('passages',[]):
            d_=segs([t['de'],t['a']],X,Y);a_,b_=np.array(t['de'],float),np.array(t['a'],float);l_=np.hypot(*(b_-a_));v_=(b_-a_)/l_;le_=(X-a_[0])*v_[0]+(Y-a_[1])*v_[1];tr_=np.abs((X-a_[0])*v_[1]-(Y-a_[1])*v_[0]);dd_=(tr_<t['demi']+.5)&(le_>0)&(le_<l_);ok=np.where(dd_,(d_<t['demi']-.25)|(ok if t.get('borde') else False),ok) # borde : le plancher longe la terre, on y monte par le côté
    for q in PERCE:ok|=(segs(q['points'],X,Y)<q['largeur']-.1)&(Y<q['nord'])
    for m in D['maisons']:
        a=math.radians(-m['tourne']);u=(X-m['ou'][0])*math.cos(a)-(Y-m['ou'][1])*math.sin(a);v=(X-m['ou'][0])*math.sin(a)+(Y-m['ou'][1])*math.cos(a);ok&=~((abs(u)<m['demi'][0]+.35)&(abs(v)<m['demi'][1]+.45))
    for t in [t for t in D.get('planchers',[]) if t.get('gradin')]:ok&=segs([t['de'],t['a']],X,Y)>t['demi']+.35
    for x,y,r in OBST:ok&=(np.hypot(X-x,Y-y)>r+.22)|(perce(x,y,.5) and not any(abs(x-q[1])+abs(y-q[2])<.01 for q in D['objets']))
    for a,b in D['clotures']:ok&=segs([a,b],X,Y)>.38
    for m in D['massifs']:
        w,h=(m['colonnes']-1)*m['pas'][0],(m['rangees']-1)*m['pas'][1];ok&=~((X>m['de'][0]-.4)&(X<m['de'][0]+w+.4)&(Y>m['de'][1]-.4)&(Y<m['de'][1]+h+.4))
    json.dump({'_lisez-moi':'Fabriqué par outils/decor.py. 1 = on peut marcher. Première ligne = le sud.','pas':p,'origine':[X0,Y0],'angle':45,'lampes':[[round(x,2),round(y,2),round(z,2)] for x,y,z,k in LAMPES if k>0],'champignons':[[round(x,2),round(y,2),round(z,2)] for x,y,z,k in LAMPES if k<0],**({'cristaux':[[round(x,2),round(y,2),round(z,2),co,fo] for x,y,z,co,fo in LUEURS]} if LUEURS else {}),'fumees':[[round(float(k),2) for k in f] for f in FUMEES],'grille':[''.join('1' if k else '0' for k in l) for l in ok]},open(LIEU+'plan.json','w'),ensure_ascii=False,indent=0);print('PLAN',ok.mean());sys.exit()
# --- décor de duel : même village, vu à hauteur d'enfant, en perspective (ARENE=nom de l'arène dans village.json) ---
if os.environ.get('ARENE'):
    if VIDE:
        noms={*(D['vegetation'].get('falaise') or {'modeles':[]})['modeles'],*(m for g in D['vegetation'].values() if isinstance(g,dict) and 'modeles' in g for m in g['modeles'])}
        for o in list(s.objects):
            if o.name.split('.')[0] in noms and not any(abs(o.matrix_world.translation.x-q[1])+abs(o.matrix_world.translation.y-q[2])<.02 for q in AR.get('objets',[])) and not hors(o.matrix_world.translation.x,o.matrix_world.translation.y):bpy.data.objects.remove(o)
        LAMPES=[l for l in LAMPES]
    from arene import photographier;photographier(s,D,A,quoi,os.environ['ARENE'],int(ppm),ech,cote,C,BX1,BY0,BY1,mm,msol,bord);sys.exit()
# --- prise de vue ---
W,HT=round((X1-X0)*ppm),round((Y1-Y0)*ppm*math.sin(ELEV));camera(s,(X0+X1)/2,(Y0+Y1)/2,0,W,HT,ppm)
r=s.render;s.cycles.samples=ech;r.film_transparent=False;r.use_persistent_data=False
if os.environ.get('COUPE'):sys.path.insert(0,S+'/atelier');import coupe;coupe.couper(s)
if bord:r.use_border=True;r.use_crop_to_border=True;r.border_min_x,r.border_min_y,r.border_max_x,r.border_max_y=bord
PRE='' if ZONE=='village' else ZONE+'_';sortie=S+f'/rendu/decor/{PRE}{quoi}_{int(ppm)}'+('_%g_%g'%(bord[0],bord[1]) if bord else '');os.makedirs(S+'/rendu/decor',exist_ok=True)
if os.environ.get('COUPE'):sortie+='_coupe'
if quoi=='donnees':
    v=s.view_layers[0];v.use_pass_position=True;v.use_pass_object_index=True;v.use_pass_material_index=True;[setattr(m,'pass_index',3 if any(k in m.name for k in('Leaves','Vine')) else 0) for m in bpy.data.materials];v.pass_alpha_threshold=.01;s.cycles.use_denoising=False;s.cycles.samples=1;s.cycles.use_adaptive_sampling=False;s.cycles.max_bounces=0;s.cycles.pixel_filter_type='BOX'
    r.image_settings.media_type='MULTI_LAYER_IMAGE' if hasattr(r.image_settings,'media_type') else None;r.image_settings.file_format='OPEN_EXR_MULTILAYER';r.image_settings.color_depth='32';r.filepath=sortie+'.exr'
else:r.image_settings.file_format='PNG';r.image_settings.color_depth='16';r.filepath=sortie+'.png'
import time;t=time.time();print('objets',len(s.objects),W,HT);bpy.ops.render.render(write_still=True);print('RENDU',round(time.time()-t,1),'s',r.filepath)

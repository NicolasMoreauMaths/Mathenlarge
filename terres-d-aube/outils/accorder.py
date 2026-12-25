# Met les monstres du paquet Ultimate Monsters (Quaternius, CC0, quaternius.com) au style de nos Familiers : yeux noirs brillants, peau peinte.
# Employé par persos.py et duellistes.py pour les monstres listés dans monstres.json (modèles attendus dans ${ATELIER}/quat/um/).
import sys,os;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
from mathutils import Vector,Matrix
import bmesh,numpy as np
def accorder(s):
    # Même famille que nos Familiers : grands yeux noirs brillants avec un reflet, et une peau peinte au lieu d'un aplat.
    noir=bpy.data.materials.new('oeil');noir.use_nodes=True;b=noir.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.012,.010,.013,1);b.inputs['Roughness'].default_value=.16
    blanc=bpy.data.materials.new('reflet');blanc.use_nodes=True;b=blanc.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(1,1,1,1);b.inputs['Emission Color'].default_value=(1,1,1,1);b.inputs['Emission Strength'].default_value=.75
    n=0
    for m in [m for m in bpy.data.materials if m.use_nodes and m.name not in('oeil','reflet')]:
        t=m.node_tree;b=next((x for x in t.nodes if x.type=='BSDF_PRINCIPLED'),None);l=b and b.inputs['Base Color'].links
        if not l:continue
        src=l[0].from_socket;c=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(5,5,2.2);t.links.new(c.outputs['Generated'],mp.inputs[0])
        no=t.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=1.6;no.inputs['Detail'].default_value=5;no.inputs['Distortion'].default_value=1.2;t.links.new(mp.outputs[0],no.inputs['Vector'])
        g=t.nodes.new('ShaderNodeValToRGB');g.color_ramp.elements[0].position=.34;g.color_ramp.elements[0].color=(.68,.64,.70,1);g.color_ramp.elements[1].position=.66;g.color_ramp.elements[1].color=(1.0,.98,.94,1);t.links.new(no.outputs[0],g.inputs[0])
        ao=t.nodes.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.22;ao.samples=int(os.environ.get('AO','6'));ga=t.nodes.new('ShaderNodeValToRGB');ga.color_ramp.elements[0].position=.25;ga.color_ramp.elements[0].color=(.36,.28,.38,1);ga.color_ramp.elements[1].position=.85;t.links.new(ao.outputs['AO'],ga.inputs[0])
        x=src
        for q in(g,ga):
            mu=t.nodes.new('ShaderNodeMix');mu.data_type='RGBA';mu.blend_type='MULTIPLY';mu.inputs[0].default_value=1;t.links.new(x,mu.inputs[6]);t.links.new(q.outputs[0],mu.inputs[7]);x=mu.outputs[2]
        hs=t.nodes.new('ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=.94;hs.inputs['Value'].default_value=1.0;t.links.new(x,hs.inputs['Color']);t.links.new(hs.outputs[0],b.inputs['Base Color'])
    for o in [o for o in s.objects if o.type=='MESH']:
        me=o.data;im=next((x.image for sl in o.material_slots if sl.material for x in sl.material.node_tree.nodes if x.type=='TEX_IMAGE'),None)
        if im is None:continue
        W,H=im.size;A=np.array(im.pixels[:]).reshape(H,W,-1);bm=bmesh.new();bm.from_mesh(me);uv=bm.loops.layers.uv.active;df=bm.verts.layers.deform.active
        bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5*max(o.dimensions));bm.verts.ensure_lookup_table()
        def coul(f):u=sum((l[uv].uv for l in f.loops),Vector((0,0)))/len(f.loops);return A[int(u.y%1*H)%H,int(u.x%1*W)%W,:3]
        k=len(me.materials);me.materials.append(noir);me.materials.append(blanc);vu=set();yeux=[]
        for v0 in bm.verts:
            if v0 in vu:continue
            I=[];q=[v0];vu.add(v0)
            while q:
                v=q.pop();I.append(v)
                for e in v.link_edges:
                    w=e.other_vert(v)
                    if w not in vu:vu.add(w);q.append(w)
            if len(I)<20:continue
            fs={f for v in I for f in v.link_faces};C=[(f,coul(f)) for f in fs];cl=[f for f,c in C if c.min()>.45 and c.max()-c.min()<.22];so=[f for f,c in C if c.max()<.2]
            if not so or len(cl)<len(fs)*.4:continue
            P=np.array([v.co for v in I]);ce=(P.max(0)+P.min(0))/2;R=np.linalg.norm(P-ce,axis=1)
            if R.std()/R.mean()>.22:continue
            d=sum((f.calc_center_median() for f in so),Vector())/len(so)-Vector(ce);yeux.append((fs,I,Vector(ce),float(np.median(R)),d.normalized()))
        haut=(o.matrix_world.inverted().to_3x3()@Vector((0,0,1))).normalized()
        for fs,I,ce,R,d in yeux:
            for f in fs:f.material_index=k
            cote=haut.cross(d).normalized()
            for a,bb,tt in((.42,.36,.27),(-.34,-.30,.13)):
                dd=(d+haut*a+cote*bb).normalized();r=bmesh.ops.create_uvsphere(bm,u_segments=12,v_segments=8,radius=R*tt,matrix=Matrix.Translation(ce+dd*R*.90))
                for v in r['verts']:
                    if df is not None:
                        for g_,w_ in min(I,key=lambda z:(z.co-v.co).length)[df].items():v[df][g_]=w_
                    for f in v.link_faces:f.material_index=k+1
            n+=1
        bm.to_mesh(me);bm.free()
        if me.has_custom_normals:
            with bpy.context.temp_override(object=o,active_object=o,selected_objects=[o]):bpy.ops.mesh.customdata_custom_splitnormals_clear()
        for p in me.polygons:p.use_smooth=True
    return n

# Les gestes portent d'autres noms dans ce paquet : on leur donne ceux du jeu.
NOMS={'Punch':'Bite_Front','Headbutt':'Bite_Front','HitReact':'HitRecieve','Flying_Idle':'Flying','Wave':'Dance'}
def fleur():
    """Prend la fleur du modèle de Pousselin (la partie au-dessus de la tête), puis enlève le reste."""
    avant=set(bpy.data.objects);act=set(bpy.data.actions);bpy.ops.import_scene.gltf(filepath=S+'/src/glb/pousselin.glb');neufs=set(bpy.data.objects)-avant
    o=next(x for x in neufs if x.type=='MESH' and x.name.startswith('Cactus'));me=o.data.copy();me.transform(o.matrix_world);b=bmesh.new();b.from_mesh(me);bmesh.ops.remove_doubles(b,verts=b.verts,dist=.01);vu=set();jeter=[]
    for v0 in b.verts:
        if v0 in vu:continue
        I=[];q=[v0];vu.add(v0)
        while q:
            v=q.pop();I.append(v)
            for e in v.link_edges:
                w=e.other_vert(v)
                if w not in vu:vu.add(w);q.append(w)
        if min(v.co.z for v in I)<79:jeter+=I
        else:
            for v in I:v.co.z-=80
    bmesh.ops.delete(b,geom=jeter,context='VERTS');b.to_mesh(me);b.free()
    for x in neufs:bpy.data.objects.remove(x)
    for a in set(bpy.data.actions)-act:bpy.data.actions.remove(a)
    return me
def monstre(s,C,teinter):
    """Charge le monstre, enlève les morceaux en trop, l'accorde au jeu. Renvoie son armature, son échelle et la hauteur de son vol."""
    if C.get('renard'):
        from renard import renard;return renard(s,C,teinter)
    fl=fleur() if C.get('fleur') else None
    bpy.ops.import_scene.gltf(filepath=S+'/quat/um/'+C['modele']+'.gltf');sans=C.get('sans',[])
    for o in list(s.objects):
        if o.name.startswith('Icosphere') or o.name in sans or o.type in('LIGHT','CAMERA'):bpy.data.objects.remove(o)
    M=[o for o in s.objects if o.type=='MESH']
    if 'chapeau' in sans:
        for o in M:
            b=bmesh.new();b.from_mesh(o.data);b.verts.ensure_lookup_table();zs=max(v.co.z for v in b.verts);vu=set()
            for v0 in list(b.verts):
                if v0 in vu:continue
                I=[];q=[v0];vu.add(v0)
                while q:
                    v=q.pop();I.append(v)
                    for e in v.link_edges:
                        w=e.other_vert(v)
                        if w not in vu:vu.add(w);q.append(w)
                if max(v.co.z for v in I)>zs-1.1 and min(v.co.z for v in I)>2.86:
                    for v in I:v.tag=True
            bmesh.ops.delete(b,geom=[v for v in b.verts if v.tag],context='VERTS');b.to_mesh(o.data);b.free()
    if 'gourdin' in sans: # le gourdin du lutin : les morceaux couleur de bois, et le ruban de sa poignée
        for o in M:
            im=next(x.image for sl in o.material_slots for x in sl.material.node_tree.nodes if x.type=='TEX_IMAGE');W,H=im.size;A_=np.array(im.pixels[:]).reshape(H,W,-1);b=bmesh.new();b.from_mesh(o.data);uv=b.loops.layers.uv.active;bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-5);vu=set();L_=[]
            for v0 in list(b.verts):
                if v0 in vu:continue
                I=[];q=[v0];vu.add(v0)
                while q:
                    v=q.pop();I.append(v)
                    for e in v.link_edges:
                        w=e.other_vert(v)
                        if w not in vu:vu.add(w);q.append(w)
                c=np.array([A_[int(l[uv].uv.y%1*H)%H,int(l[uv].uv.x%1*W)%W,:3] for v in I for l in v.link_loops]);bois=np.mean((c[:,0]>c[:,2]*1.5)&(abs(c[:,0]-c[:,1])<.2)&(c[:,2]>.12));P_=np.array([v.co for v in I]);L_.append((I,bois,P_.min(0),P_.max(0)))
            for i,(I,k,a,c) in enumerate(L_):print('MORCEAU',i,len(I),round(float(k),2),a.round(2),c.round(2))
            B_=[q for q in L_ if q[1]>.5 and len(q[0])>30];G_=[]
            for q in L_:
                m_=(q[2]+q[3])/2
                if any(q is z or ((m_>z[2]-.15).all() and (m_<z[3]+.15).all() and len(q[0])<200 and q[1]<.5) for z in B_):G_+=q[0]
            print('GOURDIN',len(G_));bmesh.ops.delete(b,geom=G_,context='VERTS');b.to_mesh(o.data);b.free()
    if 'aureole' in sans:
        for o in M:
            b=bmesh.new();b.from_mesh(o.data);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-4);zs=max(v.co.z for v in b.verts);g={v for v in b.verts if v.co.z>zs-1e-3};n0=0
            while len(g)!=n0:n0=len(g);g|={e.other_vert(v) for v in g for e in v.link_edges}
            print('AUREOLE',len(g));bmesh.ops.delete(b,geom=list(g),context='VERTS') if len(g)<100 else None;b.to_mesh(o.data);b.free()
    if fl: # la fleur de Pousselin, posée sur la tête et attachée à son os
        x,y,z,t=C['fleur'];o=bpy.data.objects.new('Fleur',fl);s.collection.objects.link(o);fl.transform(Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(C.get('penche',0)),4,'X')@Matrix.Scale(t/63,4))
        a=next(q for q in s.objects if q.type=='ARMATURE');a.data.pose_position='REST';bpy.context.view_layer.update();o.vertex_groups.clear();o.parent=a;o.parent_type='BONE';o.parent_bone='Head';bpy.context.view_layer.update();o.matrix_world=Matrix.Identity(4);a.data.pose_position='POSE'
    n=accorder(s)
    if C.get('teintes'):
        for m in bpy.data.materials:
            if m.use_nodes:
                for x in m.node_tree.nodes:
                    if x.type=='TEX_IMAGE':x.image=teinter(x.image,C['teintes'])
    arm=next(o for o in s.objects if o.type=='ARMATURE');A={a.name.split('|')[-1]:a for a in bpy.data.actions};vole='Flying_Idle' in A
    if vole:
        N={**NOMS,'Yes':'Dance'}
        if 'Headbutt' in A:N.pop('Punch')
    else:N=NOMS
    for k,a in A.items():a.name='_'+k
    for k,a in A.items():a.name=N.get(k,k)
    if vole and 'Dance' in bpy.data.actions:j=bpy.data.actions['Dance'].copy();j.name='Jump'
    P=[o.matrix_world@v.co for o in s.objects if o.type=='MESH' for v in o.data.vertices];lo,hi=min(p.z for p in P),max(p.z for p in P);e=C['haut']/(hi-lo)
    print('YEUX',n,'ECHELLE',round(e,3),sorted(a.name for a in bpy.data.actions),flush=True);return arm,e,(.35-lo*e if vole else 0)

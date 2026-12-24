# Met les monstres du paquet Ultimate Monsters (Quaternius, CC0, quaternius.com) au style de nos Familiers : yeux noirs brillants, peau peinte.
# Modèles attendus dans ${ATELIER}/quat/um/{Big,Blob,Flying}/glTF.  python accorder.py <part> <parts> [filtre…]  ->  rendu/um2/
import sys,glob,re;part,parts=int(sys.argv[1]),int(sys.argv[2]);CHOIX=sys.argv[3:];sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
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
        ao=t.nodes.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.22;ao.samples=6;ga=t.nodes.new('ShaderNodeValToRGB');ga.color_ramp.elements[0].position=.25;ga.color_ramp.elements[0].color=(.36,.28,.38,1);ga.color_ramp.elements[1].position=.85;t.links.new(ao.outputs['AO'],ga.inputs[0])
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
OUT=S+'/rendu/um2/';os.makedirs(OUT,exist_ok=True)
L=sorted(glob.glob(S+'/quat/um/*/glTF/*.gltf'))+[S+f'/src/glb/{n}.glb' for n in('braisot','flotin','glandou')]
if CHOIX:L=[f for f in L if any(c in f for c in CHOIX)]
for f in L[part::parts]:
    q=f.split('/');nom=(q[-3]+'_'+q[-1][:-5]) if f.endswith('gltf') else '_'+q[-1][:-4];out=OUT+nom+'.png'
    if os.path.exists(out):continue
    s=neuve();s.cycles.samples=14;bpy.ops.import_scene.gltf(filepath=f)
    for o in list(s.objects):
        if o.name.startswith('Icosphere') or o.type in('LIGHT','CAMERA'):bpy.data.objects.remove(o)
    for m in bpy.data.materials:
        if not m.use_nodes:continue
        for b in m.node_tree.nodes:
            if b.type=='BSDF_PRINCIPLED':
                b.inputs['Roughness'].default_value=.62;b.inputs['Specular IOR Level'].default_value=.25;b.inputs['Subsurface Weight'].default_value=.12;b.inputs['Subsurface Scale'].default_value=.05;b.inputs['Subsurface Radius'].default_value=(1,.4,.25);b.inputs['Metallic'].default_value=0
    arm=next(o for o in s.objects if o.type=='ARMATURE');arm.animation_data_create()
    for t in list(arm.animation_data.nla_tracks):arm.animation_data.nla_tracks.remove(t)
    N=[a.name for a in bpy.data.actions];g=next(x for x in('Idle','Flying_Idle','Flying') if any(n.split('|')[-1]==x for n in N));a=next(a for a in bpy.data.actions if a.name.split('|')[-1]==g);arm.animation_data.action=a;arm.animation_data.action_slot=a.slots[0];s.frame_set(int(a.frame_range[1]*.3))
    for o in s.objects:
        if o.type=='MESH':
            for p in o.data.polygons:p.use_smooth=True
    if f.endswith('gltf'):print('YEUX',nom,accorder(s),flush=True)
    r=arm
    while r.parent:r=r.parent
    piv=bpy.data.objects.new('pivot',None);s.collection.objects.link(piv);r.parent=piv;bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
    P=[]
    for o in s.objects:
        if o.type=='MESH':
            e=o.evaluated_get(dg);me=e.to_mesh();P+=[e.matrix_world@v.co for v in me.vertices];e.to_mesh_clear()
    lo=[min(p[k] for p in P) for k in range(3)];hi=[max(p[k] for p in P) for k in range(3)];h=hi[2]-lo[2];w=max(hi[0]-lo[0],hi[1]-lo[1]);k=1.15/max(h,w*.8);piv.scale=(k,)*3;piv.location=(0,0,-lo[2]*k);piv.rotation_euler[2]=math.radians(35)
    camera(s,0,0,0,560,560,346,z=.6);soleil(s,(1,.93,.82),3.5,-128,48,.25);soleil(s,(.62,.78,1),2.6,58,30,.3);fond(s,(.86,.88,1),.85)
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.threads_mode='FIXED';s.render.threads=1;s.render.filepath=out;bpy.ops.render.render(write_still=True);print('OK',nom,g,flush=True)

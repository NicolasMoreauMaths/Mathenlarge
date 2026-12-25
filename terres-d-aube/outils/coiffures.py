# Coiffures du salon : une tête nue (cheveux d'origine ôtés, crâne refermé) et des cheveux libres (OpenGameArt, CC0) ajustés dessus.
import bpy,json,math,numpy as np
from mathutils import Vector,Matrix
S=__import__('os').environ['ATELIER']
C=json.load(open(S+'/atelier/coiffures.json'))
def teintes(o):
    im=next(x.image for x in o.material_slots[0].material.node_tree.nodes if x.type=='TEX_IMAGE');W,H=im.size;a=np.array(im.pixels[:]).reshape(H,W,4);uv=o.data.uv_layers.active.data;R=[]
    import colorsys
    for f in o.data.polygons:
        u=sum((uv[l].uv for l in f.loop_indices),Vector((0,0)))/len(f.loop_indices);r,g,b=a[min(H-1,int((u.y%1)*H)),min(W-1,int((u.x%1)*W)),:3];h,l,s=colorsys.rgb_to_hls(r,g,b);R.append((h*360,l,s))
    return R
def lire(f,noms=None,ou=None):
    p=S+'/coif/'+f;avant=set(bpy.data.objects)
    if f.endswith('.fbx'):bpy.ops.import_scene.fbx(filepath=p)
    else:
        with bpy.data.libraries.load(p) as(a,b):b.objects=a.objects
        for o in b.objects:
            if o:bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.update();N=[o for o in bpy.data.objects if o not in avant];M=[o for o in N if o.type=='MESH' and (not noms or any(o.name.startswith(n) for n in noms))];d=bpy.context.evaluated_depsgraph_get();V=[];F=[]
    for o in M:
        for m in list(o.modifiers):
            if m.type in('ARMATURE','EDGE_SPLIT'):o.modifiers.remove(m)
    bpy.context.view_layer.update();d=bpy.context.evaluated_depsgraph_get()
    for o in M:
        e=o.evaluated_get(d).to_mesh();k=len(V);V+=[o.matrix_world@v.co for v in e.vertices];F+=[[k+i for i in f.vertices] for f in e.polygons]
    for o in N:bpy.data.objects.remove(o)
    return np.array(V),F
def ilots(b):
    b.faces.ensure_lookup_table();vu=set();R=[]
    for f in b.faces:
        if f.index in vu:continue
        P=[f];vu.add(f.index);k=[]
        while P:
            g=P.pop();k.append(g)
            for e in g.edges:
                for q in e.link_faces:
                    if q.index not in vu:vu.add(q.index);P.append(q)
        R.append(k)
    return R
def adoucir(b,T,I_):
    # Les sourcils du Chevalier, affinés et moins froncés. Chacun est fait de plusieurs couches : elles tournent ensemble.
    s=C.get('_sourcils',{});P={-1:set(),1:set()}
    for I in I_:
        V={v for f in I for v in f.verts};z0,z1=min(v.co.z for v in V),max(v.co.z for v in V)
        if z0>1.6 and z1<1.85 and max(v.co.y for v in V)<-.2 and len(I)<100:P[1 if sum(v.co.x for v in V)>0 else -1]|=V
    for k,V in P.items():
        c=sum((v.co for v in V),Vector())/len(V);R=Matrix.Rotation(math.radians(s.get('tourne',14))*k,3,'Y')
        for v in V:q=R@(v.co-c);q.z*=s.get('fin',.62);q.x*=.92;v.co=c+q+Vector((0,s.get('avance',0),s.get('monte',.015)))
def tete_nue():
    # Tout le visage du Chevalier, sans ses cheveux ; le sommet du crâne vient du Barbare. Les deux suivent le même squelette.
    import bmesh
    k=bpy.data.objects['Knight_Head'];o=bpy.data.objects['Barbarian_Head'];T=teintes(k)
    b=bmesh.new();b.from_mesh(k.data);b.faces.ensure_lookup_table();L=ilots(b);adoucir(b,T,L)
    bmesh.ops.delete(b,geom=[f for I in L if max(v.co.z for g in I for v in g.verts)>2.02 for f in I],context='FACES');b.to_mesh(k.data);b.free()
    b=bmesh.new();b.from_mesh(o.data);L=ilots(b);g=max(L,key=len)
    bmesh.ops.delete(b,geom=[f for J in L for f in J if J is not g or max(v.co.z for v in f.verts)<1.8],context='FACES')
    for v in b.verts:v.co=Vector((0,0,1.7))+(v.co-Vector((0,0,1.7)))*.991
    b.to_mesh(o.data);b.free();return k,o
def tete_origine(piece):
    # Une tête du paquet, telle quelle (le Chevalier perd juste son air fâché).
    import bmesh
    o=bpy.data.objects[piece]
    if piece=='Knight_Head':b=bmesh.new();b.from_mesh(o.data);b.faces.ensure_lookup_table();adoucir(b,None,ilots(b));b.to_mesh(o.data);b.free()
    return o
def cheveux(n,mat=None):
    c=C[n];V,F=lire(c['fichier'],c.get('pieces'))
    if c.get('garde'): # ne garder que les morceaux au-dessus d'une hauteur, ou d'une matière
        pass
    R=Matrix.Rotation(math.radians(c.get('tourne',0)),3,'Z')@Matrix.Rotation(math.radians(c.get('bascule',0)),3,'X');V=(np.array(R)@V.T).T
    tete=V[V[:,2]>np.quantile(V[:,2],c.get('q',0))] if 'q' in c else V
    mn,mx=V.min(0),V.max(0);k=c['large']/(mx[0]-mn[0]);V=(V-np.array([(mn[0]+mx[0])/2,mn[1],mx[2]]))*k*np.array([1,c.get('ey',1),c.get('ez',1)])
    V+=np.array([0,c['devant'],c['haut']]);m=bpy.data.meshes.new(n);m.from_pydata(V.tolist(),[],F);m.validate();m.update();o=bpy.data.objects.new(n,m);bpy.context.scene.collection.objects.link(o)
    for f in m.polygons:f.use_smooth=True
    w=o.modifiers.new('s','WELD');w.merge_threshold=.002
    if c.get('lisse'):x=o.modifiers.new('l','SUBSURF');x.levels=x.render_levels=c['lisse']
    if not mat:mat=bpy.data.materials.new(n);mat.use_nodes=True;p=mat.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(.35,.12,.04,1);p.inputs['Roughness'].default_value=.6
    m.materials.append(mat);return o

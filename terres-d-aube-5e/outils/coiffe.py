# Une tête à soi : visage du paquet, cheveux libres, mèche d'une autre couleur, lunettes relevées sur le front.
import bpy,math,bmesh,numpy as np
from mathutils import Vector,Matrix
from coiffures import tete_nue,cheveux,ilots,S
from couches import poser
def mat(n,c,rug=.5,metal=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=rug;b.inputs['Metallic'].default_value=metal;b.inputs['Specular IOR Level'].default_value=.3;return m
def coiffer(p):
    K=p['coiffe'];k,o=tete_nue();h=cheveux(K['coiffure'],mat('poils',K['couleur'],.55));h.data.materials.append(mat('meche',K['meche'],.5))
    b=bmesh.new();b.from_mesh(h.data);L=ilots(b)
    if K.get('voir'):
        for i,I in enumerate(L):
            V=np.array([v.co for f in I for v in f.verts]);print('ILOT',i,len(I),V.min(0).round(2),V.max(0).round(2))
    b.faces.ensure_lookup_table()
    for k_ in K['meche_faces']:b.faces[k_].material_index=1  # la mèche entière, jusqu'à sa pointe
    b.to_mesh(h.data);b.free();P=[h]
    if K.get('lunettes'):
        g=K['lunettes']
        with bpy.data.libraries.load(S+'/cinq/oga/lun/lunettes.blend') as(a,c):c.objects=[n for n in a.objects if n.startswith('Cylinder')]
        q=c.objects[0];bpy.context.scene.collection.objects.link(q);print('MATIERES',[x.material and x.material.name for x in q.material_slots]);C={'Material.001':((.10,.055,.04),.7,0),'Material.002':((.30,.62,.72),.12,0),'Material.004':((.55,.27,.12),.35,.55),'Material.003':((.85,.60,.18),.3,.6),'Material.005':((.45,.24,.12),.4,.5)}
        for i,s in enumerate(q.material_slots):s.material=mat('l_'+s.material.name,*(list(C.values())[i%5]))
        V=np.array([v.co for v in q.data.vertices]);mn,mx=V.min(0),V.max(0);c0=(mn+mx)/2;ech=g['large']/(mx[0]-mn[0]);R=np.array(Matrix.Rotation(math.radians(g['tourne'][0]),3,'X')@Matrix.Rotation(math.radians(g['tourne'][1]),3,'Z'))
        V=((V-c0)*ech*np.array([1,1,g['plat']]))@R.T+np.array(g['ou']);q.matrix_world=Matrix();q.data.vertices.foreach_set('co',V.ravel());q.data.update();print('LUNETTES',V.min(0).round(2),V.max(0).round(2));P.append(q)
        # la sangle : un bandeau de cuir qui épouse les cheveux
        from mathutils.bvhtree import BVHTree
        arbre=BVHTree.FromPolygons([v.co for v in h.data.vertices],[list(f.vertices) for f in h.data.polygons]);N=72;yc,z,pente,rmax=g['sangle'];vs=[];fs=[];Rm=[]
        for i in range(N):
            t=2*math.pi*i/N;u=Vector((math.cos(t),math.sin(t),0));m=0
            for dz in(-g['haut'],0,g['haut']):
                c0_=Vector((0,yc,z+dz+u.y*.5*-pente));x=arbre.ray_cast(c0_+u*rmax,-u);m=max(m,(x[0]-c0_).length if x[0] else .5)
            Rm.append(m)
        Rm=[max(Rm[(i+k)%N] for k in range(-2,3)) for i in range(N)];Rm=[sum(Rm[(i+k)%N] for k in range(-3,4))/7+.012 for i in range(N)]
        for i in range(N):
            t=2*math.pi*i/N
            for dz,r in((-g['haut'],.018),(g['haut'],.018),(g['haut'],-.06),(-g['haut'],-.06)):vs.append(((Rm[i]+r)*math.cos(t),yc+(Rm[i]+r)*math.sin(t),z+dz-math.sin(t)*.5*pente))
        for i in range(N):
            j=(i+1)%N
            for u in range(4):w=(u+1)%4;fs.append((4*i+u,4*j+u,4*j+w,4*i+w))
        m=bpy.data.meshes.new('sangle');m.from_pydata(vs,[],fs);m.update();e=bpy.data.objects.new('sangle',m);bpy.context.scene.collection.objects.link(e);m.materials.append(mat('cuir',(.13,.06,.035),.65));P.append(e)
    # la nuque, de la couleur des cheveux : rien de creux derrière l'oreille
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,location=(0,0,0));n=bpy.context.object;V=np.array([v.co for v in n.data.vertices])*np.array(K['nuque'][:3])+np.array(K['nuque'][3:]);n.data.vertices.foreach_set('co',V.ravel());n.data.materials.append(mat('nuque',K['couleur'],.55));P.append(n)
    for q in P:poser(q,k)
    for q in(k,o,*P):
        for f in q.data.polygons:f.use_smooth=True
    return k,o,P

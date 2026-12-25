# Ajoute à atelier/decor.py les enseignes, tubes et guirlandes de Zénith (une seule fois).
f='/atelier/atelier/decor.py';t=open(f).read()
if 'LUMIERES_NEON' not in t:
    a="# --- lumières ---\nfond(s,"
    assert t.count(a)==1
    b='''# LUMIERES_NEON : enseignes, tubes, guirlandes et câbles des lieux de Zénith (mêmes écritures que cinq/ruines.py)
NEO={'cyan':lin('#2fe0ff'),'rose':lin('#ff3fb4'),'violet':lin('#8a5bff'),'bleu':lin('#4f86ff'),'blanc':lin('#cfe0ff')}
def neon(c,f):
    n=f'neon_{c}_{f}';z=bpy.data.materials.get(n)
    if not z:z=bpy.data.materials.new(n);z.use_nodes=True;b=z.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*NEO[c],1);b.inputs['Emission Color'].default_value=(*NEO[c],1);b.inputs['Emission Strength'].default_value=f
    return z
if D.get('enseignes'):FO=bpy.data.fonts.load(S+'/cinq/polices/fredoka-latin-600-normal.ttf')
for t_ in D.get('enseignes',[]): # [texte,x,y,z,taille,couleur,force,rotation]
    c=bpy.data.curves.new('t','FONT');c.body=t_[0];c.font=FO;c.size=t_[4];c.align_x='CENTER';c.align_y='CENTER';c.extrude=.02;c.materials.append(neon(t_[5],t_[6]));o=bpy.data.objects.new('t',c);o.location=t_[1:4];o.rotation_euler=(math.radians(90),0,math.radians(t_[7] if len(t_)>7 else 0));s.collection.objects.link(o);o.pass_index=5
def bloc(q,mat):
    x0,y0,z0,x1,y1,z1=q[:6];me=bpy.data.meshes.new('b');V_=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)];me.from_pydata(V_,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]);me.materials.append(mat);o=bpy.data.objects.new('b',me);s.collection.objects.link(o);o.pass_index=5
for q in D.get('neons',[]):bloc(q,neon(q[6],5))
for q in D.get('panneaux',[]):bloc(q,uni(q[6]))
for a,b,fl,cs in D.get('guirlandes',[]):
    P=pend(a,b,fl,18);fil(P,.018,'#20263e')
    for i,p in enumerate(P[1:-1]):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=6,radius=.085,location=(p[0],p[1],p[2]-.09));o=bpy.context.object;o.data.materials.append(neon(cs[i%len(cs)],7));o.pass_index=5
for a,b,fl,ep in D.get('cables',[]):fil(pend(a,b,fl,16),ep,'#20263e')
for x,y,z,c,f in D.get('lueurs',[]):
    l=bpy.data.lights.new('n','POINT');l.color=NEO.get(c) or lin(c);l.energy=f;l.shadow_soft_size=.3;o=bpy.data.objects.new('n',l);o.location=(x,y,z);s.collection.objects.link(o)
'''
    open(f,'w').write(t.replace(a,b+a))
import ast;ast.parse(open(f).read());print('greffe faite')

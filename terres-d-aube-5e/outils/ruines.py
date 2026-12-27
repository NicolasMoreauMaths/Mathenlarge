# Compose les quartiers de Zénith : une ville futuriste en ruines, sous la nuit. Mêmes sorties que outils/decor.py.
# ZONE=<lieu> python ruines.py <nuit|donnees|plan> <points par mètre> <échantillons> [x0 y0 x1 y1]
import sys,json;sys.path.insert(0,'/atelier/atelier')
from commun import *
import numpy as np;from mathutils import Matrix
quoi,ppm,ech=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]);bord=[float(x) for x in sys.argv[4:8]];AVEC=os.environ.get('AVEC','')
ZONE=os.environ['ZONE'];D=json.load(open(S+f'/cinq/zones/{ZONE}/carte.json'));K=D['cadre'];X0,X1,Y0,Y1=K['ouest'],K['est'],K['sud'],K['nord'];s=neuve();rng=np.random.default_rng(5)
CYAN,ROSE,VIOLET,BLEU=lin('#2fe0ff'),lin('#ff3fb4'),lin('#8a5bff'),lin('#4f86ff')
TEX=S+'/src/handpainted-style-textures-3_0/'
def peinte(nom,img,ech_,clair=1,sat=1,teinte=None,rug=.8,part=.85,metal=0):
    z=bpy.data.materials.get(nom)
    if z:return z
    z=bpy.data.materials.new(nom);z.use_nodes=True;N,L=z.node_tree.nodes,z.node_tree.links;b=N['Principled BSDF'];b.inputs['Roughness'].default_value=rug;b.inputs['Metallic'].default_value=metal
    t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(img if img[0]=='/' else TEX+img,check_existing=True);t.projection='BOX';t.projection_blend=.2;g=N.new('ShaderNodeNewGeometry');v=N.new('ShaderNodeVectorMath');v.operation='SCALE';v.inputs[3].default_value=ech_;L.new(g.outputs['Position'],v.inputs[0]);L.new(v.outputs[0],t.inputs[0])
    h=N.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=sat;h.inputs['Value'].default_value=clair;L.new(t.outputs[0],h.inputs['Color']);so=h.outputs[0]
    if teinte:
        x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=part;L.new(so,x.inputs[6]);x.inputs[7].default_value=(*lin(teinte),1);so=x.outputs[2]
    L.new(so,b.inputs['Base Color']);return z
def neon(nom,c,f):
    z=bpy.data.materials.get(nom)
    if not z:z=bpy.data.materials.new(nom);z.use_nodes=True;b=z.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=f
    return z
BRIQUE=next((os.path.join(d,f) for d,_,F in os.walk(S+'/src/medieval_village_megakitstandard') for f in F if 'UnevenBrick' in f and 'BaseColor' in f),None) or next((os.path.join(d,f) for d,_,F in os.walk(S+'/src/medieval_village_megakitstandard') for f in F if 'Brick' in f and f.endswith('.png') and 'ormal' not in f and 'ORM' not in f),None)
import glob
def fichier(f):
    if not f.startswith('kit:'):return S+'/'+f
    _,k,n=f.split(':')
    for e in('glb','gltf','fbx'):
        L=glob.glob(S+f'/qt/og/{k}/z/**/{glob.escape(n)}.{e}',recursive=True)
        if L:return L[0]
    raise SystemExit('manque '+f)
def ouvrir(p):
    if p.endswith('.fbx') and os.path.exists(p[:-3]+'obj'):p=p[:-3]+'obj'
    e=p.lower();(bpy.ops.wm.obj_import if e.endswith('obj') else bpy.ops.import_scene.fbx if e.endswith('fbx') else bpy.ops.import_scene.gltf)(filepath=p)
PIECES={}
def charger(n,q):
    f,h,r=q[0],q[1],q[2];op=q[3] if len(q)>3 else {};av=set(s.objects);p=fichier(f);ouvrir(p);ne=[o for o in s.objects if o not in av];bpy.context.view_layer.update()
    if op.get('debout'): # une roue dressée face au sud
        for o in ne:
            if o.parent is None:o.matrix_world=Matrix.Rotation(math.radians(90),4,'X')@o.matrix_world
        bpy.context.view_layer.update()
    M=[o for o in ne if o.type=='MESH' and not o.name.startswith('Icosphere')];P=np.array([o.matrix_world@Vector(c) for o in M for c in o.bound_box]);a,b=P.min(0),P.max(0)
    T=Matrix.Rotation(math.radians(r),4,'Z')@Matrix.Scale(op['echelle'] if 'echelle' in op else h/max(1e-6,b[2]-a[2]),4)@Matrix.Translation((-(a[0]+b[0])/2,-(a[1]+b[1])/2,-a[2]))
    if op.get('bas'):T=Matrix.Diagonal((1,1,op['bas'],1))@T # un rayonnage bas : même largeur, moins haut
    for z in{sl.material for o in M for sl in o.material_slots if sl.material}:
        if z.get('vu'):continue
        z['vu']=1
        if op.get('sans') and op['sans'] in z.name:z['oter']=1
        N,L=z.node_tree.nodes,z.node_tree.links;bs=next((x for x in N if x.type=='BSDF_PRINCIPLED'),None)
        em=next((x for x in N if x.type=='EMISSION'),None)
        if not bs and em:
            bs=N.new('ShaderNodeBsdfPrincipled');bs.inputs['Roughness'].default_value=.8;im=next((x for x in N if x.type=='TEX_IMAGE'),None);so_=next(x for x in N if x.type=='OUTPUT_MATERIAL')
            if em.inputs[0].links:L.new(em.inputs[0].links[0].from_socket,bs.inputs['Base Color'])
            if im and z.blend_method!='OPAQUE':L.new(im.outputs[1],bs.inputs['Alpha'])
            L.new(bs.outputs[0],so_.inputs[0])
        if not bs:continue
        if not bs.inputs['Alpha'].links:bs.inputs['Alpha'].default_value=1
        l=bs.inputs['Base Color'].links
        if op.get('ville') and l: # immeubles : les vitres bleues s'allument, les murs s'assombrissent
            so=l[0].from_socket;sep=N.new('ShaderNodeSeparateColor');L.new(so,sep.inputs[0]);d=N.new('ShaderNodeMath');d.operation='SUBTRACT';L.new(sep.outputs[2],d.inputs[0]);L.new(sep.outputs[0],d.inputs[1]);mr=N.new('ShaderNodeMapRange');L.new(d.outputs[0],mr.inputs[0]);mr.inputs[1].default_value=.2;mr.inputs[2].default_value=.32
            g=N.new('ShaderNodeNewGeometry');sn=N.new('ShaderNodeVectorMath');sn.operation='SNAP';sn.inputs[1].default_value=(1.1,1.1,.9);L.new(g.outputs['Position'],sn.inputs[0]);wn=N.new('ShaderNodeTexWhiteNoise');L.new(sn.outputs[0],wn.inputs[0]);cr=N.new('ShaderNodeValToRGB');cr.color_ramp.interpolation='CONSTANT';L.new(wn.outputs[0],cr.inputs[0]);e=cr.color_ramp.elements;e[0].color=(0.002,.006,.02,1);e[1].position=.42;e[1].color=(*BLEU,1)
            for po,c in((.62,CYAN),(.78,VIOLET),(.92,ROSE)):q_=e.new(po);q_.color=(*c,1)
            mm=N.new('ShaderNodeMath');mm.operation='MULTIPLY';L.new(mr.outputs[0],mm.inputs[0]);mm.inputs[1].default_value=2.4;L.new(cr.outputs[0],bs.inputs['Emission Color']);L.new(mm.outputs[0],bs.inputs['Emission Strength'])
            x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;L.new(so,x.inputs[6]);x.inputs[7].default_value=(.20,.21,.33,1);L.new(x.outputs[2],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.5
        else:
            c=tuple(bs.inputs['Base Color'].default_value)[:3] if not l else None
            if op.get('brut'):
                if c:v=op.get('clarte',.4);g_=sum(c)/3;q_=op.get('garde',.45);te_=lin(op['teint']) if op.get('teint') else (1,1,1);bs.inputs['Base Color'].default_value=(*[(g_+(c[i]-g_)*q_)*v*t*te_[i] for i,t in enumerate((.85,.92,1.3))],1)
                continue
            orange=(c and c[0]>c[2]*1.7 and c[0]>.12)
            if orange: # les filets orange des kits deviennent des néons ; à Zénith, rien n'est jaune
                k=op.get('neon','cyan');col={'cyan':CYAN,'rose':ROSE,'violet':VIOLET,'bleu':BLEU}[k];y=z.copy();y.name=z.name+'_'+k;y['vu']=1;bb=next(x for x in y.node_tree.nodes if x.type=='BSDF_PRINCIPLED');bb.inputs['Base Color'].default_value=(*col,1);bb.inputs['Emission Color'].default_value=(*col,1);bb.inputs['Emission Strength'].default_value=op.get('eclat',2.2)
                z['remplace']=y.name
            elif l:
                so=l[0].from_socket;h=N.new('ShaderNodeHueSaturation');h.inputs['Hue'].default_value,h.inputs['Saturation'].default_value,h.inputs['Value'].default_value=op.get('nuance',[.5,.8,.5]);L.new(so,h.inputs['Color']);L.new(h.outputs[0],bs.inputs['Base Color'])
                if op.get('allume'): # la partie orange de la palette (kit station) s'allume
                    col={'cyan':CYAN,'rose':ROSE,'violet':VIOLET,'bleu':BLEU}[op['allume']];sep=N.new('ShaderNodeSeparateColor');L.new(so,sep.inputs[0]);d=N.new('ShaderNodeMath');d.operation='SUBTRACT';L.new(sep.outputs[0],d.inputs[0]);L.new(sep.outputs[2],d.inputs[1]);mr=N.new('ShaderNodeMapRange');L.new(d.outputs[0],mr.inputs[0]);mr.inputs[1].default_value=.15;mr.inputs[2].default_value=.3;mr.inputs[4].default_value=1.8
                    x=N.new('ShaderNodeMix');x.data_type='RGBA';L.new(mr.outputs[0],x.inputs[0]);L.new(h.outputs[0],x.inputs[6]);x.inputs[7].default_value=(*col,1);L.new(x.outputs[2],bs.inputs['Base Color']);bs.inputs['Emission Color'].default_value=(*col,1);L.new(mr.outputs[0],bs.inputs['Emission Strength'])
            else:
                v=op.get('clarte',.42);bs.inputs['Base Color'].default_value=(c[0]*v,c[1]*v*1.02,c[2]*v*1.22,1);bs.inputs['Roughness'].default_value=.45;bs.inputs['Metallic'].default_value=.35
    if op.get('luit'):
        for z in{sl.material for o in M for sl in o.material_slots if sl.material}:
            bs=next((x for x in z.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None);col={'cyan':CYAN,'rose':ROSE,'violet':VIOLET,'bleu':BLEU}[op['luit']];bs.inputs['Emission Color'].default_value=(*col,1);bs.inputs['Emission Strength'].default_value=op.get('eclat',1.2)
    if op.get('sans'):
        import bmesh
        for o in M:
            k=[bool(z and z.get('oter')) for z in o.data.materials]
            if any(k):bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.delete(bm,geom=[f for f in bm.faces if k[min(f.material_index,len(k)-1)]],context='FACES');bm.to_mesh(o.data);bm.free()
    for o in M:
        for sl in o.material_slots:
            r_=sl.material and sl.material.get('remplace')
            if r_:sl.material=bpy.data.materials[r_]
        if op.get('matiere'):
            z={'glace':lambda:peinte('glace_n','hp_04.png',.3,1.7,.1,'#8fc2ff',.14,.85),'neige':lambda:peinte('neige_n','hp_01.png',.35,1.6,0,'#c2cdf4',.8,.9),'rondin':lambda:peinte('rondin_n','hp_01.png',.5,.8,.25,'#5b5f92',.8,.9),'acier':lambda:peinte('acier','hp_01.png',.6,.62,0,'#5f6c9c',.55,1),'acier_s':lambda:peinte('acier_s','hp_01.png',.6,.34,0,'#3f4870',.5,1),'lino':lambda:peinte('lino','hp_04.png',.5,.55,.35,'#7d80b0',.6,.9),'plinthe':lambda:peinte('plinthe','hp_01.png',.5,.4,0,'#7a4f8e',.6,1),'vitre':lambda:neon('vitre',lin('#16224e'),.55),'pierre':lambda:peinte('vieille_pierre',BRIQUE,.31,.8,.45,'#7f8cb8'),'pierre_claire':lambda:peinte('vieille_pierre_c',BRIQUE,.31,1.0,.3,'#8c9ac8'),'statue':lambda:peinte('statue_verdie','hp_01.png',.5,1.2,0,'#6f9a96'),'fer':lambda:peinte('fer','hp_01.png',.5,.8,0,'#4a5478',.4,1,.5),'bois':lambda:peinte('bois_mort','hp_01.png',.5,.9,.3,'#6a6070')}[op['matiere']]()
            o.data=o.data.copy();o.data.materials.clear();o.data.materials.append(z)
            for f_ in o.data.polygons:f_.material_index=0
    PIECES[n]=[(o,T@o.matrix_world.copy()) for o in M]
for n,q in D['modeles'].items():charger(n,q)
for o in list(s.objects):bpy.data.collections.new('h') if 0 else [c.objects.unlink(o) for c in list(o.users_collection)]
def poser(n,x,y,r=0,e=1,z=0,penche=None,idx=5):
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(r),4,'Z')@(Matrix.Rotation(math.radians(penche),4,'Y') if penche else Matrix())@Matrix.Scale(e,4)
    for o,m in PIECES[n]:
        c=bpy.data.objects.new(n,o.data);c.matrix_world=M@m;s.collection.objects.link(c);c.pass_index=idx
        for i,sl in enumerate(o.material_slots):
            if sl.link=='OBJECT':c.material_slots[i].link='OBJECT';c.material_slots[i].material=sl.material
def boite(x0,y0,z0,x1,y1,z1,mat,idx=5):
    me=bpy.data.meshes.new('b');V=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)];me.from_pydata(V,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]);me.materials.append(mat);o=bpy.data.objects.new('b',me);s.collection.objects.link(o);o.pass_index=idx;return o
def lampe(x,y,z,c,f,r=.25):
    l=bpy.data.lights.new('l','POINT');l.energy=f;l.color=c;l.shadow_soft_size=r;o=bpy.data.objects.new('l',l);o.location=(x,y,z);s.collection.objects.link(o)

if D.get('maisons'):
    from mathutils import noise
    av=set(s.objects);bpy.ops.import_scene.gltf(filepath=S+'/src/glb/decor_belle.glb');ne=[o for o in s.objects if o not in av];bpy.context.view_layer.update();RA={o.name:o for o in ne if o.parent is None}
    def ruiner(z,vif,clair):
        if z.get('ruine'):return
        z['ruine']=1;N,L=z.node_tree.nodes,z.node_tree.links;b=next((x for x in N if x.type=='BSDF_PRINCIPLED'),None)
        if not b:return
        l=b.inputs['Base Color'].links;h=N.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=vif;h.inputs['Value'].default_value=clair
        if l:L.new(l[0].from_socket,h.inputs['Color'])
        else:h.inputs['Color'].default_value=b.inputs['Base Color'].default_value
        x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=.75;L.new(h.outputs[0],x.inputs[6]);x.inputs[7].default_value=(*lin('#8390cc'),1);L.new(x.outputs[2],b.inputs['Base Color'])
        if not b.inputs['Alpha'].links:b.inputs['Alpha'].default_value=1
    # PLANS_RUINES : les maisons montées pièce par pièce (mêmes plans que atelier/decor.py)
    KIT=S+'/src/medieval_village_megakitstandard/glTF/';PM={}
    def piece(n):
        if n not in PM:
            f=next(p+n+'.gltf' for p in(KIT,S+'/src/fantasy_props_megakitstandard/Exports/glTF/') if os.path.exists(p+n+'.gltf'));av=set(s.objects);bpy.ops.import_scene.gltf(filepath=f);bpy.context.view_layer.update();PM[n]=[(c,c.matrix_world.copy()) for c in s.objects if c not in av and c.type=='MESH' and not c.name.startswith('Icosphere')]
        return PM[n]
    def monter(m):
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
                    u=(k-(len(su)-1)/2)*2;x_,z_=cx+math.cos(a_)*u,cz-math.sin(a_)*u;q=lambda n:P_.append((n,x_,y,z_,r))
                    if c_=='p':q(B_+'Door_Round');q('DoorFrame_Round_WoodDark')
                    elif c_=='F':q(B_+'Window_Wide_Round');q('Window_Wide_Round1')
                    elif c_=='f':q(B_+'Window_Thin_Round');q('Window_Thin_Round1')
                    elif c_ in'db':q(B_+('Straight_L' if c_=='d' else 'Straight_R') if e['mur']=='Plaster' else B_+'Straight')
                    else:q(B_+('Straight_Base' if e['mur']=='Plaster' else 'Straight'))
            P_+=[('Corner_Exterior_Wood',a*Lx/2,y,b_*Lz/2,0) for a in(-1,1) for b_ in(-1,1)]
        h_=len(E_)*3;P_.append((m['toit'],0,h_,0,0))
        if m.get('pignon'):P_+=[(m['pignon'],0,h_,Lz/2,0),(m['pignon'],0,h_,-Lz/2,180)]
        return[(o,Matrix.Translation((x,-z,y))@Matrix.Rotation(math.radians(r),4,'Z')@mt) for n,x,y,z,r in P_ for o,mt in list(piece(n))]
    MONTEES={n:monter(m) for n,m in D.get('plans_maisons',{}).items() if n in{m['modele'] for m in D['maisons']}}
    for m in D['maisons']: # modele, ou, tourne, trous (part du toit tombée), murs (part des murs tombée)
        T0=Matrix.Translation((*m['ou'],0))@Matrix.Rotation(math.radians(m['tourne']),4,'Z')
        if m['modele'] in MONTEES:L_=[(o,T0@mt) for o,mt in MONTEES[m['modele']]]
        else:R=RA[m['modele']];T=T0@Matrix.Translation(-R.matrix_world.translation);L_=[(o,T@o.matrix_world) for o in [R]+list(R.children_recursive)]
        for o,MT in L_:
            if o.type!='MESH':continue
            for sl in o.material_slots:
                if sl.material:ruiner(sl.material,m.get('vif',.5),m.get('clair',.62))
            me=o.data.copy();me.transform(MT);TU=[('oof' in k.name or 'ile' in k.name) for k in me.materials]or[False];import bmesh;bm=bmesh.new();bm.from_mesh(me);sup=[]
            for f in bm.faces:
                c=f.calc_center_median();v=noise.noise(c*.38+Vector((m['ou'][0],7,3)))*.95+.5+noise.noise(c*2.1)*.12;tu=TU[min(f.material_index,len(TU)-1)] and c.z>2.6 or c.z>m.get('tout',99)
                if v<(m['trous'] if tu else m.get('murs',0)*min(1,max(0,(c.z-1.4)/2.4))):sup.append(f)
            print('TROUS',m['modele'],o.name,len(sup),len(bm.faces)) if sup else 0;bmesh.ops.delete(bm,geom=sup,context='FACES');bm.to_mesh(me);bm.free();c_=bpy.data.objects.new('ruine',me);s.collection.objects.link(c_);c_.pass_index=5
    for o in ne+[o for L_ in PM.values() for o,_ in L_]:
        for c in list(o.users_collection):c.objects.unlink(o)
MATS={'cyan':CYAN,'rose':ROSE,'violet':VIOLET,'bleu':BLEU,'blanc':lin('#cfe0ff'),'tiede':lin('#ffb08a')}
def tuyau(P,ep,mat,idx=5): # câble ou tube : une courbe épaisse
    c=bpy.data.curves.new('cable','CURVE');c.dimensions='3D';c.bevel_depth=ep;c.bevel_resolution=2;sp=c.splines.new('POLY');sp.points.add(len(P)-1)
    for q,p in zip(sp.points,P):q.co=(*p,1)
    c.materials.append(mat);o=bpy.data.objects.new('cable',c);s.collection.objects.link(o);o.pass_index=idx;return o
def pend(a,b,fl,n=14):return [[a[i]+(b[i]-a[i])*t/n for i in(0,1)]+[a[2]+(b[2]-a[2])*t/n-fl*4*(t/n)*(1-t/n)] for t in range(n+1)]
NOIR=peinte('caoutchouc','hp_01.png',.5,.25,0,'#20263e',.6,1)
# --- le sol : béton fendu, vieux pavés dessous, flaques ---
def sol(nom,x0,y0,x1,y1,z,mat,idx=1):
    me=bpy.data.meshes.new(nom);me.from_pydata([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[],[(0,1,2,3)]);me.materials.append(mat);o=bpy.data.objects.new(nom,me);s.collection.objects.link(o);o.pass_index=idx;return o
def mouille(z,a=.46,b=.56,sec=.62,eau=.05):
    N,L=z.node_tree.nodes,z.node_tree.links;b_=N['Principled BSDF'];no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=.3;no.inputs['Detail'].default_value=4;g=N.new('ShaderNodeNewGeometry');L.new(g.outputs['Position'],no.inputs['Vector']);cr=N.new('ShaderNodeMapRange');L.new(no.outputs[0],cr.inputs[0]);cr.inputs[1].default_value=a;cr.inputs[2].default_value=b;cr.inputs[3].default_value=sec;cr.inputs[4].default_value=eau;L.new(cr.outputs[0],b_.inputs['Roughness']);b_.inputs['Specular IOR Level'].default_value=.7
SO=D.get('sol',{})
pave=peinte('sol',SO.get('image') or BRIQUE,SO.get('maille',.2),SO.get('clair',.75),SO.get('vif',.25),SO.get('teinte','#5d6796'),SO.get('rug',.5),1);SO.get('sec') or mouille(pave)
TR=D.get('fosses',[]) # canaux : le sol s'y creuse
if D.get('interieur'):sol('sol',X0-30,Y0-30,X1+30,Y1+60,D.get('fond',-1.2),peinte('vide','hp_01.png',.35,.05,0,'#0b0d1c',1,1),0)
elif not TR:sol('sol',X0-30,Y0-30,X1+30,Y1+60,0,pave)
else:
    f=TR[0];a,b,p=f['de'],f['a'],f['fond'];sol('s1',X0-30,Y0-30,X1+30,a,0,pave);sol('s2',X0-30,b,X1+30,Y1+60,0,pave);berge=peinte('berge',BRIQUE,.31,.7,.3,'#66709c')
    for y,q in((a,1),(b,-1)):
        me=bpy.data.meshes.new('q');me.from_pydata([(X0-30,y,0),(X1+30,y,0),(X1+30,y,p),(X0-30,y,p)],[],[(0,1,2,3)]);me.materials.append(berge);o=bpy.data.objects.new('q',me);s.collection.objects.link(o);o.pass_index=1
    e=bpy.data.materials.new('eau');e.use_nodes=True;bb=e.node_tree.nodes['Principled BSDF'];bb.inputs['Base Color'].default_value=(*lin(f.get('eau','#0c2a4a')),1);bb.inputs['Roughness'].default_value=.07;bb.inputs['Emission Color'].default_value=(*lin(f.get('lueur','#1b7f9c')),1);bb.inputs['Emission Strength'].default_value=f.get('force',.35)
    N,L=e.node_tree.nodes,e.node_tree.links;no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=1.6;bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.25;L.new(no.outputs[0],bu.inputs['Height']);L.new(bu.outputs[0],bb.inputs['Normal']);sol('eau',X0-30,a,X1+30,b,p,e)
for q in D.get('nappes',[]): # bandes d'asphalte, de dalles : [x0,y0,x1,y1,matière,hauteur]
    m={'vase':lambda:peinte('vase',S+'/ch6/src/brown_mud_dry.jpg',.16,1.15,.3,'#8a92c0',.92,1),'planches':lambda:peinte('planches_n','hp_01.png',.5,1.0,.2,'#77719a',.85,1),'asphalte':lambda:peinte('asphalte','hp_01.png',.35,.42,0,'#4c5580',.5,1),'beton':lambda:peinte('beton','hp_01.png',.35,.8,0,'#6a74a0',.6,1),'terre':lambda:peinte('terre','hp_01.png',.5,.5,.2,'#4a4a66',.9,1),'verglas':lambda:peinte('verglas','hp_01.png',.4,.8,0,'#5f86d8',.12,.9),'pave':lambda:peinte('pave_n',BRIQUE,.24,.8,.3,'#646ea2',.5,1)}[q[4]]()
    if not m.get('m') and q[4] not in('vase','planches'):m['m']=1;mouille(m,.48,.6,.7,.08)
    sol('nappe',*q[:4],q[5] if len(q)>5 else .012,m)
for d in D.get('dalles',[]):
    n,x0,y0,nx,ny,pas=d[:6];trous=d[6] if len(d)>6 else 0
    for i in range(nx):
        for j in range(ny):
            if rng.random()<trous:continue
            u=rng.random()<trous;poser(n,x0+i*pas,y0+j*pas,rng.normal(0,5) if u else 0,1,-.06+(.03 if u else 0),rng.normal(0,3) if u else None,idx=1)
def mur(nom,xa,xb,y):
    P=np.array([m@Vector(c) for o,m in PIECES[nom] for c in o.bound_box]);w=P[:,0].max()-P[:,0].min();n=max(1,round(abs(xa-xb)/w))
    for i in range(n):poser(nom,min(xa,xb)+(i+.5)*abs(xa-xb)/n,y)
for q in D['objets']+D.get('fermetures',{}).get(AVEC,{}).get('objets',[]):poser(q[0],q[1],q[2],q[3] if len(q)>3 else 0,q[4] if len(q)>4 else 1,q[6] if len(q)>6 else 0,q[7] if len(q)>7 else None)
# éparpillés : [modèles], x0,y0,x1,y1, nombre, échelle min, max
for q in D.get('epars',[]):
    for _ in range(q[5]):
        x,y=rng.uniform(q[1],q[3]),rng.uniform(q[2],q[4])
        if any(a-.2<x<c+.2 and b-.2<y<d+.2 for a,b,c,d in D.get('eviter',[])):continue
        poser(q[0][rng.integers(len(q[0]))],x,y,rng.uniform(0,360),rng.uniform(q[6],q[7]),0,idx=2)
for x0,y0,z0,x1,y1,z1,c in D.get('neons',[]):boite(x0,y0,z0,x1,y1,z1,neon('n_'+c,MATS[c],5))
for a,b,fl,ep in D.get('cables',[]):tuyau(pend(a,b,fl),ep,NOIR)
for a,b,fl,cs in D.get('guirlandes',[]): # un fil et ses ampoules
    P=pend(a,b,fl,18);tuyau(P,.018,NOIR)
    for i,p in enumerate(P[1:-1]):
        c=cs[i%len(cs)];bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=6,radius=.085,location=(p[0],p[1],p[2]-.09));o=bpy.context.object;o.data.materials.append(neon('amp_'+c,MATS[c],7));o.pass_index=5
FO=bpy.data.fonts.load(S+'/cinq/polices/fredoka-latin-600-normal.ttf')
for t in D.get('enseignes',[]): # texte en tubes de néon : [texte,x,y,z,taille,couleur,force,rotation]
    c=bpy.data.curves.new('t','FONT');c.body=t[0];c.font=FO;c.size=t[4];c.align_x='CENTER';c.align_y='CENTER';c.extrude=.02
    if len(t)>8 and t[8]=='tube':c.fill_mode='NONE';c.bevel_depth=.022;c.extrude=0
    c.materials.append(neon(f'e_{t[5]}_{t[6]}',MATS[t[5]],t[6]));o=bpy.data.objects.new('t',c);o.location=t[1:4];o.rotation_euler=(math.radians(90-(t[9] if len(t)>9 else 0)),0,math.radians(t[7] if len(t)>7 else 0));s.collection.objects.link(o);o.pass_index=5
for a in D.get('anneaux',[]): # [x,y,z,rayon,épaisseur,couleur,force]
    bpy.ops.mesh.primitive_torus_add(major_radius=a[3],minor_radius=a[4],major_segments=48,minor_segments=8,location=a[:3],rotation=(math.pi/2,0,0));o=bpy.context.object;o.data.materials.append(neon(f'a_{a[5]}_{a[6]}',MATS[a[5]],a[6]));o.pass_index=5
for b in D.get('boites',[]): # blocs simples : [x0,y0,z0,x1,y1,z1,matière]
    boite(*b[:6],idx=b[7] if len(b)>7 else 5,mat={'glace':lambda:peinte('glace_n','hp_04.png',.3,1.7,.1,'#8fc2ff',.14,.85),'neige':lambda:peinte('neige_n','hp_01.png',.35,1.6,0,'#c2cdf4',.8,.9),'rondin':lambda:peinte('rondin_n','hp_01.png',.5,.8,.25,'#5b5f92',.8,.9),'beton':lambda:peinte('beton_b','hp_01.png',.35,.75,0,'#737da8',.7,1),'nuit':lambda:peinte('nuit','hp_01.png',.35,.3,0,'#262e52',.5,1),'acier':lambda:peinte('acier','hp_01.png',.6,.62,0,'#5f6c9c',.55,1),'acier_s':lambda:peinte('acier_s','hp_01.png',.6,.34,0,'#3f4870',.5,1),'lino':lambda:peinte('lino','hp_04.png',.5,.55,.35,'#7d80b0',.6,.9),'plinthe':lambda:peinte('plinthe','hp_01.png',.5,.4,0,'#7a4f8e',.6,1),'vitre':lambda:neon('vitre',lin('#16224e'),.55),'pierre':lambda:peinte('vieille_pierre',BRIQUE,.31,.8,.45,'#7f8cb8')}[b[6]]())
for x,y,z,r_,h,nv,c in D.get('colonnes',[]): # une colonne de verre cerclée, et la lumière qui reste au fond
    v=bpy.data.materials.get('verre_c')
    if not v:v=bpy.data.materials.new('verre_c');v.use_nodes=True;b=v.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin('#a9c4ff'),1);b.inputs['Transmission Weight'].default_value=.95;b.inputs['Roughness'].default_value=.12;b.inputs['IOR'].default_value=1.1
    def cyl(r,h_,z_,m):bpy.ops.mesh.primitive_cylinder_add(vertices=36,radius=r,depth=h_,location=(x,y,z_));o=bpy.context.object;o.data.materials.append(m);o.pass_index=5
    cyl(r_,h,z+h/2,v);nv and cyl(r_*.86,h*nv,z+h*nv/2,neon('col_'+c,MATS[c],3))
    for k in(0,.5,1):cyl(r_*1.12,.12 if k==.5 else .22,z+h*k,peinte('fer','hp_01.png',.5,.8,0,'#4a5478',.4,1,.5))
for x,y,r_,h in D.get('socles',[]): # un socle rond de vieille pierre
    bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=r_,depth=h,location=(x,y,h/2));o=bpy.context.object;o.data.materials.append(peinte('vieille_pierre',BRIQUE,.31,.8,.45,'#7f8cb8'));o.pass_index=1
    for k in(1,.78):bpy.ops.mesh.primitive_torus_add(major_radius=r_*k,minor_radius=.04,major_segments=72,location=(x,y,h));o=bpy.context.object;o.data.materials.append(neon('n_cyan',CYAN,5) if k<1 else peinte('fer','hp_01.png',.5,.8,0,'#4a5478',.4,1,.5));o.pass_index=1
AC=[]
for x0,y0,z0,x1,y1,z1,fl,ep in D.get('arceaux',[]): # une serre : des arcs d'un mur à l'autre [de, à, flèche, épaisseur]
    P=[[x0+(x1-x0)*t/40,y0+(y1-y0)*t/40,z0+(z1-z0)*t/40+fl*(1-(2*t/40-1)**2)] for t in range(41)];AC.append((x0,x1,z0,fl));tuyau(P,ep,peinte('acier','hp_01.png',.6,.62,0,'#5f6c9c',.55,1))
for u,ya,yb,ep in D.get('pannes',[]):
    x0,x1,z0,fl=AC[0];x=(x0+x1)/2+u*(x1-x0)/2;tuyau([[x,ya,z0+fl*(1-u*u)],[x,yb,z0+fl*(1-u*u)]],ep,peinte('acier','hp_01.png',.6,.62,0,'#5f6c9c',.55,1))
for x,y,z_,c,f in D['lampes']:lampe(x,y,z_,MATS[c],f)
AM=D.get('ambiance',{});soleil(s,lin(AM.get('lune','#8fa6ff')),AM.get('force_lune',1.25),-118,52,.4);fond(s,lin(AM.get('ciel','#3a4a92')),AM.get('force_ciel',.95))
if quoi=='plan':
    p=.25;xs,ys=np.arange(X0,X1,p)+p/2,np.arange(Y0,Y1,p)+p/2;X,Y=np.meshgrid(xs,ys);q=D['marche'];ok=(X>q['ouest'])&(X<q['est'])&(Y>q['sud'])&(Y<q['nord'])
    for x0,y0,x1,y1 in D['bloque']:ok&=~((X>x0-.3)&(X<x1+.3)&(Y>y0-.3)&(Y<y1+.3))
    vue=np.zeros(X.shape,bool)
    for x0,y0,x1,y1 in D.get('cachettes',[]):vue|=(X>x0)&(X<x1)&(Y>y0)&(Y<y1)
    json.dump({'pas':p,'grille':[''.join('1' if v else '0' for v in r) for r in ok],'opaque':[''.join('1' if v else '0' for v in r) for r in vue],'lampes':[],'fumees':[]},open(S+f'/cinq/zones/{ZONE}/plan.json','w'));print('marche',ok.mean(),ok.shape);sys.exit()
W,HT=round((X1-X0)*ppm),round((Y1-Y0)*ppm*math.sin(ELEV));camera(s,(X0+X1)/2,(Y0+Y1)/2,0,W,HT,ppm);r=s.render;s.cycles.samples=ech;r.film_transparent=False
if os.environ.get('COUPE'):sys.path.insert(0,S+'/atelier');import coupe;coupe.couper(s)
if bord:r.use_border=True;r.use_crop_to_border=True;r.border_min_x,r.border_min_y,r.border_max_x,r.border_max_y=bord
sortie=S+f'/rendu/decor/{ZONE}_{quoi}'+f'_{int(ppm)}'+('_%g_%g'%(bord[0],bord[1]) if bord else '')
if os.environ.get('COUPE'):sortie+='_coupe'
if quoi=='donnees':
    v=s.view_layers[0];v.use_pass_position=True;v.use_pass_object_index=True;v.use_pass_material_index=True;s.cycles.use_denoising=False;s.cycles.samples=1;s.cycles.use_adaptive_sampling=False;s.cycles.max_bounces=0;s.cycles.pixel_filter_type='BOX';r.image_settings.media_type='MULTI_LAYER_IMAGE';r.image_settings.file_format='OPEN_EXR_MULTILAYER';r.image_settings.color_depth='32';r.filepath=sortie+'.exr'
else:r.image_settings.file_format='PNG';r.image_settings.color_depth='16';r.filepath=sortie+'.png'
import time;t=time.time();bpy.ops.render.render(write_still=True);print('RENDU',round(time.time()-t,1),r.filepath)

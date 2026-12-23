# Compose Bourg-Aurore d'après village.json et le peint.
# python decor.py <ambiance|donnees|plan> <points par mètre> <échantillons> [x0 y0 x1 y1 en part de l'image]
import sys,json;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from commun import *
import numpy as np,time;T0=time.time()
from mathutils import Matrix,noise
from scipy.ndimage import gaussian_filter
quoi,ppm,ech=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]);bord=[float(x) for x in sys.argv[4:8]]
D=json.load(open(S+'/jeu/contenu/village.json'));A=D['ambiances'].get(quoi,D['ambiances']['aube']);K=D['cadre'];X0,X1,Y0,Y1=K['ouest'],K['est'],K['sud'],K['nord']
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
Vg=D['vegetation'];veut={Vg['herbe']['modele'],D['arbre_place']['modele'],*(m['fleur'] for m in D['massifs']),*(i[0] for i in Vg['isoles']),*(n for g in Vg.values() if isinstance(g,dict) and 'modeles' in g for n in g['modeles'])}
for n in sorted(veut):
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
for o in list(s.objects):
    for c in o.users_collection:c.objects.unlink(o)
CAT={'sol':1,'eau':2,'feuille':3,'herbe':4,'dur':5}
def poser(nom,x,y,r=0,e=1,z=0,cat=None):
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(r),4,'Z')@Matrix.Scale(e,4)
    for o,m in PIECES[nom]:
        n=bpy.data.objects.new(nom,o.data);n.matrix_world=M@m;s.collection.objects.link(n)
        mat=o.data.materials[0].name if o.data.materials else ''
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
# --- cartes du sol : distance aux chemins, pavés, sable ---
R=20;BX0,BX1,BY0,BY1=X0-14,X1+14,Y0-14,Y1+16;gx=np.arange(BX0,BX1,1/R);gy=np.arange(BY0,BY1,1/R);GX,GY=np.meshgrid(gx,gy)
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
CH=[(lisse(c['points']),c['largeur']) for c in D['chemins']];PL,TE=D['place'],D['terrasse'];C=D['cote']
def dist_chemin(X,Y):
    d=np.full(np.shape(X),1e9)
    for P,l in CH:d=np.minimum(d,segs(P,X,Y)-l)
    for q in(PL,TE):d=np.minimum(d,np.hypot(X-q['ou'][0],Y-q['ou'][1])-q['rayon'])
    return d
def cote(Y): return C['x']+C.get('penche',0)*Y+sum(a*np.sin(Y/l*2*np.pi+p) for a,l,p in C['vagues'])
def bruit(sig,g):
    b=gaussian_filter(np.random.default_rng(g).standard_normal(GX.shape),sig*R);return b/b.std()
f=lambda x,a,b:np.clip((x-a)/(b-a),0,1)
dc=dist_chemin(GX,GY);n1,n2,n3=bruit(.35,1),bruit(1.4,2),bruit(4,3);dm=GX-cote(GY)
chemin=1-f(dc+n1*.16+n2*.12,-.28,.22);pave=np.maximum(1-f(np.hypot(GX,GY)-PL['rayon']+n1*.18+n2*.2,-.35,.05),1-f(np.hypot(GX-TE['ou'][0],GY-TE['ou'][1])-TE['rayon']+n1*.18+n2*.15,-.35,.05))
sable=f(dm+n1*.2+n2*.3,-1.9,-.9)
for m in D['massifs']:
    a=math.radians(m['tourne']);w,h=(m['colonnes'])*m['pas'][0],(m['rangees'])*m['pas'][1];u=(GX-m['de'][0])*math.cos(a)+(GY-m['de'][1])*math.sin(a)+m['pas'][0]/2;v=-(GX-m['de'][0])*math.sin(a)+(GY-m['de'][1])*math.cos(a)+m['pas'][1]/2
    dd=np.maximum(np.maximum(-u,u-w),np.maximum(-v,v-h));chemin=np.maximum(chemin,(1-f(dd+n1*.06,-.05,.1))*.98)
def carte(nom,*c):
    im=bpy.data.images.new(nom,len(gx),len(gy),float_buffer=True,is_data=True);a=np.ones((len(gy),len(gx),4),np.float32)
    for i,k in enumerate(c):a[...,i]=k
    im.pixels.foreach_set(a.ravel());im.update();return im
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
herbe=melange(s2.outputs[1],lin('#4f8a34'),lin('#86ab3c'));herbe=melange(s2.outputs[0],herbe,melange(.5,herbe,lin('#5f9a3f')));herbe=melange(.45,herbe,th.outputs[0],'OVERLAY')
terre=melange(s2.outputs[0],lin('#b08a58'),lin('#cfae7a'));terre=melange(.55,terre,tt.outputs[0],'OVERLAY')
pim=[i for i in bpy.data.images if 'UnevenBrick' in i.name];mb=bpy.data.materials['MI_UnevenBrick'];pim=next(n.image for n in mb.node_tree.nodes if n.type=='TEX_IMAGE' and n.outputs[0].links and n.outputs[0].links[0].to_node.type in('BSDF_PRINCIPLED','MIX','HUE_SAT'))
tp=tex(nt,pim,(3.2,3.2,0,0));pav=melange(.35,tp.outputs[0],lin('#d9c4a0'));pav=melange(.3,pav,melange(s2.outputs[0],lin('#8e8474'),lin('#e2d2b4')),'OVERLAY')
sab=melange(s2.outputs[0],lin('#dcc188'),lin('#efdcae'));sab=melange(.25,sab,tt.outputs[0],'OVERLAY')
c=melange(s1.outputs[0],herbe,terre);c=melange(s1.outputs[1],c,pav);c=melange(s1.outputs[2],c,sab);mouille=N.new('ShaderNodeMapRange');L.new(s2.outputs[2],mouille.inputs[0]);mouille.inputs[1].default_value=.28;mouille.inputs[2].default_value=.36;c=melange(mouille.outputs[0],c,melange(.55,c,lin('#8a7350')))
SOL_HERBE=(lin('#4f8a34'),lin('#86ab3c'))
L.new(c,b.inputs['Base Color']);b.inputs['Roughness'].default_value=.95;b.inputs['Specular IOR Level'].default_value=.1
# relief peint : hauteur des textures
hh,hp=tex(nt,ch(H+'hp_03_h.png',True),(4.5,4.5,0,0)),tex(nt,ch(H+'hp_04_h.png',True),(3.4,3.4,0,0));hb=lum(tp.outputs[0],(0,.6))
ht=melange(s1.outputs[0],hh.outputs[0],hp.outputs[0]);ht=melange(s1.outputs[1],ht,hb);bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.55;bu.inputs['Distance'].default_value=.12;L.new(ht,bu.inputs['Height']);L.new(bu.outputs[0],b.inputs['Normal'])
mh=bpy.data.materials.new('brins');mh.use_nodes=True;N,L=noeuds(mh);nt=mh.node_tree;b2=N['Principled BSDF'];q2=tex(nt,M2,CM);se=N.new('ShaderNodeSeparateColor');L.new(q2.outputs[0],se.inputs[0])
pied=melange(se.outputs[1],lin('#4c8632'),lin('#7fa63a'));bout=melange(se.outputs[1],lin('#7fbf4a'),lin('#c0d65c'));ge=N.new('ShaderNodeNewGeometry');sx=N.new('ShaderNodeSeparateXYZ');L.new(ge.outputs['Position'],sx.inputs[0]);mz=N.new('ShaderNodeMapRange');L.new(sx.outputs[2],mz.inputs[0]);mz.inputs[1].default_value=.02;mz.inputs[2].default_value=.36
oi=N.new('ShaderNodeObjectInfo');hv=N.new('ShaderNodeHueSaturation');L.new(melange(mz.outputs[0],pied,bout),hv.inputs['Color']);ma=N.new('ShaderNodeMapRange');L.new(oi.outputs['Random'],ma.inputs[0]);ma.inputs[3].default_value=1.2;ma.inputs[4].default_value=1.6;L.new(ma.outputs[0],hv.inputs['Value']);L.new(hv.outputs[0],b2.inputs['Base Color']);b2.inputs['Roughness'].default_value=.9;b2.inputs['Specular IOR Level'].default_value=.05
tl=N.new('ShaderNodeBsdfTranslucent');L.new(hv.outputs[0],tl.inputs[0]);mk=N.new('ShaderNodeMixShader');mk.inputs[0].default_value=.4;L.new(b2.outputs[0],mk.inputs[1]);L.new(tl.outputs[0],mk.inputs[2]);L.new(mk.outputs[0],next(n for n in N if n.type=='OUTPUT_MATERIAL').inputs[0])
def hauteur(x,y):
    d=x-cote(y);z=np.where(d>-1.2,-(d+1.2)*C['pente'],0.);return z
def grille(nom,x0,x1,y0,y1,p,fz):
    xs,ys=np.arange(x0,x1+p,p),np.arange(y0,y1+p,p);X,Y=np.meshgrid(xs,ys);V=np.stack([X,Y,fz(X,Y)],-1).reshape(-1,3);w=len(xs);i=np.arange(len(V)).reshape(X.shape)[:-1,:-1].ravel()
    me=bpy.data.meshes.new(nom);me.from_pydata(V.tolist(),[],np.stack([i,i+1,i+w+1,i+w],1).tolist());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o=bpy.data.objects.new(nom,me);s.collection.objects.link(o);return o
o=grille('sol',BX0,BX1,BY0,BY1,.5,hauteur);o.data.materials.append(msol);o.pass_index=1
# --- mer ---
mm=bpy.data.materials.new('mer');mm.use_nodes=True;N,L=noeuds(mm);nt=mm.node_tree;b=N['Principled BSDF'];t2=tex(nt,M2,CM);sp=N.new('ShaderNodeSeparateColor');L.new(t2.outputs[0],sp.inputs[0]);r=N.new('ShaderNodeValToRGB');L.new(sp.outputs[2],r.inputs[0]);e=r.color_ramp.elements
e[0].position=.36;e[0].color=(*lin('#8fe0cf'),1);e[1].position=1;e[1].color=(*lin('#1d62a3'),1);q=e.new(.52);q.color=(*lin('#3fb3c4'),1);q=e.new(.72);q.color=(*lin('#2787bb'),1)
L.new(r.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.28;b.inputs['Specular IOR Level'].default_value=.35
g=N.new('ShaderNodeNewGeometry');no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=.9;no.inputs['Detail'].default_value=3;mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,2.2,1);L.new(g.outputs['Position'],mp.inputs[0]);L.new(mp.outputs[0],no.inputs['Vector']);bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.35;bu.inputs['Distance'].default_value=.4;L.new(no.outputs[0],bu.inputs['Height']);L.new(bu.outputs[0],b.inputs['Normal'])
tr=N.new('ShaderNodeBsdfTransparent');mx=N.new('ShaderNodeMixShader');al=N.new('ShaderNodeMapRange');L.new(sp.outputs[2],al.inputs[0]);al.inputs[1].default_value=.36;al.inputs[2].default_value=.6;al.inputs[3].default_value=.45;al.inputs[4].default_value=1
L.new(al.outputs[0],mx.inputs[0]);L.new(tr.outputs[0],mx.inputs[1]);L.new(b.outputs[0],mx.inputs[2]);L.new(mx.outputs[0],next(n for n in N if n.type=='OUTPUT_MATERIAL').inputs[0])
o=grille('mer',C['x']-3,BX1,BY0,BY1,2,lambda x,y:np.full(x.shape,C['mer']));o.data.materials.append(mm);o.pass_index=2;o.visible_shadow=False
print('sol',time.time()-T0,flush=True)
# --- maisons, objets ---
OBST=[];LAMPES=[];FUMEES=[]  # obstacles : (x,y,r) ; maisons à part
PLANS=json.load(open(S+'/ref/terres-d-aube-nouvelle/contenu/maisons.json'))
def tourner(x,y,r):a=math.radians(r);return x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a)
for m in D['maisons']:
    x,y=m['ou'];poser(m['modele'],x,y,m['tourne'])
    for q in PLANS[m['modele']]['plus']:
        if q[0]=='Lantern_Wall':dx,dy=tourner(q[1],-(q[3]+.75),m['tourne']);LAMPES.append((x+dx,y+dy,q[2]+.15,1))
        if 'Chimney' in q[0]:dx,dy=tourner(q[1],-q[3],m['tourne']);h=max((mt@Vector(c)).z for o,mt in PIECES[q[0]] for c in o.bound_box) if q[0] in PIECES else 2.2;FUMEES.append((x+dx,y+dy,q[2]+h))
t=D['arbre_place'];poser(t['modele'],*t['ou'],t['tourne'],t['echelle']);OBST.append((*t['ou'],t['rayon']))
for q in D['objets']:
    n,x,y,r,e,ra=q[:6];z=q[6] if len(q)>6 else 0;poser(n,x,y,r,e,z+(float(hauteur(x,y)) if z==0 else 0))
    if ra:OBST.append((x,y,ra))
for a,b in D['clotures']:
    a,b=np.array(a),np.array(b);l=np.hypot(*(b-a));n=max(1,round(l/2));r=math.degrees(math.atan2(*(b-a)[::-1]));k=l/n/2
    for i in range(n):
        p=a+(b-a)*(i+.5)/n
        M=Matrix.Translation((*p,0))@Matrix.Rotation(math.radians(r),4,'Z')@Matrix.Diagonal((k,1,1,1))
        for o,mm_ in PIECES['Prop_WoodenFence_Single']:
            z=bpy.data.objects.new('cloture',o.data);z.matrix_world=M@mm_;s.collection.objects.link(z);z.pass_index=5
p=D['ponton'];z=p['hauteur']
for i,x in enumerate(np.arange(p['de'][0]+1,p['a'][0],2)):
    poser('Floor_WoodDark',x,p['de'][1],0,1,z)
    for sy in(-.95,.95):poser('Corner_Exterior_Wood',x,p['de'][1]+sy,0,1,z-2.75)
for q in D['lanternes']:
    x,y=q[:2];h=q[2] if len(q)>2 else 0;poser('Corner_Exterior_Wood',x,y,0,.85,h-.1);poser('Lantern_Wall',x,y-.1,0,.75,h+1.35);LAMPES.append((x,y-.72,h+1.5,1.25));OBST.append((x,y,.2))
for m in D['massifs']:
    for i in range(m['colonnes']):
        for j in range(m['rangees']):
            dx,dy=tourner(i*m['pas'][0],j*m['pas'][1],m['tourne']);poser(m['fleur'],m['de'][0]+dx,m['de'][1]+dy,rng.uniform(0,360),m['echelle']*rng.uniform(.88,1.12))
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
def libre(x,y,g,mg):
    if x-cote(y)>-2.2 or dcr(x,y)<g['ecart_chemin'] or dans_maison(x,y,mg):return False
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
        E.append((x,y));n+=1;e=rng.uniform(*g['echelle']);poser(g['modeles'][rng.integers(len(g['modeles']))],x,y,rng.uniform(0,360),e)
        if g.get('rayon'):OBST.append((x,y,g['rayon']*e))
for n,x,y,e in V['isoles']:poser(n,x,y,rng.uniform(0,360),e);OBST.append((x,y,.5*e))
bois=lambda x,y:(x<-20.5 or y>17.5 or y<-15.5) and not(-3<x<5 and y>15)
semer(V['sapins'],lambda x,y:(y>18.5 or x<-22.5),1.5);semer(V['arbres'],lambda x,y:bois(x,y),2)
semer(V['rochers'],lambda x,y:not masque(x,y,0),.6)
semer(V['buissons'],lambda x,y:True,.35);semer(V['fleurs'],lambda x,y:True,.15);semer(V['cailloux'],lambda x,y:True,.2)
g=V['herbe'];nb=int(g['densite']*(BX1-BX0)*(BY1-BY0));xs,ys=rng.uniform(BX0,cote(0)+3,nb),rng.uniform(BY0,BY1,nb);dd=dist_chemin(xs,ys);bz=np.array([n1[min(len(gy)-1,int((b-BY0)*R)),min(len(gx)-1,int((a-BX0)*R))] for a,b in zip(xs,ys)])
TOUF=[]
for x,y,d,q in zip(xs,ys,dd,bz):
    if d+q*.2<g['ecart_chemin'] or x-cote(y)>-1.7+q*.3 or dans_maison(x,y,-.1):continue
    if any(abs(x-(m['de'][0]+(m['colonnes']-1)*m['pas'][0]/2))<m['colonnes']*m['pas'][0]/2+.1 and abs(y-(m['de'][1]+(m['rangees']-1)*m['pas'][1]/2))<m['rangees']*m['pas'][1]/2+.1 for m in D['massifs']):continue
    TOUF.append((x,y,rng.uniform(0,2*np.pi),rng.uniform(*g['echelle'])*(1 if d>.8 else .75)))
# Les touffes d'herbe sont fondues en 48 objets : des milliers d'objets séparés seraient trop lents.
TOUF=np.array(TOUF)
for o,m in PIECES[g['modele']]:
    me=o.data;nv,nl,npo=len(me.vertices),len(me.loops),len(me.polygons);co=np.empty(nv*3);me.vertices.foreach_get('co',co);co=co.reshape(-1,3)@np.array(m)[:3,:3].T+np.array(m)[:3,3]
    li=np.empty(nl,int);me.loops.foreach_get('vertex_index',li);ls=np.empty(npo,int);me.polygons.foreach_get('loop_start',ls);uv=np.empty(nl*2);me.uv_layers[0].data.foreach_get('uv',uv)
    for k in range(48):
        T=TOUF[k::48];n=len(T);ca,sa=np.cos(T[:,2]),np.sin(T[:,2]);v=np.empty((n,nv,3))
        v[...,0]=T[:,3,None]*(ca[:,None]*co[:,0]-sa[:,None]*co[:,1])+T[:,0,None];v[...,1]=T[:,3,None]*(sa[:,None]*co[:,0]+ca[:,None]*co[:,1])+T[:,1,None];v[...,2]=T[:,3,None]*co[:,2]
        w=bpy.data.meshes.new('herbe');w.vertices.add(n*nv);w.vertices.foreach_set('co',v.ravel());w.loops.add(n*nl);w.loops.foreach_set('vertex_index',(li[None]+np.arange(n)[:,None]*nv).ravel());w.polygons.add(n*npo);w.polygons.foreach_set('loop_start',(ls[None]+np.arange(n)[:,None]*nl).ravel())
        w.uv_layers.new().data.foreach_set('uv',np.tile(uv,n));w.materials.append(mh);w.update(calc_edges=True)
        # L'herbe prend la lumière du sol : elle s'y fond au lieu de faire des taches noires.
        w.normals_split_custom_set_from_vertices(np.tile([0,0,1.],(n*nv,1)).tolist())
        z=bpy.data.objects.new('herbe',w);s.collection.objects.link(z);z.pass_index=4;z.visible_shadow=False
print('compose',time.time()-T0,len(TOUF),flush=True)
# --- lumières ---
fond(s,lin(A['ciel'][0]),A['ciel'][1]);so=A['soleil'];soleil(s,lin(so[0]),so[1],so[2],so[3],math.radians(so[4]))
if A['lampes']:
    for x,y,z,k in LAMPES:
        l=bpy.data.lights.new('l','POINT');l.color=lin('#ffb055');l.energy=95*k*A['lampes'];l.shadow_soft_size=.18;o=bpy.data.objects.new('l',l);o.location=(x,y-.1,z+.12);s.collection.objects.link(o)
s.view_settings.exposure=A['exposition']
# --- ce que le jeu doit savoir : où l'on peut marcher ---
if quoi=='plan':
    p=.25;xs,ys=np.arange(X0,X1,p)+p/2,np.arange(Y0,Y1,p)+p/2;X,Y=np.meshgrid(xs,ys);ok=(X-cote(Y)<.8)&(X>-21)&(Y>-15.4)&(Y<17.6);po=D['ponton'];pl=(X>po["de"][0]-3)&(X<po['a'][0]-.5)&(abs(Y-po['de'][1])<.72);ok|=pl
    for m in D['maisons']:
        a=math.radians(-m['tourne']);u=(X-m['ou'][0])*math.cos(a)-(Y-m['ou'][1])*math.sin(a);v=(X-m['ou'][0])*math.sin(a)+(Y-m['ou'][1])*math.cos(a);ok&=~((abs(u)<m['demi'][0]+.35)&(abs(v)<m['demi'][1]+.45))
    for x,y,r in OBST:ok&=np.hypot(X-x,Y-y)>r+.22
    for a,b in D['clotures']:ok&=segs([a,b],X,Y)>.38
    for m in D['massifs']:
        w,h=(m['colonnes']-1)*m['pas'][0],(m['rangees']-1)*m['pas'][1];ok&=~((X>m['de'][0]-.4)&(X<m['de'][0]+w+.4)&(Y>m['de'][1]-.4)&(Y<m['de'][1]+h+.4))
    json.dump({'_lisez-moi':'Fabriqué par outils/decor.py. 1 = on peut marcher. Première ligne = le sud.','pas':p,'origine':[X0,Y0],'angle':45,'lampes':[[round(x,2),round(y,2),round(z,2)] for x,y,z,_ in LAMPES],'fumees':[[round(float(k),2) for k in f] for f in FUMEES],'tuiles':2,'grille':[''.join('1' if k else '0' for k in l) for l in ok]},open(S+'/jeu/contenu/plan.json','w'),ensure_ascii=False,indent=0);print('PLAN',ok.mean());sys.exit()
# --- décor de duel : même village, vu à hauteur d'enfant, en perspective (ARENE=nom de l'arène dans village.json) ---
if os.environ.get('ARENE'):
    from arene import photographier;photographier(s,D,A,quoi,os.environ['ARENE'],int(ppm),ech,cote,C,BX1,BY0,BY1,mm,msol,bord);sys.exit()
# --- prise de vue ---
W,HT=round((X1-X0)*ppm),round((Y1-Y0)*ppm*math.sin(ELEV));camera(s,(X0+X1)/2,(Y0+Y1)/2,0,W,HT,ppm)
r=s.render;s.cycles.samples=ech;r.film_transparent=False;r.use_persistent_data=False
if bord:r.use_border=True;r.use_crop_to_border=True;r.border_min_x,r.border_min_y,r.border_max_x,r.border_max_y=bord
sortie=S+f'/rendu/decor/{quoi}_{int(ppm)}'+('_%g_%g'%(bord[0],bord[1]) if bord else '');os.makedirs(S+'/rendu/decor',exist_ok=True)
if quoi=='donnees':
    v=s.view_layers[0];v.use_pass_position=True;v.use_pass_object_index=True;v.use_pass_material_index=True;[setattr(m,'pass_index',3 if any(k in m.name for k in('Leaves','Vine')) else 0) for m in bpy.data.materials];v.pass_alpha_threshold=.01;s.cycles.use_denoising=False;s.cycles.samples=1;s.cycles.use_adaptive_sampling=False;s.cycles.max_bounces=0;s.cycles.pixel_filter_type='BOX'
    r.image_settings.media_type='MULTI_LAYER_IMAGE' if hasattr(r.image_settings,'media_type') else None;r.image_settings.file_format='OPEN_EXR_MULTILAYER';r.image_settings.color_depth='32';r.filepath=sortie+'.exr'
else:r.image_settings.file_format='PNG';r.image_settings.color_depth='16';r.filepath=sortie+'.png'
import time;t=time.time();print('objets',len(s.objects),W,HT);bpy.ops.render.render(write_still=True);print('RENDU',round(time.time()-t,1),'s',r.filepath)

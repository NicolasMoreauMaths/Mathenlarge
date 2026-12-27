"""La maison de Basile : une image d'ensemble par chantier réussi (maison-00 à maison-12) et une image de près par
problème (scene-01 à scene-12), plus les points du dessin projetés dans l'image (points.json).
Usage : python maison.py <sortie> <largeur> <échantillons> <image> [image…]      ex. : python maison.py img 1200 40 m00 s01
Cotes du « plan A » : terrain 16 × 12 m, maison 8 × 6 m, dalle 0,30 m, murs 2,50 m, arbalétriers 4,70 m."""
import bpy, time, sys, math, random, json, os
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view
T0 = time.time()
SORTIE, LARG, ECH, IMAGES = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
K = os.environ.get('KITS', 'kits/')   # nature-kit/, survival-kit/ et mini-characters/ de Kenney, décompressés
random.seed(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
def mat(nom, c, rug=.7, metal=0, emi=None, force=0):
    m = bpy.data.materials.new(nom); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(c); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    if emi: b.inputs['Emission Color'].default_value = lin(emi); b.inputs['Emission Strength'].default_value = force
    return m
def bois(nom, c1, c2, veine=.35):
    """Bois : teinte propre à chaque planche + veines étirées dans la longueur (axe X local)."""
    m = bpy.data.materials.new(nom); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); oi = N.new('ShaderNodeObjectInfo'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.9,16,16)
    ad = N.new('ShaderNodeVectorMath'); ad.operation = 'ADD'; sc = N.new('ShaderNodeVectorMath'); sc.operation = 'SCALE'; sc.inputs[0].default_value = (7,13,29)
    L.new(oi.outputs['Random'], sc.inputs['Scale']); L.new(tc.outputs['Object'], ad.inputs[0]); L.new(sc.outputs[0], ad.inputs[1]); L.new(ad.outputs[0], mp.inputs[0])
    no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.6; no.inputs['Detail'].default_value = 5; no.inputs['Distortion'].default_value = .6; L.new(mp.outputs[0], no.inputs['Vector'])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = lin(c1); mx.inputs[7].default_value = lin(c2); L.new(oi.outputs['Random'], mx.inputs[0])
    rp = N.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .38; rp.color_ramp.elements[1].position = .62; v = 1-veine; rp.color_ramp.elements[0].color = (v,v*.93,v*.86,1); rp.color_ramp.elements[1].color = (1,1,1,1); L.new(no.outputs[0], rp.inputs[0])
    mu = N.new('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; mu.inputs[0].default_value = 1; L.new(mx.outputs[2], mu.inputs[6]); L.new(rp.outputs[0], mu.inputs[7])
    L.new(mu.outputs[2], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .62
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .12; bp.inputs['Distance'].default_value = .02; L.new(no.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    return m
PIN = bois('pin','#e8b36a','#f3cc8d'); CHENE = bois('chene','#c98a45','#dba05b'); BARD = bois('bardage','#c9743b','#dc8c4e',.28)
PONT = bois('pont','#b98a5a','#cda070'); BLEU = bois('porte','#2f55b8','#3a63c9',.18); TUILE = bois('tuiles','#33475f','#4a627e',.25)
BLANC = mat('blanc','#fbf7ee',.5); BETON = mat('beton','#b9bcbc',.9); METAL = mat('metal','#8d959c',.35,.9); CORDE = mat('corde','#e23b2e',.6)
VERRE = mat('verre','#8fc4e6',.08); LUEUR = mat('lueur','#ffd37a',.3,0,'#ffbe55',3.2); AMP = mat('ampoule','#ffd668',.3,0,'#ffb83a',2.2); JAUNE = mat('jaune','#ffc814',.4); BRIQUE = mat('brique','#b5573f',.85); NOIR = mat('noir','#23282e',.5)

etape = 0; OBJ = {}
def range_(o): OBJ.setdefault(etape, []).append(o); return o
CS = [(x,y,z) for x in (-.5,.5) for y in (-.5,.5) for z in (-.5,.5)]; CF = [(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
def cube(L, l, e):                                 # créé sans opérateur : bien plus rapide avec des milliers de pièces
    d = bpy.data.meshes.new('p'); d.from_pydata([(x*L,y*l,z*e) for x,y,z in CS],[],CF); o = bpy.data.objects.new('p',d); S.collection.objects.link(o); return o
def boule(r, c, m):
    global MB
    if 'MB' not in globals():
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1); b = bpy.context.object; bpy.ops.object.shade_smooth(); MB = b.data; bpy.data.objects.remove(b)
    o = bpy.data.objects.new('b',MB.copy()); S.collection.objects.link(o); o.location = c; o.scale = (r,r,r); o.data.materials.append(m); return range_(o)
def poutre(a, b, l, e, m, haut=(0,0,1), bis=.012):
    """Pièce de a vers b ; l : largeur (perpendiculaire à « haut »), e : épaisseur (selon « haut »)."""
    a, b = Vector(a), Vector(b); x = b-a; L = x.length; x.normalize(); h = Vector(haut); y = h.cross(x); y.normalize(); z = x.cross(y)
    o = cube(L,l,e)
    o.matrix_world = Matrix.Translation((a+b)/2) @ Matrix((x,y,z)).transposed().to_4x4()
    o.data.materials.append(m); B = o.modifiers.new('b','BEVEL'); B.width = min(bis, e*.3, l*.3); B.segments = 2
    return range_(o)
def boite(c, d, m, bis=.012): return poutre((c[0]-d[0]/2,c[1],c[2]), (c[0]+d[0]/2,c[1],c[2]), d[1], d[2], m, bis=bis)
def cyl(c, r, h, m, r2=None, seg=32):
    bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, location=c); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth_by_angle(angle=.6); return range_(o)
def objet(f, pos, ech, rot=0):
    av = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f); nv = [o for o in bpy.data.objects if o not in av]
    e = bpy.data.objects.new('e', None); S.collection.objects.link(e)
    for o in nv:
        if o.parent is None: o.parent = e
        range_(o)
    e.location = pos; e.scale = (ech,)*3; e.rotation_euler = (0,0,rot); return e

NAT = K+'nature-kit/Models/GLTF format/'; SUR = K+'survival-kit/Models/GLB format/'; PER = K+'mini-characters/Models/GLB format/'
SAPIN = bois('ossature','#e9bd7c','#f4d29b'); BRUT = bois('brut','#e0b27a','#ecc593',.25); PEINT = bois('peint','#5f8f86','#6b9c92',.10)
TOIT = bois('tuiles2','#b2482f','#cc6242',.2); ROUGE = mat('porte2','#c8452c',.5); DALLE = mat('dalle','#c9c8c2',.95); FILET = mat('filet','#ff7a1a',.6)
NEIGE = mat('neige','#f7fbff',.8); ALU = mat('alu','#c3c9ce',.35,.7); GRAVIER = mat('gravier','#a99f90',1)
L2, P, DAL, H, T = 4.0, 6.0, .30, 2.5, 2.468     # demi-largeur, profondeur, dalle, murs, hauteur du toit
ZM = DAL+H; TX, TY0, TY1 = 8.0, -4.2, 7.8         # haut des murs ; terrain (16 × 12)
COND = []                                          # (objet, test sur (état, scène))
def pose(f):                                       # tout ce qui vient d'être créé depuis le dernier appel suit la règle f
    for o in OBJ.pop(0, []): COND.append((o, f))

# ─── le terrain ───
herbe = mat('herbe','#7fb84e',.95); n = herbe.node_tree; no = n.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = .7; no.inputs['Detail'].default_value = 7
RP = n.nodes.new('ShaderNodeValToRGB'); RP.color_ramp.elements[0].position=.35; RP.color_ramp.elements[1].position=.68
tc = n.nodes.new('ShaderNodeTexCoord'); n.links.new(tc.outputs['Object'], no.inputs['Vector'])
n.links.new(no.outputs[0], RP.inputs[0]); n.links.new(RP.outputs[0], n.nodes['Principled BSDF'].inputs['Base Color'])
terre = mat('terre','#8a5f3c',.95); sable = mat('sable','#cda878',.95)
cy = (TY0+TY1)/2
boite((0,cy,-.2),(2*TX+1.6,TY1-TY0+1.6,.4),herbe,.12); boite((0,cy,-.62),(2*TX+1.3,TY1-TY0+1.3,.5),terre,.12)
pose(lambda e,s: True)
boite((0,P/2,.006),(2*L2+1.8,P+1.8,.012),sable,.004); pose(lambda e,s: 1<=e<10)
ARBRES = [('tree_oak',-7.1,6.9,2.6),('tree_default',6.9,6.9,2.7),('tree_detailed',-7.2,3.2,2.1),('tree_thin',3.6,7.35,2.4)]
for nom,x,y,e in ARBRES:
    objet(NAT+nom+'.glb',(x,y,0),e,x); pose(lambda e,s: not 6<=e<10)
    objet(NAT+nom+'_fall.glb',(x,y,0),e,x); pose(lambda e,s: 6<=e<10)
for nom,x,y,e in [('tree_pineRoundC',-5.6,7.2,2.6),('tree_pineTallA_detailed',-.6,7.4,2.6),('tree_pineRoundE',7.3,4.9,1.9)]: objet(NAT+nom+'.glb',(x,y,0),e*1.2,x)
for nom,x,y,e in [('rock_smallA',-7.2,-2.9,1.7),('rock_smallC',7.2,-3.4,1.8),('grass_leafs',-6.4,-3.6,2),('grass_leafsLarge',5.8,-3.5,2),('grass_leafs',-7.3,.6,2)]: objet(NAT+nom+'.glb',(x,y,0),e)
pose(lambda e,s: True)
for i,(x,y) in enumerate([(-6.2,-2.4),(-5.6,-3.2),(-6.9,-1.6),(6.6,-2.6),(5.3,-3.2),(-6.8,1.8),(-6.0,4.6),(2.2,-3.7),(-2.6,-3.6),(6.9,3.4)]): objet(NAT+['flower_yellowA','flower_purpleA','flower_redA'][i%3]+'.glb',(x,y,0),1.9,i)
pose(lambda e,s: e<6)
FEUILLE = [mat('f1','#d9822b',.9),mat('f2','#c4532d',.9),mat('f3','#e3b23c',.9)]
for i in range(130):
    x,y = random.uniform(-TX,TX),random.uniform(TY0,TY1)
    if abs(x)<L2+.6 and -.6<y<P+.6: continue
    o = boite((x,y,.02),(.16,.11,.012),FEUILLE[i%3],.002); o.rotation_euler = (random.uniform(-.2,.2),0,random.uniform(0,6))
pose(lambda e,s: 7<=e<10)
# ─── 1 : la clôture (panneaux de 3,5 m sur le terrain de 16 × 12) ───
def cloture(a,b,nb):
    a,b = Vector(a),Vector(b)
    for i in range(nb+1):
        q = a+(b-a)*i/nb; poutre(q,q+Vector((0,0,1.0)),.09,.09,PIN,(1,0,0))
    for z in (.42,.82): poutre(a+Vector((0,0,z)),b+Vector((0,0,z)),.04,.11,SAPIN)
cloture((-TX,TY1,0),(TX,TY1,0),5); cloture((-TX,TY0,0),(-TX,TY1,0),4); cloture((TX,TY0,0),(TX,TY1,0),4)
pose(lambda e,s: e>=1)
cloture((-TX,TY0,0),(-1.2,TY0,0),2); cloture((1.2,TY0,0),(TX,TY0,0),2); pose(lambda e,s: e>=1 and s in (0,12))
for x,y in [(-TX,TY0),(TX,TY0),(TX,TY1),(-TX,TY1)]: poutre((x,y,0),(x,y,.7),.1,.1,ROUGE,(1,0,0))
pose(lambda e,s: e==0)
# ─── 2 : piquets et cordeaux ───
def cordeaux(dx):
    c = [(-L2,0),(L2,0),(L2+dx,P),(-L2+dx,P)]
    for x,y in c: poutre((x,y,-.05),(x,y,.55),.1,.1,PIN,(1,0,0))
    for i in range(4): poutre((*c[i],.4),(*c[(i+1)%4],.4),.035,.035,CORDE)
    return c
c = cordeaux(-.4); poutre((*c[0],.42),(*c[2],.42),.03,.03,JAUNE); pose(lambda e,s: s==2)
cordeaux(0); pose(lambda e,s: s==3 or (e==2 and s==0))
boite((0,P/2,.03),(2*L2,P,.06),GRAVIER,.01); pose(lambda e,s: s==3 or e==2)
# ─── 3 : la dalle ───
boite((0,P/2,DAL/2),(2*L2,P,DAL),DALLE,.02); pose(lambda e,s: e>=3)
# ─── 4 et 5 : l'ossature ; ouvertures de la façade et du côté droit ───
PX0,PX1,PH = -2.9,-1.9,2.0; F1 = (-.9,.5); F2 = (1.6,3.0); FZ0,FZ1 = DAL+.95,DAL+2.0; G1 = (3.4,4.9)
e = .14
def mur(p, a, b, trous=(), pas=1.6, echarpe=()):
    """p(t,z) donne un point du mur ; a et b : extrémités."""
    n = Vector(p(a,1))-Vector(p(b,1)); n.normalize()
    for z in (DAL+.05,ZM-.05): poutre(p(a,z),p(b,z),e,.1,SAPIN)
    k = round((b-a)/pas); ts = [a+e/2+(b-a-e)*i/k for i in range(k+1)]
    ts = [t for t in ts if not any(u-.06<t<v+.06 for u,v,_,_ in trous)]
    for u,v,z0,z1 in trous:
        ts += [u-.05,v+.05]
        for z in ([z0-.05] if z0>DAL+.1 else [])+[z1+.05]: poutre(p(u-.05,z),p(v+.05,z),e,.1,SAPIN)
    for t in ts: poutre(p(t,DAL+.1),p(t,ZM-.1),e,.1,SAPIN,n)
    return n
gauche = lambda t,z: (-L2+e/2,t,z); droite = lambda t,z: (L2-e/2,t,z); avant = lambda t,z: (t,e/2,z); fond = lambda t,z: (t,P-e/2,z)
mur(gauche,0,P,pas=1.5); pose(lambda e,s: e>=4 or s==4)
mur(fond,-L2+e,L2-e); pose(lambda e,s: e>=4)
TA = [(PX0,PX1,DAL,DAL+PH),(*F1,FZ0,FZ1),(*F2,FZ0,FZ1)]
mur(avant,-L2+e,L2-e,TA); pose(lambda e,s: e>=5)
mur(droite,0,P,[(*G1,FZ0,FZ1)],pas=1.62); pose(lambda e,s: e>=5 or s==5)
poutre(droite(.12,DAL+.12),droite(1.6,ZM-.12),.1,.07,CHENE,(1,0,0)); pose(lambda e,s: e>=5)
poutre(gauche(.12,DAL+.12),gauche(1.5,ZM-.12),.1,.07,CHENE,(1,0,0)); poutre(gauche(P-.12,DAL+.12),gauche(P-1.5,ZM-.12),.1,.07,CHENE,(1,0,0)); pose(lambda e,s: e>=5)
YE = .5                                             # étai du premier mur
poutre((-L2+e,YE,DAL+2.3),(-L2+e+1.0,YE,DAL+.03),.09,.09,CHENE,(0,1,0)); poutre((-L2+e+.9,YE-.25,DAL+.03),(-L2+e+.9,YE+.25,DAL+.03),.1,.06,CHENE); pose(lambda e,s: s==4 or e==4)
# ─── 6 : les fermes ───
def ferme(y):
    poutre((-L2,y,ZM+.07),(L2,y,ZM+.07),.1,.14,CHENE); poutre((0,y,ZM+.12),(0,y,ZM+T-.08),.1,.12,CHENE,(0,1,0))
    for s in (-1,1): poutre((s*L2,y,ZM+.05),(0,y,ZM+T),.1,.15,CHENE)
    for s in (-1,1): poutre((0,y,ZM+.3),(s*L2/2,y,ZM+T/2-.06),.08,.09,CHENE)
ferme(.07); pose(lambda e,s: e>=6 or s==6)
for i in range(1,5): ferme(.07+(P-.14)*i/4)
pose(lambda e,s: e>=6)
# ─── 7 : pannes, volige et bardage brut ───
RF = .5
nrm = lambda s: Vector((s*T,0,L2)).normalized()
def bande(s, u0, u1, y0, y1, ep, m, dz=.1):
    """bande du pan s entre les fractions u0 et u1 de la pente (0 = faîtage)."""
    a = Vector((0,0,ZM+T+dz)); b = Vector((s*L2,0,ZM+dz)); q0,q1 = a+(b-a)*u0,a+(b-a)*u1; c = (q0+q1)/2
    return poutre(c+Vector((0,y0,0)),c+Vector((0,y1,0)),(q1-q0).length,ep,m,nrm(s),.008)
for s in (-1,1):
    for t in (0.02,.25,.5,.75,.98): bande(s,t-.012,t+.012,-RF,P+RF,.12,SAPIN,.13)
pose(lambda e,s: e>=7)
for s in (-1,1):
    for i in range(18): bande(s,i*.0625,i*.0625+.055,-RF,P+RF,.03,SAPIN,.23)
pose(lambda e,s: e>=7 )
def bardage(plan, a, b, m, trous=(), nbp=13):
    hp = H/nbp
    for i in range(nbp):
        z = DAL+hp*(i+.5); segs = [(a,b)]
        for t0,t1,z0,z1 in trous:
            if z0 < z < z1: segs = [s for g in segs for s in ((g[0],min(g[1],t0)),(max(g[0],t1),g[1])) if s[1]-s[0]>.02]
        for s in segs:
            A,B = {'f':((s[0],-.03,z),(s[1],-.03,z)),'a':((s[0],P+.03,z),(s[1],P+.03,z)),'g':((-L2-.03,s[0],z),(-L2-.03,s[1],z)),'d':((L2+.03,s[0],z),(L2+.03,s[1],z))}[plan]
            poutre(A,B,.045,hp-.012,m,(0,0,1),.01)
def pignon(m):
    hp = .2
    for y in (-.03,P+.03):
        for i in range(13):
            z = ZM+hp*(i+.5); xl = L2*(1-(z+hp/2-ZM)/T)+.05
            if z+hp/2 < ZM+T and xl>.05: poutre((-xl,y,z),(xl,y,z),.045,hp-.012,m,(0,0,1),.01)
def habillage(m):
    bardage('a',-L2-.05,L2+.05,m); bardage('g',-.05,P+.05,m); bardage('d',-.05,P+.05,m,[(*G1,FZ0,FZ1)]); bardage('f',-L2-.05,L2+.05,m,[(PX0,PX1,0,DAL+PH),(*F1,FZ0,FZ1),(*F2,FZ0,FZ1)]); pignon(m)
habillage(BRUT); pose(lambda e,s: e==8)
habillage(PEINT)
for x in (-L2-.03,L2+.03): poutre((x,-.05,DAL),(x,-.05,ZM),.13,.09,BLANC,(0,1,0))
pose(lambda e,s: e>=9)
# échelle contre le mur droit
XE, YL = .75, .9
def echelle(x0, z1, dx, y):
    a,b = Vector((x0+dx,y,0)),Vector((x0,y,z1)); d = (b-a).normalized(); b = b+d*.55
    for s in (-.22,.22): poutre(a+Vector((0,s,0)),b+Vector((0,s,0)),.05,.09,ALU,d.cross(Vector((0,1,0))))
    k = int((b-a).length/.3)
    for i in range(1,k): q = a+(b-a)*i/k; poutre(q+Vector((0,-.22,0)),q+Vector((0,.22,0)),.035,.05,ALU)
echelle(L2+.1,ZM,XE,YL); pose(lambda e,s: s==7 or (e in (6,7,8) and s==0))
poutre((L2+.08,-RF,ZM-.05),(L2+.08,P+RF,ZM-.05),.12,.1,ALU); pose(lambda e,s: s==7)
# ─── 8 : les tuiles ───
def tuiles(s):
    nb = 13; g = 1.10/nb
    for i in range(nb):
        y = -RF-.05
        while y < P+RF+.04:
            y1 = min(y+random.uniform(.32,.4), P+RF+.05)
            if P+RF+.05-y1 < .14: y1 = P+RF+.05
            o = bande(s,i*g-.005,(i+1.22)*g,y+.004,y1-.004,.045,TOIT,.31-i*.0); y = y1
def rive(s):
    for y in (-RF-.08,P+RF+.08): poutre((s*L2*1.13,y,ZM+.2-T*.13),(0,y,ZM+T+.2),.05,.2,BLANC)
tuiles(-1); tuiles(1); poutre((0,-RF-.08,ZM+T+.36),(0,P+RF+.08,ZM+T+.36),.26,.08,TOIT); rive(-1); rive(1)
boite((1.7,4.2,ZM+T-.2),(.6,.6,1.9),BRIQUE,.02); boite((1.7,4.2,ZM+T+.78),(.74,.74,.1),BETON,.02)
pose(lambda e,s: e>=8)
# ─── 9 : porte et fenêtres ───
VITRES = []
cx = (PX0+PX1)/2
for i in range(5):
    lx = (PX1-PX0-.04)/5; x = PX0+.02+lx*(i+.5); poutre((x,-.02,DAL+.02),(x,-.02,DAL+PH-.02),lx-.01,.05,ROUGE,(0,1,0),.008)
for x in (PX0-.05,PX1+.05): poutre((x,-.065,DAL),(x,-.065,DAL+PH+.1),.1,.05,BLANC,(0,1,0))
poutre((PX0-.1,-.07,DAL+PH+.05),(PX1+.1,-.07,DAL+PH+.05),.06,.1,BLANC)
boule(.05,(PX1-.14,-.11,DAL+1.0),JAUNE)
def fenetre(plan,a,b):
    z0,z1 = FZ0,FZ1
    if plan=='f': p = lambda t,z,d: (t,-.03-d,z); n = (0,1,0)
    else: p = lambda t,z,d: (L2+.03+d,t,z); n = (1,0,0)
    VITRES.append(poutre(p(a,(z0+z1)/2,-.03),p(b,(z0+z1)/2,-.03),z1-z0,.02,VERRE,n,.001))
    for z in (z0-.05,z1+.05): poutre(p(a-.1,z,.035),p(b+.1,z,.035),.1,.05,BLANC,n)
    for t in (a-.05,b+.05): poutre(p(t,z0-.02,.035),p(t,z1+.02,.035),.1,.05,BLANC,n)
    poutre(p((a+b)/2,z0,.01),p((a+b)/2,z1,.01),.045,.035,BLANC,n); poutre(p(a,(z0+z1)/2,.01),p(b,(z0+z1)/2,.01),.045,.035,BLANC,n)
fenetre('f',*F1); fenetre('f',*F2); fenetre('d',*G1)
boite((cx,-.35,DAL/2-.02),(1.5,.7,DAL-.04),DALLE,.02); boite((cx,-.85,.07),(1.5,.4,.14),DALLE,.02)
pose(lambda e,s: e>=9)
# ─── 10 : l'auvent (débord 1 m, jambes de force) ───
ZA, DA, JA = DAL+PH+.32, 1.05, .8
def auvent(dz):
    A = Vector((0,-.06,ZA)); B = Vector((0,-.06-DA,ZA+dz))
    for x in (cx-.8,cx+.8):
        d = Vector((x,0,0)); poutre(A+d,B+d,.08,.09,CHENE); poutre(B+d,d+Vector((0,-.06,ZA-JA)),.07,.08,CHENE); poutre(d+Vector((0,-.07,ZA-JA-.1)),d+Vector((0,-.07,ZA+.05)),.08,.07,CHENE,(0,1,0))
    for i in range(6):
        y = i/5; q = A+(B-A)*y+Vector((cx,0,.07)); poutre(q-Vector((.98,0,0)),q+Vector((.98,0,0)),.24,.045,TOIT,(0,-(dz)/DA+.0,1))
auvent(-.09); pose(lambda e,s: s==10)
auvent(0); pose(lambda e,s: e>=10)
for i in range(3): boite((cx+.1*(-1)**i,-1.55-i*.8,.02),(.8,.5,.05),BETON,.02)
pose(lambda e,s: e>=10)
# ─── 11 : la terrasse triangulaire (3 × 3,6 m) contre le mur droit ───
TA0, TL, TW, ZT = .9, 3.6, 3.0, .28                # départ sur le mur, longueur le long du mur, avancée
nb = 20
for i in range(nb):
    y = TA0+TL*(i+.5)/nb; x = TW*(1-(i+1)/nb)
    if x>.05: poutre((L2+.06,y,ZT-.02),(L2+.06+x+.05,y,ZT-.02),TL/nb-.015,.05,PONT)
R0,R1,R2 = (L2+.06,TA0),(L2+.06+TW,TA0),(L2+.06,TA0+TL)
for a,b in ((R0,R1),(R1,R2)): poutre((*a,ZT-.12),(*b,ZT-.12),.08,.2,CHENE)
for x,y in (R1,(L2+TW/2,TA0)): poutre((x,y,0),(x,y,ZT-.05),.12,.12,CHENE,(1,0,0))
pose(lambda e,s: e>=11 or s==11)
for k in range(5):
    q = Vector((*R1,0)).lerp(Vector((*R2,0)),k/4*.97); poutre(q+Vector((0,0,ZT)),q+Vector((0,0,ZT+.85)),.07,.07,BLANC,(1,0,0))
for z in (.45,.85): poutre((*R1,ZT+z),(R2[0],R2[1]-.1,ZT+z),.05,.07,BLANC)
pose(lambda e,s: e>=11)
# ─── 12 : le poteau et la guirlande ───
XP, HP = -7.0, 2.5
poutre((XP,-.4,0),(XP,-.4,HP),.12,.12,CHENE,(1,0,0)); pose(lambda e,s: e>=12 or s==12)
F_ = Vector((0,-RF-.12,ZM+T+.1)); G_ = Vector((XP,-.4,HP))
def guirlande(A,B,nb,creux):
    pts = [A.lerp(B,i/nb)-Vector((0,0,creux*4*(i/nb)*(1-i/nb))) for i in range(nb+1)]
    for i in range(nb): poutre(pts[i],pts[i+1],.02,.02,NOIR,(0,1,0))
    for q in pts:
        boule(.085,q-Vector((0,0,.08)),AMP)
guirlande(F_,G_,22,.25); pose(lambda e,s: e>=12)
random.seed(3)
# neige : tapis, toit, congères
boite((0,cy,.02),(2*TX+1.5,TY1-TY0+1.5,.06),NEIGE,.03)
for s in (-1,1): bande(s,0,1.11,-RF-.02,P+RF+.02,.1,NEIGE,.42)
boite((cx,-.6,ZA+.14),(1.95,1.15,.07),NEIGE,.03); boite((1.7,4.2,ZM+T+.87),(.7,.7,.09),NEIGE,.03)
for i in range(16):
    x,y = [(-L2-.4,.5+i*.7),(L2+.3,4.9+i*.1),(-3.5+i*.6,-3.3),(6.5-i*.1,-2.5)][i%4]
    r_ = random.uniform(.3,.6); boule(r_,(x,y,0),NEIGE).scale = (1.4*r_,r_,.35*r_)
pose(lambda e,s: e>=12)
# ─── le matériel et les personnages ───
for i in range(5):
    for j in range(6-i): poutre((-7.2,-1.6+j*.2+i*.1,.08+i*.11),(-4.9,-1.6+j*.2+i*.1,.08+i*.11),.17,.09,SAPIN)
pose(lambda e,s: 1<=e<8 and s!=1)
objet(SUR+'workbench.glb',(5.9,-1.9,0),2.6,.3); objet(SUR+'bucket.glb',(4.9,-2.3,0),2.4,1); pose(lambda e,s: 1<=e<10 and s in (0,2,3))
for i in range(4):
    for j in range(3): boite((5.6+j*.62,-2.4+0*i,.1+i*.16),(.56,.9,.14),TOIT,.02)
pose(lambda e,s: e in (6,7) and s==0)
def perso(nom, pos, rot, f, anim='idle', image=8, ech=2.1):
    av = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=PER+nom+'.glb'); nv = [o for o in bpy.data.objects if o not in av]
    ro = bpy.data.objects.new('p',None); S.collection.objects.link(ro)
    for o in nv:
        if o.parent is None: o.parent = ro
        if o.animation_data:
            for t in o.animation_data.nla_tracks: t.mute = True
            act = [a for a in bpy.data.actions if a.name.split('.')[0]==anim]
            if act: o.animation_data.action = act[-1]; o.animation_data.action_slot = act[-1].slots[0] if hasattr(act[-1],'slots') and len(act[-1].slots) else None
        range_(o)
    ro.location = pos; ro.scale = (ech,)*3; ro.rotation_euler = (0,0,rot); pose(f)
B = 'character-worker'
AC = math.radians
perso(B,(-2.6,-2.6,0),AC(20),lambda e,s: s==0 and e in (0,1,2)); perso(B,(-1.2,3.0,DAL),AC(20),lambda e,s: s==0 and e in (3,4,5))
perso(B,(5.6,-1.2,0),AC(50),lambda e,s: s==0 and e in (6,7,8)); perso(B,(-.6,-2.6,0),AC(25),lambda e,s: s==0 and e in (9,10,11))
for k,(nom,x,y,r) in enumerate([(B,-.6,-1.9,25),('character-female-b',.7,-1.7,25),('character-male-e',1.8,-1.9,20)]): perso(nom,(x,y,.05),AC(r),lambda e,s: s in (0,12) and e>=12)
POS = {1:(-5.2,-2.4,0,15),2:(5.3,-1.6,0,60),3:(-5.3,-1.2,0,-30),4:(-1.6,.4,DAL,-70),5:(5.4,3.3,0,120),6:(-1.4,-.9,DAL*0,-10),7:(5.9,.5,0,-50),9:(4.9,-1.0,0,-20),10:(-.2,-2.6,0,-75),11:(6.9,3.9,0,40),12:(-5.0,-1.4,0,-20)}
for s_,(x,y,z,r) in POS.items(): 
    if s_<12: perso(B,(x,y,z),AC(r),lambda e,s,s_=s_: s==s_)
    else: perso(B,(x,y,z),AC(r),lambda e,s,s_=s_: s==s_ and e<12)

# ─── saisons ───
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; BG = w.node_tree.nodes['Background']
s = bpy.data.lights.new('soleil','SUN'); s.angle = .07; so = bpy.data.objects.new('soleil',s); so.rotation_euler = (AC(50),AC(4),AC(34)); S.collection.objects.link(so)
VERTS = [m for m in bpy.data.materials if m.use_nodes and any(k in m.name.lower() for k in ('leaf','leaves','grass')) and m.name!='herbe']
def teinte(m,c): m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = lin(c)
def saison(e):
    k = 0 if e<3 else 1 if e<6 else 2 if e<10 else 3 if e<12 else 4
    a,b = [('#6fae45','#9ccb5b'),('#7da63c','#bcc254'),('#8d9a45','#c0a650'),('#8f9a6a','#aeb089'),('#e9f1f8','#ffffff')][k]
    RP.color_ramp.elements[0].color = lin(a); RP.color_ramp.elements[1].color = lin(b)
    for m in VERTS:
        n_ = m.name.lower()
        if 'fall' in n_ or 'autumn' in n_: teinte(m,'#d9822b' if 'dark' not in n_ else '#b9552a')
        elif 'grass' in n_: teinte(m,['#5da43c','#7da83c','#a39a48','#8f9a6a','#dfeaf2'][k])
        else: teinte(m,['#4fa84f','#3f9148','#3f8a50','#7d8f74','#eef5fa'][k] if 'dark' not in n_ else ['#2f8a4a','#2c7a43','#2c7446','#5b7a66','#d5e4ee'][k])
    BG.inputs[0].default_value = lin(['#cfe4f7','#d9e6f2','#f0dfca','#d3dde8','#41538a'][k]); BG.inputs[1].default_value = [.75,.75,.7,.85,.75][k]
    s.energy = [3.5,3.9,3.3,2.6,1.1][k]; s.color = [(1,.95,.86),(1,.93,.80),(1,.84,.62),(.95,.96,1),(.6,.7,1)][k]
    for v in VITRES: v.data.materials[0] = LUEUR if e>=12 else VERRE
for y,x in ((-1.2,cx),(-1.0,2.9),(-3.6,1.0)):                  # lumière chaude qui sort de la maison, le soir
    l = bpy.data.lights.new('soir','POINT'); l.energy = 90; l.color = (1,.7,.35); l.shadow_soft_size = .4; o = bpy.data.objects.new('soir',l); o.location = (x,y,1.9); S.collection.objects.link(o); COND.append((o,lambda e,s: e>=12))

# ─── caméras : cible, position, focale ; points du dessin ───
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c',cam); S.collection.objects.link(co); S.camera = co
def vise(cible, az, ht, dist, foc):
    c = Vector(cible); a = AC(az); h = AC(ht); co.location = c+Vector((math.sin(a)*math.cos(h),-math.cos(a)*math.cos(h),math.sin(h)))*dist; co.rotation_euler = (c-co.location).to_track_quat('-Z','Y').to_euler(); cam.lens = foc
xw = -L2+e
SCENES = {   # état affiché, caméra, points
 1:(0,((0,1.8,.2),14,42,44,68),{'A':(-TX,TY0,.05),'B':(TX,TY0,.05),'C':(TX,TY1,.05),'D':(-TX,TY1,.05)}),
 2:(1,((-.1,2.9,.2),10,50,30,72),{'A':(-L2,0,.42),'B':(L2,0,.42),'C':(L2-.4,P,.42)}),
 3:(1.5,((0,2.7,.2),10,50,30,72),{'A':(-L2,0,.42),'B':(L2,0,.42),'C':(L2,P,.42),'D':(-L2,P,.42)}),
 4:(3,((-2.6,.5,1.45),9,9,13,72),{'M':(xw,YE,DAL+2.3),'P':(xw,YE,DAL),'E':(xw+1.0,YE,DAL)}),
 5:(4,((L2,1.9,1.6),84,10,15,74),{'R':(L2,.07,DAL),'S':(L2,1.62,DAL),'T':(L2,1.62,ZM),'U':(L2,.07,ZM)}),
 6:(5,((0,.0,3.1),7,8,24,70),{'B':(-L2,0,ZM+.05),'C':(L2,0,ZM+.05),'A':(0,0,ZM+T+.05),'H':(0,0,ZM+.05)}),
 7:(6,((L2-.1,YL,1.7),7,7,15,88),{'M':(L2+.1,YL,0),'G':(L2+.1,YL,ZM),'E':(L2+.1+XE,YL,0)}),
 8:(7,((1.8,2.6,3.6),58,34,27,72),{'A':(0,-.0,ZM+T+.27),'B':(L2,-.0,ZM+.27),'E':(L2,P,ZM+.27),'F':(0,P,ZM+T+.27)}),
 9:(8,((.3,0,2.6),6,7,25,72),{'P':(-L2,0,DAL),'Q':(L2,0,DAL),'R':(L2,0,ZM),'S':(0,0,ZM+T),'T':(-L2,0,ZM)}),
 10:(9,((cx+.4,-.8,1.9),66,8,12,68),{'A':(cx+.84,-.06,ZA),'B':(cx+.84,-.06-DA,ZA-.09),'C':(cx+.84,-.06,ZA-JA)}),
 11:(10,((L2+1.2,2.6,.7),52,46,18,72),{'A':(*R0,ZT+.02),'B':(*R1,ZT+.02),'C':(*R2,ZT+.02)}),
 12:(11,((-2.4,0,2.7),4,6,30,72),{'F':tuple(F_),'G':tuple(G_),'S':(0,-RF,0),'P':(XP,-.4,0)}),
}
R = S.render; R.engine = 'CYCLES'; R.resolution_x = LARG; R.resolution_y = int(LARG*.66); R.film_transparent = True; R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGBA'
S.cycles.samples = ECH; S.cycles.use_denoising = True; S.cycles.max_bounces = 4; S.view_settings.view_transform = 'Standard'; R.use_persistent_data = True; R.threads_mode = 'FIXED'; R.threads = int(os.environ.get('FILS','4'))
def montre(e,s):
    for o,f in COND: o.hide_render = not f(e,s)
print('scène montée', round(time.time()-T0), 's', flush=True)
for im in IMAGES:
    n = int(im[1:])
    if im[0]=='m': vise((.1,1.6,.75),29,27,46,68); et,s_,pts = n,0,{}; nom = f'maison-{n:02d}'
    else: et,c,pts = SCENES[n]; vise(*c); s_ = n; nom = f'scene-{n:02d}'
    montre(et,s_); saison(math.floor(et)); bpy.context.view_layer.update()
    if pts: json.dump({k:[round(v.x,4),round(1-v.y,4)] for k,v in ((k,world_to_camera_view(S,co,Vector(q))) for k,q in pts.items())}, open(f'{SORTIE}/{nom}.json','w'))
    R.filepath = f'{SORTIE}/{nom}.png'; bpy.ops.render.render(write_still=True); print('OK',nom,flush=True)

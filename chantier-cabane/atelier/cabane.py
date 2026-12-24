"""Cabane en bois, montée en 16 étapes. Usage : python cabane.py <sortie> <largeur> <échantillons> <étape> [étape…]
Façade de 4,80 m et toit de 1,80 m : les mesures de la charpente de la fiche n°2 (exercice 4)."""
import bpy, sys, math, random
from mathutils import Vector, Matrix
SORTIE, LARG, ECH, ETAPES = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), [int(x) for x in sys.argv[4:]]
K = 'kits/'   # dossier où décompresser les deux kits de Kenney (nature/ et survival/)
random.seed(7)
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
def poutre(a, b, l, e, m, haut=(0,0,1), bis=.012):
    """Pièce de a vers b ; l : largeur (perpendiculaire à « haut »), e : épaisseur (selon « haut »)."""
    a, b = Vector(a), Vector(b); x = b-a; L = x.length; x.normalize(); h = Vector(haut); y = h.cross(x); y.normalize(); z = x.cross(y)
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.data.transform(Matrix.Diagonal((L,l,e,1)))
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
NAT = K+'nature/Models/GLTF format/'; SUR = K+'survival/Models/GLB format/'

W, P, H, Z, T = 2.4, 3.6, 2.35, .42, 1.8       # demi-façade, profondeur, hauteur des murs, plancher, hauteur du toit
ZT = Z+H                                        # haut des murs
# ─── 0 : le terrain, la corde tendue et le bois en attente ───
herbe = mat('herbe','#7fb84e',.95); n = herbe.node_tree; no = n.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.1; no.inputs['Detail'].default_value = 6
r = n.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.35; r.color_ramp.elements[1].position=.68; r.color_ramp.elements[0].color = lin('#6fae45'); r.color_ramp.elements[1].color = lin('#9ccb5b'); n.links.new(no.outputs[0], r.inputs[0]); n.links.new(r.outputs[0], n.nodes['Principled BSDF'].inputs['Base Color'])
terre = mat('terre','#8a5f3c',.95); sable = mat('sable','#d9b98a',.95)
o = cyl((0,1.6,-.16), 5.15, .32, herbe, seg=128); o = cyl((0,1.6,-.5), 4.55, .42, terre, 5.12, seg=128)
o = cyl((0,1.75,.006), 3.35, .012, sable, seg=96); o.scale = (1.02,.86,1)
for x in (-W-.42, W+.42):
    for y in (-.42, P+.42): poutre((x,y,-.05),(x,y,.42),.07,.07,PIN,(1,0,0))
c = [(-W-.42,-.42,.33),(W+.42,-.42,.33),(W+.42,P+.42,.33),(-W-.42,P+.42,.33)]
for i in range(4): poutre(c[i], c[(i+1)%4], .03, .03, CORDE)
PIQUETS = OBJ[0][3:]
for k,(x,y,e,ro) in enumerate([(-4.0,3.9,1.75,0),(-3.1,5.35,2.0,1),(3.3,5.2,1.8,2),(4.2,3.6,1.35,.5)]): objet(NAT+['tree_pineRoundC.glb','tree_pineRoundE.glb','tree_pineTallA_detailed.glb','tree_pineRoundA.glb'][k],(x,y,0),e*1.35,ro)
for x,y,e,f in [(-4.5,1.9,1.2,'rock_smallA'),(4.55,1.6,1.3,'rock_smallC'),(-4.3,.4,1.6,'grass_leafsLarge'),(4.4,.1,1.6,'grass_leafs'),(-2.7,-2.55,1.5,'grass_leafs'),(1.3,-3.0,1.6,'flower_yellowA'),(1.7,-2.85,1.4,'flower_yellowB'),(-4.0,-.6,1.5,'flower_purpleA')]: objet(NAT+f+'.glb',(x,y,0),e)
# ─── 1 : les plots et le châssis ───
etape = 1
for x in (-W+.12,0,W-.12):
    for y in (.12,P/2,P-.12): boite((x,y,.1),(.34,.34,.2),BETON,.02)
for y in (.08,P/2,P-.08): poutre((-W,y,.28),(W,y,.28),.14,.16,CHENE)
for x in (-W+.07,-W/2,0,W/2,W-.07): poutre((x,.15,.285),(x,P-.15,.285),.09,.14,CHENE)
# ─── 2 : le plancher ───
etape = 2
nb = 19; l = P/nb
for i in range(nb): poutre((-W-.03,l*(i+.5),Z-.03),(W+.03,l*(i+.5),Z-.03),l-.016,.05,PONT)
# ─── 3 : les poteaux d'angle ───
etape = 3; e = .15
for x in (-W+e/2,W-e/2):
    for y in (e/2,P-e/2): poutre((x,y,Z),(x,y,ZT-.14),e,e,PIN,(1,0,0))
# ─── 4 : les poutres du haut ───
etape = 4
for y in (e/2,P-e/2): poutre((-W,y,ZT-.07),(W,y,ZT-.07),e,.14,PIN)
for x in (-W+e/2,W-e/2): poutre((x,e,ZT-.07),(x,P-e,ZT-.07),e,.14,PIN)
# ─── 5 : l'ossature des murs ───
etape = 5; PX0, PX1, PH = -1.75, -.72, 2.0                # porte (façade)
FX0, FX1, FZ0, FZ1 = .45, 1.65, Z+.9, Z+1.8                # fenêtre (façade)
GY0, GY1, GZ0, GZ1 = 1.2, 2.4, Z+.9, Z+1.8                 # fenêtre (côté droit)
m = .08
for x in (PX0-m/2,PX1+m/2,-.12,FX0-m/2,FX1+m/2): poutre((x,e/2,Z),(x,e/2,ZT-.14),m,.1,PIN,(0,1,0))
for x in (-1.6,-.8,0,.8,1.6): poutre((x,P-e/2,Z),(x,P-e/2,ZT-.14),m,.1,PIN,(0,1,0))
poutre((PX0,e/2,Z+PH+m/2),(PX1,e/2,Z+PH+m/2),.1,m,PIN)
for z in (FZ0-m/2,FZ1+m/2): poutre((FX0,e/2,z),(FX1,e/2,z),.1,m,PIN)
for y in (.65,GY0-m/2,GY1+m/2,3.0): poutre((W-e/2,y,Z),(W-e/2,y,ZT-.14),m,.1,PIN,(1,0,0))
for y in (.9,1.8,2.7): poutre((-W+e/2,y,Z),(-W+e/2,y,ZT-.14),m,.1,PIN,(1,0,0))
for z in (GZ0-m/2,GZ1+m/2): poutre((W-e/2,GY0,z),(W-e/2,GY1,z),.1,m,PIN)
# ─── bardage : planches horizontales, coupées autour des ouvertures ───
def bardage(plan, a, b, trous=(), nbp=13):
    hp = H/nbp
    for i in range(nbp):
        z = Z+hp*(i+.5); segs = [(a,b)]
        for t0,t1,z0,z1 in trous:
            if z0 < z < z1: segs = [s for g in segs for s in ((g[0],min(g[1],t0)),(max(g[0],t1),g[1])) if s[1]-s[0]>.02]
        for s in segs:
            if plan=='f': poutre((s[0],-.03,z),(s[1],-.03,z),.045,hp-.012,BARD,(0,0,1),.01)
            elif plan=='d': poutre((W+.03,s[0],z),(W+.03,s[1],z),.045,hp-.012,BARD,(0,0,1),.01)
            elif plan=='g': poutre((-W-.03,s[0],z),(-W-.03,s[1],z),.045,hp-.012,BARD,(0,0,1),.01)
            else: poutre((s[0],P+.03,z),(s[1],P+.03,z),.045,hp-.012,BARD,(0,0,1),.01)
etape = 6; bardage('a',-W-.05,W+.05); bardage('g',-.05,P+.05)                      # 6 : fond et côté gauche
etape = 7; bardage('d',-.05,P+.05,[(GY0,GY1,GZ0,GZ1)])                             # 7 : côté droit
etape = 8; bardage('f',-W-.05,W+.05,[(PX0,PX1,0,Z+PH),(FX0,FX1,FZ0,FZ1)])          # 8 : façade
for x in (-W-.03,W+.03): poutre((x,-.05,Z-.02),(x,-.05,ZT),.12,.09,BLANC,(0,1,0))
poutre((W+.055,P,Z-.02),(W+.055,P,ZT),.12,.06,BLANC,(1,0,0))
# ─── 9 : la porte ───
etape = 9; cx = (PX0+PX1)/2
for i in range(5):
    lx = (PX1-PX0-.04)/5; x = PX0+.02+lx*(i+.5); poutre((x,-.02,Z+.02),(x,-.02,Z+PH-.02),lx-.01,.05,BLEU,(0,1,0),.008)
for z in (Z+.35,Z+1.62): poutre((PX0+.05,-.06,z),(PX1-.05,-.06,z),.03,.12,BLEU)
for x in (PX0-.05,PX1+.05): poutre((x,-.065,Z),(x,-.065,Z+PH+.1),.1,.05,BLANC,(0,1,0))
poutre((PX0-.1,-.07,Z+PH+.05),(PX1+.1,-.07,Z+PH+.05),.06,.1,BLANC)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.045, location=(PX1-.14,-.11,Z+1.0)); bpy.context.object.data.materials.append(JAUNE); bpy.ops.object.shade_smooth(); range_(bpy.context.object)
# ─── 10 : les fenêtres ───
etape = 10; VITRES = []
def fenetre(plan):
    if plan=='f': p = lambda t,z,d: (t,-.03-d,z); a,b,z0,z1 = FX0,FX1,FZ0,FZ1; n = (0,1,0)
    else: p = lambda t,z,d: (W+.03+d,t,z); a,b,z0,z1 = GY0,GY1,GZ0,GZ1; n = (1,0,0)
    v = poutre(p(a,(z0+z1)/2,-.03),p(b,(z0+z1)/2,-.03),z1-z0,.02,VERRE,n,.001); VITRES.append(v)
    for z in (z0-.05,z1+.05): poutre(p(a-.1,z,.035),p(b+.1,z,.035),.1,.05,BLANC,n)
    for t in (a-.05,b+.05): poutre(p(t,z0-.02,.035),p(t,z1+.02,.035),.1,.05,BLANC,n)
    poutre(p((a+b)/2,z0,.01),p((a+b)/2,z1,.01),.045,.035,BLANC,n); poutre(p(a,(z0+z1)/2,.01),p(b,(z0+z1)/2,.01),.045,.035,BLANC,n)
    poutre(p(a-.16,z0-.12,.07),p(b+.16,z0-.12,.07),.05,.14,BLANC,n)
fenetre('f'); fenetre('d')
# ─── 11 : les fermes (triangle isocèle ABC : BC = 4,80 m et AH = 1,80 m) ───
etape = 11; RF = .45                                    # débord du toit devant
for y in (.07,P/2,P-.07):
    poutre((-W,y,ZT+.06),(W,y,ZT+.06),.1,.12,CHENE); poutre((0,y,ZT+.1),(0,y,ZT+T-.1),.1,.1,CHENE,(0,1,0))
    for s in (-1,1): poutre((s*W,y,ZT+.05),(0,y,ZT+T),.1,.13,CHENE)
    for s in (-1,1): poutre((0,y,ZT+.35),(s*W/2,y,ZT+T/2-.06),.08,.08,CHENE)
# ─── 12 : les pannes ───
etape = 12
for t in (0,.33,.66,1): 
    for s in ((-1,1) if t<1 else (1,)): poutre((s*W*(1-t),-RF,ZT+T*t+.12),(s*W*(1-t),P+RF-.1,ZT+T*t+.12),.09,.11,PIN)
# ─── 13 et 14 : les deux pans du toit ───
nrm = lambda s: Vector((s*T,0,W)).normalized()
def pan(s):
    n = nrm(s); haut = Vector((0,0,ZT+T+.2)); bas = Vector((s*(W+.42),0,ZT+.2-T*.42/W)); nb = 11; d = (bas-haut)/nb
    for i in range(nb):
        c = haut+d*(i+.5)+n*(.035); y = -RF-.05; k = 0
        while y < P+RF-.05-.01:
            L = random.uniform(.34,.5); y1 = min(y+L, P+RF-.05); 
            if P+RF-.05-y1 < .15: y1 = P+RF-.05
            a = c+Vector((0,y+.004,0)); b = c+Vector((0,y1-.004,0)); up = (n+d.normalized()*-.10); poutre(a,b,d.length*1.22,.04,TUILE,up,.008); y = y1
def rive(s):
    for y in (-RF-.08,P+RF-.02): poutre((s*(W+.45),y,ZT+.16-T*.45/W),(0,y,ZT+T+.19),.05,.2,BLANC)
etape = 13; pan(-1); rive(-1)
etape = 14; pan(1); rive(1); poutre((0,-RF-.1,ZT+T+.27),(0,P+RF,ZT+T+.27),.2,.07,TUILE)
# ─── 15 : le pignon, la cheminée et les marches ───
etape = 15
hp = .19
for i in range(9):
    z = ZT+hp*(i+.5); xl = W*(1-(z+hp/2-ZT)/T)
    if xl>.05: poutre((-xl-.02,-.03,z),(xl+.02,-.03,z),.045,hp-.012,BARD,(0,0,1),.01)
boite((1.15,2.6,ZT+T-.1),(.55,.55,1.5),BRIQUE,.02); boite((1.15,2.6,ZT+T+.68),(.68,.68,.1),BETON,.02)
for i,(d,h) in enumerate([(.28,.28),(.6,.14)]): boite((cx,-.05-d/1,h-.03),(1.25,.36,.06),PONT); [boite((cx+s*.5,-.05-d,h/2-.03),(.08,.3,h-.06 if h>.1 else .1),CHENE) for s in (-1,1)]
# ─── 16 : la lumière, la guirlande et le jardin ───
etape = 16
for i in range(13):
    t = i/12; x = -W-.2+(2*W+.4)*t; z = ZT-.02-.32*math.sin(math.pi*((t*3)%1 if t<1 else 0)); 
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.055, location=(x,-RF-.02,z-.06)); bpy.context.object.data.materials.append(AMP); bpy.ops.object.shade_smooth(); range_(bpy.context.object)
    if i<12:
        t2 = (i+1)/12; x2 = -W-.2+(2*W+.4)*t2; z2 = ZT-.02-.32*math.sin(math.pi*((t2*3)%1 if t2<1 else 0)); poutre((x,-RF-.02,z),(x2,-RF-.02,z2),.014,.014,NOIR)
boite((1.05,-.2,Z+.72),(1.35,.22,.2),CHENE)
for i in range(6): objet(NAT+['flower_redA','flower_yellowA','flower_redB','flower_yellowB','flower_redA','flower_yellowC'][i]+'.glb',(.5+i*.22,-.2,Z+.8),.95,i)
for x,y,f,s in [(-3.0,.6,'plant_bushDetailed',1.5),(3.05,.2,'plant_bushDetailed',1.4),(3.1,.95,'plant_bushSmall',1.6),(-.1,-.45,'plant_bushSmall',1.5),(2.2,-.5,'plant_bushSmall',1.6)]: objet(NAT+f+'.glb',(x,y,0),s,x)
for i in range(4): boite((cx+.08*(-1)**i,-1.25-i*.52,.02),(.62,.34,.05),BETON,.02)
# outils et bois, retirés quand la cabane est finie
etape = 100
for i in range(5):
    for j in range(5-i): poutre((-3.55+.0,-1.75+j*.17+i*.085,.07+i*.09),(-1.35,-1.75+j*.17+i*.085,.07+i*.09),.15,.08,PIN)
objet(SUR+'bucket.glb',(2.9,-1.35,0),2.2,1); objet(SUR+'tool-hammer.glb',(2.2,-1.75,.03),2.2,.7); objet(SUR+'workbench.glb',(.6,-1.95,0),2.0,0)

for m_ in bpy.data.materials:                            # feuillages Kenney : du turquoise vers le vert
    if m_.name.lower().startswith(('leaf','grass')) and m_.use_nodes:
        b_ = m_.node_tree.nodes.get('Principled BSDF')
        if b_: b_.inputs['Base Color'].default_value = lin('#3f9a55' if 'dark' in m_.name.lower() or 'leaf' in m_.name.lower() else '#5da43c')
print('MATS', sorted({m_.name for m_ in bpy.data.materials}))
# ─── lumière et caméra ───
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = lin('#cfe4f7'); w.node_tree.nodes['Background'].inputs[1].default_value = .75
s = bpy.data.lights.new('soleil','SUN'); s.energy = 3.6; s.angle = .09; s.color = (1,.93,.82); so = bpy.data.objects.new('soleil',s); so.rotation_euler = (math.radians(50),math.radians(4),math.radians(38)); S.collection.objects.link(so)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c',cam); S.collection.objects.link(co); S.camera = co
cible = Vector((.05,1.35,1.78)); a = math.radians(27); d = 21; co.location = cible+Vector((math.sin(a)*d,-math.cos(a)*d,7.4)); co.rotation_euler = (cible-co.location).to_track_quat('-Z','Y').to_euler(); cam.lens = 69
R = S.render; R.engine = 'CYCLES'; R.resolution_x = LARG; R.resolution_y = int(LARG*.8); R.film_transparent = True; R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGBA'
S.cycles.samples = ECH; S.cycles.use_denoising = True; S.cycles.max_bounces = 5; S.view_settings.view_transform = 'Standard'; S.view_settings.look = 'None'; R.use_persistent_data = True
for n in ETAPES:
    for k, L in OBJ.items():
        cache = (n>=16) if k==100 else k>n
        for o in L: o.hide_render = cache
    for o in PIQUETS: o.hide_render = n>=15
    for v in VITRES: v.data.materials[0] = LUEUR if n>=16 else VERRE
    R.filepath = f'{SORTIE}/cabane-{n:02d}.png'; bpy.ops.render.render(write_still=True)

"""Outils communs aux scripts Blender de l'aire de jeux (formes simples, kits de Kenney, lumière et caméra)."""
import bpy, sys, math, random
from mathutils import Vector, Matrix

K = None            # dossier des kits téléchargés, un dossier par kit (donné par le script qui importe ce fichier)
S = None
E = {}              # étape -> objets posés à cette étape
etape = 0
_n = 0
KITS = dict(nat='nature-kit/Models/GLTF format/', road='city-kit-roads/Models/GLB format/', sub='city-kit-suburban/Models/GLB format/', mini='mini-characters/Models/GLB format/')

def debut(kits):
    global S, K
    K = kits; bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; E.clear(); random.seed(11)
def a_l_etape(n):
    global etape; etape = n
def note(o):
    E.setdefault(etape, []).append(o); return o

def lin(h, a=1):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c)+(a,)
def mat(nom, c, rug=.5, **k):
    m = bpy.data.materials.new(nom); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(c); b.inputs['Roughness'].default_value = rug
    for q, v in k.items(): b.inputs[q].default_value = v
    return m
def bois(nom, c1, c2, veine=.3):
    """Bois : une teinte par planche et des veines dans la longueur (axe X local)."""
    m = bpy.data.materials.new(nom); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); oi = N.new('ShaderNodeObjectInfo'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.9, 16, 16)
    ad = N.new('ShaderNodeVectorMath'); ad.operation = 'ADD'; sc = N.new('ShaderNodeVectorMath'); sc.operation = 'SCALE'; sc.inputs[0].default_value = (7, 13, 29)
    L.new(oi.outputs['Random'], sc.inputs['Scale']); L.new(tc.outputs['Object'], ad.inputs[0]); L.new(sc.outputs[0], ad.inputs[1]); L.new(ad.outputs[0], mp.inputs[0])
    no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.6; no.inputs['Detail'].default_value = 5; no.inputs['Distortion'].default_value = .6; L.new(mp.outputs[0], no.inputs['Vector'])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = lin(c1); mx.inputs[7].default_value = lin(c2); L.new(oi.outputs['Random'], mx.inputs[0])
    rp = N.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .38; rp.color_ramp.elements[1].position = .62; v = 1-veine
    rp.color_ramp.elements[0].color = (v, v*.93, v*.86, 1); rp.color_ramp.elements[1].color = (1, 1, 1, 1); L.new(no.outputs[0], rp.inputs[0])
    mu = N.new('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; mu.inputs[0].default_value = 1; L.new(mx.outputs[2], mu.inputs[6]); L.new(rp.outputs[0], mu.inputs[7])
    L.new(mu.outputs[2], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .62
    return m
def tachete(nom, c1, c2, echelle=2.2, rug=.95):
    """Sol : deux teintes mêlées en grandes taches douces (pelouse, terre)."""
    m = bpy.data.materials.new(nom); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']
    no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = echelle; no.inputs['Detail'].default_value = 3
    rp = N.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .4; rp.color_ramp.elements[1].position = .62; rp.color_ramp.elements[0].color = lin(c1); rp.color_ramp.elements[1].color = lin(c2)
    L.new(no.outputs[0], rp.inputs[0]); L.new(rp.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rug
    return m

def boite(c, d, m, b=.02, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c, rotation=rot); o = bpy.context.object; o.scale = d
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    B = o.modifiers.new('b', 'BEVEL'); B.width = min(b, min(d)*.4); B.segments = 3; o.data.materials.append(m); return note(o)
def poutre(a, b, l, e, m, haut=(0, 0, 1), bis=.012):
    """Pièce droite de a vers b ; l : largeur, e : épaisseur (dans le sens de « haut »)."""
    a, b = Vector(a), Vector(b); x = b-a; L = x.length; x.normalize(); h = Vector(haut); y = h.cross(x)
    if y.length < 1e-4: y = Vector((0, 1, 0)).cross(x)
    y.normalize(); z = x.cross(y)
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.data.transform(Matrix.Diagonal((L, l, e, 1)))
    o.matrix_world = Matrix.Translation((a+b)/2) @ Matrix((x, y, z)).transposed().to_4x4()
    o.data.materials.append(m); B = o.modifiers.new('b', 'BEVEL'); B.width = min(bis, e*.3, l*.3); B.segments = 2
    return note(o)
def cyl(c, r, h, m, r2=None, seg=32, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, location=c, rotation=rot); o = bpy.context.object
    o.data.materials.append(m); bpy.ops.object.shade_smooth_by_angle(angle=.6); return note(o)
def barre(a, b, r, m, seg=16):
    a, b = Vector(a), Vector(b); return cyl((a+b)/2, r, (b-a).length, m, seg=seg, rot=(b-a).to_track_quat('Z', 'Y').to_euler())
def boule(c, r, m, ech=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=18, radius=r, location=c); o = bpy.context.object; o.scale = ech
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return note(o)
def fil(P, r, m, lisse=True):
    """Un tube le long d'une liste de points."""
    cu = bpy.data.curves.new('f', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 5; cu.use_fill_caps = True
    s = cu.splines.new('NURBS' if lisse else 'POLY'); s.points.add(len(P)-1)
    for p, q in zip(s.points, P): p.co = (*q, 1)
    if lisse: s.use_endpoint_u = True; s.order_u = 3; cu.resolution_u = 10
    cu.materials.append(m); o = bpy.data.objects.new('f', cu); S.collection.objects.link(o); return note(o)
def texte(t, c, taille, m, rot=(math.pi/2, 0, 0), gras=.004, police=None):
    cu = bpy.data.curves.new('T', 'FONT'); cu.body = t; cu.size = taille; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = .006; cu.offset = gras
    if police: cu.font = police
    o = bpy.data.objects.new('T', cu); S.collection.objects.link(o); cu.materials.append(m); o.location = c; o.rotation_euler = rot; return note(o)
def plaque(P, z0, z1, m, b=.04):
    """Une forme plate (liste de points au sol, dans le sens direct), épaisse de z0 à z1."""
    N = len(P); me = bpy.data.meshes.new('d')
    me.from_pydata([(x, y, z) for z in (z0, z1) for x, y in P], [], [list(range(N))[::-1], list(range(N, 2*N))]+[(i, (i+1) % N, N+(i+1) % N, N+i) for i in range(N)])
    o = bpy.data.objects.new('d', me); S.collection.objects.link(o); me.materials.append(m)
    if b: B = o.modifiers.new('b', 'BEVEL'); B.width = b; B.segments = 3; B.limit_method = 'ANGLE'; B.angle_limit = .9
    return note(o)
def arrondi(x0, x1, y0, y1, r, n=8):
    P = []
    for cx, cy, a0 in ((x1-r, y0+r, -90), (x1-r, y1-r, 0), (x0+r, y1-r, 90), (x0+r, y0+r, 180)):
        for k in range(n+1): a = math.radians(a0+90*k/n); P.append((cx+r*math.cos(a), cy+r*math.sin(a)))
    return P
TEINTES = dict(leafsGreen=('#5db85c', '#4fae58', '#6cc266', '#48a556'), grass=('#4fb35c',), woodBark=('#a8714b',))   # le vert bleuté du kit devient un vert de feuillage
def prends(kit, f, pos, ech=1, rot=0):
    """Pose un modèle d'un kit. Rend le « parent » : on peut encore le déplacer."""
    global _n; _n += 1
    av = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=K+KITS[kit]+f+'.glb'); nv = [o for o in bpy.data.objects if o not in av]
    e = bpy.data.objects.new('e', None); S.collection.objects.link(e)
    for o in nv:
        if o.parent is None: o.parent = e
        if o.type == 'MESH' and o.name.startswith('Icosphere'): o.hide_render = True; continue
        note(o)
        for sl in o.material_slots:
            t = TEINTES.get(sl.material.name.split('.')[0])
            if t: sl.material.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = lin(t[_n % len(t)]); sl.material.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .8
    e.location = pos; e.scale = ech if isinstance(ech, (tuple, list)) else (ech,)*3; e.rotation_euler = (0, 0, rot); note(e); return e
def perso(f, pos, rot=0, pose='idle', image=1, ech=1.0):
    """Un personnage du kit Mini Characters, figé dans une pose (nom de l'animation, numéro d'image)."""
    av = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=K+KITS['mini']+f+'.glb'); nv = [o for o in bpy.data.objects if o not in av]
    e = bpy.data.objects.new('e', None); S.collection.objects.link(e); note(e)
    for o in nv:
        if o.parent is None: o.parent = e
        if o.type == 'MESH' and o.name.startswith('Icosphere'): o.hide_render = True; continue
        note(o)
        if o.type == 'ARMATURE':
            a = bpy.data.actions.get(pose) or next((x for x in bpy.data.actions if x.name.startswith(pose)), None)
            if a:
                if not o.animation_data: o.animation_data_create()
                o.animation_data.action = a
                try: o.animation_data.action_slot = a.slots[0]
                except Exception: pass
    S.frame_set(image); bpy.context.view_layer.update()
    for o in nv:                                           # la pose est figée : elle ne dépend plus de l'image courante
        if o.type == 'MESH' and not o.hide_render:
            dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); mw = o.matrix_world.copy()
            for md in list(o.modifiers): o.modifiers.remove(md)
            o.data = me; o.parent = e; o.matrix_world = mw
    for o in nv:
        if o.type == 'ARMATURE': o.animation_data_clear()
    e.location = pos; e.scale = (ech,)*3; e.rotation_euler = (0, 0, rot); return e

def lumiere_camera(L, ech, cible=(.3, .25, .85), dist=31, haut=15.5, angle=-7, focale=62, ratio=.6):
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = lin('#d6e8fa'); w.node_tree.nodes['Background'].inputs[1].default_value = .75
    s = bpy.data.lights.new('s', 'SUN'); s.energy = 3.6; s.angle = .07; s.color = (1, .94, .84); o = bpy.data.objects.new('s', s)
    o.rotation_euler = (math.radians(50), math.radians(4), math.radians(38)); S.collection.objects.link(o)
    c = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', c); S.collection.objects.link(co); S.camera = co
    T = Vector(cible); a = math.radians(angle); co.location = T+Vector((math.sin(a)*dist, -math.cos(a)*dist, haut))
    co.rotation_euler = (T-co.location).to_track_quat('-Z', 'Y').to_euler(); c.lens = focale
    R = S.render; R.engine = 'CYCLES'; R.resolution_x = L; R.resolution_y = int(L*ratio); R.resolution_percentage = 100; R.film_transparent = True
    R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGBA'; S.cycles.samples = ech; S.cycles.use_denoising = True
    S.cycles.max_bounces = 5; S.view_settings.view_transform = 'Standard'; R.use_persistent_data = True; R.threads_mode = 'AUTO'

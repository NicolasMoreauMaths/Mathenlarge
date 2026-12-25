"""Rend les fonds, les comptoirs et les plans de travail avec Blender (Cycles).
   python decor_blender.py <dossier des kits> <dossier de sortie> <brouillon 0|1> <image>...
   Images : salle marche route reserve (fonds), table-… (comptoirs), plan-… (plans de travail), avec -pc ou -tel pour les fonds et comptoirs.
   Repère : comme dans le jeu, x vers la droite, y vers le haut, z vers le joueur."""
import bpy, math, os, random, sys
from mathutils import Vector
DL, SORTIE, BROUILLON, IMAGES = sys.argv[1], sys.argv[2], sys.argv[3] == '1', sys.argv[4:]     # aussi importé par objets_blender.py
KITS = {'food': 'food/Models/GLB format/', 'ville': 'ville/Models/GLB format/'}
R = random.Random(7); al = R.uniform
P = lambda x, y, z: Vector((x, -z, y))
def lin(c, k=1.0):
    v = [((c >> s) & 255) / 255 for s in (16, 8, 0)]; return tuple(((u / 12.92) if u <= .04045 else ((u + .055) / 1.055) ** 2.4) * k for u in v) + (1,)

# ───── Matières ─────
MAT = {}
def noeuds(nom):
    m = bpy.data.materials.new(nom); m.use_nodes = True; t = m.node_tree; return m, t, t.nodes['Principled BSDF'], lambda k, **o: neuf(t, k, o)
def neuf(t, k, o):
    n = t.nodes.new('ShaderNode' + k)
    for a, v in o.items(): setattr(n, a, v)
    return n
def uni(c, rug=.7, metal=0, emis=0):
    cle = ('uni', c, rug, metal, emis)
    if cle not in MAT:
        m, t, b, _ = noeuds('uni'); b.inputs['Base Color'].default_value = lin(c); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
        if emis: b.inputs['Emission Color'].default_value = lin(c); b.inputs['Emission Strength'].default_value = emis
        MAT[cle] = m
    return MAT[cle]
# Pierre, crépi, bois : la teinte change d'un objet à l'autre, le grain vient d'un bruit
def matiere(sorte, c1, c2, rug=.85, relief=.35, grain=3.0, etire=(1, 1, 1)):
    cle = (sorte, c1, c2, rug, relief, grain, etire)
    if cle in MAT: return MAT[cle]
    m, t, b, N = noeuds(sorte); L = t.links.new
    co = N('TexCoord'); inf = N('ObjectInfo'); mp = N('Mapping'); mp.inputs['Scale'].default_value = etire; dec = N('VectorMath', operation='SCALE'); dec.inputs[3].default_value = 40
    cb = N('CombineXYZ'); L(inf.outputs['Random'], cb.inputs[0]); L(inf.outputs['Random'], cb.inputs[1]); L(cb.outputs[0], dec.inputs[0]); L(dec.outputs[0], mp.inputs['Location']); L(co.outputs['Object'], mp.inputs['Vector'])
    n = N('TexNoise'); n.inputs['Scale'].default_value = grain; n.inputs['Detail'].default_value = 8; n.inputs['Roughness'].default_value = .62; n.inputs['Distortion'].default_value = .6 if sorte == 'bois' else .15; L(mp.outputs[0], n.inputs['Vector'])
    r = N('ValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .7; r.color_ramp.elements[0].color = lin(c1); r.color_ramp.elements[1].color = lin(c2); L(n.outputs['Fac'], r.inputs[0])
    hs = N('HueSaturation'); ma = N('MapRange'); ma.inputs['To Min'].default_value = .72; ma.inputs['To Max'].default_value = 1.22; L(inf.outputs['Random'], ma.inputs[0]); L(ma.outputs[0], hs.inputs['Value']); L(r.outputs[0], hs.inputs['Color']); L(hs.outputs[0], b.inputs['Base Color'])
    f = N('TexNoise'); f.inputs['Scale'].default_value = grain * 5; f.inputs['Detail'].default_value = 5; L(mp.outputs[0], f.inputs['Vector'])
    bu = N('Bump'); bu.inputs['Strength'].default_value = relief; bu.inputs['Distance'].default_value = .05; L(n.outputs['Fac'], bu.inputs['Height']); b2 = N('Bump'); b2.inputs['Strength'].default_value = relief * .5; b2.inputs['Distance'].default_value = .015; L(f.outputs['Fac'], b2.inputs['Height']); L(bu.outputs[0], b2.inputs['Normal']); L(b2.outputs[0], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = rug; MAT[cle] = m; return m
BOIS = lambda c1=0x2c1a16, c2=0x6a4030, rug=.6: matiere('bois', c1, c2, rug, .3, 2.2, (.5, 5, 5))
BOISV = lambda c1=0x2c1a16, c2=0x6a4030, rug=.6: matiere('bois', c1, c2, rug, .3, 2.2, (5, 5, .5))

# ───── Formes ─────
def pose(o, x, y, z, ry=0, rx=0, rz=0): o.location = P(x, y, z); o.rotation_euler = (rx, -rz, ry); return o
def boite(l, h, p, m, x=0, y=0, z=0, arr=.05, ry=0, rz=0, tordu=0):
    me = bpy.data.meshes.new('b'); j = lambda: al(-tordu, tordu) if tordu else 0
    me.from_pydata([(a * l / 2 + j(), b * p / 2 + j(), c * h / 2 + j()) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)], [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
    o = bpy.data.objects.new('b', me); bpy.context.collection.objects.link(o); b = o.modifiers.new('b', 'BEVEL'); b.width = min(arr, min(l, h, p) * .45); b.segments = 3; o.data.materials.append(m)
    for f in o.data.polygons: f.use_smooth = True
    w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = False; return pose(o, x, y, z, ry, 0, rz)
def rond(r, h, m, x, y, z, n=32, r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=h); o = bpy.context.object; o.data.materials.append(m)
    for f in o.data.polygons: f.use_smooth = len(f.vertices) == 4
    return pose(o, x, y, z)
BOULES = {}
def boule(r, m, x, y, z, ey=1):
    fin = r > 1; me = BOULES.get(fin)
    if not me:
        import bmesh; me = BOULES[fin] = bpy.data.meshes.new('s'); q = bmesh.new(); bmesh.ops.create_uvsphere(q, u_segments=96 if fin else 24, v_segments=48 if fin else 14, radius=1)
        for f in q.faces: f.smooth = True
        q.to_mesh(me); q.free()
    me.materials.append(None) if not me.materials else None
    o = bpy.data.objects.new('s', me); bpy.context.collection.objects.link(o); o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = m; o.scale = (r, r, r * ey); return pose(o, x, y, z)
def fil(pts, r, m):
    c = bpy.data.curves.new('fil', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
    for q, p in zip(s.points, pts): q.co = (*P(*p), 1)
    o = bpy.data.objects.new('fil', c); c.materials.append(m); bpy.context.collection.objects.link(o); return o
# Un modèle des kits : bords adoucis, petites nuances, et plusieurs copies possibles
RONDS = ('donut', 'pot', 'bowl', 'plate', 'cooking-spoon', 'pumpkin', 'beet', 'carrot', 'cabbage', 'mushroom', 'apple', 'orange', 'honey', 'onion', 'tomato', 'eggplant', 'paprika', 'lemon', 'rollingPin', 'loaf', 'tree')   # à lisser
MODELES = {}
def modele(kit, nom):
    if (kit, nom) not in MODELES:
        avant = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=DL + KITS[kit] + nom + '.glb'); l = [o for o in bpy.data.objects if o not in avant]
        for o in l:
            for s in o.material_slots:
                t = s.material.node_tree; b = next((n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'), None)
                if not b or t.nodes.get('fait'): continue
                be = t.nodes.new('ShaderNodeBevel'); be.name = 'fait'; be.samples = 4; be.inputs['Radius'].default_value = .025; n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 9; n.inputs['Detail'].default_value = 6
                bu = t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .12; bu.inputs['Distance'].default_value = .03; co = t.nodes.new('ShaderNodeTexCoord'); L = t.links.new
                L(co.outputs['Object'], n.inputs['Vector']); L(n.outputs['Fac'], bu.inputs['Height']); L(be.outputs[0], bu.inputs['Normal']); L(bu.outputs[0], b.inputs['Normal'])
                if nom.startswith('stall'): t.links.remove(bu.inputs['Normal'].links[0])     # toile sans épaisseur : pas d'arrondi
                src = b.inputs['Base Color'].links[0].from_socket if b.inputs['Base Color'].links else None
                if src:
                    mx = t.nodes.new('ShaderNodeHueSaturation'); mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .3; mr.inputs['From Max'].default_value = .7; mr.inputs['To Min'].default_value = .72; mr.inputs['To Max'].default_value = 1.12
                    L(n.outputs['Fac'], mr.inputs[0]); L(mr.outputs[0], mx.inputs['Value']); L(src, mx.inputs['Color']); L(mx.outputs[0], b.inputs['Base Color'])
                b.inputs['Roughness'].default_value = .62; b.inputs['Metallic'].default_value = 0
            o.hide_render = True
            if o.type == 'MESH' and nom.startswith(RONDS): w = o.modifiers.new('soude', 'WELD'); w.merge_threshold = .002; q = o.modifiers.new('lisse', 'SUBSURF'); q.levels = q.render_levels = 2; o.data.normals_split_custom_set([(0, 0, 0)] * len(o.data.loops)); [setattr(f, 'use_smooth', True) for f in o.data.polygons]
        MODELES[kit, nom] = l
    return MODELES[kit, nom]
def kit(k, nom, x, y, z, e=1, ry=0, rx=0, rz=0):
    v = bpy.data.objects.new(nom, None); bpy.context.collection.objects.link(v); pose(v, x, y, z, ry, rx, rz); v.scale = (e, e, e)
    copies = {}
    for o in modele(k, nom):
        c = o.copy(); bpy.context.collection.objects.link(c); c.hide_render = False; copies[o] = c
    for o, c in copies.items():
        if o.parent in copies: c.parent = copies[o.parent]
        else: c.parent = v
    return v
food = lambda *a, **o: kit('food', *a, **o); ville = lambda *a, **o: kit('ville', *a, **o)

# ───── Lumières ─────
def point(x, y, z, w, c=0xffa04a, r=.12):
    l = bpy.data.lights.new('p', 'POINT'); l.energy = w; l.color = lin(c)[:3]; l.shadow_soft_size = r; o = bpy.data.objects.new('p', l); bpy.context.collection.objects.link(o); o.location = P(x, y, z); return o
def pan(x, y, z, vx, vy, vz, w, c, l=2, h=2):
    a = bpy.data.lights.new('a', 'AREA'); a.energy = w; a.color = lin(c)[:3]; a.shape = 'RECTANGLE'; a.size = l; a.size_y = h; o = bpy.data.objects.new('a', a); bpy.context.collection.objects.link(o); o.location = P(x, y, z); o.visible_camera = False
    o.rotation_euler = (P(vx, vy, vz) - P(x, y, z)).to_track_quat('-Z', 'Y').to_euler(); return o
def lanterne(x, y, z, w=60, e=1.0, chaine=0):
    m = uni(0x1b1420, .45, .7)
    rond(.15 * e, .05 * e, m, x, y - .2 * e, z, 6); rond(.17 * e, .13 * e, m, x, y + .24 * e, z, 6, .03 * e); boule(.085 * e, uni(0xffc46a, .5, 0, 14), x, y - .02, z, 1.35)
    for i in range(6): a = i * math.pi / 3; rond(.011 * e, .4 * e, m, x + math.cos(a) * .135 * e, y, z + math.sin(a) * .135 * e, 6)
    if chaine: fil([(x, y + .28 * e, z), (x, y + chaine, z)], .012, m)
    point(x, y - .02, z + .32, w * .55, r=.09)
def guirlande(x1, x2, y, z, n, creux=.4, seg=3):
    cols = [0xffb347, 0xc58bff, 0x8ff08e, 0xff8a68]; f = lambda u: (x1 + (x2 - x1) * u, y - math.sin(((u * seg) % 1) * math.pi) * creux, z)
    fil([f(i / 120) for i in range(121)], .012, uni(0x140c1c, .8))
    for i in range(n): a, b, c = f((i + .5) / n); boule(.058, uni(cols[i % 4], .4, 0, 9), a, b - .06, c, 1.2)
def monde(c, w):
    s = bpy.context.scene; s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True; b = s.world.node_tree.nodes['Background']; b.inputs[0].default_value = lin(c); b.inputs[1].default_value = w

# ───── Murs ─────
def appareil(x1, x2, y1, y2, z, m, trou=lambda x, y: False, h=.42, l=(.55, 1.05), joint=.035, vide=0):
    for a, b in ([(x1, -vide), (vide, x2)] if vide else [(x1, x2)]): boite(b - a, y2 - y1, .2, uni(0x120c18, 1), (a + b) / 2, (y1 + y2) / 2, z - .3, .01)
    y = y1
    while y < y2 - .05:
        hh = h * al(.85, 1.15); x = x1 - al(0, .5)
        while x < x2:
            ll = al(*l); cx = x + ll / 2
            if not trou(cx, y + hh / 2): boite(ll - joint, hh - joint, .5, m, cx, y + hh / 2, z - .14 + al(-.04, .05), .07, 0, al(-.012, .012), .018)
            x += ll
        y += hh
# Une porte en plein cintre : claveaux et piédroits ; renvoie le trou
def arche(x0, r, ypied, z, m, larg=.42):
    for s in (-1, 1):
        y = 0
        while y < ypied - .1: h = al(.38, .5); boite(larg * al(.95, 1.2), h - .03, .66, m, x0 + s * (r + larg / 2), y + h / 2, z, .07, 0, 0, .015); y += h
    n = 11
    for i in range(n):
        a = math.pi * (i + .5) / n; q = r + larg / 2; k = i == n // 2
        o = boite(math.pi * q / n - .03, larg * (1.3 if k else 1.08), .72 if k else .66, m, x0 + math.cos(a) * q, ypied + math.sin(a) * q + (.05 if k else 0), z, .06, 0, a - math.pi / 2, .012)
    return lambda x, y: abs(x - x0) < r + larg * .9 and (y < ypied or math.hypot(x - x0, y - ypied) < r + larg * .9)
def fenetre(x, y, z, l=.95, h=1.3, bois=None):
    b = bois or BOIS(); boite(l, h, .06, uni(0x5f86ff, .5, 0, 1.5), x, y, z - .02, .01)
    for s in (-1, 1): boite(.13, h + .24, .3, b, x + s * (l / 2 + .05), y, z + .1, .03); boite(l + .34, .14, .36, b, x, y + s * (h / 2 + .05), z + .12, .03)
    boite(.05, h, .08, b, x, y, z + .06, .01); boite(l, .05, .08, b, x, y + .12, z + .06, .01)
def sol(m, z1, z2, L, pas=.55):
    x = -L
    while x < L: q = pas * al(.85, 1.15); boite(q - .02, .12, z2 - z1, m, x + q / 2, -.06, (z1 + z2) / 2, .02); x += q
def etagere(x, y, z, l, objets, e=1.0):
    boite(l, .09, .52, BOIS(), x, y, z + .2, .025)
    for s in (-1, 1): boite(.08, .3, .4, BOIS(), x + s * (l / 2 - .18), y - .18, z + .12, .02)
    n = len(objets)
    for i, (o, k) in enumerate(objets): food(o, x + (i + .5 - n / 2) * l / n, y + .045, z + .24, k * e, al(-.6, .6))

# ───── Les quatre lieux ─────
def salle(large):
    monde(0x4a3f86, .32); L = 11 if large else 6
    P1, P2 = matiere('pierre', 0x3b2f4c, 0x76618a, .9, .55, 2.4), matiere('pierre', 0x51405a, 0x9a7f8f, .9, .5, 2.6)
    t = arche(0, 1.25, 1.75, -2.72, P2)
    appareil(-L, L, 0, 1.75, -3, P1, t, vide=1.5); appareil(-1.75, 1.75, 1.75, 3.5, -3.02, P1, t, .34, (.35, .6), vide=1.3); crepi = matiere('crepi', 0x6d4b62, 0x8d6373, .95, .35, 1.6)
    for s in (-1, 1): boite(L - 1.6, 4.6, .3, crepi, s * (1.6 + (L - 1.6) / 2), 4.05, -3.05, .02)
    boite(3.4, 3, .3, crepi, 0, 4.9, -3.05, .02)
    for s in (-1, 1): boite(L - 1.62, .2, .4, BOIS(), s * (1.62 + (L - 1.62) / 2), 1.84, -2.82, .04)
    # le couloir derrière l'arche, éclairé par la cuisine
    appareil(-1.7, 1.7, 0, 3.4, -5.2, P1, h=.4); boite(3.6, .1, 3, BOIS(), 0, -.05, -4.2, .01); point(.4, 1.5, -4.1, 330, 0xff8a3a, .3)
    sol(BOIS(0x2a1812, 0x5e3a28), -3, 3, L); boite(2 * L, .5, .95, BOIS(0x33201a, 0x744932), 0, .25, -1.5, .05)
    X = [1.95, 4.15, 7.1, 10] if large else [1.95, 4.1]
    for s in (-1, 1):
        for x in X: boite(.32, 6, .36, BOISV(0x24140f, 0x52301f), s * x, 3, -2.78, .05)
    boite(2 * L, .4, .5, BOIS(0x24140f, 0x52301f), 0, 4.55, -2.6, .06)
    for x in range(-int(L), int(L) + 1, 2): boite(.3, .34, 4, BOISV(0x24140f, 0x52301f), x, 4.95, -1, .05)
    # à gauche : casseroles pendues et étagère ; à droite : fenêtre sur la nuit
    etagere(-3.05, 2.5, -2.9, 1.75, [('bottle-oil', 1.1), ('honey', 1.15), ('cheese', 1.0), ('loaf-round', .9)]); fil([(-3.95, 2.15, -2.45), (-2.2, 2.15, -2.45)], .02, uni(0x2a2028, .4, .8))
    for i, (n, k) in enumerate([('frying-pan', .75), ('cooking-spatula', .85), ('pan', .75), ('cooking-spoon', .85)]): kit('food', n, -3.75 + i * .42, 1.62, -2.5, k, 0, math.pi / 2 if 'pan' in n else 0, 0)
    fenetre(3.05, 2.75, -2.88, 1.15, 1.35); pan(3.05, 2.8, -2.6, 2.2, 0, 1.5, 45, 0x7fa0ff, 1, 1.2)
    tonneau(-3.3, .56, -2.1, .56); food('pumpkin', -2.2, .0, -2.1, 1.3, .5); food('pumpkin-basic', 3.6, 0, -2.0, 1.7, .4); food('pumpkin', 2.75, 0, -2.2, 1.2, 1.5)
    lanterne(-1.95, 2.55, -2.35, 230, 1.15, .6); lanterne(1.95, 2.55, -2.35, 230, 1.15, .6)
    if large:
        fenetre(-5.6, 2.75, -2.88, 1.3, 1.35); etagere(5.6, 2.35, -2.9, 2.1, [('pumpkin-basic', .8), ('bottle-ketchup', 1.1), ('mug', 1.2), ('honey', 1.1), ('pepper-mill', 1)])
        etagere(5.6, 3.25, -2.9, 2.1, [('bowl', .9), ('bowl', .9), ('pot', .7), ('cheese', .8)]); etagere(-8.5, 2.5, -2.9, 2, [('bottle-oil', 1.1), ('mug', 1.2), ('bread', .9), ('honey', 1.1)]); fenetre(8.5, 2.75, -2.88, 1.3, 1.35)
        for x in (-5.1, -6.3, 5.3, 8.7): tonneau(x, .56, -2.1, .56, al(-.25, .25))
        food('pumpkin', 6.5, 0, -2, 1.6, 1); food('pumpkin-basic', -7.2, 0, -2, 1.7, 1); lanterne(-7.1, 2.55, -2.35, 230, 1.15, .6); lanterne(7.1, 2.55, -2.35, 230, 1.15, .6); lanterne(-4.15, 2.75, -2.35, 120, 1, .5); lanterne(4.15, 2.75, -2.35, 120, 1, .5)
        guirlande(-10, 10, 3.95, -2.2, 40, .38, 7)
    else: guirlande(-4.3, 4.3, 4.05, -2.2, 18, .4, 3)
    pan(-2, 6, 5, 0, 1, -2.5, 330, 0xffd8b0, 5, 3)

def camera(large, route=False):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); c.sensor_fit = 'VERTICAL'; c.angle = math.radians(30)
    a, b = ((0, 2.9, 8.6 if large else 10.6), (0, 1.75 if large else 2.05, 0)) if route else ((0, 2.55, 8.2 if large else 9.6), (0, 2.42 if large else 2.62, 0))
    o.location = P(*a); o.rotation_euler = (P(*b) - P(*a)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o
def rendre(nom, l, h, passes=96, transparent=False):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = 24 if BROUILLON else passes; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = 5; c.diffuse_bounces = 3; c.glossy_bounces = 2; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = EXPO.get(nom.split('-')[0], 0)
    s.render.resolution_x, s.render.resolution_y = l, h; s.render.resolution_percentage = 50 if BROUILLON else 100; s.render.film_transparent = transparent; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA' if transparent else 'RGB'
    s.render.filepath = os.path.join(SORTIE, 'd-' + nom + '.png'); bpy.ops.render.render(write_still=True)

# Un tonneau couché, vu de face : douves, cercles de fer, robinet
def tonneau(x, y, z, r=.56, ry=0, robinet=True):
    b, fer = BOIS(0x4a2a18, 0x9a6238, .5), uni(0x2c2733, .4, .8); v = bpy.data.objects.new('t', None); bpy.context.collection.objects.link(v); n, L, l = 18, 1.9 * r, []
    pr = [(-.5, .84), (-.3, .96), (0, 1), (.3, .96), (.5, .84)]
    for i in range(n):
        a, d, V, F = i * 2 * math.pi / n, math.pi / n * .97, [], []
        for u, k in pr:
            for q in (-d, d):
                for e in (1, .88): V.append((math.sin(a + q) * r * k * e, u * L, math.cos(a + q) * r * k * e))
        for j in range(4): o = j * 4; F += [(o, o + 4, o + 6, o + 2), (o + 1, o + 3, o + 7, o + 5), (o, o + 1, o + 5, o + 4), (o + 2, o + 6, o + 7, o + 3)]
        F += [(0, 2, 3, 1), (16, 17, 19, 18)]; me = bpy.data.meshes.new('d'); me.from_pydata(V, [], F); me.materials.append(b); o = bpy.data.objects.new('d', me); bpy.context.collection.objects.link(o); w = o.modifiers.new('b', 'BEVEL'); w.width = .012; l.append(o)
    for u, k in ((-.42, .9), (-.2, .99), (.2, .99), (.42, .9)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=r * k * 1.025, depth=.075 * r * 2, end_fill_type='NOTHING', rotation=(math.pi / 2, 0, 0), location=(0, u * L, 0)); o = bpy.context.object; o.data.materials.append(fer); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .03; l.append(o)
    for i in range(5): w = r * .3; h = 2 * math.sqrt((r * .84) ** 2 - ((abs(i - 2) + .5) * w) ** 2); l.append(boite(w - .012, h, .05, b, (i - 2) * w, 0, L * .43, .012))
    if robinet: l += [rond(.05, .22, uni(0xb98a3a, .35, .8), 0, -r * .42, L * .5, 16), boite(.17, .045, .05, uni(0xb98a3a, .35, .8), 0, -r * .42 + .12, L * .5, .02)]
    for o in l: o.parent = v
    return pose(v, x, y, z, ry)
def cagette(x, y, z, e, ry, quoi):
    RANGE = {'citrouilles': [('pumpkin-basic', -.42, .1, -.16, 1.25), ('pumpkin-basic', .4, .1, -.18, 1.2), ('pumpkin', 0, .16, .18, 1.25), ('pumpkin-basic', 0, .44, -.2, 1)], 'carottes': [('carrot', -.52 + (i % 6) * .21, .36 + (.12 if i > 5 else 0), .42 if i > 5 else .3, 1.35, 0, -1.2, 0) for i in range(11)],
        'pommes': [('apple', -.5 + (i % 5) * .25, .16 + (.2 if i > 9 else 0), (-.22, .1, 0)[i // 5], 1.5) for i in range(14)], 'choux': [('cabbage', -.4 + (i % 3) * .4, .14 + (.25 if i > 5 else 0), (-.2, .2, 0)[i // 3], 1.05) for i in range(8)],
        'champignons': [('mushroom', -.46 + (i % 4) * .31 + (.2 if i > 7 else 0), .16 + (.22 if i > 7 else 0), (.22 if i // 4 % 2 else -.2) * (.2 if i > 7 else 1), 2.1) for i in range(10)], None: []}
    v = bpy.data.objects.new('c', None); bpy.context.collection.objects.link(v); L, Q, H, l, b = 1.5, 1.0, .46, [], BOIS(0x6b4326, 0xb98452, .75)
    for i in range(4): l.append(boite(L, .05, Q / 4 - .03, b, 0, .03, (i - 1.5) * Q / 4, .012))
    for s in (-1, 1):
        for i in range(2): l += [boite(L, H / 2 - .05, .05, b, 0, .13 + i * H / 2, s * Q / 2, .012), boite(.05, H / 2 - .05, Q, b, s * L / 2, .13 + i * H / 2, 0, .012)]
        for q in (-1, 1): l.append(boite(.1, H + .06, .1, b, s * (L / 2 - .03), H / 2 + .02, q * (Q / 2 - .03), .012))
    for n, a, c, d, k, *r in RANGE[quoi]: l.append(food(n, a, c if c < .3 or r else c * .84, d, k * (1.1 if r else 1.27), al(-3, 3) if not r else 0, r[1] if r else 0))
    for o in l: o.parent = v
    pose(v, x, y, z, ry); v.scale = (e, e, e); return v

def ciel(z, bas, l=60, h=20, lune=None, n=130, c=(0x0c0f33, 0x3b2f7a, 0xb0628a)):
    bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object; o.scale = (l, h, 1); m, t, b, N = noeuds('ciel'); co, sep, r, e = N('TexCoord'), N('SeparateXYZ'), N('ValToRGB'), N('Emission'); L = t.links.new
    L(co.outputs['Generated'], sep.inputs[0]); L(sep.outputs[1], r.inputs[0]); L(r.outputs[0], e.inputs[0]); L(e.outputs[0], t.nodes['Material Output'].inputs[0]); e.inputs[1].default_value = .75
    E = r.color_ramp.elements; E[0].position, E[0].color, E[1].position, E[1].color = 0, lin(c[2]), .75, lin(c[0]); q = E.new(.32); q.color = lin(c[1]); o.data.materials.append(m); o.location = P(0, bas + h / 2, z); o.rotation_euler = (math.pi / 2, 0, 0)
    for i in range(n): boule(al(.012, .034), uni(0xfff4d8, .5, 0, 5), al(-l / 3, l / 3), al(bas + h * .3, bas + h * .8), z + .3)
    if lune: boule(lune[2], uni(0xfff0c8, .5, 0, 2.6), lune[0], lune[1], z + .6); boule(lune[2] * 2.0, halo(0xffe6b0, .2), lune[0], lune[1], z + .4)
def halo(c, f):
    m, t, b, N = noeuds('halo'); w, e, tr, mx, p = N('LayerWeight'), N('Emission'), N('BsdfTransparent'), N('MixShader'), N('Math', operation='POWER'); L = t.links.new; e.inputs[0].default_value = lin(c); w.inputs[0].default_value = .5
    i = N('Math', operation='SUBTRACT'); i.inputs[0].default_value = 1; L(w.outputs['Facing'], i.inputs[1]); L(i.outputs[0], p.inputs[0]); p.inputs[1].default_value = 2.5; k = N('Math', operation='MULTIPLY'); k.inputs[1].default_value = f; L(p.outputs[0], k.inputs[0])
    L(k.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(e.outputs[0], mx.inputs[2]); L(mx.outputs[0], t.nodes['Material Output'].inputs[0]); return m
def paves(x1, x2, z1, z2, m, a=.62, b=.42, y=0, bosse=.03):
    boite(x2 - x1, .1, z2 - z1, uni(0x1b1628, 1), (x1 + x2) / 2, y - .1, (z1 + z2) / 2, .01); z, j = z1, 0
    while z < z2:
        x = x1 - al(0, .5)
        while x < x2: q = a * al(.75, 1.2); boite(q - .045, .14, b - .045, m, x + q / 2, y - .05 + al(-bosse, bosse) * .5, z + b / 2, .05, al(-.03, .03), 0, .014); x += q
        z += b
def maison(x, z, k, bas, haut, toit='roof-high', w=240):
    n = len(bas)
    for i in range(n):
        X = x + (i - (n - 1) / 2) * k; ville(bas[i], X, 0, z, k, -math.pi / 2); ville(haut[i], X, k * .99, z, k, -math.pi / 2); ville(toit, X, 1.98 * k, z - k * .5, k, -math.pi / 2)
    boite(n * k * .9, k * 1.9, .02, uni(0xffa845, .5, 0, 1.3), x, k * .95, z + .2 * k, .001)
def lampadaire(x, z, k=2.5, w=230):
    s, m = (1 if x < 0 else -1), BOISV(0x24140f, 0x5e3a26); boite(.16, 1.25 * k, .16, m, x, .62 * k, z, .03); boite(.62, .1, .12, m, x + s * .2, 1.17 * k, z, .02); boite(.34, .16, .34, m, x, .08, z, .04)
    lanterne(x + s * .38, .92 * k, z + .05, w, 1.35, .24 * k)

def marche(large):
    monde(0x5a54b8, .55); ciel(-15, -1, 64, 22, (4.6 if large else 2.4, 6.4 if large else 7, .8)); paves(-13 if large else -7, 13 if large else 7, -6.5, 3, matiere('pierre', 0x4d4468, 0x877aa4, .8, .5, 2.6))
    B, H = ['wall-wood-window-shutters', 'wall-wood-door', 'wall-wood-window-small'], ['wall-window-shutters', 'wall-wood-window-glass', 'wall-window-round']
    for x, z, k in [(-8.7, -5.4, 1.7), (-3.2, -6.4, 1.6), (2.4, -6.0, 1.62), (8.2, -5.4, 1.75)] if large else [(-3.6, -5.6, 1.65), (2.0, -6.2, 1.65)]: maison(x, z, k, B, H)
    ville('stall-red', 0, 0, -1.8, 3.6 if large else 3.5, math.pi / 2); point(0, 2.5, -1.0, 70, 0xffc27a, .3)
    for n, x, z, l in [('stall-green', -4.7, -2.2, ['cabbage', 'beet', 'corn']), ('stall-green', 4.7, -2.2, ['pumpkin-basic', 'mushroom', 'onion']), ('stall-red', -8.6, -2.6, ['orange', 'apple', 'lemon']), ('stall-red', 8.6, -2.6, ['eggplant', 'paprika', 'tomato'])][:4 if large else 0] or [('stall-green', -3.75, -2.2, ['cabbage', 'beet', 'corn']), ('stall-green', 3.75, -2.2, ['pumpkin-basic', 'mushroom', 'onion'])]:
        k = 2.5; ville(n, x, 0, z, k, math.pi / 2)
        for i in range(9): food(l[i % 3], x + ((i % 5) - 2) * .29, k * .405, z + (.22 if i > 4 else -.12), .8, al(-3, 3))
        point(x, 1.95, z + .5, 60, 0xffc27a, .2)
    for x in (-2.55, 2.55, -6.65, 6.65) if large else (-2.3, 2.3): lampadaire(x, -1.9)
    for x, q, r in [(-6.4, 'pommes', .3), (6.35, 'choux', -.3)] if large else []: cagette(x, 0, -1.3, .8, r, q)
    guirlande(-10 if large else -4.6, 10 if large else 4.6, 3.95, -1.6, 44 if large else 20, .42, 7 if large else 3); pan(-3, 7, 6, 0, 1, -2, 230, 0xffd9b0, 5, 3); pan(5, 8, -3, 0, 0, -3, 260, 0x8aa0ff, 5, 5)

def route(large):
    monde(0x565cc0, .6); lx = -2.6 if large else -2.2; ciel(-22, -1, 90, 24, (lx, 5.6 if large else 6.6, 1.15), 170); L = 14 if large else 8
    for x, z, r, e, c in [(-10, -17, 8.5, .42, 0x2a3f70), (2, -18, 9.5, .36, 0x31467a), (13, -16, 8.5, .45, 0x263a68), (-5, -12.5, 6.5, .27, 0x2f6a5c), (8, -12.5, 7, .25, 0x357060)]: boule(r, matiere('herbe', c, c + 0x0a1a10, .95, .3, .6), x, -.4, z, e)
    boite(60, .1, 11, matiere('herbe', 0x2c6a45, 0x5a9a56, .95, .8, 1.2), 0, -.1, -7, .01); boite(60, .1, 4, matiere('herbe', 0x2c6a45, 0x5a9a56, .95, .8, 1.2), 0, -.1, 3.6, .01)
    paves(-L, L, -1.35, 1.5, matiere('pierre', 0x63587a, 0xa798b4, .8, .5, 2.6), .7, .46, .05); bord = matiere('pierre', 0x4f4868, 0x8a80a0, .9, .5, 3)
    for z in (1.6, -1.45):
        x = -L
        while x < L: q = al(.4, .65); boite(q - .04, al(.2, .28), .26, bord, x, .02, z, .08, 0, 0, .02); x += q
    A, (x0, x1), n = ['tree-high', 'tree-high-round', 'tree', 'tree-crooked', 'tree-high-crooked'], ((2.0, 7.6) if large else (.2, 5)), 0
    while n < (46 if large else 28):
        x, z = al(-L, L), al(-4.3, -11)
        if x0 < x < x1 and z > -8.5 or abs(x - lx * (9 - z) / 31) < 1.75 or abs(x) < 1.2 and z > -6: continue
        ville(A[n % 5], x, -.05, z, al(1.7, 2.7), al(0, 6)); n += 1
    for i in range(-12, 13):
        x = i * 1.25
        if not ((2.8 if large else 1) < x < (6.6 if large else 4.3)): ville('fence', x, -.05, -2.15, 1.25, math.pi / 2)
    for i in range(60 if large else 34): x = al(-L, L); z = al(-3.6, -1.75) if i % 3 else al(1.9, 2.3); ville('rock-small' if i % 6 == 0 else 'hedge', x, -.12, z, al(.5, .8) if i % 6 else al(.4, .7), al(0, 6))
    for i in range(70 if large else 36): x = al(-L, L); boule(al(.035, .06), uni([0xffd45a, 0xff8fb0, 0xf5f0ff][i % 3], .6, 0, .4), x, .1, al(-3.4, -1.8))
    maison(4.7 if large else 2.2, -3, 1.35 if large else 1.22, ['wall-wood-window-shutters', 'wall-wood-door', 'wall-wood-window-shutters'], ['wall-window-shutters', 'wall-window-round', 'wall-window-shutters'])
    for x in (-8, -3.1, 2, 7.6) if large else (-2.7, .3): lampadaire(x, -1.85, 2.3)
    pan(-6, 8, 6, 0, 0, -2, 420, 0xb9c4ff, 5, 5); pan(4, 6, 6, 3, 1, -3, 160, 0xffd9b0, 4, 3)

def reserve(large):
    monde(0x3f7f86, .4); L = 11 if large else 6; P1, P2 = matiere('pierre', 0x27484a, 0x5f8c86, .9, .55, 2.4), matiere('pierre', 0x4c5f58, 0x93a694, .9, .5, 2.6)
    t = arche(0, 1.2, 1.7, -2.72, P2); appareil(-L, L, 0, 5.6, -3, P1, t, vide=1.45); appareil(-1.7, 1.7, 1.7, 3.3, -3.02, P1, t, .34, (.35, .6), vide=1.3); boite(3.2, 2.6, .2, P1, 0, 4.7, -3.3, .02)
    b, fer = BOISV(0x3a2114, 0x8a5732), uni(0x221d2a, .4, .85)     # la porte
    for i in range(6): boite(.41, 3.1, .16, b, (i - 2.5) * .42, 1.5, -3.05, .02)
    for y in (.75, 2.0): boite(2.4, .16, .06, fer, 0, y, -2.94, .02); [boule(.045, fer, x * .42 - 1.05, y, -2.9) for x in range(6)]
    bpy.ops.mesh.primitive_torus_add(major_radius=.17, minor_radius=.03); o = bpy.context.object; o.data.materials.append(fer); pose(o, .78, 1.3, -2.9, 0, math.pi / 2)
    sol(matiere('pierre', 0x30444a, 0x5e7674, .85, .5, 2), -3, 3, L, .9); boite(2 * L, .5, .95, BOIS(0x33201a, 0x744932), 0, .25, -1.5, .05)
    for x in (2.35, 5.4, 8.6) if large else (2.2,):       # piliers et voûte
        for s in (-1, 1):
            y = 0
            while y < 3.0: h = al(.4, .5); boite(.5 * al(.95, 1.1), h - .03, .55, P2, s * x, y + h / 2, -2.72, .07, 0, 0, .015); y += h
            boite(.72, .22, .72, P2, s * x, 3.1, -2.7, .06); boite(.5, 2, .5, P2, s * x, 4.2, -2.72, .06)
    boite(2 * L, .36, .5, BOIS(0x24140f, 0x52301f), 0, 4.7, -2.55, .06)
    for s in (-1, 1):
        a = 3.75 if large else 3.45; r = .6 if large else .55
        for dx, y in ((-r - .02, r), (r + .02, r), (0, r * 2.74)): tonneau(s * a + dx, y, -2.15, r, al(-.04, .04))
        if large:
            etagere(s * 7, 2.7, -2.9, 2.2, [('honey', 1.1), ('bottle-oil', 1.1), ('cheese', .95), ('honey', 1.0), ('mug', 1.1)]); etagere(s * 7, 1.75, -2.9, 2.2, [('cheese', 1), ('loaf-round', .9), ('honey', 1.1), ('bowl', .9)] if s < 0 else [('bottle-ketchup', 1.1), ('pot', .7), ('bread', .9), ('honey', 1.1)])
            cagette(s * 7, 0, -1.95, .95, s * -.12, 'citrouilles' if s < 0 else 'carottes'); tonneau(s * 9.7, .6, -2.15, .6); lanterne(s * 5.4, 2.6, -2.2, 210, 1.2, .55); lanterne(s * 8.6, 2.6, -2.2, 190, 1.2, .55)
        lanterne(s * (2.35 if large else 2.2), 2.65, -2.2, 230, 1.25, .6)
    pan(-2, 6, 5, 0, 1, -2.5, 330, 0xffdcb0, 5, 3); pan(0, 4.5, -.5, 0, 0, -3, 60, 0x7fe0e0, 6, 1)

# ───── Comptoirs : ce qui passe devant les monstres. Fond transparent ─────
def comptoir(large, tapis, bois=(0x5a3322, 0xa06a45), fruits=False, pierre=None):
    monde(0xb9a8d8, .55); L = 14 if large else 7.2; b = pierre or BOIS(*bois, .5)
    for i in range(4): boite(L, .16, .415, b, 0, 1.0, .92 + i * .425, .04, 0, 0, .004)
    if tapis:
        m = matiere('tissu', tapis, tapis, .95, .5, 14); boite(L * .985, .02, .62, m, 0, 1.09, 1.55, .008)
        for z in (1.27, 1.83): boite(L * .985, .026, .05, uni(0xe0a03c, .5), 0, 1.092, z, .008)
    n = 9 if large else 5
    for i in range(n): boite(L / n - .03, .46, .1, b, (i + .5 - n / 2) * L / n, .68, 2.3, .03)
    if fruits: cagette(-3.6 if large else -1.95, 1.09, 1.35, .95 if large else .62, .3, 'citrouilles'); cagette(3.6 if large else 1.95, 1.09, 1.35, .95 if large else .62, -.3, 'carottes')
    pan(-3, 6, 5, 0, 1, 1.5, 480, 0xffdcb4, 5, 3); pan(5, 4, -4, 0, 1, 1.5, 200, 0x9a86ff, 4, 3)
def talus(large):
    monde(0x8f94d8, .7); boite(40, .1, 3, matiere('herbe', 0x2c6a45, 0x5a9a56, .95, .8, 1.2), 0, -.03, 3.35, .01); n = 34 if large else 18
    for i in range(n): x = (i + .5 - n / 2) * (.48 if large else .4); ville('rock-small' if i % 5 == 1 else 'hedge', x + al(-.1, .1), -.02, 2.05 + al(0, .2), al(.3, .5) if i % 5 == 1 else al(.7, .95), al(0, 6))
    for i in range(26 if large else 14): boule(al(.03, .05), uni([0xffd45a, 0xff8fb0, 0xf5f0ff][i % 3], .6, 0, .3), al(-7, 7) if large else al(-4, 4), al(.1, .3), 2.4)
    pan(-4, 6, 6, 0, 0, 2, 420, 0xd8d4ff, 5, 4); pan(3, 5, 5, 0, 0, 2, 160, 0xffcf9a, 4, 3)

# ───── Plans de travail, vus de dessus : une matière par lieu ─────
def plan(sorte):
    monde(0xc8b8e0, .35); boite(20, .1, 20, uni(0x0d0910, 1), 0, -.4, 0, .01); L, H = 10, 10 * 1100 / 1500; y = -H / 2 - .4
    if sorte == 'reserve': paves(-6, 6, -5, 5, matiere('pierre', 0x24393d, 0x44605f, .75, .5, 1.6), 2.1, 1.3)
    else:
        c = {'salle': (0x2e1d1b, 0x5b3d33), 'marche': (0x243a4d, 0x3f6272), 'route': (0x23392e, 0x44654d)}[sorte]; m = matiere('bois', *c, .55, .35, 1.6, (.35, 5, 5))
        while y < H / 2 + .5: e = al(.95, 1.15); boite(12, .3, e - .035, m, 0, al(0, .02), y + e / 2, .045); y += e
    pan(-4, 6, -5, 0, 0, 0, 620, 0xffdcb0, 6, 4); pan(5, 7, 5, 0, 0, 0, 160, 0xa79aff, 6, 5)
def camera_plan():
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); c.type = 'ORTHO'; c.ortho_scale = 10; o.location = (0, 0, 10); bpy.context.scene.camera = o

EXPO = {'salle': .5, 'marche': .2, 'route': .2, 'reserve': .4, 'table': .1, 'plan': -.3}
LIEUX = {'salle': salle, 'marche': marche, 'route': route, 'reserve': reserve, 'table': lambda g: comptoir(g, 0x55349a), 'table-marche': lambda g: comptoir(g, 0xb02c46, (0x5a3a2a, 0xa8764c), True), 'table-reserve': lambda g: comptoir(g, 0x1b716c), 'table-route': talus}
def vider(): bpy.ops.wm.read_factory_settings(use_empty=True); MAT.clear(); MODELES.clear(); BOULES.clear(); R.seed(7)
for nom in IMAGES if __name__ == '__main__' else []:
    vider()
    if nom.startswith('plan-'): plan(nom[5:]); camera_plan(); rendre(nom, 1500, 1100, 48); continue
    lieu, large = nom.rsplit('-', 1)[0], nom.endswith('-pc'); LIEUX[lieu](large); camera(large, 'route' in lieu); rendre(nom, *((2000, 760) if large else (1200, 930)), 72, 'table' in lieu)

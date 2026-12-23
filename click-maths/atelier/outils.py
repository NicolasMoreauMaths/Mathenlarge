"""Atelier 3D de Click'Maths : matières, formes et rendu (Blender en module Python, `pip install bpy`).

Tout est modélisé en « jouet » : formes simples, arrondies, plastique ou bois peint. Une unité = environ 10 cm.
Un objet repose sur z = 0, fait face à −y (vers l'élève) et tient à peu près dans un cube d'une unité.
"""
import math
import os

import bmesh
import bpy
from mathutils import Matrix, Vector

VUE = "Khronos PBR Neutral"
ICI = os.path.dirname(os.path.abspath(__file__))
COULEURS = dict(
    encre="#22307a", bleu="#3f72e8", ciel="#8fc7ff", jaune="#ffcd30", orange="#ff8c3a", corail="#ff5a66", rose="#ff9fb8",
    menthe="#62d6a6", vert="#2ca36c", tableau="#21664c", lilas="#a88bfa", creme="#fff1d6", blanc="#fdfcf8", gris="#c3cbdc", ardoise="#4a5573",
    bois="#dda066", bois_clair="#efc48c", bois_fonce="#8b5532", noir="#23263a", or_="#ffb92e", peau="#ffcfa6", peau2="#c98a5e", peau3="#8a5a3c",
)


def rvb(c):
    c = COULEURS.get(c, c).lstrip("#")
    s = [int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in s) + (1,)


_mats = {}


def matiere(couleur="blanc", brillant=0.45, metal=0.0, verre=0.0, lumiere=0.0, grain=0.0):
    """brillant : 0 = miroir, 1 = mat ; verre : 0 à 1 ; lumiere : force si la matière éclaire ; grain : bois"""
    cle = (couleur, brillant, metal, verre, lumiere, grain)
    if cle in _mats:
        return _mats[cle]
    m = bpy.data.materials.new(str(cle))
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = rvb(couleur)
    b.inputs["Roughness"].default_value = brillant
    b.inputs["Metallic"].default_value = metal
    if verre:  # un verre de dessin animé : on voit au travers, sans déformation
        b.inputs["Alpha"].default_value = 1 - verre
        b.inputs["Coat Weight"].default_value = 1
        b.inputs["Coat Roughness"].default_value = 0.03
    elif not metal:
        b.inputs["Coat Weight"].default_value = 0.25
        b.inputs["Coat Roughness"].default_value = 0.25
    if lumiere:
        b.inputs["Emission Color"].default_value = rvb(couleur)
        b.inputs["Emission Strength"].default_value = lumiere
    if grain:  # veines de bois : une onde étirée, un peu bousculée
        co, mp, w, r, x = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeMapping"), n.new("ShaderNodeTexNoise"), n.new("ShaderNodeValToRGB"), n.new("ShaderNodeMix")
        mp.inputs["Scale"].default_value = (0.35, 5, 5)
        w.inputs["Scale"].default_value, w.inputs["Detail"].default_value, w.inputs["Distortion"].default_value = 2.2, 5, 0.6
        r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = 0.38, 0.66
        x.data_type = "RGBA"
        x.inputs[6].default_value = tuple(c * (1 - grain) for c in rvb(couleur)[:3]) + (1,)
        x.inputs[7].default_value = rvb(couleur)
        l.new(co.outputs["Object"], mp.inputs[0]); l.new(mp.outputs[0], w.inputs[0]); l.new(w.outputs[0], r.inputs[0]); l.new(r.outputs[0], x.inputs[0]); l.new(x.outputs[2], b.inputs["Base Color"])
    _mats[cle] = m
    return m


def _m(m):
    return m if isinstance(m, bpy.types.Material) else matiere(m)


# ── Formes ──
def _finir(o, m, lieu, tourne, arrondi, pas=3):
    o.data.materials.append(_m(m))
    o.location = lieu
    o.rotation_euler = [math.radians(a) for a in tourne]
    for p in o.data.polygons:
        p.use_smooth = True
    if arrondi:
        b = o.modifiers.new("arrondi", "BEVEL")
        b.width, b.segments, b.limit_method, b.angle_limit = arrondi, pas, "ANGLE", math.radians(40)
        b.harden_normals = True
    else:
        o.data.set_sharp_from_angle(angle=math.radians(40))
    return o


def _maillage(nom, sommets, faces):
    d = bpy.data.meshes.new(nom)
    d.from_pydata(sommets, [], faces)
    d.validate()
    o = bpy.data.objects.new(nom, d)
    bpy.context.collection.objects.link(o)
    return o


def boite(taille, m="blanc", lieu=(0, 0, 0), tourne=(0, 0, 0), arrondi=0.03):
    """Une boîte posée : « lieu » est le centre de sa base."""
    x, y, z = taille[0] / 2, taille[1] / 2, taille[2]
    s = [(-x, -y, 0), (x, -y, 0), (x, y, 0), (-x, y, 0), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    f = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    return _finir(_maillage("boite", s, f), m, lieu, tourne, min(arrondi, min(taille) * 0.48))


def tour(profil, m="blanc", lieu=(0, 0, 0), tourne=(0, 0, 0), cotes=64, arrondi=0.0):
    """Une forme tournée autour de z, d'après son profil [(rayon, hauteur), …] de bas en haut."""
    s, f = [], []
    for r, z in profil:
        for k in range(cotes):
            a = 2 * math.pi * k / cotes
            s.append((r * math.cos(a), r * math.sin(a), z))
    n = len(profil)
    for i in range(n - 1):
        for k in range(cotes):
            a, b = i * cotes + k, i * cotes + (k + 1) % cotes
            f.append((a, b, b + cotes, a + cotes))
    if profil[0][0] > 1e-5:
        f.append(tuple(reversed(range(cotes))))
    if profil[-1][0] > 1e-5:
        f.append(tuple((n - 1) * cotes + k for k in range(cotes)))
    o = _maillage("tour", s, f)
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
    return _finir(o, m, lieu, tourne, arrondi)


def cylindre(r, h, m="blanc", lieu=(0, 0, 0), tourne=(0, 0, 0), arrondi=0.02, cotes=64):
    return tour([(r, 0), (r, h)], m, lieu, tourne, cotes, min(arrondi, r * 0.45, h * 0.45))


def boule(r, m="blanc", lieu=(0, 0, 0), aplati=(1, 1, 1)):
    n = 24
    o = tour([(r * math.sin(math.pi * i / n), -r * math.cos(math.pi * i / n)) for i in range(n + 1)], m, lieu, cotes=48)
    o.scale = aplati
    return o


def anneau(R, r, m="blanc", lieu=(0, 0, 0), tourne=(0, 0, 0), de=0, a=360):
    pts = [(R * math.cos(math.radians(de + (a - de) * i / 72)), R * math.sin(math.radians(de + (a - de) * i / 72)), 0) for i in range(73)]
    return fil(pts, r, m, lieu, tourne, ferme=a - de == 360)


def fil(points, r, m="blanc", lieu=(0, 0, 0), tourne=(0, 0, 0), ferme=False, courbe=False):
    """Un tube qui suit les points (en courbe douce si « courbe »)."""
    c = bpy.data.curves.new("fil", "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps = "3D", r, 6, True
    if ferme:
        points = points[:-1] if (Vector(points[0]) - Vector(points[-1])).length < 1e-4 else points
    if courbe:
        s = c.splines.new("NURBS"); s.points.add(len(points) - 1); s.use_endpoint_u, s.order_u, s.resolution_u = True, min(4, len(points)), 12
    else:
        s = c.splines.new("POLY"); s.points.add(len(points) - 1)
    for p, q in zip(s.points, points):
        p.co = (*q, 1)
    s.use_cyclic_u = ferme
    o = bpy.data.objects.new("fil", c)
    bpy.context.collection.objects.link(o)
    c.materials.append(_m(m))
    o.location, o.rotation_euler = lieu, [math.radians(a) for a in tourne]
    return o


def plaque(contour, epaisseur, m="blanc", lieu=(0, 0, 0), tourne=(0, 0, 0), arrondi=0.02, trous=()):
    """Un contour 2D (x, y) épaissi vers z ; « trous » : d'autres contours, à évider."""
    c = bpy.data.curves.new("plaque", "CURVE")
    c.dimensions, c.fill_mode, c.extrude = "2D", "BOTH", max(0.0, epaisseur / 2 - arrondi)
    c.bevel_depth, c.bevel_resolution, c.offset = arrondi, 3, -arrondi
    for pts in (contour, *trous):
        s = c.splines.new("POLY"); s.points.add(len(pts) - 1); s.use_cyclic_u = True
        for p, q in zip(s.points, pts):
            p.co = (*q, 0, 1)
    o = bpy.data.objects.new("plaque", c)
    bpy.context.collection.objects.link(o)
    c.materials.append(_m(m))
    o.location, o.rotation_euler = lieu, [math.radians(a) for a in tourne]
    return o


def rond(r, n=48, x=0, y=0, de=0, a=360):
    k = n if a - de == 360 else n + 1
    return [(x + r * math.cos(math.radians(de + (a - de) * i / n)), y + r * math.sin(math.radians(de + (a - de) * i / n))) for i in range(k)]


def coins_ronds(pts, r, n=8):
    """Arrondit les angles d'un polygone."""
    out, N = [], len(pts)
    for i in range(N):
        a, b, c = Vector(pts[i - 1]), Vector(pts[i]), Vector(pts[(i + 1) % N])
        u, v = (a - b).normalized(), (c - b).normalized()
        d = min(r / math.tan(math.acos(max(-1, min(1, u.dot(v)))) / 2), (a - b).length / 2.05, (c - b).length / 2.05)
        p, q = b + u * d, b + v * d
        for k in range(n + 1):
            t = k / n
            out.append(tuple((1 - t) ** 2 * p + 2 * t * (1 - t) * b + t * t * q))
    return out


def rectangle(l, h, r=0.05, x=0, y=0):
    return coins_ronds([(x - l / 2, y - h / 2), (x + l / 2, y - h / 2), (x + l / 2, y + h / 2), (x - l / 2, y + h / 2)], r)


_police = None


def texte(t, taille, m="encre", lieu=(0, 0, 0), tourne=(90, 0, 0), relief=0.01, arrondi=0.0):
    """Un texte centré, écrit dans la police du jeu. Par défaut il est debout, face à l'élève."""
    global _police
    if _police is None or _police.name not in bpy.data.fonts:
        _police = bpy.data.fonts.load(os.path.join(ICI, "patrick-hand.ttf"))
    c = bpy.data.curves.new("texte", "FONT")
    c.body, c.font, c.size, c.extrude, c.bevel_depth, c.align_x, c.align_y = t, _police, taille, relief, arrondi, "CENTER", "CENTER"
    o = bpy.data.objects.new("texte", c)
    bpy.context.collection.objects.link(o)
    c.materials.append(_m(m))
    o.location, o.rotation_euler = lieu, [math.radians(a) for a in tourne]
    return o


def prisme(contour, p, m="blanc", lieu=(0, 0, 0), tourne=(0, 0, 0), arrondi=0.02):
    """Un contour (x, z) debout, épais de p : un toit, une cale"""
    n = len(contour)
    s = [(x, -p / 2, z) for x, z in contour] + [(x, p / 2, z) for x, z in contour]
    f = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    return _finir(_maillage("prisme", s, f), m, lieu, tourne, arrondi)


def etoile(r, e, m="jaune", lieu=(0, 0, 0), tourne=(0, 0, 0)):
    """Une étoile bombée, debout, face à l'élève"""
    pts = [((r if i % 2 == 0 else r * 0.55) * math.sin(math.pi * i / 5), (r if i % 2 == 0 else r * 0.55) * math.cos(math.pi * i / 5)) for i in range(10)]
    c = coins_ronds(pts, r * 0.16, 6)
    n, s, f, anneaux = len(c), [], [], [(k, h) for k, h in ((0.3, -1), (0.68, -0.86), (0.9, -0.52), (1, 0), (0.9, 0.52), (0.68, 0.86), (0.3, 1))]
    for k, h in anneaux:
        s += [(x * k, h * e / 2, z * k) for x, z in c]
    for a in range(len(anneaux) - 1):
        f += [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for i in range(n)]
    f += [tuple(reversed(range(n))), tuple((len(anneaux) - 1) * n + i for i in range(n))]
    o = _maillage("etoile", s, f)
    o.data.materials.append(_m(m))
    for p in o.data.polygons:
        p.use_smooth = True
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
    d = o.modifiers.new("lisse", "SUBSURF"); d.levels = d.render_levels = 1
    o.location, o.rotation_euler = lieu, [math.radians(a) for a in tourne]
    return o


def groupe(objets, lieu=(0, 0, 0), tourne=(0, 0, 0), echelle=1.0):
    """Réunit des formes pour les déplacer ensemble."""
    v = bpy.data.objects.new("groupe", None)
    bpy.context.collection.objects.link(v)
    for o in objets:
        if o.parent is None:
            o.parent = v
    v.location, v.rotation_euler, v.scale = lieu, [math.radians(a) for a in tourne], (echelle,) * 3
    return v


def crayon(h=1.0, r=0.06, corps="jaune", gomme="rose", lieu=(0, 0, 0), tourne=(0, 0, 0), mine="encre", pointe_en_bas=False):
    """Un crayon à six pans, debout, pointe en haut (ou en bas)."""
    t = r * 3.2
    p = [
        tour([(r * 0.92, 0), (r * 0.98, r * 0.3), (r * 0.98, r * 1.5)], gomme, cotes=32, arrondi=r * 0.2),
        tour([(r * 1.04, r * 1.4), (r * 1.04, r * 2.9)], matiere("gris", 0.25, 1), cotes=32, arrondi=r * 0.1),
        tour([(r, r * 2.8), (r, h - t)], corps, cotes=6, arrondi=r * 0.16),
        tour([(r * 0.97, h - t), (r * 0.3, h - r)], matiere("bois_clair", 0.7), cotes=32),
        tour([(r * 0.3, h - r), (r * 0.04, h)], matiere(mine, 0.4), cotes=24),
    ]
    g = groupe(p)
    if pointe_en_bas:
        for o in p:
            o.rotation_euler = (math.pi, 0, 0); o.location = (0, 0, h)
    g.location, g.rotation_euler = lieu, [math.radians(a) for a in tourne]
    return g


# ── Rendu ──
def vider():
    _mats.clear()
    global _police
    _police = None
    bpy.ops.wm.read_factory_settings(use_empty=True)


def lampe(genre, lieu, vers, force, couleur="blanc", taille=2.0):
    d = bpy.data.lights.new("lampe", genre)
    d.energy, d.color = force, rvb(couleur)[:3]
    if genre == "AREA":
        d.size = taille
    elif genre == "SUN":
        d.angle = taille
    o = bpy.data.objects.new("lampe", d)
    bpy.context.collection.objects.link(o)
    o.location = lieu
    o.rotation_euler = (Vector(vers) - Vector(lieu)).to_track_quat("-Z", "Y").to_euler()
    return o


def camera(lieu, vers, focale=50, flou=None):
    d = bpy.data.cameras.new("camera")
    d.lens = focale
    if flou:
        d.dof.use_dof, d.dof.focus_distance, d.dof.aperture_fstop = True, (Vector(vers) - Vector(lieu)).length, flou
    o = bpy.data.objects.new("camera", d)
    bpy.context.collection.objects.link(o)
    o.location = lieu
    o.rotation_euler = (Vector(vers) - Vector(lieu)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = o
    return o


def ambiance(haut, bas, force):
    """Le ciel qui éclaire tout doucement : une couleur en haut, une en bas"""
    w = bpy.data.worlds.new("ambiance")
    bpy.context.scene.world = w
    w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    g, s, r = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeSeparateXYZ"), n.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].position, r.color_ramp.elements[0].color = 0.0, rvb(bas)
    r.color_ramp.elements[1].position, r.color_ramp.elements[1].color = 0.7, rvb(haut)
    l.new(g.outputs["Generated"], s.inputs[0]); l.new(s.outputs[2], r.inputs[0]); l.new(r.outputs[0], n["Background"].inputs[0])
    n["Background"].inputs[1].default_value = force


def rendre(chemin, l, h, essais=64, transparent=True):
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.samples, s.cycles.use_denoising, s.cycles.use_adaptive_sampling, s.cycles.adaptive_threshold = essais, True, True, float(os.environ.get("SEUIL", 0.05))
    s.cycles.max_bounces, s.cycles.transparent_max_bounces, s.cycles.caustics_refractive, s.cycles.caustics_reflective = 4, 8, False, False
    s.cycles.film_transparent_glass = False
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = l, h, 100
    s.render.film_transparent = transparent
    s.view_settings.view_transform = VUE
    s.render.image_settings.file_format, s.render.image_settings.color_mode = "PNG", "RGBA" if transparent else "RGB"
    s.render.filepath = chemin
    bpy.ops.render.render(write_still=True)


def bornes(objets=None):
    """Tous les points des formes, après modificateurs : pour cadrer au plus juste"""
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    pts = []
    for o in objets or bpy.context.scene.objects:
        if o.type in {"MESH", "CURVE", "FONT"} and not o.is_shadow_catcher:
            e = o.evaluated_get(dg)
            d = e.to_mesh()
            pts += [e.matrix_world @ v.co for v in d.vertices]
            e.to_mesh_clear()
    return pts

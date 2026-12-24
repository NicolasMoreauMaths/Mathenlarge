"""Outils Blender communs : formes douces, matières, chargement des modèles libres, rendu d'images détourées."""
import math, os, random, sys, tempfile
import bpy, bmesh
from mathutils import Matrix, Vector
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
JEU = os.path.dirname(ICI)
IMAGES = os.path.join(JEU, "images")
MODELES = os.environ.get("MODELES", "")  # dossier où les paquets d'opengameart.org sont décompressés (voir LISEZMOI.md)
POLICE = os.path.join(ICI, "caprasimo.ttf")

# La palette du jeu
C = dict(espresso="#2b211a", brun="#4a3527", bois="#8a5a38", bois_clair="#c9976a", creme="#f5efe6", lait="#fffaf0", blanc="#ffffff",
         sauge="#7f9c78", sauge_fonce="#54705a", sauge_clair="#b5c9a8", brique="#c0573a", brique_fonce="#8f3b27", cuivre="#c57f3e", dore="#e6b04a",
         kraft="#d2a679", cafe="#3a2115", creme_cafe="#a8683a", chocolat="#4b2a1a", caramel="#c9741f", orange="#f2902b", gris="#b9b2a8", noir="#2a2421",
         bleu="#6f94a8", bleu_clair="#a9cad6", rose="#e3a08f", jaune="#f3cf6b")


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)


def reset(rayons=48):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.samples = int(os.environ.get("RAYONS", rayons)); s.cycles.use_denoising = True
    s.cycles.max_bounces = 5; s.cycles.transparent_max_bounces = 8
    s.render.threads_mode = "FIXED"; s.render.threads = int(os.environ.get("FILS", "1"))
    s.view_settings.view_transform = "Standard"; s.render.film_transparent = True
    s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"
    _mats.clear()
    return s


_mats = {}
def mat(c, rug=.55, metal=0., lueur=0., verre=False, alpha=1.):
    """Une matière unie : nom de la palette ou code hexadécimal"""
    h = C.get(c, c); cle = (h, rug, metal, lueur, verre, alpha)
    if cle in _mats: return _mats[cle]
    m = bpy.data.materials.new(h); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; i = b.inputs
    i["Base Color"].default_value = lin(h); i["Roughness"].default_value = rug; i["Metallic"].default_value = metal
    if lueur: i["Emission Color"].default_value = lin(h); i["Emission Strength"].default_value = lueur
    if verre: i["Alpha"].default_value = .28; i["Roughness"].default_value = .05
    elif alpha < 1: i["Alpha"].default_value = alpha
    _mats[cle] = m
    return m


def bois(c="bois", echelle=1., axe="X", rug=.5):
    """Du bois veiné (procédural), pour les plateaux, les cadres et les caisses"""
    h = C.get(c, c); cle = ("bois", h, echelle, axe)
    if cle in _mats: return _mats[cle]
    m = bpy.data.materials.new("bois"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; N = nt.nodes.new; L = nt.links.new
    co = N("ShaderNodeTexCoord"); mp = N("ShaderNodeMapping"); e = 5 * echelle
    mp.inputs["Scale"].default_value = {"X": (e * .12, e, e), "Y": (e, e * .12, e), "Z": (e, e, e * .12)}[axe]
    n = N("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 3; n.inputs["Detail"].default_value = 5; n.inputs["Distortion"].default_value = 1.2
    r = N("ShaderNodeValToRGB"); base = lin(h); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .68
    r.color_ramp.elements[0].color = tuple(x * .66 for x in base[:3]) + (1,); r.color_ramp.elements[1].color = tuple(min(1, x * 1.18) for x in base[:3]) + (1,)
    L(co.outputs["Object"], mp.inputs["Vector"]); L(mp.outputs[0], n.inputs["Vector"]); L(n.outputs[0], r.inputs[0]); L(r.outputs[0], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rug; _mats[cle] = m
    return m


def objet(nom, me, m, lisse=True):
    o = bpy.data.objects.new(nom, me); bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    if lisse:
        for p in me.polygons: p.use_smooth = True
    return o


def place(o, loc=(0, 0, 0), rot=(0, 0, 0), ech=1):
    o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]; o.scale = (ech,) * 3 if isinstance(ech, (int, float)) else ech
    return o


def tour(profil, m, loc=(0, 0, 0), rot=(0, 0, 0), seg=56):
    """Une forme tournée autour de l'axe vertical : tasses, bouteilles, assiettes. profil = [(rayon, hauteur), …]"""
    bm = bmesh.new(); anneaux = []
    for r, z in profil:
        anneaux.append([bm.verts.new((r * math.cos(2 * math.pi * k / seg), r * math.sin(2 * math.pi * k / seg), z)) for k in range(seg)] if r > 1e-5 else [bm.verts.new((0, 0, z))])
    for a, b in zip(anneaux, anneaux[1:]):
        for k in range(seg):
            j = (k + 1) % seg
            q = [a[k], a[j], b[j], b[k]] if len(a) > 1 and len(b) > 1 else [a[0], b[j], b[k]] if len(b) > 1 else [a[k], a[j], b[0]]
            if len(set(q)) > 2: bm.faces.new(q)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new("tour"); bm.to_mesh(me); bm.free()
    o = place(objet("tour", me, m), loc, rot); mo = o.modifiers.new("a", "EDGE_SPLIT"); mo.split_angle = math.radians(50)
    return o


def boite(taille, m, loc=(0, 0, 0), rot=(0, 0, 0), arrondi=.04, seg=3):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=taille, verts=bm.verts)
    a = min(arrondi, min(taille) * .49)
    if a > 0: bmesh.ops.bevel(bm, geom=list(bm.edges), offset=a, segments=seg, profile=.5, affect="EDGES")
    me = bpy.data.meshes.new("boite"); bm.to_mesh(me); bm.free(); o = place(objet("boite", me, m), loc, rot)
    mo = o.modifiers.new("n", "WEIGHTED_NORMAL"); mo.keep_sharp = True
    return o


def boule(r, m, loc=(0, 0, 0), ech=(1, 1, 1)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=36, v_segments=20, radius=r); me = bpy.data.meshes.new("boule"); bm.to_mesh(me); bm.free()
    return place(objet("boule", me, m), loc, ech=ech)


def cyl(r, h, m, loc=(0, 0, 0), rot=(0, 0, 0), arrondi=.03, r2=None):
    r2 = r if r2 is None else r2; a = min(arrondi, r * .45, h * .45)
    return tour([(0, -h / 2), (r - a, -h / 2), (r - a * .3, -h / 2 + a * .3), (r, -h / 2 + a), (r2, h / 2 - a), (r2 - a * .3, h / 2 - a * .3), (r2 - a, h / 2), (0, h / 2)], m, loc, rot)


def tube(points, r, m, ferme=False):
    cu = bpy.data.curves.new("tube", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 5; cu.use_fill_caps = True
    sp = cu.splines.new("NURBS"); sp.points.add(len(points) - 1)
    for p, q in zip(sp.points, points): p.co = (*q, 1)
    sp.use_endpoint_u = not ferme; sp.use_cyclic_u = ferme; sp.order_u = 3; sp.resolution_u = 10
    o = bpy.data.objects.new("tube", cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m)
    return o


def plaque(contour, ep, m, loc=(0, 0, 0), rot=(0, 0, 0), arrondi=.02):
    """Une silhouette 2D épaissie (étoile, flèche, éclair…)"""
    cu = bpy.data.curves.new("plaque", "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"; cu.extrude = ep / 2; cu.bevel_depth = arrondi; cu.bevel_resolution = 3
    sp = cu.splines.new("POLY"); sp.points.add(len(contour) - 1); sp.use_cyclic_u = True
    for p, (x, y) in zip(sp.points, contour): p.co = (x, y, 0, 1)
    o = bpy.data.objects.new("plaque", cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m)
    return place(o, loc, rot)


def texte(t, taille, m, loc=(0, 0, 0), rot=(90, 0, 0), ep=.02):
    cu = bpy.data.curves.new("texte", "FONT"); cu.body = t; cu.size = taille; cu.extrude = ep; cu.bevel_depth = ep * .25; cu.align_x = "CENTER"; cu.align_y = "CENTER"
    if os.path.exists(POLICE): cu.font = bpy.data.fonts.load(POLICE, check_existing=True)
    o = bpy.data.objects.new("texte", cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m)
    return place(o, loc, rot)


_index = {}
def modele(nom, taille=None, loc=(0, 0, 0), rot=0, couleurs=None, selon="z"):
    """Charge un modèle libre (« dossier/fichier »), posé au sol et centré ; taille : hauteur (ou plus grande dimension si selon='max')"""
    if not _index:
        rang = {".glb": 3, ".gltf": 2, ".fbx": 1, ".obj": .5, ".blend": 0}  # les .fbx de certains paquets sont en texte, illisibles : on prend alors le .obj
        for d, _, fs in os.walk(MODELES):
            for f in fs:
                n, e = os.path.splitext(f); e = e.lower()
                if e not in rang or "unity" in d or (e == ".fbx" and "furniture-kit" in d): continue
                k = os.path.relpath(d, MODELES).split(os.sep)[0] + "/" + n
                if k not in _index or rang[e] > rang[os.path.splitext(_index[k])[1].lower()]: _index[k] = os.path.join(d, f)
    f = _index[nom]; avant = set(bpy.data.objects); e = os.path.splitext(f)[1].lower(); nul = os.open(os.devnull, os.O_WRONLY); garde = os.dup(1); os.dup2(nul, 1)
    try:
        if e in (".glb", ".gltf"): bpy.ops.import_scene.gltf(filepath=f)
        elif e == ".fbx": bpy.ops.import_scene.fbx(filepath=f)
        elif e == ".obj": bpy.ops.wm.obj_import(filepath=f)
        else:
            with bpy.data.libraries.load(f) as (src, dst): dst.objects = src.objects
            for o in dst.objects:
                if o: bpy.context.scene.collection.objects.link(o)
    finally: os.dup2(garde, 1); os.close(nul); os.close(garde)
    bpy.context.view_layer.update(); neufs = [o for o in bpy.data.objects if o not in avant]; dg = bpy.context.evaluated_depsgraph_get(); out = []
    for o in neufs:
        if o.type != "MESH": continue
        ev = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(ev, preserve_all_data_layers=True, depsgraph=dg); me.transform(ev.matrix_world.copy())
        if me.vertices: out.append(me)
    for o in neufs: bpy.data.objects.remove(o)
    pts = [v.co for me in out for v in me.vertices]; bas = Vector([min(p[i] for p in pts) for i in range(3)]); haut = Vector([max(p[i] for p in pts) for i in range(3)]); d = haut - bas
    k = 1 if taille is None else taille / (max(d) if selon == "max" else d[2]); M = Matrix.Translation(loc) @ Matrix.Rotation(math.radians(rot), 4, "Z") @ Matrix.Scale(k, 4) @ Matrix.Translation(-Vector(((bas[0] + haut[0]) / 2, (bas[1] + haut[1]) / 2, bas[2])))
    obs = []
    for me in out:
        me.transform(M); o = bpy.data.objects.new(nom, me); bpy.context.scene.collection.objects.link(o); obs.append(o)
        for i, m in enumerate(me.materials):
            if m is None: continue
            pick = next((c for c0, c in (couleurs or {}).items() if c0 != "*" and m.name.lower().startswith(c0.lower())), (couleurs or {}).get("*"))
            if pick: me.materials[i] = pick if not isinstance(pick, str) else mat(pick)
            elif m.use_nodes:
                for n in m.node_tree.nodes:
                    if n.type == "BSDF_PRINCIPLED":
                        if not n.inputs["Alpha"].is_linked: n.inputs["Alpha"].default_value = 1
                        n.inputs["Roughness"].default_value = max(.5, n.inputs["Roughness"].default_value) if not n.inputs["Roughness"].is_linked else .5
    return obs


def tourne(obs, rot=(0, 0, 0), loc=(0, 0, 0), ech=1.):
    """Déplace un groupe d'objets d'un bloc"""
    M = Matrix.Translation(loc) @ (Matrix.Rotation(math.radians(rot[2]), 4, "Z") @ Matrix.Rotation(math.radians(rot[1]), 4, "Y") @ Matrix.Rotation(math.radians(rot[0]), 4, "X")) @ Matrix.Scale(ech, 4)
    bpy.context.view_layer.update()
    for o in obs: o.matrix_world = M @ o.matrix_world
    return obs


def soleil(force, c, rot, angle=.3):
    l = bpy.data.lights.new("s", "SUN"); l.energy = force; l.color = lin(c)[:3]; l.angle = angle; o = bpy.data.objects.new("s", l); bpy.context.scene.collection.objects.link(o); return place(o, rot=rot)


def ciel(c, force):
    w = bpy.data.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes["Background"]; b.inputs[0].default_value = lin(c); b.inputs[1].default_value = force


def points(obs=None):
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); out = []
    for o in (obs or bpy.context.scene.objects):
        if o.type in ("MESH", "CURVE", "FONT") and not o.is_shadow_catcher and not o.hide_render:
            e = o.evaluated_get(dg); me = e.to_mesh(); out += [e.matrix_world @ v.co for v in me.vertices]; e.to_mesh_clear()
    return out


def rend(chemin=None):
    s = bpy.context.scene; f = tempfile.mktemp(".png"); s.render.filepath = f; nul = os.open(os.devnull, os.O_WRONLY); garde = os.dup(1); os.dup2(nul, 1)
    try: bpy.ops.render.render(write_still=True)
    finally: os.dup2(garde, 1); os.close(nul); os.close(garde)
    im = Image.open(f).convert("RGBA"); im.load(); os.remove(f)
    if chemin: ecrit(im, chemin)
    return im


def ecrit(im, chemin, qualite=88):
    os.makedirs(os.path.dirname(chemin), exist_ok=True); im.save(chemin, quality=qualite, method=6)

"""Les clients et les serveurs : une planche par personnage, vue sous le même angle que la salle.
   Ligne 1 : de dos (vers le haut à gauche) ; ligne 2 : de face (vers le bas à gauche) ; ligne 3 : de face, un gobelet à la main. Colonnes : repos, puis 8 pas ; assis dans une dernière case plus large (ligne 2).
   MODELES=dossier [ASSIS=1] python personnages.py [part/total] [motif]      (ASSIS=1 : ne refait que la pose assise)      → images/gens/<nom>.webp"""
import json, re, glob
from outils import *
from mathutils.bvhtree import BVHTree   # après outils : c'est bpy qui apporte mathutils
from vue import *

PAS, LARG, HAUT, LARGE_ASSIS = 8, 150, 270, 220
RECETTES = json.load(open(os.path.join(ICI, "personnages.json")))


HUMEURS = {"calme": (.05, .03, .03), "joie": (.12, .075, .07), "peine": (.5, .03, -.045), "colere": (-.36, -.015, -.03)}   # sourcils : inclinaison (vers le nez), hauteur ; bouche : courbure
def visage(corps, humeur):
    """Les modèles ont tous les sourcils froncés et pas de bouche : on règle les uns et on ajoute l'autre, attachée à la tête comme les yeux."""
    noms = [m.name.split(".")[0] for m in corps.data.materials]
    if "Face" not in noms: return
    angle, monte, courbe = HUMEURS[humeur]; bm = bmesh.new(); bm.from_mesh(corps.data); bm.verts.index_update(); W = corps.matrix_world; Wi = W.inverted(); face = noms.index("Face"); vus, iles = set(), []
    for f in bm.faces:
        if f.material_index != face or f in vus: continue
        ile = [f]; vus.add(f)
        for g in ile:
            for v in g.verts:
                for h in v.link_faces:
                    if h not in vus and h.material_index == face: vus.add(h); ile.append(h)
        iles.append({v for g in ile for v in g.verts})
    monde = [[W @ v.co for v in i] for i in iles]; centre = [sum(p, Vector()) / len(p) for p in monde]; haut = max(c.z for c in centre); large = [max(q.x for q in p) - min(q.x for q in p) for p in monde]
    yeux = [i for i in range(len(iles)) if large[i] < .15]
    for i, c in enumerate(centre):
        if large[i] < .15 or c.z < haut - .12 or abs(c.x) < .05: continue
        s = 1 if c.x > 0 else -1; R = Matrix.Rotation(s * angle, 3, "Y")
        for v in iles[i]: v.co = Wi @ (c + R @ (W @ v.co - c) + Vector((0, 0, monte)))
    if len(yeux) == 2:
        dl = bm.verts.layers.deform.verify(); modele_v = next(iter(iles[yeux[0]])); poids = dict(modele_v[dl].items()); zy = sum(centre[i].z for i in yeux) / 2; peau = BVHTree.FromPolygons([W @ v.co for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces]); n = 12; ep = .017; l = .105 if humeur != "joie" else .125; prec = None
        for k in range(n + 1):
            t = -1 + 2 * k / n; x = l * t; z = zy - .27 - courbe * (1 - t * t); r = ep * (1 - .55 * t ** 4); anneau = []; touche = peau.ray_cast(Vector((x, -3, z)), Vector((0, 1, 0)))[0]; y = touche.y if touche else -.45
            for a in range(8):
                b = 2 * math.pi * a / 8; v = bm.verts.new(Wi @ Vector((x, y + r * math.cos(b), z + r * math.sin(b))))
                for g, w in poids.items(): v[dl][g] = w
                anneau.append(v)
            if prec:
                for a in range(8): f = bm.faces.new((prec[a], prec[(a + 1) % 8], anneau[(a + 1) % 8], anneau[a])); f.material_index = face; f.smooth = True
            prec = anneau
    bmesh.ops.recalc_face_normals(bm, faces=[f for f in bm.faces if f.material_index == face]); bm.to_mesh(corps.data); bm.free()


def amene(nom, garde=None, cache=(), sous=None, humeur="calme"):
    f = glob.glob(f"{MODELES}/animated-characters-pack/x/**/{nom}.fbx", recursive=True)[0]; avant = set(bpy.data.objects)
    nul = os.open(os.devnull, os.O_WRONLY); g = os.dup(1); os.dup2(nul, 1)
    try: bpy.ops.import_scene.fbx(filepath=f)
    finally: os.dup2(g, 1); os.close(nul); os.close(g)
    neufs = [o for o in bpy.data.objects if o not in avant]; rig = next(o for o in neufs if o.type == "ARMATURE"); corps = next(o for o in neufs if o.type == "MESH")
    noms = [m.name.split(".")[0] for m in corps.data.materials]; ote = {i for i, n in enumerate(noms) if n in cache or (garde and n not in garde)}
    haut = {h.split(">")[0]: float(h.split(">")[1]) for h in cache if ">" in h}; bm = bmesh.new(); bm.from_mesh(corps.data); z = lambda f: (corps.matrix_world @ f.calc_center_median()).z
    if "Skin" in noms and not garde:
        corps.data.materials.append(bpy.data.materials.new("Shoes"))
        for f in bm.faces:
            if noms[f.material_index] == "Skin" and z(f) < .24: f.material_index = len(noms)
        noms.append("Shoes")
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index in ote or z(f) > haut.get(noms[f.material_index], 99) or (sous and z(f) > sous)], context="FACES"); bm.to_mesh(corps.data); bm.free(); visage(corps, humeur)
    return rig, corps


def pose(rigs, action, image):
    for r in rigs:
        a = next(a for a in bpy.data.actions if a.name.split(".")[0].endswith("|" + action)); r.animation_data_create().action = a
        if r.animation_data.action_suitable_slots: r.animation_data.action_slot = r.animation_data.action_suitable_slots[0]
    bpy.context.scene.frame_set(int(image), subframe=image - int(image))


def teinte(corps, couleurs):
    for c in corps:
        for i, m in enumerate(c.data.materials):
            n = m.name.split(".")[0]; c.data.materials[i] = mat(couleurs.get(n, "#b9b2a8"), .7)


def rendre(qui):
    r = RECETTES[qui]; s = reset(20); s.render.use_persistent_data = True
    parts = [amene(r["body"], cache=r.get("hide", ()))] + [amene(n, m, sous=(reste or [None])[0]) for n, m, *reste in r.get("add", [])]; rigs = [p[0] for p in parts]
    teinte([p[1] for p in parts], {"Face": "#2a1c18", "Shoes": "#3a2a26", **r["c"]})
    pose(rigs, "Idle", 1); bpy.context.view_layer.update(); pts = points([p[1] for p in parts]); h = max(p.z for p in pts); pivot = bpy.data.objects.new("pivot", None); s.collection.objects.link(pivot)
    for a in rigs: a.parent = pivot
    k = TAILLE_HUMAINE / r.get("h", 3.05); pivot.scale = (k,) * 3
    camera_iso(s, LARG, HAUT, (0, 0, 0), ancre=(.5, .9)); lumieres()
    main = next(b.name for b in rigs[0].pose.bones if re.search(r"(hand|wrist|palm|lowerarm).*r$", b.name.lower().replace("_", ".").replace("..", ".")) or b.name.lower().endswith("hand.r"))
    tasse = [tour([(0, 0), (.05, 0), (.07, .19), (0, .19)], mat("lait", .5)), tour([(.056, .05), (.062, .05), (.071, .13), (.065, .13)], mat("sauge", .7)), cyl(.075, .025, mat("espresso", .5), (0, 0, .2), arrondi=.008)]
    planche = Image.new("RGBA", (LARG * (PAS + 1) + LARGE_ASSIS, HAUT * 3)); sortie = os.path.join(IMAGES, "gens", qui + ".webp"); seul = os.environ.get("ASSIS")
    if seul: planche.paste(Image.open(sortie).convert("RGBA").crop((0, 0, LARG * (PAS + 1), HAUT * 3)), (0, 0))
    for ligne, angle in () if seul else enumerate((-90, 0, 0)):  # le modèle regarde vers -y ; dos : il marche vers -x
        pivot.rotation_euler = (0, 0, math.radians(angle))
        for i in range(PAS + 1):
            if i == 0: pose(rigs, "Idle", 1)
            else: pose(rigs, "Walk", 1 + (i - 1) * 30 / PAS)
            if ligne == 2: pose(rigs, "Walk_Carry", 1 + max(0, i - 1) * 30 / PAS if i else 1)
            bpy.context.view_layer.update(); m = rigs[0].matrix_world @ rigs[0].pose.bones[main].tail
            for o in tasse: o.hide_render = ligne != 2; o.location = (m.x, m.y - .07, m.z - .06)
            planche.paste(rend(), (i * LARG, ligne * HAUT))
    pivot.rotation_euler = (0, 0, 0); pose(rigs, "SitDown", 40)
    for o in tasse: o.hide_render = True
    camera_iso(s, LARGE_ASSIS, HAUT, (0, 0, 0), ancre=(LARG / 2 / LARGE_ASSIS, .9)); bpy.context.view_layer.update(); planche.paste(rend(), ((PAS + 1) * LARG, HAUT))
    ecrit(planche, sortie, 84); print(qui, round(h, 2), sorted({a.name.split("|")[-1].split(".")[0] for a in bpy.data.actions}), flush=True)


if __name__ == "__main__":
    a = sys.argv[1:]; part, total = map(int, (a[0] if a else "0/1").split("/")); motif = a[1] if len(a) > 1 else "."
    for q in [q for q in RECETTES if re.search(motif, q)][part::total]: rendre(q)

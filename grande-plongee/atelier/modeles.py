# Prépare les modèles 3D du jeu à partir des packs libres (voir licences.txt).
#   python atelier/modeles.py <dossier des packs> <dossier de sortie>     (module bpy, Blender 5)
# Sort trois fichiers : betes.glb (animaux animés), marin.glb (le sous-marin), decor.glb (rochers, coraux, épave, ruines).
import bpy, sys, os, glob, math
from mathutils import Vector, Matrix
SRC, OUT = sys.argv[-2:]
Q = glob.glob(os.path.join(SRC, "qfish/a/*/FBX"))[0]
NAT = os.path.join(SRC, "nature/a"); PIR = os.path.join(SRC, "pirate/a/Models/GLB format")

def vide(): bpy.ops.wm.read_factory_settings(use_empty=True)
def lin(h):
    c = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]
def matiere(nom, hexa, rugueux=.75, lueur=0.0, metal=0.0):
    m = bpy.data.materials.new(nom); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*lin(hexa), 1); b.inputs["Roughness"].default_value = rugueux; b.inputs["Metallic"].default_value = metal
    if lueur: b.inputs["Emission Color"].default_value = (*lin(hexa), 1); b.inputs["Emission Strength"].default_value = lueur
    return m
def nouveaux(fn):
    avant = set(bpy.data.objects); fn(); return [o for o in bpy.data.objects if o not in avant]
def choisir(objs):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
def alleger(o, faces):
    n = len(o.data.polygons)
    if n > faces:
        d = o.modifiers.new("d", "DECIMATE"); d.ratio = faces / n; choisir([o]); bpy.ops.object.modifier_apply(modifier="d")
def exporter(nom, anim=False):
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, nom), export_format="GLB", export_yup=True, export_apply=not anim, export_animations=anim, **({"export_animation_mode": "NLA_TRACKS"} if anim else {}), export_materials="EXPORT", export_cameras=False, export_lights=False)
    print("✓", nom, os.path.getsize(os.path.join(OUT, nom)) // 1024, "Ko")
def boite(objs):
    p = [o.matrix_world @ Vector(c) for o in objs if o.type == "MESH" for c in o.bound_box]
    return Vector([min(v[i] for v in p) for i in range(3)]), Vector([max(v[i] for v in p) for i in range(3)])
def tailler(objs, racine, longueur, pose=False):
    """Met l'ensemble sous un seul nœud nommé, centré, à la longueur voulue (posé au sol si demandé)."""
    bpy.context.view_layer.update(); a, b = boite(objs); k = longueur / max(b - a); c = (a + b) / 2
    if pose: c.z = a.z
    r = bpy.data.objects.new(racine, None); bpy.context.scene.collection.objects.link(r)
    r.matrix_world = Matrix.Scale(k, 4) @ Matrix.Translation(-c)      # l'échelle est portée par le nœud : les animations de l'armature restent justes
    for o in objs:
        if o.parent is None or o.parent not in objs: o.parent = r; o.matrix_parent_inverse = Matrix.Identity(4)
    return r
def pistes(arm, garder):
    """Une piste NLA par action gardée : une animation nommée dans le fichier final."""
    ad = arm.animation_data or arm.animation_data_create(); ad.action = None
    for t in list(ad.nla_tracks): ad.nla_tracks.remove(t)
    for act, nom in garder:
        t = ad.nla_tracks.new(); t.name = nom; s = t.strips.new(nom, int(act.frame_range[0]), act)
        if act.slots: s.action_slot = act.slots[0]

def refaire(m, nom):
    """Matière neuve et simple : les vieux fichiers ont des nœuds que le format GLB ne sait pas lire."""
    n = matiere(f"{nom}_{m.name.split('.')[0]}", "#ffffff", .7); b = next(x for x in n.node_tree.nodes if x.type == "BSDF_PRINCIPLED")
    c = list(m.diffuse_color[:3]); b.inputs["Base Color"].default_value = (*c, 1)
    if m.name == "Light": b.inputs["Emission Color"].default_value = (*c, 1); b.inputs["Emission Strength"].default_value = 1
    if nom == "tortue":
        im = bpy.data.images.load(os.path.join(SRC, "turtle/turtle texture.png")); im.scale(256, 256); im.pack()
        t = n.node_tree.nodes.new("ShaderNodeTexImage"); t.image = im; n.node_tree.links.new(b.inputs["Base Color"], t.outputs["Color"])
    return n

# ─── Les animaux ───
def betes():
    vide()
    for fic, nom, taille in (("Dolphin", "dauphin", 3.2), ("Fish1", "poisson1", 1.6), ("Fish2", "poisson2", 1.6), ("Fish3", "poisson3", 1.6), ("Manta ray", "raie", 5.0), ("Shark", "requin", 5.4), ("Whale", "baleine", 13)):
        a0 = set(bpy.data.actions); o = nouveaux(lambda: bpy.ops.import_scene.fbx(filepath=os.path.join(Q, fic + ".fbx")))
        arm = next(x for x in o if x.type == "ARMATURE"); act = [a for a in bpy.data.actions if a not in a0]
        for x in o: x.name = f"{nom}_{x.type.lower()}"
        for x in o:
            if x.type == "MESH":
                for m in x.data.materials:
                    m.name = f"{nom}_{m.name.split('.')[0]}"
                    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); b.inputs["Alpha"].default_value = 1      # opacité 0 dans les fichiers d'origine
                    for l in list(b.inputs["Alpha"].links): m.node_tree.links.remove(l)
        pistes(arm, [(act[0], f"{nom}.nage")]); tailler(o, nom, taille)
    # Baudroie (Quaternius, Cute Fish), tortue, crabe et poisson-ange : fichiers Blender
    for fic, nom, taille, garder in ((os.path.join(SRC, "../cuteb/Anglerfish.blend"), "baudroie", 6.5, {"Swimming_Normal": "nage", "Attack": "attaque"}),
                                     (os.path.join(SRC, "turtle/a.blend"), "tortue", 2.4, {"Walking-loop": "nage"}),
                                     (os.path.join(SRC, "crab/a/crab/crab.blend"), "crabe", 1.7, {"idle": "nage", "walk": "marche"}),
                                     (os.path.join(SRC, "angel/a.blend"), "ange", 1.7, {})):
        with bpy.data.libraries.load(fic) as (de, vers):
            vers.objects = [n for n in de.objects if n not in ("Camera", "Light", "Bubbles")]; vers.actions = [a for a in de.actions if a in garder]
        o = [x for x in vers.objects if x and x.type in ("MESH", "ARMATURE")]
        for x in o: bpy.context.scene.collection.objects.link(x)
        for x in o: x.name = f"{nom}_{x.type.lower()}"
        for x in o:
            if x.type == "ARMATURE": pistes(x, [(a, f"{nom}.{garder[a.name.split('.')[0]]}") for a in vers.actions if a and a.name.split(".")[0] in garder])
            else:
                for i, m in enumerate(x.data.materials):
                    if m and nom in ("baudroie", "tortue"): x.data.materials[i] = refaire(m, nom)
                    elif m: m.name = f"{nom}_{m.name.split(chr(46))[0]}"
        tailler(o, nom, taille)
    exporter("betes.glb", True)

# ─── Le sous-marin ───
def marin():
    vide()
    with bpy.data.libraries.load(os.path.join(SRC, "sub2/a.blend")) as (de, vers): vers.objects = ["Body", "Lights", "Prop", "Window"]
    o = [x for x in vers.objects if x]
    for x in o: bpy.context.scene.collection.objects.link(x)
    for x, n in zip(o, ("coque", "phares", "helice", "hublot")): x.name = n
    print({x.name: ([round(v, 2) for v in x.location], [round(v, 2) for v in x.rotation_euler], [round(v, 2) for v in x.dimensions]) for x in o})
    alleger(o[1], 300); alleger(o[2], 700)
    tailler(o, "marin", 3.4); exporter("marin.glb")

# ─── Le décor ───
CORAUX = {"corail_a": ("CommonTree_Dead_1", "#ff6f7d", 2.6), "corail_b": ("CommonTree_Dead_3", "#ff9d5c", 2.2), "corail_c": ("BirchTree_Dead_2", "#e05fb0", 2.8), "corail_d": ("Willow_Dead_1", "#8f6bff", 3.0), "corail_e": ("CommonTree_Dead_5", "#ffd166", 2.0),
          "tube_a": ("Cactus_1", "#ff7bac", 1.8), "tube_b": ("Cactus_3", "#f4a261", 1.6), "tube_c": ("Cactus_5", "#48c9b0", 1.5),
          "algue_a": ("Plant_1", "#2fae7a", 1.5), "algue_b": ("Plant_3", "#57b846", 1.4), "algue_c": ("Plant_5", "#1f9e94", 1.6), "algue_d": ("Grass_2", "#4fbf6b", 1.2)}
ROCHES = {f"roche_{i}": (f"Rock_{i}", 3.0) for i in range(1, 8)}
PIRATE = {"epave": ("ship-wreck", 13), "fantome": ("ship-ghost", 15), "coffre": ("chest", 1.5), "tonneau": ("barrel", 1.1), "caisse": ("crate", 1.2), "canon": ("cannon", 1.8), "bouteille": ("bottle-large", .7),
          "tour": ("tower-complete-small", 9), "tour_base": ("tower-base-door", 5), "tour_milieu": ("tower-middle-windows", 4.6), "mur": ("castle-wall", 4.5), "fenetre": ("castle-window", 4.5), "porte": ("castle-gate", 5.5),
          "mat": ("mast", 6), "palmier_a": ("palm-detailed-bend", 5), "palmier_b": ("palm-detailed-straight", 5.5), "ile": ("patch-sand-foliage", 9), "ponton": ("structure-platform-dock", 5), "cabane": ("structure", 4), "toit": ("structure-roof", 4.4), "barque": ("boat-row-small", 2.6), "drapeau": ("flag-high-pennant", 4),
          "roc_a": ("rocks-a", 6), "roc_b": ("rocks-b", 6), "roc_c": ("rocks-c", 6), "sable_a": ("rocks-sand-a", 6), "sable_b": ("rocks-sand-b", 6), "sable_c": ("rocks-sand-c", 6)}
def decor():
    vide()
    def objet(fic): return next(iter(glob.glob(os.path.join(NAT, "**", fic + ".obj"), recursive=True)))
    def nature(fic, nom, taille, mat):
        o = [x for x in nouveaux(lambda: bpy.ops.wm.obj_import(filepath=objet(fic))) if x.type == "MESH"]
        choisir(o)
        if len(o) > 1: bpy.ops.object.join()
        x = bpy.context.view_layer.objects.active; x.data.materials.clear(); x.data.materials.append(mat)
        for p in x.data.polygons: p.material_index = 0
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); alleger(x, 700); x.name = nom + "_m"; tailler([x], nom, taille, True)
    for nom, (fic, couleur, t) in CORAUX.items(): nature(fic, nom, t, matiere(nom, couleur, .8))
    roche = matiere("roche", "#8a93a8", .95)
    for nom, (fic, t) in ROCHES.items(): nature(fic, nom, t, roche)
    for nom, (fic, t) in PIRATE.items():
        o = [x for x in nouveaux(lambda: bpy.ops.import_scene.gltf(filepath=os.path.join(PIR, fic + ".glb")))]
        for i, x in enumerate(o): x.name = f"{nom}_{i}"
        tailler(o, nom, t, True)
    exporter("decor.glb")
os.makedirs(OUT, exist_ok=True); betes(); marin(); decor()

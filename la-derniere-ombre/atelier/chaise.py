# Fabrique modeles/objets2.glb : les objets de « La chaise vide » (repas, sac, ballon, micro, haut-parleur), à partir de modèles libres (voir licences.txt).
#   python3 atelier/chaise.py <dossier des archives dépliées> <sortie.glb>        (module « bpy » de Blender 5)
# Chaque objet est posé au sol, centré, mis à sa vraie taille en mètres, et tourné vers l'élève (+Z dans le jeu).
import bpy, glob, math, os, sys
from mathutils import Matrix, Vector

R, SORTIE = os.path.abspath(sys.argv[-2]) + "/", os.path.abspath(sys.argv[-1])
CUISINE = R + "food/Models/GLB format/"
bpy.ops.wm.read_factory_settings(use_empty=True); FINIS = []

def lire(f):
    avant = set(bpy.data.objects); e = f.lower().rsplit(".", 1)[1]
    if e == "glb": bpy.ops.import_scene.gltf(filepath=f)
    elif e == "fbx": bpy.ops.import_scene.fbx(filepath=f)
    elif e == "obj": bpy.ops.wm.obj_import(filepath=f)
    else:
        with bpy.data.libraries.load(f) as (a, b): b.objects = a.objects
        for o in b.objects:
            if o: bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.update(); g = bpy.context.evaluated_depsgraph_get(); r = []; neufs = [o for o in bpy.data.objects if o not in avant]
    for o in neufs:
        if o.type == "MESH":
            m = bpy.data.meshes.new_from_object(o.evaluated_get(g)); m.transform(o.matrix_world); r.append(m)
    for o in neufs: bpy.data.objects.remove(o)
    return r

def lineaire(h): return tuple(((c / 255 / 12.92) if c / 255 <= .04045 else ((c / 255 + .055) / 1.055) ** 2.4) for c in ((h >> 16) & 255, (h >> 8) & 255, h & 255)) + (1,)
def ajouter(nom, f, taille, axe="z", tourne=0, couleurs=None, rugueux=.6, image=None, leger=None):
    """taille : dimension voulue sur l'axe donné ; couleurs : remplace celles des matières, d'après le début de leur nom ; image : habille tout l'objet."""
    ms = lire(f); objs = []
    for m in ms:
        o = bpy.data.objects.new(nom, m); bpy.context.scene.collection.objects.link(o); objs.append(o)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = nom
    if leger and len(o.data.polygons) > leger:
        d = o.modifiers.new("d", "DECIMATE"); d.ratio = leger / len(o.data.polygons); bpy.ops.object.modifier_apply(modifier="d")
    m = o.data; m.transform(Matrix.Rotation(tourne, 4, "Z")); lo = Vector([min(v.co[i] for v in m.vertices) for i in range(3)]); hi = Vector([max(v.co[i] for v in m.vertices) for i in range(3)])
    k = taille / ((hi - lo)["xyz".index(axe)]); m.transform(Matrix.Scale(k, 4) @ Matrix.Translation(-Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z))))
    for i, x in enumerate(m.materials):
        if not x: continue
        ancien = x.name; x = m.materials[i] = x.copy(); x.name = f"{nom}{i}"; x.use_nodes = True; p = next(n for n in x.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        p.inputs["Roughness"].default_value = rugueux; p.inputs["Metallic"].default_value = 0; p.inputs["Alpha"].default_value = 1
        for l in list(x.node_tree.links):
            if l.to_node == p and l.to_socket.name != "Base Color": x.node_tree.links.remove(l)
        if couleurs:
            for l in list(p.inputs["Base Color"].links): x.node_tree.links.remove(l)
            p.inputs["Base Color"].default_value = lineaire(next(c for n, c in couleurs.items() if ancien.startswith(n)))
        if image:
            for l in list(p.inputs["Base Color"].links): x.node_tree.links.remove(l)
            t = x.node_tree.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(image); t.image.scale(256, 256); x.node_tree.links.new(t.outputs["Color"], p.inputs["Base Color"])
    print(nom, "×".join(f"{d:.2f}" for d in (hi - lo) * k), len(m.polygons), "faces", [x.name for x in m.materials if x]); FINIS.append(o)

for nom, f, t, axe in [("assiette", "plate-dinner", .23, "x"), ("assiette_vide", "plate", .23, "x"), ("verre", "glass", .11, "z"), ("pomme", "apple", .085, "z"), ("pain", "loaf-baguette", .2, "x"), ("bol", "bowl-soup", .15, "x"), ("fourchette", "utensil-fork", .17, "x")]: ajouter(nom, CUISINE + f + ".glb", t, axe)
ajouter("sac", R + "camping/obj/backpack.obj", .5, couleurs={"cinza": 0x39424a, "marromal": 0x7a3f12, "marromcl": 0x6b3a14, "marrom": 0x59310f, "verde": 0xf08a24})  # orange : la couleur de Noé
ajouter("ballon2", R + "sport/blend/Basketball.blend", .24, leger=2600)
ajouter("micro", glob.glob(R + "mic/*.obj")[0], .34, image=glob.glob(R + "mic/*.png")[0], rugueux=.35)
ajouter("hautparleur", glob.glob(R + "haut/*.obj")[0], .5, image=glob.glob(R + "haut/*.png")[0])
bpy.ops.object.select_all(action="DESELECT")
for o in FINIS: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=SORTIE, export_format="GLB", use_selection=True, export_image_format="WEBP", export_image_quality=80, export_yup=True, export_animations=False)
print(os.path.getsize(SORTIE) // 1024, "Ko")

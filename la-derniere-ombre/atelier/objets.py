# Fabrique modeles/objets.glb : les objets d'énigme et le décor, à partir de modèles libres (voir licences.txt).
#   python3 atelier/objets.py <dossier des archives dépliées> <sortie.glb>        (module « bpy » de Blender 5 et Pillow)
# Chaque objet est recentré, mis en mètres, tourné vers l'élève (-Y dans Blender, +Z dans le jeu), allégé, et reçoit une texture réduite.
import bpy, bmesh, math, os, sys, tempfile
import numpy as np
from mathutils import Matrix, Vector
from PIL import Image

R, SORTIE = os.path.abspath(sys.argv[-2]) + "/", os.path.abspath(sys.argv[-1]); TMP = tempfile.mkdtemp()
LABO = R + "x_lab_assets/Lab Assets/GLB/All/"; EVASION = R + "x_EscapeRoomPack/EscapeRoomPack/"; USINE = R + "x_indus/OGA_industrial_a52_version/"; ASILE = R + "x_Assets_0/Assets/"
bpy.ops.wm.read_factory_settings(use_empty=True); FINIS = []; MATS = {}; D = math.pi / 2

def lire(f):
    """Importe un fichier et rend ses maillages, transformations appliquées."""
    avant = set(bpy.data.objects); e = f.lower().rsplit(".", 1)[1]
    if e == "fbx": bpy.ops.import_scene.fbx(filepath=f)
    elif e == "obj": bpy.ops.wm.obj_import(filepath=f)
    elif e == "glb": bpy.ops.import_scene.gltf(filepath=f)
    else:
        with bpy.data.libraries.load(f) as (a, b): b.objects = a.objects
        for o in b.objects:
            if o: bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.update(); r = {}; g = bpy.context.evaluated_depsgraph_get()
    neufs = [o for o in bpy.data.objects if o not in avant]
    for o in neufs:
        if o.type == "MESH":
            m = bpy.data.meshes.new_from_object(o.evaluated_get(g)); m.transform(o.matrix_world); r[o.name] = m
    for o in neufs: bpy.data.objects.remove(o)
    return r

def morceaux(m):
    """Coupe un maillage en morceaux non reliés, du plus gros au plus petit."""
    b = bmesh.new(); b.from_mesh(m); b.verts.ensure_lookup_table(); par = {}
    for v in b.verts: par.setdefault(tuple(round(x, 5) for x in v.co), []).append(v)
    vus = set(); L = []
    for s in b.verts:
        if s in vus: continue
        pile, g = [s], []; vus.add(s)
        while pile:
            x = pile.pop(); g.append(x.index)
            for y in [e.other_vert(x) for e in x.link_edges] + par[tuple(round(c, 5) for c in x.co)]:
                if y not in vus: vus.add(y); pile.append(y)
        L.append(set(g))
    b.free(); L.sort(key=lambda g: -len(g)); return [garder(m, lambda f, g=g: f.vertices[0] in g) for g in L]

def garder(m, test):
    q = m.copy(); non = [i for i, f in enumerate(m.polygons) if not test(f)]; b = bmesh.new(); b.from_mesh(q); b.faces.ensure_lookup_table()
    bmesh.ops.delete(b, geom=[b.faces[i] for i in non], context="FACES"); b.to_mesh(q); b.free(); return q

def fondre(*ms):
    o = [bpy.data.objects.new("x", m) for m in ms]
    for x in o: bpy.context.scene.collection.objects.link(x); x.select_set(True)
    bpy.context.view_layer.objects.active = o[0]
    if len(o) > 1: bpy.ops.object.join()
    m = o[0].data; bpy.data.objects.remove(o[0]); return m

def coins(m): c = np.array([v.co[:] for v in m.vertices]); return c.min(0), c.max(0)
def tourner(m, x=0, y=0, z=0): m.transform(Matrix.Rotation(z, 4, "Z") @ Matrix.Rotation(y, 4, "Y") @ Matrix.Rotation(x, 4, "X")); return m
def taille(m, l=None, p=None, h=None, pose="bas"):
    """Met aux dimensions voulues (largeur, profondeur, hauteur) ; une seule suffit pour garder les proportions."""
    a, b = coins(m); d = np.maximum(b - a, 1e-6); s = [x / d[i] if x else None for i, x in enumerate((l, p, h))]; k = next(x for x in s if x); s = [x or k for x in s]
    m.transform(Matrix.Diagonal((*s, 1)) @ Matrix.Translation(-Vector(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2] if pose == "bas" else (a[2] + b[2]) / 2)))); return m
def alleger(m, k=None, angle=None):
    o = bpy.data.objects.new("x", m); bpy.context.scene.collection.objects.link(o); d = o.modifiers.new("d", "DECIMATE")
    if angle: d.decimate_type = "DISSOLVE"; d.angle_limit = math.radians(angle); d.delimit = {"MATERIAL"}
    else: d.ratio = k
    q = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); return q
def lisse(m, angle=35):
    for f in m.polygons: f.use_smooth = True
    m.set_sharp_from_angle(angle=math.radians(angle)); return m
def boite_uv(m, pas):
    """Coordonnées de texture par projection sur les trois plans : « pas » mètres pour une image."""
    u = m.uv_layers.active or m.uv_layers.new()
    for f in m.polygons:
        a = max(range(3), key=lambda i: abs(f.normal[i])); i, j = [(1, 2), (0, 2), (0, 1)][a]
        for l in f.loop_indices: c = m.vertices[m.loops[l].vertex_index].co; u.data[l].uv = (c[i] / pas, c[j] / pas)
    return m

def image(f, t, q=80, traite=None):
    n = f"{TMP}/{abs(hash((f, t, str(traite))))}.webp"
    if not os.path.exists(n):
        i = Image.open(f).convert("RGB"); k = t / max(i.size); i = i.resize((max(4, round(i.width * k)), max(4, round(i.height * k))), Image.LANCZOS) if k < 1 else i
        if traite: i = traite(i)
        i.save(n, quality=q, method=6)
    return bpy.data.images.load(n, check_existing=True)
def matiere(nom, couleur=(1, 1, 1), rug=.6, metal=0., img=None, alpha=1., deux=False):
    """« img » : texture ; la couleur la multiplie (elle est écrite dans le modèle comme facteur)."""
    if nom in MATS: return MATS[nom]
    m = bpy.data.materials.new(nom); m.use_nodes = True; n = m.node_tree; b = n.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = rug; b.inputs["Metallic"].default_value = metal
    if img:
        t = n.nodes.new("ShaderNodeTexImage"); t.image = img
        if tuple(couleur) == (1, 1, 1): n.links.new(t.outputs[0], b.inputs["Base Color"])
        else:
            x = n.nodes.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = "MULTIPLY"; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*couleur, 1); n.links.new(t.outputs[0], x.inputs[6]); n.links.new(x.outputs[2], b.inputs["Base Color"])
    else: b.inputs["Base Color"].default_value = (*couleur, 1)
    if alpha < 1: b.inputs["Alpha"].default_value = alpha; m.surface_render_method = "BLENDED"
    m.use_backface_culling = not deux; MATS[nom] = m; return m
def peindre(m, *mat): m.materials.clear(); [m.materials.append(x) for x in mat]; return m
def finir(nom, m): m.name = nom; o = bpy.data.objects.new(nom, m); bpy.context.scene.collection.objects.link(o); FINIS.append(o); a, b = coins(m); print(f"{nom:22s}{sum(len(f.vertices) - 2 for f in m.polygons):6d} tri ", (b - a).round(3), (a).round(3)); return o
def une(f): r = lire(f); return fondre(*r.values())

GRIS = image(USINE + "metal2 and metal_orange/metal2.jpg", 512, 78, lambda i: Image.eval(i, lambda x: min(255, int(x * 1.55))))
metal = lambda nom, c, rug=.5, met=.25: matiere(nom, c, rug, met, GRIS)

# ── Le cadenas : un vrai cadenas à quatre molettes ; le bandeau des molettes est étiré pour mieux lire et mieux toucher
q = lire(R + "x_3DPadlockPackage/padlock.fbx"); S = .16
def etirer(m, centre=0.):
    for v in m.vertices:
        z = v.co.z; v.co.z = z if z < -.14 else -.14 + (z + .14) * 1.45 if z < .7 else z + .378 if z < 1.0347 else 1.4127 + (z - 1.0347) * .62
        v.co.x -= 0; v.co *= S
    return m
corps = q["LockBody"]; noms = [m.name for m in corps.materials]; corps = alleger(corps, angle=4); corps = alleger(corps, k=.05) if len(corps.polygons) > 6000 else corps
finir("cadenas_corps", lisse(boite_uv(peindre(etirer(corps), metal("laiton", (.62, .42, .15), .42, .55)), .16)))
finir("cadenas_anse", lisse(peindre(etirer(q["Shackle"]), matiere("chrome", (.62, .64, .66), .3, .8))))
r = q["WheelTwo"]; blanc = [i for i, m in enumerate(r.materials) if m.name.startswith("White")][0]; mi = [f.material_index == blanc for f in r.polygons]
r.materials.clear(); r.materials.append(matiere("molette", (.035, .036, .04), .45)); r.materials.append(matiere("chiffre", (.93, .9, .8), .5))
for f, b in zip(r.polygons, mi): f.material_index = 1 if b else 0
r = alleger(alleger(r, angle=5), k=.4); etirer(r); a, b = coins(r); print("molette", a.round(4), b.round(4)); r.transform(Matrix.Translation(-Vector((0, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)))); finir("cadenas_molette", lisse(r))
# une chaîne : des maillons toriques, alternés
b = bmesh.new()
for i in range(-13, 14):
    x = Matrix.Translation((i * .058, 0, .0006 * i * i)) @ Matrix.Rotation(D * (i % 2), 4, "X") @ Matrix.Diagonal((1.45, 1, 1, 1)); n = 14; g = [[b.verts.new(x @ Vector(((.026 + .0072 * math.cos(v * math.tau / 6)) * math.cos(u * math.tau / n), (.026 + .0072 * math.cos(v * math.tau / 6)) * math.sin(u * math.tau / n), .0072 * math.sin(v * math.tau / 6)))) for v in range(6)] for u in range(n)]
    for u in range(n):
        for v in range(6): b.faces.new((g[u][v], g[(u + 1) % n][v], g[(u + 1) % n][(v + 1) % 6], g[u][(v + 1) % 6]))
m = bpy.data.meshes.new("c"); b.to_mesh(m); b.free(); finir("chaine", lisse(boite_uv(peindre(m, metal("chaine", (.42, .42, .42), .45, .7)), .1), 80))

# ── Les disjoncteurs : un vrai interrupteur, coupé en deux (plaque, bascule), dans un vrai coffret
m = tourner(une(R + "switch.obj"), z=math.pi); bas = lambda f: all(m.vertices[i].co.z < .0012 and abs(m.vertices[i].co.x) < .0122 for i in f.vertices)
bascule = garder(m, bas); plaque = garder(m, lambda f: not bas(f))
for x in (bascule, plaque): x.transform(Matrix.Scale(2.6, 4) @ Matrix.Translation((0, 0, -.00108))); boite_uv(x, .3)
finir("inter_plaque", peindre(plaque, metal("bakelite", (.12, .125, .13), .5, 0))); finir("inter_bascule", peindre(bascule, metal("ivoire", (.85, .8, .66), .5, 0)))
m = lire(ASILE + "ElectricPanel.blend"); m = fondre(*m.values()); L = morceaux(m); print("coffret", [coins(x) for x in L][:2]); finir("coffret", boite_uv(peindre(taille(L[0], 1.72, .09, 1.34, "centre"), metal("tole", (.36, .43, .42), .55, .3)), .9))
m = fondre(*lire(ASILE + "ElectricBox.blend").values()); L = morceaux(m); tu = fondre(*L[:3]); finir("tuyaux", lisse(boite_uv(peindre(taille(tu, .3, .09, 1.1), metal("tole", ())), .5)))
# le grand levier : une fourche et une poignée
b = bmesh.new()
for x in (-.07, .07): bmesh.ops.create_cube(b, size=1, matrix=Matrix.Translation((x, -.02, .13)) @ Matrix.Diagonal((.022, .03, .3, 1)))
m = bpy.data.meshes.new("l"); b.to_mesh(m); b.free(); bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=.034, radius2=.034, depth=.22, matrix=Matrix.Translation((0, -.02, .29)) @ Matrix.Rotation(D, 4, "Y")); h = bpy.data.meshes.new("h"); bm.to_mesh(h); bm.free()
finir("levier", lisse(boite_uv(fondre(peindre(m, metal("tole", ())), peindre(h, matiere("rouge", (.75, .16, .1), .5, .1, image(USINE + "red_metal/" + [f for f in os.listdir(USINE + "red_metal") if not any(x in f.lower() for x in ("norm", "rough", "metallic"))][0], 256)))), .4)))

# ── L'horloge : cadre, cadran et aiguilles séparés
m = une(R + "x_cc0_wall_clock_3/WallClock3.FBX"); L = morceaux(m); K = .86 / .153; ho = matiere("horloge", (1, 1, 1), .5, 0, image(R + "x_cc0_wall_clock_3/WallClock3Albedo.png", 1024, 86))
for x in L: print("  horloge", len(x.vertices), *[c.round(3) for c in coins(x)])
long = lambda x: max(np.hypot(v.co.x, v.co.z) for v in x.vertices); fines = sorted([x for x in L if len(x.vertices) <= 24 and coins(x)[1][1] < .003], key=long)
for x in L: x.transform(Matrix.Scale(K, 4))
finir("horloge_cadre", lisse(peindre(L[0], ho))); print("aiguilles", [long(x) for x in fines])
for nom, x, k, e in (("horloge_petite", fines[0], .74, 1.75), ("horloge_grande", fines[-1], 1.03, 1.15)):
    c = np.array([v.co[:] for v in x.vertices]); i = np.argmax(np.hypot(c[:, 0], c[:, 2])); t = math.atan2(c[i, 0], c[i, 2]); t = math.atan2(*np.mean(c[np.hypot(c[:, 0], c[:, 2]) > .6 * np.hypot(c[i, 0], c[i, 2])], 0)[[0, 2]]); x.transform(Matrix.Diagonal((e, 1, k, 1)) @ Matrix.Rotation(-t, 4, "Y")); finir(nom, peindre(x, matiere("aiguille", (.02, .02, .022), .5)))
finir("horloge_axe", lisse(peindre([x for x in L if len(x.vertices) > 24 and coins(x)[1][0] < .06][0], MATS["aiguille"])))

# ── Bidons, balance, comptoirs et évier
m = une(R + "x_Canister/Canister/Canister.obj"); L = morceaux(m); a, b = coins(m); d = b - a
for x in L: x.transform(Matrix.Diagonal((1 / d[0], 1 / d[1], 1 / d[2], 1)) @ Matrix.Translation(-Vector(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]))))
finir("bidon", lisse(peindre(L[0], matiere("plastique_clair", (.86, .93, .9), .35, 0, None, .34)), 60)); finir("bidon_bouchon", lisse(peindre(L[1], matiere("bouchon", (.62, .1, .07), .5))))
ATLAS = None
VERRES = {"erlen": (.75, .95, .85), "erlen_petit": (.95, .8, .45), "becher": (.8, .95, 1), "ballon": (.65, .8, 1), "flacon": (.72, .42, .2)}
def labo(f, *sans):
    global ATLAS; r = lire(LABO + f + ".glb"); ms = [m for n, m in r.items() if not any(s in n for s in sans)]
    if not ATLAS:
        t = [n.image for x in ms for y in x.materials for n in y.node_tree.nodes if n.type == "TEX_IMAGE"][0]; p = f"{TMP}/atlas.png"; t.save(filepath=p); ATLAS = matiere("labo", (1, 1, 1), .55, 0, image(p, 256, 95)); print("atlas", t.size[:])
    for x in ms: peindre(x, ATLAS)
    return ms
r = lire(LABO + "machine_electronic_scale.glb"); labo("machine_electronic_scale"); c = [peindre(m, ATLAS) for m in r.values()]; z = fondre(*c); finir("balance", tourner(taille(z, .56, .5, .16), z=math.pi))
finir("comptoir", taille(tourner(fondre(*labo("counter_counter_2_shelves")), z=math.pi), .7867, .84, .87)); m = tourner(fondre(*labo("counter_counter_sink", "eye_wash", "faucet")), z=math.pi); finir("comptoir_evier", taille(m, .7867, .84, None) if False else taille(m, .7867, .88, .99))
m = tourner(fondre(*labo("counter_counter_sink", "eye_wash", "sink.", "sink001", "door")), z=math.pi); finir("robinet", lisse(taille(m, None, None, .6)))
for nom, f, h in (("microscope", "machine_microscope", .42), ("plaque", "machine_hot_plate", .14), ("erlen", "bottle_glassware_erlenmeyer_flask_large", .27), ("erlen_petit", "bottle_glassware_erlenmeyer_flask_small", .17), ("becher", "bottle_glassware_beaker_large", .19), ("ballon", "bottle_glassware_florence_flask_large", .26), ("eprouvettes", "bottle_test_tube_rack", .16), ("flacon", "bottle_glassware_reagent_bottle_medium", .22), ("bec", "heating_equipment_bunsen_burner", .24), ("pissette", "misc_wash_bottle", .24), ("centrifugeuse", "machine_centrifuge", .3), ("armoire", "cabinet_cabinet_two_shelves", .75), ("loupe", "misc_magnifying_glass", .04)): m = taille(tourner(fondre(*labo(f)), z=math.pi), None, None, h); finir(nom, lisse(peindre(m, matiere("verre_" + nom, VERRES[nom], .15, 0, None, .42)), 50) if nom in VERRES else m)

# ── Le clavier : corps et seize touches
m = une(R + "x_security-keypad_0/security-keypad.blend"); a, b = coins(m); print("clavier", a, b); m.transform(Matrix.Translation((0, 0, -1.5)) @ Matrix.Identity(4)); m.transform(Matrix.Diagonal((.36, .3, .3, 1)))
finir("clavier", boite_uv(peindre(m, metal("tole2", (.3, .32, .33), .5, .3)), .5))
for nom, l in (("touche", .094), ("touche_large", .13)): # les touches du modèle sont creuses : on y pose des boutons qui s'enfoncent
    b = bmesh.new(); bmesh.ops.create_cube(b, size=1, matrix=Matrix.Diagonal((l, .03, .078, 1))); bmesh.ops.bevel(b, geom=[e for e in b.edges], offset=.007, segments=2, affect="EDGES"); x = bpy.data.meshes.new(nom); b.to_mesh(x); b.free(); finir(nom, lisse(boite_uv(peindre(x, metal("caoutchouc", (.16, .17, .18), .6, 0)), .3)))

# ── La lampe violette, la clé, les portes et le décor
def evasion(n, png=None): m = une(EVASION + n + ".fbx"); return peindre(m, matiere(n, (1, 1, 1), .55, 0, image(EVASION + "PNGs/" + (png or n + "UVArt") + ".png", 512 if n == "Door" else 256, 86)))
finir("lampe", lisse(taille(evasion("BlackLight", "BlackLight"), .34, None, None, "centre")))
m = tourner(evasion("Door"), z=D); [setattr(f, "use_smooth", f.center.x > 3.3 and abs(f.center.y) > .07) for f in m.polygons]; f = m.copy()
b = bmesh.new(); bmesh.ops.create_cube(b, size=1, matrix=Matrix.Translation((1.99, 0, 2.985)) @ Matrix.Diagonal((1.8, 2, 1.5, 1))); t = bpy.data.meshes.new("trou"); b.to_mesh(t); b.free() # une vitre : on voit de l'autre côté
o, p = bpy.data.objects.new("a", m), bpy.data.objects.new("b", t); [bpy.context.scene.collection.objects.link(x) for x in (o, p)]; k = o.modifiers.new("b", "BOOLEAN"); k.operation = "DIFFERENCE"; k.object = p; k.solver = "EXACT"; bpy.context.view_layer.update(); m = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); bpy.data.objects.remove(p); finir("porte", m); finir("porte_fer", (boite_uv(peindre(f, metal("tole3", (.34, .38, .4), .5, .3)), 3.4)))
finir("porte_cadre", tourner(evasion("DoorFrame"), z=D)); finir("etagere", taille(tourner(evasion("MetalShelving"), z=D), 1.3, .5, 1.95)); finir("bac", lisse(taille(evasion("StorageTub"), .5)))
m = fondre(*lire(ASILE + "Medical Trolley.blend").values()); finir("chariot", lisse(boite_uv(peindre(taille(m, None, None, .95), metal("inox", (.7, .74, .75), .35, .6)), .6))); m = fondre(*lire(ASILE + "GasCylinder.blend").values()); finir("gaz", lisse(boite_uv(peindre(taille(m, None, None, 1.25), metal("bleu", (.2, .33, .45), .5, .2)), .6)))
m = une(R + "x_fire_extinguisher_model_0/fire_extinguisher_model.obj"); finir("extincteur", lisse(peindre(taille(m, None, None, .56), matiere("extincteur", (1, 1, 1), .4, 0, image(R + "x_fire_extinguisher_model_0/fire_extinguisher_diffuse.tif", 256, 86)))))
try: k = lire(R + "x_key_collection/Key Collection/Source/key.blend"); print("clés", {n: (len(m.polygons), [x.name for x in m.materials if x]) for n, m in k.items()}); n = min(k, key=lambda n: abs(len(k[n].polygons) - 800)); m = alleger(k[n], k=.4); m = taille(tourner(m, z=0), .2, None, None, "centre"); finir("cle", lisse(boite_uv(peindre(m, MATS["laiton"]), .1)))
except Exception as e: print("clé :", str(e)[:200])

# ── Le bout de craie du gardien : un bâton rouge, usé d'un côté, cassé de l'autre
b = bmesh.new(); bmesh.ops.create_cone(b, cap_ends=True, segments=18, radius1=.0062, radius2=.0052, depth=.044); [setattr(p, "co", p.co + Vector((0, 0, (p.co.x * .45 if p.co.z > 0 else p.co.y * .3)))) for p in b.verts]
bmesh.ops.bevel(b, geom=[e for e in b.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < .012], offset=.0011, segments=2, affect="EDGES"); m = bpy.data.meshes.new("craie"); b.to_mesh(m); b.free(); finir("craie", lisse(boite_uv(peindre(m, matiere("craie", (.72, .1, .06), .95, 0)), .06)))

bpy.ops.object.select_all(action="DESELECT")
for o in FINIS: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=SORTIE, export_format="GLB", use_selection=True, export_apply=True, export_image_format="AUTO", export_yup=True); print(round(os.path.getsize(SORTIE) / 1024), "Ko")

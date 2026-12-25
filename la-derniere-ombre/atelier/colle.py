# Fabrique modeles/objets3.glb : les objets de « Heure de colle ». La cloche, la cafetière, le coffre, le registre et le mobilier viennent de modèles libres (voir licences.txt) ;
# le carnet, les trousses, la balance, le sac, les jetons, la corde, l'éponge et le rideau sont modelés ici.
#   python3 atelier/colle.py <dossier des archives dépliées> <sortie.glb>        (module « bpy » de Blender 5)
# Chaque objet est posé au sol, centré, à sa vraie taille en mètres. Dans Blender : z en haut, y vers le fond (−z dans le jeu devient +y ici).
import bpy, bmesh, glob, math, os, random, sys
from mathutils import Matrix, Vector, noise

R, SORTIE = os.path.abspath(sys.argv[-2]) + "/", os.path.abspath(sys.argv[-1])
bpy.ops.wm.read_factory_settings(use_empty=True); FINIS = []; scene = bpy.context.scene
def lineaire(h): return tuple(((c / 255 / 12.92) if c / 255 <= .04045 else ((c / 255 + .055) / 1.055) ** 2.4) for c in ((h >> 16) & 255, (h >> 8) & 255, h & 255)) + (1,)
MATS = {}
def matiere(nom, c, rugueux=.6, metal=0, image=None):
    if nom in MATS: return MATS[nom]
    m = bpy.data.materials.new(nom); m.use_nodes = True; p = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); p.inputs["Base Color"].default_value = lineaire(c); p.inputs["Roughness"].default_value = rugueux; p.inputs["Metallic"].default_value = metal
    if image: t = m.node_tree.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(image); t.image.scale(512, 512); m.node_tree.links.new(t.outputs["Color"], p.inputs["Base Color"])
    MATS[nom] = m; return m
def objet(nom, mesh, mat, lisse=True):
    o = bpy.data.objects.new(nom, mesh); scene.collection.objects.link(o); mesh.materials.clear(); mesh.materials.append(mat)
    for p in mesh.polygons: p.use_smooth = lisse
    return o
def cube(l, p, h, x=0, y=0, z=0, b=.002, seg=3, mat=None, nom="c"):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(l, p, h), verts=bm.verts); bmesh.ops.translate(bm, vec=(x, y, z + h / 2), verts=bm.verts)
    if b: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=seg, affect="EDGES", profile=.5)
    m = bpy.data.meshes.new(nom); bm.to_mesh(m); bm.free(); return objet(nom, m, mat)
def tour(profil, mat, n=40, nom="t", x=0, y=0, z=0):
    """Un objet tourné : profil = [(rayon, hauteur)…]"""
    v, f = [], []; k = len(profil)
    for i in range(n):
        a = i * 2 * math.pi / n
        for r, h in profil: v.append((x + r * math.cos(a), y + r * math.sin(a), z + h))
    for i in range(n):
        for j in range(k - 1): a, b = i * k + j, ((i + 1) % n) * k + j; f.append((a, b, b + 1, a + 1))
    m = bpy.data.meshes.new(nom); m.from_pydata(v, [], f); bm = bmesh.new(); bm.from_mesh(m); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(m); bm.free(); return objet(nom, m, mat)
def tube(points, r, mat, ferme=False, n=8, nom="tube"):
    c = bpy.data.curves.new(nom, "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = max(0, n // 4 - 1); s = c.splines.new("POLY"); s.points.add(len(points) - 1); s.use_cyclic_u = ferme; c.use_fill_caps = not ferme
    for q, p in zip(s.points, points): q.co = (*p, 1)
    o = bpy.data.objects.new(nom, c); scene.collection.objects.link(o); bpy.context.view_layer.update(); m = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); return objet(nom, m, mat)
def finir(nom, objs, taille=None, axe="z", base=True, centre=True, leger=None):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = nom; o.data.name = nom
    if leger and len(o.data.polygons) > leger: d = o.modifiers.new("d", "DECIMATE"); d.ratio = leger / len(o.data.polygons); bpy.ops.object.modifier_apply(modifier="d")
    m = o.data; m.transform(o.matrix_world); o.matrix_world = Matrix(); lo = Vector([min(v.co[i] for v in m.vertices) for i in range(3)]); hi = Vector([max(v.co[i] for v in m.vertices) for i in range(3)])
    k = taille / (hi - lo)["xyz".index(axe)] if taille else 1; m.transform(Matrix.Scale(k, 4) @ Matrix.Translation(-Vector(((lo.x + hi.x) / 2 if centre else 0, (lo.y + hi.y) / 2 if centre else 0, lo.z if base else 0)))); FINIS.append(o); print(nom, "×".join(f"{d:.3f}" for d in (hi - lo) * k), len(m.polygons)); return o
def lire(f, noms=None):
    if f.endswith(".blend"):
        with bpy.data.libraries.load(f) as (a, b): b.objects = [n for n in a.objects if not noms or n in noms]
        neufs = [o for o in b.objects if o]; 
        for o in neufs: scene.collection.objects.link(o)
    else:
        avant = set(bpy.data.objects); (bpy.ops.wm.obj_import if f.endswith(".obj") else bpy.ops.import_scene.fbx)(filepath=f); neufs = [o for o in bpy.data.objects if o not in avant]
    bpy.context.view_layer.update(); g = bpy.context.evaluated_depsgraph_get(); r = {}
    for o in neufs:
        if o.type == "MESH": m = bpy.data.meshes.new_from_object(o.evaluated_get(g)); m.transform(o.matrix_world); r[o.name] = m
    for o in neufs: bpy.data.objects.remove(o)
    return r

BRONZE = matiere("bronze", 0x8a6a34, .38, .55); LAITON = matiere("laiton", 0xb98f3f, .32, .5); FER = matiere("acier", 0x6d757c, .38, .55); CORDE = matiere("chanvre", 0xb08d57, .95)
# ── La cloche et son battant : même repère, l'axe de rotation en haut
c = lire(R + "cloche/a.blend"); k = .62 / 4.74
for nom, piece, mat in [("cloche", ["Circle", "Cube"], BRONZE), ("battant", ["Circle.001"], FER)]:
    os_ = [objet(nom, c[p], mat) for p in piece]
    for o in os_: o.data.transform(Matrix.Scale(k, 4) @ Matrix.Translation((2.55, 0, -1.95)))
    finir(nom, os_, base=False, centre=False, leger=5200)
# ── La corde : trois brins torsadés autour d'un chemin
def torsade(chemin, r=.0075, pas=.075):
    d = 0; brins = [[], [], []]; haut = Vector((0, 0, 1))
    for i, p in enumerate(chemin):
        p = Vector(p); q = Vector(chemin[min(i + 1, len(chemin) - 1)]) if i < len(chemin) - 1 else p * 2 - Vector(chemin[i - 1]); t = (q - p).normalized(); d += (q - p).length; a = t.cross(haut if abs(t.z) < .9 else Vector((1, 0, 0))).normalized(); b = t.cross(a)
        for j in range(3): w = d / pas * 2 * math.pi + j * 2.0944; brins[j].append(p + (a * math.cos(w) + b * math.sin(w)) * r)
    return [tube(x, r * 1.02, CORDE, n=8) for x in brins]
random.seed(3); T = [(.15 * math.cos(i * .16) * (1 + .1 * math.sin(i * .031)), .15 * math.sin(i * .16) * (1 + .1 * math.sin(i * .031)), .02 + .013 * (i * .16 / 6.283) + .004 * math.sin(i * .5)) for i in range(200)]
finir("corde", torsade(T))
L = [(0.004 * math.sin(i * .2), 0, -i * .012) for i in range(126)]; N = [(.03 * math.sin(a) * (1 - .2 * math.cos(3 * a)), .022 * math.sin(2 * a), -1.5 - .035 * (1 - math.cos(a))) for a in [i * 6.283 / 24 for i in range(25)]]
finir("corde_pend", torsade(L) + torsade(N) + [cube(.03, .03, .09, 0, 0, -1.65, .012, mat=CORDE)], base=False, centre=False)
# ── La balance à deux plateaux : le pied, le fléau (axe au centre), un plateau suspendu (accroché en haut)
finir("balance_pied", [tour([(0, 0), (.13, 0), (.138, .006), (.135, .016), (.11, .024), (.1, .034), (.05, .044), (.026, .06), (.018, .09), (.021, .13), (.013, .17), (.012, .3), (.017, .33), (.012, .35), (.012, .4), (.018, .415), (.02, .428), (.012, .442), (0, .446)], LAITON), tour([(.0, 0), (.15, 0), (.152, .004), (.15, .012), (0, .012)], matiere("noyer", 0x4a2c18, .5), z=-.012)], base=False, centre=False)
P = [(-.24, -.016), (-.2, .004), (-.12, .014), (0, .026), (.12, .014), (.2, .004), (.24, -.016), (.2, -.012), (.1, -.004), (0, -.012), (-.1, -.004), (-.2, -.012)]
bm = bmesh.new(); vs = [bm.verts.new((x, -.006, z)) for x, z in P]; f = bm.faces.new(vs); e = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, .012, 0), verts=[x for x in e["geom"] if isinstance(x, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.0025, segments=2, affect="EDGES"); m = bpy.data.meshes.new("fleau"); bm.to_mesh(m); bm.free()
finir("balance_fleau", [objet("fleau", m, LAITON, False), tour([(0, -.013), (.013, -.012), (.013, .012), (0, .013)], FER), tube([(0, 0, 0), (0, 0, -.12)], .002, FER)] + [tour([(0, -.008), (.008, -.007), (.008, .007), (0, .008)], FER, x=s * .235) for s in (-1, 1)], base=False, centre=False)
for o in FINIS[-1:]: pass
B = .115; A3 = [i * 2.0944 + .52 for i in range(3)]
finir("balance_plateau", [tour([(0, -.262), (.07, -.262), (.1, -.256), (.118, -.243), (.121, -.24), (.119, -.238), (.1, -.25), (.07, -.257), (0, -.257)], LAITON)] + [tube([(0, 0, -.012), (B * math.cos(a), B * math.sin(a), -.24)], .0016, FER) for a in A3] + [tube([(.01 * math.cos(a), 0, -.008 + .01 * math.sin(a)) for a in [i * .6283 for i in range(10)]], .002, FER, True)], base=False, centre=False)
# ── Une trousse : du tissu un peu mou, une fermeture éclair, une tirette
bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(.2, .078, .07), verts=bm.verts); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=5, use_grid_fill=True); 
for v in bm.verts: x, y, z = v.co.x / .1, v.co.y / .039, v.co.z / .035; r = (abs(x) ** 7 + abs(y) ** 3 + abs(z) ** 3) ** (1 / 3.6); s = max(abs(x), abs(y), abs(z)) / max(r, 1e-6); n_ = noise.noise(v.co * 32) * .0022; v.co = Vector((x * .1, y * .039 * s, z * .035 * s)) * (1 + n_ * 12)
m = bpy.data.meshes.new("trousse"); bm.to_mesh(m); bm.free(); T1 = objet("trousse", m, matiere("tissu", 0x2f5f9a, .92)); d = T1.modifiers.new("s", "SUBSURF"); d.levels = 1; bpy.context.view_layer.objects.active = T1; bpy.ops.object.modifier_apply(modifier="s")
finir("trousse", [T1, cube(.176, .014, .0025, 0, 0, .0335, .001, mat=matiere("bande_zip", 0x16202c, .9)), cube(.17, .0045, .003, 0, 0, .035, .001, mat=FER), cube(.016, .009, .0045, .07, 0, .0365, .0015, mat=FER), cube(.028, .006, .002, .09, .004, .0375, .0008, mat=FER), cube(.006, .05, .03, -.0985, 0, -.012, .002, mat=matiere("cuir", 0x7a4a22, .7))], leger=2600)
# ── Le sac de jetons, en toile, fermé par un cordon ; un jeton ; une poignée de main vide n'existe pas : la main est celle du jeu
S = [(0, 0), (.07, .001), (.105, .012), (.128, .045), (.132, .09), (.118, .14), (.09, .18), (.055, .208), (.036, .224), (.034, .234), (.045, .25), (.062, .27), (.066, .282), (.058, .28), (.036, .26), (.02, .25)]
s = tour(S, matiere("toile", 0xa58a5e, .96), 72)
for v in s.data.vertices: a = math.atan2(v.co.y, v.co.x); h = v.co.z; p = min(1, max(0, (h - .12) / .1)); q = 1 + (.05 + .1 * p) * math.sin(a * 13 + h * 20) * p + noise.noise(v.co * 16) * .13 * (1 - p * .6); v.co.x *= q; v.co.y *= q * .92
finir("sacjetons", [s, tube([(.039 * math.cos(a), .037 * math.sin(a), .23 + .002 * math.sin(3 * a)) for a in [i * .2618 for i in range(24)]], .0055, CORDE, True), tube([(.039, 0, .23), (.055, -.02, .2), (.075, -.035, .15), (.098, -.05, .11)], .0045, CORDE), tube([(.036, -.01, .23), (.03, -.05, .2), (.045, -.09, .15), (.05, -.115, .11)], .0045, CORDE)], leger=5200)
finir("jeton", [tour([(0, 0), (.015, 0), (.0175, .001), (.018, .002), (.018, .0035), (.0175, .0045), (.0145, .0052), (.0138, .0044), (0, .0044)], matiere("jeton", 0xffffff, .35), 36)])
# ── Le coffre
c = lire(glob.glob(R + "coffre3/*.FBX")[0]); COF = matiere("coffre", 0xffffff, .6, 0, R + "coffre3/Treasurechest_DIFF.png"); finir("coffre", [objet("coffre", m, COF) for m in c.values()], .62, "x")
# ── La cafetière, le registre ouvert, l'éponge, le rideau
c = lire(R + "cafe/a.blend"); COUL = {"BlackPlastic": (0x16181a, .35, 0), "Aluminum": (0xa9afb3, .35, .5), "Display": (0x2f7fd0, .3, 0), "DarkPlastic": (0x24272a, .4, 0), "Heater": (0x3a3d40, .5, .3), "Glass": (0x2c1a10, .12, 0), "Coffee": (0x1c0d06, .2, 0)}
r = []
for n, m in c.items():
    o = bpy.data.objects.new(n, m); scene.collection.objects.link(o); r.append(o)
    for i, x in enumerate(m.materials): b = x.name.split(".")[0]; m.materials[i] = matiere("caf" + b, *COUL[b])
    for p in m.polygons: p.use_smooth = True
finir("cafetiere", r, .34, "z")
c = lire(R + "livre3/a.blend", ["book01Open"]); m = list(c.values())[0]; im = [n.image for n in m.materials[0].node_tree.nodes if n.type == "TEX_IMAGE"]
o = bpy.data.objects.new("registre", m); scene.collection.objects.link(o); mm = matiere("registre", 0x8a7a5a, .85)
if im and im[0].has_data or im and im[0].packed_file: t = mm.node_tree.nodes.new("ShaderNodeTexImage"); t.image = im[0]; t.image.scale(1024, 1024); mm.node_tree.links.new(t.outputs["Color"], next(n for n in mm.node_tree.nodes if n.type == "BSDF_PRINCIPLED").inputs["Base Color"])
m.materials[0] = mm; finir("registre", [o], .56, "x")
bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(.17, .1, .055), verts=bm.verts); bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.012, segments=3, affect="EDGES"); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=5, use_grid_fill=True)
bm.normal_update()
for v in bm.verts: n_ = noise.noise(v.co * 95); v.co += v.normal * (-.0022 * max(0, n_ - .1) * 3 + .0006 * noise.noise(v.co * 210))
m = bpy.data.meshes.new("eponge"); bm.to_mesh(m); bm.free(); finir("eponge", [objet("eponge", m, matiere("mousse", 0xd9b13c, 1)), cube(.17, .1, .012, 0, 0, -.036, .005, mat=matiere("grattoir", 0x2f7a4a, 1))], leger=4200)
v, f = [], []; NX, NZ = 72, 10
for j in range(NZ + 1):
    for i in range(NX + 1): u = i / NX; h = j / NZ; v.append(((u - .5) * 1.25, .05 * math.sin(u * 47) * (.65 + .35 * h) + .014 * math.sin(u * 19 + h * 3), h * 2.35))
for j in range(NZ):
    for i in range(NX): a = j * (NX + 1) + i; f.append((a, a + 1, a + NX + 2, a + NX + 1))
m = bpy.data.meshes.new("rideau"); m.from_pydata(v, [], f); o = objet("rideau", m, matiere("velours", 0x7a2a30, .95)); d = o.modifiers.new("e", "SOLIDIFY"); d.thickness = .008; bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier="e"); finir("rideau", [o])
# ── Le carnet de correspondance : la main du jeu le tient comme le téléphone (mêmes dimensions, l'écran devient la page)
COUV = matiere("couverture", 0x2c5f86, .7); PAGE = matiere("tranche", 0xe9dfc6, .95); an = []
for i in range(11):
    x = (i - 5) * .0068; an += [tube([(x + .0009 * math.sin(a), -.0014 - .0062 * math.cos(a), .0768 + .0058 * math.sin(a)) for a in [j * .3927 for j in range(16)]], .00055, FER, True)]
def plat(l, h, e, y, r, mat):
    bm = bmesh.new(); p = [(sx * (l / 2 - r) + r * math.cos(a), sz * (h / 2 - r) + r * math.sin(a)) for sx, sz, a0 in ((1, 1, 0), (-1, 1, 1.5708), (-1, -1, 3.1416), (1, -1, 4.7124)) for a in [a0 + i * .3927 for i in range(5)]]
    f = bm.faces.new([bm.verts.new((x, y, z)) for x, z in p]); g = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, e, 0), verts=[q for q in g["geom"] if isinstance(q, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); m = bpy.data.meshes.new("plat"); bm.to_mesh(m); bm.free(); return objet("plat", m, mat, False)
finir("carnet", [plat(.0855, .157, .0016, .0024, .005, COUV)] + [plat(.0815 - .0003 * (i % 2), .1535 - .0004 * (i % 3), .00085, -.0046 + i * .001, .003, PAGE) for i in range(7)] + an, base=False, centre=False)
# ── Le mobilier de la salle des profs et du coin lecture (Furniture Kit de Kenney)
KN = {"carpet": 0x8a5a3a, "carpetDarker": 0x6d4630, "carpetWhite": 0xc9bfa6, "wood": 0x9a6a3c, "woodDark": 0x5a3a22, "metal": 0x8a9298, "metalDark": 0x3a4046, "metalLight": 0xb9bfc3, "metalMedium": 0x6a7278, "glass": 0x7f9aa0, "_defaultMat": 0xd8d4c8, "lamp": 0xfff0c8, "plant": 0x3f7a45, "fur": 0x8a5a3a}
for nom, f, t, axe in [("canape", "loungeSofaLong", 2.05, "x"), ("coussin", "pillow", .46, "x"), ("coussin_long", "pillowLong", .72, "x"), ("table_basse", "tableCoffeeSquare", .72, "x"), ("frigo", "kitchenFridgeSmall", .85, "z"), ("meuble_bas", "kitchenCabinet", .88, "z"), ("table_ronde", "tableRound", .74, "z"), ("tapis_rond", "rugRound", 2.2, "x")]:
    g = glob.glob(R + f"meubles/**/{f}.obj", recursive=True)[0]; r = []
    for n, m in lire(g).items():
        o = bpy.data.objects.new(n, m); scene.collection.objects.link(o); r.append(o)
        for i, x in enumerate(m.materials): b = x.name.split(".")[0]; m.materials[i] = matiere("kn_" + b, KN[b], .75 if b.startswith("carpet") else .55)
    finir(nom, r, t, axe)
bpy.ops.object.select_all(action="DESELECT")
for o in FINIS: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=SORTIE, export_format="GLB", use_selection=True, export_image_format="WEBP", export_image_quality=80, export_yup=True, export_animations=False)
print(os.path.getsize(SORTIE) // 1024, "Ko")

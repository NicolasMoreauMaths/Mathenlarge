"""Étape 2 (Blender, module bpy) : met les deux jeux de pièces à la même échelle et cuit le bois.

    python -I atelier/pieces.py pieces_abg.glb chess_1.blend "wood chess board.blend" dossier_de_travail

Une case de l'échiquier = 1 unité. Chaque pièce a sa base centrée sur l'origine.
Sort marbre.glb, bois.glb, plateau.glb et les images du bois (couleur blanche, couleur noire, creux).
"""
import bpy, math, sys
from mathutils import Matrix

ABG, CHESS1, BOIS, SORTIE = sys.argv[1:5]
CASE = .57                        # taille d'une case dans « wood chess board »
#        diamètre du socle, hauteur
GABARIT = {'K': (.80, 1.62), 'Q': (.78, 1.46), 'B': (.68, 1.22), 'N': (.70, 1.24), 'R': (.72, 1.0), 'P': (.62, .84)}
COTE = 768
COU = 1.40                         # là où la croix du roi de bois est coupée


def vide():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def importe(noms, source):
    """Reprend des objets d'un .glb ou d'un .blend, transformations appliquées."""
    if source.endswith('.glb'):
        avant = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=source)
        neufs = [o for o in bpy.data.objects if o not in avant]
    else:
        with bpy.data.libraries.load(source, link=False) as (de, vers):
            vers.objects = [n for n in de.objects if n in noms]
        neufs = [o for o in vers.objects if o]
        for o in neufs:
            bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.update()
    rendu = {}
    for o in neufs:
        if o.name.split('.0')[0] in noms or o.name in noms:
            m = o.data.copy(); m.transform(o.matrix_world)
            if o.matrix_world.determinant() < 0: m.flip_normals()
            n = bpy.data.objects.new('x', m); bpy.context.scene.collection.objects.link(n)
            rendu[o.name] = n
    for o in neufs:
        bpy.data.objects.remove(o)
    return rendu


def bornes(o):
    v = [x.co for x in o.data.vertices]
    return [min(c[a] for c in v) for a in range(3)], [max(c[a] for c in v) for a in range(3)]


def actif(o):
    for x in bpy.context.scene.objects: x.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active = o


def lisse(o, angle):
    actif(o)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.remove_doubles(threshold=1e-5); bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    try: bpy.ops.mesh.customdata_custom_splitnormals_clear()
    except RuntimeError: pass
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle))


def gabarit(t, objets, tour=0):
    """Pose la pièce sur l'origine et l'amène au gabarit (socle, hauteur)."""
    ens = [bornes(o) for o in objets]
    bas = min(b[0][2] for b in ens); haut = max(b[1][2] for b in ens)
    # centre et diamètre du socle : les sommets du quart bas de la pièce
    pied = [v.co for v in objets[0].data.vertices if v.co.z < bas + (haut - bas) * .16]
    x0, x1 = min(p.x for p in pied), max(p.x for p in pied); y0, y1 = min(p.y for p in pied), max(p.y for p in pied)
    d, h = GABARIT[t]; k = d / max(x1 - x0, y1 - y0); kz = h / (haut - bas)
    print(t, 'étirement vertical', round(kz / k, 2))
    m = Matrix.Rotation(math.radians(tour), 4, 'Z') @ Matrix.Diagonal((k, k, kz, 1)) @ Matrix.Translation((-(x0 + x1) / 2, -(y0 + y1) / 2, -bas))
    for o in objets: o.data.transform(m)


def grandit(o, z0, sx, sy, sz, r=9):
    """Agrandit la croix du roi autour de son pied : vue d'en haut, elle doit se reconnaître du premier coup d'œil."""
    for v in o.data.vertices:
        if v.co.z > z0 and math.hypot(v.co.x, v.co.y) < r: v.co.x *= sx; v.co.y *= sy; v.co.z = z0 + (v.co.z - z0) * sz


def ouvre(o, z0, serre=.42, r=9):
    """Affine les bras de la croix : le vide entre eux se voit même de haut."""
    P = [v for v in o.data.vertices if v.co.z > z0 and math.hypot(v.co.x, v.co.y) < r]
    mx = max(abs(v.co.x) for v in P); c = max(v.co.z for v in P) - mx
    for v in P:
        x, z = v.co.x, v.co.z - c; m = max(abs(x), abs(z)) / mx; f = 1 - serre * min(1, m)
        if abs(x) > abs(z): v.co.z = c + z * f
        else: v.co.x = x * f


def exporte(objets, nom):
    for x in bpy.context.scene.objects: x.select_set(x in objets)
    for o in objets: o.data.materials.clear()
    bpy.ops.export_scene.gltf(filepath=f'{SORTIE}/{nom}.glb', export_format='GLB', use_selection=True, export_materials='NONE', export_apply=True,
                              export_normals=True, export_texcoords=True, export_yup=True, export_animations=False)


# ── Marbre : A Beautiful Game ──
vide()
A = importe({'King_W', 'Queen_W', 'Bishop_W1', 'Knight_W1', 'Castle_W1', 'Pawn_Body_W1', 'Pawn_Top_W1'}, ABG)
marbre = []
for t, noms in {'K': ['King_W'], 'Q': ['Queen_W'], 'B': ['Bishop_W1'], 'N': ['Knight_W1'], 'R': ['Castle_W1'], 'P': ['Pawn_Body_W1', 'Pawn_Top_W1']}.items():
    os_ = [A[n] for n in noms]
    for o in os_: lisse(o, 40)
    gabarit(t, os_)
    for o, n in zip(os_, (t, t + '_tete')): o.name = n; marbre.append(o)
grandit(bpy.data.objects['K'], 1.4445, 1.75, 1.7, 1.9)
ouvre(bpy.data.objects['K'], 1.4445)
exporte(marbre, 'marbre')
cavalier = bpy.data.objects['N'].data.copy(); cavalier.use_fake_user = True

# ── Bois : Chess Set 1, avec le cavalier d'A Beautiful Game ──
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
C = importe({'King', 'Queen', 'Bishop', 'Rook', 'Pawn'}, CHESS1)
bois = []
for t, n in {'K': 'King', 'Q': 'Queen', 'B': 'Bishop', 'R': 'Rook', 'P': 'Pawn'}.items():
    o = C[n]; lisse(o, 42); gabarit(t, [o]); o.name = t; bois.append(o)
# le roi de Chess Set 1 a une croix peu lisible : celle de « wood chess board » la remplace
roi = bpy.data.objects['K']; actif(roi)
for x in (*roi.data.edges, *roi.data.polygons): x.select = False
for v in roi.data.vertices: v.select = v.co.z > COU
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_mode(type='VERT'); bpy.ops.mesh.delete(type='VERT'); bpy.ops.object.mode_set(mode='OBJECT')
croix = importe({'White_King'}, BOIS)['White_King']; actif(croix); lisse(croix, 35)
cx = sum(v.co.x for v in croix.data.vertices) / len(croix.data.vertices); cx = (min(v.co.x for v in croix.data.vertices) + max(v.co.x for v in croix.data.vertices)) / 2
cy = (min(v.co.y for v in croix.data.vertices) + max(v.co.y for v in croix.data.vertices)) / 2
croix.data.transform(Matrix.Translation((-cx, -cy, 0)))
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT')
bouts = [x for x in bpy.data.objects if x.name.startswith('x') or x is croix]
for x in bouts:
    if x is roi or x in bois: continue
    if min(v.co.z for v in x.data.vertices) < .74: bpy.data.objects.remove(x); continue
    x.data.transform(Matrix.Translation((0, 0, COU - .015)) @ Matrix.Diagonal((3.6, 3.4, 2.1, 1)) @ Matrix.Translation((0, 0, -.784)))
    x.select_set(True); x.name = 'croix'
morceaux = [x for x in bpy.data.objects if x.name.startswith('croix')]
for x in bpy.data.objects: x.select_set(x in morceaux or x is roi)
bpy.context.view_layer.objects.active = roi; bpy.ops.object.join()
o = bpy.data.objects.new('N', cavalier); bpy.context.scene.collection.objects.link(o); lisse(o, 40); bois.append(o)

sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
monde = bpy.data.worlds.new('m'); sc.world = monde
bpy.context.scene.render.bake.margin = 8
clair = bpy.data.images.load(f'{SORTIE}/bois_clair.png'); sombre = bpy.data.images.load(f'{SORTIE}/bois_sombre.png')
bpy.ops.mesh.primitive_plane_add(size=6); sol = bpy.context.object; sol.name = 'sol'

for k, o in enumerate(bois):
    if o.name != 'N':
        while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
        o.data.uv_layers.new(name='UVMap')
        actif(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.012)
        bpy.ops.object.mode_set(mode='OBJECT')
    else:
        actif(o)
    mat = bpy.data.materials.new('m' + o.name); mat.use_nodes = True; n = mat.node_tree.nodes; l = mat.node_tree.links; n.clear()
    sortie = n.new('ShaderNodeOutputMaterial'); emi = n.new('ShaderNodeEmission'); l.new(emi.outputs[0], sortie.inputs[0])
    co = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); l.new(co.outputs['Object'], mp.inputs[0])
    photo = n.new('ShaderNodeTexImage'); photo.projection = 'BOX'; photo.projection_blend = .35; l.new(mp.outputs[0], photo.inputs[0]); l.new(photo.outputs[0], emi.inputs[0])
    cible = n.new('ShaderNodeTexImage')
    o.data.materials.clear(); o.data.materials.append(mat)
    for autre in bois: autre.hide_render = autre is not o
    for nom, img, ech in (('blanc', clair, .62), ('noir', sombre, .55)):
        photo.image = img
        mp.inputs['Location'].default_value = (.13 * k + .21, .37 * k + .1, .29 * k); mp.inputs['Scale'].default_value = (ech, ech, ech * .55)
        r = bpy.data.images.new(f'{o.name}_{nom}', COTE, COTE); cible.image = r; n.active = cible
        sc.cycles.samples = 4; bpy.ops.object.bake(type='EMIT')
        r.filepath_raw = f'{SORTIE}/bois_{o.name}_{nom}.png'; r.file_format = 'PNG'; r.save()
    r = bpy.data.images.new(f'{o.name}_creux', COTE, COTE); r.colorspace_settings.name = 'Non-Color'; cible.image = r; n.active = cible
    monde.light_settings.distance = .55; sc.cycles.samples = 48; bpy.ops.object.bake(type='AO')
    r.filepath_raw = f'{SORTIE}/bois_{o.name}_creux.png'; r.file_format = 'PNG'; r.save()
bpy.data.objects.remove(sol)
for o in bois: o.hide_render = False
exporte(bois, 'bois')

# ── Plateau : cases, filet doré et cadre de « wood chess board » ──
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
B = importe({'Light_Squares', 'Dark_Squares', 'Gold Trim', 'Wood Trim'}, BOIS)
plateau = []
for n, nom in (('Light_Squares', 'claires'), ('Dark_Squares', 'sombres'), ('Gold Trim', 'filet'), ('Wood Trim', 'cadre')):
    o = B[n]; o.name = nom
    if nom in ('cadre', 'filet'):
        for v in o.data.vertices:                       # cadre un peu plus fin : la place manque sur téléphone
            for a in (0, 1):
                if abs(v.co[a]) > 2.341: v.co[a] = math.copysign(2.341 + (abs(v.co[a]) - 2.341) * .74, v.co[a])
    o.data.transform(Matrix.Diagonal((1 / CASE, 1 / CASE, 1 / CASE, 1)))
    lisse(o, 35); plateau.append(o)
exporte(plateau, 'plateau')

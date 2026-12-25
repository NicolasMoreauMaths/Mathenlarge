"""Rend les légumes, la case de terre et la planche du Potager des ratios (dossier potager/ à la racine du site).
   python legumes_blender.py <dossier des kits> <dossier de sortie> <brouillon 0|1> [nom...]     Sans nom : tout. Images en PNG, à convertir en WebP."""
from objets_blender import *
import decor_blender as D
from mathutils import noise
# nom : modèle du Food Kit, échelle, puis rx, ry, rz
LEGUMES = {'tomates': ('tomato', 0, .3, 0), 'choux': ('cabbage', 0, .4, 0), 'carottes': ('carrot', 0, 0, 0), 'radis': ('beet', 0, 0, 0),
    'poireaux': ('leek', 0, 0, 0), 'fraisiers': ('strawberry', 0, .3, 0), 'aubergines': ('eggplant', 0, 0, 0)}   # le modèle « beet » ressemble plus à un radis que « radish »
D.RONDS += ('strawberry',)
def lumieres():
    monde(0xdfe8d8, .85); pan(-2.4, 3.6, 2.6, 0, .3, 0, 150, 0xffeccc, 1.4, 1.4); pan(2.6, 2.4, -2.2, 0, .3, 0, 80, 0xd6f0ff, 1.2, 1.2); pan(2.6, 1.2, 2.6, 0, .3, 0, 30, 0xffe2b0, 1.5, 1.5)
def legume(nom):
    n, rx, ry, rz = LEGUMES[nom]; g = food(n, 0, 0, 0); g.matrix_world = (C @ (Matrix.Rotation(rx, 3, 'X') @ Matrix.Rotation(ry, 3, 'Y') @ Matrix.Rotation(rz, 3, 'Z')) @ C.transposed()).to_4x4()
    bpy.context.view_layer.update(); pts = [o.matrix_world @ Vector(c) for o in [g, *g.children_recursive] if o.type == 'MESH' for c in o.bound_box]
    mi, ma = [Vector([f(p[i] for p in pts) for i in range(3)]) for f in (min, max)]; m = (mi + ma) / 2; d = max((ma - mi).length, .01)
    # La pièce tient toujours dans l'image : on règle la distance sur sa taille
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); c.angle = math.radians(24); k = d / 2 / math.sin(math.radians(12)) * .98
    lumieres(); r = bpy.data.objects.new('r', None); bpy.context.collection.objects.link(r)
    # Mise à la même taille, posée à l'origine, pour garder les mêmes lumières
    e = 1.3 / d; g.matrix_world = Matrix.Scale(e, 4) @ Matrix.Translation(-m) @ g.matrix_world; k *= e
    v = P(0, .42, 1).normalized(); o.location = v * k; o.rotation_euler = (-v).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o; return 320, 320
def terre():
    # Une matière qui remplit l'image : la page l'arrondit et l'ombre elle-même
    me = bpy.data.meshes.new('t'); n = 170; pts = [tuple(P(x, .07 * math.cos(z * 11) + .1 * noise.fractal(Vector((x * 5, z * 5, 3)), 1, 2, 4), z)) for j in range(n + 1) for i in range(n + 1) for x, z in [((i / n - .5) * 2.4, (j / n - .5) * 2)]]
    me.from_pydata(pts, [], [(a, a + n + 1, a + n + 2, a + 1) for j in range(n) for i in range(n) for a in [j * (n + 1) + i]]); me.materials.append(matiere('terre', 0x4a2d1a, 0x8a5a38, .95, .6, 4)); o = bpy.data.objects.new('t', me); bpy.context.collection.objects.link(o)
    for q in me.polygons: q.use_smooth = True
    lumieres(); plat_ortho(2, 1.6, True); return 320, 256
def planche():
    L, H = 3.2, 1.1; boite(L - .06, H - .1, .22, BOIS(0x8a5a30, 0xc9925a, .55), 0, .03, 0, .09); boite(L - .06, H - .1, .22, uni(0x4a2c14, .7), 0, -.03, -.1, .09)
    [boule(.05, uni(0x8d8f96, .35, .8), x * (L / 2 - .15), .03, .11, 1) for x in (-1, 1)]
    monde(0xf0ece0, .9); pan(-1.5, 3, 4, 0, 0, 0, 170, 0xfff0d8, 3, 1.5); plat_ortho(L, H, False); return 640, 220
if __name__ == '__main__':
    for nom in IMAGES or [*LEGUMES, 'terre', 'planche']:
        vider(); l, h = {'terre': terre, 'planche': planche}.get(nom, lambda: legume(nom))()
        bpy.context.scene.view_settings.exposure = 0; D.EXPO[nom] = .2; rendre(nom, l, h, 48, True)

"""Rend les plats, les ustensiles, les tampons, les rubans et les boutons avec Blender (Cycles).
   python objets_blender.py <dossier des kits> <dossier de sortie> <brouillon 0|1> [nom...]     Sans nom : tout.
   Un objet = une liste [modèle, x, y, z, échelle, rx, ry, rz]. Un nom en « @ » est monté ici, les autres viennent du Food Kit."""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from decor_blender import *
from mathutils import Euler, Matrix
PI = math.pi; C = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))
def groupe(l):
    v = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(v)
    for o in l: o.parent = v
    return v
OR = lambda: uni(0xd9a441, .28, .85)
def cyl(r, h, m, x, y, z, rx=0, rz=0, r2=None): o = rond(r, h, m, x, y, z, 48, r2); o.rotation_euler = (rx, -rz, 0); return o
def tore(R1, r, m, x, y, z, debout=False, arc=None):
    n = 64; pts = [(x + math.cos(a) * R1, y + (math.sin(a) * R1 * 1.05 if debout else 0), z + (0 if debout else math.sin(a) * R1)) for a in [(arc or 2 * PI) * i / n for i in range(n + 1)]]; o = fil(pts, r, m); o.data.bevel_resolution = 5; return o
def balance():
    l = [cyl(.4, .1, uni(0x6b3b20, .45), 0, .05, 0, r2=.34), cyl(.06, 1.05, OR(), 0, .6, 0, r2=.045), cyl(.035, 1.5, OR(), 0, 1.08, 0, 0, PI / 2), boule(.085, OR(), 0, 1.13, 0)]
    for s in (-1, 1):
        l += [cyl(.22, .09, OR(), s * .72, .5, 0, r2=.36)]
        for i in range(3): a = i * 2.09 + .5; l.append(fil([(s * .72, 1.06, 0), (s * .72 + math.cos(a) * .32, .53, math.sin(a) * .32)], .011, OR()))
    return groupe(l)
def panier():
    l = [cyl(.48, .05, BOIS(0x6a4022, 0x9a6636), 0, .05, 0)]
    for i in range(7): l.append(tore(.5 + i * .028, .05, matiere('osier', 0x8a5a2e if i % 2 else 0xa9713e, 0xc89458, .75, .8, 14), 0, .06 + i * .083, 0))
    l.append(tore(.62, .045, matiere('osier', 0x8a5a2e, 0xb98452, .75, .8, 14), 0, .52, 0, True, PI)); return groupe(l)
def piece(): return groupe([cyl(.2, .055, uni(0xf0b536, .3, .8), 0, 0, 0), tore(.165, .014, uni(0xffd77a, .25, .85), 0, .029, 0)])
def morceau(L=1.5):
    n = round(L / .25); l = [boite(L, .1, .78, uni(0x2c2638, .95), 0, .05, 0, .02)]; m, h = matiere('pierre', 0x7d7090, 0xb8aac2, .8, .5, 5), matiere('herbe', 0x4a7a48, 0x86b468, .9, .7, 5)
    for i in range(n):
        for j in range(3): l.append(boite(L / n - .025, .08, .17, m, (i + .5 - n / 2) * L / n, .11 + al(-.008, .008), (j - 1) * .19, .025, 0, 0, .006))
    for z in (-.34, .34):
        for i in range(n // 2): l.append(boite(2 * L / n - .03, .13, .09, h, (i * 2 + 1 - n / 2) * L / n, .13, z, .03, 0, 0, .008))
    return groupe(l)
def tampon(c, oui):
    f = boite(1.35, .03, 1, uni(0xf1dcb4, .9), .12, .02, .05, .008, .12); encre = uni(c, .6); l = [f, tore(.27, .03, encre, .42, .038, .2)]
    for x, z, a, r in ([(-.1, .04, .2, .8), (.05, -.02, .36, -.85)] if oui else [(0, 0, .36, .785), (0, 0, .36, -.785)]): l.append(boite(a, .02, .065, encre, .42 + x, .045, .2 + z, .008, -r))
    b = matiere('bois', 0x7a4526, 0xc4824c, .35, .15, 2.2, (5, 5, .6)); t = [boite(.62, .15, .5, uni(c, .35), 0, .1, 0, .045), boite(.56, .1, .44, BOIS(0x4a2a18, 0x7a4a2a, .4), 0, .21, 0, .035)]
    pr, n = [(0, 0), (.17, 0), (.2, .05), (.13, .12), (.085, .24), (.1, .36), (.18, .46), (.215, .58), (.18, .7), (.09, .77), (0, .785)], 40; me = bpy.data.meshes.new('m')
    me.from_pydata([(r * math.cos(2 * PI * k / n), r * math.sin(2 * PI * k / n), y) for r, y in pr for k in range(n)], [], [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(pr) - 1) for k in range(n)])
    [setattr(q, 'use_smooth', True) for q in me.polygons]; me.materials.append(b); o = bpy.data.objects.new('m', me); bpy.context.collection.objects.link(o); w = o.modifiers.new('s', 'SUBSURF'); w.levels = w.render_levels = 1; pose(o, 0, .25, 0); t.append(o)
    g = groupe(t); pose(g, -.3, .03, -.08, .25); l.append(g); return groupe(l)
def jus(): return cyl(1, .1, uni(0xb5174f, .12), 0, 0, 0)
MONTES = {'@balance': balance, '@panier': panier, '@piece': piece, '@route': morceau, '@bout': lambda: morceau(.62), '@oui': lambda: tampon(0x2f9e5b, True), '@non': lambda: tampon(0xc8352f, False), '@jus': jus, '@tonneau': lambda: tonneau(0, 0, 0, .3),
    '@charrette': lambda: ville('cart', 0, 0, 0), '@cagette': lambda: cagette(0, 0, 0, 1, 0, None), **{'@' + q: (lambda q=q: cagette(0, 0, 0, 1, 0, q)) for q in ('citrouilles', 'carottes', 'champignons')}}
pile = lambda x, z, n: [['@piece', x + (i % 2) * .02, .03 + i * .06, z, 1, 0, i] for i in range(n)]
DONUTS = lambda e: [['donut-sprinkles', -.36, .08, .12, e], ['donut-chocolate', .33, .08, .16, e, 0, 1], ['donut-sprinkles', .02, .08, -.24, e, 0, 2.2], ['donut-chocolate', 0, .33, .06, e, 0, .4]]
TAS = lambda q: [['@' + q, 0, 0, 0, .8, 0, -.25]]
OBJETS = {
    # les plats
    'plat-ragout': [['pot-stew', 0, 0, 0, 1.45]], 'plat-soupe': [['bowl-soup', 0, 0, 0, 2.05]], 'plat-donuts': [['plate-rectangle', 0, 0, 0, 1.55], *DONUTS(1.6)],
    'plat-jus': [['mug', -.36, 0, .1, 1.7, 0, -.5], ['@jus', -.36, .42, .1, .2], ['mug', .4, 0, -.1, 1.7, 0, -.5], ['@jus', .4, .42, -.1, .2]],
    'plat-citrouilles': TAS('citrouilles'), 'plat-carottes': TAS('carottes'), 'plat-champignons': TAS('champignons'),
    'plat-betterave': [['@tonneau', -.14, .3, -.05, 1.25, 0, .45], ['beet', .52, .02, .42, 1.7, 0, 0, -.25], ['beet', .74, .02, .2, 1.5, 0, 1, .2]],
    'plat-cuisson': [['pot', 0, 0, 0, 1.5], ['pumpkin-basic', -.16, .42, .1, .95], ['pumpkin-basic', .2, .4, -.06, .9, 0, 1]],
    # les parts servies
    'part-ragout': [['plate-dinner', 0, 0, 0, 1.15]], 'part-soupe': [['bowl-broth', 0, 0, 0, 1.75]], 'part-donuts': [['plate', 0, 0, 0, 1.15], ['donut-sprinkles', -.18, .05, .05, 1.5], ['donut-chocolate', .2, .05, .1, 1.5, 0, 1]],
    'part-jus': [['mug', -.05, 0, 0, 1.9, 0, -.5], ['@jus', -.05, .47, 0, .22]], 'part-pieces': [*pile(-.3, 0, 3), *pile(.12, -.18, 5), *pile(.2, .28, 2), ['@piece', -.12, .03, .36, 1], ['@piece', .58, .03, .12, 1]],
    'assiette': [['plate', 0, 0, 0, 1.15], ['utensil-fork', -.72, .02, .05, 1.1], ['utensil-knife', .72, .02, .05, 1.1]],
    # les ustensiles de la cuisine, du marché, de la route
    'outil-fois': [['pot', 0, 0, 0, 1.25], ['cooking-spoon', .22, .42, -.02, 1.35, 0, .5, -1.05], ['pumpkin-basic', -.62, 0, .3, .8], ['mushroom', .6, 0, .42, 2]],
    'outil-divise': [['cutting-board', 0, 0, 0, 1.55, 0, PI / 2], ['cooking-knife-chopping', .02, .14, .05, 1.75, 0, -.45]],
    'outil-assemble': [['bowl', 0, 0, 0, 2], ['whisk', .32, .5, -.05, 1.6, 0, .3, -.95]], 'outil-retire': [['plate-deep', 0, 0, 0, 1.25], ['cooking-spoon', .1, .3, .05, 1.7, 0, .35, -.42]],
    'outil-marche-fois': [['@charrette', 0, 0, 0, 1.3, 0, -.6], ['pumpkin-basic', -.02, .42, .02, .85], ['pumpkin', .24, .42, -.12, .75]], 'outil-marche-divise': [['@balance', 0, 0, 0, .95, 0, -.25]],
    'outil-marche-assemble': [['@panier', 0, -.1, 0, .78, 0, -.4], ['cabbage', -.17, .26, .1, .95], ['pumpkin-basic', .17, .28, -.02, .95]], 'outil-marche-retire': [['@cagette', -.14, 0, -.1, .72, 0, -.25], ['pumpkin-basic', -.3, .1, -.12, .85], ['pumpkin-basic', .62, 0, .42, .85, 0, 1]],
    'outil-route-divise': [['@route', 0, 0, .1, .95], ['pizza-cutter', .1, .5, .35, 2.2, 0, 0, -.6]], 'outil-route-fois': [['@route', 0, 0, .1, .95], ['rollingPin', .05, .24, .1, 1.9, 0, .35]],
    'outil-route-assemble': [['@bout', -.36, 0, .28, .95], ['@bout', .36, 0, .28, .95], ['honey', 0, .1, -.32, 1.9]], 'outil-route-retire': [['@bout', -.4, 0, .1, .95], ['@bout', .3, .3, .1, .7, 0, 0, .25], ['cooking-spatula', .62, .3, .16, 1.5, 0, -.3, .25]],
    'charrette': [['@charrette', 0, 0, 0, 1.9, 0, -1.25], ['pot-stew', .1, .86, 0, 1.35], ['pumpkin-basic', -.52, .86, .1, 1.1]],
    'tampon-oui': [['@oui', 0, 0, 0, 1.12]], 'tampon-non': [['@non', 0, 0, 0, 1.12]],
}
VUES = {'charrette': dict(l=900, h=760, cam=(0, 1.25, 4.4), vise=.6, fov=30), 'outil-marche-divise': dict(vise=.5, fov=31), 'tampon-oui': dict(vise=.34, fov=28), 'tampon-non': dict(vise=.34, fov=28), 'plat-cuisson': dict(vise=.3, fov=28)}
def objet(nom, l=720, h=600, cam=(0, 2.1, 3.1), vise=.26, fov=27):
    for n, x, y, z, k, *r in OBJETS[nom]:
        g = MONTES[n]() if n in MONTES else food(n, 0, 0, 0); rx, ry, rz = (*r, 0, 0, 0)[:3]; e = (k, k, .1) if n == '@jus' else (k, k, k)
        g.matrix_world = Matrix.Translation(P(x, y, z)) @ (C @ (Matrix.Rotation(rx, 3, 'X') @ Matrix.Rotation(ry, 3, 'Y') @ Matrix.Rotation(rz, 3, 'Z')) @ C.transposed()).to_4x4() @ Matrix.Diagonal((*e, 1))
    s = boite(9, .01, 9, uni(0xffffff), 0, -.006, 0, .001); s.is_shadow_catcher = True; monde(0xc9bde8, .75)
    pan(-2.4, 3.6, 2.6, 0, .3, 0, 150, 0xffe4c0, 1.4, 1.4); pan(2.6, 2.4, -2.2, 0, .3, 0, 90, 0xb59aff, 1.2, 1.2); pan(2.6, 1.2, 2.6, 0, .3, 0, 30, 0xffc090, 1.5, 1.5)
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); c.sensor_fit = 'VERTICAL'; c.angle = math.radians(fov); o.location = P(*cam); o.rotation_euler = (P(0, vise, 0) - P(*cam)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o; return l, h
# Vues à plat : rubans qui se répètent sans raccord, panneaux et boutons découpés en « border-image »
def plat_ortho(V, H, dessus):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); c.type = 'ORTHO'; c.sensor_fit = 'HORIZONTAL'; c.ortho_scale = V; bpy.context.scene.camera = o
    if dessus: o.location = (0, 0, 10)
    else: o.location = P(0, 0, 6); o.rotation_euler = (PI / 2, 0, 0)
def ruban(carte, l=720, h=120):
    V, N = l / h, 6; p = V / N; monde(0xd6cdf0, .8); pan(0, 6, 3, 0, 0, 0, 330, 0xffe6c4, 14, 3); plat_ortho(V, 1, True)
    if carte:
        boite(V + 4, .1, 1.4, uni(0xe6cb98, .95), 0, -.05, 0, .001); [boite(p * .62, .08, .15, uni(0xc2263a, .6), (i + .5 - N / 2) * p, .05, 0, .035) for i in range(-2, N + 2)]
    else:
        T = [[0x9a8cab, 0xa797b8, 0xb3a5c0, 0x8d80a0][R.randrange(4)] for _ in range(N * 3)]; H = [0x6c9a58, 0x7aa864, 0x628f52]; boite(V + 4, .1, 1.3, uni(0x2c2638, 1), 0, -.05, 0, .001)
        for i in range(-2, N + 2):
            for j in range(3): boite(p - .05, .12, .2, uni(T[i % N * 3 + j], .8), (i + .5 - N / 2 + (j % 2) * .5) * p, .03, (j - 1) * .225, .045)
            for z in (-.42, .42): boite(p - .05, .2, .14, uni(H[i % N % 3], .9), (i + .5 - N / 2) * p, .06, z, .05)
    return l, h
PANNEAUX = {'orange': 0xe8701a, 'violet': 0x6a45b5, 'vert': 0x2f9e5b, 'sombre': 0x3f2f5c, 'bois': None, 'enseigne': None}
# Le triangle « suite » des dialogues, pointe en bas
def triangle():
    r = [(-.42, .3), (.42, .3), (0, -.4)]; monde(0xe6dcf6, .9); pan(-1.5, 3, 4, 0, 0, 0, 170, 0xfff0d8, 3, 1.5); plat_ortho(1.1, 1, False)
    for m, dy, dz in ((uni(0xe8701a, .28), .04, 0), (uni(0x5a2408, .6), -.04, -.1)):
        me = bpy.data.meshes.new('t'); me.from_pydata([tuple(P(x, y + dy, z + dz)) for z in (.1, -.1) for x, y in r], [], [(2, 1, 0), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)]); me.materials.append(m)
        o = bpy.data.objects.new('t', me); bpy.context.collection.objects.link(o); b = o.modifiers.new('b', 'BEVEL'); b.width = .09; b.segments = 6; b.limit_method = 'NONE'; [setattr(f, 'use_smooth', True) for f in me.polygons]
    return 220, 200
def panneau(nom):
    l, h = (640, 400) if nom == 'enseigne' else (480, 200); L, H, c = l / 200, h / 200, PANNEAUX[nom]; m = uni(c, .28) if c else BOIS(0x4a2616, 0x9a5c38, .4)
    fonce = uni(0x20100a if not c else sum((int(((c >> s) & 255) * .38) << s) for s in (0, 8, 16)), .6); boite(L - .06, H - .1, .26, m, 0, .03, 0, .12); boite(L - .06, H - .1, .26, fonce, 0, -.03, -.1, .12)
    if nom == 'enseigne': [boule(.05, uni(0xffc860, .25, .8), x * (L / 2 - .15), y * (H / 2 - .16) + .03, .13, 1) for x in (-1, 1) for y in (-1, 1)]
    monde(0xe6dcf6, .9); pan(-1.5, 3, 4, 0, 0, 0, 170, 0xfff0d8, 3, 1.5); pan(0, 1.6, 1.2, 0, .3, 0, 22, 0xffffff, L, .3); plat_ortho(L, H, False); return l, h
EXPO.update({'o': .15, 'p': 0})
TOUT = [*OBJETS, 'ruban-route', 'ruban-carte', *PANNEAUX, 'suite']
if __name__ == '__main__':
    import decor_blender as D
    for nom in IMAGES or TOUT:
        vider(); pref = 'd' if nom.startswith('ruban') else 'p' if nom in PANNEAUX or nom == 'suite' else 'o'
        l, h = ruban(nom == 'ruban-carte') if pref == 'd' else triangle() if nom == 'suite' else panneau(nom) if pref == 'p' else objet(nom, **VUES.get(nom, {}))
        bpy.context.scene.view_settings.exposure = 0; D.EXPO[nom.split('-')[0]] = .25 if pref == 'o' else 0; rendre(nom, l, h, 48, True)
        os.replace(os.path.join(SORTIE, f'd-{nom}.png'), os.path.join(SORTIE, f'{pref}-{nom}.png'))

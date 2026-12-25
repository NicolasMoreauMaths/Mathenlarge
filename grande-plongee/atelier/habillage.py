# Fabrique les images de l'interface : ardoise de plongée, boutons, hublot, jauge, bulle d'air, perle, cadran. Tout est modelé et éclairé dans Blender.
#   python -I atelier/habillage.py <dossier de sortie> [noms…]
import bpy, math, os, sys
OUT = sys.argv[1]; VOULU = sys.argv[2:]
def neuf(l, h, px):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
    s.render.engine = "CYCLES"; s.cycles.samples = 40; s.cycles.use_denoising = False; s.render.film_transparent = True
    s.render.resolution_x = int(l * px); s.render.resolution_y = int(h * px); s.view_settings.view_transform = "Standard"
    c = bpy.data.cameras.new("c"); c.type = "ORTHO"; c.ortho_scale = max(l, h); o = bpy.data.objects.new("c", c); o.location = (0, 0, 20); s.collection.objects.link(o); s.camera = o
    w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.62, .58, .55, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .75
    for (x, y, z, e, t, col) in [(-6, 8, 9, 900, 5, (1, .95, .85)), (7, -5, 8, 260, 6, (.8, .92, 1))]:
        a = bpy.data.lights.new("a", "AREA"); a.energy = e; a.size = t; a.color = col; p = bpy.data.objects.new("a", a); p.location = (x, y, z); s.collection.objects.link(p)
        d = p.location; p.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
    return s
def hexa(h): return tuple(((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) > 10 else int(h[i:i + 2], 16) / 255 / 12.92 for i in (1, 3, 5)) + (1,)
def mat(nom, c, metal=0., rug=.5, bruit=0., alpha=1., emi=0., trans=0.):
    m = bpy.data.materials.new(nom); m.use_nodes = True; N = m.node_tree; b = N.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = hexa(c); b.inputs["Metallic"].default_value = metal; b.inputs["Roughness"].default_value = rug; b.inputs["Alpha"].default_value = alpha; b.inputs["Transmission Weight"].default_value = trans
    if emi: b.inputs["Emission Color"].default_value = hexa(c); b.inputs["Emission Strength"].default_value = emi
    if bruit:      # usure : petites bosses et taches
        t = N.nodes.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = 5; t.inputs["Detail"].default_value = 8; t.inputs["Roughness"].default_value = .7
        r = N.nodes.new("ShaderNodeMapRange"); r.inputs[3].default_value = max(.05, rug - bruit); r.inputs[4].default_value = min(1, rug + bruit); N.links.new(t.outputs[0], r.inputs[0]); N.links.new(r.outputs[0], b.inputs["Roughness"])
        u = N.nodes.new("ShaderNodeBump"); u.inputs["Strength"].default_value = bruit * .5; u.inputs["Distance"].default_value = .05; N.links.new(t.outputs[0], u.inputs["Height"]); N.links.new(u.outputs[0], b.inputs["Normal"])
    return m
def arrondi(l, h, r, n=10):
    p = []
    for cx, cy, a in [(l / 2 - r, h / 2 - r, 0), (-l / 2 + r, h / 2 - r, 90), (-l / 2 + r, -h / 2 + r, 180), (l / 2 - r, -h / 2 + r, 270)]:
        for i in range(n + 1): t = math.radians(a + 90 * i / n); p.append((cx + r * math.cos(t), cy + r * math.sin(t)))
    return p
def plaque(contours, z, ep, bis, m):
    c = bpy.data.curves.new("p", "CURVE"); c.dimensions = "2D"; c.fill_mode = "BOTH"; c.extrude = ep; c.bevel_depth = bis; c.bevel_resolution = 5
    for pts in contours:
        s = c.splines.new("POLY"); s.points.add(len(pts) - 1); s.use_cyclic_u = True
        for q, (x, y) in zip(s.points, pts): q.co = (x, y, 0, 1)
    o = bpy.data.objects.new("p", c); o.location.z = z; c.materials.append(m); bpy.context.scene.collection.objects.link(o); return o
def cercle(r, n=72): return [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n)) for i in range(n)]
def bille(x, y, z, r, m, plat=.6):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(x, y, z), segments=48, ring_count=24); o = bpy.context.object; o.scale.z = plat; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def rivet(x, y, z, r, m, fente=0.):
    bille(x, y, z, r, m, .55); f = plaque([[(-r * .7, -r * .12), (r * .7, -r * .12), (r * .7, r * .12), (-r * .7, r * .12)]], z + r * .5, r * .08, 0, mat("f", "#3a2a12", .6, .6)); f.location.x = x; f.location.y = y; f.rotation_euler.z = fente
def tore(R, r, z, m):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=(0, 0, z), major_segments=96, minor_segments=20); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def laiton(): return mat("laiton", "#f2ad4e", 1, .28, .14)
def panneau(fond, bord, nom=None):      # 8 × 8, coins de 1,5 : se découpe en neuf
    B = laiton() if bord == "laiton" else mat("b", bord, .2, .5, .15)
    plaque([arrondi(7.7, 7.7, .75)], -.1, .05, .02, mat("fond", fond, 0, .75, .12)); plaque([arrondi(7.6, 7.6, .7), arrondi(6.75, 6.75, .45)], .1, .1, .1, B)
    for x in (-1, 1):
        for y in (-1, 1): plaque([[(x * a + 0, y * b) for a, b in ([(3.72, 3.72), (2.3, 3.72), (2.3, 3.3), (3.3, 2.3), (3.72, 2.3)])]], .2, .06, .05, B); rivet(x * 3.3, y * 3.3, .34, .2, B, .6 * x * y)
def bouton(c, enfonce=0):      # 6 × 2,4
    e = .25 if enfonce else 0
    plaque([arrondi(5.8, 2.2, 1.05)], -.15, .05, .06, laiton()); m = mat("c", c, 0, .28, .05); b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Coat Weight"].default_value = .7; b.inputs["Coat Roughness"].default_value = .12
    plaque([arrondi(5.1, 1.5, .72)], .08 - e, .12, .16, m)
def hublot():
    B = laiton(); plaque([cercle(3.8), cercle(2.9)], .05, .15, .14, B); tore(2.95, .14, .35, B)
    for i in range(8): a = math.radians(22.5 + 45 * i); rivet(3.4 * math.cos(a), 3.4 * math.sin(a), .38, .22, B, a)
def bulle():
    bille(0, 0, 0, 1.75, mat("v", "#bfeaff", 0, .03, 0, .35), 1); bille(0, 0, -.4, 1.55, mat("i", "#4fc3f0", 0, .3, 0, .55, .25), .9)
    o = bille(-.6, .75, 1.4, .36, mat("r", "#ffffff", 0, .2, 0, 1, 1.2), .3); o.scale.x = 1.4; o.rotation_euler.z = .6; bille(.72, -.8, 1.35, .15, mat("r2", "#ffffff", 0, .2, 0, .9, 1), .3)
def perle():
    m = mat("p", "#fff1f2", 0, .16); b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Coat Weight"].default_value = 1; b.inputs["Subsurface Weight"].default_value = .3; b.inputs["Sheen Weight"].default_value = .6; bille(0, 0, 0, 1.7, m, 1); o = bille(-.55, .65, 1.42, .34, mat("r", "#ffffff", 0, .2, 0, 1, 1.4), .3); o.scale.x = 1.3; o.rotation_euler.z = .6
def cadran():
    B = laiton(); plaque([cercle(3.4)], -.1, .05, .02, mat("f", "#0f2733", 0, .5)); tore(3.45, .32, .1, B); blanc = mat("w", "#e9f6f2", 0, .5, 0, 1, .5); rouge = mat("r", "#ff5a3c", 0, .5, 0, 1, .6)
    for i in range(31):
        a = math.radians(225 - 270 * i / 30); L = .55 if i % 5 == 0 else .28; w = .06 if i % 5 == 0 else .03; t = plaque([[(2.95 - L, -w), (2.95, -w), (2.95, w), (2.95 - L, w)]], .05, .01, 0, rouge if i >= 24 else blanc); t.rotation_euler.z = a
    for i in range(6): a = math.radians(45 + 60 * i); rivet(3.45 * math.cos(a), 3.45 * math.sin(a), .34, .12, B, a)
def aiguille(): plaque([[(-.16, -.7), (.16, -.7), (.05, 2.7), (-.05, 2.7)]], 0, .05, .03, mat("r", "#ff5a3c", 0, .4)); bille(0, 0, .1, .38, laiton(), .5)
def molette():      # roue de cadenas : une face où s'écrit le chiffre
    B = laiton(); plaque([arrondi(3.2, 4.2, .5)], -.1, .1, .12, B); m = mat("f", "#f4ead2", 0, .55, .1); plaque([arrondi(2.3, 3.2, .25)], .1, .06, .08, m)
    for i in range(9): plaque([[(-1.45, -.05), (-1.25, -.05), (-1.25, .05), (-1.45, .05)]], .28, .05, .02, mat("e", "#6b4a16", .8, .5)).location.y = -1.6 + i * .4; plaque([[(1.25, -.05), (1.45, -.05), (1.45, .05), (1.25, .05)]], .28, .05, .02, mat("e", "#6b4a16", .8, .5)).location.y = -1.6 + i * .4
def touche():      # touche du clavier, 3 × 3
    plaque([arrondi(2.8, 2.8, .55)], -.1, .08, .06, mat("d", "#17323e", .3, .6)); m = mat("c", "#f7efdc", 0, .4, .06); plaque([arrondi(2.35, 2.3, .4)], .15, .14, .14, m).location.y = .08
def fiche():      # papier ciré où s'écrit l'énoncé, 8 × 8
    m = mat("p", "#fbf4e2", 0, .9, .1); plaque([arrondi(7.6, 7.6, .35)], 0, .02, .03, m)
FAIRE = {
    "panneau": (8, 8, 32, lambda: panneau("#12303d", "laiton")), "bois": (8, 8, 32, lambda: panneau("#5b3a22", "laiton")), "fiche": (8, 8, 24, fiche),
    "bouton-orange": (6, 2.4, 50, lambda: bouton("#f0682a")), "bouton-bleu": (6, 2.4, 50, lambda: bouton("#1f86a8")), "bouton-vert": (6, 2.4, 50, lambda: bouton("#2f9d63")), "bouton-sable": (6, 2.4, 50, lambda: bouton("#e8d3a2")),
    "hublot": (8, 8, 60, hublot), "bulle": (4, 4, 32, bulle), "perle": (4, 4, 32, perle), "cadran": (8, 8, 40, cadran), "aiguille": (6, 6, 32, aiguille), "molette": (3.6, 4.6, 44, molette), "touche": (3, 3, 36, touche),
}
os.makedirs(OUT, exist_ok=True)
for nom, (l, h, px, f) in FAIRE.items():
    if VOULU and nom not in VOULU: continue
    s = neuf(l, h, px); f(); s.render.filepath = os.path.join(OUT, nom + ".png"); bpy.ops.render.render(write_still=True); print("✓", nom, flush=True)

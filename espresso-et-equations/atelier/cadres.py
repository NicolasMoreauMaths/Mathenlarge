"""Les matières des menus : boutons, ardoise, papier, planches, ticket (découpés en neuf par le CSS), et les portraits.
   MODELES=dossier python cadres.py [motif]      → images/cadres/<nom>.webp"""
import re, random
from outils import *

U = 100  # pixels par unité


def bruit(m, force=.12, ech=60, c2=None):
    """Un léger grain sur une matière unie : papier, craie effacée, peinture"""
    m = m.copy(); nt = m.node_tree; b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); base = tuple(b.inputs["Base Color"].default_value)
    co = nt.nodes.new("ShaderNodeTexCoord"); n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = ech; n.inputs["Detail"].default_value = 6; r = nt.nodes.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .72; r.color_ramp.elements[0].color = tuple(x * (1 - force) for x in base[:3]) + (1,); r.color_ramp.elements[1].color = lin(c2) if c2 else tuple(min(1, x * (1 + force)) for x in base[:3]) + (1,)
    nt.links.new(co.outputs["Object"], n.inputs["Vector"]); nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs["Base Color"]); return m
def dalle(l, h, z, ep, m, r=.2, x=0, y=0, seg=8, biseau=.06):
    """Une plaque aux coins ronds, vue de dessus"""
    pts = []
    for cx, cy, a0 in ((l / 2 - r, h / 2 - r, 0), (-l / 2 + r, h / 2 - r, 90), (-l / 2 + r, -h / 2 + r, 180), (l / 2 - r, -h / 2 + r, 270)): pts += [(cx + r * math.cos(math.radians(a0 + 90 * i / seg)), cy + r * math.sin(math.radians(a0 + 90 * i / seg))) for i in range(seg + 1)]
    return plaque([(px * (1 - biseau / l * 2), py * (1 - biseau / h * 2)) for px, py in pts], ep, m, (x, y, z), arrondi=biseau)


def bouton(c, enfonce=False):
    dalle(2.3, 1.1, 0, .1, mat("espresso", .7), .3); dalle(2.24, 1.04, .1 if not enfonce else .02, .14, bruit(mat(c, .42), .05, 14), .28, y=.03 if not enfonce else 0, biseau=.09)
def b_vert(): bouton("sauge_fonce")
def b_cuivre(): bouton("cuivre")
def b_brique(): bouton("brique")
def b_creme(): bouton("#efe2cc")
def b_bois(): dalle(2.3, 1.1, 0, .1, mat("espresso", .7), .3); dalle(2.24, 1.04, .1, .14, bois("bois", .9), .28, y=.03, biseau=.09)
def b_onglet(): dalle(2.3, 1.5, 0, .14, bois("#7a4e30", .9), .28, y=-.2, biseau=.08)
def b_onglet_actif(): dalle(2.3, 1.5, 0, .16, bruit(mat("#f7ecd9", .6), .04, 14), .28, y=-.2, biseau=.08)
def encadre(l, h, c="bois", e=.3, ardoise="#2f3b36"):
    for y in (-h / 2 + e / 2, h / 2 - e / 2): boite((l, e, .22), bois(c, 1.1), (0, y, .1), arrondi=.05)
    for x in (-l / 2 + e / 2, l / 2 - e / 2): boite((e, h - .02, .24), bois(c, 1.1, "Y"), (x, 0, .1), arrondi=.05)
    if ardoise: boite((l - .3, h - .3, .06), bruit(mat(ardoise, .95), .16, 2.2, "#3a4842"), (0, 0, 0), arrondi=0)
def f_ardoise(): encadre(4, 4)
def f_papier(): dalle(3.7, 3.7, 0, .03, bruit(mat("#f8efdf", .95), .035, 9), .1, biseau=.015)
def f_carte(): dalle(3.7, 3.7, 0, .07, bruit(mat("#fbf4e7", .9), .02, 9), .26, biseau=.04)
def f_note(): dalle(3.7, 3.7, 0, .03, bruit(mat("#f6dc9a", .95), .035, 9), .08, biseau=.015)
def f_journal(): dalle(3.7, 3.7, 0, .03, bruit(mat("#e9e1d2", .98), .07, 26), .03, biseau=.012)
def f_ticket():
    n = 18; l, h = 3.5, 3.6; pts = [(-l / 2, h / 2)] + [(-l / 2 + l * (i + (.5 if j else 0)) / n, -h / 2 + (0 if j else .13)) for i in range(n) for j in (0, 1)] + [(l / 2, -h / 2 + .13), (l / 2, h / 2)]
    plaque(pts, .02, bruit(mat("#fdf8ee", .95), .025, 9), arrondi=.006)
def f_planches():
    random.seed(5)
    for i in range(6): boite((10.4, 1.68, .3), bois(["#5f3f2b", "#64432e", "#5a3b28"][i % 3], .5 + .1 * random.random()), (0, -4.25 + i * 1.7, random.random() * .02), arrondi=.05)
def f_poutre(): boite((10.4, 1.18, .3), bois("#5f3f2b", .6), (0, 0, 0), arrondi=.06); boite((10.4, .09, .34), mat("cuivre", .4, .4), (0, -.56, .02), arrondi=.03)
def f_comptoir(): boite((10.4, 1.5, .3), bois("#8a5a38", .6), (0, 0, 0), arrondi=.06); boite((10.4, .1, .36), bois("#c9976a", .6), (0, .7, .02), arrondi=.04)
TAILLES = {"f_ardoise": (4, 4), "f_papier": (4, 4), "f_carte": (4, 4), "f_note": (4, 4), "f_journal": (4, 4), "f_ticket": (4, 4), "f_planches": (10, 10), "f_poutre": (10, 1.2), "f_comptoir": (10, 1.5)}


def cadre(nom, f):
    l, h = TAILLES.get(nom, (2.4, 1.2)); s = reset(28); f(); sol = boite((40, 40, .02), mat("blanc"), (0, 0, -.12), arrondi=0); sol.is_shadow_catcher = True
    if nom[0] == "b" or nom in ("f_planches", "f_poutre", "f_comptoir"): sol.hide_render = True
    c = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", c); s.collection.objects.link(o); s.camera = o; c.type = "ORTHO"; c.sensor_fit = "HORIZONTAL"; c.ortho_scale = l; o.location = (0, 0, 20)
    s.render.resolution_x, s.render.resolution_y = int(l * U), int(h * U); ciel("#fff8ee", .6); soleil(1.42, "#fff1dd", (-32, 16, 0), .35)
    im = rend(); a = im.getchannel("A").point(lambda v: 0 if v < 8 else v); im.putalpha(a); ecrit(im, os.path.join(IMAGES, "cadres", nom[2:] + ".webp"), 88); print(nom, im.size, flush=True)


def portrait(qui, humeur, tour_=16):
    """Le buste d'un personnage, avec une expression : images/gens/visage-<qui>-<humeur>.webp"""
    import personnages as G
    r = G.RECETTES[qui]; s = reset(40); a, c = G.amene(r["body"], cache=r.get("hide", ()), humeur=humeur); G.teinte([c], {"Face": "#2a1c18", "Shoes": "#3a2a26", **r["c"]}); pivot = bpy.data.objects.new("pivot", None); s.collection.objects.link(pivot)
    G.pose([a], *{"joie": ("Victory", 22) if qui in VIFS else ("Idle", 12), "peine": ("Defeat", 14)}.get(humeur, ("Idle", 1))); a.parent = pivot; pivot.rotation_euler = (0, 0, math.radians(tour_))
    # la tête peut bouger selon la pose : on cadre dessus
    bpy.context.view_layer.update(); tete = next(b for b in a.pose.bones if b.name.lower().startswith("head")); m = a.matrix_world @ tete.tail; cam = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", cam); s.collection.objects.link(o); s.camera = o; cam.lens = 135
    o.location = (m.x * .6, -9.4, m.z - .42); o.rotation_euler = (math.radians(90), 0, 0); s.render.resolution_x = s.render.resolution_y = 400; ciel("#fff0dd", .7); soleil(3, "#ffe2bd", (48, -36, 0), .3); soleil(.8, "#cfe0ee", (60, 120, 0), .5)
    ecrit(rend(), os.path.join(IMAGES, "gens", f"visage-{qui}-{humeur}.webp"), 88); print(qui, humeur, flush=True)
VIFS = ("odette", "lea", "malik", "tom")
VISAGES = {**{q: ("calme", "joie", "peine") for q in ("tom", "malik", "gaspard")}, **{q: ("calme", "joie", "peine", "colere") for q in ("odette", "lea", "hugo")}, "claire": ("calme", "joie"), "victor": ("calme",), **{q: ("calme", "joie") for q in ("yasmine", "jules", "bruno", "samira", "elise")}}


if __name__ == "__main__":
    motif = sys.argv[1] if len(sys.argv) > 1 else "."
    for n, f in list(globals().items()):
        if re.match(r"[bf]_", n) and re.search(motif, n): cadre(n, f)
    for q, hs in VISAGES.items():
        for u in hs:
            if re.search(motif, f"visage-{q}-{u}"): portrait(q, u)

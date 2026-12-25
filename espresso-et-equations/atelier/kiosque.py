"""Le kiosque du début : une petite place pavée et une cabane à café, posées là où le vrai café sera construit.
   MODELES=dossier python kiosque.py [motif]      → images/salle/kiosque-fond.webp, kiosque.webp, puis leurs positions dans src/ui/salle.json"""
from salle import *

KX0, KX1, KY0, KY1, KH = 2.2, 4.95, 4.35, 6.35, 1.06     # la cabane ; le comptoir est à la même place que celui du café
TOIT = (3.12, 3.42)                                      # hauteur du toit devant et derrière : la tête du serveur reste visible


def planches(l, h, axe, loc, c, n=None):
    n = n or round(l / .2); p = l / n
    for i in range(n):
        d = -l / 2 + (i + .5) * p; t = (p - .008, .06, h) if axe == "x" else (.06, p - .008, h)
        boite(t, bois(c if i % 2 else {"sauge": "#8aa782", "creme": "#efe4d0"}.get(c, c), .8, "Z"), (loc[0] + (d if axe == "x" else 0), loc[1] + (d if axe == "y" else 0), loc[2] + h / 2), arrondi=.012, seg=2)

def place_pavee():
    random.seed(5); x0, x1, y0, y1 = .7, 8.02, .3, 7.1; c = .52; nx, ny = round((x1 - x0) / c), round((y1 - y0) / c); cx, cy = (x1 - x0) / nx, (y1 - y0) / ny
    boite((x1 - x0 + .16, y1 - y0 + .16, .12), mat("#a59c90", .95), ((x0 + x1) / 2, (y0 + y1) / 2, -.13), arrondi=.03)
    for i in range(nx):
        for j in range(ny): boite((cx - .022, cy - .022, .07), mat(random.choice(["#d9cdb9", "#d1c4af", "#ded3c1", "#cbbda7", "#d4c2a8"]), .95), (x0 + (i + .5) * cx, y0 + (j + .5) * cy, -.075 + random.random() * .008), arrondi=.02, seg=2)

def bac(x, y, l=1.3, axe="y", graine=1):
    r = random.Random(graine); t = (.42, l, .4) if axe == "y" else (l, .42, .4)
    boite(t, bois("bois", 1, axe.upper()), (x, y, .16), arrondi=.03); boite((t[0] - .08, t[1] - .08, .05), mat("chocolat", .95), (x, y, .36), arrondi=.01)
    for i in range(round(l / .15)):
        d = -l / 2 + .12 + i * .15; px, py = (x + r.uniform(-.06, .06), y + d) if axe == "y" else (x + d, y + r.uniform(-.06, .06)); boule(.12 + r.random() * .06, mat(r.choice(["sauge_fonce", "sauge", "#6d8f60", "#7f9c66"]), .85), (px, py, .44 + r.random() * .06))
        if i % 2: boule(.045, mat(r.choice(["brique", "dore", "lait", "rose"]), .6), (px + .05, py - .06, .6 + r.random() * .04))

def pigeon(x, y, a):
    g = groupe(lambda: (boule(.1, mat("#9aa3ad", .8), (0, 0, .13), (1.5, .95, 1)), boule(.06, mat("#6f8a86", .6), (.13, 0, .25)), boite((.05, .02, .015), mat("orange"), (.2, 0, .245), arrondi=.004), boite((.16, .09, .02), mat("#7d8792", .8), (-.17, 0, .14), (0, -12, 0), .008), [cyl(.008, .07, mat("orange"), (.0, d, .03), arrondi=.002) for d in (-.03, .03)]))
    tourne(g, (0, 0, a), (x, y, -.03), .95)

def decor_place():
    # un banc, des bacs fleuris, une petite table haute sous son parasol, un arbre dans son carré de terre
    for y0 in (0,):
        for z, x in ((.44, 1.35), (.44, 1.53), (.44, 1.71)): boite((.15, 1.7, .05), bois("bois", 1, "Y"), (x, 2.3, z), arrondi=.015)
        for z in (.66, .86): boite((.05, 1.7, .15), bois("bois", 1, "Y"), (1.22, 2.3, z), (0, -8, 0), arrondi=.015)
        for d in (-.68, .68): boite((.5, .07, .42), mat("noir", .5), (1.5, 2.3 + d, .21), arrondi=.02); boite((.06, .07, .55), mat("noir", .5), (1.24, 2.3 + d, .68), (0, -8, 0), arrondi=.02)
    bac(1.05, 4.55, 1.5, "y", 2); bac(1.75, 6.75, 1.5, "x", 3); bac(6.25, 6.75, 2.0, "x", 4); bac(2.3, .62, 1.5, "x", 6)
    cyl(.34, .04, bois("bois_clair", .8), (6.35, 5.35, 1.02), arrondi=.015); cyl(.035, 1.0, mat("noir", .4), (6.35, 5.35, .5)); cyl(.24, .04, mat("noir", .4), (6.35, 5.35, .01)); mini(I.r_espresso, (6.25, 5.25, 1.04), .1); mini(I.r_espresso, (6.5, 5.38, 1.04), .1, 40)
    tourne(groupe(lambda: (cyl(.022, 1.4, bois("bois_clair", 1, "Z"), (0, 0, 1.7)), tour([(0, 2.58), (.06, 2.56), (.45, 2.42), (.8, 2.2), (.79, 2.18), (.42, 2.36), (0, 2.5)], mat("sauge_fonce", .8), seg=8), tour([(.8, 2.2), (.805, 2.1), (.795, 2.1), (.79, 2.19)], mat("creme", .8), seg=8), boule(.035, mat("dore", .3, .6), (0, 0, 2.6)))), loc=(6.35, 5.35, 0))
    x, y = 1.15, 6.1; cyl(.09, 1.3, bois("brun", 1, "Z"), (x, y, .6), arrondi=.01); [boule(.56 - .04 * i, mat(("#7f9c66", "#6f8f5c", "#8fab72")[i % 3], .95), (x + .3 * math.cos(i * 1.3), y + .3 * math.sin(i * 1.3), 1.6 + .2 * i)) for i in range(5)]
    for x, y, a in ((2.35, 2.95, 20), (2.7, 1.55, 200), (2.05, 1.35, 110)): pigeon(x, y, a)

def cabane_fond():
    mx, my = (KX0 + KX1) / 2, (KY0 + KY1) / 2; l, p = KX1 - KX0, KY1 - KY0
    boite((l + .16, p + .16, .1), bois("brun", .8), (mx, my, .0), arrondi=.02); [boite((l, .19, .03), bois(("#b98455", "#c4935f")[i % 2], .8), (mx, KY0 + .1 + i * .2, .06), arrondi=.006, seg=1) for i in range(10)]
    planches(l, TOIT[1] - .14, "x", (mx, KY1 + .0, .05), "creme"); planches(p, 3.0, "y", (KX0 - .0, my, .05), "sauge"); planches(l, 1.0, "x", (mx, KY1 - .045, .05), "sauge")
    boite((l, .1, .06), bois("bois", 1), (mx, KY1 - .06, 1.08), arrondi=.015)
    # deux étagères, une ardoise, une affiche
    for z in (1.5, 2.05):
        boite((1.3, .28, .045), bois("bois", 1), (KX1 - .78, KY1 - .17, z), arrondi=.01)
        for i in range(5):
            x = KX1 - 1.3 + i * .26
            if (i + int(z)) % 2: boite((.17, .13, .29), mat(("kraft", "brique")[i % 2], .9), (x, KY1 - .17, z + .17), arrondi=.02); boite((.1, .01, .1), mat("creme"), (x, KY1 - .24, z + .16), arrondi=.004)
            else: [tour([(0, 0), (.06, 0), (.08, .09), (.07, .09), (.05, .015), (0, .015)], mat(("lait", "brique", "sauge")[k], .4), (x, KY1 - .17, z + .025 + k * .055)) for k in range(3)]
    o = [boite((1.02, .06, .78), bois("bois", 1), arrondi=.03), boite((.9, .05, .66), mat("#2f3b36", .95), (0, -.02, 0), arrondi=.01), texte("Espresso", .17, mat("creme", .9), (0, -.05, .13), ep=.003), boite((.5, .01, .025), mat("dore"), (0, -.05, -.02), arrondi=0), boite((.34, .01, .025), mat("creme"), (0, -.05, -.13), arrondi=0)]; tourne(o, loc=(KX0 + .72, KY1 - .07, 1.62))
    boite((.05, .5, .62), bois("espresso", 1, "Z"), (KX0 + .05, 5.6, 1.9), arrondi=.015); boite((.05, .4, .52), mat("creme", .9), (KX0 + .065, 5.6, 1.9), arrondi=.005); cyl(.12, .05, mat("brique", .8), (KX0 + .072, 5.6, 1.95), (0, 90, 0), .003)

def cabane():
    mx = (KX0 + KX1) / 2; l = KX1 - KX0; top = KH + .01
    boite((l, .6, KH - .08), mat("brun", .7), (mx, KY0 + .33, (KH - .08) / 2 + .02), arrondi=.01); planches(l, KH - .16, "x", (mx, KY0, .06), "sauge"); boite((l + .06, .09, .1), mat("sauge_fonce", .6), (mx, KY0 - .01, .06), arrondi=.015)
    planches(KY1 - KY0 - .1, KH - .1, "y", (KX1, (KY0 + KY1) / 2 + .05, .05), "sauge"); boite((.14, KY1 - KY0 - .3, .07), bois("bois_clair", .7, "Y"), (KX1, (KY0 + KY1) / 2 + .18, KH - .03), arrondi=.02)
    boite((l + .3, .86, .08), bois("bois_clair", .7), (mx, KY0 + .28, KH - .03), arrondi=.03)
    # un cartouche avec une tasse sur le devant
    tourne([cyl(.34, .05, mat("creme", .7), rot=(90, 0, 0)), tour([(.34, 0), (.36, 0), (.36, .05), (.34, .05)], bois("bois", 1), (0, .025, 0), (90, 0, 0)), boite((.26, .03, .2), mat("brique", .5), (-.02, -.03, -.02), arrondi=.012, seg=4), tube([(.1, -.035, .04), (.2, -.035, .04), (.2, -.035, -.06), (.1, -.035, -.07)], .016, mat("brique", .5)), tube([(-.08, -.035, .12), (-.05, -.035, .17), (-.09, -.035, .22)], .011, mat("brique", .5)), tube([(.02, -.035, .12), (.05, -.035, .17), (.01, -.035, .22)], .011, mat("brique", .5))], loc=(mx, KY0 - .05, .56))
    # la caisse, une petite machine, des gobelets, un pot à pourboires
    mini(I.p_caisse, (3.4, 4.68, top), .27); I.machine("brique", 2.68, 4.72, top, .33)
    for k in range(2): [tour([(.07, 0), (.075, .01), (.055, .16), (0, .16)], mat("lait" if i % 2 else "kraft", .7), (4.05 + k * .19, 4.78, top + i * .042)) for i in range(5)]
    tour([(0, 0), (.09, 0), (.1, .03), (.1, .17), (.08, .2), (.075, .2), (.09, .17), (.09, .03), (0, .02)], mat("bleu_clair", .1, verre=True), (4.6, 4.7, top)); [cyl(.045, .012, mat("dore", .3, .7), (4.58 + .03 * (i % 2), 4.7 + .02 * (i % 3), top + .03 + i * .014), arrondi=.003) for i in range(5)]
    # les poteaux et le toit rayé
    y0, y1 = KY0 - .1, KY1 + .22; z0, z1 = TOIT; a = math.degrees(math.atan2(z1 - z0, y1 - y0)); n = 9; larg = (l + .5) / n; prof = math.hypot(y1 - y0, z1 - z0)
    for x in (KX0, KX1): boite((.09, .09, z0 - KH), bois("bois", 1, "Z"), (x, KY0 + .06, KH + (z0 - KH) / 2), arrondi=.02)
    boite((.09, .09, z1 - KH - .06), bois("bois", 1, "Z"), (KX1, KY1 - .02, KH + (z1 - KH) / 2 - .05), arrondi=.02); boite((l + .1, .08, .1), bois("bois", 1), (mx, KY0 + .06, z0 - .09), arrondi=.015)
    for i in range(n):
        x = KX0 - .25 + (i + .5) * larg; m = mat("brique" if i % 2 == 0 else "creme", .8)
        boite((larg, prof, .07), m, (x, (y0 + y1) / 2, (z0 + z1) / 2), (a, 0, 0), arrondi=.012); boite((larg - .004, .05, .13), m, (x, y0 - .01, z0 - .07), arrondi=.012); cyl(larg / 2 - .006, .04, m, (x, y0 - .012, z0 - .128), (90, 0, 0), .012)
    for x in (2.9, 4.25): cyl(.01, .16, mat("noir"), (x, KY0 + .55, z0 - .05)); boule(.065, mat("#ffe2a0", lueur=4), (x, KY0 + .55, z0 - .16))
    # l'enseigne et la grande tasse, sur le toit
    boite((1.5, .08, .46), bois("#6a4a34", .8), (mx, y0 + .2, z0 + .34), arrondi=.05); boite((1.36, .04, .33), mat("creme", .8), (mx, y0 + .155, z0 + .34), arrondi=.02); texte("Café", .32, mat("brique", .5), (mx, y0 + .12, z0 + .335), ep=.012); [boite((.05, .05, .2), bois("bois", 1, "Z"), (mx + d, y0 + .2, z0 + .08), arrondi=.01) for d in (-.5, .5)]
    mini(I.r_cafe_au_lait, (mx + .1, 5.65, (z0 + z1) / 2 + .1), .5, -30)

COUCHES.update({"kiosque": cabane})
def rendre_fond():
    """La place et l'intérieur de la cabane, avec les ombres de tout ce qui sera posé devant"""
    s = reset(40); x0, y0, w0, h0 = cadre(); x0 -= MARGES[0]; y0 -= MARGES[1]; w, h = w0 + MARGES[0] + MARGES[2], h0 + MARGES[1] + MARGES[3]; camera_iso(s, w, h, (0, 0, 0), (-x0 / w, -y0 / h))
    obs = groupe(lambda: (place_pavee(), decor_place(), cabane_fond()))
    for o in groupe(lambda: (cabane(), chevalet(), reverbere())): o.visible_camera = False; o.visible_glossy = False
    q = [ecran(p) for p in points(obs)]; zone = (int(min(p[0] for p in q) - x0) - 6, int(min(p[1] for p in q) - y0) - 6, int(max(p[0] for p in q) - x0) + 6, int(max(p[1] for p in q) - y0) + 6)
    r = s.render; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x = zone[0] / w, zone[2] / w; r.border_min_y, r.border_max_y = 1 - zone[3] / h, 1 - zone[1] / h
    lumieres(); im = rend(); c = im.getchannel("A").point(lambda v: 255 if v > 4 else 0).getbbox(); b = [c[0] + zone[0] - MARGES[0], c[1] + zone[1] - MARGES[1], c[2] + zone[0] - MARGES[0], c[3] + zone[1] - MARGES[1]]
    ecrit(im.crop(c), os.path.join(IMAGES, "salle", "kiosque-fond.webp"), 84); print("kiosque-fond", b, flush=True); note("kiosque-fond", b)

if __name__ == "__main__":
    motif = sys.argv[1] if len(sys.argv) > 1 else "."
    if re.search(motif, "kiosque-fond"): rendre_fond()
    if re.search(motif, "kiosque"): rendre("kiosque")
    f = os.path.join(JEU, "src", "ui", "salle.json"); d = json.load(open(f))
    for n in ("kiosque-fond", "kiosque"):
        p = os.path.join(tempfile.gettempdir(), "salle-couches", n + ".json")
        if os.path.exists(p): d["layers"][n] = json.load(open(p))
    json.dump(d, open(f, "w"), ensure_ascii=False, indent=1)

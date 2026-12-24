"""La salle du café, en couches : le fond (murs, sol, ombres), le comptoir, les tables, la façade, et une couche par amélioration.
   MODELES=dossier python salle.py [part/total] [motif]      → images/salle/<couche>.webp et src/ui/salle.json
   python salle.py affiche      → images/salle/affiche.webp (l'écran titre)"""
import json, re, random
from outils import *
from vue import *
import icones as I

L, P_, H_ = 8.0, 6.4, 3.05                  # largeur (x), profondeur (y), hauteur des murs
RUE = 10.5
COMPTOIR = (1.2, 6.6, 4.35, 5.05, 1.06)     # x0, x1, y0, y1, hauteur
MARGE = 26
TABLES = [(1.45, 1.55), (1.45, 3.35), (5.9, .75)]
T = I.P; M = I.H


def groupe(f):
    avant = set(bpy.data.objects); f(); return [o for o in bpy.data.objects if o not in avant and o.type in ("MESH", "CURVE", "FONT")]
def mini(f, loc, ech, rot=0): return tourne(groupe(f), (0, 0, rot), loc, ech)


# ——— Le fond ———
def coque():
    random.seed(7); teintes = ["#b98455", "#c08c5c", "#ad794b", "#c4935f", "#b58052"]
    boite((L + .3, P_ + .3, .3), bois("brun", .6), (L / 2 - .05, P_ / 2 + .05, -.19), arrondi=.02)
    y = .1
    while y < P_:
        x = -random.random() * 1.4
        while x < L:
            l = 1.3 + random.random() * 1.1; a, b = max(0, x), min(L, x + l)
            if b - a > .08: boite((b - a - .012, .19, .05), bois(random.choice(teintes), .8), ((a + b) / 2, y, -.025), arrondi=.006, seg=1)
            x += l
        y += .2
    # le mur du fond : lambris vert sauge, haut crème
    boite((L + .2, .2, H_), mat("#efe3d0", .9), (L / 2 - .1, P_ + .1, H_ / 2), arrondi=.01); boite((.2, P_, H_), mat("#f3e9d9", .9), (-.1, P_ / 2, H_ / 2 - .001), arrondi=.01)
    for x in [i * .32 + .16 for i in range(25)]: boite((.31, .05, 1.15), mat("sauge", .7), (x, P_ - .02, .575), arrondi=.012, seg=2)
    for y in [i * .32 + .16 for i in range(20)]:
        if y < P_: boite((.05, .31, 1.15), mat("sauge", .7), (.02, y, .575), arrondi=.012, seg=2)
    boite((L, .1, .08), mat("sauge_fonce", .6), (L / 2, P_ - .04, 1.18), arrondi=.02); boite((.1, P_ - .1, .08), mat("sauge_fonce", .6), (.04, P_ / 2 - .05, 1.179), arrondi=.02)
    boite((L + .24, .26, .1), bois("bois", 1), (L / 2 - .1, P_ + .1, H_ + .03), arrondi=.03); boite((.26, P_ - .02, .1), bois("bois", 1, "Y"), (-.1, P_ / 2 - .02, H_ + .029), arrondi=.03)
    # la fenêtre du mur de gauche
    boite((.12, 2.5, 1.7), bois("bois", 1, "Y"), (.0, 2.2, 1.95), arrondi=.03); boite((.1, 2.28, 1.48), mat("#9cc4d6", .3, lueur=.32), (.04, 2.2, 1.95), arrondi=.01)
    for dy in (-.38, .38): boite((.13, .06, 1.5), bois("bois", 1, "Z"), (.03, 2.2 + dy, 1.95), arrondi=.01)
    boite((.13, 2.3, .06), bois("bois", 1, "Y"), (.03, 2.2, 2.25), arrondi=.01); boite((.3, 2.7, .07), bois("bois_clair", 1, "Y"), (.12, 2.2, 1.07), arrondi=.02)
    for y in (1.3, 3.1): modele(M + ("Houseplant_2" if y < 2 else "Houseplant_3"), .42, (.17, y, 1.1), couleurs={"Black": "brique"})
def arriere():
    # le plan de travail contre le mur, les étagères, l'ardoise
    for i in range(6): boite((.94, .55, .86), mat("lait", .6), (1.25 + i * .96, P_ - .32, .45), arrondi=.02); boite((.82, .03, .68), mat("#ece2d2", .6), (1.25 + i * .96, P_ - .6, .47), arrondi=.02); boite((.24, .04, .03), mat("cuivre", .3, .7), (1.25 + i * .96, P_ - .63, .7), arrondi=.01)
    boite((5.86, .64, .07), bois("bois", .8), (3.65, P_ - .32, .92), arrondi=.02)
    o = [boite((2.3, .08, 1.42), bois("bois", 1), arrondi=.04), boite((2.1, .06, 1.22), mat("#2f3b36", .95), (0, -.03, 0), arrondi=.01), texte("Notre carte", .25, mat("creme", .9), (0, -.07, .4), ep=.004)]
    for i in range(4):
        for s in (-1, 1): o += [boite((.5 - .1 * ((i + s) % 2), .01, .035), mat("creme"), (s * .52 - .16, -.065, .12 - i * .18), arrondi=0), boite((.17, .01, .035), mat("dore"), (s * .52 + .3, -.065, .12 - i * .18), arrondi=0)]
    tourne(o, loc=(3.3, P_ - .06, 2.12))
    for z in (1.62, 2.2):
        boite((1.9, .3, .05), bois("bois", 1), (5.75, P_ - .16, z), arrondi=.01)
        for i in range(7):
            x = 4.98 + i * .26
            if (i + int(z * 10)) % 3 == 0: tour([(0, 0), (.09, 0), (.1, .04), (.1, .24), (.07, .28), (0, .28)], mat(("caramel", "brique", "sauge")[i % 3], .3), (x, P_ - .17, z + .03)); cyl(.07, .05, mat("dore", .3, .6), (x, P_ - .17, z + .33))
            elif (i + int(z * 10)) % 3 == 1:
                for k in range(3): tour([(0, 0), (.06, 0), (.085, .09), (.075, .09), (.05, .015), (0, .015)], mat(("lait", "brique", "lait")[k], .4), (x, P_ - .17, z + .03 + k * .055))
            else: boite((.17, .13, .3), mat("kraft", .9), (x, P_ - .17, z + .18), arrondi=.02); boite((.1, .01, .11), mat("espresso"), (x, P_ - .24, z + .17), arrondi=.005)
    modele(M + "Kitchen_Fridge", 1.75, (7.3, P_ - .42, 0), 0, {"*": "#a9c0b2"})
    # la réserve, dans l'angle
    mini(lambda: I.caisse(1.6, 1.1, .7), (.52, 5.75, 0), .5, 12); mini(lambda: I.caisse(1.6, 1.1, .7), (.5, 5.8, .36), .46, -8); mini(I.i_cafe_grains, (.5, 5.8, .68), .3, 20)
    # une horloge et des cadres
    tourne([cyl(.25, .07, mat("espresso", .5), rot=(90, 0, 0)), cyl(.21, .08, mat("lait", .6), rot=(90, 0, 0)), boite((.02, .09, .15), mat("espresso"), (0, 0, .06), arrondi=0), boite((.11, .09, .02), mat("brique"), (.05, 0, 0), arrondi=0)], loc=(1.45, P_ - .05, 2.35))
    for (y, z, a, b, c) in ((4.3, 2.15, .55, .72, "cuivre"), (4.98, 1.98, .46, .46, "sauge_fonce"), (5.02, 2.5, .4, .34, "brique")):
        boite((.05, a, b), bois("espresso", 1, "Z"), (.03, y, z), arrondi=.015); boite((.05, a - .1, b - .1), mat("creme", .9), (.045, y, z), arrondi=.005); cyl(a * .24, .05, mat(c, .8), (.052, y, z), (0, 90, 0), .003)
    cyl(1.45, .012, mat("#b8654c", .95), (1.5, 2.45, .006), arrondi=.003); tour([(1.18, .013), (1.18, .016), (1.26, .016), (1.26, .013)], mat("creme", .95), (1.5, 2.45, 0))
    modele(M + "Houseplant_7", 1.0, (.55, .5, 0), couleurs={"Black": "cuivre"})
def trottoir():
    random.seed(3)
    boite((RUE - L - .1, P_ + .3, .26), mat("#8d857b", .9), ((L + RUE) / 2 + .1, P_ / 2 + .05, -.23), arrondi=.02)
    for i in range(4):
        for j in range(11): boite((.55, .585, .06), mat(random.choice(["#c9c0b3", "#c2b8aa", "#cec6ba"]), .9), (L + .42 + i * .565, .2 + j * .6, -.09), arrondi=.015, seg=2)
    boite((.12, P_ + .3, .16), mat("#a59c90", .9), (RUE + .02, P_ / 2 + .05, -.12), arrondi=.03)

# ——— Les couches mobiles ———
def comptoir(rapide=False):
    x0, x1, y0, y1, h = COMPTOIR; n = 12; l = (x1 - x0) / n
    boite((x1 - x0, y1 - y0 - .06, h - .08), mat("brun", .7), ((x0 + x1) / 2, (y0 + y1) / 2, (h - .08) / 2), arrondi=.01)
    for i in range(n): boite((l - .02, .06, h - .2), bois("bois_clair" if i % 2 else "#bd8a5c", .9, "Z"), (x0 + l * (i + .5), y0, (h - .1) / 2 + .03), arrondi=.012, seg=2)
    boite((x1 - x0 + .16, y1 - y0 + .16, .08), bois("bois", .7), ((x0 + x1) / 2, (y0 + y1) / 2, h - .03), arrondi=.03); boite((x1 - x0, .07, .08), mat("espresso", .6), ((x0 + x1) / 2, y0 - .01, .04), arrondi=.01)
    top = h + .01; mini(I.p_caisse, (3.4, 4.7, top), .3); I.machine("brique", 5.55, 4.75, top, .46, True) if rapide else I.machine("sauge", 5.55, 4.75, top, .46)
    # les gobelets, un pourboire, une cloche à cookies
    for k in range(2):
        for i in range(5): tour([(.075, 0), (.08, .01), (.06, .17), (0, .17)], mat("lait" if i % 2 else "kraft", .7), (4.5 + k * .2, 4.8, top + i * .045))
    cyl(.24, .03, mat("lait", .4), (4.35, 4.55, top + .02)) if False else None
    for i in range(3): modele(T + "cookie", .2, (4.0 + .1 * (i % 2), 4.62 + .08 * i, top + .03 * i), 30 * i, selon="max")
    boite((.44, .36, .02), bois("espresso", 1), (4.05, 4.68, top), arrondi=.008)
    # les suspensions
    for x in (2.1, 3.9, 5.7): cyl(.012, .75, mat("noir"), (x, 4.75, 2.85)); tour([(0, .3), (.05, .3), (.09, .24), (.25, .02), (.27, 0), (.25, 0), (.07, .2), (0, .21)], mat("cuivre", .3, .6), (x, 4.75, 2.22)); boule(.075, mat("#ffe2a0", lueur=4), (x, 4.75, 2.27))
def table(k):
    x, y = TABLES[k]; t = modele(M + "Table_RoundSmall", .74, (0, 0, 0), couleurs={"*": bois("bois", .8)}); tourne(t, (0, 0, 0), (x, y, 0)); [setattr(o, "scale", (.78, .78, 1)) for o in t]
    if k == 0: mini(I.r_cafe_au_lait, (x - .12, y - .14, .74), .1)
    if k == 1: tour([(0, 0), (.06, 0), (.07, .1), (.03, .2), (.035, .23), (0, .23)], mat("brique", .4), (x, y, .74)); [tube([(x, y, .95), (x + dx * .5, y, 1.08), (x + dx, y + dx * .3, 1.16)], .006, mat("sauge_fonce")) or boule(.035, mat(c), (x + dx, y + dx * .3, 1.17)) for dx, c in ((-.07, "dore"), (.02, "rose"), (.08, "lait"))]
    if k == 2: tourne(groupe(I.e_article_journal), (-78, 0, 24), (x, y, .77), .16)
def chaise(k, cote):
    x, y = TABLES[k]; X, Y, r = (x, y + .62, 0) if cote == "n" else (x - .62, y, 90); modele(M + "Chair_2", .98, (X, Y, 0), r, {"*": bois("brun", .9, "Z")})
def facade():
    for a, b in ((0, 1.35), (2.75, P_)):
        n = round((b - a) / .3); boite((.16, b - a, .62), mat("sauge_fonce", .7), (L + .08, (a + b) / 2, .31), arrondi=.02); boite((.26, b - a + .02, .07), bois("bois", 1, "Y"), (L + .08, (a + b) / 2, .65), arrondi=.02)
        for i in range(n): boite((.03, (b - a) / n - .05, .4), mat("sauge", .7), (L + .17, a + (i + .5) * (b - a) / n, .32), arrondi=.012, seg=2)
    for y in (1.35, 2.75): boite((.16, .12, .95), bois("bois", 1, "Z"), (L + .08, y, .47), arrondi=.03); boule(.08, mat("dore", .3, .6), (L + .08, y, 1.0))
    boite((.75, 1.1, .025), mat("#a98a62", .98), (L + .55, 2.05, -.05), arrondi=.01)
    for y in (3.35, 4.6, 5.85): boite((.34, .85, .3), bois("bois", 1, "Y"), (L + .42, y, .1), arrondi=.03); [boule(.13 + .03 * (i % 2), mat(("sauge_fonce", "sauge", "#6d8f60")[i % 3], .8), (L + .42 + .05 * ((i % 2) * 2 - 1), y - .32 + i * .13, .32)) for i in range(6)]; [boule(.045, mat(("brique", "dore", "lait")[i % 3], .6), (L + .5, y - .3 + i * .15, .45)) for i in range(5)]
def ardoise_trottoir():
    # le chevalet, avec le plat du jour
    for s in (-1, 1): tourne([boite((.62, .05, .95), bois("bois", 1, "Z"), (0, 0, .47), arrondi=.02), boite((.5, .055, .72), mat("#2f3b36", .95), (0, -.01 * s, .5), arrondi=.01)], (s * 13, 0, 0), (0, s * -.12, 0))
def chevalet(): tourne(groupe(ardoise_trottoir) + tourne([texte("Café", .19, mat("creme", .9), (0, 0, .68), ep=.003), texte("ouvert", .15, mat("dore", .9), (0, 0, .47), ep=.003)], (13, 0, 0), (0, -.17, 0)), (0, 0, 32), (9.55, 1.15, -.06))
def reverbere(): cyl(.13, .2, mat("noir", .5), (10.15, 3.95, .04)); cyl(.045, 2.6, mat("noir", .5), (10.15, 3.95, 1.35)); tour([(0, 0), (.1, 0), (.17, .3), (.2, .32), (.05, .48), (0, .5)], mat("#ffe6b0", .3, lueur=.7), (10.15, 3.95, 2.62)); cyl(.21, .05, mat("noir", .5), (10.15, 3.95, 2.95))
def rideaux():
    boite((.05, 2.95, .05), mat("cuivre", .3, .6), (.17, 2.2, 2.86), arrondi=.02)
    for s in (-1, 1):
        for i in range(6): cyl(.075, 1.95, mat("brique", .9), (.17 + .03 * (i % 2), 2.2 + s * (1.4 - i * .1), 1.86), arrondi=.03, r2=.06)
        boite((.2, .62, .07), mat("dore", .5), (.185, 2.2 + s * 1.15, 1.55), arrondi=.03)
def am_enseigne(): tourne(groupe(I.enseigne), (0, 0, 45), (9.15, 5.95, -.06), 1.0)
def am_carte(): tourne(groupe(I.u_carte_fidelite), (0, 0, 20), (2.78, 4.5, COMPTOIR[4] + .02), .19); boite((.42, .16, .03), bois("espresso", 1), (2.78, 4.52, COMPTOIR[4] + .02), arrondi=.01)
def am_vitrine(): tourne(groupe(I.vitrine), (0, 0, 0), (1.86, 4.7, COMPTOIR[4] + .01), .46)
def ev_travaux(): tourne(groupe(I.e_travaux_rue), (0, 0, 62), (9.6, 3.6, -.06), .5)
def ev_ballons(): tourne(groupe(I.ballons), (0, 0, 40), (8.08, 2.75, .55), .62)

FIXES = dict(coque=coque, arriere=arriere, trottoir=trottoir)
COUCHES = {"comptoir": comptoir, "comptoir-rapide": lambda: comptoir(True), "facade": facade, "chevalet": chevalet, "reverbere": reverbere, "am-isolation": rideaux, "am-enseigne": am_enseigne, "am-carte_fidelite": am_carte, "am-vitrine_froide": am_vitrine, "ev-travaux_rue": ev_travaux, "ev-fete_ecole": ev_ballons,
           **{f"table{k}": (lambda k=k: table(k)) for k in range(3)}, **{f"chaise{k}{c}": (lambda k=k, c=c: chaise(k, c)) for k in range(3) for c in "no"}}
OMBRES = ["comptoir", "facade", "chevalet", "reverbere"] + [n for n in COUCHES if n[:5] in ("table", "chais")]   # celles dont l'ombre tombe sur le sol du fond
SUPPORT = {"am-carte_fidelite": comptoir, "am-vitrine_froide": comptoir, "am-enseigne": trottoir, "ev-travaux_rue": trottoir, "am-isolation": coque}


def cadre():
    q = [ecran((x, y, z)) for x in (-.25, L + .2) for y in (-.12, P_ + .25) for z in (-.35, H_ + .1)] + [ecran((x, y, z)) for x in (L, RUE + .1) for y in (-.12, P_ + .25) for z in (-.38, 3.0)]
    q = [p for p in q]; x0, x1 = min(p[0] for p in q) - MARGE, max(p[0] for p in q) + MARGE; y0, y1 = min(p[1] for p in q) - MARGE, max(p[1] for p in q) + MARGE; return x0, y0, math.ceil(x1 - x0), math.ceil(y1 - y0)
def camera(s):
    x0, y0, w, h = cadre(); ox, oy = -x0, -y0; camera_iso(s, w, h, (0, 0, 0), (ox / w, oy / h)); return w, h


def rendre(nom):
    s = reset(40); w, h = camera(s); x0, y0, *_ = cadre()
    if nom == "fond":
        for f in FIXES.values(): f()
        ombres = [o for n in OMBRES for o in groupe(COUCHES[n])]
        for o in ombres: o.visible_camera = False; o.visible_glossy = False
        zone = (0, 0, w, h)
    else:
        if nom in SUPPORT:
            for o in groupe(SUPPORT[nom]): o.is_shadow_catcher = True; o.visible_glossy = False
        marge = 45 if nom in SUPPORT else 6; q = [ecran(p) for p in points(groupe(COUCHES[nom]))]
        zone = (max(0, int(min(p[0] for p in q) - x0) - marge), max(0, int(min(p[1] for p in q) - y0) - marge), min(w, int(max(p[0] for p in q) - x0) + marge), min(h, int(max(p[1] for p in q) - y0) + marge))
    # on ne calcule que la zone utile de l'image
    r = s.render; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x = zone[0] / w, zone[2] / w; r.border_min_y, r.border_max_y = 1 - zone[3] / h, 1 - zone[1] / h
    lumieres(); im = rend(); seuil = 14 if nom in SUPPORT else 4
    if nom in SUPPORT: im.putalpha(im.getchannel("A").point(lambda v: 0 if v <= seuil else v))
    c = im.getchannel("A").point(lambda v: 255 if v > seuil else 0).getbbox(); b = [c[0] + zone[0], c[1] + zone[1], c[2] + zone[0], c[3] + zone[1]]; ecrit(im.crop(c), os.path.join(IMAGES, "salle", nom + ".webp"), 86); print(nom, b, im.size, flush=True)
    d = os.path.join(tempfile.gettempdir(), "salle-couches"); os.makedirs(d, exist_ok=True); json.dump(b, open(f"{d}/{nom}.json", "w"))


def plan():
    """Assemble src/ui/salle.json : où poser chaque couche, et où tombe un point du sol à l'écran"""
    d = os.path.join(tempfile.gettempdir(), "salle-couches"); x0, y0, w, h = cadre(); ex, ey, ez = (ecran(v) for v in ((1, 0, 0), (0, 1, 0), (0, 0, 1)))
    r = lambda v: round(v, 3)
    json.dump({"w": w, "h": h, "origin": [r(-x0), r(-y0)], "x": [r(v) for v in ex], "y": [r(v) for v in ey], "z": [r(v) for v in ez], "layers": {n: json.load(open(f"{d}/{n}.json")) for n in ["fond", *COUCHES]}, "tables": TABLES}, open(os.path.join(JEU, "src", "ui", "salle.json"), "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    a = sys.argv[1:]
    if a and a[0] == "plan": plan(); sys.exit()
    part, total = map(int, (a[0] if a else "0/1").split("/")); motif = a[1] if len(a) > 1 else "."
    for n in [n for n in ["fond", *COUCHES] if re.search(motif, n)][part::total]: rendre(n)

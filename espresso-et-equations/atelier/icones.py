"""Les petits objets du jeu, rendus un par un : articles, ingrédients, améliorations, évènements, pictogrammes.
   MODELES=dossier python icones.py [part/total] [motif]      → images/objets/<nom>.webp"""
import re
from outils import *

TAILLE = 256
P = "tiny-treats-baked-goods-set/"; K = "food-kit/"; H = "lowpoly-house-interior-pack/"


# ——— Pièces communes ———
def gobelet(h=1.5, r=.52, manchon="kraft", boisson="cafe", x=0, y=0, coque="lait", niveau=.9):
    """Un gobelet en carton ouvert, avec son manchon et la boisson visible"""
    b = r * .74; e = .035; l = (x, y, 0); ra = lambda t: b + (r - b) * t
    tour([(0, .03), (b - .02, .03), (b, 0), (b + .01, .03), (r, h - .04), (r + .045, h - .02), (r + .05, h + .02), (r + .01, h + .045), (r - e, h), (ra(niveau) - e - .005, h * niveau - .02)], mat(coque, .6), l)
    if manchon: tour([(ra(.28) + .012, h * .28), (ra(.28) + .045, h * .3), (ra(.7) + .045, h * .68), (ra(.7) + .012, h * .7)], mat(manchon, .8), l)
    if boisson: tour([(0, h * niveau), (ra(niveau) - e, h * niveau - .005), (ra(niveau) - e + .005, h * niveau - .04)], mat(boisson, .25), l)
    return h * niveau, ra(niveau) - e
def coeur(k=1.):
    """Un cœur aux creux arrondis, pour que le biseau ne fasse pas de pointe"""
    pts = [(math.sin(t) ** 3, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16) for t in [2 * math.pi * (i + .5) / 44 for i in range(44)]]
    return [(k * x, k * (max(y, -.93) if abs(x) < .08 else y)) for x, y in pts]
def etoile(k=1., creux=.52, n=5):
    return [(k * (1 if i % 2 == 0 else creux) * math.sin(math.pi * i / n), k * (1 if i % 2 == 0 else creux) * math.cos(math.pi * i / n)) for i in range(2 * n)]
def fleche(k=1., haut=True):
    s = 1 if haut else -1
    return [(k * x, k * s * y) for x, y in ((0, 1), (.75, .15), (.32, .15), (.32, -1), (-.32, -1), (-.32, .15), (-.75, .15))]
def mousse(z, r, m="lait", tours=3):
    """De la crème fouettée, en spirale"""
    pts = []
    for i in range(tours * 14 + 1):
        t = i / (tours * 14); a = t * tours * 2 * math.pi; q = r * (1 - t) * .72; pts.append((q * math.cos(a), q * math.sin(a), z + t * r * 1.25))
    tube(pts, r * .3, mat(m, .5)); boule(r * .72, mat(m, .5), (0, 0, z), (1, 1, .55))
def caisse(l=1.8, p=1.2, h=.62, c="bois_clair"):
    m = bois(c, 1.1); e = .06
    for z in (h * .27, h * .76):
        for y in (-p / 2, p / 2): boite((l, e, h * .4), m, (0, y, z), arrondi=.02)
        for x in (-l / 2, l / 2): boite((e, p, h * .4), bois(c, 1.1, "Y"), (x, 0, z), arrondi=.02)
    boite((l, p, .05), m, (0, 0, .04), arrondi=.01)
    for x in (-l / 2 + .07, l / 2 - .07):
        for y in (-p / 2 + .07, p / 2 - .07): boite((.09, .09, h), bois(c, 1, "Z"), (x, y, h / 2), arrondi=.015)
def piece(loc=(0, 0, 0), rot=(0, 0, 0), r=.6, signe="€", c="dore"):
    o = [cyl(r, r * .24, mat(c, .32, .55), arrondi=.04), tour([(r * .8, 0), (r * .8, .02), (r * .86, .035), (r * .92, .02), (r * .92, 0)], mat("cuivre" if c == "dore" else c, .35, .6), (0, 0, r * .12))]
    if signe: o.append(texte(signe, r * 1.15, mat("cuivre", .35, .5), (0, 0, r * .12), (0, 0, 0), .03))
    return tourne(o, rot, loc)
def machine(c="sauge", x=0, y=0, z=0, ech=1., deux=False):
    """La machine à expresso du comptoir ; deux=True : le grand modèle rapide, à deux groupes"""
    o = []; L = 2.5 if deux else 1.7; m, inox, noir = mat(c, .35), mat("#d8d4cc", .25, .8), mat("noir", .5)
    o += [boite((L, 1.15, .2), inox, (0, 0, .16), arrondi=.06), boite((L, .55, 1.25), m, (0, .3, .85), arrondi=.12), boite((L + .06, 1.15, .52), m, (0, 0, 1.52), arrondi=.16), boite((L - .2, .95, .05), inox, (0, 0, 1.8), arrondi=.02)]
    o += [boite((L - .3, .72, .04), noir, (0, -.12, .275), arrondi=.01)]
    for s in (-1, 1):
        for t in (-1, 1): o.append(cyl(.07, .1, noir, (s * (L / 2 - .16), t * .42, .04)))
        o.append(tube([(s * (L / 2 + .02), -.42, 1.35), (s * (L / 2 + .08), -.55, 1.0), (s * (L / 2 + .1), -.62, .62)], .03, inox))
    for gx in ((-.62, .62) if deux else (0,)):
        o += [cyl(.2, .22, inox, (gx, -.32, 1.2)), cyl(.22, .1, noir, (gx, -.32, 1.06)), cyl(.055, .55, noir, (gx, -.72, 1.06), (90, 0, 0)), cyl(.05, .12, inox, (gx, -.32, .96))]
        o += [tour([(0, .02), (.13, .02), (.19, .26), (.17, .26), (.12, .06)], mat("lait", .4), (gx, -.32, .3)), cyl(.15, .02, mat("cafe", .3), (gx, -.32, .5))]
    o += [cyl(.13, .05, mat("lait", .4), (-L / 2 + .3, -.59, 1.53), (90, 0, 0)), boite((.02, .02, .1), mat("brique"), (-L / 2 + .3, -.625, 1.56), (0, 25, 0), 0)]
    for i in range(3): o.append(cyl(.05, .05, mat(("dore", "lait", "brique")[i], .4), (L / 2 - .28 - i * .16, -.59, 1.53), (90, 0, 0)))
    for i in range(5 if deux else 3): o.append(tour([(0, 0), (.13, 0), (.18, .24), (.16, .24), (.11, .03)], mat(("lait", "creme_cafe", "lait")[i % 3], .4), (-L / 2 + .4 + i * .4, .1, 1.82)))
    return tourne(o, (0, 0, 0), (x, y, z), ech)
def bus(c="dore"):
    o = [boite((2.6, 1.05, 1.0), mat(c, .35), (0, 0, .82), arrondi=.16), boite((2.62, 1.06, .1), mat("lait"), (0, 0, .62), arrondi=.02), boite((2.3, .9, .1), mat("lait"), (0, 0, 1.36), arrondi=.05)]
    for i in range(4): o += [boite((.44, .04, .38), mat("bleu_clair", .15), (-.95 + i * .55, -.52, 1.0), arrondi=.05)]
    o += [boite((.04, .85, .5), mat("bleu_clair", .15), (1.3, 0, .98), arrondi=.05), boite((.04, .5, .1), mat("noir"), (1.31, 0, .5), arrondi=.02)]
    for x in (-.8, .8):
        for y in (-.48, .48): o += [cyl(.25, .16, mat("noir", .8), (x, y, .27), (90, 0, 0)), cyl(.12, .18, mat("gris", .3, .6), (x, y, .27), (90, 0, 0))]
    for y in (-.34, .34): o.append(cyl(.08, .04, mat("jaune", lueur=1.2), (1.31, y, .62), (0, 90, 0)))
    return o
def ampoule(z=0, k=1.):
    tour([(0, 1.95 * k), (.3 * k, 1.9 * k), (.55 * k, 1.65 * k), (.62 * k, 1.35 * k), (.5 * k, 1.02 * k), (.3 * k, .74 * k), (.27 * k, .6 * k), (0, .6 * k)], mat("jaune", .2, lueur=.55), (0, 0, z))
    for i in range(3): cyl((.28 - .02 * i) * k, .12 * k, mat("gris", .3, .7), (0, 0, z + (.52 - i * .12) * k), arrondi=.05)
    cyl(.1 * k, .1 * k, mat("noir"), (0, 0, z + .15 * k))
def parapluie(c="brique"):
    n = 8
    for i in range(n):
        a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n; bm = bmesh.new(); lignes = []
        for j in range(9):
            t = j / 8; r = 1.15 * math.sin(t * 1.45) / math.sin(1.45); z = 1.55 + .62 * math.cos(t * 1.45); lig = []
            for k in range(7):
                u = k / 6; a = a0 + (a1 - a0) * u; f = 1 - .1 * math.sin(math.pi * u) * t; lig.append(bm.verts.new((r * f * math.cos(a), r * f * math.sin(a), z)))
            lignes.append(lig)
        for A, B in zip(lignes, lignes[1:]):
            for k in range(6):
                try: bm.faces.new([A[k], A[k + 1], B[k + 1], B[k]])
                except ValueError: pass
        me = bpy.data.meshes.new("p"); bm.to_mesh(me); bm.free(); objet("p", me, mat(c if i % 2 else "lait", .6)).modifiers.new("e", "SOLIDIFY").thickness = .02
    tube([(0, 0, 2.3), (0, 0, 1.2), (0, 0, .35), (0, 0, .1), (.16, 0, .02), (.3, 0, .16)], .035, bois("bois", 1, "Z"))
def feuille(l=1.5, h=2., c="lait", ep=.04, z=0): return boite((l, ep, h), mat(c, .8), (0, 0, z + h / 2), arrondi=.015)
def etiquette(t, c="brique", loc=(0, 0, 0), k=1.):
    o = [plaque([(-.7 * k, -.36 * k), (.55 * k, -.36 * k), (.9 * k, 0), (.55 * k, .36 * k), (-.7 * k, .36 * k)], .06, mat(c, .5), rot=(90, 0, 0)), texte(t, .48 * k, mat("lait"), (-.08 * k, -.05, 0))]
    return tourne(o, (0, -8, 0), loc)


# ——— Articles de la carte ———
def r_espresso(): z, r = gobelet(1.05, .46, "sauge", "cafe"); tour([(r * .55, 0), (r * .62, .012), (r * .95, .012), (r * .97, 0)], mat("creme_cafe", .4), (0, 0, z))
def r_cafe_au_lait():
    z, r = gobelet(1.5, .58, "cuivre", "#c08a57"); plaque(coeur(.4), .012, mat("lait", .5), (0, -.02, z + .012), (0, 0, 0), .008)
def r_the():
    z, r = gobelet(1.5, .56, "sauge_clair", "#c4762b"); tube([(r - .05, -.05, z), (r + .06, -.1, z + .22), (r + .13, -.16, z - .1), (r + .14, -.2, z - .42)], .012, mat("lait"))
    boite((.04, .27, .3), mat("sauge", .7), (r + .14, -.22, z - .56), (0, 4, -14), .01); tube([(-.1, .1, z + .02), (-.02, .06, z + .5), (.05, .1, z + .7)], .001, mat("lait"))
def r_chocolat_chaud():
    z, r = gobelet(1.45, .6, "brique", "chocolat")
    for i, (x, y) in enumerate(((-.18, -.1), (.16, -.16), (.02, .16), (.26, .12), (-.24, .18))): boite((.19, .19, .17), mat(("lait", "rose")[i % 3 == 1], .6), (x, y, z + .05), (12 * i, 8, 25 * i), .05)
def r_croissant(): modele(P + "croissant", 2, rot=20, selon="max")
def r_cookie(): tourne(modele(P + "cookie", 1.8, selon="max"), (38, 0, 12))
def r_latte_caramel():
    z, r = gobelet(2.0, .58, "caramel", "lait"); boule(r * .98, mat("lait", .6), (0, 0, z), (1, 1, .42))
    for k in range(3): tube([(-r * .75, -.28 + k * .28, z + .17), (-.2, -.16 + k * .24, z + .27), (.12, -.36 + k * .28, z + .26), (r * .75, -.22 + k * .26, z + .15)], .035, mat("caramel", .2))
def r_jus_orange():
    h, r = 1.7, .54; b = .4
    tour([(0, 0), (b, 0), (r, h), (r + .05, h + .02), (r - .03, h + .02), (b - .04, .05), (0, .05)], mat("blanc", .05, alpha=.13)); tour([(0, .08), (b - .03, .08), (r - .07, h * .8), (0, h * .8)], mat("orange", .3, lueur=.25))
    tube([(-.12, .1, .3), (-.2, .15, 1.6), (-.27, .18, 2.0), (-.5, .22, 2.25)], .055, mat("brique", .5))
    o = [cyl(.36, .09, mat("orange", .5)), cyl(.31, .1, mat("#ffd9a0", .5))] + [plaque([(.03, .03), (.26, .09), (.2, .2), (.09, .26)], .02, mat("orange", .4), (0, 0, .05), (0, 0, 60 * i), .005) for i in range(6)]
    tourne(o, (90, 0, -10), (.42, -.1, h + .12))
def r_muffin(): modele(P + "muffin", 1.8)
def r_chocolat_viennois():
    z, r = gobelet(1.6, .58, "chocolat", "chocolat"); mousse(z + .06, r * .98)
    random.seed(4)
    for _ in range(26):
        a = random.random() * 6.28; t = random.random(); q = r * .85 * (1 - t * .9); boite((.05, .05, .09), mat("chocolat"), (q * math.cos(a), q * math.sin(a), z + .3 + t * .55), (random.random() * 90, 30, random.random() * 90), .01)
def r_croque_fromage():
    tourne(modele(P + "bread_slice", 1.6, selon="max"), (-90, 0, 0), (0, -.8, .2))
    boite((1.42, 1.42, .1), mat("jaune", .4), (0, 0, .42), (0, 0, 4), .04)
    for x in (-.45, .1, .5): boite((.2, .06, .3), mat("jaune", .4), (x, -.72, .3), arrondi=.03)
    tourne(modele(P + "bread_slice", 1.6, selon="max"), (-90, 0, 14), (.2, -.78, .66))

# ——— Ingrédients ———
def grain(loc, rot, k=1.):
    o = [boule(.2 * k, mat("#5a3420", .4), ech=(1, .68, .55)), tube([(-.17 * k, 0, .09 * k), (-.06 * k, .02 * k, .112 * k), (.06 * k, -.02 * k, .112 * k), (.17 * k, 0, .09 * k)], .014 * k, mat("espresso"))]; return tourne(o, rot, loc)
def i_cafe_grains():
    boite((1.25, .72, 1.5), mat("kraft", .85), (0, 0, .75), arrondi=.12); boite((1.2, .34, .34), mat("kraft", .85), (0, 0, 1.6), arrondi=.1); boite((1.22, .38, .1), mat("espresso", .7), (0, 0, 1.72), arrondi=.03)
    boite((.86, .03, .72), mat("espresso", .8), (0, -.365, .78), arrondi=.04); tourne(grain((0, 0, 0), (0, 0, 0), 1.35), (90, 0, 0), (0, -.38, .8)); tourne(grain((0, 0, 0), (0, 0, 0), .01), (0, 0, 0))
    for i, (x, y) in enumerate(((-.75, -.55), (-.35, -.72), (.1, -.62), (.55, -.75), (.85, -.45))): grain((x, y, .11), (0, 0, 50 * i), .95)
def i_lait():
    m = mat("lait", .35); boite((1.3, .85, 1.45), m, (0, 0, .73), arrondi=.18); tour([(.4, 0), (.2, .3), (.2, .45), (0, .45)], m, (-.2, 0, 1.4)); cyl(.25, .2, mat("bleu", .4), (-.2, 0, 1.93))
    tube([(.0, 0, 1.62), (.35, 0, 1.75), (.62, 0, 1.5), (.62, 0, 1.0)], .1, m); boite((.95, .03, .7), mat("bleu", .6), (-.02, -.425, .7), arrondi=.04); texte("LAIT", .33, mat("lait"), (-.02, -.45, .78)); texte("5 L", .2, mat("lait"), (-.02, -.45, .5))
def i_the_sachets():
    boite((1.6, .9, .8), mat("sauge", .7), (0, 0, .4), arrondi=.05); boite((1.62, .06, .5), mat("sauge", .7), (0, .47, 1.0), (-14, 0, 0), .02); texte("THÉ", .42, mat("lait"), (0, -.465, .4))
    for i in range(5): boite((1.3, .05, .5), mat("creme", .8), (0, -.3 + i * .15, .72), arrondi=.02); boite((.24, .03, .2), mat(("brique", "dore", "sauge_clair")[i % 3], .7), (-.4 + .2 * i, -.32 + i * .15, 1.02), arrondi=.02)
def i_chocolat_poudre():
    cyl(.66, 1.5, mat("brique_fonce", .4), (0, 0, .75)); cyl(.7, .14, mat("dore", .3, .6), (0, 0, 1.52)); cyl(.672, .72, mat("creme", .7), (0, 0, .75), arrondi=.01); texte("CACAO", .29, mat("chocolat"), (0, -.7, .78))
    boule(.55, mat("chocolat", .95), (.75, -.62, 0), (1, .75, .42)); tourne([cyl(.03, .8, mat("gris", .3, .8), (0, 0, .4)), boule(.17, mat("gris", .3, .8), (0, 0, 0), (1, 1, .5))], (0, 50, 0), (.8, -.62, .2))
def i_sirop_caramel():
    tour([(0, 0), (.44, 0), (.48, .06), (.48, 1.2), (.4, 1.42), (.18, 1.62), (.17, 1.85), (0, 1.85)], mat("caramel", .15)); cyl(.485, .62, mat("creme", .7), (0, 0, .72), arrondi=.01); texte("caramel", .2, mat("brique_fonce"), (0, -.5, .72))
    cyl(.2, .16, mat("noir"), (0, 0, 1.9)); cyl(.05, .3, mat("gris", .3, .7), (0, 0, 2.1)); boite((.5, .16, .12), mat("noir"), (.12, 0, 2.28), arrondi=.05)
def i_creme_fouettee():
    boite((.95, .95, 1.4), mat("lait", .5), (0, 0, .7), arrondi=.05); plaque([(-.47, 0), (.47, 0), (0, .5)], .9, mat("lait", .5), (0, 0, 1.38), (90, 0, 0), .02); boite((.95, .06, .24), mat("rose", .5), (0, 0, 1.92), arrondi=.02)
    boite((.96, .96, .55), mat("rose", .5), (0, 0, .4), arrondi=.05); texte("CRÈME", .26, mat("brique_fonce"), (0, -.49, .95)); tourne([boule(.001, mat("lait"))], (0, 0, 0)); mo = len(bpy.data.objects); avant = set(bpy.data.objects); mousse(.18, .42); tourne([o for o in bpy.data.objects if o not in avant], (0, 0, 0), (.85, -.5, 0))
def i_oranges():
    caisse(1.9, 1.35, .62)
    for i, (x, y, z) in enumerate(((-.6, -.35, .55), (0, -.38, .58), (.6, -.35, .55), (-.6, .3, .55), (0, .3, .58), (.6, .3, .55), (-.3, -.02, .95), (.32, 0, .95))): boule(.32, mat("orange", .55), (x, y, z)); cyl(.035, .04, mat("sauge_fonce"), (x + .03, y - .05, z + .31))
def i_gobelets():
    for j, (x, n) in enumerate(((-.5, 6), (.5, 4))):
        for i in range(n): tour([(.4, 0), (.41, .02), (.31, .9), (.29, .93), (0, .93)], mat("lait" if (i + j) % 2 else "kraft", .7), (x, 0, i * .2)); tour([(.39, .0), (.44, .02), (.43, .06), (.39, .05)], mat("lait", .6), (x, 0, i * .2))
def i_croissants():
    boite((2.1, 1.35, .1), bois("bois", 1), (0, 0, .05), arrondi=.05)
    for x, y, r in ((-.55, -.3, 10), (.5, -.32, -14), (-.5, .35, 18), (.52, .33, 6)): modele(P + "croissant", 1.0, (x, y, .1), r, selon="max")
    modele(P + "croissant", 1.0, (0, 0, .45), 28, selon="max")
def i_cookies():
    tour([(0, 0), (.72, 0), (.98, .1), (1.0, .13), (.72, .05), (0, .05)], mat("bleu_clair", .4))
    for i, (x, y, z, r) in enumerate(((-.42, .1, .06, 0), (.4, .18, .06, 40), (0, -.38, .06, 70), (-.1, .12, .27, 20), (.12, -.1, .48, 110))): modele(P + "cookie", .92, (x, y, z), r, selon="max")
def i_muffins():
    boite((1.95, 1.3, .32), mat("rose", .7), (0, 0, .16), arrondi=.05)
    for x in (-.62, 0, .62):
        for y in (-.3, .3): modele(P + "muffin", .78, (x, y, .16), 40 * x)
def i_pain_de_mie(): modele(P + "bread_half", 1.45, rot=20); modele(P + "bread_slice", 1.35, (-.95, -.62, 0), 14)
def i_fromage():
    plaque([(-1, -.55), (1, -.2), (1, .2), (-1, .55)], .7, mat("jaune", .4), (0, .15, .42), (0, 0, 0), .06)
    for x, y, r in ((-.55, -.38, .13), (.1, -.27, .1), (.55, -.17, .07)): boule(r, mat("#d99f35", .5), (x, y, .45 + .1 * math.sin(9 * x)), (1, .5, 1))
    for i in range(3): boite((.9, .9, .05), mat("jaune", .4), (.35 + .06 * i, -.85, .03 + i * .055), (0, 0, 8 * i - 6), .02)

# ——— Améliorations ———
def u_isolation():
    boite((1.9, .12, 1.9), bois("bois", 1), (0, .1, 1.05), arrondi=.03); boite((1.6, .1, 1.6), mat("bleu_clair", .15, lueur=.25), (0, .05, 1.05), arrondi=.01)
    for t in ((.07, .1, 1.6), (1.6, .1, .07)): boite(t, bois("bois", 1), (0, 0, 1.05), arrondi=.01)
    tube([(-1.25, -.12, 2.15), (0, -.12, 2.15), (1.25, -.12, 2.15)], .045, mat("dore", .3, .6))
    for s in (-1, 1):
        for i in range(5): cyl(.105, 1.95, mat("brique", .85), (s * (1.12 - i * .13), -.12 + .04 * (i % 2), 1.14), arrondi=.05, r2=.08)
        cyl(.34, .1, mat("dore", .5), (s * .87, -.12, .85))
def enseigne():
    o = [boite((.12, .12, 2.6), bois("espresso", 1, "Z"), (-.95, 0, 1.3), arrondi=.03), boite((1.75, .09, .09), mat("noir", .4), (-.1, 0, 2.35), arrondi=.03), cyl(.72, .16, mat("espresso", .5), (.05, 0, 1.45), (90, 0, 0)), tour([(.66, -.1), (.74, -.1), (.76, 0), (.74, .1), (.66, .1)], mat("dore", .3, .5, lueur=.35), (.05, 0, 1.45), (90, 0, 0))]
    for x in (-.35, .45): o.append(cyl(.018, .3, mat("noir"), (x, 0, 2.2)))
    o += tourne([tour([(0, 0), (.3, .02), (.38, .38), (.33, .38), (.26, .08), (0, .06)], mat("jaune", .4, lueur=1.1)), tube([(.36, 0, .3), (.56, 0, .3), (.54, 0, .1), (.31, 0, .1)], .04, mat("jaune", .4, lueur=1.1))], (0, 0, 0), (.02, -.14, 1.12), .95)
    for x in (-.12, .1): o.append(tube([(x, -.14, 1.58), (x + .06, -.14, 1.68), (x - .04, -.14, 1.78), (x + .03, -.14, 1.9)], .025, mat("jaune", lueur=1.1)))
    return o
def u_enseigne(): enseigne()
def u_carte_fidelite():
    o = [boite((2.2, .06, 1.35), mat("creme", .7), arrondi=.03), boite((2.2, .07, .34), mat("sauge", .6), (0, 0, .5), arrondi=.03), texte("fidélité", .27, mat("lait"), (0, -.05, .5))]
    for i in range(10):
        x, z = -.8 + (i % 5) * .4, .1 - (i // 5) * .42; o.append(tour([(.13, 0), (.13, .02), (.16, .02), (.16, 0)], mat("cuivre", .5), (x, -.03, z), (90, 0, 0)))
        if i < 7: o.append(plaque(coeur(.105), .02, mat("brique", .5), (x, -.05, z), (90, 0, 0), .006))
    tourne(o, (-24, -10, 0), (0, 0, .9))
def vitrine(produits=True):
    o = [boite((2.3, 1.1, .5), mat("sauge_fonce", .5), (0, 0, .25), arrondi=.05), boite((2.3, 1.1, .08), mat("lait", .4), (0, 0, .54), arrondi=.02), boite((2.3, 1.1, .1), mat("sauge_fonce", .5), (0, 0, 1.85), arrondi=.04), boite((2.2, .05, 1.3), mat("lait", .5), (0, .52, 1.2), arrondi=.01), boite((2.15, .8, .035), mat("bleu_clair", .1, verre=True), (0, .1, 1.18), arrondi=.005), boite((2.1, .08, .04), mat("lait", lueur=2.5), (0, -.4, 1.78), arrondi=.01)]
    for x in (-1.12, 1.12):
        for y in (-.51, .51): o.append(boite((.06, .06, 1.3), mat("dore", .3, .6), (x, y, 1.2), arrondi=.01))
    o += [boite((2.2, .02, 1.22), mat("bleu_clair", .05, verre=True, alpha=.1), (0, -.53, 1.19), arrondi=0)]
    if produits:
        for i, (n, x, z) in enumerate((("croissant", -.75, .58), ("muffin", -.1, .58), ("cake_strawberry", .65, .58), ("cookie", -.75, 1.2), ("donut_pink", -.1, 1.2), ("cupcake", .6, 1.2))): o += modele(P + n, .56, (x, -.05, z), 20, selon="max")
    return o
def u_vitrine_froide(): vitrine()
def u_machine_rapide(): machine("brique", deux=True)
def u_terrasse():
    tour([(0, 0), (.42, 0), (.42, .05), (.08, .12), (.05, .2), (.05, 1.0), (0, 1.0)], mat("noir", .4)); cyl(.8, .08, mat("lait", .3), (0, 0, 1.02)); cyl(.04, 2.3, bois("bois_clair", 1, "Z"), (0, 0, 2.1))
    tour([(0, 3.5), (.1, 3.47), (.8, 3.2), (1.42, 2.75), (1.4, 2.7), (.7, 3.1), (0, 3.38)], mat("brique", .8), seg=8); tour([(1.42, 2.75), (1.43, 2.55), (1.4, 2.55), (1.4, 2.74)], mat("creme", .8), seg=8); boule(.07, mat("dore", .3, .6), (0, 0, 3.55)); tour([(0, 0), (.13, 0), (.17, .22), (.14, .22), (0, .05)], mat("sauge", .4), (.35, -.3, 1.06))
def u_grande_salle():
    # une petite maison, et son aile qui se déploie
    def maison(x, l, h, c, t_): boite((l, 1.3, h), mat(c, .8), (x, 0, h / 2), arrondi=.03); boite((l + .2, 1.5, .16), mat(t_, .6), (x, 0, h + .06), arrondi=.05)
    maison(-.75, 1.25, 1.7, "creme", "brun"); maison(.62, 1.45, 1.25, "bois_clair", "sauge_fonce"); boite((.42, .06, .85), mat("sauge", .6), (-.95, -.66, .43), arrondi=.03); boite((.45, .06, .45), mat("bleu_clair", .2, lueur=.3), (-.45, -.66, .95), arrondi=.02)
    for x in (.25, .95): boite((.5, .06, .6), mat("bleu_clair", .2, lueur=.3), (x, -.66, .65), arrondi=.02)
    tourne([plaque(fleche(.5), .16, mat("dore", .3, .4), rot=(90, 0, 0), arrondi=.05)], (0, 90, 0), (.95, -.7, 1.95))

# ——— Évènements ———
def nuage(x, z, k=1., c="#dfe6ea", y=0):
    for dx, dz, r in ((-.6, 0, .42), (0, .18, .58), (.58, .02, .44), (-.1, -.12, .5), (.3, -.14, .42)): boule(r * k, mat(c, .9), (x + dx * k, y, z + dz * k), (1, .8, .85))
def e_grand_soleil():
    boule(.72, mat("dore", .5, lueur=.25), (0, 0, 1.2))
    for i in range(12): a = math.pi * i / 6; plaque([(-.13, 0), (.13, 0), (0, .36)], .1, mat("orange", .5, lueur=.15), (.88 * math.sin(a), 0, 1.2 + .88 * math.cos(a)), (90, math.degrees(a), 0), .03)
    for s in (-1, 1): plaque([(-.23, .1), (.23, .1), (.18, -.12), (0, -.17), (-.18, -.12)], .05, mat("espresso", .15), (s * .29, -.72, 1.3), (90, 0, 0), .03)
    tube([(-.12, -.76, 1.34), (.12, -.76, 1.34)], .03, mat("espresso")); tube([(-.28, -.64, .98), (0, -.74, .86), (.28, -.64, .98)], .035, mat("brique_fonce"))
def e_pluie():
    parapluie(); nuage(.35, 2.75, .8, "#aebbc4", .5); random.seed(2)
    for i in range(9): x = -1.1 + i * .28; tour([(0, 0), (.055, .05), (.05, .1), (0, .26)], mat("bleu", .2), (x, -.75, 1.2 + random.random() * .9 - (abs(x) < .9) * 1.1))
def e_coup_de_froid():
    tour([(0, 0), (.36, .1), (.42, .36), (.3, .6), (.2, .72), (.2, 2.1), (.12, 2.22), (0, 2.24)], mat("lait", .3), (-.35, 0, .05)); boule(.27, mat("bleu", .3), (-.35, -.2, .42)); cyl(.075, .55, mat("bleu", .3), (-.35, -.19, .85))
    for i in range(5): boite((.13, .03, .03), mat("espresso"), (-.27, -.2, 1.05 + i * .22), arrondi=0)
    o = []
    for i in range(6):
        o.append(tourne([boite((.08, .08, 1.0), mat("bleu_clair", .3), (0, 0, .5), arrondi=.03), boite((.07, .07, .36), mat("bleu_clair", .3), (.12, 0, .74), (0, 50, 0), .03), boite((.07, .07, .36), mat("bleu_clair", .3), (-.12, 0, .74), (0, -50, 0), .03)], (0, 60 * i, 0)))
    tourne([x for l in o for x in l], (0, 0, 0), (.72, 0, 1.35), .72)
def e_groupe_touristes(): bus("dore"); boite((.5, .3, .36), mat("brique"), (-.5, 0, 1.6), arrondi=.06); boite((.42, .3, .28), mat("sauge"), (.1, 0, 1.56), arrondi=.06); tour([(0, 0), (.34, 0), (.35, .03), (.2, .05), (.18, .2), (0, .24)], mat("bois_clair"), (.65, 0, 1.42))
def ballons():
    for i, (x, z, c) in enumerate(((-.62, 1.75, "brique"), (.02, 2.1, "dore"), (.62, 1.7, "sauge"))): boule(.4, mat(c, .25), (x, 0, z), (1, 1, 1.18)); tour([(.07, 0), (0, .1)], mat(c), (x, 0, z - .52)); tube([(x, 0, z - .5), (x * .5, 0, 1.0), (0, 0, .4)], .014, mat("espresso"))
def e_fete_ecole(): ballons(); modele(P + "cupcake", .85, (0, -.1, 0))
def cone(x, y=0, k=1.):
    tour([(0, 1.1 * k), (.08 * k, 1.1 * k), (.36 * k, .1 * k), (0, .1 * k)], mat("orange", .5), (x, y, 0)); tour([(.171 * k, .8 * k), (.19 * k, .8 * k), (.27 * k, .5 * k), (.25 * k, .5 * k)], mat("lait"), (x, y, 0)); boite((.85 * k, .85 * k, .1 * k), mat("orange", .6), (x, y, .05 * k), arrondi=.03)
def e_travaux_rue():
    for x in (-.95, .95): boite((.1, .5, .08), mat("noir"), (x, .3, .04), arrondi=.02); boite((.1, .1, 1.6), mat("gris", .4, .4), (x, .3, .8), arrondi=.02)
    for z in (1.35, .85):
        boite((2.3, .08, .32), mat("lait", .5), (0, .25, z), arrondi=.02)
        for i in range(5): plaque([(-.14, -.16), (.08, -.16), (.24, .16), (.02, .16)], .02, mat("brique", .5), (-.95 + i * .46, .2, z), (90, 0, 0), 0)
    for x in (-.95, .95): boule(.12, mat("dore", lueur=.8), (x, .3, 1.72))
    cone(.45, -.6, .85); cone(-.55, -.5, .7)
def e_greve_transports():
    bus("bleu"); tourne([boite((.08, .08, 1.0), bois("bois", 1, "Z"), (0, 0, .4)), boite((1.35, .07, .6), mat("lait", .7), (0, 0, 1.1), arrondi=.03), texte("GRÈVE", .33, mat("brique"), (0, -.05, 1.1))], (0, 6, 0), (-.15, -.9, 0))
def e_article_journal():
    o = [boite((1.9, .1, 2.3), mat("creme", .9), arrondi=.02), texte("LE MATIN", .32, mat("espresso"), (0, -.06, .92)), boite((1.6, .02, .03), mat("espresso"), (0, -.055, .7), arrondi=0), boite((.95, .02, .8), mat("cuivre", .8), (-.32, -.055, .2), arrondi=.01)]
    for i in range(6): o.append(boite((.5, .02, .055), mat("gris"), (.52, -.055, .55 - i * .14), arrondi=0))
    for i in range(4): o.append(boite((1.6 - .4 * (i == 3), .02, .055), mat("gris"), (-.2 * (i == 3), -.055, -.4 - i * .16), arrondi=0))
    o += tourne([tour([(0, 0), (.22, .02), (.28, .32), (.24, .32), (.19, .06)], mat("lait")), tour([(0, .27), (.24, .28)], mat("cafe"))], (0, 0, 0), (-.32, -.1, .02))
    tourne(o, (-18, -8, 0), (0, 0, 1.15)); tourne([plaque(etoile(.42), .1, mat("dore", .3, .4), rot=(90, 0, 0), arrondi=.04)], (0, 12, 0), (.85, -.55, 2.05))
def e_cafe_plus_cher(): i_cafe_grains(); tourne([plaque(fleche(.62), .16, mat("brique", .4), rot=(90, 0, 0), arrondi=.05)], (0, 0, 0), (1.08, -.1, 1.45))
def e_penurie_lait():
    caisse(2.0, 1.3, .8, "bleu"); m = mat("lait", .35); tourne([tour([(0, 0), (.26, 0), (.28, .05), (.28, .7), (.13, .95), (.13, 1.12), (.16, 1.13), (.16, 1.18), (.1, 1.18)], mat("bleu_clair", .1, verre=True)), tour([(0, .03), (.25, .04), (.25, .16), (0, .16)], m)], (0, 0, 0), (-.5, 0, .08), 1.15)
    tourne([cyl(.42, .1, mat("brique", .5), rot=(90, 0, 0)), boite((.5, .14, .12), mat("lait"), (0, 0, 0), arrondi=.02)], (0, 0, 0), (.62, -.72, .55))
def e_promo_fournisseur(): cyl(.66, 1.5, mat("brique_fonce", .4), (0, 0, .75)); cyl(.7, .14, mat("dore", .3, .6), (0, 0, 1.52)); cyl(.672, .72, mat("creme", .7), (0, 0, .75), arrondi=.01); texte("CACAO", .29, mat("chocolat"), (0, -.7, .78)); etiquette("-25 %", "sauge_fonce", (.62, -.85, 1.35), .85)
def cle(loc, rot, k=1.):
    m = mat("gris", .3, .8); pts = [(-.16, -1), (.16, -1), (.13, .5), (.4, .68), (.42, 1.05), (.18, 1.25), (.18, .88), (-.18, .88), (-.18, 1.25), (-.42, 1.05), (-.4, .68), (-.13, .5)]; return tourne([plaque(pts, .14, m, rot=(90, 0, 0), arrondi=.04)], rot, loc, k)
def e_panne_machine(): machine("sauge"); cle((.75, -1.0, .85), (0, 35, 0), .75); nuage(-.35, 2.5, .42, "#9a948c")
def e_facture_energie(): ampoule(); plaque([(.1, 1), (-.45, -.1), (-.05, -.1), (-.18, -.95), (.45, .22), (.05, .22), (.3, 1)], .14, mat("dore", .3, .3), (.85, -.3, 1.1), (90, 0, 0), .04)
def e_cafe_en_face():
    boite((2.3, .9, 1.6), mat("bleu_clair", .8), (0, .3, .8), arrondi=.03); [boite((.33, .62, .1), mat("brique" if i % 2 else "lait", .7), (-.99 + i * .33, -.36, 1.38), (24, 0, 0), .03) for i in range(7)]
    boite((1.9, .1, .42), mat("espresso", .6), (0, -.18, 1.85), arrondi=.04); texte("CHEZ HUGO", .24, mat("dore", .4), (0, -.25, 1.85)); boite((.5, .08, .95), mat("brun"), (-.55, -.17, .48), arrondi=.02); boite((.9, .06, .6), mat("#ffe2a0", .3, lueur=.5), (.45, -.17, .7), arrondi=.02); etiquette("-10%", "brique", (.95, -.75, .55), .62)
def e_bouche_a_oreille(): bulle(-.35, .95, .95, "sauge"); bulle(.72, 1.95, .62, "dore")
def presse(contenu=True):
    o = [boite((1.6, .1, 2.1), bois("bois", 1, "Z"), arrondi=.05), boite((1.36, .05, 1.75), mat("lait", .8), (0, -.07, -.06), arrondi=.01), boite((.6, .12, .16), mat("gris", .3, .8), (0, -.08, .95), arrondi=.04), cyl(.1, .1, mat("gris", .3, .8), (0, -.08, 1.07), (90, 0, 0))]
    if contenu:
        for i in range(4):
            z = .55 - i * .38; o += [boite((.7, .02, .07), mat("gris"), (.22, -.1, z), arrondi=0), tour([(.12, 0), (.12, .02), (.15, .02), (.15, 0)], mat("sauge_fonce"), (-.42, -.09, z), (90, 0, 0)), plaque([(-.12, .02), (-.05, -.05), (.12, .12), (.05, .17), (-.045, .06), (-.08, .09)], .03, mat("sauge_fonce"), (-.42, -.11, z), (90, 0, 0), .008)]
    return o
def e_controle_sanitaire(): tourne(presse(), (-14, -6, 0), (0, 0, 1.1)); tourne([tour([(.36, -.05), (.44, -.05), (.44, .05), (.36, .05), (.36, -.05)], mat("cuivre", .3, .6), rot=(90, 0, 0)), cyl(.37, .03, mat("bleu_clair", .05, verre=True), rot=(90, 0, 0)), boite((.12, .12, .7), bois("espresso", 1, "Z"), (0, 0, -.78), arrondi=.04)], (0, -38, 0), (.6, -.55, .95))

# ——— Pictogrammes ———
def p_caisse():
    # la caisse enregistreuse
    boite((1.8, 1.4, .45), mat("cuivre", .35, .3), (0, 0, .23), arrondi=.06); boite((1.5, .04, .28), mat("brun", .5), (0, -.7, .23), arrondi=.03); cyl(.05, .1, mat("dore", .3, .7), (0, -.75, .23), (90, 0, 0))
    o = [boite((1.55, 1.0, .5), mat("brique", .4), arrondi=.12)]
    for i in range(12): o.append(cyl(.075, .08, mat("lait" if i % 4 else "dore", .4), (-.45 + (i % 4) * .3, -.3 + (i // 4) * .26, .27)))
    tourne(o, (28, 0, 0), (0, .05, .75)); boite((1.05, .3, .5), mat("brique", .4), (0, .42, 1.4), arrondi=.1); boite((.85, .05, .3), mat("jaune", .3, lueur=.3), (0, .27, 1.42), arrondi=.02); texte("€", .28, mat("espresso"), (0, .23, 1.42))
def p_pieces():
    for i in range(4): piece((-.42, .1, .08 + i * .16), (0, 0, 20 * i))
    for i in range(2): piece((.62, .12, .08 + i * .16), (0, 0, 50 * i))
    piece((.25, -.62, .6), (76, 0, 8))
def p_benefice(): piece((-.25, 0, .85), (78, 0, 6), .85); plaque(fleche(.55), .16, mat("sauge_fonce", .4), (.72, -.35, .95), (90, 0, 0), .05)
def p_perte(): piece((-.25, 0, .85), (78, 0, 6), .85); plaque(fleche(.55, False), .16, mat("brique", .4), (.72, -.35, .85), (90, 0, 0), .05)
def p_reputation(): plaque(coeur(.95), .34, mat("brique", .25), (0, 0, 1.1), (90, 0, 0), .14)
def p_etoile(): plaque(etoile(1.05), .24, mat("dore", .3, .45), (0, 0, 1), (90, 0, 0), .09)
def p_clients():
    for x, y, c, k in ((-.62, .35, "sauge", .85), (.62, .35, "dore", .85), (0, -.2, "brique", 1)): tour([(0, 0), (.48 * k, 0), (.5 * k, .1), (.44 * k, .62 * k), (.2 * k, .86 * k), (0, .88 * k)], mat(c, .6), (x, y, 0)); boule(.32 * k, mat("#e6b48c", .6), (x, y, 1.12 * k)); boule(.335 * k, mat(("brun", "espresso", "bois")[int(k * 10) % 3], .8), (x, y + .05, 1.2 * k), (1, .95, .8))
def p_gaspillage():
    tour([(0, 0), (.55, 0), (.6, .05), (.72, 1.3), (.66, 1.3), (.54, .1), (0, .1)], mat("sauge_fonce", .5)); tour([(.7, 1.28), (.78, 1.28), (.78, 1.38), (.68, 1.38)], mat("sauge", .5)); modele(K + "banana", .9, (.1, -.1, 1.15), 30, selon="max"); modele(P + "croissant", .75, (-.25, .1, 1.2), 60, selon="max"); boule(.25, mat("brique"), (.38, .2, 1.32))
def p_carte():
    # l'ardoise du menu
    o = [boite((1.9, .1, 2.1), bois("bois", 1, "Z"), arrondi=.05), boite((1.62, .06, 1.82), mat("#33403a", .9), (0, -.04, 0), arrondi=.02), texte("Menu", .42, mat("lait", .9), (0, -.075, .6), ep=.005)]
    for i in range(4): o += [boite((.75 - .12 * (i % 2), .01, .05), mat("creme"), (-.3 - .06 * (i % 2), -.075, .18 - i * .27), arrondi=0), boite((.25, .01, .05), mat("dore"), (.55, -.075, .18 - i * .27), arrondi=0)]
    tourne(o, (-10, 0, 0), (0, 0, 1.05))
def p_reserve(): caisse(1.7, 1.2, .8); i = tourne([boite((.6, .45, 1.0), mat("kraft", .9), arrondi=.06), boite((.4, .02, .4), mat("espresso"), (0, -.235, 0), arrondi=.02)], (0, 0, 0), (-.45, 0, .85)); tour([(0, 0), (.24, 0), (.26, .7), (.12, .95), (.12, 1.1), (0, 1.1)], mat("lait", .3), (.15, .05, .25)); cyl(.14, .1, mat("bleu"), (.15, .05, 1.38)); boule(.26, mat("orange"), (.58, -.1, .78))
def p_ameliorations():
    boite((1.8, .9, .8), mat("brique", .4), (0, 0, .4), arrondi=.08); boite((1.84, .94, .1), mat("brique_fonce", .4), (0, 0, .78), arrondi=.03); tube([(-.5, 0, .82), (-.5, 0, 1.25), (0, 0, 1.32), (.5, 0, 1.25), (.5, 0, .82)], .06, mat("noir")); boite((.3, .05, .2), mat("dore", .3, .7), (0, -.47, .7), arrondi=.03); cle((.95, -.55, .85), (0, 24, 0), .7)
def p_carnet():
    o = [boite((1.6, .28, 2.0), mat("sauge_fonce", .7), arrondi=.06), boite((1.5, .22, 1.9), mat("lait", .9), (.07, 0, 0), arrondi=.02), boite((.9, .03, .55), mat("creme"), (.05, -.15, .4), arrondi=.03)]
    for i, h in enumerate((.14, .24, .36)): o.append(boite((.14, .03, h), mat(("cuivre", "dore", "sauge_fonce")[i]), (-.2 + i * .25, -.175, .2 + h / 2), arrondi=.01))
    for i in range(5): o.append(tour([(.06, -.02), (.09, 0), (.06, .02)], mat("gris", .3, .8), (-.8, 0, -.7 + i * .35), (0, 0, 0)))
    tourne(o, (-14, -8, 0), (0, 0, 1.05))
def p_journal(): 
    o = [boite((1.9, .1, 2.1), mat("creme", .9), arrondi=.02), texte("LE MATIN", .32, mat("espresso"), (0, -.06, .8)), boite((1.6, .02, .7), mat("gris"), (0, -.055, .15), arrondi=.01)]
    for i in range(4): o.append(boite((1.6 - .4 * (i == 3), .02, .06), mat("gris"), (-.2 * (i == 3), -.055, -.35 - i * .17), arrondi=0))
    tourne(o, (-18, -8, 0), (0, 0, 1.05))
def p_audit(): tourne(presse(False) + [texte("%", 1.0, mat("brique"), (0, -.12, -.05), ep=.03)], (-12, -6, 0), (0, 0, 1.1)); tourne([boite((.13, .13, 1.2), mat("dore", .5), arrondi=.03), tour([(.09, 0), (0, -.24)], mat("bois_clair"), (0, 0, -.6)), cyl(.075, .16, mat("rose"), (0, 0, .66))], (0, 28, 0), (.78, -.45, .85))
def p_promo(): etiquette("-%", "brique", (0, 0, 1), 1.45)
def p_succes():
    tour([(0, 0), (.5, 0), (.52, .12), (.2, .2), (.12, .5), (.3, .75), (.62, 1.05), (.72, 1.75), (.66, 1.75), (.55, 1.1), (0, .85)], mat("dore", .25, .6))
    for s in (-1, 1): tube([(s * .66, 0, 1.6), (s * 1.02, 0, 1.55), (s * 1.0, 0, 1.15), (s * .55, 0, 1.0)], .06, mat("dore", .25, .6))
    boite((1.05, 1.05, .22), bois("espresso", 1), (0, 0, -.1), arrondi=.05); plaque(etoile(.28), .06, mat("lait"), (0, -.72, 1.4), (82, 0, 0), .02)
def p_reglages():
    n = 9; c = [(r * math.cos(2 * math.pi * (i + d) / n), r * math.sin(2 * math.pi * (i + d) / n)) for i in range(n) for r, d in ((.72, -.28), (1.0, -.17), (1.0, .17), (.72, .28))]
    plaque(c, .3, mat("cuivre", .35, .5), (0, 0, 1), (90, 0, 0), .06); cyl(.34, .44, mat("espresso", .6), (0, 0, 1), (90, 0, 0)); tour([(.34, -.24), (.46, -.24), (.5, 0), (.46, .24), (.34, .24)], mat("dore", .35, .5), (0, 0, 1), (90, 0, 0))
def p_lexique():
    for i, (c, r) in enumerate((("brique", 4), ("sauge_fonce", -6))): boite((1.8, 1.25, .34), mat(c, .6), (0, 0, .17 + i * .36), (0, 0, r), .05); boite((1.74, 1.2, .24), mat("lait", .9), (.05, -.05, .17 + i * .36), (0, 0, r), .01)
    o = [boite((.95, .07, 1.25), mat("dore", .5), (s * .5, 0, 0), (0, 0, s * -16), .03) for s in (-1, 1)] + [boite((.86, .07, 1.14), mat("lait", .9), (s * .5, -.06, 0), (0, 0, s * -16), .02) for s in (-1, 1)] + [texte("A", .55, mat("brique"), (-.48, -.13, 0), (90, 0, 16)), texte("z", .55, mat("sauge_fonce"), (.48, -.13, 0), (90, 0, -16))]
    tourne(o, (-24, 0, 0), (0, -.1, 1.35))
def p_son(): plaque([(-.95, -.35), (-.5, -.35), (.1, -.85), (.1, .85), (-.5, .35), (-.95, .35)], .3, mat("cuivre", .35, .4), (0, 0, 1), (90, 0, 0), .07); [tube([(r * math.cos(a), 0, 1 + r * math.sin(a)) for a in [x * .14 for x in range(-5, 6)]], .07, mat("dore", .4)) for r in (.55, .9)]
def p_muet(): plaque([(-.95, -.35), (-.5, -.35), (.1, -.85), (.1, .85), (-.5, .35), (-.95, .35)], .3, mat("gris", .4), (0, 0, 1), (90, 0, 0), .07); [boite((.14, .2, .85), mat("brique"), (.65, 0, 1), (0, r, 0), .04) for r in (45, -45)]
def p_alerte(): plaque([(0, .95), (1.02, -.8), (-1.02, -.8)], .2, mat("brique", .4), (0, 0, .95), (90, 0, 0), .12); texte("!", 1.25, mat("lait"), (0, -.24, .82), ep=.04)
def p_loyer():
    boite((1.5, 1.1, 1.0), mat("creme", .7), (0, 0, .5), arrondi=.03); plaque([(-.98, 0), (.98, 0), (0, .8)], 1.35, mat("brique", .5), (0, 0, 1.0), (90, 0, 0), .04); boite((.36, .05, .62), bois("bois", 1, "Z"), (-.3, -.56, .32), arrondi=.03); boite((.42, .05, .4), mat("bleu_clair", .2), (.33, -.56, .58), arrondi=.03)
def p_livraison():
    boite((1.6, 1.0, 1.05), mat("sauge", .4), (-.4, 0, .85), arrondi=.08); boite((.8, .95, .75), mat("lait", .4), (.78, 0, .68), arrondi=.16); boite((.04, .75, .35), mat("bleu_clair", .15), (1.17, 0, .82), arrondi=.03); boite((.4, .04, .34), mat("bleu_clair", .15), (.85, -.48, .82), arrondi=.04); boite((2.5, .9, .14), mat("noir"), (0, 0, .3), arrondi=.03)
    for x in (-.75, .75):
        for y in (-.46, .46): cyl(.25, .18, mat("noir", .8), (x, y, .25), (90, 0, 0)); cyl(.11, .2, mat("gris", .3, .6), (x, y, .25), (90, 0, 0))
    plaque(coeur(.28), .03, mat("lait"), (-.4, -.52, .95), (90, 0, 0), .01)
def p_attente():
    # le sablier : trop de queue
    for z in (.08, 1.92): cyl(.62, .16, bois("bois", 1), (0, 0, z))
    tour([(0, .16), (.48, .18), (.5, .45), (.09, .97), (.09, 1.03), (.5, 1.55), (.48, 1.82), (0, 1.84)], mat("blanc", .05, alpha=.25)); tour([(0, .18), (.42, .18), (.4, .4), (0, .72)], mat("dore", .7)); tour([(0, 1.02), (.34, 1.42), (0, 1.42)], mat("dore", .7)); cyl(.02, .6, mat("dore", .7), (0, 0, .9))
    for a in (30, 150, 270): cyl(.05, 1.8, mat("dore", .3, .5), (.55 * math.cos(math.radians(a)), .55 * math.sin(math.radians(a)), 1))
def p_calendrier():
    o = [boite((1.8, .16, 1.75), mat("creme", .8), arrondi=.05), boite((1.82, .18, .45), mat("brique", .5), (0, 0, .68), arrondi=.05)] + [cyl(.06, .34, mat("gris", .3, .8), (x, -.06, .9)) for x in (-.5, .5)]
    for i in range(12): o.append(boite((.24, .03, .2), mat("sauge" if i < 5 else "#e2d5c0", .7), (-.57 + (i % 4) * .38, -.09, .22 - (i // 4) * .36), arrondi=.02))
    tourne(o, (-12, -6, 0), (0, 0, 1))
def p_sourire():
    boule(.95, mat("dore", .35), (0, 0, 1), (1, .55, 1)); [boule(.12, mat("espresso", .3), (s * .32, -.5, 1.2), (1, .5, 1.35)) for s in (-1, 1)]; tube([(-.45, -.5, .85), (-.25, -.54, .6), (.25, -.54, .6), (.45, -.5, .85)], .06, mat("espresso", .4))
def p_seuil():
    # la balance : ce qui rentre d'un côté, ce qui sort de l'autre
    cyl(.5, .14, bois("espresso", 1), (0, 0, .07)); cyl(.06, 1.7, mat("cuivre", .3, .6), (0, 0, .95)); boule(.13, mat("dore", .3, .6), (0, 0, 1.85)); tube([(-.95, 0, 1.66), (0, 0, 1.76), (.95, 0, 1.66)], .05, mat("cuivre", .3, .6))
    for s, c in ((-1, "dore"), (1, "brique")):
        for d in (-.34, .34): tube([(s * .95, 0, 1.66), (s * .95 + d * .5, 0, 1.25), (s * .95 + d, 0, .85)], .015, mat("espresso"))
        tour([(0, .72), (.3, .75), (.44, .88), (.42, .88), (.28, .79), (0, .76)], mat("cuivre", .3, .6), (s * .95, 0, 0)); [cyl(.22, .08, mat(c, .4, .3), (s * .95, 0, .82 + i * .09)) for i in range(3)]
def p_logo():
    z, r = gobelet(1.5, .6, "sauge_fonce", "#b87d4a"); plaque(coeur(.42), .012, mat("lait", .5), (0, -.02, z + .012), (0, 0, 0), .008)
    for dz in (-.09, .09): boite((.42, .1, .09), mat("creme", .6), (0, -.56, .72 + dz), (-4, 0, 0), .02)
    for x in (-.2, .16): tube([(x, .1, z + .3), (x + .14, .1, z + .52), (x - .1, .1, z + .74), (x + .06, .1, z + 1.0)], .045, mat("dore", .5))
def p_ampoule(): ampoule()
def p_equipe():
    # le tablier de l'équipe, sur son cintre
    tube([(-.75, 0, 1.75), (0, 0, 2.05), (.75, 0, 1.75), (0, 0, 1.7), (-.75, 0, 1.75)], .045, bois("bois", 1)); tube([(0, 0, 2.0), (0, 0, 2.25), (.16, 0, 2.32), (.18, 0, 2.48), (0, 0, 2.52)], .025, mat("gris", .3, .7))
    m = mat("sauge", .85); plaque([(-.36, 1.55), (.36, 1.55), (.48, 1.05), (.85, .85), (.9, -.35), (-.9, -.35), (-.85, .85), (-.48, 1.05)], .07, m, (0, 0, .4), (90, 0, 0), .035)
    for s in (-1, 1): tube([(s * .33, 0, 1.92), (s * .36, 0, 2.0), (s * .2, 0, 1.95)], .03, m); tube([(s * .85, 0, 1.2), (s * 1.05, -.05, 1.0), (s * 1.0, -.1, .6)], .03, m)
    boite((.95, .06, .5), mat("sauge_fonce", .85), (0, -.08, .72), arrondi=.03); plaque(coeur(.17), .03, mat("creme"), (0, -.1, 1.45), (90, 0, 0), .01)
def pinceau(): return tourne([cyl(.1, 1.3, bois("bois_clair", 1, "Z"), (0, 0, -.1)), cyl(.16, .32, mat("dore", .3, .7), (0, 0, .68)), tour([(0, .8), (.17, .8), (.2, 1.05), (.1, 1.35), (0, 1.42)], mat("brique", .8))], (0, 34, 0), (.55, -.45, .95))
def p_deco():
    tour([(0, 0), (.62, 0), (.66, 1.05), (.6, 1.05), (.56, .1), (0, .08)], mat("gris", .3, .7), (-.35, 0, 0)); cyl(.59, .04, mat("sauge", .3), (-.35, 0, .95)); tour([(.66, .98), (.7, 1.0), (.7, 1.08), (.64, 1.08)], mat("sauge", .3), (-.35, 0, 0)); [cyl(.07, l, mat("sauge", .3), (-.35 + x, -.63, 1.0 - l / 2), arrondi=.05) for x, l in ((-.2, .45), (.02, .7), (.2, .3))]; pinceau()
def p_radio():
    boite((2.0, .8, 1.25), bois("#a4602a", .9), (0, 0, .68), arrondi=.24, seg=8); boite((1.8, .1, 1.05), mat("creme", .6), (0, -.37, .68), arrondi=.05); cyl(.4, .06, mat("#7a5233", .95), (-.43, -.44, .68), (90, 0, 0), .02)
    for k in range(-2, 3): boite((.7 - abs(k) * .1, .03, .03), mat("dore", .4, .5), (-.43, -.49, .68 + k * .12), arrondi=0)
    boite((.68, .05, .32), mat("#ffd58a", .3, lueur=1.1), (.45, -.42, .9), arrondi=.02); boite((.03, .06, .28), mat("brique"), (.55, -.45, .9), arrondi=0); [cyl(.11, .14, mat("cuivre", .3, .7), (x, -.48, .42), (90, 0, 0), .02) for x in (.27, .63)]
    tube([(.75, .1, 1.3), (.95, .1, 1.9), (1.15, .1, 2.3)], .025, mat("gris", .2, .9)); boule(.06, mat("dore", .3, .7), (1.15, .1, 2.33))
def bulle(x, z, k, c, points_=True):
    plaque([(-.8 * k, -.45 * k), (-.35 * k, -.45 * k), (-.5 * k, -.85 * k), (0, -.45 * k), (.8 * k, -.45 * k), (.8 * k, .55 * k), (-.8 * k, .55 * k)], .2, mat(c, .5), (x, 0, z), (90, 0, 0), .1)
    if points_: [boule(.1 * k, mat("espresso"), (x + d * k, -.15, z + .05 * k), (1, .5, 1)) for d in (-.4, 0, .4)]
def p_histoires(): bulle(0, 1.0, 1.15, "lait", False); plaque(coeur(.42), .14, mat("brique", .3), (0, -.17, 1.02), (90, 0, 0), .06)
def p_retour():
    boite((1.5, 1.1, 1.0), mat("creme", .8), (0, 0, .5), arrondi=.03); plaque([(-1.05, 0), (1.05, 0), (0, .85)], 1.4, mat("brique", .7), (0, 0, 1.0), (90, 0, 0), .06); boite((.42, .08, .68), bois("bois", 1, "Z"), (0, -.56, .36), arrondi=.03); boule(.045, mat("dore", .3, .7), (.13, -.63, .36)); [boite((.3, .06, .3), mat("bleu_clair", .2, lueur=.3), (x, -.55, .6), arrondi=.02) for x in (-.5, .5)]
def p_musique(): [boule(.27, mat("cuivre", .35, .4), (x, 0, z), (1.15, .8, .85)) for x, z in ((-.62, .3), (.5, .5))]; [cyl(.055, 1.35, mat("cuivre", .35, .4), (x, 0, z), arrondi=.02) for x, z in ((-.36, .95), (.76, 1.15))]; plaque([(-.42, 1.38), (.82, 1.6), (.82, 1.92), (-.42, 1.7)], .13, mat("cuivre", .35, .4), (0, 0, 0), (90, 0, 0), .03)

def rang(l, c, c2):
    for s in (-1, 1): plaque([(-.24, 0), (.24, 0), (.3, -1.15), (0, -.9), (-.3, -1.15)], .05, mat("brique" if s < 0 else "brique_fonce", .7), (s * .36, .12, .85), (90, s * 14, 0), .01)
    plaque(etoile(1.0, .87, 14), .16, mat(c, .3, .55), (0, 0, 1.3), (90, 0, 0), .05); cyl(.72, .24, mat(c2, .4, .2), (0, 0, 1.3), (90, 0, 0)); texte(l, 1.0, mat("lait", .4), (0, -.14, 1.3), ep=.05)
def m_S(): rang("S", "dore", "cuivre")
def m_A(): rang("A", "sauge", "sauge_fonce")
def m_B(): rang("B", "cuivre", "bois")
def m_C(): rang("C", "gris", "brun")
def monnaie(t, coeur_, bord, r):
    """Une pièce en euros, debout, un peu tournée"""
    o = [cyl(r, r * .2, mat(bord, .3, .6), arrondi=.035), tour([(r * .84, 0), (r * .84, .03), (r * .9, .05), (r * .97, .03), (r * .97, 0)], mat(bord, .28, .65), (0, 0, r * .1)), cyl(r * .72, r * .215, mat(coeur_, .3, .6), arrondi=.02)]
    o.append(texte(t, r * (1.15 if len(t) < 2 else .85), mat("#5b3a16" if coeur_ != "#cfd3d6" else "#4a4f55", .5), (0, 0, r * .11), (0, 0, 0), .035)); tourne(o, (66, 0, 14), (0, 0, r))
def p_piece_200(): monnaie("2", "#e3b14b", "#cfd3d6", 1.0)
def p_piece_100(): monnaie("1", "#cfd3d6", "#e3b14b", .94)
def p_piece_50(): monnaie("50", "#e3b14b", "#e3b14b", .98)
def p_piece_20(): monnaie("20", "#e3b14b", "#e3b14b", .9)
def p_piece_10(): monnaie("10", "#e3b14b", "#e3b14b", .82)
def p_piece_5(): monnaie("5", "#c9774a", "#c9774a", .88)
def p_main():
    # la main du tutoriel : gantée de blanc, l'index levé
    m = mat("#fffaf2", .55); doigt = lambda x, z0, z1, r: (cyl(r, z1 - z0, m, (x, 0, (z0 + z1) / 2), arrondi=.0), boule(r, m, (x, 0, z1)), boule(r, m, (x, 0, z0)))
    boite((1.12, .5, .95), m, (0, 0, .75), arrondi=.24, seg=8); doigt(-.34, 1.0, 2.25, .2)
    for i, x in enumerate((.06, .36, .62)): boule(.21 - i * .015, m, (x - .02, -.08, 1.2 - i * .07), (1, 1.15, 1)); boule(.2 - i * .015, m, (x - .03, -.27, 1.02 - i * .07), (1, .8, .95))
    tube([(-.5, -.05, .62), (-.78, -.12, .92), (-.8, -.16, 1.2)], .17, m); boule(.17, m, (-.8, -.16, 1.2))
    cyl(.5, .3, mat("sauge", .8), (.02, 0, .2), arrondi=.06); cyl(.52, .1, mat("creme", .8), (.02, 0, .34), arrondi=.03)
def p_cadenas(): boite((1.3, .5, 1.05), mat("cuivre", .35, .5), (0, 0, .55), arrondi=.12); tube([(-.42, 0, 1.0), (-.42, 0, 1.6), (0, 0, 1.95), (.42, 0, 1.6), (.42, 0, 1.0)], .1, mat("gris", .3, .8)); cyl(.13, .52, mat("espresso"), (0, 0, .62), (90, 0, 0)); boite((.1, .54, .3), mat("espresso"), (0, 0, .45), arrondi=.02)

ALIAS = {"r": "", "i": "ing-", "u": "am-", "e": "ev-", "p": "", "m": "rang-"}


def icone(nom, f, taille=TAILLE):
    s = reset(40); f(); pts = points(); c = sum(pts, Vector()) / len(pts)
    bas, haut = Vector([min(p[i] for p in pts) for i in range(3)]), Vector([max(p[i] for p in pts) for i in range(3)]); c = (bas + haut) / 2
    vue = Vector((.42, -1, .62)).normalized(); cam = bpy.data.cameras.new("c"); oe = bpy.data.objects.new("c", cam); s.collection.objects.link(oe); s.camera = oe
    oe.location = c + vue * 30; oe.rotation_euler = (-vue).to_track_quat("-Z", "Y").to_euler(); cam.type = "ORTHO"; bpy.context.view_layer.update(); inv = oe.matrix_world.inverted(); q = [inv @ p for p in pts]
    x0, x1, y0, y1 = min(p.x for p in q), max(p.x for p in q), min(p.y for p in q), max(p.y for p in q); cam.ortho_scale = max(x1 - x0, y1 - y0) * 1.12
    oe.location = oe.matrix_world @ Vector(((x0 + x1) / 2, (y0 + y1) / 2 - .02 * cam.ortho_scale, 0)); s.render.resolution_x = s.render.resolution_y = taille
    ciel("#fff1e0", .62); soleil(2.9, "#ffe9cf", (42, -28, 20), .25); soleil(.7, "#cfe0ee", (55, 60, 0), .6)
    ecrit(rend(), os.path.join(IMAGES, "objets", nom + ".webp"), 90)


if __name__ == "__main__":
    a = sys.argv[1:]; part, total = map(int, (a[0] if a else "0/1").split("/")); motif = a[1] if len(a) > 1 else "."
    tout = {ALIAS[n[0]] + n[2:]: f for n, f in list(globals().items()) if re.match(r"[riuepm]_", n) and callable(f)}
    for n in [n for n in tout if re.search(motif, n)][part::total]:
        try: icone(n, tout[n])
        except Exception as e: print("ÉCHEC", n, repr(e), flush=True)
    print("fini", part, flush=True)

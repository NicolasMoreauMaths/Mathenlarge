"""La salle du café, en couches : le quartier, le fond (murs, sol, ombres) et ses variantes, la grande salle, le comptoir, le mobilier, la façade, les décorations, et une couche par amélioration.
   MODELES=dossier python salle.py [part/total] [motif]      → images/salle/<couche>.webp
   python salle.py plan      → src/ui/salle.json (positions des couches)"""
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


# ——— Le fond : le sol et les murs se choisissent (préfixes sol- et mur-), dans la salle et dans la grande salle (préfixe aile-) ———
AILE = -3.4                                 # la grande salle va de y = AILE à y = 0
SOLS = ("parquet", "damier", "tomettes", "clair")
MURS = {"sauge": ("#efe3d0", "sauge", "sauge_fonce"), "nuit": ("#e6dfd2", "#3c5570", "#2c3f55"), "brique": (None, "#6b4a34", "#4a3527"), "rose": ("#f4e0d6", "#cf8f7f", "#a8685a"), "moutarde": ("#f3e8cf", "#d9a53f", "#a87823")}
def briques():
    m = bpy.data.materials.new("briques"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; g = nt.nodes.new("ShaderNodeNewGeometry"); sep = nt.nodes.new("ShaderNodeSeparateXYZ"); com = nt.nodes.new("ShaderNodeCombineXYZ"); add = nt.nodes.new("ShaderNodeMath"); br = nt.nodes.new("ShaderNodeTexBrick")
    br.inputs["Scale"].default_value = 1; br.inputs["Brick Width"].default_value = .34; br.inputs["Row Height"].default_value = .13; br.inputs["Mortar Size"].default_value = .012; br.inputs["Color1"].default_value = lin("#b0654a"); br.inputs["Color2"].default_value = lin("#96523b"); br.inputs["Mortar"].default_value = lin("#d3bda6")
    L_ = nt.links.new; L_(g.outputs["Position"], sep.inputs[0]); L_(sep.outputs[0], add.inputs[0]); L_(sep.outputs[1], add.inputs[1]); L_(add.outputs[0], com.inputs[0]); L_(sep.outputs[2], com.inputs[1]); L_(com.outputs[0], br.inputs["Vector"]); L_(br.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = .9; return m
def sol(genre="parquet", y0=0., y1=P_):
    random.seed(7 if y0 >= 0 else 8)
    if genre in ("parquet", "clair"):
        teintes = ["#b98455", "#c08c5c", "#ad794b", "#c4935f", "#b58052"] if genre == "parquet" else ["#e0c7a4", "#d8bd97", "#e6d0b0", "#dcc29d"]; y = y0 + .1
        while y < y1:
            x = -random.random() * 1.4
            while x < L:
                l = 1.3 + random.random() * 1.1; a, b = max(0, x), min(L, x + l)
                if b - a > .08: boite((b - a - .012, .19, .05), bois(random.choice(teintes), .8), ((a + b) / 2, y, -.025), arrondi=.006, seg=1)
                x += l
            y += .2
    else:
        c = .4 if genre == "damier" else .34; nx, ny = round(L / c), round((y1 - y0) / c); cx, cy = L / nx, (y1 - y0) / ny
        for i in range(nx):
            for j in range(ny):
                k = round((y0 + (j + .5) * cy) / cy - .5) if genre == "damier" else 0
                m = mat(("#6b5548", "#efe5d4")[(i + k) % 2], .35) if genre == "damier" else mat(random.choice(["#b9674a", "#c0714f", "#a95c42", "#c67a58", "#b36248"]), .7)
                boite((cx - .012, cy - .012, .05), m, ((i + .5) * cx, y0 + (j + .5) * cy, -.025), arrondi=.008, seg=1)
        boite((L, y1 - y0, .02), mat("#cdb9a0" if genre == "tomettes" else "#8d8278", .9), (L / 2, (y0 + y1) / 2, -.035), arrondi=0)
def murs(genre="sauge", y0=0., y1=P_, fond=True):
    haut, bas, plinthe = MURS[genre]; h = lambda c: briques() if haut is None else mat(c, .9); ny = round((y1 - y0) / .32); py = (y1 - y0) / ny
    if fond: boite((L + .2, .2, H_), h(haut), (L / 2 - .1, P_ + .1, H_ / 2), arrondi=.01)
    boite((.2, y1 - y0, H_), h({"#efe3d0": "#f3e9d9"}.get(haut, haut)), (-.1, (y0 + y1) / 2, H_ / 2 - .001), arrondi=.01 if fond else 0)
    if fond:
        for x in [i * .32 + .16 for i in range(25)]: boite((.31, .05, 1.15), mat(bas, .7), (x, P_ - .02, .575), arrondi=.012, seg=2)
        boite((L, .1, .08), mat(plinthe, .6), (L / 2, P_ - .04, 1.18), arrondi=.02)
    for j in range(ny): boite((.05, py - .01, 1.15), mat(bas, .7), (.02, y0 + (j + .5) * py, .575), arrondi=.012, seg=2)
    boite((.1, y1 - y0 - (.1 if fond else 0), .08), mat(plinthe, .6), (.04, (y0 + y1) / 2 - (.05 if fond else 0), 1.179), arrondi=.02 if fond else 0)
def fenetre(y=2.2, l=2.5, plantes=True):
    boite((.12, l, 1.7), bois("bois", 1, "Y"), (.0, y, 1.95), arrondi=.03); boite((.1, l - .22, 1.48), mat("#9cc4d6", .3, lueur=.32), (.04, y, 1.95), arrondi=.01)
    for dy in (-l * .152, l * .152): boite((.13, .06, 1.5), bois("bois", 1, "Z"), (.03, y + dy, 1.95), arrondi=.01)
    boite((.13, l - .2, .06), bois("bois", 1, "Y"), (.03, y, 2.25), arrondi=.01); boite((.3, l + .2, .07), bois("bois_clair", 1, "Y"), (.12, y, 1.07), arrondi=.02)
    if plantes:
        for k, dy in enumerate((-.9, .9)): modele(M + ("Houseplant_2" if not k else "Houseplant_3"), .42, (.17, y + dy, 1.1), couleurs={"Black": "brique"})
def coque():
    boite((L + .3, P_ + .3, .3), bois("brun", .6), (L / 2 - .05, P_ / 2 + .05, -.19), arrondi=.02)
    boite((L + .24, .26, .1), bois("bois", 1), (L / 2 - .1, P_ + .1, H_ + .03), arrondi=.03); boite((.26, P_ - .02, .1), bois("bois", 1, "Y"), (-.1, P_ / 2 - .02, H_ + .029), arrondi=.03); fenetre()
def coque_aile():
    """La grande salle : le même café, prolongé vers l'avant"""
    boite((L + .3, -AILE + .1, .3), bois("brun", .6), (L / 2 - .05, AILE / 2 - .05, -.19), arrondi=.02); boite((.26, -AILE, .1), bois("bois", 1, "Y"), (-.1, AILE / 2, H_ + .029), arrondi=.02); fenetre(-1.75, 2.0)
    cyl(1.25, .012, mat("sauge_fonce", .95), (1.75, -1.85, .006), arrondi=.003); tour([(1.0, .013), (1.0, .016), (1.07, .016), (1.07, .013)], mat("creme", .95), (1.75, -1.85, 0))
    modele(M + "Houseplant_7", 1.05, (.5, -3.0, 0), couleurs={"Black": "cuivre"}); modele(M + "Light_Floor1", 1.55, (.4, -.35, 0), couleurs={"*": "cuivre"})
    boite((.05, .5, .62), bois("espresso", 1, "Z"), (.03, -3.02, 2.1), arrondi=.015); boite((.05, .4, .52), mat("creme", .9), (.045, -3.02, 2.1), arrondi=.005); cyl(.12, .05, mat("cuivre", .8), (.052, -3.02, 2.15), (0, 90, 0), .003)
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
COMPTOIRS = {"bois": ("bois_clair", "#bd8a5c", "bois", True), "sauge": ("sauge", "#8aa782", "bois_clair", False), "nuit": ("#3c5570", "#466282", "bois_clair", False), "creme": ("#efe5d4", "#f6eee0", "brun", False)}
def machine(rapide=False): I.machine("brique", 5.55, 4.75, COMPTOIR[4] + .01, .46, True) if rapide else I.machine("sauge", 5.55, 4.75, COMPTOIR[4] + .01, .46)
def radio():
    """Un vieux poste en bois : haut-parleur en tissu, cadran allumé, deux boutons et une antenne"""
    o = groupe(lambda: (boite((1.5, .62, .95), bois("#a4602a", .9), (0, 0, .5), arrondi=.2, seg=8), boite((1.34, .1, .78), mat("creme", .6), (0, -.28, .5), arrondi=.04), cyl(.29, .06, mat("#7a5233", .95), (-.32, -.34, .5), (90, 0, 0), .02),
        [boite((.52 - abs(k) * .07, .02, .018), mat("dore", .4, .5), (-.32, -.385, .5 + k * .085), arrondi=0) for k in range(-2, 3)], boite((.5, .05, .24), mat("#ffd58a", .3, lueur=1.3), (.33, -.33, .66), arrondi=.02), boite((.02, .06, .2), mat("brique"), (.4, -.345, .66), arrondi=0),
        [cyl(.085, .12, mat("cuivre", .3, .7), (x, -.36, .32), (90, 0, 0), .02) for x in (.2, .47)], tube([(.55, .1, .95), (.75, .12, 1.5), (.95, .14, 2.0)], .018, mat("gris", .2, .9)), boule(.035, mat("dore", .3, .7), (.95, .14, 2.0)), [boite((.14, .5, .07), mat("noir"), (x, 0, .02), arrondi=.02) for x in (-.5, .5)]))
    tourne(o, (0, 0, 0), (6.28, 4.68, COMPTOIR[4] + .01), .4)
def comptoir(genre="bois"):
    f1, f2, dessus, veine = COMPTOIRS[genre]
    x0, x1, y0, y1, h = COMPTOIR; n = 12; l = (x1 - x0) / n
    boite((x1 - x0, y1 - y0 - .06, h - .08), mat("brun", .7), ((x0 + x1) / 2, (y0 + y1) / 2, (h - .08) / 2), arrondi=.01)
    for i in range(n): boite((l - .02, .06, h - .2), bois(f1 if i % 2 else f2, .9, "Z") if veine else mat(f1 if i % 2 else f2, .6), (x0 + l * (i + .5), y0, (h - .1) / 2 + .03), arrondi=.012, seg=2)
    boite((x1 - x0 + .16, y1 - y0 + .16, .08), bois(dessus, .7), ((x0 + x1) / 2, (y0 + y1) / 2, h - .03), arrondi=.03); boite((x1 - x0, .07, .08), mat("espresso", .6), ((x0 + x1) / 2, y0 - .01, .04), arrondi=.01)
    top = h + .01; mini(I.p_caisse, (3.4, 4.7, top), .3)
    # les gobelets, un pourboire, une cloche à cookies
    for k in range(2):
        for i in range(5): tour([(.075, 0), (.08, .01), (.06, .17), (0, .17)], mat("lait" if i % 2 else "kraft", .7), (4.5 + k * .2, 4.8, top + i * .045))
    for i in range(3): modele(T + "cookie", .2, (4.0 + .1 * (i % 2), 4.62 + .08 * i, top + .03 * i), 30 * i, selon="max")
    boite((.44, .36, .02), bois("espresso", 1), (4.05, 4.68, top), arrondi=.008)
    # les suspensions
    for x in (2.1, 3.9, 5.7): cyl(.012, .75, mat("noir"), (x, 4.75, 2.85)); tour([(0, .3), (.05, .3), (.09, .24), (.25, .02), (.27, 0), (.25, 0), (.07, .2), (0, .21)], mat("cuivre", .3, .6), (x, 4.75, 2.22)); boule(.075, mat("#ffe2a0", lueur=4), (x, 4.75, 2.27))
# Le mobilier : une table et ses deux chaises, dessinées une fois autour du point (0, 0), puis posées par le jeu autour de chaque table
def objets_de(genre):
    """table, chaise (vue de face : dossier vers +y)"""
    F = "furniture-kit/"
    if genre == "bistrot":
        def ta(): t = modele(M + "Table_RoundSmall", .74, couleurs={"*": bois("bois", .8)}); [setattr(o, "scale", (.78, .78, 1)) for o in t]
        return ta, lambda: modele(M + "Chair_2", .98, couleurs={"*": bois("brun", .9, "Z")})
    if genre == "parisien":
        def ta(): cyl(.4, .035, mat("#f4f0ea", .2), (0, 0, .72), arrondi=.012); tour([(.4, .7), (.415, .7), (.415, .74), (.4, .74)], mat("dore", .25, .8)); tour([(0, 0), (.22, 0), (.22, .02), (.06, .06), (.035, .12), (.035, .66), (.1, .7), (0, .7)], mat("noir", .4))
        return ta, lambda: modele(F + "chairRounded", .98, rot=180, couleurs={"*": mat("sauge_fonce", .5)})
    if genre == "loft":
        def ta(): boite((.7, .7, .05), bois("#6a4a34", .9), (0, 0, .715), arrondi=.015); [boite((.045, .045, .69), mat("noir", .4), (x, y, .345), arrondi=.01) for x in (-.29, .29) for y in (-.29, .29)]
        def ch():
            for x in (-.17, .17):
                for y, h in ((-.17, .46), (.17, .96)): boite((.035, .035, h), mat("brique", .35, .2), (x, y, h / 2), arrondi=.01)
            boite((.4, .4, .035), mat("brique", .35, .2), (0, 0, .46), arrondi=.012); [boite((.36, .025, .09), mat("brique", .35, .2), (0, .17, z), arrondi=.01) for z in (.9, .74)]
        return ta, ch
    def ta(): cyl(.4, .04, mat("lait", .4), (0, 0, .72), arrondi=.015); tour([(0, 0), (.25, 0), (.24, .03), (.05, .2), (.045, .5), (.12, .7), (0, .7)], mat("lait", .4))
    def ch():
        boite((.46, .44, .1), mat("rose", .9), (0, 0, .43), arrondi=.045, seg=6); boite((.46, .1, .5), mat("rose", .9), (0, .2, .7), (-6, 0, 0), arrondi=.048, seg=6)
        [cyl(.018, .4, mat("bois_clair", .5), (x, y, .2), arrondi=.005) for x in (-.17, .17) for y in (-.16, .16)]
    return ta, ch
MOBILIER = ("bistrot", "parisien", "loft", "cocon")
def table(genre): objets_de(genre)[0]()
def chaise(genre, cote): tourne(groupe(objets_de(genre)[1]), (0, 0, 0 if cote == "n" else 90), (0, .62, 0) if cote == "n" else (-.62, 0, 0))
# Ce qu'on pose sur une table
def p_cafe(): mini(I.r_cafe_au_lait, (-.12, -.14, .74), .1)
def p_vase(): tour([(0, 0), (.06, 0), (.07, .1), (.03, .2), (.035, .23), (0, .23)], mat("brique", .4), (0, 0, .74)); [tube([(0, 0, .95), (dx * .5, 0, 1.08), (dx, dx * .3, 1.16)], .006, mat("sauge_fonce")) or boule(.035, mat(c), (dx, dx * .3, 1.17)) for dx, c in ((-.07, "dore"), (.02, "rose"), (.08, "lait"))]
def p_journal(): tourne(groupe(I.e_article_journal), (-78, 0, 24), (0, 0, .77), .16)
def p_ordi():
    # l'écran tourné vers la chaise de gauche
    o = groupe(lambda: (boite((.34, .24, .02), mat("gris", .3, .6), (0, 0, .01), arrondi=.008), boite((.28, .1, .006), mat("espresso", .6), (0, .035, .022), arrondi=.002), tourne([boite((.34, .015, .23), mat("gris", .3, .6), (0, 0, .115), arrondi=.008), boite((.31, .01, .2), mat("#bfe0ee", .3, lueur=.9), (0, .009, .115), arrondi=0)], (14, 0, 0), (0, -.12, .02))))
    tourne(o, (0, 0, 90), (.02, 0, .745)); mini(I.r_espresso, (-.05, -.24, .74), .085)
# La terrasse
TERRASSE = [(9.05, -.8), (9.05, -2.5)]
def terrasse():
    for i in range(20): boite((1.32, .185, .05), bois(("#b58052", "#c08c5c", "#ad794b")[i % 3], .8), (9.02, -3.42 + i * .2, -.02), arrondi=.008, seg=1)
    boite((1.36, 4.0, .05), bois("brun", .6), (9.02, -1.52, -.055), arrondi=.01)
def parasol(): cyl(.022, 2.1, bois("bois_clair", 1, "Z"), (0, 0, 1.05)); tour([(0, 2.48), (.06, 2.46), (.5, 2.3), (.88, 2.06), (.87, 2.04), (.45, 2.24), (0, 2.38)], mat("brique", .8), seg=8); tour([(.88, 2.06), (.885, 1.96), (.875, 1.96), (.87, 2.05)], mat("creme", .8), seg=8); boule(.035, mat("dore", .3, .6), (0, 0, 2.5))
def a_louer():
    for x in (-.42, .42): boite((.08, .08, 1.15), bois("bois", 1, "Z"), (x, 0, .57), arrondi=.02)
    boite((1.35, .06, .62), mat("creme", .8), (0, -.05, .95), arrondi=.03); texte("À LOUER", .24, mat("brique", .7), (0, -.09, 1.02), ep=.006); texte("salle voisine", .13, mat("espresso", .8), (0, -.09, .8), ep=.004)
def louer(): tourne(groupe(a_louer), (0, 0, 28), (4.2, -1.9, -.12))
def panneau():
    """La planche où le jeu écrit le nom du café"""
    boite((2.74, .07, .46), bois("#6a4a34", .8), (6.12, P_ - .06, 2.76), arrondi=.04); boite((2.58, .03, .32), bois("#4a3527", .5), (6.12, P_ - .1, 2.76), arrondi=.01); [cyl(.035, .05, mat("dore", .3, .7), (x, P_ - .12, 2.76), (90, 0, 0), .01) for x in (4.83, 7.41)]
# Les décorations
def d_guirlande():
    for a, b, n in (((.1, 1.05, 2.98), (.1, 6.2, 2.98), 9), ((.2, P_ - .1, 2.98), (4.6, P_ - .1, 2.98), 8)):
        a, b = Vector(a), Vector(b); pts = []
        for i in range(n * 4 + 1):
            t = i / (n * 4); p = a.lerp(b, t); p.z -= .16 * abs(math.sin(math.pi * t * n / 4)); pts.append(p)
        tube([tuple(p) for p in pts], .009, mat("noir")); [boule(.045, mat("#ffc862", lueur=1.15), (p.x + .015, p.y - .015, p.z - .06)) for p in pts[2::4]]
def d_neon():
    m = mat("#ff6a4a", lueur=1.15); j = mat("#ffb95e", lueur=1.1); o = groupe(lambda: (tube([(-.34, 0, .3), (-.3, 0, -.02), (-.16, 0, -.2), (.1, 0, -.2), (.24, 0, -.02), (.28, 0, .3)], .022, m), tube([(-.34, 0, .3), (.28, 0, .3)], .022, m), tube([(.27, 0, .2), (.46, 0, .2), (.46, 0, 0), (.24, 0, .0)], .02, m), tube([(-.4, 0, -.29), (.36, 0, -.29)], .02, m), [tube([(x, 0, .42), (x + .06, 0, .52), (x - .02, 0, .62), (x + .04, 0, .74)], .018, j) for x in (-.16, .06)]))
    tourne(o, loc=(1.0, P_ - .08, 1.72), ech=.9)
def d_plantes():
    for x, y, z in ((.38, .55, 2.35), (.4, 5.95, 2.4)):
        cyl(.006, H_ - z, mat("cuivre"), (x, y, (H_ + z) / 2)); tour([(0, 0), (.1, 0), (.15, .14), (.13, .14), (0, .1)], mat("cuivre", .5), (x, y, z - .1)); random.seed(int(y * 10))
        for i in range(13):
            a = i * 2.4; l = .28 + random.random() * .38; pts = [(x + math.cos(a) * r, y + math.sin(a) * r, z + .05 + h) for r, h in ((.05, .03), (.15, .06), (.19, -.08), (.2, -l))]; tube(pts, .008, mat("sauge_fonce")); [boule(.045, mat(("#6d8f60", "#7fa070", "sauge_fonce")[k % 3], .8), (pts[3][0] + .02 * (k % 2), pts[3][1], z + .02 - l * k / 4), (1, 1, .55)) for k in range(1, 5)]
def d_bibliotheque():
    H = 1.5; x, y = .27, 4.75; tourne(modele(M + "Bookshelf", H, couleurs=None), (0, 0, 90), (x, y, 0)); hasard = random.Random(7)
    livres = ["#b4532f", "#54705a", "#d9a441", "#3c5570", "#8a4b3a", "#e9dcc4", "#7a9e87", "#c77f5a", "#4a3b52"]
    for k in range(7):   # des livres de toutes les couleurs, avec quelques trous
        z = H * (.115 + .1255 * k); v = y - .37
        while v < y + .36:
            e = hasard.uniform(.028, .055); g = H * hasard.uniform(.07, .098)
            if hasard.random() < .9: boite((.19, e - .004, g), mat(hasard.choice(livres), .8), (x + .02, v + e / 2, z + g / 2), (0, 0, 0), .004)
            v += e
def d_chat():
    """Un chat roux endormi en rond sur son coussin"""
    x, y = 3.25, .62; cyl(.36, .1, mat("sauge_fonce", .95), (x, y, .05), arrondi=.05); r = mat("#d98a45", .9); c = mat("creme", .9)
    for i in range(15): a = math.radians(-60 + i * 19); k = .6 + .4 * math.sin(math.pi * (i + 1) / 16); boule(.125 * k + .02, r, (x + .16 * math.cos(a), y + .16 * math.sin(a), .1 + .1 * k))
    hx, hy = x + .15, y - .2; boule(.115, r, (hx, hy, .2), (1, .92, .85)); boule(.05, c, (hx + .035, hy - .09, .175), (1, .8, .7)); [tour([(.045, 0), (0, .09)], r, (hx + dx, hy + dy, .27), seg=12) for dx, dy in ((-.05, -.03), (.06, .04))]; [boite((.045, .012, .01), mat("espresso"), (hx + dx, hy - .1 + dy, .215), (0, 0, 25), 0) for dx, dy in ((-.03, -.005), (.055, .035))]
    tube([(x - .1, y - .2, .15), (x + .02, y - .3, .13), (x + .14, y - .33, .12), (x + .26, y - .27, .12)], .032, r)
def facade(bouts=((0, 1.35), (2.75, P_)), porte=True):
    for a, b in bouts:
        n = round((b - a) / .3); boite((.16, b - a, .62), mat("sauge_fonce", .7), (L + .08, (a + b) / 2, .31), arrondi=.02); boite((.26, b - a + .02, .07), bois("bois", 1, "Y"), (L + .08, (a + b) / 2, .65), arrondi=.02)
        for i in range(n): boite((.03, (b - a) / n - .05, .4), mat("sauge", .7), (L + .17, a + (i + .5) * (b - a) / n, .32), arrondi=.012, seg=2)
    if not porte: return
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

def groupes_fond(aile=False, genre_sol="parquet", genre_mur="sauge"):
    """Les objets du fond, rangés : {"sol": …, "mur": …, "reste": …}"""
    if aile: return {"sol": groupe(lambda: sol(genre_sol, AILE, 0)), "mur": groupe(lambda: murs(genre_mur, AILE, 0, False)), "reste": groupe(coque_aile)}
    return {"sol": groupe(lambda: sol(genre_sol)), "mur": groupe(lambda: murs(genre_mur)), "reste": groupe(lambda: (coque(), arriere(), trottoir()))}
FONDS = {"fond": (False, None, None), "aile": (True, None, None), **{f"{a}sol-{g}": (a != "", "sol", g) for a in ("", "aile-") for g in SOLS if g != "parquet"}, **{f"{a}mur-{g}": (a != "", "mur", g) for a in ("", "aile-") for g in MURS if g != "sauge"}}  # parquet et sauge : déjà dans le fond
AILE_TABLES = [(1.55, -.95), (1.85, -2.65), (4.55, -2.3), (6.7, -1.75)]
def d_bocal():
    """Le bocal à pourboires, sur le comptoir : du verre, des pièces, une petite étiquette"""
    x, y, z = 4.93, 4.5, COMPTOIR[4] + .01; v = mat("#eef6f2", .05, verre=True)
    tour([(0, 0), (.11, 0), (.125, .03), (.125, .21), (.095, .25), (.095, .285), (.088, .285), (.088, .25), (.117, .21), (.117, .03), (0, .012)], v, (x, y, z)); hasard = random.Random(3)
    for i in range(12): cyl(.045, .014, mat("#f0b23c" if i % 3 else "#d98a3a", .35, lueur=.9), (x + hasard.uniform(-.055, .055), y + hasard.uniform(-.055, .055), z + .022 + i * .011), (hasard.uniform(-28, 28), hasard.uniform(-28, 28), 0), .004)
    boite((.17, .012, .1), mat("creme", .9), (x, y - .128, z + .1), arrondi=.006); plaque(I.coeur(.034), .012, mat("brique", .5), (x, y - .136, z + .1), (90, 0, 0), .004)
def d_diplome():
    """Le diplôme encadré, au-dessus du frigo : « Comptes bien tenus »"""
    x, z = 7.3, 2.14; y = P_ - .04; boite((.6, .05, .46), bois("espresso", 1), (x, y, z), arrondi=.015); boite((.5, .05, .36), mat("creme", .9), (x, y - .012, z), arrondi=.004); boite((.44, .05, .3), mat("lait", .9), (x, y - .018, z), arrondi=.003)
    boite((.26, .05, .028), mat("espresso"), (x - .04, y - .024, z + .085), arrondi=0); [boite((l, .05, .014), mat("#9a8d7c"), (x - .02 - (.3 - l) / 2, y - .024, z + .03 - k * .045), arrondi=0) for k, l in enumerate((.3, .3, .2))]
    cyl(.05, .02, mat("brique", .4), (x + .14, y - .05, z - .08), (90, 0, 0), .006); [boite((.03, .012, .09), mat("brique_fonce", .5), (x + .14 + dx, y - .045, z - .14), (0, r, 0), 0) for dx, r in ((-.02, -14), (.02, 14))]
COUCHES = {**{f"comptoir-{g}": (lambda g=g: comptoir(g)) for g in COMPTOIRS}, "machine": machine, "machine-rapide": lambda: machine(True), "radio": radio, "panneau": panneau,
           "facade": facade, "aile-facade": lambda: facade(((AILE, 0),), False), "chevalet": chevalet, "reverbere": reverbere, "terrasse": terrasse, "parasol": parasol, "a-louer": louer,
           "am-isolation": rideaux, "am-enseigne": am_enseigne, "am-carte_fidelite": am_carte, "am-vitrine_froide": am_vitrine, "ev-travaux_rue": ev_travaux, "ev-fete_ecole": ev_ballons,
           **{n.replace("_", "-", 1): f for n, f in list(globals().items()) if n[:2] in ("p_", "d_") and callable(f)},
           **{f"table-{g}": (lambda g=g: table(g)) for g in MOBILIER}, **{f"chaise-{g}-{c}": (lambda g=g, c=c: chaise(g, c)) for g in MOBILIER for c in "no"}}
SUPPORT = {**{n: comptoir for n in ("am-carte_fidelite", "am-vitrine_froide", "machine", "machine-rapide", "radio")}, **{n: trottoir for n in ("am-enseigne", "ev-travaux_rue", "terrasse")}, **{n: (lambda: (murs(), sol())) for n in ("am-isolation", "panneau", "d-guirlande", "d-neon", "d-plantes", "d-bibliotheque", "d-chat", "d-diplome")}, "d-bocal": comptoir}
def meubles(tables):
    """Un mobilier passe-partout, pour que son ombre tombe sur le sol du fond quel que soit le modèle choisi"""
    for x, y in tables: tourne(groupe(lambda: (cyl(.39, .04, mat("bois"), (0, 0, .72)), cyl(.03, .7, mat("bois"), (0, 0, .36)), chaise("bistrot", "n"), chaise("bistrot", "o"))), loc=(x, y, 0))


# ——— Le quartier autour du café ———
def quartier():
    random.seed(11); V = "city-kit-commercial/building-"; herbe, trot, bord = mat("#8fa06a", 1), mat("#c4b9aa", .95), mat("#a59c90", .9)
    boite((70, 70, .3), mat("#a99b86", 1), (4, 2, -.42), arrondi=0); boite((2.6, 60, .2), trot, (9.35, 2, -.2), arrondi=.02); boite((5.0, 60, .1), mat("#6d655f", .95), (13.2, 2, -.24), arrondi=0); boite((3.0, 60, .2), trot, (17.3, 2, -.2), arrondi=.02)
    for i in range(-14, 16): boite((.12, 1.0, .02), mat("#e9dfcd", .9), (13.2, i * 2.0, -.185), arrondi=0)
    for y in (9.6, 9.95, 10.3, 10.65, 11.0, 11.35): boite((4.6, .22, .02), mat("#e9dfcd", .9), (13.2, y, -.185), arrondi=0)
    for i in range(-46, 50): boite((2.58, .02, .012), bord, (9.35, i * .6 + 2, -.098), arrondi=0)
    boite((8.1, 7.6, .16), herbe, (4, -4.2, -.2), arrondi=.03); boite((40, 60, .16), herbe, (39, 2, -.2), arrondi=.03)
    # les voisins : crème, brique et sauge, comme le café
    toits = {"creme": "#efe0c8", "brique": "#c98468", "sauge": "#a9bb9d", "ocre": "#e0b878", "rose": "#e3b8a6", "bleu": "#a9bcc4"}
    def immeuble(l, h, x, y, rot, c):
        o = modele(V + l, h, (x, y, -.12), rot)
        for q in o:
            for m in q.data.materials:
                for n in (m.node_tree.nodes if m and m.use_nodes else []):
                    if n.type == "BSDF_PRINCIPLED" and n.inputs["Base Color"].is_linked:
                        nt = m.node_tree; src = n.inputs["Base Color"].links[0].from_socket; mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"; mix.inputs[0].default_value = 1; nt.links.new(src, mix.inputs[6]); mix.inputs[7].default_value = lin(toits[c]); nt.links.new(mix.outputs[2], n.inputs["Base Color"])
    for a in ((("d", 6.6, 5.2, 11.2, 0, "ocre")), ("a", 6.2, .4, 10.6, 90, "creme"), ("e", 8.6, 5.0, 17.0, 90, "brique"), ("b", 7.6, -.8, 16.4, 0, "bleu"), ("g", 8.4, -5.0, 11.0, 0, "rose"), ("c", 6.4, -4.4, 5.2, 90, "brique"), ("h", 7.0, -4.6, -.6, 90, "creme"), ("k", 7.6, -4.9, -6.6, 90, "sauge"),
              ("f", 9.0, -10.4, 4.6, 90, "ocre"), ("i", 9.6, -10.4, -2.2, 90, "bleu"), ("n", 9.4, -11, 11.6, 0, "creme"), ("j", 8.6, -10.8, -9.4, 90, "rose"), ("m", 9.8, 4.8, 24, 0, "sauge"), ("l", 10, -4.6, 22.5, 0, "ocre"), ("e", 8, -4.8, -13.2, 90, "ocre")): immeuble(*a)
    def arbre(x, y, k=1.):
        cyl(.09 * k, 1.2 * k, bois("brun", 1, "Z"), (x, y, .5 * k), arrondi=.01)
        for i in range(5): a = i * 1.3; boule((.62 - .05 * i) * k, mat(("#7f9c66", "#6f8f5c", "#8fab72")[i % 3], .95), (x + .34 * math.cos(a) * k, y + .34 * math.sin(a) * k, (1.45 + .22 * i) * k))
    for x, y, k in ((1.2, -6.3, 1.1), (6.6, -6.8, 1.), (3.6, -7.4, .8), (10.3, 7.9, .9), (10.3, 13.2, 1.), (10.3, -5.4, .95), (10.3, -10, 1.), (18.4, -8, 1.3), (20.5, -3, 1.5), (19.4, 2.2, 1.2), (21, 7, 1.5), (19.2, 11.5, 1.3), (22.5, 15, 1.6), (23, -7, 1.6), (17.6, -12.5, 1.2), (-1.5, -10.2, 1.2)): arbre(x, y, k)
    for i in range(13): boule(.3 + .06 * (i % 3), mat(("sauge_fonce", "#6d8f60")[i % 2], .9), (.3 + i * .62, -5.0, .1))
    for y in (-3.5, 14): cyl(.05, 2.6, mat("noir", .5), (15.95, y, 1.2)); tour([(0, 0), (.1, 0), (.17, .3), (.2, .32), (.05, .48), (0, .5)], mat("#ffe6b0", .3, lueur=.7), (15.95, y, 2.5))
    for y in (-1.2, 5.4): boite((.5, 1.7, .08), bois("bois", 1, "Y"), (18.2, y, .4), arrondi=.02); boite((.08, 1.7, .4), bois("bois", 1, "Y"), (18.45, y, .68), arrondi=.02); [boite((.4, .08, .44), mat("noir"), (18.2, y + d, .16), arrondi=.01) for d in (-.6, .6)]
    # deux voitures garées
    for y, c in ((-6.2, "brique"), (5.8, "bleu")):
        boite((1.5, 3.1, .55), mat(c, .3), (11.65, y, .28), arrondi=.2, seg=6); boite((1.3, 1.6, .5), mat("#46525c", .2), (11.65, y + .1, .72), arrondi=.18, seg=6); boite((1.2, 1.3, .1), mat(c, .3), (11.65, y + .1, .98), arrondi=.05)
        for dx in (-.72, .72):
            for dy in (-.95, .95): cyl(.27, .16, mat("noir", .8), (11.65 + dx, y + dy, .08), (0, 90, 0), .04)
VILLE = (-1160, -760, 4000, 2900); VILLE_K = .5   # coin et taille dans l'image de la salle ; dessinée à moitié de l'échelle
def rendre_ville():
    s = reset(28); x, y, w, h = VILLE; k = VILLE_K; x0, y0, *_ = cadre(); quartier(); camera_iso(s, int(w * k), int(h * k), (0, 0, 0), ((-x0 - x) / w, (-y0 - y) / h), PX * k); lumieres(); im = rend()
    # les bords se fondent dans le brun de la page
    W_, H = im.size; bg = Image.new("RGBA", im.size, C["espresso"]); bg.alpha_composite(im); m = Image.new("L", (100, 72)); m.putdata([max(0, min(255, int(255 * (1.32 - 1.15 * math.hypot((i - 49.5) / 50, (j - 35.5) / 36) ** 2.2)))) for j in range(72) for i in range(100)]); m = m.resize(im.size, Image.BICUBIC)
    bg.putalpha(m); ecrit(bg, os.path.join(IMAGES, "salle", "quartier.webp"), 72); print("quartier", bg.size, flush=True); note("quartier", [x, y, x + w, y + h])


def cadre():
    q = [ecran((x, y, z)) for x in (-.25, L + .2) for y in (-.12, P_ + .25) for z in (-.35, H_ + .1)] + [ecran((x, y, z)) for x in (L, RUE + .1) for y in (-.12, P_ + .25) for z in (-.38, 3.0)]
    q = [p for p in q]; x0, x1 = min(p[0] for p in q) - MARGE, max(p[0] for p in q) + MARGE; y0, y1 = min(p[1] for p in q) - MARGE, max(p[1] for p in q) + MARGE; return x0, y0, math.ceil(x1 - x0), math.ceil(y1 - y0)
def camera(s):
    x0, y0, w, h = cadre(); ox, oy = -x0, -y0; camera_iso(s, w, h, (0, 0, 0), (ox / w, oy / h)); return w, h


def note(nom, b): d = os.path.join(tempfile.gettempdir(), "salle-couches"); os.makedirs(d, exist_ok=True); json.dump(b, open(f"{d}/{nom}.json", "w"))
MARGES = (900, 60, 60, 900)   # place en plus autour du cadre (gauche, haut, droite, bas) : la grande salle dépasse de l'image de base
def rendre(nom):
    if nom == "quartier": return rendre_ville()
    s = reset(40); x0, y0, w0, h0 = cadre(); x0 -= MARGES[0]; y0 -= MARGES[1]; w, h = w0 + MARGES[0] + MARGES[2], h0 + MARGES[1] + MARGES[3]; camera_iso(s, w, h, (0, 0, 0), (-x0 / w, -y0 / h))
    if nom in FONDS:
        aile, quoi, genre = FONDS[nom]; g = groupes_fond(aile, **({f"genre_{quoi}": genre} if quoi else {})); obs = [o for l in g.values() for o in l]
        ombres = groupe((lambda: meubles(AILE_TABLES)) if aile else (lambda: (meubles(TABLES), comptoir(), facade(), chevalet(), reverbere())))
        if aile: ombres += groupe(lambda: (coque(), murs(), facade(), facade(((AILE, 0),), False)))
        else: ombres += groupe(lambda: None)
        for o in ombres: o.visible_camera = False; o.visible_glossy = False
        if quoi:   # une variante : on ne garde à l'image que le sol, ou que les murs
            for n, l in g.items():
                if n != quoi:
                    for o in l: o.is_holdout = True
        q = [ecran(p) for p in points(g[quoi] if quoi else obs)]; marge = 6
    else:
        if nom in SUPPORT:
            for o in groupe(SUPPORT[nom]): o.is_shadow_catcher = True; o.visible_glossy = False
        marge = 45 if nom in SUPPORT else 6; q = [ecran(p) for p in points(groupe(COUCHES[nom]))]
    zone = (max(0, int(min(p[0] for p in q) - x0) - marge), max(0, int(min(p[1] for p in q) - y0) - marge), min(w, int(max(p[0] for p in q) - x0) + marge), min(h, int(max(p[1] for p in q) - y0) + marge))
    # on ne calcule que la zone utile de l'image
    r = s.render; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x = zone[0] / w, zone[2] / w; r.border_min_y, r.border_max_y = 1 - zone[3] / h, 1 - zone[1] / h
    lumieres(); im = rend(); seuil = 14 if nom in SUPPORT else 4
    if nom in SUPPORT: im.putalpha(im.getchannel("A").point(lambda v: 0 if v <= seuil else v))
    c = im.getchannel("A").point(lambda v: 255 if v > seuil else 0).getbbox(); b = [c[0] + zone[0] - MARGES[0], c[1] + zone[1] - MARGES[1], c[2] + zone[0] - MARGES[0], c[3] + zone[1] - MARGES[1]]; ecrit(im.crop(c), os.path.join(IMAGES, "salle", nom + ".webp"), 84); print(nom, b, im.size, flush=True); note(nom, b)


def plan():
    """Assemble src/ui/salle.json : où poser chaque couche, et où tombe un point du sol à l'écran"""
    d = os.path.join(tempfile.gettempdir(), "salle-couches"); x0, y0, w, h = cadre(); ex, ey, ez = (ecran(v) for v in ((1, 0, 0), (0, 1, 0), (0, 0, 1)))
    r = lambda v: round(v, 3)
    json.dump({"w": w, "h": h, "origin": [r(-x0), r(-y0)], "x": [r(v) for v in ex], "y": [r(v) for v in ey], "z": [r(v) for v in ez], "layers": {n: json.load(open(f"{d}/{n}.json")) for n in TOUT}, "tables": {"salle": TABLES, "aile": AILE_TABLES, "terrasse": TERRASSE}}, open(os.path.join(JEU, "src", "ui", "salle.json"), "w"), ensure_ascii=False, indent=1)


TOUT = ["quartier", *FONDS, *COUCHES]
if __name__ == "__main__":
    a = sys.argv[1:]
    if a and a[0] == "plan": plan(); sys.exit()
    part, total = map(int, (a[0] if a else "0/1").split("/")); motif = a[1] if len(a) > 1 else "."
    for n in [n for n in TOUT if re.search(motif, n)][part::total]: rendre(n)

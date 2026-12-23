"""Les quatre décors, un par classe. Même table, même cahier, même caméra : seuls la pièce, la lumière et les objets changent.

PLACES : où se pose chaque objet acheté → (x, y, z, rotation, échelle). z > 0 : posé sur une étagère ou accroché.
"""
import math
import random

import bpy
from mathutils import Vector

from outils import (ambiance, anneau, boite, boule, coins_ronds, crayon, cylindre, fil, groupe, lampe, matiere, plaque, prisme, rectangle, rond, texte, tour)

BOIS = lambda c="bois": matiere(c, 0.5, grain=0.3)
MUR = 2.5  # le mur du fond
CAHIER = dict(l=1.18, h=1.62, y=-1.0, z=0.075)  # une page : largeur, hauteur ; centre du cahier ; hauteur du papier

CAHIERS = {"6e": "bleu", "5e": "corail", "4e": "vert", "3e": "lilas"}

PLACES = {
    "6e": {
        "6e-angles": (-2.5, 0.35, 0, 20, 0.98), "6e-calcul-mental": (-1.72, 1.0, 0, 0, 1.0), "6e-perimetres-et-aires": (-0.78, 1.05, 0, 0, 1.08), "6e-durees-et-conversions": (0.2, 1.1, 0, -4, 1.0), "6e-pourcentages-simples": (1.18, 1.05, 0, -6, 0.98),
        "6e-fractions-simples": (2.05, 0.6, 0, -8, 0.95), "6e-nombres-decimaux": (-1.95, -0.85, 0, 12, 0.72), "6e-divisions": (1.98, -0.85, 0, -14, 0.72),
    },
    "5e": {
        "5e-nombres-relatifs": (-2.45, 0.9, 0, 10, 1.1), "5e-proportionnalite": (-1.6, 1.15, 0, 8, 1.05), "5e-priorites-et-distributivite": (-0.45, 1.05, 0, 0, 1.0), "5e-aires-et-volumes": (0.75, 1.0, 0, -6, 1.02), "5e-angles-et-triangles": (1.8, 1.05, 0, -10, 1.0),
        "5e-fractions": (2.2, -0.2, 0, -20, 0.92), "5e-calcul-mental": (-1.95, -0.25, 0, 0, 0.98), "5e-expressions-litterales": (-2.0, -1.15, 0, 14, 0.68),
    },
    "4e": {
        "4e-puissances": (-0.1, 1.25, 0, 0, 1.12), "4e-nombres-relatifs": (-2.55, 1.15, 0, 8, 1.0), "4e-statistiques-et-probabilites": (2.35, 1.1, 0, -16, 1.0), "4e-calcul-litteral": (-1.38, 1.0, 0, 6, 1.0), "4e-equations": (1.2, 0.95, 0, -8, 0.98),
        "4e-fractions": (-1.85, 0.12, 0, 14, 0.88), "4e-pourcentages": (2.3, 0.05, 0, -14, 0.8), "4e-priorites-operatoires": (-2.0, -1.0, 0, 16, 0.76), "4e-pythagore": (0.05, 0.38, 0, 0, 0.8), "4e-proportionnalite": (2.12, -1.0, 0, -12, 0.74), "4e-calcul-mental": (-2.52, 0.0, 0, 0, 0.8),
    },
    "3e": {
        "3e-pythagore-thales-trigonometrie": (-1.55, 1.2, 0, 24, 1.25), "3e-calcul-fractionnaire": (2.4, 1.3, 0, -14, 1.05), "3e-fonctions": (1.2, 1.35, 0, -6, 1.0), "3e-volumes": (-0.1, 1.2, 0, 0, 0.95), "3e-puissances-de-10": (-2.65, 0.9, 0, 16, 1.05),
        "3e-statistiques": (2.0, 0.4, 0, -12, 0.74), "3e-proportionnalite": (-0.62, 0.35, 0, 0, 0.8), "3e-nombres-et-divisibilite": (-1.98, 0.05, 0, 0, 0.86), "3e-equations": (2.3, -0.75, 0, -8, 0.86), "3e-probabilites": (-2.0, -1.05, 0, 10, 0.68), "3e-developper-factoriser": (0.6, 0.35, 0, 0, 0.74),
    },
}


NUIT = False  # la même pièce, la nuit : seule la lampe de chevet éclaire
FINITION = None  # le plateau choisi (perso.BUREAUX), sinon celui de la pièce
LAMPE = (2.88, 1.8)


def table(m, bord):
    if FINITION:
        m, bord = FINITION()
    return [boite((14, 4.6, 0.3), m, (0, 0.2, -0.3), arrondi=0.06), boite((14, 0.12, 0.36), bord, (0, -2.12, -0.36), arrondi=0.05)]


def lampe_de_chevet():
    """Au fond à droite du bureau ; éteinte le jour, allumée la nuit"""
    x, y = LAMPE
    tour([(0.2, 0), (0.21, 0.02), (0.2, 0.05), (0.1, 0.075)], matiere("or_", 0.25, 1), (x, y, 0), arrondi=0.01)
    boule(0.2, matiere("menthe", 0.2), (x, y, 0.25), (1, 1, 0.95))
    tour([(0.05, 0.43), (0.035, 0.46), (0.03, 0.72)], matiere("or_", 0.25, 1), (x, y, 0))
    abat = tour([(0.42, 0.66), (0.27, 1.22), (0.26, 1.22), (0.41, 0.66)], matiere("#ffb35c", 0.8, lumiere=1.15) if NUIT else matiere("creme", 0.9), (x, y, 0))
    for h, r in ((0.665, 0.418), (1.215, 0.268)):
        anneau(r, 0.014, matiere("#ff9d3f", 0.8, lumiere=0.8) if NUIT else matiere("jaune", 0.8), (x, y, h))
    if NUIT:
        abat.visible_shadow = False
        a = boule(0.11, matiere("#fff0c4", 1, lumiere=5), (x, y, 0.84)); a.visible_shadow = False


def nuit():
    """On éteint tout : il reste un clair de lune bleu, et la lampe"""
    for o in bpy.context.scene.objects:
        if o.type == "LIGHT" and o.data.type == "AREA":
            o.data.energy *= 0.075; o.data.color = (0.42, 0.52, 1.0)
    ambiance("#4a58a8", "#2a2a52", 0.2)
    x, y = LAMPE
    lampe("POINT", (x, y - 0.05, 0.86), (0, 0, 0), 62, "#ffb45e").data.shadow_soft_size = 0.14
    lampe("AREA", (x - 0.35, y - 0.5, 1.5), (-0.3, -0.9, 0), 105, "#ffbd70", 0.45)


def piece(classe):
    DECORS[classe]()
    lampe_de_chevet()
    if NUIT:
        nuit()


def cahier(couleur="bleu"):
    c = CAHIER
    p = [boite((2 * c["l"] + 0.16, c["h"] + 0.14, 0.03), couleur, (0, c["y"], 0), arrondi=0.012)]
    lignes, marge = matiere("#b9cdf5", 0.7), matiere("#ff9aa5", 0.7)
    for s in (-1, 1):
        for k in range(4):  # l'épaisseur des pages
            p.append(boite((c["l"] - k * 0.012, c["h"] - k * 0.01, 0.012), matiere("#fffdf6", 0.75), (s * c["l"] / 2, c["y"], 0.028 + k * 0.0112), arrondi=0.004))
        for k in range(12):
            p.append(boite((c["l"] - 0.06, 0.006, 0.001), lignes, (s * c["l"] / 2, c["y"] + c["h"] / 2 - 0.2 - k * 0.115, c["z"] - 0.0002), arrondi=0))
        p.append(boite((0.007, c["h"] - 0.05, 0.0012), marge, (s * c["l"] / 2 - c["l"] / 2 + 0.17, c["y"], c["z"] - 0.0002), arrondi=0))
    p += [anneau(0.055, 0.011, matiere("gris", 0.22, 1), (0, c["y"] - c["h"] / 2 + 0.14 + i * 0.148, c["z"] - 0.01), (90, 0, 0)) for i in range(10)]
    return p


def livres(x0, x1, y, z, graine, couleurs, penche=True):
    r, x = random.Random(graine), x0
    while x < x1 - 0.1:
        e, h, c = r.uniform(0.09, 0.19), r.uniform(0.5, 0.82), r.choice(couleurs)
        if penche and r.random() < 0.07 and x < x1 - 0.5:
            boite((e, 0.5, h), c, (x + 0.16, y, z), (0, -13, 0), 0.015); x += e + 0.22; continue
        boite((e, 0.55, h), c, (x + e / 2, y, z), arrondi=0.018)
        for k in ((0.12,), (0.1, 0.16), (0.5,))[r.randrange(3)]:
            boite((e * 1.01, 0.552, 0.025), r.choice(("creme", "jaune")), (x + e / 2, y - 0.001, z + h * (1 - k) - 0.03), arrondi=0)
        x += e + 0.006


def arbre(x, z, y, k, c="vert"):
    boule(0.3 * k, matiere(c, 0.9), (x, y, z), (1, 0.4, 1.1))


def chambre():
    """6e : une chambre, un matin de septembre"""
    table(BOIS("bois_clair"), BOIS("bois"))
    boite((16, 0.1, 9), matiere("#bfe8dd", 0.9), (0, MUR + 0.05, -2), arrondi=0)
    pois = matiere("#d6f2ea", 0.9)
    for i in range(-9, 10):
        for k in range(9):
            cylindre(0.045, 0.012, pois, (i * 0.62 + (0.31 if k % 2 else 0), MUR, -0.3 + k * 0.5), (90, 0, 0), 0.002, 20)
    # la fenêtre
    x, z, l, h = -0.05, 2.02, 2.5, 1.95
    boite((l, 0.02, h), matiere("#16205a" if NUIT else "#8fd3ff", 1, lumiere=0.7 if NUIT else 0.9), (x, MUR - 0.02, z - h / 2), arrondi=0)
    boite((l, 0.02, 0.55), matiere("#26357c" if NUIT else "#cdeeff", 1, lumiere=0.6 if NUIT else 0.8), (x, MUR - 0.03, z - h / 2), arrondi=0)
    for a, b, k in ((-0.8, 0.55, 0.2), (-0.6, 0.62, 0.27), (-0.36, 0.55, 0.19), (0.5, 0.2, 0.14), (0.66, 0.25, 0.19), (0.84, 0.2, 0.13)):
        boule(k, matiere("#46539c", 1, lumiere=0.35) if NUIT else matiere("blanc", 1, lumiere=0.55), (x + a, MUR - 0.05, z + b), (1.25, 0.1, 0.8))
    cylindre(0.24, 0.02, matiere("#fff0c0" if NUIT else "#ffe27a", 1, lumiere=1.4), (x + 0.75, MUR - 0.035, z + 0.62), (90, 0, 0), 0.002)
    for base, amp, phase, c, y in ((0.75, 0.16, 0.4, "#a5e0a0", 0.04), (0.5, 0.18, 2.6, "#79cc8c", 0.05), (0.3, 0.12, 4.4, "#56b87c", 0.06)):  # les collines
        plaque([(x + l * (i / 24 - 0.5), z - h / 2 + base + amp * math.sin(phase + 5 * i / 24)) for i in range(25)] + [(x + l / 2, z - h / 2), (x - l / 2, z - h / 2)], 0.004, matiere({"#a5e0a0": "#2f4f86", "#79cc8c": "#24407a", "#56b87c": "#1a3168"}[c] if NUIT else c, 1, lumiere=0.25), (0, MUR - y, 0), (90, 0, 0), 0)
    if NUIT:
        n = random.Random(3)
        for i in range(34):
            boule(n.choice((0.011, 0.015, 0.022)), matiere("#fff3c8", 1, lumiere=5), (x + n.uniform(-1.15, 1.15), MUR - 0.04, z + n.uniform(0.0, 0.92)), (1, 0.3, 1))
    cadre = matiere("blanc", 0.5)
    for dx in (-l / 2, 0, l / 2):
        boite((0.1, 0.12, h + 0.1), cadre, (x + dx, MUR - 0.08, z - h / 2 - 0.05), arrondi=0.02)
    for dz in (-h / 2, 0.12, h / 2):
        boite((l + 0.02, 0.1, 0.09), cadre, (x, MUR - 0.075, z + dz - 0.045), arrondi=0.015)
    boite((l + 0.4, 0.34, 0.09), cadre, (x, MUR - 0.17, z - h / 2 - 0.12), arrondi=0.025)
    fil([(x - l / 2 - 0.45, MUR - 0.25, z + h / 2 + 0.16), (x + l / 2 + 0.45, MUR - 0.25, z + h / 2 + 0.16)], 0.03, BOIS())
    for s in (-1, 1):
        for k in range(6):
            fil([(x + s * (l / 2 + 0.36 - k * 0.075), MUR - 0.22 - 0.05 * (k % 2), z + h / 2 + 0.16), (x + s * (l / 2 + 0.36 - k * 0.055), MUR - 0.22 - 0.05 * (k % 2), z - h / 2 - 0.1)], 0.058, matiere("jaune", 0.9))
    # l'étagère de droite et ses trésors
    boite((1.5, 0.4, 0.07), BOIS("bois"), (2.55, MUR - 0.2, 1.75), arrondi=0.02); boite((1.5, 0.4, 0.07), BOIS("bois"), (-2.65, MUR - 0.2, 1.75), arrondi=0.02)
    livres(-3.3, -2.35, MUR - 0.28, 1.82, 4, ("corail", "bleu", "menthe", "lilas", "orange"), False)
    boule(0.27, matiere("ciel", 0.3), (2.35, MUR - 0.25, 2.2)); anneau(0.31, 0.014, matiere("or_", 0.25, 1), (2.35, MUR - 0.25, 2.2), (90, 25, 0)); tour([(0.16, 0), (0.14, 0.04), (0.03, 0.09)], BOIS("bois_fonce"), (2.35, MUR - 0.25, 1.82))
    for a, b, k in ((-0.08, 0.1, 0.12), (0.1, -0.05, 0.1), (-0.02, -0.14, 0.07)):
        boule(k, "vert", (2.35 + a, MUR - 0.44 + abs(a) * 0.3, 2.2 + b), (1.1, 0.35, 0.9))
    # les fanions
    lettres, c = "MATHS", ("corail", "jaune", "bleu", "menthe", "lilas")
    pts = [(-3.4 + 6.8 * i / 30, MUR - 0.45, 3.12 - 0.34 * math.sin(math.pi * i / 30)) for i in range(31)]
    fil(pts, 0.012, "blanc")
    for i in range(9):
        t = (i + 0.5) / 9; px, pz = -3.4 + 6.8 * t, 3.12 - 0.34 * math.sin(math.pi * t)
        prisme([(-0.2, 0), (0, -0.4), (0.2, 0)][::-1], 0.03, matiere(c[i % 5], 0.8), (px, MUR - 0.45, pz), arrondi=0.008)
        if 2 <= i <= 6:
            texte(lettres[i - 2], 0.24, "blanc", (px, MUR - 0.475, pz - 0.13), relief=0.004)
    lampe("AREA", (-3.6, -2.2, 5.2), (0, 0, 0), 420, "#fff2d8", 2.6); lampe("AREA", (3.8, -2.5, 3.0), (0, 0.4, 0.4), 90, "#dcebff", 3.2); lampe("AREA", (0, 1.9, 3.3), (0, 0, 0), 90, "#e8f6ff", 2.0)
    ambiance("#f1f7ff", "#e6cfae", 0.55)


def salle_de_classe():
    """5e : une salle de classe, l'après-midi"""
    table(BOIS("bois"), BOIS("bois_fonce"))
    boite((16, 0.1, 9), matiere("#fff0cf", 0.9), (0, MUR + 0.05, -2), arrondi=0); boite((16, 0.06, 1.2), matiere("#8ccfc6", 0.8), (0, MUR - 0.02, -0.6), arrondi=0.02); boite((16, 0.1, 0.08), BOIS("bois_fonce"), (0, MUR - 0.04, 0.58), arrondi=0.02)
    # le grand tableau vert
    x, z, l, h = 0, 2.0, 4.3, 1.95
    boite((l + 0.2, 0.1, h + 0.2), BOIS("bois"), (x, MUR - 0.05, z - h / 2 - 0.1), arrondi=0.03); boite((l, 0.04, h), matiere("#2b7a5b", 0.9), (x, MUR - 0.1, z - h / 2), arrondi=0.01); boite((l * 0.7, 0.24, 0.05), BOIS("bois"), (x, MUR - 0.2, z - h / 2 - 0.12), arrondi=0.015)
    craie, y = matiere("#f3fbf4", 0.9), MUR - 0.135
    trait = lambda pts, m=craie, e=0.014: fil([(a, y, b) for a, b in pts], e, m)
    trait([(-1.75, 1.42), (-0.75, 1.42), (-1.75, 2.35), (-1.75, 1.42)]); trait([(-1.63, 1.42), (-1.63, 1.54), (-1.75, 1.54)], e=0.01)
    texte("3", 0.24, matiere("jaune", 0.9), (-1.9, y, 1.9), relief=0.002); texte("4", 0.24, matiere("jaune", 0.9), (-1.25, y, 1.27), relief=0.002); texte("5", 0.24, matiere("rose", 0.9), (-1.1, y, 2.02), relief=0.002)
    texte("2(x + 3)", 0.38, craie, (0.2, y, 2.55), relief=0.002); texte("= 2x + 6", 0.38, matiere("jaune", 0.9), (0.2, y, 2.12), relief=0.002)
    trait([(1.55 + 0.4 * math.cos(a / 8), 2.08 + 0.4 * math.sin(a / 8)) for a in range(51)]); trait([(1.55, 2.08), (1.95, 2.08)], matiere("rose", 0.9)); texte("r", 0.22, matiere("rose", 0.9), (1.75, y, 2.18), relief=0.002)
    trait([(-0.3, 1.55), (0.7, 1.55)], e=0.01)
    for i in range(6):
        trait([(-0.3 + i * 0.2, 1.5), (-0.3 + i * 0.2, 1.6)], e=0.009)
    for a, c in ((-0.6, "blanc"), (-0.42, "jaune"), (-0.2, "rose")):
        boite((0.14, 0.04, 0.035), c, (a, MUR - 0.24, z - h / 2 - 0.07), arrondi=0.012)
    boite((0.3, 0.12, 0.09), "bleu", (0.8, MUR - 0.24, z - h / 2 - 0.07), arrondi=0.02)
    # affiches et étagère
    for s, c, t in ((-1, "ciel", "π"), (1, "lilas", "√")):
        boite((0.78, 0.02, 1.02), "blanc", (s * 2.85, MUR - 0.02, 1.62), (0, s * 2, 0), 0.01); boite((0.68, 0.02, 0.92), c, (s * 2.85, MUR - 0.03, 1.67), (0, s * 2, 0), 0.01); texte(t, 0.72, "blanc", (s * 2.85, MUR - 0.045, 2.14), relief=0.01)
        cylindre(0.04, 0.05, "corail", (s * 2.85, MUR - 0.03, 2.56), (90, 0, 0), 0.012)
    lampe("AREA", (3.8, -2.0, 4.6), (0, 0, 0), 430, "#fff0d2", 2.4); lampe("AREA", (-3.6, -2.4, 3.0), (0, 0.4, 0.4), 130, "#dfeaff", 3.2); lampe("AREA", (0, 1.7, 3.6), (0, 1.2, 0), 70, "#fff0d0", 2.2)
    ambiance("#f6f8ff", "#dcc6a8", 0.6)


def cdi():
    """4e : le CDI, en fin de journée"""
    table(BOIS("#c08d62"), BOIS("#80533a"))
    boite((16, 0.1, 9), matiere("#7a4a38", 0.9), (0, MUR + 0.55, -2), arrondi=0)
    m = BOIS("#b07a52")
    for x in (-3.5, -1.2, 1.2, 3.5):
        boite((0.1, 0.62, 4.4), m, (x, MUR + 0.25, -0.4), arrondi=0.02)
    for z in (0.62, 1.62, 2.62, 3.62):
        boite((7.2, 0.58, 0.08), m, (0, MUR + 0.255, z - 0.085), arrondi=0.015)
    c = ("corail", "bleu", "jaune", "menthe", "lilas", "encre", "orange", "#c94f6d", "#3d8f8a", "creme")
    for i, (x0, x1) in enumerate(((-3.42, -1.27), (-1.13, 1.13), (1.27, 3.42))):
        for k, z in enumerate((-0.35, 0.62, 1.62, 2.62)):
            if (i, k) == (1, 2):  # une niche : la lampe et la plante
                livres(x0 + 1.55, x1 - 0.02, MUR + 0.2, z, 40, c, False)
            elif (i, k) == (0, 3):
                livres(x0 + 0.02, x1 - 0.8, MUR + 0.2, z, 41, c)
            else:
                livres(x0 + 0.02, x1 - (0.0 if (i + k) % 2 else 0.35), MUR + 0.2, z, 7 * i + k, c)
    tour([(0.15, 0), (0.19, 0.24), (0.21, 0.27), (0.17, 0.27), (0, 0.24)], "creme", (0.05, MUR + 0.1, 1.62), arrondi=0.01)
    for i in range(9):
        a = i * 2.4; r = 0.2 + 0.03 * (i % 3)
        fil([(0.05, MUR + 0.1, 1.85), (0.05 + r * 0.5 * math.cos(a), MUR + 0.1 + r * 0.4 * math.sin(a), 2.2), (0.05 + r * 1.3 * math.cos(a), MUR + 0.05 + r * 0.6 * math.sin(a), 2.12 + 0.1 * (i % 3))], 0.028, matiere("vert", 0.7), courbe=True)
    cylindre(0.13, 0.03, matiere("or_", 0.25, 1), (-0.72, MUR + 0.05, 1.62)); fil([(-0.72, MUR + 0.05, 1.63), (-0.72, MUR + 0.05, 2.0)], 0.018, matiere("or_", 0.25, 1))
    tour([(0.24, 0), (0.13, 0.27)], matiere("#ffdf9a", 0.8, lumiere=2.2), (-0.72, MUR + 0.05, 1.98))
    # la guirlande lumineuse
    pts = [(-3.4 + 6.8 * i / 40, MUR - 0.12, 3.32 - 0.2 * abs(math.sin(2 * math.pi * i / 40))) for i in range(41)]
    fil(pts, 0.012, "bois_fonce")
    for p in pts[1::3]:
        boule(0.05, matiere("#ffd98a", 0.5, lumiere=5), (p[0], p[1], p[2] - 0.05), (1, 1, 1.25))
    lampe("AREA", (-3.4, -2.6, 4.6), (0, 0, 0), 400, "#ffe2bd", 2.4); lampe("AREA", (3.8, -2.0, 3.0), (0, 0.4, 0.4), 170, "#cfd8ff", 3); lampe("POINT", (-0.72, MUR - 0.4, 2.0), (0, 0, 0), 25, "#ffc97a"); lampe("AREA", (0, 0.6, 4.4), (0, 2.6, 1.8), 110, "#ffd6a0", 2.4)
    ambiance("#f3ecff", "#a58672", 0.5)


def observatoire():
    """3e : l'observatoire, la nuit d'avant le brevet"""
    table(BOIS("#96613f"), BOIS("#5d3a29"))
    x, z, r = 0, 1.92, 1.22
    mur = matiere("#5a649c", 0.9)
    plaque([(-8, -2), (8, -2), (8, 7), (-8, 7)], 0.1, mur, (0, MUR + 0.05, 0), (90, 0, 0), 0, (rond(r, 72, x, z),))
    for s in (-1, 1):  # moulures
        for k in range(2):
            fil([(a, MUR - 0.01, b) for a, b in rectangle(1.5, 1.9 if k else 1.75, 0.05, s * (2.45), 1.95)], 0.018 if k else 0.008, matiere("#7681b8", 0.8), ferme=True)
    boite((9, 0.02, 9), matiere("#141c4e", 1, lumiere=0.7), (0, MUR + 1.2, -2), arrondi=0)
    n = random.Random(5)
    for i in range(70):
        a, b = n.uniform(-1.9, 1.9), n.uniform(0.5, 3.8)
        boule(n.choice((0.012, 0.016, 0.024, 0.034)), matiere("#fff3c8", 1, lumiere=6), (a, MUR + 1.1, b))
    boule(0.42, matiere("#ffeec2", 1, lumiere=1.1), (0.6, MUR + 0.9, 2.5), (1, 0.4, 1))
    for a, b, k in ((0.48, 2.63, 0.08), (0.72, 2.38, 0.11), (0.66, 2.7, 0.05)):
        boule(k, matiere("#efd79c", 1, lumiere=0.7), (a, MUR + 0.74, b), (1, 0.12, 1))
    cs = [(-0.95, 2.05), (-0.7, 2.4), (-0.35, 2.27), (-0.12, 2.6), (-0.35, 2.27), (-0.3, 1.85)]  # une constellation
    fil([(a, MUR + 1.05, b) for a, b in cs], 0.006, matiere("#9fb2ff", 1, lumiere=1.5))
    for a, b in cs:
        boule(0.04, matiere("#fff3c8", 1, lumiere=8), (a, MUR + 1.0, b))
    for base, ph, c, y in ((1.12, 0.3, "#2b3a86", 0.6), (0.92, 2.1, "#1e2a68", 0.5)):
        plaque([(-2.4 + 4.8 * i / 24, base + 0.13 * math.sin(ph + i * 0.55)) for i in range(25)] + [(2.4, 0), (-2.4, 0)], 0.01, matiere(c, 1, lumiere=0.4), (0, MUR + y, 0), (90, 0, 0), 0)
    anneau(r, 0.075, matiere("or_", 0.3, 1), (x, MUR - 0.03, z), (90, 0, 0)); anneau(r + 0.14, 0.03, matiere("or_", 0.3, 1), (x, MUR - 0.01, z), (90, 0, 0))
    fil([(x, MUR - 0.01, z - r), (x, MUR - 0.01, z + r)], 0.028, matiere("or_", 0.3, 1)); fil([(x - r, MUR - 0.01, z), (x + r, MUR - 0.01, z)], 0.028, matiere("or_", 0.3, 1))
    # le mobile des planètes
    for a, long, k, c, an in ((-2.85, 0.75, 0.17, "orange", 0), (-2.3, 1.2, 0.2, "jaune", 1), (-1.8, 0.6, 0.11, "menthe", 0), (2.0, 0.7, 0.14, "corail", 0), (2.5, 1.15, 0.22, "ciel", 0), (2.98, 0.65, 0.13, "lilas", 1)):
        fil([(a, 1.95, 4.4), (a, 1.95, 3.35 - long + k)], 0.006, "blanc"); boule(k, matiere(c, 0.5), (a, 1.95, 3.35 - long))
        if an:
            anneau(k * 1.6, 0.016, matiere("creme", 0.5), (a, 1.95, 3.35 - long), (18, 14, 0))
    # la lampe de bureau, à droite
    lampe("AREA", (-3.2, -2.4, 4.4), (0, -0.3, 0), 330, "#ffd9a0", 1.8); lampe("AREA", (3.8, -2.2, 3.4), (0, 0.4, 0.4), 150, "#c4cfff", 3); lampe("AREA", (0.4, 2.3, 3.2), (0, 0, 0), 90, "#c4d0ff", 1.6); lampe("AREA", (0, -0.6, 4.6), (0, 2.5, 1.8), 130, "#d5dbff", 2.6)
    ambiance("#a5b0e0", "#6e5c66", 0.5)


DECORS = {"6e": chambre, "5e": salle_de_classe, "4e": cdi, "3e": observatoire}

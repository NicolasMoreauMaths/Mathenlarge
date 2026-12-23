"""Les objets du jeu, un par amélioration (même nom que son « id » dans ameliorations.json), puis ceux des boutons."""
import math

from outils import (anneau, boite, boule, coins_ronds, crayon, cylindre, etoile, fil, groupe, matiere, plaque, prisme, rectangle, rond, texte, tour)

OBJETS, BOUTONS = {}, {}


def objet(nom):
    return lambda f: OBJETS.setdefault(nom, f)


def bouton(nom):
    return lambda f: BOUTONS.setdefault(nom, f)


METAL = lambda: matiere("gris", 0.22, 1)
OR = lambda: matiere("or_", 0.25, 1)
VERRE = lambda c="ciel": matiere(c, 0.05, 0, 0.78)
BOIS = lambda c="bois": matiere(c, 0.5, grain=0.28)


# ═════════ 6e ═════════
@objet("6e-calcul-mental")
def pot_a_crayons():
    tour([(0.24, 0), (0.27, 0.03), (0.3, 0.52), (0.27, 0.52), (0.24, 0.08), (0, 0.08)], "corail", arrondi=0.012)
    tour([(0.284, 0.17), (0.302, 0.17), (0.31, 0.31), (0.29, 0.31)], "creme", arrondi=0.005)
    crayon(0.95, 0.055, "jaune", lieu=(-0.1, -0.02, 0.1), tourne=(6, -13, 0))
    crayon(0.88, 0.055, "menthe", lieu=(0.09, -0.04, 0.1), tourne=(9, 14, 0), mine="vert")
    crayon(1.0, 0.055, "bleu", lieu=(0.02, 0.1, 0.1), tourne=(-7, 3, 0), mine="bleu")
    boite((0.02, 0.13, 0.75), "blanc", (0.17, 0.08, 0.1), (0, 9, 20), 0.008)


@objet("6e-nombres-decimaux")
def gomme():
    g = [boite((0.86, 0.42, 0.26), "rose", arrondi=0.07), boite((0.5, 0.445, 0.285), "bleu", (0.13, 0, -0.012), arrondi=0.02),
         boite((0.06, 0.452, 0.292), "blanc", (-0.05, 0, -0.016), arrondi=0.01), texte("0,5", 0.24, "blanc", (0.18, -0.228, 0.125), relief=0.008), texte("0,5", 0.3, "blanc", (0.18, 0, 0.279), (0, 0, 0), 0.006)]
    groupe(g, (0, 0, 0.115), (0, -14, -18))
    boite((0.5, 0.36, 0.17), "menthe", (0.3, 0.12, 0), (0, 0, 12), 0.06)
    for x, y, r in ((-0.52, -0.2, 0.035), (-0.42, -0.33, 0.026), (-0.6, -0.05, 0.022)):
        boule(r, "rose", (x, y, r * 0.7), (1.4, 1, 0.7))


@objet("6e-divisions")
def taille_crayon():
    corps = plaque([(-0.3, -0.23), (0.3, -0.33), (0.3, 0.33), (-0.3, 0.23)], 0.36, matiere("menthe", 0.35), arrondi=0.035)
    lame = plaque(rectangle(0.5, 0.17, 0.02), 0.025, METAL(), (0, 0, 0.2), (0, 0, 0), 0.006)
    vis = cylindre(0.05, 0.03, OR(), (0.02, 0, 0.21), arrondi=0.008)
    fente = boite((0.075, 0.012, 0.006), "bois_fonce", (0.02, 0, 0.24), (0, 0, 35), 0.001)
    groupe([corps, lame, vis, fente], (0.12, 0, 0.18), (0, 0, -8))
    crayon(0.95, 0.105, "corail", lieu=(-1.02, 0.17, 0.19), tourne=(0, 90, -9))
    for i, (x, y, a) in enumerate(((0.42, -0.45, 10), (0.18, -0.5, 80))):  # copeaux
        fil([(0.09 * (1 - t / 34) * math.cos(t / 3.2), 0.09 * (1 - t / 34) * math.sin(t / 3.2), 0.002 * t) for t in range(28)], 0.016, "bois_clair", (x, y, 0.03), (12, 0, a))


@objet("6e-fractions-simples")
def colle():
    tour([(0.2, 0), (0.21, 0.02), (0.21, 0.13), (0.19, 0.15)], "bleu", arrondi=0.01)
    tour([(0.19, 0.15), (0.19, 0.66)], "jaune", arrondi=0.02)
    tour([(0.192, 0.27), (0.197, 0.275), (0.197, 0.53), (0.192, 0.535)], "blanc")
    texte("½", 0.24, "corail", (0, -0.2, 0.4), relief=0.01)
    tour([(0.165, 0.6), (0.165, 0.72)], "bleu", arrondi=0.015)
    tour([(0.14, 0.7), (0.14, 0.84), (0.1, 0.89), (0, 0.9)], "blanc", arrondi=0.02)
    groupe([tour([(0.2, 0), (0.2, 0.34), (0.17, 0.37), (0, 0.37)], "bleu", arrondi=0.015), anneau(0.2, 0.012, "ciel", (0, 0, 0.05))], (0.42, -0.12, 0.2), (0, 90, -28))


@objet("6e-perimetres-et-aires")
def equerre():
    a, b = 0.95, 0.72
    m = matiere("menthe", 0.12, 0, 0.55)
    ext = coins_ronds([(-b / 2, 0), (b / 2, 0), (-b / 2, a)], 0.035)
    inte = coins_ronds([(-b / 2 + 0.15, 0.15), (b / 2 - 0.27, 0.15), (-b / 2 + 0.15, a - 0.37)], 0.03)
    p = [plaque(ext, 0.07, m, (0, 0, 0), (90, 0, 0), 0.015, (inte,))]
    p += [boite((0.008, 0.012, 0.075 if i % 5 == 0 else 0.045), "encre", (-b / 2 + 0.05 + i * 0.042, -0.036, 0.012), arrondi=0) for i in range(15)]
    p += [boite((0.075 if i % 5 == 0 else 0.045, 0.012, 0.008), "encre", (-b / 2 + 0.035 + (0.015 if i % 5 == 0 else 0), -0.036, 0.1 + i * 0.05), arrondi=0) for i in range(14)]
    groupe(p, (0, 0.06, 0.07), (-9, 0, 8))
    boite((0.86, 0.22, 0.09), BOIS(), (0, 0.05, 0), (0, 0, 8), 0.03)


@objet("6e-pourcentages-simples")
def surligneur():
    for lieu, t, c, f in (((-0.17, 0.05, 0), (0, 0, 0), "#ffe940", 1), ((0.2, 0.08, 0), (0, 0, 0), "rose", 0.94)):
        p = [boite((0.27, 0.19, 0.58 * f), c, arrondi=0.06), boite((0.285, 0.2, 0.12), "ardoise", (0, 0, 0.0), arrondi=0.05), boite((0.2, 0.14, 0.09), "ardoise", (0, 0, 0.57 * f), arrondi=0.02)]
        if f == 1:
            p += [plaque([(-0.06, 0), (0.06, 0), (0.06, 0.1), (-0.06, 0.17)], 0.08, matiere("#ffe940", 0.8), (0, 0, 0.65), (90, 0, 0), 0.01), texte("50 %", 0.13, "encre", (0, -0.1, 0.33), relief=0.006)]
        else:
            p += [boite((0.265, 0.185, 0.3), c, (0, 0, 0.52), arrondi=0.05), boite((0.05, 0.05, 0.26), c, (0, -0.11, 0.5), arrondi=0.015)]
        groupe(p, lieu, t)
    boite((0.265, 0.185, 0.3), "#ffe940", (-0.3, -0.33, 0), (0, 0, 24), 0.05)
    for x in range(2):
        boite((0.62, 0.075, 0.006), matiere("#ffe940", 0.8), (0.28, -0.3 - x * 0.1, 0), (0, 0, 3), 0.002)


@objet("6e-durees-et-conversions")
def reveil():
    r = 0.37
    p = [cylindre(r, 0.24, "corail", (0, 0.12, 0), (90, 0, 0), 0.05), cylindre(r * 0.83, 0.02, "blanc", (0, -0.118, 0), (90, 0, 0), 0.004), anneau(r * 0.86, 0.028, "creme", (0, -0.12, 0), (90, 0, 0))]
    for i in range(12):
        a = math.radians(30 * i)
        p.append(boite((0.022 if i % 3 else 0.034, 0.012, 0.045 if i % 3 else 0.075), "encre", (0, 0, 0), arrondi=0.004))
        p[-1].location = (0.255 * math.sin(a), -0.142, 0.255 * math.cos(a) - 0.0); p[-1].rotation_euler = (0, a, 0)
    for l, a, e in ((0.16, -52, 0.034), (0.23, 48, 0.024)):
        p.append(boite((e, 0.014, l), "encre", (0, -0.155, 0), (0, a, 0), 0.006))
    p.append(cylindre(0.035, 0.03, "jaune", (0, -0.145, 0), (90, 0, 0), 0.008))
    for s in (-1, 1):
        p += [groupe([tour([(0.15, 0), (0.14, 0.06), (0.09, 0.115), (0, 0.135)], OR(), arrondi=0.012), boule(0.03, OR(), (0, 0, 0.15)), cylindre(0.02, 0.08, METAL(), (0, 0, -0.06), arrondi=0.004)], (s * 0.23, 0, 0.35), (0, s * 32, 0)),
              fil([(s * 0.2, 0, -0.28), (s * 0.3, 0, -0.43)], 0.035, "encre"), boule(0.05, "encre", (s * 0.3, 0, -0.42))]
    p.append(fil([(-0.09, 0, 0.42), (-0.08, 0, 0.55), (0.08, 0, 0.55), (0.09, 0, 0.42)], 0.018, METAL(), courbe=True))
    groupe(p, (0, 0, 0.46))


@objet("6e-angles")
def fiche():
    p = [boite((0.72, 0.035, 0.98), BOIS("bois_clair"), arrondi=0.015), boite((0.62, 0.012, 0.84), "blanc", (0, -0.022, 0.04), arrondi=0.003), boite((0.28, 0.05, 0.1), METAL(), (0, -0.03, 0.88), arrondi=0.02), boite((0.12, 0.06, 0.06), METAL(), (0, -0.03, 0.96), arrondi=0.02)]
    p += [boite((l, 0.008, 0.02), c, (x, -0.031, z), arrondi=0) for l, x, z, c in ((0.34, -0.09, 0.79, "corail"), (0.5, 0, 0.72, "gris"), (0.44, -0.03, 0.67, "gris"), (0.5, 0, 0.13, "gris"), (0.3, -0.1, 0.08, "gris"))]
    o = (-0.2, -0.036, 0.24)
    p += [fil([(o[0] + 0.44, o[1], o[2]), o, (o[0] + 0.3, o[1], o[2] + 0.34)], 0.013, "encre"), plaque([(0, 0)] + rond(0.17, 16, de=0, a=48.6), 0.01, "jaune", o, (90, 0, 0), 0.002)]
    groupe(p, (0, -0.05, 0.02), (-14, 0, -6))
    fil([(0, 0.1, 0.62), (0, 0.42, 0.02)], 0.025, BOIS())


# ═════════ 5e ═════════
@objet("5e-calcul-mental")
def stylo_bleu():
    tour([(0.3, 0), (0.31, 0.03), (0.28, 0.1), (0.1, 0.14), (0.09, 0.24), (0.065, 0.24), (0.065, 0.12), (0, 0.12)], "encre", arrondi=0.012)
    anneau(0.293, 0.012, OR(), (0, 0, 0.075))
    p = [tour([(0.012, 0), (0.03, 0.05), (0.055, 0.12), (0.075, 0.24)], METAL()), tour([(0.075, 0.24), (0.082, 0.3), (0.082, 0.7)], "bleu"), tour([(0.09, 0.69), (0.09, 0.73)], OR(), arrondi=0.008), tour([(0.084, 0.73), (0.08, 1.02), (0.06, 1.06), (0, 1.07)], "bleu", arrondi=0.01),
         boite((0.03, 0.02, 0.3), OR(), (0, -0.1, 0.74), arrondi=0.009), boite((0.03, 0.05, 0.03), OR(), (0, -0.09, 1.0), arrondi=0.008)]
    groupe(p, (0, 0, 0.1), (0, 17, 0))


@objet("5e-nombres-relatifs")
def thermometre():
    boite((0.42, 0.3, 0.09), BOIS(), arrondi=0.03)
    p = [plaque(rectangle(0.34, 1.0, 0.16, 0, 0.5), 0.07, BOIS("bois_clair"), (0, 0, 0), (90, 0, 0), 0.02), boule(0.09, "corail", (0, -0.06, 0.15)), fil([(0, -0.055, 0.15), (0, -0.055, 0.6)], 0.03, "corail"), fil([(0, -0.055, 0.6), (0, -0.055, 0.86)], 0.03, "blanc")]
    p += [boite((0.08 if i % 2 == 0 else 0.05, 0.01, 0.014), "encre", (0.1, -0.038, 0.29 + i * 0.07), arrondi=0) for i in range(9)]
    p += [texte(t, 0.11, c, (-0.1, -0.04, z), relief=0.004) for t, z, c in (("+5", 0.78, "corail"), ("0", 0.57, "encre"), ("−5", 0.36, "bleu"))]
    groupe(p, (0, 0, 0.05), (-4, 0, 0))


@objet("5e-fractions")
def pizza():
    tour([(0.55, 0), (0.57, 0.02), (0.57, 0.05), (0.55, 0.07)], BOIS(), arrondi=0.012)
    boite((0.16, 0.34, 0.06), BOIS(), (0.4, -0.52, 0.005), (0, 0, 38), 0.025)
    def part(de, a, dx=0, dy=0, dz=0.0):
        s = [(0, 0)] + rond(0.45, 40, de=de, a=a)
        c = [plaque(s, 0.05, matiere("bois_clair", 0.7), (0, 0, 0.1), arrondi=0.015), plaque([(0, 0)] + rond(0.4, 40, de=de + 1.5, a=a - 1.5), 0.03, matiere("jaune", 0.6), (0, 0, 0.13), arrondi=0.012), fil([(*q, 0.13) for q in rond(0.43, 40, de=de + 3, a=a - 3)], 0.04, matiere("bois", 0.65))]
        for q, r in ((20, 0.3), (75, 0.27), (60, 0.12), (115, 0.31), (160, 0.26), (205, 0.32), (250, 0.29), (225, 0.13), (150, 0.11), (322, 0.27), (300, 0.13)):
            if de + 8 < q < a - 8:
                c.append(cylindre(0.062, 0.02, "corail", (r * math.cos(math.radians(q)), r * math.sin(math.radians(q)), 0.14), arrondi=0.008))
        for q, r in ((45, 0.33), (95, 0.17), (135, 0.2), (185, 0.18), (230, 0.35), (275, 0.2), (305, 0.33)):
            if de + 5 < q < a - 5:
                c.append(boule(0.03, "vert", (r * math.cos(math.radians(q)), r * math.sin(math.radians(q)), 0.15), (1.5, 0.9, 0.4)))
        groupe(c, (dx, dy, dz))
    part(0, 285)
    part(285, 360, 0.2, -0.16, 0.03)


@objet("5e-priorites-et-distributivite")
def balance():
    tour([(0.26, 0), (0.27, 0.03), (0.22, 0.08), (0.05, 0.13), (0.035, 0.2), (0.03, 0.82)], OR(), arrondi=0.01)
    boule(0.055, OR(), (0, 0, 0.86))
    a = math.radians(7)
    for s in (-1, 1):
        x, z = s * 0.42, 0.84 - s * 0.42 * math.tan(a)
        for k in range(3):
            q = math.radians(120 * k + 30)
            fil([(x, 0, z), (x + 0.2 * math.cos(q), 0.2 * math.sin(q), z - 0.4)], 0.007, METAL())
        tour([(0, -0.075), (0.1, -0.06), (0.19, -0.02), (0.215, 0.012), (0.2, 0.012), (0.1, -0.035), (0, -0.045)], OR(), (x, 0, z - 0.4), arrondi=0.004)
    fil([(-0.42, 0, 0.84 + 0.42 * math.tan(a)), (0, 0, 0.86), (0.42, 0, 0.84 - 0.42 * math.tan(a))], 0.022, OR())
    z = 0.84 - 0.42 * math.tan(a) - 0.4
    boite((0.17, 0.17, 0.17), "corail", (0.42, 0, z - 0.035), (0, 0, 20), 0.025)
    z = 0.84 + 0.42 * math.tan(a) - 0.4
    boule(0.07, "bleu", (-0.48, -0.03, z + 0.03)); boule(0.07, "menthe", (-0.36, 0.02, z + 0.03))


@objet("5e-proportionnalite")
def panneau_soldes():
    p = [plaque(rectangle(0.78, 0.6, 0.06, 0, 0.62), 0.07, "corail", (0, 0, 0), (90, 0, 0), 0.02), plaque(rectangle(0.7, 0.52, 0.04, 0, 0.62), 0.02, "blanc", (0, -0.036, 0), (90, 0, 0), 0.005), texte("−20 %", 0.29, "corail", (0, -0.05, 0.69), relief=0.012), texte("SOLDES", 0.13, "encre", (0, -0.05, 0.49), relief=0.006)]
    p += [boite((0.05, 0.05, 0.98), BOIS(), (s * 0.27, 0.05, -0.02), arrondi=0.012) for s in (-1, 1)]
    groupe(p, (0, -0.06, 0.02), (-9, 0, 0))
    for s in (-1, 1):
        fil([(s * 0.27, 0.12, 0.8), (s * 0.27, 0.36, 0.02)], 0.022, BOIS())


@objet("5e-angles-et-triangles")
def triangle_isocele():
    pts = [(-0.36, 0), (0.36, 0), (0, 0.92)]
    p = [plaque(coins_ronds(pts, 0.05), 0.2, matiere("lilas", 0.35), (0, 0, 0), (90, 0, 0), 0.04, (coins_ronds([(-0.2, 0.12), (0.2, 0.12), (0, 0.62)], 0.03),))]
    n = math.hypot(0.36, 0.92)
    for s in (-1, 1):  # le codage des deux côtés égaux, et les deux angles égaux
        u, v = (s * 0.36 / n, -0.92 / n), (0.92 / n, s * 0.36 / n)
        for d in (-0.035, 0.035):
            x, z = s * 0.122 + u[0] * d, 0.46 + u[1] * d
            p.append(fil([(x - v[0] * 0.06, -0.104, z - v[1] * 0.06), (x + v[0] * 0.06, -0.104, z + v[1] * 0.06)], 0.013, "encre"))
        p.append(plaque([(0, 0)] + rond(0.14, 12, de=0 if s < 0 else 112, a=68 if s < 0 else 180), 0.014, "jaune", (s * 0.3, -0.102, 0.035), (90, 0, 0), 0.004))
    groupe(p, (0, 0, 0.07))
    boite((0.9, 0.34, 0.07), BOIS(), arrondi=0.025)


@objet("5e-aires-et-volumes")
def maquette():
    boite((1.0, 0.72, 0.06), BOIS("bois_clair"), arrondi=0.02)
    boite((0.94, 0.66, 0.02), "menthe", (0, 0, 0.055), arrondi=0.005)
    boite((0.42, 0.36, 0.3), "blanc", (-0.16, 0.05, 0.07), arrondi=0.012)
    prisme([(-0.26, 0), (0.26, 0), (0, 0.24)], 0.42, "corail", (-0.16, 0.05, 0.365), arrondi=0.015)
    boite((0.1, 0.02, 0.17), "bleu", (-0.16, -0.135, 0.07), arrondi=0.008)
    for x in (-0.29, -0.03):
        boite((0.085, 0.02, 0.085), "jaune", (x, -0.135, 0.2), arrondi=0.006)
    # la grue
    for z in range(7):
        fil([(0.27, 0.12, 0.07 + z * 0.11), (0.35, 0.12, 0.18 + z * 0.11)] if z % 2 else [(0.35, 0.12, 0.07 + z * 0.11), (0.27, 0.12, 0.18 + z * 0.11)], 0.009, "orange")
    for x in (0.27, 0.35):
        fil([(x, 0.12, 0.07), (x, 0.12, 0.88)], 0.013, "orange")
    fil([(0.46, 0.12, 0.86), (-0.34, 0.12, 0.86)], 0.016, "orange"); fil([(0.31, 0.12, 0.98), (-0.32, 0.12, 0.87)], 0.007, METAL()); fil([(0.31, 0.12, 0.98), (0.45, 0.12, 0.87)], 0.007, METAL()); fil([(0.31, 0.12, 0.86), (0.31, 0.12, 0.99)], 0.014, "orange")
    boite((0.1, 0.08, 0.09), "ardoise", (0.42, 0.12, 0.76), arrondi=0.012)
    fil([(-0.16, 0.12, 0.86), (-0.16, 0.12, 0.72)], 0.006, "encre"); boite((0.1, 0.1, 0.07), "jaune", (-0.16, 0.12, 0.655), arrondi=0.012)
    for x, y in ((0.2, -0.2), (0.34, -0.12)):
        cylindre(0.018, 0.08, BOIS("bois_fonce"), (x, y, 0.07)); boule(0.075, "vert", (x, y, 0.19), (1, 1, 1.15))


@objet("5e-expressions-litterales")
def lettre_x():
    boite((0.78, 0.78, 0.78), BOIS("bois_clair"), arrondi=0.07).rotation_euler[2] = 0
    for r, lieu, tr in ((0.5, (0, -0.392, 0.39), (90, 0, 0)), (0.5, (0.392, 0, 0.39), (90, 0, 90)), (0.5, (0, 0, 0.782), (0, 0, 0))):
        plaque(rectangle(0.62, 0.62, 0.06), 0.012, "lilas" if lieu[0] == 0 and lieu[2] < 0.7 else "corail" if lieu[0] else "jaune", lieu, tr, 0.004)
    texte("x", 0.86, "blanc", (0, -0.4, 0.47), relief=0.03, arrondi=0.012)
    texte("y", 0.78, "blanc", (0.4, 0, 0.47), (90, 0, 90), 0.03, 0.012)
    texte("z", 0.8, "blanc", (0, 0.06, 0.79), (0, 0, 0), 0.03, 0.012)


# ═════════ 4e ═════════
def bonhomme(peau, haut, bas, cheveux=None, coupe=None, sourire=True, bras=((-32, 0), (32, 0))):
    """Un petit personnage de bois et de plastique, debout ; « bras » : (écart sur le côté, élan vers l'avant)"""
    tour([(0.17, 0), (0.19, 0.03), (0.17, 0.2)], bas, arrondi=0.01)
    tour([(0.175, 0.17), (0.19, 0.22), (0.165, 0.42), (0.1, 0.53), (0.06, 0.55)], haut, arrondi=0.008)
    boule(0.2, peau, (0, 0, 0.7), (1, 0.96, 0.95))
    for s in (-1, 1):
        boule(0.022, "noir", (s * 0.075, -0.182, 0.71), (0.9, 0.5, 1.2)); boule(0.024, "rose", (s * 0.125, -0.15, 0.655), (1, 0.5, 0.7))
    if sourire:
        fil([(-0.045, -0.186, 0.662), (-0.025, -0.196, 0.63), (0.025, -0.196, 0.63), (0.045, -0.186, 0.662)], 0.0065, "noir", courbe=True)
    for s, (e, av) in zip((-1, 1), bras):
        x0, z0 = s * 0.13, 0.46
        q, v = math.radians(e), math.radians(av)
        fin = (x0 + 0.24 * math.sin(q) * math.cos(v), -0.24 * math.sin(v), z0 - 0.24 * math.cos(q) * math.cos(v))
        fil([(x0, 0, z0), fin], 0.048, haut); boule(0.056, peau, fin)
    if cheveux == "casque":
        tour([(0.17, 0)] + [(0.215 * math.cos(math.pi * k / 24), 0.01 + 0.215 * math.sin(math.pi * k / 24)) for k in range(13)], coupe, (0, 0.028, 0.7), (-14, 0, 0))
    return (0.13, 0, 0.46)


@objet("4e-calcul-mental")
def crayon_geant():
    crayon(1.3, 0.1, "jaune", lieu=(-0.03, 0, 0), tourne=(0, 0, 15))
    fil([(0.24 * (1 - t / 60) * math.cos(t / 3.6), 0.24 * (1 - t / 60) * math.sin(t / 3.6), 0.004 * t) for t in range(36)], 0.026, "bois_clair", (0.26, -0.24, 0.03), (6, 0, 0))
    for x, y in ((-0.3, -0.2), (-0.22, -0.32), (0.05, -0.36)):
        boule(0.022, "encre", (x, y, 0.012), (1.3, 1, 0.6))


@objet("4e-nombres-relatifs")
def cahier():
    p = [boite((0.72, 0.13, 0.96), "blanc", (0.02, 0, 0.02), arrondi=0.01), boite((0.78, 0.022, 1.0), "bleu", (0.02, -0.077, 0), arrondi=0.01), boite((0.78, 0.022, 1.0), "bleu", (0.02, 0.077, 0), arrondi=0.01), plaque(rectangle(0.44, 0.24, 0.03, 0.06, 0.66), 0.014, "creme", (0, -0.093, 0), (90, 0, 0), 0.004), texte("−3 + 5", 0.15, "encre", (0.06, -0.103, 0.66), relief=0.004), boite((0.045, 0.024, 1.004), "jaune", (0.36, -0.078, -0.002), arrondi=0.005)]
    p += [anneau(0.095, 0.014, METAL(), (-0.37, 0, 0.08 + i * 0.12), (0, 0, 0)) for i in range(8)]
    groupe(p, (0, 0, 0.0), (-6, 0, 14))
    boite((0.7, 0.34, 0.05), BOIS(), (0, 0.03, -0.05), (0, 0, 14), 0.02)
    _monter(0.05)


def _monter(z):
    import bpy
    for o in bpy.context.scene.objects:
        if o.parent is None:
            o.location.z += z


@objet("4e-priorites-operatoires")
def trousse():
    boite((0.98, 0.4, 0.4), matiere("corail", 0.75), arrondi=0.15)
    plaque(rectangle(0.86, 0.2, 0.09), 0.03, matiere("encre", 0.9), (0, 0, 0.392), arrondi=0.01)
    for i in range(20):
        for s in (-1, 1):
            boite((0.022, 0.02, 0.016), OR(), (-0.42 + i * 0.044, s * 0.095, 0.4), arrondi=0.004)
    boite((0.07, 0.05, 0.03), OR(), (0.4, -0.02, 0.41), arrondi=0.01); fil([(0.43, -0.02, 0.42), (0.52, -0.08, 0.36), (0.53, -0.16, 0.27)], 0.017, "jaune", courbe=True)
    crayon(0.7, 0.045, "menthe", lieu=(-0.24, 0, 0.18), tourne=(-10, -24, 0)); crayon(0.72, 0.045, "jaune", lieu=(-0.05, 0.02, 0.18), tourne=(6, 6, 0), mine="corail")
    boite((0.1, 0.018, 0.62), BOIS("bois_clair"), (0.17, 0.03, 0.18), (0, 16, 0), 0.006)
    plaque(rectangle(0.34, 0.17, 0.04), 0.014, "creme", (-0.12, -0.201, 0.19), (90, 0, 0), 0.004); texte("2 + 3 × 4", 0.1, "encre", (-0.12, -0.211, 0.195), relief=0.003)


@objet("4e-proportionnalite")
def cantine():
    plaque(rectangle(1.1, 0.78, 0.1), 0.05, "menthe", (0, 0, 0.03), arrondi=0.018); fil([(*p, 0.055) for p in rectangle(1.08, 0.76, 0.1)], 0.028, "menthe", ferme=True)
    tour([(0.15, 0), (0.26, 0.03), (0.3, 0.055), (0.28, 0.055), (0.16, 0.025), (0, 0.022)], "blanc", (-0.14, 0.03, 0.055), arrondi=0.004)
    boule(0.13, matiere("jaune", 0.7), (-0.2, 0.06, 0.12), (1, 1, 0.65))
    for x, y in ((-0.06, -0.06), (-0.02, 0.02), (-0.1, -0.1), (-0.0, -0.1), (0.03, -0.04), (-0.15, -0.12)):
        boule(0.036, "vert", (x, y, 0.1))
    tour([(0.075, 0), (0.095, 0.24), (0.08, 0.24), (0.065, 0.02), (0, 0.02)], VERRE(), (0.33, 0.2, 0.055), arrondi=0.004); cylindre(0.072, 0.14, matiere("ciel", 0.1, 0, 0.5), (0.33, 0.2, 0.075))
    boule(0.11, "corail", (0.34, -0.14, 0.15), (1, 1, 0.92)); fil([(0.34, -0.14, 0.23), (0.355, -0.14, 0.31)], 0.012, "bois_fonce"); boule(0.05, "vert", (0.4, -0.14, 0.29), (1.2, 0.6, 0.25))
    fil([(-0.48, -0.22, 0.075), (-0.48, 0.06, 0.075)], 0.014, METAL()); boite((0.07, 0.13, 0.014), METAL(), (-0.48, 0.12, 0.07), arrondi=0.006)


@objet("4e-fractions")
def eleve_motive():
    bonhomme("peau", "jaune", "encre", "casque", "bois_fonce", bras=((-28, 0), (152, 0)))
    boite((0.26, 0.15, 0.32), "corail", (0, 0.2, 0.2), arrondi=0.06); boite((0.18, 0.06, 0.14), "orange", (0, 0.28, 0.22), arrondi=0.03)
    for s in (-1, 1):
        fil([(s * 0.095, 0.1, 0.5), (s * 0.105, -0.13, 0.46), (s * 0.1, -0.175, 0.26)], 0.02, "corail", courbe=True)
    crayon(0.34, 0.03, "menthe", lieu=(0.2, -0.03, 0.58), tourne=(0, 14, 0))


@objet("4e-puissances")
def classe_entiere():
    boite((1.05, 0.62, 0.05), "menthe", arrondi=0.02)
    boite((0.92, 0.4, 0.42), "creme", (0, 0.04, 0.045), arrondi=0.015); boite((0.98, 0.46, 0.05), "corail", (0, 0.04, 0.46), arrondi=0.018)
    boite((0.3, 0.44, 0.6), "creme", (0, 0.02, 0.045), arrondi=0.015); prisme([(-0.21, 0), (0.21, 0), (0, 0.2)], 0.5, "corail", (0, 0.02, 0.64), arrondi=0.015)
    cylindre(0.085, 0.02, "blanc", (0, -0.2, 0.53), (90, 0, 0), 0.004); anneau(0.085, 0.012, "encre", (0, -0.215, 0.53), (90, 0, 0)); fil([(0, -0.225, 0.58), (0, -0.225, 0.53), (0.035, -0.225, 0.515)], 0.008, "encre")
    plaque([(-0.075, 0), (0.075, 0), (0.075, 0.17)] + rond(0.075, 12, 0, 0.17, 0, 180) + [(-0.075, 0.17)], 0.03, "bleu", (0, -0.2, 0.05), (90, 0, 0), 0.005)
    for x in (-0.37, -0.24, 0.24, 0.37):
        for z in (0.12, 0.29):
            boite((0.085, 0.02, 0.1), "ciel", (x, -0.162, z), arrondi=0.006)
    fil([(0, 0.02, 0.8), (0, 0.02, 1.08)], 0.012, METAL())
    for i, c in enumerate(("bleu", "blanc", "corail")):
        boite((0.065, 0.012, 0.13), c, (0.045 + i * 0.065, 0.02, 0.93), arrondi=0.002)
    for x in (-0.42, 0.42):
        boule(0.07, "vert", (x, -0.24, 0.1), (1.2, 0.9, 1))


@objet("4e-statistiques-et-probabilites")
def bulletin_4e():
    p = [boite((0.82, 0.06, 0.74), BOIS(), arrondi=0.02), boite((0.72, 0.02, 0.64), "blanc", (0, -0.034, 0.05), arrondi=0.004)]
    for i, (h, c) in enumerate(((0.2, "ciel"), (0.32, "menthe"), (0.26, "jaune"), (0.45, "corail"))):
        p.append(boite((0.11, 0.09, h), c, (-0.21 + i * 0.145, -0.075, 0.13), arrondi=0.012))
    p += [fil([(-0.3, -0.06, 0.6), (-0.3, -0.06, 0.125), (0.31, -0.06, 0.125)], 0.011, "encre")]
    groupe(p, (0, 0, 0.02), (-10, 0, 7)); fil([(0.03, 0.1, 0.52), (0.07, 0.38, 0.02)], 0.026, BOIS())


@objet("4e-calcul-litteral")
def professeur():
    bonhomme("peau2", "lilas", "encre", "casque", "noir", bras=((-40, 40), (128, 10)))
    boule(0.095, "noir", (0, 0.05, 0.955))
    for s in (-1, 1):
        anneau(0.05, 0.009, OR(), (s * 0.075, -0.2, 0.71), (90, 0, 0))
    fil([(-0.028, -0.205, 0.715), (0.028, -0.205, 0.715)], 0.008, OR())
    fil([(0.28, -0.05, 0.56), (0.5, -0.09, 1.0)], 0.012, BOIS("bois_clair")); boule(0.022, "corail", (0.5, -0.09, 1.0))
    groupe([boite((0.2, 0.06, 0.26), "corail", arrondi=0.01), boite((0.18, 0.045, 0.262), "blanc", (0.015, 0, 0), arrondi=0.004), texte("a + b", 0.08, "blanc", (0, -0.034, 0.14), relief=0.003)], (-0.21, -0.2, 0.2), (0, -8, 6))


@objet("4e-pourcentages")
def delegue():
    boite((0.62, 0.5, 0.52), matiere("ciel", 0.4), arrondi=0.03); boite((0.68, 0.56, 0.07), "bleu", (0, 0, 0.5), arrondi=0.025); boite((0.32, 0.05, 0.012), "noir", (0, 0, 0.564), arrondi=0.003)
    groupe([boite((0.26, 0.016, 0.36), "blanc", arrondi=0.004), fil([(-0.06, -0.014, 0.2), (-0.015, -0.014, 0.15), (0.07, -0.014, 0.27)], 0.016, "vert")], (0, 0, 0.45), (0, 7, 0))
    plaque(rectangle(0.42, 0.24, 0.03), 0.014, "blanc", (0, -0.252, 0.27), (90, 0, 0), 0.004); texte("VOTE", 0.19, "encre", (0, -0.262, 0.28), relief=0.005)


@objet("4e-pythagore")
def regle():
    p = [boite((1.25, 0.2, 0.045), BOIS("bois_clair"), arrondi=0.012), boite((1.25, 0.018, 0.02), METAL(), (0, -0.1, 0.028), arrondi=0.004)]
    p += [boite((0.009, 0.1 if i % 5 == 0 else 0.055, 0.004), "encre", (-0.57 + i * 0.038, -0.085 + (0.05 if i % 5 == 0 else 0.0275), 0.043), arrondi=0) for i in range(31)]
    p += [texte(str(i), 0.075, "encre", (-0.57 + i * 0.19, 0.055, 0.047), (0, 0, 0), 0.002) for i in range(1, 7)]
    groupe(p, (0.0, -0.05, 0.3), (12, 23, 16))
    plaque(coins_ronds([(0, 0), (0.62, 0), (0, 0.46)], 0.03), 0.16, "corail", (-0.38, 0.32, 0), (90, 0, 10), 0.03)


@objet("4e-equations")
def inspecteur():
    bonhomme("peau", "bois", "ardoise", bras=((-60, 48), (26, 0)))
    tour([(0.27, 0), (0.29, 0.018), (0.2, 0.05), (0.185, 0.2), (0.12, 0.23), (0, 0.22)], "bois_fonce", (0, 0.02, 0.8), (-6, 0, 0), arrondi=0.008); tour([(0.203, 0), (0.198, 0.05)], "corail", (0, 0.02, 0.85), (-6, 0, 0))
    fil([(-0.05, -0.2, 0.6), (-0.02, -0.21, 0.615), (0, -0.21, 0.605), (0.02, -0.21, 0.615), (0.05, -0.2, 0.6)], 0.014, "bois_fonce", courbe=True)
    boite((0.03, 0.02, 0.2), "bois_fonce", (0, -0.18, 0.24), arrondi=0.004)
    for z in (0.28, 0.36):
        boule(0.014, OR(), (0.05, -0.185, z))
    x = (-0.27, -0.2, 0.42)
    groupe([anneau(0.115, 0.02, OR(), (0, 0, 0.2), (90, 0, 0)), cylindre(0.11, 0.012, VERRE(), (0, 0.006, 0.2), (90, 0, 0), 0.003), fil([(0, 0, 0.08), (0, 0, -0.1)], 0.024, "bois_fonce")], x, (0, -20, 0))


# ═════════ 3e ═════════
@objet("3e-developper-factoriser")
def parentheses():
    boite((0.95, 0.36, 0.09), BOIS(), arrondi=0.03)
    for s, c in ((-1, "bleu"), (1, "corail")):
        fil([(s * (0.2 + 0.17 * math.sin(math.pi * i / 16)), 0, 0.12 + 0.78 * i / 16) for i in range(17)], 0.065, matiere(c, 0.35)); boule(0.065, matiere(c, 0.35), (s * 0.2, 0, 0.12)); boule(0.065, matiere(c, 0.35), (s * 0.2, 0, 0.9))
    texte("x", 0.52, matiere("jaune", 0.35), (0, 0, 0.54), relief=0.05, arrondi=0.015)


@objet("3e-nombres-et-divisibilite")
def compas():
    cylindre(0.42, 0.03, "blanc", arrondi=0.008); anneau(0.27, 0.01, "corail", (-0.02, 0, 0.032), de=20, a=330)
    h = 0.98
    for s in (-1, 1):
        haut, bas = (s * 0.03, h), (s * 0.255 - 0.01, 0.04)
        point = lambda t: (haut[0] + (bas[0] - haut[0]) * t, 0, haut[1] + (bas[1] - haut[1]) * t)
        fil([point(0), point(0.6)], 0.032, METAL()); fil([point(0.55), point(1)], 0.014 if s < 0 else 0.036, METAL() if s < 0 else "bleu")
    boule(0.018, "encre", (0.245, 0, 0.04))
    cylindre(0.075, 0.09, OR(), (0, 0.045, h), (90, 0, 0), 0.012); cylindre(0.028, 0.15, OR(), (0, 0, h + 0.05), arrondi=0.008)


@objet("3e-proportionnalite")
def rapporteur():
    r = 0.52
    m = matiere("ciel", 0.1, 0, 0.6)
    p = [plaque([(-r, 0)] + rond(r, 60, 0, 0.06, 180, 0) + [(r, 0)], 0.06, m, (0, 0, 0), (90, 0, 0), 0.012, (rond(0.3, 40, 0, 0.1, 180, 0),))]
    for i in range(0, 37):
        a = math.radians(5 * i); l = 0.08 if i % 6 == 0 else 0.045
        p.append(fil([(math.cos(a) * (r - 0.025), -0.034, 0.06 + math.sin(a) * (r - 0.025)), (math.cos(a) * (r - 0.025 - l), -0.034, 0.06 + math.sin(a) * (r - 0.025 - l))], 0.005, "encre"))
    p += [texte("90", 0.09, "corail", (0, -0.034, 0.435), relief=0.003), fil([(0, -0.045, 0.06), (0.42 * math.cos(math.radians(52)), -0.045, 0.06 + 0.42 * math.sin(math.radians(52)))], 0.013, "corail"), boule(0.028, "corail", (0, -0.045, 0.06))]
    groupe(p, (0, 0, 0.06), (-7, 0, -6), 1.05); boite((0.9, 0.2, 0.08), BOIS(), (0, 0.0, 0), (0, 0, -6), 0.025)


@objet("3e-statistiques")
def calculatrice():
    p = [boite((0.62, 0.13, 0.96), "encre", arrondi=0.045), boite((0.5, 0.02, 0.2), matiere("menthe", 0.3, lumiere=0.25), (0, -0.066, 0.69), arrondi=0.008), texte("12,5", 0.17, "encre", (0.09, -0.078, 0.785), relief=0.003)]
    for l in range(4):
        for k in range(4):
            c = "corail" if (l, k) == (0, 3) else "jaune" if k == 3 else "blanc"
            p.append(boite((0.1, 0.05, 0.1), c, (-0.19 + k * 0.127, -0.07, 0.08 + l * 0.145), arrondi=0.018))
            t = [["0", ",", "±", "="], ["1", "2", "3", "+"], ["4", "5", "6", "−"], ["7", "8", "9", "×"]][l][k]
            p.append(texte(t, 0.09, "encre", (-0.19 + k * 0.127, -0.097, 0.132 + l * 0.145), relief=0.002))
    p[-1] and groupe(p, (0, -0.05, 0.02), (-20, 0, 10)); fil([(-0.05, 0.22, 0.6), (-0.09, 0.46, 0.02)], 0.03, METAL())


@objet("3e-equations")
def loupe():
    boite((0.74, 0.5, 0.05), "blanc", (0.02, 0.05, 0), (0, 0, -8), 0.012); texte("3x + 2 = 11", 0.17, "encre", (0.02, -0.06, 0.053), (0, 0, -8), 0.002)
    groupe([anneau(0.27, 0.042, OR(), (0, 0, 0.68), (90, 0, 0)), cylindre(0.262, 0.03, VERRE(), (0, 0.015, 0.68), (90, 0, 0), 0.012), cylindre(0.04, 0.07, OR(), (0, 0, 0.34), arrondi=0.008), tour([(0.055, 0), (0.06, 0.05), (0.045, 0.16), (0.055, 0.34)], "corail", (0, 0, 0.0), arrondi=0.012)], (0.05, 0.02, 0.06), (-8, 12, 0))


@objet("3e-probabilites")
def de_geant():
    def de(c, lieu, t, k):
        p = [boite((1, 1, 1), c, (0, 0, -0.5), arrondi=0.16)]
        n = "blanc" if c != "blanc" else "encre"
        for face, pts in (((0, -1), [(0, 0)]), ((1, 0), [(-0.25, 0.25), (0.25, -0.25)] if c == "blanc" else [(-0.25, 0.25), (0, 0), (0.25, -0.25)]), ((0, 0), [(-0.25, 0.27), (-0.25, 0), (-0.25, -0.27), (0.25, 0.27), (0.25, 0), (0.25, -0.27)])):
            for u, v in pts:
                r, m = (0.17, "corail") if len(pts) == 1 else (0.1, n)
                e = 0.485
                if face == (0, -1): p.append(boule(r, m, (u, -e, v), (1, 0.3, 1)))
                elif face == (1, 0): p.append(boule(r, m, (e, u, v), (0.3, 1, 1)))
                else: p.append(boule(r, m, (u, v, e), (1, 1, 0.3)))
        groupe(p, lieu, t, k)
    de("blanc", (-0.08, 0.05, 0.325), (0, 0, -28), 0.65); de("corail", (0.42, -0.22, 0.17), (0, 0, -52), 0.34)


@objet("3e-puissances-de-10")
def microscope():
    plaque(rectangle(0.62, 0.62, 0.16), 0.09, "encre", (0, 0, 0.045), arrondi=0.03)
    fil([(0.02, 0.2, 0.08), (0.02, 0.3, 0.35), (0.02, 0.26, 0.62), (0.02, 0.08, 0.76)], 0.075, "blanc", courbe=True)
    boite((0.4, 0.34, 0.045), "encre", (0, -0.04, 0.33), arrondi=0.015); boite((0.24, 0.09, 0.012), VERRE(), (0, -0.06, 0.375), arrondi=0.003); cylindre(0.05, 0.05, matiere("jaune", 0.4, lumiere=2.0), (0, -0.05, 0.09))
    groupe([tour([(0.045, 0), (0.05, 0.09), (0.085, 0.12), (0.085, 0.17)], METAL(), arrondi=0.008), tour([(0.095, 0.16), (0.095, 0.44)], "blanc", arrondi=0.015), tour([(0.098, 0.27), (0.098, 0.32)], "bleu"), tour([(0.06, 0.43), (0.06, 0.52), (0.085, 0.53), (0.085, 0.63), (0.06, 0.64), (0.05, 0.6), (0, 0.6)], "encre", arrondi=0.008)], (0, -0.06, 0.45), (-16, 0, 0))
    for s in (-1, 1):
        cylindre(0.075, 0.05, METAL(), (0.02 + s * 0.09 + (0 if s > 0 else -0.05), 0.27, 0.42), (0, 90, 0), 0.012)


@objet("3e-fonctions")
def graphique():
    p = [boite((0.92, 0.05, 0.74), BOIS(), arrondi=0.02), boite((0.84, 0.02, 0.66), "blanc", (0, -0.026, 0.04), arrondi=0.004)]
    p += [fil([(x, -0.038, 0.06), (x, -0.038, 0.68)], 0.0035, "gris") for x in [-0.36 + 0.09 * i for i in range(9)]] + [fil([(-0.4, -0.038, z), (0.4, -0.038, z)], 0.0035, "gris") for z in [0.1 + 0.09 * i for i in range(7)]]
    p += [fil([(-0.4, -0.045, 0.19), (0.38, -0.045, 0.19)], 0.011, "encre"), fil([(-0.18, -0.045, 0.06), (-0.18, -0.045, 0.66)], 0.011, "encre"), tour([(0.03, 0), (0, 0.06)], "encre", (0.37, -0.045, 0.19), (0, 90, 0), 20), tour([(0.03, 0), (0, 0.06)], "encre", (-0.18, -0.045, 0.65)),
          fil([(-0.36 + 0.7 * i / 30, -0.06, 0.24 + 4.3 * (-0.36 + 0.7 * i / 30) ** 2 * 0.7) for i in range(31)], 0.02, "corail"), boule(0.034, "jaune", (0.18, -0.065, 0.337)), boule(0.034, "jaune", (-0.18, -0.065, 0.337))]
    groupe(p, (0, -0.06, 0.16), (-9, 0, 0))
    for s in (-1, 1):
        fil([(s * 0.32, -0.1, 0.0), (s * 0.2, 0.08, 0.95)], 0.024, BOIS("bois_fonce"))
    fil([(0, 0.08, 0.9), (0, 0.4, 0.0)], 0.024, BOIS("bois_fonce"))


@objet("3e-volumes")
def eprouvettes():
    boite((0.86, 0.3, 0.05), BOIS(), arrondi=0.018); boite((0.86, 0.3, 0.04), BOIS(), (0, 0, 0.42), arrondi=0.015)
    for s in (-1, 1):
        boite((0.05, 0.28, 0.42), BOIS(), (s * 0.4, 0, 0.02), arrondi=0.012)
    for x, h, c in ((-0.24, 0.5, "corail"), (0, 0.32, "jaune"), (0.24, 0.42, "bleu")):
        tour([(0, 0.0), (0.06, 0.015), (0.088, 0.075), (0.088, h), (0, h)], matiere(c, 0.2), (x, -0.02, 0.06))
        tour([(0, -0.008), (0.066, 0.006), (0.098, 0.07), (0.098, 0.78), (0.115, 0.8), (0.1, 0.815), (0.09, 0.8), (0.09, 0.075)], VERRE("blanc"), (x, -0.02, 0.06))
        for a, z in ((0.03, 0.55), (-0.02, 0.7)):
            boule(0.014, c, (x + a, -0.03, 0.05 + h * z))


@objet("3e-pythagore-thales-trigonometrie")
def telescope():
    c = (0, 0, 0.55)
    for a in (-90, 30, 150):
        q = math.radians(a)
        fil([(0, 0, 0.5), (0.36 * math.cos(q), 0.36 * math.sin(q), 0.02)], 0.026, BOIS()); boule(0.034, "encre", (0.36 * math.cos(q), 0.36 * math.sin(q), 0.03))
    cylindre(0.07, 0.08, OR(), (0, 0, 0.48), arrondi=0.015)
    groupe([tour([(0.13, 0), (0.13, 0.42)], "encre", arrondi=0.012), tour([(0.14, 0.38), (0.15, 0.4), (0.15, 0.5), (0.13, 0.5), (0.125, 0.44), (0, 0.44)], OR(), arrondi=0.006), tour([(0.138, 0.1), (0.138, 0.14)], OR()), tour([(0.09, -0.26), (0.1, -0.24), (0.1, 0.02)], "bleu", arrondi=0.01), tour([(0.05, -0.38), (0.065, -0.36), (0.065, -0.3), (0.05, -0.24)], OR(), arrondi=0.008),
            cylindre(0.03, 0.26, OR(), (0, 0.16, 0.05), arrondi=0.008)], (0, 0, 0.68), (0, 58, -18))


@objet("3e-calcul-fractionnaire")
def tableau_noir():
    p = [boite((0.98, 0.06, 0.7), BOIS(), arrondi=0.022), boite((0.86, 0.02, 0.58), matiere("tableau", 0.85), (0, -0.026, 0.06), arrondi=0.004), boite((0.86, 0.09, 0.03), BOIS(), (0, -0.06, 0.0), arrondi=0.01), boite((0.12, 0.03, 0.028), "blanc", (0.2, -0.075, 0.028), arrondi=0.01), boite((0.12, 0.05, 0.045), "corail", (-0.28, -0.07, 0.028), arrondi=0.012)]
    def fraction(a, b, x):
        return [texte(a, 0.23, "blanc", (x, -0.04, 0.49), relief=0.002), texte(b, 0.23, "blanc", (x, -0.04, 0.23), relief=0.002), boite((0.14, 0.006, 0.014), "blanc", (x, -0.039, 0.345), arrondi=0)]
    p += fraction("3", "4", -0.25) + fraction("1", "2", 0.05) + [texte("+", 0.22, "jaune", (-0.1, -0.04, 0.355), relief=0.002), texte("= ?", 0.22, "jaune", (0.28, -0.04, 0.355), relief=0.002)]
    groupe(p, (0, -0.07, 0.22), (-10, 0, 0))
    for s in (-1, 1):
        fil([(s * 0.4, -0.12, 0.0), (s * 0.28, 0.08, 1.0)], 0.028, BOIS("bois_fonce"))
    fil([(0, 0.07, 0.9), (0, 0.42, 0.0)], 0.026, BOIS("bois_fonce"))


# ═════════ Boutons et récompenses ═════════
@bouton("coffre")
def coffre():
    boite((0.92, 0.6, 0.4), BOIS("bois"), arrondi=0.03)
    p = [plaque([(-0.3, 0)] + rond(0.3, 24, de=180, a=0) + [(0.3, 0)], 0.92, BOIS("bois"), (0, 0, 0), (90, 0, 90), 0.02)]
    for x in (-0.36, 0, 0.36):
        boite((0.1, 0.63, 0.41), OR(), (x, 0, 0), arrondi=0.012); p.append(plaque([(-0.315, 0)] + rond(0.315, 24, de=180, a=0) + [(0.315, 0)], 0.1, OR(), (x, 0, 0), (90, 0, 90), 0.012))
    p.append(boite((0.16, 0.05, 0.16), OR(), (0, -0.33, -0.08), arrondi=0.02))
    groupe(p, (0, 0.13, 0.5), (-38, 0, 0))
    for i in range(26):
        a = i * 2.4; r = 0.06 + 0.012 * i
        cylindre(0.075, 0.02, OR(), (r * math.cos(a) * 1.25, r * math.sin(a) * 0.62 - 0.03, 0.4 + 0.045 * math.cos(i) + 0.03), (18 * math.sin(i * 3), 22 * math.cos(i * 2), 0), 0.005)


@bouton("calendrier")
def calendrier():
    p = [boite((0.82, 0.12, 0.8), "blanc", arrondi=0.045), boite((0.825, 0.125, 0.22), "corail", (0, 0, 0.58), arrondi=0.045)]
    p += [fil([(x, -0.06, 0.7), (x, -0.09, 0.82), (x, 0.02, 0.88), (x, 0.06, 0.78)], 0.022, METAL(), courbe=True) for x in (-0.24, 0.24)]
    for i in range(12):
        x, z = -0.27 + (i % 4) * 0.18, 0.43 - (i // 4) * 0.155
        p.append(plaque(rectangle(0.12, 0.1, 0.025), 0.018, "jaune" if i == 6 else "ciel", (x, -0.062, z), (90, 0, 0), 0.004))
    p.append(fil([(0.04, -0.08, 0.27), (0.075, -0.08, 0.24), (0.14, -0.08, 0.32)], 0.017, "vert"))
    groupe(p, (0, 0, 0.0), (-8, 0, 0)); fil([(0, 0.05, 0.6), (0, 0.32, 0)], 0.03, METAL())


@bouton("bulletin")
def presse_papiers():
    p = [boite((0.74, 0.05, 0.98), BOIS("bois"), arrondi=0.03), boite((0.63, 0.015, 0.83), "blanc", (0, -0.03, 0.04), arrondi=0.003), boite((0.32, 0.06, 0.11), METAL(), (0, -0.04, 0.88), arrondi=0.025), boite((0.14, 0.07, 0.07), METAL(), (0, -0.04, 0.96), arrondi=0.025)]
    for i, (c, l) in enumerate((("menthe", 0.32), ("jaune", 0.24), ("menthe", 0.34), ("corail", 0.17))):
        z = 0.73 - i * 0.17
        p += [cylindre(0.05, 0.02, c, (-0.22, -0.03, z), (90, 0, 0), 0.005), boite((l, 0.015, 0.045), "gris", (-0.12 + l / 2, -0.036, z - 0.022), arrondi=0.005)]
    groupe(p, (0, 0, 0), (-10, 0, -8)); crayon(0.72, 0.045, "jaune", lieu=(0.42, -0.22, 0.05), tourne=(-68, 0, 24))


@bouton("stylo-dore")
def stylo_dore():
    p = [tour([(0.004, 0), (0.05, 0.1), (0.09, 0.24)], METAL(), cotes=48), tour([(0.1, 0.22), (0.115, 0.27), (0.115, 0.74)], matiere("or_", 0.18, 1), arrondi=0.01), tour([(0.128, 0.72), (0.128, 0.77)], "corail", arrondi=0.008), tour([(0.118, 0.77), (0.112, 1.16), (0.08, 1.22), (0, 1.235)], matiere("or_", 0.18, 1), arrondi=0.012), boite((0.045, 0.025, 0.36), matiere("or_", 0.18, 1), (0, -0.14, 0.8), arrondi=0.011), boite((0.045, 0.06, 0.04), matiere("or_", 0.18, 1), (0, -0.125, 1.12), arrondi=0.011)]
    groupe(p, (-0.36, 0, 0.12), (0, 38, 0))
    for x, z, k in ((-0.42, 0.78, 0.1), (0.42, 0.34, 0.075), (0.05, 1.12, 0.06)):
        etoile(k, k * 0.6, matiere("jaune", 0.25), (x, -0.05, z))


@bouton("etoile")
def etoile_boutique():
    etoile(0.55, 0.32, matiere("jaune", 0.25), (0, 0, 0.5))


@bouton("medaille")
def medaille():
    for s, c in ((-1, "bleu"), (1, "corail")):
        plaque([(-0.11, 0), (0.11, 0), (0.11, 0.62), (-0.11, 0.62)], 0.03, c, (s * 0.09, 0.03 + s * 0.01, 0.5), (90, s * 24, 0), 0.008)
    cylindre(0.33, 0.09, OR(), (0, 0.045, 0.36), (90, 0, 0), 0.025); anneau(0.27, 0.018, OR(), (0, -0.048, 0.36), (90, 0, 0)); etoile(0.2, 0.09, OR(), (0, -0.05, 0.355))


@bouton("diplome")
def toque():
    tour([(0.27, 0), (0.29, 0.02), (0.3, 0.2), (0.26, 0.2), (0.25, 0.02)], "encre", (0, 0.1, 0), arrondi=0.008)
    boite((0.82, 0.82, 0.045), "encre", (0, 0.1, 0.2), (0, 0, 45), 0.015); cylindre(0.035, 0.03, OR(), (0, 0.1, 0.24), arrondi=0.008)
    fil([(0, 0.1, 0.26), (0.3, -0.02, 0.255), (0.44, -0.08, 0.24), (0.45, -0.09, 0.12)], 0.014, OR(), courbe=True); tour([(0.02, 0.12), (0.045, 0.1), (0.055, 0)], OR(), (0.45, -0.09, 0.0), arrondi=0.004)
    groupe([cylindre(0.085, 0.8, "creme", (0, 0, -0.4), arrondi=0.01), cylindre(0.093, 0.08, "corail", (0, 0, -0.04), arrondi=0.01), cylindre(0.05, 0.802, "bois_clair", (0, 0, -0.401), arrondi=0.004)], (-0.06, -0.5, 0.09), (0, 90, 10))


@bouton("bibliotheque")
def livres():
    boite((0.8, 0.56, 0.15), "bleu", arrondi=0.02)
    boite((0.76, 0.565, 0.11), "blanc", (0.03, 0.01, 0.02), arrondi=0.004)
    boite((0.72, 0.52, 0.13), "jaune", (0.02, 0, 0.15), (0, 0, 7), 0.02); boite((0.6, 0.46, 0.13), "corail", (-0.03, 0, 0.28), (0, 0, -9), 0.02)


@bouton("gomme-magique")
def gomme_magique():
    groupe([boite((0.8, 0.4, 0.27), "blanc", arrondi=0.06), boite((0.44, 0.42, 0.29), "corail", (0.14, 0, -0.01), arrondi=0.02)], (0, 0, 0.125), (0, -16, -16))


@bouton("haut-parleur")
def haut_parleur():
    boite((0.2, 0.3, 0.34), "encre", (-0.28, 0, 0.21), arrondi=0.04); tour([(0.13, 0), (0.36, 0.34), (0.37, 0.37), (0.33, 0.36)], "bleu", (-0.2, 0, 0.38), (0, 90, 0), arrondi=0.008); boule(0.1, "jaune", (0.02, 0, 0.38))
    for i, r in enumerate((0.16, 0.3)):
        fil([(0.2 + r * math.cos(math.radians(a)), -0.02, 0.38 + r * math.sin(math.radians(a))) for a in range(-42, 43, 6)], 0.03, "jaune")




@bouton("post-it")
def post_it():
    """Une feuille jaune dont le bas se soulève ; le nombre s'écrit dans la page"""
    n = 24
    for k, (c, dx, a) in enumerate((("#ffb52e", 0.05, -7), ("#ffdf4f", 0, 5))):
        points = [(-0.02 - 0.32 * (1 - i / n) ** 3 - 0.03 * k, i / n) for i in range(n + 1)]
        profil = points + [(y + 0.012, z) for y, z in reversed(points)]
        groupe([plaque(profil, 0.98, matiere(c, 0.75), (0, 0, 0), (90, 0, 90), 0)], (dx, 0.04 * (1 - k), 0.05), (0, a, 0))

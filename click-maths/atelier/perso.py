"""Ce que l'élève peut choisir pour son bureau : crayons, cahiers et plateaux (mêmes noms que dans src/data/personnalisation.json)."""
import math

from decors import BOIS, CAHIER, cahier
from outils import anneau, boite, boule, crayon, etoile, fil, groupe, matiere, tour

OR = lambda: matiere("or_", 0.2, 1)

# ── Les plateaux du bureau : (dessus, bord) ──
BUREAUX = {
    "noyer": lambda: (BOIS("#7a4a30"), BOIS("#4d2c1d")),
    "blanc": lambda: (matiere("#f4efe6", 0.4), matiere("#d9cfc0", 0.45)),
    "ciel": lambda: (matiere("#a9d3f5", 0.45), matiere("#6ea6d8", 0.45)),
    "rose": lambda: (matiere("#f9bccb", 0.45), matiere("#e58ba3", 0.45)),
}


# ── Les crayons : debout, pointe en haut, hauteur h et rayon r ──
def _corps(h, r, couleurs, tours=1):
    """Un corps à six pans, en bagues de couleur"""
    a, b, n = r * 2.8, h - r * 3.2, len(couleurs) * tours
    return [tour([(r, a + (b - a) * i / n), (r, a + (b - a) * (i + 1) / n + 0.001)], couleurs[i % len(couleurs)], cotes=6, arrondi=r * 0.1 if n == 1 else 0) for i in range(n)]


def _tete(h, r, mine):
    return [tour([(r * 0.97, h - r * 3.2), (r * 0.3, h - r)], matiere("bois_clair", 0.7), cotes=32), tour([(r * 0.3, h - r), (r * 0.04, h)], matiere(mine, 0.4), cotes=24)]


def _bout(r, gomme="rose"):
    return [tour([(r * 0.92, 0), (r * 0.98, r * 0.3), (r * 0.98, r * 1.5)], gomme, cotes=32, arrondi=r * 0.2), tour([(r * 1.04, r * 1.4), (r * 1.04, r * 2.9)], matiere("gris", 0.25, 1), cotes=32, arrondi=r * 0.1)]


def simple(corps, gomme="rose"):
    return lambda h, r: _bout(r, gomme) + _corps(h, r, [corps]) + _tete(h, r, "encre")


def raye(couleurs, tours, gomme="corail"):
    return lambda h, r: _bout(r, gomme) + _corps(h, r, couleurs, tours) + _tete(h, r, "encre")


def plume(h, r):
    e = matiere("#2b3c9c", 0.15)
    return [tour([(0, 0), (r * 0.8, r * 0.12), (r * 1.15, r * 0.7), (r * 1.3, h * 0.42)], e, arrondi=r * 0.05), tour([(r * 1.36, h * 0.4), (r * 1.36, h * 0.435)], OR(), arrondi=r * 0.05), tour([(r * 1.16, h * 0.435), (r * 1.1, h * 0.78), (r * 0.8, h * 0.85)], e),
            tour([(r * 0.86, h * 0.84), (r * 0.86, h * 0.86)], OR(), arrondi=r * 0.04), tour([(r * 0.7, h * 0.86), (r * 0.62, h * 0.9), (r * 0.04, h)], OR(), cotes=32),
            boite((r * 0.4, r * 0.3, h * 0.3), OR(), (0, -r * 1.4, h * 0.1), arrondi=r * 0.1)]


def baguette(h, r):
    p = [tour([(r * 0.75, h * 0.1), (r * 0.62, h - r * 3)], matiere("lilas", 0.3)), tour([(r * 0.6, h - r * 3), (r * 0.04, h)], OR(), cotes=32), tour([(r * 0.82, h * 0.88), (r * 0.8, h * 0.9)], OR())]
    p.append(fil([(r * 0.76 * math.cos(i / 3), r * 0.76 * math.sin(i / 3), h * (0.14 + 0.72 * i / 120)) for i in range(121)], r * 0.13, OR()))
    p.append(etoile(r * 3.1, r * 1.5, matiere("jaune", 0.25), (0, 0, -r * 0.4), (0, 180, 90)))
    return p


def en_or(h, r):
    return _bout(r, matiere("corail", 0.4)) + _corps(h, r, [matiere("or_", 0.2, 1)]) + _tete(h, r, "encre")


CRAYONS = {
    "jaune": simple("jaune"), "corail": simple("corail", "blanc"), "menthe": simple("menthe"), "lilas": simple("lilas", "jaune"),
    "sucre-d-orge": raye(["corail", "blanc"], 7), "arc-en-ciel": raye(["corail", "orange", "jaune", "menthe", "bleu", "lilas"], 1, "rose"),
    "plume": plume, "baguette": baguette, "or": en_or,
}
CAHIERS = {"bleu": "bleu", "corail": "corail", "vert": "vert", "lilas": "lilas", "soleil": "jaune", "nuit": "#28306e"}


def grand_crayon(nom):
    """Le crayon qui écrit : sa pointe touche la page de droite, il penche vers l'élève et vers la droite, pour ne rien cacher."""
    from mathutils import Vector
    h, r = 1.6, 0.1
    p = CRAYONS[nom](h, r)
    for o in p:  # la pointe en bas : on retourne tout autour du milieu
        o.rotation_mode = "XYZ"
        g = o.matrix_basis.copy()
        from mathutils import Matrix
        o.matrix_basis = Matrix.Translation((0, 0, h)) @ Matrix.Rotation(math.pi, 4, "X") @ g
    a = Vector((0.66, -0.42, 0.74)).to_track_quat("Z", "Y").to_euler()
    return groupe(p, (0.5, -0.86, CAHIER["z"]), [math.degrees(x) for x in a])


# ── Leurs images dans le panneau de choix ──
def icone_crayon(nom):
    if nom == "baguette":  # l'étoile en haut, de face
        return lambda: groupe([groupe(CRAYONS[nom](1.6, 0.13), (0, 0, 0), (0, 0, 90))], (0, 0, 1.36), (0, 218, 0))
    return lambda: groupe(CRAYONS[nom](1.6, 0.13), (0, 0, 0), (0, 38, 0))


def icone_cahier(nom):
    def f():
        c = CAHIERS[nom]
        p = [boite((1.0, 0.06, 1.3), c, arrondi=0.03), boite((0.96, 0.05, 1.24), "blanc", (0.015, 0.05, 0.03), arrondi=0.01), boite((1.0, 0.03, 1.3), c, (0, 0.095, 0), arrondi=0.015), boite((0.6, 0.01, 0.34), "blanc", (0.06, -0.034, 0.74), arrondi=0.01)]
        p += [boite((0.44, 0.004, 0.018), "#b9cdf5", (0.06, -0.041, 0.96 - k * 0.09), arrondi=0) for k in range(3)]
        p += [anneau(0.075, 0.014, matiere("gris", 0.22, 1), (-0.5, 0.04, 0.12 + i * 0.133), (0, 0, 0)) for i in range(9)]
        groupe(p, (0, 0, 0), (-10, 0, -14))
    return f


def icone_bureau(nom):
    def f():
        d, b = BUREAUX[nom]() if nom in BUREAUX else (BOIS("bois_clair"), BOIS("bois"))
        boite((1.5, 0.8, 0.1), d, (0, 0, 0.74), arrondi=0.03)
        boite((1.36, 0.66, 0.16), b, (0, 0, 0.6), arrondi=0.02)
        for x in (-0.6, 0.6):
            for y in (-0.27, 0.27):
                boite((0.1, 0.1, 0.62), b, (x, y, 0), arrondi=0.02)
        boule(0.03, OR(), (0, -0.35, 0.68))
    return f


def soleil():
    boule(0.4, matiere("jaune", 0.35), (0, 0, 0.7))
    for i in range(10):
        a = math.pi * i / 5
        fil([(0.52 * math.cos(a), 0, 0.7 + 0.52 * math.sin(a)), ((0.7 if i % 2 else 0.64) * math.cos(a), 0, 0.7 + (0.7 if i % 2 else 0.64) * math.sin(a))], 0.05, "orange")


def lampe_allumee():
    tour([(0.2, 0), (0.21, 0.02), (0.2, 0.05), (0.1, 0.075)], OR(), arrondi=0.01)
    boule(0.2, matiere("menthe", 0.2), (0, 0, 0.25), (1, 1, 0.95))
    tour([(0.05, 0.43), (0.035, 0.46), (0.03, 0.72)], OR())
    tour([(0.42, 0.66), (0.27, 1.22), (0.26, 1.22), (0.41, 0.66)], matiere("#ffc061", 0.8, lumiere=0.9))
    for x, z, r in ((-0.52, 1.1, 0.09), (0.5, 1.28, 0.07), (0.56, 0.45, 0.06)):
        etoile(r, r * 0.6, matiere("jaune", 0.25), (x, 0, z))


def appareil():
    from outils import plaque, rectangle, rond
    p = [plaque(rectangle(0.72, 1.3, 0.12, 0, 0.65), 0.1, "encre", (0, 0, 0), (90, 0, 0), 0.02), plaque(rectangle(0.6, 0.57, 0.06, 0, 0.94), 0.01, matiere("#8fd3ff", 0.6), (0, -0.1, 0), (90, 0, 0), 0), plaque(rectangle(0.6, 0.57, 0.06, 0, 0.36), 0.01, matiere("#2c3a8f", 0.6), (0, -0.1, 0), (90, 0, 0), 0)]
    p += [boule(0.14, "jaune", (0, -0.13, 0.94), (1, 0.4, 1)), boule(0.13, "creme", (0, -0.13, 0.36), (1, 0.4, 1))]
    groupe(p, (0, 0, 0), (-8, 0, 12))


MOMENTS = {"auto": appareil, "jour": soleil, "nuit": lampe_allumee}

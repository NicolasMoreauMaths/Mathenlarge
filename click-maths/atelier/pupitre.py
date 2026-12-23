"""Les tableaux des questions et les claviers, au choix de l'élève (src/data/personnalisation.json).

Dans la page, ces images s'étirent (« border-image ») : seuls les coins gardent leur taille. Les craies et l'éponge sont donc dans les coins.
    python rendre.py pupitre            → images/pupitre/*.webp
"""
import math
import os
import tempfile

import bpy
from PIL import Image

from decors import MUR
from outils import ambiance, boite, cylindre, etoile, fil, groupe, lampe, matiere, plaque, rectangle, rendre, rvb, texte, vider


def ardoise(couleur, clair, traces=True):
    """La surface du tableau, avec de vagues traces de craie effacée"""
    m = matiere(couleur, 0.85 if traces else 0.25)
    n, l = m.node_tree.nodes, m.node_tree.links
    if traces and "traces" not in n:
        co, et, br, ra = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeMapping"), n.new("ShaderNodeTexNoise"), n.new("ShaderNodeValToRGB")
        br.name = "traces"
        et.inputs["Scale"].default_value, et.inputs["Rotation"].default_value = (0.7, 1, 1.9), (0, 0.5, 0)
        br.inputs["Scale"].default_value, br.inputs["Detail"].default_value, br.inputs["Roughness"].default_value = 1.1, 5, 0.6
        ra.color_ramp.elements[0].position, ra.color_ramp.elements[0].color = 0.42, rvb(couleur)
        ra.color_ramp.elements[1].position, ra.color_ramp.elements[1].color = 0.8, rvb(clair)
        l.new(co.outputs["Object"], et.inputs[0]); l.new(et.outputs[0], br.inputs[0]); l.new(br.outputs[0], ra.inputs[0]); l.new(ra.outputs[0], n["Principled BSDF"].inputs["Base Color"])
    return m


def vue(largeur, hauteur, vers=(0, 0, 0), depuis=(0, -10, 0)):
    from mathutils import Vector
    d = bpy.data.cameras.new("vue"); d.type, d.ortho_scale = "ORTHO", max(largeur, hauteur)
    o = bpy.data.objects.new("vue", d); bpy.context.collection.objects.link(o)
    o.location = Vector(vers) + Vector(depuis); o.rotation_euler = (-Vector(depuis)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = o


# Chaque tableau : la surface (et ses traces), le cadre, ce qui sert à écrire, les trois couleurs des dessins au mur
BOIS = lambda c: lambda: matiere(c, 0.5, grain=0.35)
TABLEAUX = {
    "vert": dict(fond=("#245a49", "#3f7060"), cadre=BOIS("bois_clair"), craies=("blanc", "jaune", "corail"), dessin=("#f3fbf4", "jaune", "rose")),
    "ardoise": dict(fond=("#25272e", "#40434c"), cadre=BOIS("#7a4a32"), craies=("blanc", "ciel", "jaune"), dessin=("#f4f4f4", "ciel", "jaune")),
    "blanc": dict(fond=("#f4f7fb", None), cadre=lambda: matiere("#c9d1de", 0.25, 0.7), craies=("bleu", "corail", "menthe"), dessin=("#2b3f9e", "#d8414f", "#1f9a6c"), feutres=True),
    "bonbon": dict(fond=("#5a2f66", "#75497f"), cadre=lambda: matiere("#ff9cc4", 0.35), craies=("blanc", "menthe", "rose"), dessin=("#fff3fb", "#ffc6e0", "#9df0d0")),
    "etoile": dict(fond=("#1c2660", "#33407f"), cadre=lambda: matiere("or_", 0.28, 1), craies=("jaune", "blanc", "lilas"), dessin=("#fff6d8", "#ffd84a", "#c3a8ff"), coins="etoile"),
}


def panneau(modele, L=4.0, H=3.0):
    """Le tableau, de face, centré ; renvoie ses morceaux"""
    t, b = TABLEAUX[modele], 0.17
    bois = t["cadre"]()
    p = [boite((L - 0.1, 0.06, H - 0.1), ardoise(*t["fond"], traces=not t.get("feutres")), (0, 0.05, -H / 2 + 0.05), arrondi=0),
         boite((L, 0.2, b), bois, (0, 0, H / 2 - b), arrondi=0.045), boite((L, 0.2, b), bois, (0, 0, -H / 2), arrondi=0.045)]
    for s in (-1, 1):
        p.append(boite((H - 0.02, 0.2, b), bois, (s * L / 2 - (b if s > 0 else 0), 0, 0), (0, 90, 0), arrondi=0.045))  # tourné, pour que le fil du bois monte
        for z in (-1, 1):
            x, y = s * (L - b) / 2, z * (H - b) / 2
            p.append(etoile(0.15, 0.09, matiere("jaune", 0.3), (x, -0.14, y)) if t.get("coins") else cylindre(0.035, 0.03, matiere("or_", 0.25, 1), (x, -0.1, y), (90, 0, 0), 0.008))
    p.append(boite((L - 0.3, 0.3, 0.07), bois, (0, -0.16, -H / 2 + b - 0.02), arrondi=0.03))  # la rigole
    z, g, d = -H / 2 + b + 0.05, -L / 2, L / 2 - 0.55
    for x, l, c, y in ((g + 0.48, 0.3, t["craies"][0], -0.2), (g + 0.8, 0.22, t["craies"][1], -0.2), (g + 0.64, 0.26, t["craies"][2], -0.27)):
        if t.get("feutres"):
            p += [cylindre(0.042, 0.2, "blanc", (x - 0.15, y, z + 0.042), (0, 90, 0), 0.01), cylindre(0.044, 0.1, c, (x + 0.05, y, z + 0.042), (0, 90, 0), 0.012)]
        else:
            p.append(cylindre(0.034, l, c, (x - l / 2, y, z + 0.034), (0, 90, 0), 0.01))
    return p + [boite((0.4, 0.17, 0.08), matiere("bleu", 0.6), (d, -0.2, z + 0.07), arrondi=0.03), boite((0.4, 0.17, 0.08), matiere("creme", 0.95), (d, -0.2, z), arrondi=0.02)]


def dessins(modele, classe):
    """Ce qui est déjà écrit sur le tableau accroché au mur : un petit rappel du programme de la classe"""
    a, b, c = (matiere(x, 0.9) for x in TABLEAUX[modele]["dessin"])
    trait = lambda pts, m=a, e=0.016: fil([(x, -0.0, z) for x, z in pts], e, m)
    ecrit = lambda t, x, z, k=0.4, m=a: texte(t, k, m, (x, -0.0, z), relief=0.002)
    if classe == "6e":
        n = 5
        for i in range(n):  # trois parts sur cinq
            trait([(-1.35 + i * 0.32, 0.12), (-1.03 + i * 0.32, 0.12), (-1.03 + i * 0.32, 0.5), (-1.35 + i * 0.32, 0.5), (-1.35 + i * 0.32, 0.12)], e=0.013)
            if i < 3:
                for k in range(3):
                    trait([(-1.31 + i * 0.32 + k * 0.08, 0.17), (-1.22 + i * 0.32 + k * 0.08, 0.45)], b, 0.011)
        ecrit("3", 0.72, 0.5, 0.36, b); trait([(0.58, 0.31), (0.86, 0.31)]); ecrit("5", 0.72, 0.14, 0.36)
        trait([(-1.0, -0.75), (-0.05, -0.75)]); trait([(-1.0, -0.75), (-0.35, -0.2)]); trait([(-1.0 + 0.32 * math.cos(k / 9), -0.75 + 0.32 * math.sin(k / 9)) for k in range(7)], c)
        ecrit("40°", -0.44, -0.54, 0.24, c); ecrit("7 × 8 = 56", 0.85, -0.5, 0.36)
        return
    if classe == "5e":
        trait([(-2.45, -0.8), (-1.05, -0.8), (-1.9, 0.5), (-2.45, -0.8)]); trait([(-2.45 + 0.24 * math.cos(k / 6), -0.8 + 0.24 * math.sin(k / 6)) for k in range(8)], b); trait([(-1.05 - 0.26 * math.cos(k / 6), -0.8 + 0.26 * math.sin(k / 6)) for k in range(7)], c)
        ecrit("2(x + 3)", 0.25, 0.42, 0.5); ecrit("= 2x + 6", 0.25, -0.12, 0.5, b)
        trait([(-0.7, -0.75), (1.2, -0.75)], e=0.013)
        for i in range(7):
            trait([(-0.6 + i * 0.28, -0.82), (-0.6 + i * 0.28, -0.68)], b if i == 2 else a, 0.012)
        trait([(2.1 + 0.55 * math.cos(k / 8), -0.05 + 0.55 * math.sin(k / 8)) for k in range(52)]); trait([(2.1, -0.05), (2.65, -0.05)], c); ecrit("r", 2.38, 0.1, 0.28, c)
        return
    if classe == "4e":
        trait([(-1.45, -0.7), (-0.35, -0.7), (-1.45, 0.45), (-1.45, -0.7)]); trait([(-1.3, -0.7), (-1.3, -0.55), (-1.45, -0.55)], e=0.011)
        ecrit("3", -1.62, -0.1, 0.27, b); ecrit("4", -0.9, -0.87, 0.27, b); ecrit("5", -0.76, 0.0, 0.27, c)
        ecrit("2³ = 8", 0.75, 0.42, 0.44); ecrit("4x + 1 = 9", 0.75, -0.12, 0.36, b); ecrit("x = 2", 0.75, -0.55, 0.36, c)
        return
    trait([(-1.5, -0.6), (0.0, -0.6)]); trait([(-1.3, -0.85), (-1.3, 0.65)]); trait([(-1.5, -0.55), (-0.15, 0.6)], b, 0.02)  # 3e : une fonction affine
    for i in range(4):
        trait([(-1.02 + i * 0.28, -0.65), (-1.02 + i * 0.28, -0.55)], e=0.01); trait([(-1.35, -0.32 + i * 0.28), (-1.25, -0.32 + i * 0.28)], e=0.01)
    ecrit("f(x) = 2x + 1", 0.78, 0.5, 0.32, b); ecrit("(x + 1)²", 0.78, 0.02, 0.34); ecrit("= x² + 2x + 1", 0.78, -0.42, 0.27, c)


def tableau(modele, nuit=False):
    """En grand, pour les questions"""
    L, H = 4.0, 3.0
    panneau(modele, L, H)
    if nuit:  # la lampe de chevet, à droite ; le tableau blanc est plus éclairé : on y écrit en foncé
        k = 1.9 if TABLEAUX[modele].get("feutres") else 1
        lampe("AREA", (3.2, -2.6, -0.2), (0, 0, 0), 60 * k, "#ffc890", 2.4); lampe("AREA", (-3, -5, 4), (0, 0, 0), 190 * k, "#b9c4ff", 4); ambiance("#8c96d8", "#5a4a78", 0.6 * k)
    else:
        lampe("AREA", (-2.6, -4.2, 4.2), (0, 0, 0), 330, "#fff3e0", 2.4); lampe("AREA", (4, -5, 1), (0, 0, 0), 90, "#dfe8ff", 4); ambiance("#eef3ff", "#cdbfb0", 0.6)
    vue(L + 0.04, H + 0.04)


def accroche(modele, classe, mur):
    """Le même, accroché au mur d'une pièce (decors.TABLEAU)"""
    x, bas, l, h = mur
    k, avant = 0.7, set(bpy.context.scene.objects)
    panneau(modele, l / k, h / k); dessins(modele, classe)
    return groupe([o for o in bpy.context.scene.objects if o not in avant], (x, MUR - 0.14, bas + h / 2), (0, 0, 0), k)


def icone_tableau(modele):
    return lambda: groupe(panneau(modele, 2.6, 2.0), (0, 0, 1.1), (-6, 0, -14))


# Chaque clavier : la boîte et son creux, les chiffres, les signes. Effacer (corail) et valider (menthe) ne changent jamais.
CLAVIERS = {
    "bleu": dict(socle=("#4a5fb0", "#31418a"), chiffre="#fff6e6", signe="#5b86f0"),
    "bois": dict(socle=("bois", "#6b4630"), chiffre="#fbe9cb", signe="#8a5a3c", grain=0.35),
    "bonbon": dict(socle=("#ffa6cb", "#ad487d"), chiffre="#fff4fa", signe="#a883f0"),
    "piano": dict(socle=("#26262c", "#121216"), chiffre="#fffdf5", signe="#34343d"),
    "nuit": dict(socle=("#2a2f63", "#171b42"), chiffre="#44509a", signe="#8a5fd8"),
}
TOUCHES = {"corail": "#ff7a80", "menthe": "#5ed2a4"}


def touche(couleur):
    """Une touche de clavier bien ronde, vue un peu d'en haut : on voit son épaisseur en bas"""
    boite((1.0, 1.0, 0.34), matiere(couleur, 0.35), (0, 0, 0), arrondi=0.15); plaque(rectangle(0.8, 0.8, 0.2), 0.05, matiere(couleur, 0.5), (0, 0, 0.335), arrondi=0.022)
    lampe("AREA", (-1.6, 0.6, 3.6), (0, 0, 0), 95, "#fff6ea", 1.8); lampe("AREA", (1.5, -3, 1.2), (0, 0, 0), 22, "#dfe8ff", 2); ambiance("#eef3ff", "#cdbfb0", 0.7)
    vue(1.03, 1.03, (0, -0.0, 0.17), (0, -4.2, 9))


def socle(modele):
    """La boîte du clavier, qui porte les touches"""
    c = CLAVIERS[modele]; bord, creux = c["socle"]
    boite((3, 2, 0.24), matiere(bord, 0.4, grain=c.get("grain", 0)), arrondi=0.11); plaque(rectangle(2.78, 1.78, 0.14), 0.04, matiere(creux, 0.7), (0, 0, 0.235), arrondi=0.018)
    lampe("AREA", (-2.6, 2, 5), (0, 0, 0), 260, "#fff6ea", 2); lampe("AREA", (2.5, -4, 3), (0, 0, 0), 60, "#dfe8ff", 3); ambiance("#eef3ff", "#cdbfb0", 0.55)
    vue(3.04, 3.04, (0, 0, 0.1), (0, -3, 9))


def icone_clavier(modele):
    def f():
        c = CLAVIERS[modele]; bord, creux = c["socle"]
        p = [boite((1.9, 1.5, 0.22), matiere(bord, 0.4, grain=c.get("grain", 0)), arrondi=0.09), plaque(rectangle(1.74, 1.34, 0.1), 0.03, matiere(creux, 0.7), (0, 0, 0.215), arrondi=0.015)]
        for i in range(4):
            for k in range(3):
                m = matiere(c["chiffre"] if i < 3 else c["signe"] if k else TOUCHES["menthe"], 0.35)
                p.append(boite((0.36, 0.36, 0.17), m, (-0.61 + i * 0.407, -0.41 + k * 0.41, 0.22), arrondi=0.07))
        groupe(p, (0, 0, 0.5), (38, 0, -16))
    return f


PUPITRE = {**{"tableau-" + n + suffixe: (lambda n=n, x=bool(suffixe): tableau(n, x)) for n in TABLEAUX for suffixe in ("", "-nuit")},
           **{"touche-" + n: (lambda c=c: touche(c)) for n, c in TOUCHES.items()},
           **{f"clavier-{n}-socle": (lambda n=n: socle(n)) for n in CLAVIERS}, **{f"clavier-{n}-{q}": (lambda c=c[q]: touche(c)) for n, c in CLAVIERS.items() for q in ("chiffre", "signe")}}


def pupitre(noms, sortie, essais):
    os.makedirs(sortie, exist_ok=True)
    for nom in noms or PUPITRE:
        vider(); PUPITRE[nom]()
        f = os.path.join(tempfile.gettempdir(), "pupitre-" + nom + ".png")
        l, h = (1280, 960) if nom.startswith("tableau") else (640, 640) if nom.endswith("socle") else (240, 240)
        rendre(f, l, h, essais)
        im = Image.open(f); im = im.crop(im.getchannel("A").point(lambda a: 255 * (a > 20)).getbbox()); im.save(os.path.join(sortie, nom + ".webp"), quality=88, method=6)
        l, h = im.size
        print(nom, im.size, "couleur moyenne : #%02x%02x%02x" % im.convert("RGB").crop((l // 4, h // 4, 3 * l // 4, 2 * h // 3)).resize((1, 1), Image.BOX).getpixel((0, 0)), flush=True)  # à reporter dans personnalisation.json

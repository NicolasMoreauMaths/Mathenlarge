"""Le tableau noir des questions et les touches du clavier.

Dans la page, ces images s'étirent (« border-image ») : seuls les coins gardent leur taille. Les craies et l'éponge sont donc dans les coins.
    python rendre.py pupitre            → images/pupitre/*.webp
"""
import os
import tempfile

import bpy
from PIL import Image

from outils import ambiance, boite, cylindre, lampe, matiere, plaque, rectangle, rendre, vider


def ardoise():
    """Un tableau vert foncé, avec de vagues traces de craie effacée"""
    m = matiere("#1f5c4a", 0.85)
    n, l = m.node_tree.nodes, m.node_tree.links
    if "traces" not in n:
        co, et, br, ra = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeMapping"), n.new("ShaderNodeTexNoise"), n.new("ShaderNodeValToRGB")
        br.name = "traces"
        et.inputs["Scale"].default_value, et.inputs["Rotation"].default_value = (0.7, 1, 1.9), (0, 0.5, 0)
        br.inputs["Scale"].default_value, br.inputs["Detail"].default_value, br.inputs["Roughness"].default_value = 1.1, 5, 0.6
        ra.color_ramp.elements[0].position, ra.color_ramp.elements[0].color = 0.42, (0.018, 0.095, 0.068, 1)
        ra.color_ramp.elements[1].position, ra.color_ramp.elements[1].color = 0.8, (0.05, 0.16, 0.125, 1)
        l.new(co.outputs["Object"], et.inputs[0]); l.new(et.outputs[0], br.inputs[0]); l.new(br.outputs[0], ra.inputs[0]); l.new(ra.outputs[0], n["Principled BSDF"].inputs["Base Color"])
    return m


def vue(largeur, hauteur, vers=(0, 0, 0), depuis=(0, -10, 0)):
    from mathutils import Vector
    d = bpy.data.cameras.new("vue"); d.type, d.ortho_scale = "ORTHO", max(largeur, hauteur)
    o = bpy.data.objects.new("vue", d); bpy.context.collection.objects.link(o)
    o.location = Vector(vers) + Vector(depuis); o.rotation_euler = (-Vector(depuis)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = o


def tableau(nuit=False):
    L, H, b = 4.0, 3.0, 0.17
    bois = matiere("bois_clair", 0.5, grain=1.0)
    boite((L - 0.1, 0.06, H - 0.1), ardoise(), (0, 0.05, -H / 2 + 0.05), arrondi=0)
    boite((L, 0.2, b), bois, (0, 0, H / 2 - b), arrondi=0.045); boite((L, 0.2, b), bois, (0, 0, -H / 2), arrondi=0.045)
    for s in (-1, 1):
        boite((H - 0.02, 0.2, b), bois, (s * L / 2 - (b if s > 0 else 0), 0, 0), (0, 90, 0), arrondi=0.045)  # tourné, pour que le fil du bois monte
        for z in (-1, 1):  # les vis dorées des coins
            cylindre(0.035, 0.03, matiere("or_", 0.25, 1), (s * (L - b) / 2, -0.1, z * (H - b) / 2), (90, 0, 0), 0.008)
    boite((L - 0.3, 0.3, 0.07), bois, (0, -0.16, -H / 2 + b - 0.02), arrondi=0.03)  # la rigole
    z = -H / 2 + b + 0.05
    for x, l, c in ((-1.52, 0.3, "blanc"), (-1.2, 0.22, "jaune"), (-1.36, 0.26, "corail")):
        cylindre(0.034, l, c, (x - l / 2, -0.2 - (0.07 if c == "corail" else 0), z + 0.034), (0, 90, 0), 0.01)
    boite((0.4, 0.17, 0.08), matiere("bleu", 0.6), (1.45, -0.2, z + 0.07), arrondi=0.03); boite((0.4, 0.17, 0.08), matiere("creme", 0.95), (1.45, -0.2, z), arrondi=0.02)
    if nuit:  # la lampe de chevet, à droite
        lampe("AREA", (3.2, -2.6, -0.2), (0, 0, 0), 60, "#ffc890", 2.4); lampe("AREA", (-3, -5, 4), (0, 0, 0), 190, "#b9c4ff", 4); ambiance("#8c96d8", "#5a4a78", 0.6)
    else:
        lampe("AREA", (-2.6, -4.2, 4.2), (0, 0, 0), 330, "#fff3e0", 2.4); lampe("AREA", (4, -5, 1), (0, 0, 0), 90, "#dfe8ff", 4); ambiance("#eef3ff", "#cdbfb0", 0.6)
    vue(L + 0.04, H + 0.04)


TOUCHES = {"creme": "#fff6e6", "bleue": "#5b86f0", "corail": "#ff7a80", "menthe": "#5ed2a4"}


def touche(couleur):
    """Une touche de clavier bien ronde, vue un peu d'en haut : on voit son épaisseur en bas"""
    boite((1.0, 1.0, 0.34), matiere(couleur, 0.35), (0, 0, 0), arrondi=0.15); plaque(rectangle(0.8, 0.8, 0.2), 0.05, matiere(couleur, 0.5), (0, 0, 0.335), arrondi=0.022)
    lampe("AREA", (-1.6, 0.6, 3.6), (0, 0, 0), 95, "#fff6ea", 1.8); lampe("AREA", (1.5, -3, 1.2), (0, 0, 0), 22, "#dfe8ff", 2); ambiance("#eef3ff", "#cdbfb0", 0.7)
    vue(1.03, 1.03, (0, -0.0, 0.17), (0, -4.2, 9))


def socle():
    """La boîte du clavier, qui porte les touches"""
    boite((3, 2, 0.24), matiere("#4a5fb0", 0.4), arrondi=0.11); plaque(rectangle(2.78, 1.78, 0.14), 0.04, matiere("#31418a", 0.7), (0, 0, 0.235), arrondi=0.018)
    lampe("AREA", (-2.6, 2, 5), (0, 0, 0), 260, "#fff6ea", 2); lampe("AREA", (2.5, -4, 3), (0, 0, 0), 60, "#dfe8ff", 3); ambiance("#eef3ff", "#cdbfb0", 0.55)
    vue(3.04, 3.04, (0, 0, 0.1), (0, -3, 9))


PUPITRE = {"tableau": tableau, "tableau-nuit": lambda: tableau(True), "socle": socle, **{"touche-" + n: (lambda c=c: touche(c)) for n, c in TOUCHES.items()}}


def pupitre(noms, sortie, essais):
    os.makedirs(sortie, exist_ok=True)
    for nom in noms or PUPITRE:
        vider(); PUPITRE[nom]()
        f = os.path.join(tempfile.gettempdir(), "pupitre-" + nom + ".png")
        l, h = (1280, 960) if nom.startswith("tableau") else (640, 640) if nom == "socle" else (240, 240)
        rendre(f, l, h, essais)
        im = Image.open(f); im = im.crop(im.getchannel("A").point(lambda a: 255 * (a > 20)).getbbox()); im.save(os.path.join(sortie, nom + ".webp"), quality=88, method=6)
        print(nom, im.size, flush=True)

"""Fabrique les images du jeu.

  python rendre.py logo                le titre                          → images/logo.webp
  python rendre.py decors [classe …]    les pièces vides                  → images/decors/<classe>/piece.webp
  python rendre.py bureaux [classe …]   les autres plateaux de bureau     → images/decors/<classe>/bureau-<nom>.webp
  python rendre.py couches [classe …]   cahiers, crayons, tableaux et objets posés  → images/decors/<classe>/<nom>.webp et src/data/scenes.json
  python rendre.py vignettes            à relancer après les commandes précédentes
  python rendre.py essai [classe …]     un aperçu rapide (ESSAIS=24 ECHELLE=0.5), dans le dossier temporaire
        Les mêmes commandes avec NUIT=1 devant font les images de nuit (→ images/decors/<classe>/nuit/).
  python rendre.py pupitre [nom …]    les tableaux et les claviers, en grand    → images/pupitre/<nom>.webp
  python rendre.py icones [nom …]     les objets de la boutique et des boutons   → images/objets/<nom>.webp
"""
import fcntl
import json
import os
import sys
import tempfile
import time

import bpy
import numpy as np
from mathutils import Vector
from PIL import Image, ImageFilter

import decors
import objets
import perso
import pupitre
from outils import ambiance, bornes, boite, camera, groupe, lampe, matiere, rendre, texte, vider

IMAGES = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "images")


def fondre(im, bord=0.09):
    """L'ombre s'éteint avant le bord de l'image, au lieu d'y être coupée net."""
    p = np.asarray(im).astype(float)
    h, l = p.shape[:2]
    y, x = np.mgrid[0:h, 0:l]
    d = np.minimum.reduce([x + 0.5, y + 0.5, l - x - 0.5, h - y - 0.5]) / (bord * l)
    t = np.clip(d, 0, 1)
    a = p[..., 3] / 255
    leger = np.clip((a - 0.05) / 0.95, 0, 1)
    p[..., 3] = 255 * np.where(a > 0.9, a, leger * t * t * (3 - 2 * t))
    return Image.fromarray(p.round().astype("uint8"), "RGBA")


def icone(nom, fabrique, sortie, taille=int(os.environ.get('TAILLE', 320)), essais=int(os.environ.get('ESSAIS', 64))):
    vider()
    fabrique()
    pts = bornes()
    bas, haut = Vector([min(p[i] for p in pts) for i in range(3)]), Vector([max(p[i] for p in pts) for i in range(3)])
    c, r = (bas + haut) / 2, (haut - bas).length / 2
    sol = boite((40, 40, 0.01), "blanc", (0, 0, -0.011), arrondi=0); sol.is_shadow_catcher = True
    vue = Vector((0.32, -1, 0.5)).normalized()
    cam = camera(c + vue * r * 9, c, 85)
    # cadrage au plus juste : on projette les coins et on règle la focale et le décalage
    from bpy_extras.object_utils import world_to_camera_view as projeter
    bpy.context.scene.render.resolution_x = bpy.context.scene.render.resolution_y = taille
    bpy.context.view_layer.update()
    q = [projeter(bpy.context.scene, cam, p) for p in pts]
    x0, x1, y0, y1 = min(p.x for p in q), max(p.x for p in q), min(p.y for p in q), max(p.y for p in q)
    k = 0.84 / max(x1 - x0, y1 - y0)
    cam.data.lens *= k
    cam.data.shift_x, cam.data.shift_y = ((x0 + x1) / 2 - 0.5) * k, ((y0 + y1) / 2 - 0.5) * k + 0.005
    lampe("AREA", c + Vector((-1.7, -1.9, 4.2)) * r, c, 300 * r * r, "#fff3e0", 3.6 * r)
    lampe("AREA", c + Vector((3, -1.2, 1.4)) * r, c, 60 * r * r, "#dfe8ff", 3 * r)
    lampe("AREA", c + Vector((0.8, 3, 2.4)) * r, c, 130 * r * r, "#ffffff", 1.6 * r)
    ambiance("#eef3ff", "#cdbfb0", 0.55)
    f = os.path.join(tempfile.gettempdir(), nom + ".png")
    rendre(f, taille, taille, essais)
    im = fondre(Image.open(f))
    os.makedirs(sortie, exist_ok=True)
    im.save(os.path.join(sortie, nom + ".webp"), quality=86, method=6)


def logo(essais):
    """Le titre du jeu, en lettres rondes"""
    vider()
    x = 0
    for t, c in (("Click'", "bleu"), ("Maths", "jaune")):
        o = texte(t, 1, matiere(c, 0.3), relief=0.07, arrondi=0.026)
        o.data.offset, o.data.align_x, o.data.space_character = 0.008, "LEFT", 1.12
        bpy.context.view_layer.update()
        o.location = (x, 0, 0.5); x += o.dimensions.x + 0.05
    pts = bornes()
    a, b = [min(p[i] for p in pts) for i in range(3)], [max(p[i] for p in pts) for i in range(3)]
    c = Vector([(u + v) / 2 for u, v in zip(a, b)])
    l, h = 960, round(960 * (b[2] - a[2] + 0.12) / (b[0] - a[0] + 0.14))
    cam = camera(c + Vector((-0.5, -9, 1.3)), c, 50); cam.data.type, cam.data.ortho_scale = "ORTHO", b[0] - a[0] + 0.14
    lampe("AREA", c + Vector((-2.5, -4, 4)), c, 520, "#fff6ea", 2.4); lampe("AREA", c + Vector((4, -3, 0)), c, 120, "#dfe8ff", 3)
    ambiance("#ffffff", "#c9c2d6", 0.7)
    f = os.path.join(tempfile.gettempdir(), "logo.png"); rendre(f, l, h, essais)
    os.makedirs(IMAGES, exist_ok=True); Image.open(f).save(os.path.join(IMAGES, "logo.webp"), quality=88, method=6)


# ── Les décors ──
VUE_L, VUE_H = 1280, 1072


def cadre():
    return camera((0, -6.9, 3.95), (0, 0.42, 0.72), 45, flou=5.6)


def seulement_ombre(garder, mur=False):
    """Ne montre que les objets de « garder » ; la table ne fait que recevoir leur ombre."""
    for o in bpy.context.scene.objects:
        if o.type in {"MESH", "CURVE", "FONT"} and o not in garder:
            bpy.data.objects.remove(o)
    t = boite((14, 0.1, 6), "blanc", (0, decors.MUR + 0.05, 0), arrondi=0) if mur else boite((14, 4.6, 0.3), "blanc", (0, 0.2, -0.3), arrondi=0)
    t.is_shadow_catcher = True


def dossier(classe):
    d = os.path.join(IMAGES, "decors", classe, *(["nuit"] if decors.NUIT else [])); os.makedirs(d, exist_ok=True)
    return d


def ecran(points):
    """Où tombent ces points sur l'image, en % (depuis le haut à gauche)"""
    from bpy_extras.object_utils import world_to_camera_view as projeter
    vider(); cam = cadre(); s = bpy.context.scene
    s.render.resolution_x, s.render.resolution_y = VUE_L, VUE_H
    bpy.context.view_layer.update()
    return [[round(100 * p.x, 2), round(100 * (1 - p.y), 2)] for p in (projeter(s, cam, Vector(q)) for q in points)]


FOND_TABLE = 2.5  # le bord du bureau, contre le mur


def decor(classe, essais, k, bureau=None):
    """La pièce vide ; avec « bureau », seulement le plateau de cette finition (tout ce qui est sous le bord du fond)"""
    haut = ecran([(0, FOND_TABLE, 0)])[0][1]
    decors.FINITION = perso.BUREAUX[bureau] if bureau else None
    vider(); decors.piece(classe); cadre()
    decors.FINITION = None
    s = bpy.context.scene
    s.render.use_border, s.render.use_crop_to_border = bool(bureau), False
    s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = 0, 1, 0, 1 - haut / 100 + 0.004
    f = os.path.join(tempfile.gettempdir(), f"decor-{classe}-{bureau}-{decors.NUIT}.png")
    rendre(f, int(VUE_L * k), int(VUE_H * k), essais, transparent=False)
    s.render.use_border = False
    im = Image.open(f).convert("RGB")
    if bureau:
        im = im.crop((0, round(haut * im.height / 100), im.width, im.height))
    im.save(os.path.join(dossier(classe), f"bureau-{bureau}.webp" if bureau else "piece.webp"), quality=84, method=6)


def pages():
    """Les coins des deux pages du cahier : le jeu écrit dessus."""
    c = decors.CAHIER
    return [ecran([(x0, c["y"] + c["h"] / 2, c["z"]), (x0 + c["l"], c["y"] + c["h"] / 2, c["z"]), (x0 + c["l"], c["y"] - c["h"] / 2, c["z"]), (x0, c["y"] - c["h"] / 2, c["z"])]) for x0 in (-c["l"], 0)]


def mur(classe):
    """Le cadre du tableau accroché, de face : c'est lui que le jeu agrandit pour poser une question"""
    x, bas, l, h = decors.TABLEAU[classe]
    y = decors.MUR - 0.2
    g, d = ecran([(x - l / 2, y, bas + h / 2), (x + l / 2, y, bas + h / 2)]); haut, b = ecran([(x, y, bas + h), (x, y, bas)])
    return {"x": g[0], "y": haut[1], "l": round(d[0] - g[0], 2), "h": round(b[1] - haut[1], 2)}


PLURIELS = {"crayon": "crayons", "cahier": "cahiers", "tableau": "tableaux"}
SCENES = os.path.join(IMAGES, "..", "src", "data", "scenes.json")


def lire_scenes():
    return json.load(open(SCENES, encoding="utf8")) if os.path.exists(SCENES) else {"decors": []}


def noter(classe, nom, valeur):
    """Range la position d'une image dans src/data/scenes.json (créé par l'atelier, ne pas l'écrire à la main)."""
    with open(SCENES + ".verrou", "w") as v:
        fcntl.flock(v, fcntl.LOCK_EX)
        d = lire_scenes()
        d.update(largeur=VUE_L, hauteur=VUE_H, pages=pages(), horizon=ecran([(0, 1e6, 3.95)])[0][1], bureau={"haut": ecran([(0, FOND_TABLE, 0)])[0][1], "fond": ecran([(0, 1.75, 0)])[0][1], "devant": ecran([(0, -1.85, 0)])[0][1]})
        c = next((x for x in d["decors"] if x["classe"] == classe), None)
        if c is None:
            c = {"classe": classe}; d["decors"].append(c); d["decors"].sort(key=lambda x: -int(x["classe"][0]))
        for x in d["decors"]:
            x.setdefault("crayons", {}); x.setdefault("tableaux", {}); x["mur"] = mur(x["classe"]); x.setdefault("cahiers", {}); x.setdefault("objets", [])
        genre, _, n = nom.partition("-")
        if genre in PLURIELS:
            c[PLURIELS[genre]][n] = valeur
        elif nom:
            c["objets"] = [o for o in c["objets"] if o["id"] != nom] + [{"id": nom, **valeur}]
        for x in d["decors"]:  # le pied de l'objet, pour le déplacer en gardant la perspective
            for o in x["objets"]:
                o["pied"] = ecran([(*decors.PLACES[x["classe"]][o["id"]][:2], 0)])[0]; o.pop("profondeur", None)
            x["objets"].sort(key=lambda o: o["pied"][1])
        j = json.dumps
        texte_json = ("{\n  " + ",\n  ".join(f'"{k}": {j(d[k])}' for k in ("largeur", "hauteur", "pages", "horizon", "bureau")) + ',\n  "decors": [\n    '
                         + ",\n    ".join('{ "classe": %s, "mur": %s,\n      "tableaux": %s,\n      "crayons": %s,\n      "cahiers": %s,\n      "objets": [\n      %s\n    ] }' % (j(x["classe"]), j(x["mur"]), j(x["tableaux"]), j(x["crayons"]), j(x["cahiers"]), ",\n      ".join(j(o) for o in x["objets"])) for x in d["decors"]) + "\n  ]\n}\n")
        with open(SCENES + ".neuf", "w", encoding="utf8") as sortie:  # on ne remplace le fichier qu'une fois tout écrit
            sortie.write(texte_json)
        os.replace(SCENES + ".neuf", SCENES)


def couche(classe, nom, essais, k):
    """Un objet du bureau, seul, vu par la même caméra : on le recadre et on retient où il se pose (en % de l'image).
    La nuit, on reprend le cadrage du jour : les deux images se remplacent l'une l'autre."""
    c = next((x for x in lire_scenes()["decors"] if x["classe"] == classe), {})
    genre, _, n = nom.partition("-")
    place = c.get(PLURIELS[genre], {}).get(n) if genre in PLURIELS else next((o for o in c.get("objets", []) if o["id"] == nom), None)
    if decors.NUIT and not place:
        raise SystemExit(f"{classe}:{nom} : faire d'abord l'image de jour")
    vider(); decors.piece(classe)
    avant = set(bpy.context.scene.objects)
    if genre == "crayon":
        perso.grand_crayon(n)
    elif genre == "cahier":
        decors.cahier(perso.CAHIERS[n])
    elif genre == "tableau":
        pupitre.accroche(n, classe, decors.TABLEAU[classe])
    else:
        objets.OBJETS[nom]()
        x, y, z, a, e = decors.PLACES[classe][nom]
        groupe([o for o in bpy.context.scene.objects if o not in avant], (x, y, z), (0, 0, a), e)
    seulement_ombre(set(bpy.context.scene.objects) - avant, mur=genre == "tableau")
    from bpy_extras.object_utils import world_to_camera_view as projeter
    cam, s = cadre(), bpy.context.scene  # on ne calcule que la zone de l'objet et de son ombre
    s.render.resolution_x, s.render.resolution_y = VUE_L, VUE_H
    if decors.NUIT:
        x0, x1, y0, y1 = place["x"] / 100, (place["x"] + place["l"]) / 100, 1 - (place["y"] + place["h"]) / 100, 1 - place["y"] / 100
        cote = (max(0, x0), min(1, x1), max(0, y0), min(1, y1))
    else:
        q = [projeter(s, cam, p) for p in bornes()]
        x0, x1, y0, y1 = min(p.x for p in q), max(p.x for p in q), min(p.y for p in q), max(p.y for p in q)
        m = 0.03 + (0.06 if genre in ("cahier", "tableau") else 0.3) * (x1 - x0)
        cote = (max(0, x0 - m), min(1, x1 + m), max(0, y0 - m * 0.6), min(1, y1 + 0.02))
    s.render.use_border, s.render.use_crop_to_border = True, False
    s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = cote
    f = os.path.join(tempfile.gettempdir(), f"couche-{classe}-{nom}-{decors.NUIT}.png")
    rendre(f, int(VUE_L * k), int(VUE_H * k), essais)
    s.render.use_border = False
    p = np.asarray(Image.open(f)).copy()
    h, l = p.shape[:2]
    a, b, c, d = round(cote[0] * l), round(cote[1] * l), round((1 - cote[3]) * h), round((1 - cote[2]) * h)
    p = np.asarray(fondre(Image.fromarray(p[c:d, a:b], "RGBA"), 0.07)).copy()
    p[p[..., 3] < 4] = 0
    if not decors.NUIT:
        ys, xs = np.nonzero(p[..., 3])
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        p, a, c = p[y0:y1, x0:x1], a + x0, c + y0
        noter(classe, nom, {"x": round(float(100 * a / l), 2), "y": round(float(100 * c / h), 2), "l": round(float(100 * (x1 - x0) / l), 2), "h": round(float(100 * (y1 - y0) / h), 2)})
    Image.fromarray(p, "RGBA").save(os.path.join(dossier(classe), nom + ".webp"), quality=86, method=6)


def vignettes():
    """La pièce avec ses objets, en petit (choix de la classe), et une version floue (fond de la page)"""
    for c in lire_scenes()["decors"]:
        d = dossier(c["classe"])
        if not os.path.exists(os.path.join(d, "piece.webp")):
            continue
        im = Image.open(os.path.join(d, "piece.webp")).convert("RGBA")
        im.convert("RGB").resize((96, 80), Image.LANCZOS).filter(ImageFilter.GaussianBlur(5)).save(os.path.join(d, "flou.webp"), quality=80, method=6)
        cahier = decors.CAHIERS[c["classe"]]
        for nom, o in [("tableau-vert", c["tableaux"]["vert"]), ("cahier-" + cahier, c["cahiers"][cahier]), *((o["id"], o) for o in c["objets"]), ("crayon-jaune", c["crayons"]["jaune"])]:
            im.alpha_composite(Image.open(os.path.join(d, nom + ".webp")).convert("RGBA"), (round(o["x"] * im.width / 100), round(o["y"] * im.height / 100)))
        im.convert("RGB").resize((512, 429), Image.LANCZOS).save(os.path.join(d, "vignette.webp"), quality=82, method=6)


if __name__ == "__main__":
    quoi, noms = sys.argv[1], sys.argv[2:]
    decors.NUIT = bool(os.environ.get("NUIT"))
    tous = {**objets.OBJETS, **objets.BOUTONS, **{"crayon-" + n: perso.icone_crayon(n) for n in perso.CRAYONS}, **{"cahier-" + n: perso.icone_cahier(n) for n in perso.CAHIERS},
            **{"bureau-" + n: perso.icone_bureau(n) for n in ("origine", *perso.BUREAUX)}, **{"moment-" + n: f for n, f in perso.MOMENTS.items()},
            **{"tableau-" + n: pupitre.icone_tableau(n) for n in pupitre.TABLEAUX}, **{"clavier-" + n: pupitre.icone_clavier(n) for n in pupitre.CLAVIERS}}
    essais, k = int(os.environ.get("ESSAIS", 96)), float(os.environ.get("ECHELLE", 1))
    if quoi == "icones":
        for nom in noms or tous:
            t = time.time(); icone(nom, tous[nom], os.path.join(IMAGES, "objets")); print(nom, round(time.time() - t, 1), "s", flush=True)
    if quoi in ("decors", "bureaux", "couches"):  # « 6e » : tout ; « 6e:6e-angles » : une seule image
        for n in noms or decors.DECORS:
            classe, _, seul = n.partition(":")
            for nom in [seul] if seul else [None] if quoi == "decors" else perso.BUREAUX if quoi == "bureaux" else [*("cahier-" + x for x in perso.CAHIERS), *("crayon-" + x for x in perso.CRAYONS), *("tableau-" + x for x in pupitre.TABLEAUX), *decors.PLACES[classe]]:
                t = time.time()
                couche(classe, nom, essais, k) if quoi == "couches" else decor(classe, essais, k, nom)
                print(classe, nom or "fond", "nuit" if decors.NUIT else "jour", round(time.time() - t, 1), "s", flush=True)
    if quoi == "vignettes":
        vignettes()
    if quoi == "pupitre":
        pupitre.pupitre(noms, os.path.join(IMAGES, "pupitre"), essais)
    if quoi == "logo":
        logo(essais)
    if quoi == "essai":  # un aperçu rapide : toute la pièce avec ses objets, en une image
        for classe in noms:
            vider(); decors.piece(classe); decors.cahier(perso.CAHIERS[decors.CAHIERS[classe]]); perso.grand_crayon(os.environ.get("CRAYON", "jaune"))
            for nom, (x, y, z, a, e) in decors.PLACES[classe].items():
                avant = set(bpy.context.scene.objects); objets.OBJETS[nom]()
                groupe([o for o in bpy.context.scene.objects if o not in avant], (x, y, z), (0, 0, a), e)
            cadre(); rendre(os.path.join(tempfile.gettempdir(), f"essai-{classe}{'-nuit' if decors.NUIT else ''}.png"), int(VUE_L * k), int(VUE_H * k), essais, False)

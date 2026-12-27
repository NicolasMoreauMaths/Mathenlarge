# Les petits échantillons du panneau Déco : ils sont découpés dans les couches de la salle déjà dessinées.
#   python vignettes.py      (après salle.py ; il faut Pillow)
import os
from PIL import Image
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "images"); OUT = os.path.join(G, "deco"); os.makedirs(OUT, exist_ok=True)
lis = lambda n: Image.open(f"{G}/salle/{n}.webp").convert("RGBA")
def pose(im, w=200, h=132, plein=False):
    """Toute l'image dans le cadre, ou un morceau qui le remplit"""
    k = (max if plein else min)(w / im.width, h / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    c = Image.new("RGBA", (w, h)); c.paste(im, ((w - im.width) // 2, (h - im.height) // 2)); return c
def garde(im, n): im.save(f"{OUT}/{n}.webp", quality=88, method=6)
def serre(im): return im.crop(im.getbbox())
def coin(n, x, y, w=300, h=198): return lis(n).crop((x, y, x + w, y + h))
fond = lis("fond")
garde(pose(fond.crop((600, 760, 860, 932)), plein=True), "floor-parquet"); garde(pose(fond.crop((478, 226, 608, 312)), plein=True), "walls-sauge")
for n in ("clair", "damier", "tomettes"):
    im = lis(f"sol-{n}"); garde(pose(im.crop((im.width // 2 - 130, im.height // 2 - 10, im.width // 2 + 130, im.height // 2 + 162)), plein=True), f"floor-{n}")
for n in ("nuit", "brique", "rose", "moutarde"): garde(pose(lis(f"mur-{n}").crop((470, 195, 600, 281)), plein=True), f"walls-{n}")
for n in ("bois", "sauge", "nuit", "creme"): garde(pose(serre(lis(f"comptoir-{n}"))), f"counter-{n}")
import json; S = json.load(open(os.path.join(G, "..", "src", "ui", "salle.json"))); B = S["layers"]
for n in ("bistrot", "parisien", "loft", "cocon"):
    noms = [f"chaise-{n}-n", f"chaise-{n}-o", f"table-{n}"]; x0 = min(B[k][0] for k in noms); y0 = min(B[k][1] for k in noms); x1 = max(B[k][2] for k in noms); y1 = max(B[k][3] for k in noms)
    im = Image.new("RGBA", (x1 - x0 + 4, y1 - y0 + 4))
    for k in noms: im.alpha_composite(lis(k), (B[k][0] - x0, B[k][1] - y0))
    garde(pose(serre(im)), f"furniture-{n}")
for n in ("plantes", "guirlande", "bibliotheque", "neon", "chat", "bocal", "diplome"): garde(pose(serre(lis(f"d-{n}") if n != "plantes" else (lambda i: i.crop((0, i.height // 2, i.width // 2, i.height)))(serre(lis("d-plantes"))))), f"item-{n}")

"""Range les images des effets du Cube sur une seule planche (planche.webp + planche.json).

    python3 src/planche.py <dossier kenney_particlePack> <dossier blender-volumetric-particles-effects>

Les images d'origine (CC0, voir ../licences.txt) ne sont pas dans le dépôt : seule la planche l'est.
Toutes deviennent blanches sur fond transparent ; le jeu les teinte.
"""
import json, os, sys
from PIL import Image, ImageChops, ImageDraw

part, feu = sys.argv[1:3]
ICI = os.path.dirname(os.path.abspath(__file__))
P = lambda n: f"{part}/PNG/{n}.png"
# nom : (source, plus grand côté sur la planche)
IMAGES = {
    "eclair0": (P("spark_05"), 420), "eclair1": (P("spark_06"), 420), "foudre": (P("spark_07"), 420),
    "arc0": (P("spark_01"), 300), "arc1": (P("spark_02"), 300), "arc2": (P("spark_03"), 300), "arc3": (P("spark_04"), 300),
    "anneau": (P("circle_02"), 300), "onde": (P("circle_04"), 300), "tourbillon": (P("twirl_03"), 300), "rayons": (P("scorch_01"), 320),
    "lueur": (P("circle_05"), 160), "etoile": (P("star_07"), 200), "etoile8": (P("star_08"), 220), "etincelle": (P("star_04"), 120),
    "trait": (P("trace_01"), 160), "trainee": (P("trace_05"), 200), "comete": (P("trace_04"), 200),
    "fumee0": (P("smoke_07"), 190), "fumee1": (P("smoke_08"), 190), "braise": (P("fire_01"), 180),
    # une flamme qui naît, monte et s'éteint, en 28 images
    **{f"feu{i:02d}": (f"{feu}/effect-images/flame/fire/{i + 2:04d}.png", 0) for i in range(28)},
}


def charge(chemin, taille):
    im = Image.open(chemin).convert("RGBA")
    a = im.getchannel("A")
    if not taille:  # le feu : toutes les images gardent le même cadre, pour que l'animation ne saute pas
        clair = im.convert("L").point(lambda v: min(255, int(v * 1.2)))
        a = ImageChops.multiply(a, clair).crop((26, 0, 102, 128))
        return a.resize((95, 160), Image.LANCZOS)
    if a.getextrema()[0] == 255:  # fond noir : la lumière devient l'opacité
        a = im.convert("L")
    a = a.crop(a.point(lambda v: 255 if v > 6 else 0).getbbox())
    k = taille / max(a.size)
    return a.resize((max(1, round(a.width * k)), max(1, round(a.height * k))), Image.LANCZOS)


def forme(l, h, *points):
    """Un éclat de verre ou un confetti : une simple figure pleine, aux bords lissés."""
    a = Image.new("L", (l * 4, h * 4), 0)
    ImageDraw.Draw(a).polygon([(x * 4, y * 4) for x, y in points], fill=255)
    return a.resize((l, h), Image.LANCZOS)


images = {n: charge(*s) for n, s in IMAGES.items()}
images["verre0"] = forme(64, 64, (6, 10), (58, 24), (22, 58))
images["verre1"] = forme(48, 72, (8, 4), (42, 30), (26, 68), (4, 40))
images["papier"] = forme(32, 24, (2, 2), (30, 2), (30, 22), (2, 22))

L, MARGE = 2048, 3
cadres, x, y, rang = {}, MARGE, MARGE, 0
ordre = sorted(images, key=lambda n: (-images[n].height, n))
for n in ordre:
    l, h = images[n].size
    if x + l + MARGE > L:
        x, y, rang = MARGE, y + rang + MARGE, 0
    cadres[n] = [x, y, l, h]
    x, rang = x + l + MARGE, max(rang, h)
H = y + rang + MARGE
alpha = Image.new("L", (L, H), 0)
for n in ordre:
    alpha.paste(images[n], tuple(cadres[n][:2]))
planche = Image.new("RGBA", (L, H), (255, 255, 255, 0))
planche.putalpha(alpha)
planche.save(os.path.join(ICI, "planche.webp"), quality=80, alpha_quality=82, method=6, exact=True)
json.dump(cadres, open(os.path.join(ICI, "planche.json"), "w"), separators=(",", ":"), sort_keys=True)
print(len(cadres), "images,", (L, H), os.path.getsize(os.path.join(ICI, "planche.webp")) // 1024, "Ko")

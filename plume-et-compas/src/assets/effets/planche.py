"""Range les images des effets de combat sur une seule planche (planche.webp + planche.json).

    python3 src/assets/effets/planche.py <dossier Particle Pack> <dossier Splat Pack> <dossier grunge_brushes>

Les images d'origine (CC0, voir LICENCES.md) ne sont pas dans le dépôt : seule la planche l'est.
Toutes deviennent blanches sur fond transparent ; le jeu les teinte.
"""
import json, os, sys
from PIL import Image, ImageDraw

part, splat, brush = sys.argv[1:4]
ICI = os.path.dirname(os.path.abspath(__file__))
P = lambda n: ("p", f"{part}/PNG/{n}.png")
S = lambda n: ("a", f"{splat}/PNG/Default (256px)/splat{n:02d}.png")
B = lambda n: ("a", f"{brush}/increased_opacity/brush{n:03d}.png")
# nom : (source, plus grand côté sur la planche)
IMAGES = {
    # taches d'encre, bords nets
    **{f"tache{i}": (S(n), 230) for i, n in enumerate([1, 10, 14, 19, 26, 28, 33, 35])},
    # éclaboussures au pinceau, avec leurs gouttelettes
    **{f"jet{i}": (B(n), 230) for i, n in enumerate([78, 81, 85, 86, 91, 100])},
    "trait0": (B(11), 420), "trait1": (B(41), 420), "trait2": (B(39), 420), "trait3": (B(43), 380), "coulure": (B(84), 380), "griffe": (B(102), 340),
    "ratures": (B(31), 300), "filet": (B(90), 340),
    "halo": (P("circle_05"), 200), "anneau": (P("circle_02"), 230), "onde": (P("circle_04"), 230), "rayons": (P("light_01"), 230), "lueur": (P("star_05"), 200),
    "etoile": (P("star_07"), 170), "etincelle": (P("star_04"), 130), "etoile5": (P("symbol_02"), 150), "impact": (P("scorch_01"), 240), "poudre": (P("dirt_02"), 200),
    "eclair0": (P("spark_05"), 330), "eclair1": (P("spark_06"), 330), "arc": (P("spark_01"), 230), "arc2": (P("spark_02"), 230),
    "fumee0": (P("smoke_07"), 200), "fumee1": (P("smoke_08"), 200), "spirale": (P("twirl_01"), 230), "croissant": (P("slash_02"), 230), "trace": (P("trace_06"), 230),
    # feu : le dragon et le phénix
    **{f"flamme{i}": (P(f"flame_{n:02d}"), 200) for i, n in enumerate([1, 2, 3, 4])}, "meche0": (P("flame_05"), 150), "meche1": (P("flame_06"), 150),
    "torche0": (P("muzzle_02"), 260), "torche1": (P("muzzle_04"), 260), "braise": (P("fire_01"), 170),
    "lune": (P("slash_03"), 220),
}


def charge(source, taille):
    sorte, chemin = source
    im = Image.open(chemin).convert("RGBA")
    a = im.getchannel("A")
    if sorte == "p" and a.getextrema()[0] == 255:  # fond noir : la lumière devient l'opacité
        a = im.convert("L")
    a = a.crop(a.point(lambda v: 255 if v > 6 else 0).getbbox())
    k = taille / max(a.size)
    a = a.resize((max(1, round(a.width * k)), max(1, round(a.height * k))), Image.LANCZOS)
    return a


L, MARGE = 2048, 3


def goutte(l, h):
    """Une goutte bien ronde (ou un peu étirée), aux bords lissés."""
    a = Image.new("L", (l * 4, h * 4), 0)
    ImageDraw.Draw(a).ellipse((4, 4, l * 4 - 5, h * 4 - 5), fill=255)
    return a.resize((l, h), Image.LANCZOS)


def forme(*points, trait=0):
    """Une petite figure de géométrie : pleine, ou en contour si `trait` est donné."""
    a = Image.new("L", (256, 256), 0)
    d = ImageDraw.Draw(a)
    if trait:
        d.line([*points, points[0], points[1]], fill=255, width=trait, joint="curve")
    else:
        d.polygon(points, fill=255)
    return a.resize((64, 64), Image.LANCZOS)


def miette():
    a = Image.new("L", (256, 112), 0)
    d = ImageDraw.Draw(a)
    d.arc((28, -96, 228, 100), 30, 150, fill=255, width=74)
    return a.resize((64, 28), Image.LANCZOS)


gouttes = [("goutte0", goutte(64, 64)), ("goutte1", goutte(64, 50)), ("goutte2", goutte(64, 36)), ("miette", miette()),
           ("triangle", forme((128, 24), (236, 212), (20, 212))), ("triangle2", forme((128, 40), (222, 204), (34, 204), trait=30)),
           ("carre", forme((40, 40), (216, 40), (216, 216), (40, 216))), ("carre2", forme((44, 44), (212, 44), (212, 212), (44, 212), trait=30))]
images = sorted([(n, charge(*v)) for n, v in IMAGES.items()] + gouttes, key=lambda x: -x[1].height)
x = y = MARGE
haut = 0
cadres = {}
for nom, a in images:
    if x + a.width + MARGE > L:
        x, y, haut = MARGE, y + haut + MARGE, 0
    cadres[nom] = [x, y, a.width, a.height]
    x += a.width + MARGE
    haut = max(haut, a.height)
H = y + haut + MARGE
alpha = Image.new("L", (L, H), 0)
for nom, a in images:
    alpha.paste(a, tuple(cadres[nom][:2]))
planche = Image.new("RGBA", (L, H), (255, 255, 255, 0))
planche.putalpha(alpha)
planche.save(f"{ICI}/planche.webp", quality=60, alpha_quality=100, method=6, exact=True)
json.dump({"taille": [L, H], "cadres": cadres}, open(f"{ICI}/planche.json", "w"), separators=(",", ":"))
print(L, H, os.path.getsize(f"{ICI}/planche.webp") // 1024, "Ko")

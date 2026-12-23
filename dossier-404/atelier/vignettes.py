"""Recadre au plus près l'image de chaque souvenir du bureau, pour l'accueil et le bilan. À relancer si src/data/career.json change.  python vignettes.py"""
import json, os, shutil
from PIL import Image
GAME = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); out = os.path.join(GAME, "images", "vignettes")
shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
for s in json.load(open(os.path.join(GAME, "src/data/career.json")))["office"]["souvenirs"]:
    n = f"{s['kind']}-{s['w']}x{s['h']}.webp"; im = Image.open(os.path.join(GAME, "images/objets", n)).convert("RGBA")
    # L'ombre portée est transparente : on ne garde que l'objet, avec un petit bord
    x0, y0, x1, y1 = im.getchannel("A").point(lambda a: 255 if a > 215 else 0).getbbox()
    im.putalpha(im.getchannel("A").point(lambda a: max(0, min(255, (a - 150) * 255 // 95))))
    im.crop((max(0, x0 - 4), max(0, y0 - 4), min(im.width, x1 + 4), min(im.height, y1 + 4))).save(os.path.join(out, n), quality=88)

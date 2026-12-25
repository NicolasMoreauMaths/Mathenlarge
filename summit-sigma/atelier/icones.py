"""Icônes de l'application, dessinées avec les images du jeu : la montagne au crépuscule, le renard qui s'élance et Σ.
    python3 atelier/icones.py"""
import json, os
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = os.path.join(HERE, "public")
at = json.load(open(os.path.join(HERE, "src/data/art.json"), encoding="utf-8"))["sprites"]; atlas = Image.open(os.path.join(P, "images/planche.png")).convert("RGBA")
def cut(n, k=0): x, y, w, h = at[n][k]; return atlas.crop((x, y, x + w, y + h))
def lay(n): return Image.open(os.path.join(P, f"images/titre-{n}.png")).convert("RGBA")
S = 64; i = Image.new("RGBA", (S, S), "#A8688A"); d = ImageDraw.Draw(i)
for y in range(S): t = y / S; d.line((0, y, S, y), fill=tuple(int(a * (1 - t) + b * t) for a, b in zip((94, 60, 130), (240, 130, 110))))
d.polygon([(-6, 58), (18, 26), (26, 34), (40, 14), (70, 56), (70, 64), (-6, 64)], fill="#4A2A5E"); d.polygon([(40, 14), (34, 23), (38, 26), (41, 22), (45, 26), (48, 25)], fill="#FFE9D0")
d.polygon([(-6, 64), (-6, 52), (14, 44), (34, 52), (70, 46), (70, 64)], fill="#2A1640")
sig = ["XXXXXXXX", "XX....XX", ".XX.....", "..XX....", "...XX...", "....XX..", "...XX...", "..XX....", ".XX.....", "XX....XX", "XXXXXXXX"]
def put(ox, oy, k, col):
    for r, row in enumerate(sig):
        for c, q in enumerate(row):
            if q == "X": d.rectangle((ox + c * k, oy + r * k, ox + c * k + k - 1, oy + r * k + k - 1), fill=col)
for a, b in ((-2, 0), (2, 0), (0, -2), (0, 3), (-1, -1), (1, -1), (-1, 2), (1, 2)): put(13 + a, 14 + b, 2, "#1A0F2E")
put(13, 14, 2, "#FFC857")
fox = cut("renard-jump"); i.alpha_composite(fox, (28, 24))
os.makedirs(os.path.join(P, "icones"), exist_ok=True)
for n, s in (("icon-192", 192), ("icon-512", 512)): i.resize((s, s), 0).save(os.path.join(P, f"icones/{n}.png"), optimize=True)
m = Image.new("RGBA", (80, 80), "#2A1640"); md = ImageDraw.Draw(m)
for y in range(80): m.paste(i.getpixel((0, min(63, max(0, y - 8)))) if y < 60 else (42, 22, 64, 255), (0, y, 80, y + 1))
m.alpha_composite(i, (8, 8)); m.resize((512, 512), 0).save(os.path.join(P, "icones/maskable-512.png"), optimize=True)

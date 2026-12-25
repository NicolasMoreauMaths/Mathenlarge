"""Icônes de l'application, dessinées avec les images du jeu : le renard au bout de sa corde, la lanterne et la montagne.
    python3 -I atelier/icones.py"""
import json, os
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = os.path.join(HERE, "public")
at = json.load(open(os.path.join(HERE, "src/data/art.json"), encoding="utf-8"))["sprites"]; atlas = Image.open(os.path.join(P, "images/planche.png")).convert("RGBA")
def cut(n, k=0): x, y, w, h = at[n][k]; return atlas.crop((x, y, x + w, y + h))
S = 80; i = Image.new("RGBA", (S, S), "#241640"); d = ImageDraw.Draw(i)
for y in range(S): t = y / S; d.line((0, y, S, y), fill=tuple(int(a * (1 - t) + b * t) for a, b in zip((44, 28, 84), (214, 110, 116))))
d.polygon([(-4, 70), (20, 42), (30, 52), (54, 30), (84, 64), (84, 80), (-4, 80)], fill="#3A2256"); d.polygon([(54, 30), (46, 37), (50, 41), (54, 37), (59, 41), (64, 40)], fill="#FFE9D0")
lamp = cut("lanterne"); lx, ly = 22, 8; i.alpha_composite(lamp, (lx, ly)); a = (lx + lamp.width // 2, ly + lamp.height // 2 + 4); b = (50, 50)
d = ImageDraw.Draw(i); d.line((*a, *b), fill="#1A0F2E", width=5); d.line((*a, *b), fill="#F2C48A", width=2)
for k in (1, 2, 3): x, y = a[0] + (b[0] - a[0]) * k / 3.4, a[1] + (b[1] - a[1]) * k / 3.4; d.rectangle((x - 2, y - 2, x + 2, y + 2), fill="#FFE08A", outline="#1A0F2E")
i.alpha_composite(cut("renard-jump"), (38, 40)); i.alpha_composite(lamp, (lx, ly))
os.makedirs(os.path.join(P, "icones"), exist_ok=True); small = i.crop((8, 4, 72, 68))
for n, s in (("icon-192", 192), ("icon-512", 512)): small.resize((s, s), 0).save(os.path.join(P, f"icones/{n}.png"), optimize=True)
i.resize((512, 512), 0).save(os.path.join(P, "icones/maskable-512.png"), optimize=True)

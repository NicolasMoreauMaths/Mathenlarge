"""Prépare les sols et les murs décrits dans textures.json à partir de textures libres.  MODELES=dossier python textures.py sortie"""
import json, os, sys
import numpy as np
from PIL import Image
SRC, OUT, P = os.environ.get("MODELES", "modeles"), sys.argv[1], 96
rgb = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
def read(path, w, h): return np.asarray(Image.open(os.path.join(SRC, path)).convert("RGB").resize((w, h), Image.LANCZOS)) / 255
def colour(a, r, tint):
    a = a * (1 - r.get("gray", 0)) + a.mean(2, keepdims=True) * r.get("gray", 0)
    a = a * r.get("gain", 1) + r.get("lift", 0) * (1 - a)
    if "gray" in r and "gain" not in r: a = a / a.max((0, 1)).max()
    if tint: a = a * rgb(tint)
    if "add" in r: a = a * .8 + rgb(r["add"])
    if "soft" in r: m = a.mean((0, 1)); a = m + (a - m) * r["soft"]   # moins de contraste : le sol reste en retrait
    return a
info = {}
for name, r in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "textures.json"))).items():
    if "from" in r: n = r["cells"] * P; a = colour(read(r["from"], n, n), r, r.get("tint")); info[name] = r["cells"]
    else:
        n = 2 * P; a = colour(read(r["wall"], n, n), r, r.get("tint"))[:P + 8]; info[name] = 2
        if "panel" in r:
            p = read(r["panel"], n, n); p = p.mean(2, keepdims=True) if r.get("panel_gray") else p; p = p / p.max(); top = int(P * .68); a[top:] = (.25 + .75 * p[:P + 8 - top]) * rgb(r["panel_tint"]); a[top:top + 5] = rgb(r["panel_tint"]) * 1.35; a[top + 5:top + 8] *= .5
        y = np.linspace(0, 1, len(a))[:, None, None]; a = a * (1 - .4 * np.clip(1 - y / .22, 0, 1)) * (1 - .35 * np.clip((y - .9) / .1, 0, 1))
    Image.fromarray((np.clip(a, 0, 1) * 255).astype("uint8")).save(f"{OUT}/{name}.webp", quality=84, method=6)
json.dump(info, open(f"{OUT}/textures-info.json", "w"))

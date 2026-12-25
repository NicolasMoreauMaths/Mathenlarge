"""Fabrique les images du jeu à partir de packs CC0 (voir public/licences.txt).

    python3 atelier/images.py <dossier des packs téléchargés>

Sortie : public/images/*.png et src/data/art.json (où se trouve chaque image dans la planche).
Un pixel de dessin = un demi-pixel du moteur : une tuile de 8 fait 16 pixels ici, et le renard tient dans la boîte 8 × 11.
"""
import colorsys, glob, json, os, sys
from PIL import Image

SRC, HERE = sys.argv[1], os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(HERE, "public/images")
def img(p): return Image.open(os.path.join(SRC, p)).convert("RGBA")
def hexa(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def each(i, f):
    o = i.copy(); p = o.load()
    for y in range(o.height):
        for x in range(o.width):
            if p[x, y][3]: p[x, y] = (*f(*p[x, y][:3]), p[x, y][3])
    return o
def light(r, g, b): return (0.3 * r + 0.59 * g + 0.11 * b) / 255
def ramp(cs, lo=0.0, hi=1.0):
    cs = [hexa(c) for c in cs]
    def f(r, g, b):
        t = min(1, max(0, (light(r, g, b) - lo) / (hi - lo))) * (len(cs) - 1); k = min(len(cs) - 2, int(t)); q = t - k
        return tuple(round(cs[k][n] * (1 - q) + cs[k + 1][n] * q) for n in range(3))
    return f
def hue(r, g, b): return colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)[:2]

# ── Planche ────────────────────────────────────────────────────
S = "sunny/x/Sunny-land-assets-files/PNG/"
sunny, props = img(S + "environment/layers/tileset.png"), img(S + "environment/layers/props.png")
caves, rocky = img("caves/x/warped-files/PNG/environment/layers/tilesets.png"), img("rocky/x/Rocky Pass Files/PNG/tileset.png")
cprops, items = img("caves/x/warped-files/PNG/environment/layers/props.png"), img("items/Items_1.png")
season = img("season/Season_collection.png")
def clear(i, bg):
    o = i.copy(); p = o.load()
    for y in range(o.height):
        for x in range(o.width):
            if p[x, y][:3] == bg: p[x, y] = (0, 0, 0, 0)
    return o
items, season = clear(items, items.getpixel((0, 0))[:3]), clear(season, season.getpixel((0, 0))[:3])
def cut(i, x, y, w=16, h=16): return i.crop((x, y, x + w, y + h))
def tile(i, c, r): return cut(i, c * 16, r * 16)
snow, slate = ramp(["#7FB2DC", "#C9E6F7", "#FFFFFF"], 0.35, 0.8), ramp(["#16243F", "#2C4470", "#5279A8", "#9CC4E0"], 0.25, 0.72)
def wintry(r, g, b): h, s = hue(r, g, b); return snow(r, g, b) if 0.18 < h < 0.5 and s > 0.3 else slate(r, g, b)

ROLES = ["tl", "t", "t2", "tr", "l", "l2", "r", "r2", "bl", "b", "b2", "br", "f", "f2"]
val = [tile(sunny, *q) for q in [(1, 1), (3, 1), (3, 1), (5, 1), (1, 3), (1, 3), (5, 3), (5, 3), (1, 5), (3, 5), (3, 5), (5, 5), (3, 3), (7, 7)]]
cave = [tile(caves, *q) for q in [(13, 7), (14, 7), (15, 7), (16, 7), (13, 8), (13, 9), (16, 8), (16, 9), (13, 10), (14, 10), (15, 10), (16, 10), (15, 8), (14, 9)]]
dark = rocky.getpixel((56, 104))
def on(b, i): o = Image.new("RGBA", i.size, b); o.alpha_composite(i); return o
rock = [cut(rocky, *q) for q in [(16, 16), (48, 16), (64, 16), (96, 16), (16, 48), (16, 64), (96, 48), (96, 64)]]
under = [cut(rocky, x, 48).transpose(Image.FLIP_TOP_BOTTOM) for x in (48, 64)]
def mix(a, b, m): return Image.composite(a, b, m)
diag = Image.new("L", (16, 16)); [diag.putpixel((x, y), 255) for y in range(16) for x in range(16) if x < 7]
rock += [mix(rock[4], under[0], diag), under[0], under[1], mix(rock[6], under[1], diag.transpose(Image.FLIP_LEFT_RIGHT)), Image.new("RGBA", (16, 16), dark), cut(rocky, 48, 64)]
TILES = {"val": val, "neige": [each(t, wintry) for t in val], "grotte": cave, "crete": rock}

pics = {}
def add(name, frames): pics[name] = frames if isinstance(frames, list) else [frames]
for k, v in TILES.items(): add("tuiles-" + k, v)

# Renard : rouge quand le dash est prêt, bleu quand il est parti, doré avec deux dashs, blanc pour les traînées.
def sprites(d): return [Image.open(f).convert("RGBA") for f in sorted(glob.glob(os.path.join(SRC, S + f"sprites/{d}/*.png")))]
def shift(to):
    def f(r, g, b):
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if s > 0.45 and v > 0.4: return tuple(round(c * 255) for c in colorsys.hsv_to_rgb(to + (h - 0.03) * 0.5, s * 0.9, min(1, v * 1.1)))
        return r, g, b
    return f
for d in ("idle", "run", "jump", "climb", "hurt", "crouch"):
    f = sprites("player/" + d)
    add("renard-" + d, f); add("bleu-" + d, [each(i, shift(0.58)) for i in f]); add("dore-" + d, [each(i, shift(0.12)) for i in f]); add("blanc-" + d, [each(i, lambda *_: (255, 255, 255)) for i in f])
add("cerise", sprites("cherry")); add("cristal", sprites("gem")); add("eclat", [each(i, shift(0.12)) for i in sprites("gem")])
gems = [each(i, ramp(["#20405C", "#3BA776", "#8CF5B0", "#FFFFFF"], 0.1, 0.95)) for i in sprites("gem")]; add("recharge", gems)
add("etincelle", sprites("item-feedback")); add("eclatement", sprites("enemy-death"))

# Pics : ivoire au Val, glace, cristal, braise.
spike = cut(items, 129, 53, 16, 11); s16 = Image.new("RGBA", (16, 16)); s16.alpha_composite(spike, (0, 5))
for k, cs in {"val": ["#33262E", "#B9A48C", "#FFF3D6"], "neige": ["#1B2F55", "#8CC8EE", "#FFFFFF"], "grotte": ["#2A0B45", "#E0218A", "#FFC2F0"], "crete": ["#2B0A10", "#D8402F", "#FFD0A0"]}.items(): add("pics-" + k, each(s16, ramp(cs, 0.0, 1.0)))

# Décor posé sur le sol, derrière le joueur.
def trim(i): return i.crop(i.getbbox())
tree, fir = trim(cut(props, 120, 32, 106, 96)), img("magic/x/Magical Road Files/Layers/tree.png"); fir = trim(fir)
def frosted(i):
    base = each(i, ramp(["#12263F", "#2F5F86", "#8FC3E0", "#FFFFFF"], 0.1, 0.62)); return base
add("deco-val", [tile(sunny, 1, 7), tile(sunny, 3, 7), trim(cut(props, 96, 112)), trim(cut(props, 240, 98, 48, 30)), trim(cut(props, 16, 112, 27, 16)), trim(cut(props, 372, 156, 20, 20))])
add("deco-neige", [each(tile(sunny, 1, 7), snow), each(tile(sunny, 3, 7), snow), each(trim(cut(props, 240, 98, 48, 30)), ramp(["#4C7FAF", "#BFE1F5", "#FFFFFF"], 0.2, 0.75)), trim(cut(props, 16, 112, 27, 16)), trim(cut(season, 353, 224, 46, 48))])
add("deco-grotte", [cut(caves, 96, 102, 16, 10), cut(caves, 128, 102, 16, 10), trim(cut(caves, 48, 96, 32, 16)), trim(cut(cprops, 0, 0, 40, 60)), trim(cut(cprops, 40, 0, 30, 60))])
P = "rocky/x/Rocky Pass Files/PNG/Props/"
add("deco-crete", [trim(img(P + "plant-1.png")), trim(img(P + "plant-2.png")), trim(img(P + "crystal-1.png")), trim(img(P + "crystal-2.png"))])
add("arbre", tree); add("sapin", fir); add("sapin-neige", frosted(fir)); add("maison", trim(cut(props, 316, 18, 92, 110)))

# Passerelles, dalles qui tombent, ressort, porte, blocs de nombre.
plank = cut(props, 256, 191, 32, 17); add("passerelle", cut(plank, 0, 0, 32, 6)); add("dalle", tile(sunny, 7, 1)); add("porte", trim(cut(props, 14, 64, 22, 32)))
add("dalle-neige", each(tile(sunny, 7, 1), slate)); add("dalle-grotte", tile(caves, 21, 6)); add("dalle-crete", cut(rocky, 48, 16))
stone = [tile(sunny, c, r) for r in (7, 9, 11) for c in (15, 17, 19)]
def nine(ts): o = Image.new("RGBA", (48, 48)); [o.paste(t, ((k % 3) * 16, (k // 3) * 16)) for k, t in enumerate(ts)]; return o
frame = nine(stone); add("cadre-pierre", frame)
gold = each(frame, ramp(["#3B1D4F", "#A8552E", "#F2B63D", "#FFF2B0"], 0.25, 0.72)); add("cadre-or", gold)
add("bloc-nombre", each(frame, ramp(["#2A2350", "#6A4FB8", "#FFC857", "#FFF4CC"], 0.25, 0.72)))
add("caisse", cut(props, 16, 176, 32, 32)); add("panneau", trim(cut(props, 372, 156, 20, 20)))
coin = [cut(items, x, 80, 16, 16) for x in (96, 112, 128, 144)]
add("piece-or", coin); add("piece-argent", [each(i, ramp(["#2D3448", "#8C9BB5", "#DDE8F5", "#FFFFFF"], 0.1, 0.9)) for i in coin]); add("piece-sigma", [each(i, ramp(["#1B1440", "#5C3FD0", "#7CF5D6", "#FFFFFF"], 0.1, 0.9)) for i in coin]); add("piece-bronze", [each(i, ramp(["#2A140E", "#8F4A2B", "#D98A5B", "#FFE0C2"], 0.1, 0.95)) for i in coin])
add("crane", trim(cut(props, 176, 198, 9, 10))); add("bulle", trim(cut(items, 112, 16, 16, 16)))

W = 512; x = y = h = 0; rects = {}; place = []
for name, fs in sorted(pics.items(), key=lambda q: -max(f.height for f in q[1])):
    r = []
    for f in fs:
        if x + f.width > W: x = 0; y += h + 1; h = 0
        place.append((f, x, y)); r.append([x, y, f.width, f.height]); x += f.width + 1; h = max(h, f.height)
    rects[name] = r
atlas = Image.new("RGBA", (W, y + h))
for f, a, b in place: atlas.alpha_composite(f, (a, b))
atlas.save(os.path.join(OUT, "planche.png"), optimize=True)

# ── Décors en couches ──────────────────────────────────────────
layers = {}
def layer(theme, name, i, **kw):
    i.quantize(128, method=Image.FASTOCTREE).save(os.path.join(OUT, f"{theme}-{name}.png"), optimize=True)
    layers.setdefault(theme, []).append(dict(file=f"{theme}-{name}.png", w=i.width, h=i.height, **kw))
def band(i): b = i.getbbox(); return i.crop((0, b[1], i.width, i.height))
def twice(i): return i.resize((i.width * 2, i.height * 2), Image.NEAREST)
M, D = "magic/x/Magical Road Files/Layers/", "dusk/x/parallax_mountain_pack/layers/parallax-mountain-"
sky = img(M + "back.png"); layer("val", "ciel", sky, y=30, speed=0.05)
layer("val", "monts", each(twice(band(img(D + "mountains.png"))), ramp(["#5468C8", "#7E92E4", "#A9B8F2"], 0.12, 0.3)), y=130, speed=0.12)
wood = band(img(M + "middle.png")); layer("val", "foret", wood, y=176, speed=0.3)
cold = ramp(["#0E1E40", "#2B5C93", "#8FC4E8", "#F4FBFF"], 0.3, 0.9)
layer("neige", "ciel", each(twice(img(D + "bg.png")), ramp(["#152A5A", "#3D6FB4", "#8EC1EA", "#FFFFFF"], 0.35, 0.95)), y=0, speed=0)
layer("neige", "pic", each(twice(band(img(D + "montain-far.png"))), ramp(["#2B4C86", "#6E9ED2", "#F3FAFF"], 0.18, 0.58)), y=112, speed=0.06)
layer("neige", "monts", each(twice(band(img(D + "mountains.png"))), ramp(["#1C3768", "#5B8DC4", "#C6E2F6"], 0.12, 0.27)), y=178, speed=0.14)
layer("neige", "foret", each(wood, ramp(["#122A4C", "#2D5B88", "#86B9DC", "#EAF6FF"], 0.15, 0.62)), y=196, speed=0.3)
C = "caves/x/warped-files/PNG/environment/layers/"
layer("grotte", "fond", each(twice(img(C + "background.png")), ramp(["#33105E", "#5D1E9C", "#B04FD8", "#FFB9D9"], 0.45, 0.92)), y=0, speed=0.08)
layer("grotte", "piliers", each(twice(img(C + "middleground.png")), ramp(["#1E0A3E", "#3A1270", "#6A28B0", "#8FA8F0"], 0.12, 0.6)), y=0, speed=0.22)
R = "rocky/x/Rocky Pass Files/PNG/"
layer("crete", "ciel", img(R + "back.png"), y=60, speed=0.04); layer("crete", "monts", band(img(R + "middle.png")), y=180, speed=0.14); layer("crete", "arche", band(img(R + "near.png")), y=176, speed=0.3)
for n, yy, sp in (("bg", 0, 0), ("montain-far", 0, 0.03), ("mountains", 0, 0.08), ("trees", 0, 0.16), ("foreground-trees", 0, 0.3)):
    i = twice(img(D + n + ".png")); b = i.getbbox(); layer("titre", n, i.crop((0, b[1], i.width, i.height)), y=32 + b[1] + yy, speed=sp)
for t in layers:
    for l in layers[t]:
        i = Image.open(os.path.join(OUT, l["file"])).convert("RGBA"); l["top"] = "#%02X%02X%02X" % i.getpixel((0, 0))[:3] if i.getpixel((0, 0))[3] else None; l["bottom"] = "#%02X%02X%02X" % i.getpixel((0, i.height - 1))[:3] if i.getpixel((0, i.height - 1))[3] else None
frame.save(os.path.join(OUT, "cadre.png")); gold.save(os.path.join(OUT, "cadre-or.png")); plank = cut(props, 256, 191, 32, 17).convert("RGBA")
# La planche garde ses bords d'origine ; le milieu est lissé pour que les mots s'y lisent.
for y in range(5, 13):
    for x in range(1, 31): plank.putpixel((x, y), (122, 62, 60, 255) if (y == 8 and 5 < x < 19) or (y == 11 and 13 < x < 27) else (140, 74, 62, 255))
plank.save(os.path.join(OUT, "planche-bois.png"))
def line(k, v): return f"    {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}"
open(os.path.join(HERE, "src/data/art.json"), "w").write('{\n  "roles": ' + json.dumps(ROLES) + ',\n  "sprites": {\n' + ",\n".join(line(k, rects[k]) for k in sorted(rects)) + '\n  },\n  "layers": {\n' + ",\n".join(line(k, layers[k]) for k in layers) + "\n  }\n}\n")
print(atlas.size, {f: os.path.getsize(os.path.join(OUT, f)) for f in sorted(os.listdir(OUT))})

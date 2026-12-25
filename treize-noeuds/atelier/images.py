# Ajoute à la planche de Summit Σ ce qu'il manque pour cette histoire : Nour (renard blanc), l'Ombre, le feu de camp,
# le lampadaire et la lanterne. Usage : python3 -I atelier/images.py <dossier des images téléchargées>
import colorsys, json, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "../public/images"); SRC = sys.argv[1]
OLD = os.path.join(HERE, "../../summit-sigma")
art = json.load(open(os.path.join(OLD, "src/data/art.json"))); base = Image.open(os.path.join(OLD, "public/images/planche.png")).convert("RGBA")
def ramp(cs, t):
    cs = [tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) for c in cs]; t = min(0.9999, max(0, t)) * (len(cs) - 1); k = int(t); f = t - k
    return tuple(round(a * (1 - f) + b * f) for a, b in zip(cs[k], cs[k + 1]))
def each(i, f): o = i.copy(); p = o.load(); [p.__setitem__((x, y), (*f(*p[x, y][:3]), p[x, y][3])) for y in range(o.height) for x in range(o.width) if p[x, y][3]]; return o
def nour(r, g, b):
    h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
    return ramp(["#4A5C94", "#8FA6D6", "#DCE8FA", "#FFFFFF"], (v - 0.35) * 1.5) if s > 0.45 and v > 0.4 else (r, g, b)
def ombre(r, g, b):
    l = (r * 3 + g * 6 + b) / 2550
    return (244, 236, 255) if l > 0.97 else ramp(["#0A0616", "#1A0F38", "#3B2470"], l * 1.15)
# Les panneaux portent les lettres de Nour : aucun n'est posé au hasard.
art["sprites"]["deco-val"] = art["sprites"]["deco-val"][:5]
new = {}
for d in ("idle", "run", "jump", "climb", "hurt", "crouch"):
    f = [base.crop((x, y, x + w, y + h)) for x, y, w, h in art["sprites"]["renard-" + d]]
    new["nour-" + d] = [each(i, nour) for i in f]; new["ombre-" + d] = [each(i, ombre) for i in f]
fire = Image.open(os.path.join(SRC, "campfire-sprite-sheet.png")).convert("RGBA"); fs = [fire.crop((k * 32, 0, k * 32 + 32, 32)) for k in range(4)]
box = fs[0].getbbox(); print("feu", box); fs = [i.crop((3, 0, 29, 28)) for i in fs]; new["feu"] = fs
cold = fs[0].copy(); p = cold.load()
for y in range(cold.height):
    for x in range(cold.width):
        r, g, b, a = p[x, y]
        if a and y < cold.height - 9: p[x, y] = (0, 0, 0, 0)
        elif a: l = (r + g + b) / 765; p[x, y] = (*ramp(["#17131F", "#4A4658", "#A8A3B5"], l), a)
new["feu-froid"] = [cold]
lamp = Image.open(os.path.join(SRC, "latern_pole_32x128.png")).convert("RGBA"); p = lamp.load()
for y in range(lamp.height):
    for x in range(lamp.width):
        if p[x, y][3] < 200: p[x, y] = (0, 0, 0, 0)
def off(r, g, b): h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255); return ramp(["#1A1830", "#3A3D5C", "#6C7396"], v) if s > 0.3 and v > 0.6 else (r, g, b)
lamp = lamp.crop(lamp.getbbox()); new["lampadaire"] = [lamp]; new["lampadaire-eteint"] = [each(lamp, off)]
head = lamp.crop((0, 0, lamp.width, 33)); head = head.crop(head.getbbox()); new["lanterne"] = [head]; new["lanterne-eteinte"] = [each(head, off)]
W = 512; x = 0; y = base.height + 1; h = 0; place = []
for n, l in new.items():
    r = []
    for i in l:
        if x + i.width > W: x = 0; y += h + 1; h = 0
        place.append((i, x, y)); r.append([x, y, i.width, i.height]); x += i.width + 1; h = max(h, i.height)
    art["sprites"][n] = r
atlas = Image.new("RGBA", (W, y + h)); atlas.alpha_composite(base)
for i, a, b in place: atlas.alpha_composite(i, (a, b))
atlas.save(os.path.join(OUT, "planche.png"), optimize=True)
with open(os.path.join(HERE, "../src/data/art.json"), "w") as f:
    f.write('{\n  "roles": ' + json.dumps(art["roles"]) + ',\n  "sprites": {\n' + ",\n".join(f'    "{k}": {json.dumps(v)}' for k, v in art["sprites"].items()) + '\n  },\n  "layers": {\n' + ",\n".join(f'    "{k}": {json.dumps(v)}' for k, v in art["layers"].items()) + "\n  }\n}\n")
print(atlas.size, {k: v[0][2:] for k, v in art["sprites"].items() if k in ("feu", "lampadaire", "lanterne", "feu-froid")})

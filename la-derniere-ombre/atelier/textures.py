# Fabrique habillage/ : papiers, coups de pinceau, murs, sols, touches et polices, à partir de ressources libres (voir licences.txt).
#   python3 atelier/textures.py <dossier des archives dépliées> <dossier des paquets npm>        (Pillow)
import glob, math, os, random, re, shutil, struct, sys
from PIL import Image, ImageChops, ImageOps, ImageEnhance
R, N = [os.path.abspath(a) + "/" for a in sys.argv[1:3]]; S = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "habillage/"); os.makedirs(S, exist_ok=True)
USINE = R + "x_indus/OGA_industrial_a52_version/"; PINCEAUX = R + "x_grunge_brushes/grunge_brushes/normal_opacity/"
def poser(i, nom, q=80): i.save(S + nom + ".webp", quality=q, method=6); print(nom, i.size, round(os.path.getsize(S + nom + ".webp") / 1024, 1), "Ko")
def reduire(i, l): return i.resize((l, round(i.height * l / i.width)), Image.LANCZOS)

# Coups de pinceau : seule la transparence compte (ils servent de masques)
def pinceau(n, nom, l, angle=0, force=1.7, coupe=None, h=None):
    a = Image.open(glob.glob(PINCEAUX + f"brush{n:03d}*.png")[0]).convert("RGBA").getchannel("A").rotate(angle, Image.BICUBIC, expand=True); a = a.crop(a.point(lambda x: 255 * (x > 60)).getbbox())
    if coupe: a = a.crop(tuple(round(c * d) for c, d in zip(coupe, (a.width, a.height) * 2)))
    a = a.resize((l, h or round(a.height * l / a.width)), Image.LANCZOS).point(lambda x: min(255, int(x * force))); i = Image.new("RGBA", a.size, (255, 255, 255, 0)); i.putalpha(a); poser(i, nom, 60)
pinceau(39, "trait-large", 640, -10, 2.2, None, 200); pinceau(41, "trait-fin", 640, 1, 2.2, None, 130); pinceau(30, "griffures", 420, 0, 1.6); pinceau(60, "tache", 420, 0, 1.8); pinceau(27, "trait-carre", 260, 63, 2.2, None, 150)

# Croix à la craie : deux traits (une ligne chacun), tamponnés avec une brosse de craie grasse
def craie(l=512, h=112, gros=46):
    d = open(R + "x_gimp_brushes/oil_crayon_01_grey.gih", "rb").read(); p = d.index(b"\n", d.index(b"\n") + 1) + 1; T = []; g = random.Random(4)
    while p + 28 < len(d): t, _, w, k, o = struct.unpack(">5I", d[p:p + 20]); T.append(Image.frombytes("RGBA", (w, k), d[p + t:p + t + w * k * o]).getchannel("A")); p += t + w * k * o
    a = Image.new("L", (l, h * 2)); ligne = [.62, -.5]
    for n in (0, 1):
        x = gros * .6
        while x < l - gros * .6:
            u = x / l; e = round(gros * (.72 + .2 * math.sin(u * 5 + n) + .1 * g.random())); t = T[g.randrange(len(T))].rotate(g.randrange(360), Image.BICUBIC).resize((e, e), Image.LANCZOS).point(lambda v: min(255, int(v * (.62 + .25 * math.sin(u * 3.1)))))
            y = h * (n + .5) + math.sin(u * 3.1 + n * 2) * 9 * ligne[n] + g.uniform(-1.6, 1.6); c = (round(x - e / 2), round(y - e / 2)); a.paste(ImageChops.lighter(a.crop((*c, c[0] + e, c[1] + e)), t), c); x += 4.5
    i = Image.new("RGBA", a.size, (255, 255, 255, 0)); i.putalpha(a); poser(i, "craie", 70)
craie()

# Papiers
def papier(f, nom, l, q=78, coupe=True, tourne=False, clair=1.0):
    i = Image.open(f).convert("RGBA"); a = i.getchannel("A").point(lambda x: 255 * (x > 90)); i = i.crop(a.getbbox()) if coupe else i; i = i.rotate(90, expand=True) if tourne else i
    if clair != 1: a = i.getchannel("A"); i = ImageEnhance.Brightness(i.convert("RGB")).enhance(clair).convert("RGBA"); i.putalpha(a)
    poser(reduire(i, l), nom, q)
papier(R + "oldpage.png", "page", 700); papier(R + "x_OLDPergaments/Pergament2.png", "feuille", 640); papier(R + "x_OLDPergaments/Pergament4.png", "note", 560); papier(R + "x_OLDPergaments/Pergament7.png", "carton", 560, clair=1.32)

# Surfaces du collège : en gris clair, la couleur vient du jeu
def neutre(f, nom, t, moyenne=.8, contraste=1., q=72, crop=None):
    i = Image.open(f).convert("L"); i = i.crop(crop) if crop else i; i = i.resize(t, Image.LANCZOS); h = i.histogram(); m = sum(k * v for k, v in enumerate(h)) / sum(h); poser(i.point(lambda x: max(0, min(255, int(moyenne * 255 + (x - m) * contraste)))).convert("RGB"), nom, q)
neutre(R + "8bs-wall_seamless_a_1024_0.png", "mur", (1024, 256), .8, 1.25); neutre(USINE + "metal2 and metal_orange/metal2.jpg", "metal", (512, 512), .78, 1.15); neutre(R + "x_ceiling_tile_04/ceiling_tile_04.png", "plafond", (256, 256), .82, .9); neutre(R + "x_pizarron/wood-background-02.jpg", "bois", (512, 512), .74, 1.5)
i = Image.open(R + "x_pizarron/green-chalkboard-background.jpg").convert("RGB"); print("ardoise", i.size); poser(ImageEnhance.Brightness(i.resize((1024, 512), Image.LANCZOS)).enhance(.62), "ardoise", 74)
sols = sorted(glob.glob(R + "x_sbs*/**/*.png", recursive=True)); f = [s for s in sols if re.search(r"W_Marble_Tile_04", s)] or sols; print("sol", f[0]); neutre(f[0], "sol", (256, 256), .74, .8, 80)

# Touches du clavier (Kenney, Input Prompts) côte à côte, et icônes (Phosphor) écrites dans src/icones.ts
T = R + "x_kenney_input-prompts_1/Keyboard & Mouse/Default/"; L = ("e", "t", "f", "z", "q", "s", "d", "shift_icon", "escape", "return", "arrows_none"); i = Image.new("RGBA", (64 * (len(L) + 2), 64))
for k, n in enumerate(L): i.paste(Image.open(T + f"keyboard_{n}.png").convert("RGBA"), (64 * k, 0))
i.paste(Image.open(T + "mouse_left.png").convert("RGBA"), (64 * len(L), 0)); i.paste(Image.open(T + "keyboard_c.png").convert("RGBA"), (64 * (len(L) + 1), 0)); i.save(S + "touches.webp", lossless=True, method=6); print("touches", i.size)
I = {"messages": "chat-circle-dots", "papiers": "files", "aide": "lifebuoy", "lampe": "flashlight", "reglages": "gear-six", "quitter": "sign-out", "batterie": "battery-warning", "reseau": "cell-signal-low", "sansreseau": "wifi-slash", "retour": "caret-left", "accueil": "house", "telephone": "device-mobile", "appareil": "camera", "suivant": "caret-right", "poche": "arrow-line-down", "horloge": "moon-stars", "brouillon": "note-pencil", "annuler": "arrow-counter-clockwise", "poubelle": "trash"}
with open(os.path.join(S, "..", "src", "icones.ts"), "w") as f:
    f.write("// Fabriqué par atelier/textures.py : icônes Phosphor (licence MIT, voir licences.txt).\nexport const ICONES: Record<string, string> = {\n" + "".join(f'  {k}: "{re.search(chr(34) + "(M[^" + chr(34) + "]+)" + chr(34), open(glob.glob(N + f"phosphor-icons-core-*/package/assets/fill/{v}-fill.svg")[0]).read()).group(1)}",\n' for k, v in I.items()) + "};\nexport const icone = (n: string) => `<svg class=\"icone\" viewBox=\"0 0 256 256\" aria-hidden=\"true\"><path d=\"${ICONES[n]}\"/></svg>`;\n")

# Polices (SIL Open Font License)
for p, l in (("rubik-dirt", (400,)), ("rubik", (400, 500, 700))):
    for g in l: shutil.copy(glob.glob(N + f"fontsource-{p}-5*/package/files/{p}-latin-{g}-normal.woff2")[0], S + f"{p}-{g}.woff2")
print(round(sum(os.path.getsize(S + x) for x in os.listdir(S)) / 1024), "Ko en tout")

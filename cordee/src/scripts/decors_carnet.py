"""Passe les paysages de la Cordée à l'aquarelle, pour la D.A. « carnet d'alpiniste » (voir cordee/LISEZMOI.md).
usage : python3 src/scripts/decors_carnet.py SOURCE DEST carnet
SOURCE : un dossier images/ qui contient les dessins d'origine (historique git) ; DEST est recréé.
Ne retraite que decors/ ; le reste est copié tel quel. (« affiche » : la D.A. proposée et non retenue.)"""
import sys, os, shutil
from PIL import Image, ImageFilter, ImageOps, ImageChops, ImageEnhance
import random

src, dst, style = sys.argv[1], sys.argv[2], sys.argv[3]

def hexrgb(h):
    h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

def degrade(stops):
    """table 256 entrées à partir de [(pos, '#hex'), ...], en paliers (posterisation)"""
    lut = []
    for i in range(256):
        x = i / 255
        c = stops[0][1]
        for p, col in stops:
            if x >= p: c = col
        lut.append(hexrgb(c))
    return lut

def lisse(stops):
    lut = []
    for i in range(256):
        x = i / 255
        for j in range(len(stops) - 1):
            p0, c0 = stops[j]; p1, c1 = stops[j + 1]
            if p0 <= x <= p1:
                t = (x - p0) / (p1 - p0) if p1 > p0 else 0
                a, b = hexrgb(c0), hexrgb(c1)
                lut.append(tuple(round(a[k] + (b[k] - a[k]) * t) for k in range(3)))
                break
        else:
            lut.append(hexrgb(stops[-1][1] if x > stops[-1][0] else stops[0][1]))
    return lut

def appliquer_lut(gris, lut):
    r = gris.point([lut[i][0] for i in range(256)])
    g = gris.point([lut[i][1] for i in range(256)])
    b = gris.point([lut[i][2] for i in range(256)])
    return Image.merge('RGB', (r, g, b))

random.seed(7)
_grain = {}
def grain(size):
    if size not in _grain:
        w, h = size
        petit = Image.effect_noise((max(1, w // 2), max(1, h // 2)), 38).resize(size, Image.BILINEAR)
        _grain[size] = petit
    return _grain[size]

def carnet(im, plan=''):
    """aquarelle claire sur papier : couleurs lavées, contours d'encre fins, grain léger"""
    a = im.getchannel('A') if im.mode == 'RGBA' else None
    rgb = im.convert('RGB').filter(ImageFilter.MedianFilter(3))
    rgb = ImageEnhance.Color(rgb).enhance(0.6)
    sep = appliquer_lut(ImageOps.grayscale(rgb), lisse([(0, '#2a2233'), (0.5, '#8d765f'), (1, '#f6ecd6')]))
    rgb = Image.blend(rgb, sep, 0.3)
    papier = Image.new('RGB', rgb.size, hexrgb('#f3e7cc'))
    brume = {'ciel': .5, 'loin': .45, 'moyen': .28, 'mont': .14, 'avant': .06}.get(plan, .15)
    rgb = Image.blend(rgb, papier, brume)
    rgb = ImageEnhance.Brightness(rgb).enhance(1.06)
    # encre : contours francs seulement
    gris = ImageOps.grayscale(rgb)
    bords = gris.filter(ImageFilter.FIND_EDGES).point(lambda v: 0 if v < 38 else min(255, (v - 38) * 4))
    bords = ImageOps.invert(bords.filter(ImageFilter.GaussianBlur(0.5)))
    encre = Image.merge('RGB', (bords, bords, bords))
    rgb = Image.blend(rgb, ImageChops.multiply(rgb, encre), 0.85 if plan != 'ciel' else 0.2)
    # grain du papier
    g = grain(rgb.size).point(lambda v: 236 + (v * 19) // 255)
    rgb = ImageChops.multiply(rgb, Image.merge('RGB', (g, g, g)))
    out = rgb.convert('RGBA')
    if a is not None: out.putalpha(a)
    return out

TEINTE = {'ciel': None, 'loin': ('#cfe0e4', .45), 'moyen': ('#7fb0c2', .22), 'mont': None, 'avant': ('#10263d', .35)}
def affiche(im, plan=''):
    """sérigraphie : aplats (peu de couleurs par plan), perspective atmosphérique en bleu"""
    a = im.getchannel('A') if im.mode == 'RGBA' else None
    rgb = im.convert('RGB').filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.MedianFilter(5))
    n = {'ciel': 7, 'loin': 3, 'moyen': 4, 'mont': 5, 'avant': 3}.get(plan, 4)
    rgb = ImageEnhance.Color(rgb).enhance(1.15)
    q = rgb.quantize(colors=n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    t = TEINTE.get(plan)
    if t: q = Image.blend(q, Image.new('RGB', q.size, hexrgb(t[0])), t[1])
    # léger décalage de repérage + trame
    out = q.convert('RGBA')
    if a is not None:
        out.putalpha(a.filter(ImageFilter.MedianFilter(5)).point(lambda v: 255 if v > 120 else 0))
    return out

def traiter(chemin_src, chemin_dst, fn):
    im = Image.open(chemin_src)
    im.load()
    out = fn(im, os.path.splitext(os.path.basename(chemin_src))[0])
    out.save(chemin_dst, 'WEBP', quality=82, method=5)

if os.path.exists(dst): shutil.rmtree(dst)
shutil.copytree(src, dst)
fn = carnet if style == 'carnet' else affiche
for racine, _, fichiers in os.walk(os.path.join(src, 'decors')):
    for f in fichiers:
        if f.endswith('.webp'):
            s = os.path.join(racine, f)
            d = os.path.join(dst, os.path.relpath(s, src))
            traiter(s, d, fn)
            print('ok', os.path.relpath(s, src))

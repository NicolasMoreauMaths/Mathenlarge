"""Range les rendus de Blender en images .webp : planches de monstres, halo des lampes sur les fonds, papiers et ardoise.
   python assembler.py <dossier des rendus> <dossier images du jeu> <dossier des kits>"""
import glob, os, sys
import numpy as np
from PIL import Image, ImageChops, ImageEnhance, ImageFilter
tmp, sortie, dl = sys.argv[1:4]
def ecrire(im, nom, q=84): im.save(f'{sortie}/{nom}.webp', quality=q, method=5)
def vif(im, k):
    if im.mode == 'RGB': return ImageEnhance.Color(im).enhance(k)
    a = im.getchannel('A'); im = ImageEnhance.Color(im.convert('RGB')).enhance(k); im.putalpha(a); return im
def demi(p, l=None): im = Image.open(p).convert('RGBA'); l = l or im.width // 2; return vif(im.resize((l, round(im.height * l / im.width)), Image.LANCZOS), 1.28)
# Les lampes rayonnent : on ajoute une version floue des zones très claires
def halo(im):
    c = im.point([max(0, v - 165) * 255 // 90 for v in range(256)] * 3); l = im.width
    for r, k in ((l // 170, .3), (l // 45, .34)): im = ImageChops.screen(im, c.filter(ImageFilter.GaussianBlur(r)).point([int(v * k) for v in range(256)] * 3))
    return im
for n in sorted({os.path.basename(f).split('-')[1] for f in glob.glob(tmp + '/m-*.png')}):
    fs = sorted(glob.glob(f'{tmp}/m-{n}-*.png')); ims = [demi(f, 230 if n == 'Chef' else 200) for f in fs]; t = ims[0].width
    pl = Image.new('RGBA', (t * 12, t * (len(ims) // 12)))
    for i, im in enumerate(ims): pl.paste(im, (i % 12 * t, i // 12 * t))
    ecrire(pl, 'monstre-' + n.lower(), 78)
for f in glob.glob(tmp + '/d-*.png'):
    im = Image.open(f); n = os.path.basename(f)[2:-4]; ecrire(vif(im, 1.15) if 'table' in n or 'ruban' in n else vif(halo(im.convert('RGB')) if 'plan' not in n else ImageEnhance.Brightness(im.convert('RGB')).enhance(1.55), 1.12), n, 84)
for f in glob.glob(tmp + '/o-*.png'):
    im = demi(f); b = im.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox()
    m = 6; b = (max(0, b[0] - m), max(0, b[1] - m), min(im.width, b[2] + m), min(im.height, b[3] + m)); ecrire(im.crop(b), os.path.basename(f)[2:-4], 86)
for f in glob.glob(tmp + '/p-*.png'): ecrire(demi(f), 'bouton-' + os.path.basename(f)[2:-4], 90)
# Papiers : le noir et le blanc autour deviennent transparents
def papier(src, nom, l, clair=1.0, bord=False):
    im = Image.open(f'{dl}/papier/{src}.png').convert('RGBA'); im.thumbnail((l, l), Image.LANCZOS); a = np.asarray(im).astype(float)
    rgb = a[..., :3]
    if bord:
        lum = rgb.mean(2); sat = rgb.max(2) - rgb.min(2); plein = ((lum > 75) & (lum < 252) | (sat > 40)).astype(np.uint8) * 255
        A = Image.fromarray(plein).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(.8)); a[..., 3] = np.minimum(a[..., 3], np.asarray(A))
    a[..., :3] = 255 - (255 - rgb) * clair
    ecrire(Image.fromarray(a.clip(0, 255).astype(np.uint8)), nom, 80)
papier('Pergament6', 'parchemin', 760, .62, True)
papier('Pergament1', 'papier', 760, .5)
im = Image.open(f'{dl}/ardoise/green-chalkboard-background.jpg').convert('RGB'); im.thumbnail((700, 700)); a = np.asarray(im).astype(float)
g = a.mean(2, keepdims=True); a = g * np.array([.62, .6, .78]); ecrire(Image.fromarray(a.clip(0, 255).astype(np.uint8)), 'ardoise', 78)

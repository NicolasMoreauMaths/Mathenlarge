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
# Les monstres doivent se détacher du décor : un liseré de lumière et un halo autour d'eux, un fond plus sombre, plus doux et légèrement flou
# Plus clair, mais les noirs restent noirs et les couleurs vives
def eclaircir(im, g): a = im.getchannel('A'); im = ImageEnhance.Color(im.convert('RGB').point([min(255, round(268 * (v / 255) ** g * min(1, v / 82) ** .55)) for v in range(256)] * 3)).enhance(1.3).convert('RGBA'); im.putalpha(a); return im
def detacher(im, r=1.8, clair=.8):
    a = im.getchannel('A'); im = eclaircir(im, clair); bord = a.filter(ImageFilter.GaussianBlur(r)).point(lambda v: min(255, int(v * 5))); lueur = a.filter(ImageFilter.GaussianBlur(r * 3)).point(lambda v: int(v * .55))
    f = Image.new('RGBA', im.size, (255, 226, 170, 0)); f.putalpha(ImageChops.lighter(bord.point(lambda v: int(v * .78)), lueur)); f.alpha_composite(im); return f
# Seules les lampes et les fenêtres gardent tout leur éclat
def reculer(im, k=.74):
    f = im.filter(ImageFilter.GaussianBlur(im.width / 900)); s = ImageEnhance.Brightness(ImageEnhance.Color(f).enhance(.92)).enhance(k)
    return Image.composite(f, s, f.convert('L').point(lambda v: max(0, min(255, (v - 150) * 4))).filter(ImageFilter.GaussianBlur(im.width / 300)))
for n in sorted({os.path.basename(f).split('-')[1] for f in glob.glob(tmp + '/m-*.png')}):
    fs = sorted(glob.glob(f'{tmp}/m-{n}-*.png')); ims = [eclaircir(demi(f, 230), .68) if n == 'Chef' else detacher(demi(f, 200), clair=.62 if n == 'Tree' else .8) for f in fs]; t = ims[0].width
    pl = Image.new('RGBA', (t * 12, t * (len(ims) // 12)))
    for i, im in enumerate(ims): pl.paste(im, (i % 12 * t, i // 12 * t))
    ecrire(pl, 'monstre-' + n.lower(), 66)
for f in glob.glob(tmp + '/d-*.png'):
    im = Image.open(f); n = os.path.basename(f)[2:-4]; ecrire(vif(im, 1.15) if 'table' in n or 'ruban' in n else vif(halo(reculer(im.convert('RGB'))) if 'plan' not in n else ImageEnhance.Brightness(im.convert('RGB')).enhance(1.55), 1.12), n, 84)
for f in glob.glob(tmp + '/o-*.png'):
    im = demi(f); b = im.getchannel('A').point(lambda a: 255 if a > 215 else 0).getbbox()
    # On cadre sur l'objet, pas sur son ombre : elle s'efface en douceur au bord de l'image
    m = 14; b = (max(0, b[0] - m), max(0, b[1] - m), min(im.width, b[2] + m), min(im.height, b[3] + m)); im = im.crop(b); y, x = np.mgrid[0:im.height, 0:im.width]
    bord = np.minimum(1, np.minimum.reduce([x, y, im.width - 1 - x, im.height - 1 - y]) / 12); im.putalpha(Image.fromarray((np.asarray(im.getchannel('A')) * bord).astype(np.uint8))); ecrire(im, os.path.basename(f)[2:-4], 86)
# Les boutons portent du texte blanc : couleurs plus profondes
for f in glob.glob(tmp + '/p-*.png'):
    im = demi(f); a = im.getchannel('A'); im = ImageEnhance.Brightness(im.convert('RGB')).enhance(1 if 'suite' in f else .8); im.putalpha(a); ecrire(im, 'bouton-' + os.path.basename(f)[2:-4], 90)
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

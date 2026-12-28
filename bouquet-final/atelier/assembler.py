"""Atelier (non publié) : range les décors cuits dans des planches (images/*.webp) et écrit jeu/planches.js.
python3 assembler.py <cuit> <gens> <ciels> <jeu>"""
import sys, json, os
import numpy as np
from PIL import Image, ImageFilter
C, G, K, J = sys.argv[1:5]; IM = J + '/images'; os.makedirs(IM, exist_ok=True)
def lis(n):
    c = Image.open(f'{C}/{n}_c.png').convert('RGBA'); r = Image.open(f'{C}/{n}_n.png').convert('RGB'); m = json.load(open(f'{C}/{n}.json')); return c, r, m
def deborde(im, tours=10):
    """Étale la couleur sous la transparence : pas de liseré sombre autour des décors."""
    a = np.asarray(im).astype('f4'); al = a[..., 3:] / 255; p = a[..., :3] * al; w = al.copy(); rgb = a[..., :3].copy(); fait = al[..., 0] > 0.02
    P, W = p, w
    for _ in range(tours):
        P = sum(np.roll(P, d, ax) for ax in (0, 1) for d in (-1, 0, 1)) / 6; W = sum(np.roll(W, d, ax) for ax in (0, 1) for d in (-1, 0, 1)) / 6
        ok = (W[..., 0] > 1e-4) & ~fait; rgb[ok] = (P / np.maximum(W, 1e-6))[ok]; fait |= ok
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), a[..., 3]]).astype('u1'))
def planche(nom, W, H, noms, qc=84, qn=82):
    """Rangement par étagères, du plus haut au plus bas."""
    c = Image.new('RGBA', (W, H)); r = Image.new('RGB', (W, H), (128, 128, 0)); L = []
    for n in noms:
        a, b, m = lis(n)
        if n == 'phare':   # le modèle est accolé à un bâtiment : la moitié gauche, en miroir
            w = 2 * int(4.6 * 26 + 0.5 * 0); w = min(w, a.width // 2 * 2); g = a.crop((0, 0, w // 2, a.height)); gn = b.crop((0, 0, w // 2, a.height))
            na = Image.new('RGBA', (w, a.height)); nb = Image.new('RGB', (w, a.height)); na.paste(g, (0, 0)); na.paste(g.transpose(0), (w // 2, 0)); q = gn.transpose(0).split()
            nb.paste(gn, (0, 0)); nb.paste(Image.merge('RGB', (q[0].point(lambda v: 255 - v), q[1], q[2])), (w // 2, 0)); m['l'] *= w / a.width; a, b = na, nb
        if m.get('f') or n in REDUIT:
            f = REDUIT[n]; t = (round(a.width * f), round(a.height * f)); a = a.resize(t, Image.LANCZOS); b = b.resize(t, Image.LANCZOS)
        L.append((n, a, b, m))
    L.sort(key=lambda t: -t[1].height); x = y = e = 0; X = {}
    for n, a, b, m in L:
        if x + a.width + 4 > W: x = 0; y += e + 4; e = 0
        assert y + a.height <= H and a.width <= W, (nom, n, a.size, y)
        c.paste(a, (x, y)); r.paste(b, (x, y)); X[n] = [nom] + [round(v, 5) for v in (x / W, 1 - (y + a.height) / H, a.width / W, a.height / H, m['x0'], m['y0'], m['l'], m['h'])]; x += a.width + 4; e = max(e, a.height)
    print(nom, 'hauteur utilisée', y + e, '/', H)
    deborde(c).save(f'{IM}/{nom}.webp', quality=qc, method=6, exact=True); r.save(f'{IM}/{nom}-relief.webp', quality=qn, method=6)
    return X
REDUIT = {'falaise1': .8, 'falaise2': .7, 'camera': .7, 'lanterne': .7, 'citadelle': .9, 'rocher': .62, 'olivier1': .7, 'olivier2': .7, 'projecteur': .6, 'barge': .8, 'balise': .9, 'bouee': .8, 'phare': .92}
X = {}
X.update(planche('ville', 2048, 2048, [f'maison{i}' for i in range(12)] + ['citadelle', 'falaise1', 'falaise2', 'olivier1', 'olivier2', 'lampadaire', 'quai', 'tablier', 'pile']))
X.update(planche('port', 2048, 2048, ['navire1', 'navire2', 'navire3', 'phare', 'bouee', 'balise', 'barge', 'rocher', 'caisse', 'lanterne', 'camera']))
f = Image.open(f'{G}/foule.png'); deborde(f).save(f'{IM}/foule.webp', quality=84, method=6, exact=True)
for n in sorted(os.listdir(G)):
    if '-' in n: Image.open(f'{G}/{n}').save(f'{IM}/{n[:-4]}.webp', quality=88, method=6)
Image.MAX_IMAGE_PIXELS = None
for n, src, x in (('ciel-bleu', 'qwantani_moonrise_puresky', 2200), ('ciel-lacte', 'rogland_clear_night', 3700)):
    im = Image.open(f'{K}/{src}.jpg').convert('RGB'); im.crop((x, 680, x + 2275, 2090)).resize((2048, 1269), Image.LANCZOS).save(f'{IM}/{n}.webp', quality=80, method=6)
open(J + '/jeu/planches.js', 'w').write('// Écrit par atelier/assembler.py : [planche, u, v, largeur u, hauteur v, x0, y0, largeur, hauteur en mètres]\nexport const PLANCHES = ' + json.dumps(X) + ';\n')
# Commandes du pupitre et icônes Phosphor (MIT)
if len(sys.argv) > 5:
    P, IC = sys.argv[5:7]; os.makedirs(IM + '/ui', exist_ok=True)
    for f in sorted(os.listdir(P)):
        if f.endswith('_c.png'):
            i = Image.open(f'{P}/{f}').convert('RGBA')
            if f.startswith('molette'): i = i.crop((0, 5, i.width, i.height - 5))
            k = .5 if f.startswith(('panneau', 'carte')) else .62 if f.startswith(('plaque', 'bouton', 'ruban')) else .8 if f.startswith(('feu', 'cadran')) else 1
            i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS).save(f'{IM}/ui/{f[:-6]}.webp', quality=88, method=6)
    import re
    N = dict(maison='house', reglages='gear-six', indice='lightbulb', son='speaker-high', muet='speaker-slash', haut='caret-up', bas='caret-down', suite='caret-right', jouer='play', rejouer='arrow-counter-clockwise', liste='list', fait='check', public='users-three', fermer='x', record='trophy', nuit='moon-stars', musique='music-notes', bruit='speaker-high', etoile='sparkle', gauche='caret-left', camera='video-camera', boussole='compass', attention='warning', coeur='heart', feu='fire', main='hand-tap')
    out = {k: re.search(r'<svg[^>]*>(.*)</svg>', open(f'{IC}/assets/fill/{v}-fill.svg').read(), re.S).group(1).replace('fill="currentColor"', '') for k, v in N.items()}
    open(J + '/jeu/icones.js', 'w').write('// Icônes Phosphor (MIT), écrites par atelier/assembler.py\nconst I = ' + json.dumps(out) + ';\nexport const icone = n => `<svg class="ic" viewBox="0 0 256 256" aria-hidden="true">${I[n]}</svg>`;\n')

"""Atelier (non publié) : personnages dessinés de MadameBerry (CC0) recomposés.
python3 gens.py <dossier vn> <sortie> : portraits (images/<nom>-<air>.webp) et planche du public (foule.png)."""
import sys, colorsys, json
import numpy as np
from PIL import Image, ImageFilter
V, O = sys.argv[1:3]
def L(n): return Image.open(f'{V}/{n}.png').convert('RGBA')
def teinte(im, dh=0, sat=1, val=1):
    a = np.asarray(im).astype('f4') / 255; r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = a[..., :3].max(-1); mn = a[..., :3].min(-1); d = mx - mn + 1e-6
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6
    s = np.clip(d / (mx + 1e-6) * sat, 0, 1); h = (h + dh) % 1; v = np.clip(mx * (val if np.isscalar(val) else 1), 0, 1)
    i = np.floor(h * 6); f = h * 6 - i; p = v * (1 - s); q = v * (1 - f * s); t = v * (1 - (1 - f) * s); i = i.astype(int) % 6
    R = np.choose(i, [v, q, p, p, t, v]); G = np.choose(i, [t, v, v, q, p, p]); B = np.choose(i, [p, p, t, v, v, q])
    return Image.fromarray((np.dstack([R, G, B, a[..., 3]]) * 255).astype('u1'))
def perso(corps, peau, cheveux, face, habit=(0, 1, 1), chev=(0, 1, 1)):
    im = L(f'Set1_body{corps}_skin{peau}'); hab = teinte(L(f'Set1_body{corps}_outline'), *habit)
    im.alpha_composite(hab); im.alpha_composite(L(f'face{face}')); im.alpha_composite(teinte(L(cheveux), *chev)); return im
# nom : corps, peau, cheveux, habits, cheveux recolorés
HEROS = {
    'salome': (1, 5, 'hair3_color1', (-0.34, 1.05, 1), (0, 1, 1)),
    'maud': (5, 2, 'hair1_color1', (0.62, 0.8, 0.8), (0, 0.55, 1)),
    'elio': (4, 4, 'hair4_color1', (0, 1, 1), (0, 1, 1)),
}
AIRS = {'calme': 3, 'parle': 8, 'joie': 1, 'inquiet': 9, 'pense': 6, 'ferme': 5}
if __name__ == '__main__':
    for n, (c, p, h, hb, ch) in HEROS.items():
        for a, f in AIRS.items():
            im = perso(c, p, h, f, hb, ch); b = (225, 20, 805, 610)
            im.crop(b).resize((400, 407), Image.LANCZOS).save(f'{O}/{n}-{a}.png')
    # Public : 24 personnes, coupées aux genoux (elles se tiennent derrière le parapet)
    rng = np.random.default_rng(4); W, H, N = 85, 150, 24; pl = Image.new('RGBA', (W * 12, H * 2))
    ch = ['hair1_color1', 'hair1_color2', 'hair1_color3', 'hair2_color1', 'hair2_color2', 'hair2_color3', 'hair3_color1', 'hair4_color1']
    for k in range(N):
        c = 1 + k % 5; im = perso(c, 1 + (k * 5 + 2) % 6, ch[(k * 3 + k // 8) % 8], [1, 2, 3, 1, 9, 3][k % 6], (rng.random(), rng.uniform(.6, 1.1), 1))
        im = im.crop((20, 20, 1058, 1850)).resize((W, H), Image.LANCZOS)
        if k % 2: im = im.transpose(Image.FLIP_LEFT_RIGHT)
        pl.paste(im, (k % 12 * W, k // 12 * H))
    pl.save(f'{O}/foule.png')

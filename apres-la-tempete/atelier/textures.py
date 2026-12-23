#!/usr/bin/env python3
"""Fabrique les matières du jeu (images/*.webp) à partir de photos libres de droits (CC0).

    python3 atelier/textures.py <dossier 512x512 du pack> <vegetation_grass_card_03.png>

Sources (OpenGameArt, licence CC0 1.0) :
  - Photorealistic Texture Pack 1, Screaming Brain Studios
    https://opengameart.org/content/photorealistic-texture-pack-1
  - Grass blades alpha card texture (side view)
    https://opengameart.org/content/grass-blades-alpha-card-texture-side-view
Besoin de Pillow et de numpy.
"""
import os
import sys
import numpy as np
from PIL import Image

PACK, HERBE = sys.argv[1], sys.argv[2]
SORTIE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'images')
rng = np.random.default_rng(29)


def photo(famille, n, taille=512):
    im = Image.open(f'{PACK}/{famille}/Photoreal_{famille}_{n:02d}-512x512.png').convert('RGB')
    return np.asarray(im.resize((taille, taille), Image.LANCZOS), dtype=np.float32) / 255


def lum(a):
    return a @ np.array([.3, .59, .11], dtype=np.float32)


def flou(h, r):
    """Flou qui respecte le raccord des bords (moyenne glissante, faite deux fois)."""
    for _ in range(2):
        for axe in (0, 1):
            h = sum(np.roll(h, k, axe) for k in range(-r, r + 1)) / (2 * r + 1)
    return h


def teinte(a, couleur, saturation=.35, contraste=1.0):
    """Ramène une photo vers une couleur moyenne donnée, en gardant son grain."""
    g = lum(a)[..., None]
    a = g + (a - g) * saturation
    m = a.mean((0, 1))
    return np.clip((a - m) * contraste + np.array(couleur, dtype=np.float32), 0, 1)


def normale(h, force):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * force
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * force
    n = np.dstack([-dx, dy, np.ones_like(h)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    return n * .5 + .5


def ecrit(nom, a, q=84):
    Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(f'{SORTIE}/{nom}.webp', quality=q, method=6)


def matiere(nom, a, force, h=None):
    ecrit(nom, a)
    h = lum(a) if h is None else h
    ecrit(nom + '_n', normale(h * .65 + flou(h, 3) * .8, force), 90)


def appareil(n, rangs, long_min, long_max, sources, joint, creux, ecart, arrondi, mortier=(.40, .385, .355)):
    """Un mur de blocs taillés : chaque bloc est découpé ailleurs dans la photo."""
    img = np.zeros((n, n, 3), np.float32)
    haut = np.zeros((n, n), np.float32)
    y0s = np.linspace(0, n, rangs + 1).astype(int)
    for r in range(rangs):
        y0, y1 = y0s[r], y0s[r + 1]
        coupes, x = [], int(rng.integers(0, n // 5))
        debut = x
        while x < debut + n:
            coupes.append(x)
            x += int(rng.uniform(long_min, long_max) * n)
        if debut + n - coupes[-1] < long_min * n * .7 and len(coupes) > 1:
            coupes.pop()
        coupes.append(debut + n)
        for a, b in zip(coupes, coupes[1:]):
            s = sources[rng.integers(len(sources))]
            m = s.shape[0]
            oy, ox = rng.integers(m), rng.integers(m)
            ys, xs = np.arange(y0, y1), np.arange(a, b)
            bloc = s[np.ix_((ys + oy) % m, (xs + ox) % m)]
            if rng.random() < .5:
                bloc = bloc[:, ::-1]
            ton = 1 + rng.normal(0, ecart)
            chaud = rng.normal(0, ecart * .25)
            d = np.minimum(np.minimum(ys - y0, y1 - 1 - ys)[:, None], np.minimum(xs - a, b - 1 - xs)[None, :]).astype(np.float32)
            d = d + (lum(bloc) - .5) * 5
            masque = np.clip((d - joint) / 2.5, 0, 1)
            bord = np.clip((d - joint) / arrondi, 0, 1) ** .5
            c = bloc * ton * np.array([1 + chaud, 1, 1 - chaud]) * (.82 + .18 * bord)[..., None]
            j = np.array(mortier) * (.75 + .5 * lum(bloc))[..., None]
            img[np.ix_(ys % n, xs % n)] = j * (1 - masque[..., None]) + c * masque[..., None]
            haut[np.ix_(ys % n, xs % n)] = (bord * creux + lum(bloc) * .55 + rng.uniform(0, .12)) * masque
    return img, haut


granit = teinte(photo('Concrete', 5), (.60, .565, .51), .22, .85)
granit2 = teinte(photo('Stone', 7), (.55, .52, .48), .3, .8)
dalle = teinte(photo('Concrete', 7), (.52, .50, .465), .3, 1.1)
dalle2 = teinte(photo('Concrete', 5), (.50, .48, .45), .2, .6)

a, h = appareil(1024, 10, .15, .27, [granit, granit, granit2], 1.6, .8, .085, 14)
matiere('granit_mur', a, 3.2, h)
a, h = appareil(1024, 6, .2, .34, [dalle, dalle2, dalle2], 2, .5, .07, 9)
matiere('granit_sol', a, 2.4, h)

matiere('rocher', teinte(photo('Stone', 7), (.47, .435, .39), .5, 1.25), 3.4)
matiere('lichen', teinte(photo('Stone', 6), (.56, .54, .44), .8, .95), 2.6)
matiere('gravier', teinte(photo('Stone', 8), (.46, .43, .38), .4, 1.05), 3)
matiere('herbe', teinte(photo('Grass', 8), (.335, .36, .185), .85, .85), 2.4)
matiere('bois', teinte(photo('Wood', 3), (.46, .415, .36), .5, .9), 2.6)
matiere('rouille', teinte(photo('Metal', 6), (.36, .235, .165), .8, .9), 2)
matiere('crepi', teinte(photo('Concrete', 2), (.86, .84, .79), .3, .45), 1.5)

# Ardoises du toit : le mur de blocs, en plus petit et plus sombre
ard = [teinte(photo('Stone', 7), (.25, .27, .30), .3, .55), teinte(photo('Concrete', 3), (.29, .31, .345), .3, .7)]
a, h = appareil(512, 10, .09, .12, ard, 0.6, .4, .12, 5, (.09, .1, .115))
pente = np.tile(np.linspace(0, 1, 52), 10)[:512]
pente = np.pad(pente, (0, max(0, 512 - len(pente))), mode='edge')
matiere('ardoise', a, 2.6, h * .5 + pente[:, None] * .5)

# Touffe d'herbe : carte avec transparence
im = Image.open(HERBE).convert('RGBA')
im.thumbnail((512, 512), Image.LANCZOS)
# Côtés dégarnis au hasard, brin par brin : sans cela, chaque touffe ressemble à un carré
a = np.asarray(im).astype(np.float32)
h, l = a.shape[:2]
x, y = np.linspace(-1, 1, l)[None, :], np.linspace(1, 0, h)[:, None]
penche = np.clip(np.arange(l)[None, :] - (y * 14).astype(int), 0, l - 1).astype(int)
bas = np.repeat(rng.random(l // 3 + 1), 3)[:l][penche]
garde = (1 - np.abs(x) ** 1.6) * 1.25 - y * .55 * np.abs(x) - bas * .55
a[..., 3] *= np.clip(garde * 9, 0, 1)
v = lum(a[..., :3] / 255)[..., None]
a[..., :3] = np.clip((v * np.array([1.12, 1.16, .62]) * .75 + a[..., :3] / 255 * .3) * (.55 + .75 * y[..., None]), 0, 1) * 255
im = Image.fromarray(a.astype(np.uint8))
im.save(f'{SORTIE}/touffe.webp', quality=88, method=6)
print(im.size, round(sum(os.path.getsize(f'{SORTIE}/{f}') for f in os.listdir(SORTIE)) / 1024), 'Ko')

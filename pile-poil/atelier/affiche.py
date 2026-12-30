# Suite d'affiche.mjs : la transparence se déduit de deux vues, sur fond noir et sur fond blanc. python3 affiche.py <dossier de travail> <ateliers-affiches/>
import sys, numpy as np
from PIL import Image
D, S = sys.argv[1:3]; L = lambda n: np.asarray(Image.open(f'{D}/{n}.png').convert('RGB')).astype(float)
Image.open(f'{D}/fond.png').convert('RGB').save(f'{S}/pile-poil.webp', quality=84)
for n in ('part', 'lame'):
    a, b = L(n + '-n'), L(n + '-b'); al = np.clip(255 - (b - a).mean(2), 0, 255); al[al < 12] = 0; c = np.where(al[..., None] > 0, a * 255 / np.maximum(al[..., None], 1), 0).clip(0, 255); Image.fromarray(np.dstack([c, al]).astype('uint8')).save(f'{S}/pile-poil-{n}.webp', quality=86)

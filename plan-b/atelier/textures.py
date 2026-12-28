# Nettoie les textures des robots (Quaternius) : la rouille disparaît, la coque prend la couleur du robot, l'orange devient blanc.
#   python3 -I atelier/textures.py dossier_textures dossier_sortie
import sys, numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, median_filter
src, out = sys.argv[1], sys.argv[2]
ROBOTS = {  # nom du robot : (texture d'origine, couleur signature (coque), couleur des petites pièces)
  'vecto': ('Mike', (24, 92, 255), (255, 255, 255)), 'miro': ('Leela', (0, 178, 160), (255, 255, 255)),
  'pivo': ('George', (255, 176, 0), (255, 255, 255)), 'compa': ('Stan', (126, 76, 255), (255, 255, 255)),
  'zoom': ('Leela', (255, 84, 164), (255, 255, 255)), 'rayo': ('George', (92, 200, 36), (255, 255, 255)) }
def hsv(a):
    mx, mn = a.max(-1), a.min(-1); d = mx - mn; s = np.where(mx > 0, d / np.maximum(mx, 1e-6), 0)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; dd = np.maximum(d, 1e-6)
    h = np.where(mx == r, ((g - b) / dd) % 6, np.where(mx == g, (b - r) / dd + 2, (r - g) / dd + 4)) * 60
    return h, s, mx
for nom, (t, coque, sig) in ROBOTS.items():
    a = np.asarray(Image.open(f'{src}/{t}_Texture.png').convert('RGB').resize((1024, 1024), Image.LANCZOS)).astype(float) / 255
    h, s, v = hsv(a)
    # la rouille : brun saturé et sombre, ou brun-rouge ; l'orange des pièces peintes est plus clair
    orange = (h > 18) & (h < 42) & (s > .5) & (v > .60)
    brun = (h < 60) & (s > .22) & ~orange
    # les pièces brun orangé uni de Leela sont de la peinture à l'ombre
    if t == 'Leela':
        peint = (h > 20) & (h < 38) & (s > .55) & (v > .40) & (v < .6); peint = median_filter(peint.astype(np.uint8), 15) > 0
        orange |= peint & brun; brun &= ~peint
    idx = distance_transform_edt(brun, return_distances=False, return_indices=True)
    a = a[idx[0], idx[1]]; a = np.stack([median_filter(a[..., i], 5) if brun.any() else a[..., i] for i in range(3)], -1) * brun[..., None] + a * ~brun[..., None]
    h, s, v = hsv(a); o = a.copy()
    est_orange = (h > 10) & (h < 50) & (s > .4); vert = (h > 80) & (h < 200) & (s > .12); gris = ~est_orange & ~vert
    k = np.clip(v / .72, .35, 1.0)[..., None]; o = np.where(est_orange[..., None], np.array(sig) / 255 * k, o)
    k = np.clip(v / (.55 if t != 'Stan' else .6), .3, 1.06)[..., None]; o = np.where(vert[..., None], np.array(coque) / 255 * k, o)
    clair = v > .62
    g = np.where(clair, .93 * np.clip(v / .78, .8, 1.05), np.clip(v * .62 + .03, 0, 1))[..., None] * np.array([1, 1.01, 1.05])
    if t == 'Leela':  # coque claire d'origine : la teinte de la coque s'y applique aussi
        g = np.where(clair[..., None], np.array(coque) / 255 * np.clip(v / .78, .8, 1.03)[..., None], g)
    o = np.where(gris[..., None], g, o)
    Image.fromarray((np.clip(o, 0, 1) * 255).astype(np.uint8)).save(f'{out}/{nom}.webp', quality=86, method=6)
    print(nom, 'ok')

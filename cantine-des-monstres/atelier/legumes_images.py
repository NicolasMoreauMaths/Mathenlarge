"""Convertit les rendus de legumes_blender.py en WebP pour le dossier potager/.   python legumes_images.py <rendus> <dossier potager>"""
import glob, os, sys
import numpy as np
from PIL import Image, ImageEnhance
for f in sorted(glob.glob(sys.argv[1] + '/d-*.png')):
    nom = os.path.basename(f)[2:-4]; im = Image.open(f).convert('RGBA'); a = im.getchannel('A')
    if nom in ('terre', 'planche'):
        if nom == 'terre': im = im.convert('RGB')
    else:
        # Les verts très sombres sont relevés, les couleurs un peu plus vives
        v = (np.asarray(im.convert('RGB')) / 255.) ** (.42 if nom == 'poireaux' else .85); im = ImageEnhance.Color(Image.fromarray((v * 255).astype(np.uint8))).enhance(1.25 if nom == 'poireaux' else 1.45); im.putalpha(a); im = im.crop(a.getbbox()); im.thumbnail((150, 150), Image.LANCZOS)
    im.save(os.path.join(sys.argv[2], nom + '.webp'), quality=84, method=6)

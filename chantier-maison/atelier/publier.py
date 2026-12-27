"""PNG de maison.py → WebP du site, et points.js. Usage : python publier.py <dossier des PNG>"""
import glob, json, os, sys
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
for f in glob.glob(sys.argv[1] + '/*.png'): Image.open(f).save(f'{D}/{os.path.basename(f)[:-4]}.webp', quality=82, method=4)
P = {os.path.basename(f)[6:8]: json.load(open(f)) for f in sorted(glob.glob(sys.argv[1] + '/scene-*.json'))}
open(f'{D}/points.js', 'w').write('/* Points des figures dans les vues 3D (fait par atelier/maison.py et publier.py). */\nwindow.POINTS=' + json.dumps(P, separators=(',', ':')) + ';\n')

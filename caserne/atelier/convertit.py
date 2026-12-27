"""Range les rendus dans caserne/ en WebP.  python convertit.py <dossier des rendus>"""
import sys,os,glob
from PIL import Image
ICI=os.path.dirname(os.path.abspath(__file__))
for f in sorted(glob.glob(os.path.join(sys.argv[1],'*.png'))):
    n=os.path.basename(f)[:-4]
    if n in('lance-4','assis-6'):n=n[:-2]
    Image.open(f).save(os.path.join(ICI,'..',n+'.webp'),quality=86,method=6)

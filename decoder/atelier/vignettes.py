"""Découpe les rendus (dossier donné) en vignettes : objet détouré, bord blanc d'autocollant. python3 vignettes.py rendu/ ../images/"""
import sys,glob,os
from PIL import Image,ImageFilter
src,dst=sys.argv[1:3]
for f in glob.glob(src+'/*.png'):
    n=os.path.basename(f)[:-4].lower()
    a=Image.open(f).convert('RGBA');b=a.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox();a=a.crop(b)
    a.thumbnail((300,300),Image.LANCZOS)
    t=Image.new('RGBA',(a.width+32,a.height+32),(0,0,0,0));t.paste(a,(16,16),a)
    if n not in('stationery_supplies',):
        m=t.getchannel('A').point(lambda v:255 if v>40 else 0).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(1.6)).point(lambda v:max(0,min(255,(v-90)*4)))
        w=Image.new('RGBA',t.size,(255,255,255,0));w.putalpha(m);w.alpha_composite(t);t=w
    t.save(dst+'/'+n+'.webp',quality=84,method=6)

"""Le givre des coins de l'écran (fiche n°1) : fougères de glace qui poussent depuis le coin bas gauche.
   python3 givre.py ../givre.webp   (pip install pillow) """
import math, random, sys
from PIL import Image, ImageDraw, ImageFilter
random.seed(11); T = 1720; im = Image.new('L', (T, T), 0); d = ImageDraw.Draw(im)
def branche(x, y, a, l, n):
    if l < 7: return
    pas = max(5, l/26); k = 0; courbe = random.uniform(-.012, .012); N = int(l/pas)
    for i in range(N):
        x2, y2 = x+math.cos(a)*pas, y-math.sin(a)*pas; f = 1-i/N
        d.line((x, y, x2, y2), fill=int(110+130*f), width=max(1, round((1+5*f)*min(1, l/420)+.6)))
        x, y = x2, y2; a += courbe
        if n and i > 1 and i % 2 == 0:
            for s in (-1, 1): branche(x, y, a+s*random.uniform(.85, 1.1), l*.36*f*random.uniform(.6, 1.1), n-1)
for i in range(15):
    u = random.random()
    branche(*((random.uniform(0, T*.6), T) if i % 2 else (0, T-random.uniform(0, T*.6))), math.radians(random.uniform(12, 78)), T*random.uniform(.22, .5), 3)
halo = im.filter(ImageFilter.GaussianBlur(22)); im = Image.composite(Image.new('L', im.size, 255), im, halo.point(lambda v: v//3))
im = im.resize((860, 860), Image.LANCZOS)
fondu = Image.new('L', im.size); fondu.putdata([max(0, min(255, int(330-330*math.hypot(x, 859-y)/820))) for y in range(860) for x in range(860)])
im = Image.composite(im, Image.new('L', im.size, 0), fondu)
r = Image.new('RGBA', im.size, (255, 255, 255, 0)); r.putalpha(im); r.save(sys.argv[1], quality=70, method=6)

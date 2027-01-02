import os;KITS=os.environ['KITS'];SORTIE=os.environ['SORTIE']
import sys
from PIL import Image,ImageDraw,ImageFilter
import glob
a=Image.open(SORTIE+'/coupe.png').convert('RGBA');W,H=a.size;u=H/66;mer=round(40*u)
def deg(st,h):
    im=Image.new('RGB',(1,h));
    for y in range(h):
        t=y/(h-1)
        for (p,c),(q,d) in zip(st,st[1:]):
            if p<=t<=q:f=(t-p)/(q-p);im.putpixel((0,y),tuple(round(c[i]+(d[i]-c[i])*f) for i in range(3)));break
    return im.resize((W,h))
ciel=deg([(0,(74,150,222)),(.5,(140,200,240)),(1,(222,241,250))],mer);eau=deg([(0,(64,178,200)),(.35,(24,110,158)),(.7,(12,62,112)),(1,(8,38,78))],H-mer)
b=Image.new('RGBA',(W,H));b.paste(ciel,(0,0));b.paste(eau,(0,mer));b.alpha_composite(a)
# sous l'eau : la couleur de l'eau recouvre de plus en plus
v=Image.new('L',(1,H-mer))
for y in range(H-mer):v.putpixel((0,y),round(255*(.38+.36*y/(H-mer))))
b.paste(eau,(0,mer),v.resize((W,H-mer)));d=ImageDraw.Draw(b,'RGBA')
def poisson(n,x,z,l,flip=False,al=.85):
    p=Image.open(glob.glob(KITS+f'/fish-pack-0/**/{n}.png',recursive=True)[0]).convert('RGBA');p=p.crop(p.getbbox());w=round(l*u);p=p.resize((w,round(p.height*w/p.width)))
    if flip:p=p.transpose(Image.FLIP_LEFT_RIGHT)
    p.putalpha(p.getchannel('A').point(lambda q:round(q*al)));b.alpha_composite(p,(round((x+10)*u)-w//2,round((40-z)*u)-p.height//2))
if 1:
    for n,x,z,l,f in(('fish_orange',8.2,-4.2,1.5,1),('fish_orange',6.9,-5.2,1.2,1),('fish_blue',-1.6,-7.6,1.6,0),('fish_pink',8.6,-9,1.5,1),('fish_green',-.6,-11.6,1.7,0),('fish_grey',-.4,-18.8,2.2,0)):
        try:poisson(n,x,z,l,bool(f))
        except IndexError:print('absent',n)
d.rectangle([0,mer-max(1,round(.12*u)),W,mer+max(1,round(.12*u))],fill=(255,255,255,190))
b.convert('RGB').save(SORTIE+'/scene.png')

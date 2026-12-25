# Le cadran de la grande horloge (« Wall Clock 3 », CC0) : éclairé de l'intérieur, avec la graduation des minutes.
import numpy as np,math;from PIL import Image,ImageDraw,ImageFont,ImageFilter
O='/atelier/essai5/images/objets/';S='/atelier'
im=Image.open(S+'/rendu/obj5/horloge.png').convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()).resize((1000,1000),Image.LANCZOS)
a=np.asarray(im).astype(np.float32)/255;y,x=np.mgrid[:1000,:1000];r=np.hypot(x-499.5,y-499.5);l=a[...,:3].mean(-1);ref=np.median(l[(r>150)&(r<250)]);t=np.clip((l/ref-.45)/.5,0,1)[...,None]
face=np.array([.05,.08,.2])*(1-t)+np.array([.80,.90,1.])*t;face*=(1.05-.28*(r/450)**2)[...,None];cad=np.array([.34,.40,.68])*np.clip(l[...,None]/.2,.35,1.9)
m=np.clip((452-r)/3,0,1)[...,None];face=np.where((r<138)[...,None],np.array([.80,.90,1.])*1.02,face);c=np.clip(face*m+cad*(1-m),0,1);o=Image.fromarray((np.concatenate([c,a[...,3:]],-1)*255).astype(np.uint8))
g=Image.new('RGBA',(3000,3000));d=ImageDraw.Draw(g);f=ImageFont.truetype(S+'/cinq/pol/fredoka.ttf',96)
for k in range(60):
    s,co_=math.sin(k*math.pi/30),-math.cos(k*math.pi/30);R0,R1=(1262,1340) if k%5==0 else (1300,1340);d.line([1500+s*R0,1500+co_*R0,1500+s*R1,1500+co_*R1],fill=(216,53,127,255) if k%5==0 else (40,56,120,255),width=20 if k%5==0 else 9)
    if k%5==0:d.text((1500+s*820,1500+co_*820),str(k),font=f,fill=(216,53,127,255),anchor='mm')
g=g.resize((1000,1000),Image.LANCZOS);o.alpha_composite(g);d=ImageDraw.Draw(o);o.save(O+'horloge.webp',quality=92)
i=Image.open(O+'aiguille_h.webp').convert('RGBA');al=i.getchannel('A');k=Image.new('RGBA',i.size,(216,53,127,0));k.putalpha(al.filter(ImageFilter.MaxFilter(3)));dd=ImageDraw.Draw(k);dd.ellipse([322,322,378,378],fill=(40,30,80,255));k.save(O+'aiguille_h.webp',quality=94)
q=o.copy();h=i.size;kk=k.resize((667,667),Image.LANCZOS).rotate(-72,Image.BICUBIC);q.alpha_composite(kk,(166,166));q.convert('RGB').resize((600,600)).save(S+'/rendu/horl.png')

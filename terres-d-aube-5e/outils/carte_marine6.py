# La carte marine du chapitre 6 (Cartography Pack de Kenney, CC0, sur parchemin) et ses roses graduées : une par phare, 0° sur la ligne qui joint deux phares.
import numpy as np,math;from PIL import Image,ImageDraw,ImageFont,ImageFilter
S='/atelier';Z=S+'/carto/cartes/z/';O=S+'/essai5/images/objets/';W,H=1640,1110;E=(92,58,30);RO=(168,44,34)
F=lambda t:ImageFont.truetype(S+'/cinq/pol/fredoka.ttf',t);rng=np.random.default_rng(6)
def encre(im,n,x,y,h,c=E,gras=3):
    i=Image.open(Z+f'PNG/Retina/{n}.png').convert('RGBA');k=h/i.height;i=i.resize((round(i.width*k),round(h)),Image.LANCZOS);al=i.getchannel('A').filter(ImageFilter.MaxFilter(gras));o=Image.new('RGBA',i.size,(*c,0));o.putalpha(al);im.alpha_composite(o,(round(x-i.width/2),round(y-h)))
im=Image.open(Z+'Textures/parchmentFolded.png').convert('RGBA').resize((W,H),Image.LANCZOS)
P={'A':(300,980),'B':(1000,980),'C':(1480,820),'D':(1160,130),'E':(1500,130)}
onde=lambda x,a,l,p:a*np.sin(x/l+p)+a*.5*np.sin(x/l*2.7+p*2)
sud=[(x,1010+onde(x,14,70,1)-(0 if x<1120 else 150*min(1,((x-1120)/260))**1.3)) for x in np.linspace(0,W,120)];nord=[(x,104+onde(x,12,60,2)-(60 if x<700 else 60*max(0,1-(x-700)/260))) for x in np.linspace(0,W,120)]
mer=Image.new('RGBA',(W,H));m=ImageDraw.Draw(mer);m.polygon(sud+nord[::-1],fill=(74,150,190,118));im.alpha_composite(mer)
for k,al in((9,120),(20,70),(33,36)): # des lignes de fond le long des côtes
    l=Image.new('RGBA',(W,H));d=ImageDraw.Draw(l);d.line([(x,y-k) for x,y in sud],fill=(*E,al),width=3);d.line([(x,y+k) for x,y in nord],fill=(*E,al),width=3);im.alpha_composite(l)
d=ImageDraw.Draw(im,'RGBA');d.line(sud,fill=(*E,255),width=7);d.line(nord,fill=(*E,255),width=7)
# l'île du Sanctuaire
q=[(1330+70*(1+.12*math.sin(3*a))*math.cos(a),322+46*(1+.1*math.cos(4*a))*math.sin(a)) for a in np.linspace(0,2*math.pi,60)];c=Image.open(Z+'Textures/parchmentFolded.png').convert('RGBA').resize((W,H));k=Image.new('L',(W,H));ImageDraw.Draw(k).polygon(q,fill=255);im.paste(c,(0,0),k);d.line(q+q[:1],fill=(*E,255),width=6);encre(im,'castle',1330,350,74,RO)
for x,y in((160,620),(420,300),(760,220),(900,700),(120,300),(1560,560),(690,820),(470,700),(980,360)):encre(im,'textureWater',x,y,46,(40,110,160))
for n,x,y,h in(('rocks',520,430,60),('rocksA',880,480,54),('ship',210,470,86),('rocksB',1500,440,54)):encre(im,n,x,y,h)
for n,x,y,h in(('houses',560,1092,60),('treePines',150,1096,66),('treePine',780,1090,56),('mill',1180,1086,86),('treePines',1360,1070,74),('houseSmall',1300,960,46),('treePine',1600,980,70),('rocksMountain',1340,86,74),('treePines',1010,72,58),('treePine',1620,86,60)):encre(im,n,x,y,h)
for k,(x,y) in P.items():encre(im,'lighthouse',x,y+18,96,RO,5)
encre(im,'compass',110,170,120);f=F(34);d.text((1330,384),'le Sanctuaire',font=f,fill=(*RO,255),anchor='mm')
al=Image.new('L',(W,H),0);b=[(k*W/60,6+rng.uniform(0,12)) for k in range(60)]+[(W-6-rng.uniform(0,12),k*H/44) for k in range(44)]+[(W-k*W/60,H-6-rng.uniform(0,12)) for k in range(60)]+[(6+rng.uniform(0,12),H-k*H/44) for k in range(44)]
ImageDraw.Draw(al).polygon(b,fill=255);im.putalpha(al.filter(ImageFilter.GaussianBlur(1.2)));im.save(O+'carte_marine6.webp',quality=88)
# les roses : un demi-cercle, gradué depuis la ligne des phares (à droite pour l'une, à gauche pour l'autre)
R=210;f=F(33)
for n,s in(('g',1),('d',-1)):
    r=Image.new('RGBA',(2*R+80,R+60));d=ImageDraw.Draw(r);cx,cy=R+40,R+36;d.pieslice([cx-R,cy-R,cx+R,cy+R],180,360,fill=(255,250,232,150));d.arc([cx-R,cy-R,cx+R,cy+R],180,360,fill=(*E,255),width=5);d.arc([cx-62,cy-62,cx+62,cy+62],180,360,fill=(*E,160),width=3)
    for a in range(0,181,5):
        t=math.radians(a);u,v=s*math.cos(t),-math.sin(t);l=14 if a%10 else 26 if a%30 else 34;d.line([cx+u*R,cy+v*R,cx+u*(R-l),cy+v*(R-l)],fill=(*E,255),width=3 if a%10 else 5)
        if a%30==0 and a%180:d.text((cx+u*(R-60),cy+v*(R-60)),str(a),font=f,fill=(*E,255),anchor='mm')
    d.line([cx-R,cy,cx+R,cy],fill=(*E,200),width=3);r.save(O+f'rose6_{n}.webp',quality=90)
print(r.size)

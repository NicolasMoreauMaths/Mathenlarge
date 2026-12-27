# Les deux cartes du chapitre 2, dessinées avec le Cartography Pack de Kenney (CC0) sur du parchemin : le Bourg-Aurore de Céleste, le quartier −12 de Naël. Même repère (une graduation = 4 mètres, origine = l'arbre de la place), donc tout se superpose.
import numpy as np;from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageOps
S='/atelier';Z=S+'/carto/cartes/z/';O=S+'/essai5/images/objets/';U=106;X0,X1,Y0,Y1=-6,8,-4,5;MG=78
W,H=(X1-X0)*U+2*MG,(Y1-Y0)*U+2*MG;px=lambda x,y:(MG+(x-X0)*U,MG+(Y1-y)*U)
ico=lambda n:Image.open(Z+f'PNG/Retina/{n}.png').convert('RGBA')
def teinte(im,c,gras=5): # encre d'une seule couleur, un trait plus gras
    al=im.getchannel('A').filter(ImageFilter.MaxFilter(gras)) if gras else im.getchannel('A');o=Image.new('RGBA',im.size,tuple(c)+(0,));o.putalpha(al);return o
def poser(im,n,x,y,h,c,larg=None):
    i=ico(n);k=h*U/i.height;i=i.resize((max(1,round(i.width*k)),max(1,round(i.height*k))),Image.LANCZOS);i=teinte(i,c,3);cx,cy=px(x,y);im.alpha_composite(i,(round(cx-i.width/2),round(cy-i.height/2)))
F=lambda t:ImageFont.truetype(S+'/cinq/pol/fredoka.ttf',t)
def fond(sombre):
    p=Image.open(Z+'Textures/parchmentFolded.png').convert('RGB');p=p.resize((W,H),Image.LANCZOS);a=np.asarray(p).astype(np.float32)/255
    if sombre:l=a.mean(-1,keepdims=True);l=(l-l.min())/(np.ptp(l)+1e-6);a=np.array([.07,.10,.25])*(1-l)+np.array([.15,.21,.46])*l
    return Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).convert('RGBA')
def cote(y):return (24.6+.05*y*4+1.5*np.sin(y*4/27*2*np.pi+.4)+.8*np.sin(y*4/11.3*2*np.pi+2))/4*.35+6*.65-.05
def carte(n):
    s=n=='nael';im=fond(s);E=(150,200,255) if s else (92,58,30);E2=(255,120,205) if s else (190,72,52);d=ImageDraw.Draw(im,'RGBA')
    # la mer (ou ce qu'il en reste)
    P=[px(6,y) for y in np.linspace(Y1+.2,Y0-.2,40)];Q=P+[px(X1+.35,Y0-.2),px(X1+.35,Y1+.2)];mer=Image.new('RGBA',(W,H));m=ImageDraw.Draw(mer);m.polygon(Q,fill=(60,40,110,120) if s else (74,150,190,120));im.alpha_composite(mer)
    vag=ico('textureWater');
    rng=np.random.default_rng(4)
    if not s:
        for x,y in((6.8,3.6),(7.5,2.4),(6.9,.9),(7.6,-2.5),(6.8,-3.4),(7.6,4.4)):poser(im,'textureWater',x,y,.5,(40,110,160))
    else:
        for x,y,q in((7.1,3.6,'skull'),(7.4,1.0,'rocksB'),(6.8,-3.2,'rocksA'),(7.5,-2.6,'rocks')):poser(im,q,x,y,.5,(120,110,190))
    d=ImageDraw.Draw(im,'RGBA');d.line(P,fill=(*E,255),width=7)
    # quadrillage, axes, graduations
    for x in range(X0,X1+1):d.line([px(x,Y0),px(x,Y1)],fill=(*E,70),width=2)
    for y in range(Y0,Y1+1):d.line([px(X0,y),px(X1,y)],fill=(*E,70),width=2)
    A=(255,255,255,235) if s else (120,30,24,255)
    d.line([px(X0-.25,0),px(X1+.3,0)],fill=A,width=6);d.line([px(0,Y0-.25),px(0,Y1+.3)],fill=A,width=6)
    for b,(u,v) in((px(X1+.3,0),(-1,0)),(px(0,Y1+.3),(0,1))):d.polygon([(b[0]+(8 if u else 0),b[1]-(8 if v else 0)),(b[0]+(-18 if u else -11),b[1]+(18 if v else -11)),(b[0]+(-18 if u else 11),b[1]+(18 if v else 11))],fill=A)
    f=F(30)
    for x in range(X0,X1+1):
        if x:d.line([px(x,-.08),px(x,.08)],fill=A,width=5);d.text((px(x,0)[0],px(x,0)[1]+12),str(x).replace('-','−'),font=f,fill=A,anchor='mt')
    for y in range(Y0,Y1+1):
        if y:d.line([px(-.08,y),px(.08,y)],fill=A,width=5);d.text((px(0,y)[0]-14,px(0,y)[1]),str(y).replace('-','−'),font=f,fill=A,anchor='rm')
    d.text((px(0,0)[0]-12,px(0,0)[1]+10),'0',font=f,fill=A,anchor='rt')
    # ce que chacun a dessiné
    if s:L=[('treePineLarge',0,.05,1.25,(150,255,225))] # sur la carte de Naël, seulement l'arbre : le reste se dit à la radio
    else:
        L=[('treePineLarge',0,.05,1.25,(196,44,34))]
        for x,y in((-5.4,4.2),(-5,3.2),(-3.4,4.5),(-5.5,-.9),(-5.3,-3.2),(-2.4,-3.5),(-.9,-3.3),(1.3,-3.6),(4.7,-3.4),(5.2,-1.4),(5.3,4.4),(3.3,4.6),(1.2,4.4),(-1.2,4.3),(-2.6,-1.3),(1.6,1.4)):L.append((['treePineLarge','treePineTall','bush','treePine'][int(rng.integers(4))],x,y,.62,(112,120,58)))
    for q,x,y,h,c in L:poser(im,q,x,y,h,c)
    poser(im,'compass',X0+.55,Y1-.45 if s else Y0+.45,.9,E)
    # bords usés
    al=Image.new('L',(W,H),0);b=ImageDraw.Draw(al);r=np.random.default_rng(7 if s else 2);bord=[]
    for k in range(60):bord.append((k*W/60,6+r.uniform(0,12)))
    for k in range(44):bord.append((W-6-r.uniform(0,12),k*H/44))
    for k in range(60):bord.append((W-k*W/60,H-6-r.uniform(0,12)))
    for k in range(44):bord.append((6+r.uniform(0,12),H-k*H/44))
    b.polygon(bord,fill=255);im.putalpha(al.filter(ImageFilter.GaussianBlur(1.2)));im.save(O+f'carte_{n}.webp',quality=88);print(n,im.size)
carte('celeste');carte('nael')
# les lieux que l'on pose : une encre pour Céleste, une pour Naël
for q,f in(('tour','towerWatch'),('maison','houseChimney'),('ferme','stable'),('chaumiere','houseSmall'),('ponton','dock'),('grange','house'),('atelier','houseTall'),('jeux','tent'),('ecran','watchtower'),('ruine','ruins'),('conteneur','ship'),('point','elementCross'),('arbre','treePineLarge')):
    i=ico(f);i.thumbnail((190,150),Image.LANCZOS)
    for n,c in(('c',(92,58,30)),('n',(70,190,255))):teinte(i,c).save(O+f'encre_{q}_{n}.webp',quality=90)

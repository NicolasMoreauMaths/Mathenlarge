# Le lieu, sa grille de marche et des repères en mètres.  python voir_plan.py <lieu> [x0 y0 x1 y1]
import json,sys;from PIL import Image,ImageDraw
S='/atelier/';n=sys.argv[1];C=json.load(open(S+f'essai5/contenu/lieux/{n}.json'));K=C['carte']['cadre'];P=C['plan'];im=Image.open(S+f'rendu/vue5_{n}_aube.png').convert('RGB');z=im.width/(K['est']-K['ouest'])
B=[float(v) for v in sys.argv[2:6]] or [K['ouest'],K['sud'],K['est'],K['nord']];f=min(1500/((B[2]-B[0])),1000/((B[3]-B[1])*.707))/z
q=2**-.5;X=lambda x:(x-K['ouest'])*z;Y=lambda y:im.height-(y-K['sud'])*z*q;im=im.crop((X(B[0]),Y(B[3]),X(B[2]),Y(B[1])));im=im.resize((round(im.width*f),round(im.height*f)));z*=f;X=lambda x:(x-B[0])*z;Y=lambda y:im.height-(y-B[1])*z*q
o=Image.new('RGBA',im.size,(0,0,0,0));w=ImageDraw.Draw(o);p=P['pas']
for j,l in enumerate(P['grille']):
    for i,c in enumerate(l):
        x,y=K['ouest']+i*p,K['sud']+j*p
        if c!='1' and B[0]<=x<B[2] and B[1]<=y<B[3]:w.rectangle((X(x),Y(y+p),X(x+p),Y(y)),fill=(255,40,40,70))
for v in range(-40,41,2):
    if B[0]<=v<=B[2]:w.line((X(v),0,X(v),im.height),fill=(255,255,255,90 if v%10 else 200));w.text((X(v)+2,2),str(v),fill=(255,255,0,255))
    if B[1]<=v<=B[3]:w.line((0,Y(v),im.width,Y(v)),fill=(255,255,255,90 if v%10 else 200));w.text((2,Y(v)+1),str(v),fill=(255,255,0,255))
im.paste(o,(0,0),o);im.save(S+'rendu/v.jpg',quality=82)

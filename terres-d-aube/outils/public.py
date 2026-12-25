# Le public : une seule petite planche avec chaque habitant de face, tourné vers la droite (_1) et vers la gauche (_7), pour ne pas charger cinquante grandes planches.  python public.py
import json;from PIL import Image
S=__import__('os').environ['ATELIER']+'/jeu/';D=json.load(open(S+'persos/persos.json'));L=[]
for n,v in D.items():
    if not isinstance(v,dict) or v.get('echelle')==1 or n.startswith('heros'):continue
    G=v['gestes'];g=G.get('Idle') or next(iter(G.values()));I=Image.open(S+f'persos/{n}.webp').convert('RGBA')
    for d in(0,1,7):x,y,w,h,ox,oy=(g['images'].get(str(d)) or g['images']['0'])[0];L.append((n+(f'_{d}' if d else ''),I.crop((x,y,x+w,y+h)),ox,oy))
L.sort(key=lambda a:-a[1].height);W=2048;x=y=h=0;P={}
pos=[]
for n,i,ox,oy in L:
    if x+i.width+2>W:x=0;y+=h;h=0
    pos.append((x+1,y+1));x+=i.width+2;h=max(h,i.height+2)
im=Image.new('RGBA',(W,y+h))
for (n,i,ox,oy),(a,b) in zip(L,pos):im.paste(i,(a,b));P[n]=[a,b,i.width,i.height,ox,oy]
im.save(S+'persos/public.webp',quality=90,method=6);json.dump({"_lisez-moi":"Fabriqué par outils/public.py : [x, y, largeur, hauteur, décalage x, décalage y depuis les pieds].",**P},open(S+'persos/public.json','w'),ensure_ascii=False);print(im.size,len(P))

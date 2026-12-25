import json,sys
C=json.load(open('/atelier/essai5/contenu/lieux/%s.json'%sys.argv[1]));P=C['plan'];K=C['carte']['cadre']
for a in sys.argv[2:]:
    x,y=map(float,a.split(','));G=P['grille'];p=P['pas'];f=lambda x,y:G[int((y-K['sud'])/p)][int((x-K['ouest'])/p)]=='1'
    if f(x,y):print(a,'libre');continue
    b=min(((i*i+j*j,x+i*p,y+j*p) for i in range(-12,13) for j in range(-12,13) if f(x+i*p,y+j*p)),default=None);print(a,'BLOQUE ->',b and [round(v,2) for v in b[1:]])

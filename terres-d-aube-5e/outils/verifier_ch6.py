# Vérifie le chapitre 6 : portraits et images présents, scènes, objectifs et notes appelés, et tous les calculs des épreuves.
import json,re,sys,os,itertools,math
B=(sys.argv[1] if len(sys.argv)>1 else '/atelier/essai5')+'/';D=B+'contenu/';C=json.load(open(D+'chapitre6.json'));P=json.load(open(D+'partie.json'));E=[]
def ok(c,*m):
    if not c:E.append(m)
n=0
for k,s in [*C['scenes'].items(),*[(k,x) for k,Q in C['causeries'].items() for x in Q]]:
    for l in s:
        if not(isinstance(l,list) and len(l)>1):continue
        n+=1;q=l[0].split(':')
        if q[0] in('','heros','ancien'):continue
        ok(q[0] in P['noms'] or q[0] in('celeste','nael'),'nom',k,q)
        if len(q)>1:ok(os.path.exists(B+f'portraits/{q[0]}_{q[1]}.webp'),'portrait',k,q)
        ok('_' not in l[1],'texte',k,l)
print(n,'répliques')
J=open(B+'moteur/chapitre6.js').read()
for s in set(re.findall(r"scene\('(\w+)'",J))|set(re.findall(r"scenes\.(\w+)",J)):ok(s in C['scenes'],'scène',s)
print('scènes jamais jouées :',[s for s in C['scenes'] if "'"+s+"'" not in J and 'scenes.'+s not in J])
for o in set(re.findall(r"\bO\.(\w+)",J)):ok(o in C['objectifs'],'objectif',o)
for o in set(re.findall(r"\bA\.(\w+)",J)):ok(o in C['agir'],'agir',o)
for o in set(re.findall(r"note\('(\w+)'",J)):ok(o in C['notes'],'note',o)
for f in os.listdir(B+'moteur'):
    if f in('point.js','poutres.js','rails.js','oreilles.js','paroles.js','miroirs.js','plaque.js','cadran.js','veillee.js','chapitre6.js'):
        for i in set(re.findall(r"images/[\w/]+\.(?:webp|svg)",open(B+'moteur/'+f).read())):ok(os.path.exists(B+i),'image',f,i)
for l in('navire6','ile6','sommet6'):
    ok(l in P['entrees'] and l in P['lieux'] and l in P['musiques'],'lieu',l);V=json.load(open(D+f'vie/{l}.json'))
    for g in V['gens']+V['betes']:
        if g.get('parle'):ok(g['parle'] in C['causeries'],'causerie',l,g['parle'])
cas=0
# --- le point : la somme des angles d'un triangle ; le bateau tombe sur la carte ---
PH={'A':[300,980],'B':[1000,980],'C':[1480,820],'D':[1160,130],'E':[1500,130]};W,H=1640,1110
for m in C['point']['manches']:
    p,q=PH[m['phares'][0]],PH[m['phares'][1]];base=math.atan2(q[1]-p[1],q[0]-p[0]);d=math.hypot(q[0]-p[0],q[1]-p[1]);s=1 if p[1]<500 else -1;vus=set()
    for K in m['cas']:
        cas+=1;a,b=K['a'],K['b'];ok(a%5==0 and b%5==0 and 5<=a<=175 and 5<=b<=175,'point pas',K);ok(a+b<180,'point parallèles',K)
        if 'c' in K:ok(a+b+K['c']==180,'point somme',K)
        if 't2' in K:ok(K['t2']==a+b and a==b,'point isocèle',K)
        t,u=math.radians(a),math.radians(b);k=d*math.sin(u)/math.sin(t+u);x,y=p[0]+math.cos(base+s*t)*k,p[1]+math.sin(base+s*t)*k
        ok(60<x<W-60 and 60<y<H-60,'point hors carte',K,round(x),round(y));ok((a,b) not in vus,'point doublon',K);vus.add((a,b))
        if m['dit'][0] and m['dit'][1]:ok(a!=b,'point trop facile',K)
# --- le ponton : l'inégalité triangulaire ---
from importlib import import_module
T=[(13,16),(5,10)]
m=C['poutres']['manches'][0];Wd=T[0][1]-T[0][0]
for K in m['cas']:
    cas+=1;L=K['poutres'];bons=[(a,b) for a,b in itertools.combinations(L,2) if a+b>Wd and abs(a-b)<Wd];courts=[(a,b) for a,b in itertools.combinations(L,2) if a+b<=Wd];longs=[(a,b) for a,b in itertools.combinations(L,2) if abs(a-b)>=Wd]
    ok(len(bons)>=1,'poutres aucune',K);ok(len(courts)>=1,'poutres sans piège court',K);ok(len(longs)>=1,'poutres sans piège long',K);ok(len(set(L))==len(L),'poutres doublon',K)
m=C['poutres']['manches'][1];Wd=T[1][1]-T[1][0]
for K in m['cas']:
    cas+=1;f=K['fixe'];b=Wd-f+1;ok(0<f<Wd,'scie fixe',K);ok(1<=b<=m['long'],'scie longueur',K);ok(f+b>Wd and abs(f-b)<Wd,'scie triangle',K);ok(f+(b-1)==Wd,'scie plus court',K)
# --- les rails : angles correspondants, alternes-internes ; le rail droit doit revenir à 0 ---
for m in C['rails']['manches']:
    ok(m['gauche'] in('hd','hg','bg','bd') and m['droite'] in('hd','hg','bg','bd'),'rails coin',m['gauche'],m['droite'])
    for t in m['cas']:
        cas+=1;coin=lambda c,r:{'hd':[t,90+r],'hg':[90+r,180+t],'bg':[180+t,270+r],'bd':[-90+r,t]}[c];connu=abs(coin(m['gauche'],0)[1]-coin(m['gauche'],0)[0]);juste=abs(coin(m['droite'],0)[1]-coin(m['droite'],0)[0])
        ok(0<connu<180 and 0<juste<180,'rails angle',t);ok(juste in(connu,180-connu),'rails égaux ou supplémentaires',t,connu,juste);ok(connu!=90,'rails droit',t)
        for a in range(-24,25):
            if a:ok(abs(coin(m['droite'],a)[1]-coin(m['droite'],a)[0])!=juste,'rails deux réponses',t,a)
# --- les oreilles : médiatrice, compas, cercle circonscrit ---
O=C['oreilles'];fr=lambda v:round(v*10)/10;dist=lambda a,b:math.hypot(a[0]-b[0],a[1]-b[1])
for a,b in O['chercher']['cas']:
    cas+=1;mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2;u=(-(b[1]-a[1]),b[0]-a[0]);k=math.hypot(*u);pts=[(mx+u[0]/k*t,my+u[1]/k*t) for t in(-2,0,2)]
    for p in pts:ok(abs(p[0])<=5 and abs(p[1])<=4.6,'chercher hors zone',a,b,p)
for a,b in O['compas']['cas']:
    cas+=1;d=dist(a,b);ok(abs(d-round(d))<1e-9,'compas distance entière',a,b,d);bons=[r/2 for r in range(2,13) if r/2>d/2];ok(len(bons)>=2,'compas',d);ok(1.5<=d/2,'compas trop facile',d)
for K in O['trois']['cas']:
    cas+=1;(ax,ay),(bx,by),(cx,cy)=K;dd=2*(ax*(by-cy)+bx*(cy-ay)+cx*(ay-by));ok(abs(dd)>4,'trois alignés',K);A,B_,Cc=ax*ax+ay*ay,bx*bx+by*by,cx*cx+cy*cy;c=((A*(by-cy)+B_*(cy-ay)+Cc*(ay-by))/dd,(A*(cx-bx)+B_*(ax-cx)+Cc*(bx-ax))/dd)
    ok(abs(c[0])<4.5 and abs(c[1])<4,'trois centre hors zone',K,c);R=[dist(c,p) for p in K];ok(max(R)-min(R)<1e-9,'trois rayon',K);ok(all(dist(c,p)>1.2 for p in K),'trois trop près',K)
# --- les paroles : une seule façon de revenir à 0, sans sortir de la ligne ---
for m in C['paroles']['manches']:
    ok(len(m['phrases'])==len(m['cas'][0]['v']),'paroles phrases',len(m['phrases']))
    for K in m['cas']:
        cas+=1;V=K['v'];N=m['n']
        if 'dites' in K:
            ok(len(m['dites'])==len(K['dites']),'paroles dites');dep=sum(K['dites']);sol=[(j,k) for j in range(len(K['dites'])) for k in range(len(V)) if dep-K['dites'][j]+V[k]==0];ok(len(sol)==1,'paroles retirer',K,sol);ok(abs(dep)<=12,'paroles ligne',K)
            ok(all(dep+v!=0 for v in V),'paroles sans retirer',K)
            for j in range(len(K['dites'])):ok(abs(dep-K['dites'][j])<=12,'paroles ligne',K)
        else:
            dep=K['depart'];sol=[c for c in itertools.combinations(range(len(V)),N) if dep+sum(V[i] for i in c)==0];ok(len(sol)==1,'paroles',K,sol);ok(abs(dep)<=12,'paroles ligne',K)
            for c in itertools.permutations(range(len(V)),N):
                s=dep
                for i in c:s+=V[i];ok(abs(s)<=12.4+8,'paroles loin',K)
            if N==1:ok(-dep in V and dep<0,'paroles opposé',K)
# --- les miroirs : l'angle entre le miroir et le rayon ---
for i,m in enumerate(C['miroirs']['manches']):
    for K in m['cas']:
        cas+=1
        for g in K['g']:ok((180-g)%2==0 and 10<=(180-g)//2<=80,'miroir',K)
        if 'a' in K:ok(K['g'][0]==K['b'] and K['g'][1]==180-K['a']-K['b'],'miroirs triangle',K)
# --- le cadran : de combien, et dans quel sens ---
for m in C['cadran']['manches']:
    for d in m['departs']:
        cas+=1;e=m['but']-d;ok(d<0<m['but'],'cadran signes',d);ok(0<abs(e)<=99 and abs(m['but'])<=30 and abs(d)<=30,'cadran',d);ok(abs(m['but'])-abs(d)!=e,'cadran piège',d)
ok(C['fin']['nombre']==0,'fin')
# --- les erreurs classiques reconnues : jamais égales à la bonne réponse, et chaque phrase existe ---
m=C['point']['manches'][0];ok('echange' in m and all(K['a']!=K['b'] for K in m['cas']),'point : « echange » absent, ou deux angles égaux')
for m in C['rails']['manches']:
    for t in m['cas']:
        connu=round(abs(coin(m['gauche'],0)[1]-coin(m['gauche'],0)[0]));juste=round(abs(coin(m['droite'],0)[1]-coin(m['droite'],0)[0]))
        if m.get('egaux'):
            ok(juste!=connu,'rails : « egaux » sur une manche où les angles sont égaux',t)
            # en butée (24° de travers), du côté de l'angle connu : on est plus près de l'angle connu que du bon, et de l'autre côté, non
            mes=lambda a:round(abs(coin(m['droite'],a)[1]-coin(m['droite'],a)[0]));pres=[a for a in(-24,24) if abs(mes(a)-connu)<abs(juste-connu)];ok(len(pres)==1,'rails : la butée ne dit pas de quel côté on cherchait',t,pres)
ok(C['rails']['manches'][2].get('egaux'),'rails : « egaux » absent de la troisième manche')
ok('une' in O['trois'],'oreilles : « une » absent')
for m in C['cadran']['manches']:
    ok('arrivee' in m and 'moitie' in m and 'zero' in m and 'sens' in m,'cadran : phrase d\'erreur absente')
    for d in m['departs']:ok(m['but']-d not in(abs(m['but']),abs(d),abs(abs(m['but'])-abs(d))),'cadran : une erreur classique donne le bon nombre de crans',d)
print(cas,'cas vérifiés')
for e in E:print('ERREUR',*e)
print('TOUT EST JUSTE' if not E else f'{len(E)} erreurs')

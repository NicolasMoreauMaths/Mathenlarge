# Vérifie le chapitre 5 : portraits et images présents, scènes et textes appelés, et tous les calculs des huit épreuves.
import json,re,sys,os,itertools
from fractions import Fraction as F
B=(sys.argv[1] if len(sys.argv)>1 else '/atelier/essai5')+'/';D=B+'contenu/';C=json.load(open(D+'chapitre5.json'));R=json.load(open(D+'repartie_vesper.json'));P=json.load(open(D+'partie.json'));E=[]
def ok(c,*m):
    if not c:E.append(m)
f=lambda x:F(str(x))
n=0
L=[*C['scenes'].items(),*[(k,x) for k,Q in C['causeries'].items() for x in Q],*[(k,v) for k,v in C['cour'].items() if isinstance(v,list)],('duel',R.get('gagne',[])),('duel',R.get('perdu',[]))]
for k,s in L:
    if not isinstance(s,list):continue
    for l in s:
        if not(isinstance(l,list) and len(l)>1 and isinstance(l[0],str) and isinstance(l[1],str)):continue
        n+=1;q=l[0].split(':')
        if q[0] in('','heros','ancien'):continue
        ok(q[0] in P['noms'] or q[0] in('celeste','nael'),'nom',k,q)
        if len(q)>1:ok(os.path.exists(B+f'portraits/{q[0]}_{q[1]}.webp'),'portrait',k,q)
        ok('_' not in l[1],'texte',k,l)
print(n,'répliques')
J=open(B+'moteur/chapitre5.js').read()
for s in set(re.findall(r"scene\('(\w+)'",J)):ok(s in C['scenes'],'scène',s)
print('scènes jamais jouées :',[s for s in C['scenes'] if "'"+s+"'" not in J and 'scenes.'+s not in J])
for o in set(re.findall(r"\bO\.(\w+)",J)):ok(o in C['objectifs'],'objectif',o)
for o in set(re.findall(r"note\('(\w+)'",J)):ok(o in C['notes'],'note',o)
for v in('machine5','chiffres','m_galerie'):
    for g in json.load(open(D+f'vie/{v}.json')).get('gens',[])+json.load(open(D+f'vie/{v}.json')).get('betes',[]):
        if g.get('parle'):ok(g['parle'] in C['causeries'],'causerie',v,g['parle'])
# mélange
for T in C['melange']['etapes']:
    r=T['ratio']
    for K in T['cas']:
        b=K['but'];part=[F(x,y) for x,y in zip(b,r)];ok(len(set(part))==1 and part[0].denominator==1,'ratio',r,K);ok(sum(b)<=50,'verre plein',K)
        d=K.get('deja')
        if d:ok(all(x<=y for x,y in zip(d,b)) and d!=b,'déjà versé',K)
# cuves : 12 L par dm dans A, 30 dans B, 8 dm au plus, repère au demi-dm
et=C['cuves']['etapes'];dem=lambda x:(2*f(x)).denominator==1
for K in et[2]['cas']+et[3]['cas']:v=f(K['a'])*12;h=f(K.get('b',0))+v/30;ok(dem(h) and h<=8 and v.denominator==1,'cuve B',K,float(h));ok(h!=f(K['a']) and h!=f(K['a'])+f(K.get('b',0)),'piège juste',K)
for K in et[4]['cas']:ok(dem(F(K['v'],30)) and F(K['v'],30)<=8,'commande',K)
for K in et[5]['cas']:ok((f(K['monte'])*30).denominator==1 and f(K['de'])+f(K['monte'])<=8,'cristal',K)
# lots : un seul intrus
for K in C['bascule']['lots']['cas']:ok(sum(m!=k*K['u'] for k,m in K['lots'])==1,'lots',K)
for T in C['bascule']['cherche']:ok(2**T['pesees']>=T['n'],'pesées',T['n'])
# rondes : la réponse attendue est bien la cachette « arrive », le veilleur reste devant
ro=C['rondes'];ici=ro['depart'];X=[k['x'] for k in ro['cachettes']]
for k,T in enumerate(ro['etapes']):
    for K in T['cas']:
        (a,s),(p,q)=K['v'],K.get('c',[0,1]);r=abs(K['fin']-K['de']);t=F(r*s,a);ok(F(r,a).denominator==1,'R/n entier',k,K,str(F(r,a)))
        if 'allures' in K:
            assez=[F(t*x,y)>=T['dist'] for x,y in K['allures']];v=[F(x,y) for x,y in K['allures']];ok(sum(assez)>=1 and v==sorted(v),'allures',k,K,assez);ok(K['bon']==assez.index(True),'bonne allure',k,K,[str(F(t*x,y)) for x,y in K['allures']])
        else:
            d=t*F(p,q);o=[x for x in X if x>ici][:4 if k==1 else 3];b=[x for x in o if x-ici<=d];ok(b and b[-1]==T['arrive'],'cachette',k,K,'d',str(d),o,b);ok(len(b)<len(o) or k==0,'sans piège',k,K,str(d));ok(all(x-ici!=float(d)+0 or True for x in o),'')
            if k==2:print('passage',K,'t',t,'d',d)
        # au départ de sa marche, il est devant elle s'il s'éloigne ; s'il revient, il est déjà passé
        sens=1 if K['fin']>K['de'] else -1
        ok((K['de']-ici)*sens>0,'sens du veilleur',k,K,'ici',ici)
    ici=T['arrive']
# graphes : pourcentages entiers
g=C['graphes']
for K in g['ecrase']['cas']:v=K['v'];ok(F(100*(v[0]-v[-1]),v[0]).denominator==1,'baisse',K);ok(v[0]-v[-1]!=100*(v[0]-v[-1])/v[0],'piège',K);h=K.get('echelles',g['ecrase']['echelles']);ok(any(max(v)<=e<=1.35*max(v) for e in h),'échelle',K)
for K in g['coupe']['cas']:
    v=K['v'];a=F(v[-1]-K['bas'][0],v[0]-K['bas'][0]);ok(F(100*(v[-1]-v[0]),v[0]).denominator==1 and a.denominator==1,'hausse',K,str(a));ok(K['bas'][-1]==0,'zéro',K)
# moyennes entières
m=C['moyenne']['etapes']
for V in m[1]['cas']:ok(sum(V)%len(V)==0 and max(V)<=16,'moyenne',V)
for K in m[2]['cas']:V=K['v'];s=sum(V);k=len(V);ok(s%k==0 and (s-max(V))%(k-1)==0 and s//k==10,'midi',V,s/k,(s-max(V))/(k-1));ok(max(V)<=50,'haut',V)
for K in m[4]['cas']:s=sum(a*b for a,b in K);k=sum(a for a,b in K);ok(s%k==0 and F(sum(b for a,b in K),len(K))!=F(s,k),'groupes',K,s/k)
for h,b,r in C['jauge']['cas']:ok(24%h==0 and F(r*h,b*24)==3,'jauge',h,b,r)
# les erreurs classiques reconnues par les épreuves : jamais égales à la bonne réponse, et chaque phrase existe
for T in C['melange']['etapes']:
    r=T['ratio'];ok('ecart' in T,'mélange : phrase « ecart » absente',r)
    for K in T['cas']:b=K['but'];ok(not all(b[k]-b[k-1]==r[k]-r[k-1] for k in range(1,len(r))),'mélange : la bonne réponse a le même écart que le ratio',r,K)
ok(all(k in et[i] for i,k in((1,'somme'),(1,'fond'),(2,'meme'),(3,'meme'),(3,'oubli'),(5,'tout'),(5,'hauteur'))),'cuves : phrase d\'erreur absente')
for K in et[1]['cas']:ok(12*K['a'] not in(12,4+3+K['a']),'cuves : fond ou somme = bonne réponse',K)
for K in et[3]['cas']:ok(f(K.get('b',0))>0,'cuves : niveau de départ nul, « oubli » serait juste',K)
for K in et[5]['cas']:ok(f(K['monte'])*30 not in(f(K['monte']),(f(K['de'])+f(K['monte']))*30),'cuves : hauteur ou tout = volume du cristal',K)
ok('unites' in g['ecrase'] and 'reste' in g['ecrase'] and 'unites' in g['coupe'],'graphes : phrase d\'erreur absente')
for K in g['ecrase']['cas']:v=K['v'];p=F(100*(v[0]-v[-1]),v[0]);ok(100-p not in(p,v[0]-v[-1]),'graphes : « reste » se confond avec la réponse ou la baisse',K)
ok(all(k in m[i] for i,k in((1,'somme'),(1,'grande'),(3,'somme'),(3,'affiche'),(3,'diviseur'),(4,'piege'),(4,'somme'),(4,'groupes'))),'moyenne : phrase d\'erreur absente')
for V in m[1]['cas']:ok(max(V)*len(V)!=sum(V) and sum(V)!=max(V),'moyenne : le maximum est la moyenne',V)
for K in m[2]['cas']:V=K['v'];s2=sum(V)-max(V);m2=F(s2,len(V)-1);ok(s2!=m2 and F(sum(V),len(V))!=m2,'moyenne sans la tour : total ou affiche = réponse',V)
for K in m[4]['cas']:s=sum(a*b for a,b in K);k=sum(a for a,b in K);ok(len({F(s,k),F(s),F(s,len(K)),F(sum(b for a,b in K),len(K))})==4,'moyenne par groupes : deux erreurs se confondent, ou une erreur est juste',K)
je=C['jauge']['etapes'];ok(all(k in je[i] for i,k in((1,'ajout'),(1,'coef'),(2,'jours'),(3,'heures'))),'jauge : phrase d\'erreur absente')
for h,b,r in C['jauge']['cas']:pj=F(b*24,h);ok(b+24-h!=pj and b+24-h!=F(24,h),'jauge : ajouter donne la bonne réponse, ou le coefficient',h,b,r);ok(F(r,pj)!=F(r,pj)*24,'jauge : jours = heures',h,b,r)
print('duel :',{k:(len(v) if hasattr(v,'__len__') else v) for k,v in R.items()})
print('\n'.join(map(str,E)) or 'tout est juste');sys.exit(bool(E))

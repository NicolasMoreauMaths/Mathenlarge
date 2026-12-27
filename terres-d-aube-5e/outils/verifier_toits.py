# Vérifie tous les tirages des épreuves des toits (contenu/toits5.json) : chaque question a une réponse, et c'est la bonne.
import json,itertools,re;from fractions import Fraction as Fr
D=json.load(open('/atelier/essai5/contenu/toits5.json'));err=0;n=0
def faux(*a):
    global err;err+=1;print('ERREUR',*a)
F=lambda q:Fr(q[0],q[1])
# 1. le plateau : on peut faire 1, et les douzièmes suffisent
for c in D['monte']['equilibre']['cas']:
    n+=1;S=[F(q) for q in c['sacs']];ok=[k for r in range(1,len(S)+1) for k in itertools.combinations(range(len(S)),r) if F(c['n'])+sum(S[i] for i in k)==1]
    if not ok:faux('plateau sans solution',c)
    if any((q*12).denominator!=1 for q in S+[F(c['n'])]):faux('pas des douzièmes',c)
# 2. le palier : un découpage commun existe avec les facteurs offerts (1, 2, 3, 4, 6)
K=(1,2,3,4,6)
for a,b in D['monte']['palier']['cas']:
    n+=1
    if not any(a[1]*i==b[1]*j for i in K for j in K):faux('palier sans découpage commun',a,b)
    for i in K:
        for j in K:
            if a[1]*i==b[1]*j and str(a[1]*i) not in D['monte']['palier']['noms']:faux('nom manquant',a[1]*i)
        if str(a[1]*i) not in D['monte']['palier']['noms'] or str(b[1]*i) not in D['monte']['palier']['noms']:faux('nom manquant',a[1]*i,b[1]*i)
# 3. le sac qui manque : une seule bonne étiquette, écrite au plus simple
for c in D['monte']['manque']['cas']:
    n+=1;m=1-F(c['a'])-F(c['b']);bons=[q for q in c['choix'] if F(q)==m]
    if len(bons)!=1 or bons[0]!=[m.numerator,m.denominator]:faux('sac manquant',c,m)
    if any(Fr(q[0],q[1]).denominator!=q[1] for q in c['choix']):faux('étiquette non simplifiée',c)
    if len({tuple(q) for q in c['choix']})!=len(c['choix']):faux('doublon',c)
if [tuple(map(tuple,(c['a'],c['b']))) for c in D['monte']['manque']['cas']]!=[tuple(map(tuple,q)) for q in D['monte']['palier']['cas']]:faux('le sac manquant ne suit pas le palier')
# 3 bis. les erreurs classiques reconnues : jamais égales à la bonne réponse, et chaque phrase existe
G=D['monte']['palier'];K=[1,2,3,4,6]
if not all(k in G for k in('sacs','entier','cases')):faux('palier : phrase d\'erreur absente')
for a,b in G['cas']:
    for i in K:
        for j in K:
            if a[1]*i==b[1]*j and a[0]*i+b[0]*j in(2,a[1]*i,2*a[1]*i):faux('palier : une erreur classique donne le bon compte',a,b,i,j)
G=D['monte']['manque']
if not all(k in G for k in('somme','bas')):faux('sac manquant : phrase d\'erreur absente')
vus=0
for c in G['cas']:
    m=1-F(c['a'])-F(c['b']);s=F(c['a'])+F(c['b']);bas=Fr(c['a'][0]+c['b'][0],c['a'][1]+c['b'][1])
    if m in(s,bas,1-bas):faux('sac manquant : une erreur classique donne le bon sac',c)
    vus+=sum(F(q) in(s,bas,1-bas) for q in c['choix'])
    if not any(F(q)==s for q in c['choix']):faux('sac manquant : la somme n\'est pas proposée',c)
    if str(c['a'][1]) not in D['monte']['palier']['noms'] or str(c['b'][1]) not in D['monte']['palier']['noms']:faux('sac manquant : nom de morceau absent',c)
print(' sacs qui portent une erreur classique :',vus)
G=D['panneaux']['para']
if not all(k in G for k in('tour','somme')):faux('panneau penché : phrase d\'erreur absente')
for b,h,d in G['cas']:
    if b*h in(2*(b+h),b+h):faux('panneau penché : le périmètre ou la somme vaut l\'aire',b,h)
for b,h,d in D['panneaux']['tri']['cas']:
    if b*h==b*h//2:faux('triangle : le double vaut l\'aire',b,h)
# 4. les panneaux
P=D['panneaux']
for b,h,d in P['para']['cas']+P['tri']['cas']:
    n+=1
    if not(0<d<b and h>=2):faux('figure',b,h,d)
for b,h,d in P['tri']['cas']:
    if (b*h)%2:faux('aire du triangle non entière',b,h)
for c in P['champ']['cas']:
    n+=1;A=[(b*h if t=='p' else Fr(b*h,2)) for t,b,h,k in c['p']]
    if any(a.denominator!=1 if isinstance(a,Fr) else False for a in A):faux('aire non entière',c)
    ok=[k for r in range(1,len(A)+1) for k in itertools.combinations(range(len(A)),r) if sum(A[i] for i in k)==c['N']]
    if not ok:faux('champ sans solution',c)
    if any(k<=h for t,b,h,k in c['p']):faux('côté penché plus court que la hauteur',c)
    # le piège : compter le côté penché à la place de la hauteur ne doit jamais donner le bon total avec les mêmes panneaux
    for k in ok:
        if abs(sum((c['p'][i][1]*c['p'][i][3])/(1 if c['p'][i][0]=='p' else 2) for i in k)-c['N'])<.01:faux('piège juste',c)
    print(' champ',c['N'],[int(a) for a in A],len(ok),'solution(s)')
# 5. le frein : tout est proportionnel aux essais, les décompositions disent vrai
G=D['frein']['cas'];(m1,c1),(m2,c2)=G['essais']
if Fr(c1,m1)!=Fr(c2,m2):faux('essais non proportionnels')
val=lambda t:eval(re.sub(r'la moitié de (\d+) kg',r'(\1/2)',t).replace('fois','*').replace('×','*').replace(' kg',''))
for m,dm,dc in G['colis']+G['nael']:
    n+=1;c=Fr(c1,m1)*m
    if (c*2).denominator!=1 or c>12:faux('cran impossible',m,c)
    if val(dm)!=m:faux('décomposition de la masse',m,dm)
    if val(dc)!=c:faux('décomposition du cran',m,dc,c)
print(n,'cas vérifiés,',err,'erreur(s)')

# Vérifie le chapitre 7 : tous les tirages des épreuves (calculs refaits ici), les scènes appelées par le déroulé, les portraits cités, les objectifs.
import json,re,os,itertools
S='/atelier/essai5/';C=json.load(open(S+'contenu/chapitre7.json'));PA=json.load(open(S+'contenu/partie.json'));JS=open(S+'moteur/chapitre7.js').read();E=[]
def v(c,m):
    if not c:E.append(m)
D=C['derive']['manches']
for a in D[0]['cas']:v(12<a<=20 and 0<=60-(a-12)<=60 and 60-a!=60-(a-12),f'derive âge {a}')
for x,m in D[1]['cas']:v(0<m<12 and 0<=59-x<=60 and D[1]['depart'][0]>59-x,f'derive durée {x} {m}')
for n in D[2]['cas']:q,r=divmod(n,12);v(0<r<12 and 0<=36-q and D[2]['depart'][0]==37,f'derive mois {n}')
K=C['carte']['manches']
for r,c in K[0]['cas']:v(r==4*c and c==int(c) and c<=10,f'carte entier {r}')
for r,c in K[1]['cas']:v(r==4*c and c*2%2==1 and (r-2)%4==0 and c<=10,f'carte demi {r}')
for s in K[2]['cas']:v(s>0 and len({s,s*10,s*100,s*1000})==4,f'échelle {s}')
A=C['arpent']
for c,r in A['cas']:v(r==4*c and r%2==0 and 2<=r<=28 and r-6>=2,f'arpent {c}')
def cm(t):
    n,u=t.split();n=float(n.replace(',','.'));return n*{'m':100,'mm':.1}[u]
for cas in C['etabli']['scie']['cas']:
    v(cas[0][0].endswith(' m') and cas[1][0].endswith(' mm'),f'scie unités {cas}')
    for t,r in cas:v(abs(cm(t)-r)<1e-9 and 0<r<=110 and r*2==int(r*2) and r!=55,f'scie {t} {r}')
for k,g,n in C['etabli']['lests']['cas']:v(round(k*1000)==g*n and 2<n<=12,f'lests {k} {g} {n}')
for c,l,r in C['etabli']['huile']['cas']:v(round(l*100)==c*r and 0<r<99,f'huile {c} {l} {r}')
R=C['cassette']['reste']['cas'];restes={900-(m*60+s) for m,s in R}
for m,s in R:v(0<m<15 and 0<s<60,f'cassette reste {m}:{s}')
som=set()
for Kc in C['cassette']['choisir']['cas']:
    t=[m*60+s for m,s in Kc];P={(i,j):t[i]+t[j] for i,j in itertools.combinations(range(4),2)};tot=P[(0,3)];som.add(tot)
    v(P[(1,2)]==tot and [k for k,x in P.items() if x==tot]==[(0,3),(1,2)],f'cassette paires {Kc}');v(tot in restes,f'cassette : {tot} s ne correspond à aucun reste');v(all(0<=s<60 for m,s in Kc),f'cassette secondes {Kc}')
v(som==restes,f'cassette : restes {sorted(restes)} et sommes {sorted(som)}');v(list(C['cassette']['choisir']['messages'])==['tison','berceuse','midi','verite'],'cassette : ordre des messages')
B=C['bras']
for k in B['plan']['cas']:
    a,b,d=k['A'],k['B'],k['D'];c=[b[0]+d[0]-a[0],b[1]+d[1]-a[1]];v(0<=c[0]<=8 and 0<=c[1]<=6 and c not in(a,b,d) and (b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])!=0,f'plan {k}')
for ab,ad in B['barres']['cas']:v(ab!=ad and ab in B['barres']['barres'] and ad in B['barres']['barres'] and 50 in B['barres']['barres'],f'barres {ab} {ad}')
for a in B['angles']['cas']:v(0<a<90,f'angle {a}')
for ac,bd in B['croix']['cas']:v(ac%2==0 and bd%2==0 and ac!=bd and ac<=104 and bd/2!=10 and ac/2!=10,f'tringles {ac} {bd}')
# le déroulé : scènes, objectifs, gestes
for n in set(re.findall(r"scene\('(\w+)'",JS))|set(re.findall(r"C\.scenes\.(\w+)",JS)):v(n in C['scenes'],f'scène appelée mais absente : {n}')
appel=set(re.findall(r"scene\('(\w+)'",JS))|set(re.findall(r"C\.scenes\.(\w+)",JS))|{'echo40','echo15','echo12','echo3','mer_dire','mer_taire','mer50_dire','mer50_taire','ecoute_verite_dire','ecoute_verite_taire'}
for n in C['scenes']:v(n in appel,f'scène écrite mais jamais jouée : {n}')
for n in set(re.findall(r"\bO\.(\w+)",JS)):v(n in C['objectifs'],f'objectif absent : {n}')
for n in set(re.findall(r"\bA\.(\w+)",JS)):v(n in C['agir'],f'geste absent : {n}')
for n in set(re.findall(r"note\('(\w+)'",JS)):v(n in C['notes'],f'note absente : {n}')
qui=set()
for L in list(C['scenes'].values())+[x for Q in C['causeries'].values() for x in Q]:
    for q,t in L:
        if q:qui.add(q)
        v(t.count('{')==t.count('}') and '  ' not in t,f'texte bancal : {t[:40]}')
for q in qui:
    n,p=q.split(':');v(os.path.exists(S+f'portraits/{n}_{p}.webp'),f'portrait absent : {q}');v(n in PA['noms'],f'nom absent : {n}')
vie=json.load(open(S+'contenu/vie/port7.json'))['gens']+json.load(open(S+'contenu/vie/sec7.json'))['gens']
for g in vie:v(g['parle'] in C['causeries'] or all(g['parle']+'_%d'%a in C['causeries'] for a in g.get('ages',[20,35,50])),f"causerie absente : {g['parle']}")
for k in C['causeries']:v(any(k==g['parle'] or k.rsplit('_',1)[0]==g['parle'] for g in vie) or k=='mamina7',f'causerie sans habitant : {k}')
print('chapitre 7 :',len(E),'erreur(s)');[print(' ',e) for e in E]

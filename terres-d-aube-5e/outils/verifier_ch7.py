# Vérifie le chapitre 7 : tous les tirages des épreuves (calculs refaits ici), les scènes appelées par le déroulé, les portraits cités, les objectifs.
import json,re,os,itertools
import sys;S=(sys.argv[1] if len(sys.argv)>1 else '.').rstrip('/')+'/';C=json.load(open(S+'contenu/chapitre7.json'));PA=json.load(open(S+'contenu/partie.json'));JS=open(S+'moteur/chapitre7.js').read();E=[]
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
# les erreurs classiques reconnues par les modules : la phrase existe, et la réponse « erreur classique » n'est jamais la bonne réponse
def phrases(d,cles,nom):
    for k in cles:v(d.get(k),f'{nom} : phrase absente « {k} »')
for i,cles in enumerate(['bravo age vecu plus rate','bravo emprunt mois dix rate','bravo emprunt dix mois rate']):phrases(D[i],cles.split(),f'derive manche {i}')
for a in D[0]['cas']:v(len({60-(a-12),60-a,a-12,60})==4,f'derive âge {a} : une erreur classique tombe sur la bonne réponse')
for x,m in D[1]['cas']:v((59-x,12-m) not in[(59-x,m),(59-x,10-m)],f'derive durée {x} {m} : mois recopiés ou année de 10 mois = bonne réponse')
for n in D[2]['cas']:q,r=divmod(n,12);dix=[37-n//10,36-n//10];v(36-q not in dix and 37-q not in dix and r!=12-r,f'derive mois {n} : une erreur classique tombe sur la bonne réponse')
for i in(0,1):phrases(K[i],['bravo','rate'],f'carte manche {i}')
phrases(K[2],'bravo un dix mille'.split(),'échelle')
phrases(A,'bravo court long trouve'.split(),'arpent')
for q in A['questions']:phrases(q,'texte piege rate'.split(),'arpent, question')
for c,r in A['cas']:v(abs(r-c)>=2,f'arpent {c} : « autant de mètres que de centimètres » tombe sur la bonne plaque')
T=C['etabli']['scie'];phrases(T,['bravo','rate'],'scie');v(len(T.get('dix',[]))==2 and len(T['aide'])==2,'scie : deux phrases « dix », deux aides')
for cas in T['cas']:
    for t,r in cas:v(abs(r-r/10)>.26,f'scie {t} : la coupe dix fois trop courte tombe sur la bonne')
phrases(C['etabli']['lests'],'bravo peu trop'.split(),'lests');phrases(C['etabli']['huile'],'bravo rate mille'.split(),'huile')
for c,l,r in C['etabli']['huile']['cas']:v(r*10!=r,f'huile {c} {l}')
phrases(C['cassette']['reste'],'bravo emprunt cent secondes rate'.split(),'cassette reste');phrases(C['cassette']['choisir'],'bravo court long'.split(),'cassette messages')
for m,s in R:v(s!=60-s and 100-s!=60-s,f'cassette reste {m}:{s} : secondes recopiées = bonne réponse')
phrases(B['plan'],'bravo croise une rate'.split(),'plan');phrases(B['barres'],'bravo croise rate'.split(),'barres');phrases(B['angles'],'bravo inverse egal face rate'.split(),'angles');phrases(B['croix'],'bravo meme rate'.split(),'tringles')
for k in B['plan']['cas']:
    a,b,d=k['A'],k['B'],k['D'];c=[b[0]+d[0]-a[0],b[1]+d[1]-a[1]];v([a[0]+d[0]-b[0],a[1]+d[1]-b[1]]!=c,f'plan {k} : ABDC = ABCD')
    # « [BC] n'est pas parallèle à [AD] » doit être vrai pour tout autre point de la grille
    for x,y in itertools.product(range(9),range(7)):
        if [x,y] not in(a,b,d,c):v((x-b[0])*(d[1]-a[1])!=(y-b[1])*(d[0]-a[0]),f'plan {k} : en ({x},{y}), [BC] est parallèle à [AD] sans que ABCD soit un parallélogramme')
for a in B['angles']['cas']:v(len({a,180-a})==2,f'angle {a} : droit')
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

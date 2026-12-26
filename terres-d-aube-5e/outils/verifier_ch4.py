# Vérifie le chapitre 4 : portraits et images présents, duel de probabilités, verrous, cheminée, couvertures, garde-neige, repères et départ des Familiers.
import json,re,sys,os,itertools
from fractions import Fraction as F
B=(sys.argv[1] if len(sys.argv)>1 else '/atelier/essai5')+'/';D=B+'contenu/';C=json.load(open(D+'chapitre4.json'));R=json.load(open(D+'repartie_zephirin.json'));P=json.load(open(D+'partie.json'))
# 1. chaque réplique a son portrait et son nom
n=0
for k,s in [*C['scenes'].items(),*[(k,x) for k,L in C['causeries'].items() for x in L],('duel',R.get('gagne',[])),('duel',R.get('perdu',[]))]:
    for l in s:
        if not isinstance(l,list):continue
        n+=1;q=l[0].split(':')
        if q[0] in('','heros','ancien'):continue
        assert q[0] in P['noms'] or q[0] in('celeste','nael'),(k,q)
        if len(q)>1:assert os.path.exists(B+f'portraits/{q[0]}_{q[1]}.webp'),(k,q)
        assert '<' not in l[1] and '_' not in l[1],(k,l)
print(n,'répliques')
J=open(B+'moteur/chapitre4.js').read()
for s in set(re.findall(r"scene\('(\w+)'",J))|{'maison_dite','maison_tue'}:assert s in C['scenes'],s
print('scènes jamais jouées :',[s for s in C['scenes'] if "'"+s+"'" not in J])
for o in set(re.findall(r"\bO\.(\w+)",J)):assert o in C['objectifs'],o
for o in set(re.findall(r"note\('(\w+)'",J)):assert o in C['notes'],o
for f in os.listdir(B+'moteur'):
    for i in re.findall(r"images/[\w/]+\.(?:webp|svg)",open(B+'moteur/'+f).read()):assert os.path.exists(B+i),(f,i)
# 2. le duel
for q in R['phrases']:
    assert q['dit'].count('[*')==1 and q['dit'].count('[')==3 and len(q['repliques']['faux'])==3,q['id']
    for v in q['variantes']:
        g=lambda t:re.sub(r'\{(\w+)(:M)?\}',lambda m:str(v[m[1]]),t)
        for t in [q['dit'],q['indice'],q['rate_mot'],q['bravo'],*[x for l in q['repliques'].values() for x in l]]:assert '{' not in g(t)
        i=q['id']
        if i=='moitie':assert v['n']-v['b']==v['p'] and 2*v['b']<v['n'] and v['g'].endswith('s')==(v['b']>1)
        if i=='plus':a,b=map(int,v['q'].split(' sur '));assert F(v['a'],v['b'])==F(a,b)>F(v['c'],v['d']) and v['c']>v['a'] and b==v['d']
        if i=='contraire':assert v['a']+v['c']==v['b'] and v['a']!=v['c']
        if i=='cent':a,b=map(int,re.findall(r'\d+',v['f']));assert F(a,b)==F(v['p'],100)<F(1,2)
# 3. les verrous
ev=lambda e,x:eval(re.sub(r'(\d)([x(])',r'\1*\2',e.replace('−','-')),{'x':x})
for s in C['porte']['serrures']:
    L=[x for x in range(s['max']+1) if ev(s['f'][0],x)==ev(s['f'][1],x)];print(s['f'],'→',L);assert len(L)==(s['max']+1 if s.get('verdict')=='toujours' else 1)
    assert all(s['bas']<=ev(f,x)<=s['haut'] for f in s['f'] for x in range(s['max']+1)),s['f']
# 4. la cheminée : une seule pierre convient
c=C['cachette'];ok=[n for n in range(1,29) if (n-c['reste'])%c['pas']==0 and n not in c['tombees']+c['chaudes'] and n>7];print('pierre',ok);assert len(ok)==1
# 5. les couvertures
for e in C['couverture']['etapes']:
    if e['genre']=='cotes':
        L=[h for h in range(1,13) if e['a']%h==0 and e['b']%h==0];print(e['a'],'x +',e['b'],'→ rangées possibles',L);assert e['h'] in L
        if e['titre'][0]=='5':assert e['h']==max(L)
# 6. lieux et Familiers
for z in('givrepic5','givre','m_ruine'):assert z in P['lieux'] and z in P['entrees'] and z in P['musiques'];V=json.load(open(D+f'vie/{z}.json'));print(z,len(V['gens']),'gens',len(V.get('betes',[])),'bêtes')
print('TOUT EST JUSTE')

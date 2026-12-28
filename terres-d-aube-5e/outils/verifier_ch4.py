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
c=C['cachette'];ok=[n for n in range(1,29) if (n-c['reste'])%c['pas']==0 and n not in c['tombees']+c['chaudes']+c['hautes']];print('pierre',ok);assert len(ok)==1
# 5. les couvertures
for e in C['couverture']['etapes']:
    if e['genre']=='cotes':
        L=[h for h in range(1,13) if e['a']%h==0 and e['b']%h==0];print(e['a'],'x +',e['b'],'→ rangées possibles',L);assert e['h'] in L
        if e['titre'][0]=='5':assert e['h']==max(L)
# 5 bis. les erreurs classiques expliquées : elles ne tombent jamais sur la bonne réponse, et chaque texte attendu par le moteur existe
Fo=C['foire'];bons=[Fo['gagnants'][q['roue']] if 'reponse' not in q else q['reponse'] for q in Fo['lire']]
for q,b in zip(Fo['lire'],bons):assert q['erreurs'] and str(b) not in q['erreurs'] and all(0<int(k)<=Fo['secteurs'] for k in q['erreurs']),q['erreurs']
bon=int(Fo['preuve']['n']*Fo['p']);assert bon==50 and str(bon) not in Fo['preuve']['erreurs'] and all('{r}' not in t for t in Fo['preuve']['erreurs'].values())
Ba=C['barriere']['etapes']
for (m,t),e2,e3 in (((1,2),Ba[2],Ba[3]),((2,3),None,Ba[5])):   # barrière simple puis haute : a × n + b
    a,b=m+t,m
    for e,sens in ((e2,0),(e3,1)):
        if not e:continue
        for k in e['cas']:
            N=a*k+b
            if sens:assert len({k,a*N+b,N-b})==3 and a*N+b<1000,(k,N)
            else:assert len({N,a*(k+b),a+k+b,a*k})==4,(k,N)
        assert all(x in e for x in(('rate_endroit','rate_paquets') if sens else('rate_par','rate_somme','rate_oubli')))
for k in(4,6):assert len({3*k+1,4*k,2*(3*k//2+1)})==3
assert all(x in Ba[0] for x in('rate_quatre','rate_double')) and 'rate_inverse' in Ba[1] and 'rate_inverse' in Ba[4]
assert set(C['bataille']['pieges'])=={'somme','colle','ordre','par','carre'}
Do=C['dormeurs'];FA=[d['famille'] for d in C['lieux']['givre']['dormeurs']];assert FA==['une','deux','par'] and set(FA)==set(Do['familles']) and Do['assez']<=len(Do['nombres'])
# les règles tirées par dormeur.js : trois nombres chuchotés suffisent à la fixer, et les deux lignes fausses ne disent jamais la même chose
val=lambda t,x:eval(re.sub(r'(\d)\s*([x(])',r'\1*\2',t),{'x':x})
regles=[(f'{a}x',[f'x + {a}',f'{a}x + 1']) for a in range(2,6)]+[(f'x + {a}',[f'{a}x',f'{a}x + 1']) for a in range(3,10)]+[(f'{a}x + {b}',[f'{b}x + {a}',f'{a}(x + {b})']) for a in range(2,5) for b in range(1,6) if a!=b]+[(f'{k}(x + {b})',[f'{k}x + {b}',f'x + {k*b}']) for k in range(2,5) for b in range(1,5)]
for bon,non in regles:
    for t in non:assert any(val(bon,x)!=val(t,x)>=0 for x in(1,2,3,0,4)),(bon,t)
print(len(regles),'règles de dormeurs')
assert all(k in C['flocon']['mots'] for k in('miroir','court')) and all(k in C['couverture'] for k in('rate_rangee','rate_bandes','partage_bandes','partage_carres'))
assert 'multiple' in c and not any(n%c['pas']==0 for n in ok)
# 6. lieux et Familiers
for z in('givrepic5','givre','m_ruine'):assert z in P['lieux'] and z in P['entrees'] and z in P['musiques'];V=json.load(open(D+f'vie/{z}.json'));print(z,len(V['gens']),'gens',len(V.get('betes',[])),'bêtes')
print('TOUT EST JUSTE')

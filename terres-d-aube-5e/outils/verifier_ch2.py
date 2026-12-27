# Vérifie les maths du duel contre Gontran : la proposition marquée est la seule fausse, la bonne réplique la contredit.
import json,re,math,sys
D=(sys.argv[1] if len(sys.argv)>1 else '/atelier/essai5')+'/contenu/';R=json.load(open(D+'repartie_gontran.json'))
pur=lambda n:n>1 and all(n%d for d in range(2,n))
rem=lambda t,v:re.sub(r'\{(\w+)\}',lambda m:str(v[m[1]]),t)
for q in R['phrases']:
    assert q['dit'].count('[*')==1 and len(q['repliques']['faux'])==3,q['id']
    for v in q['variantes']:
        for t in [q['dit'],q['indice'],q['rate_mot'],q['bravo'],*[x for l in q['repliques'].values() for x in l]]:rem(t,v)
        i=q['id']
        if i=='impairs':assert all(pur(v[k]) and v[k]%2 for k in 'abcy') and v['x']%2 and v['p']*v['q']==v['x'] and not pur(v['x'])
        if i=='froid':assert v['b']-v['a']==v['d']>0
        if i=='boitiers':assert v['a']*v['b']==v['p']>v['m']==math.lcm(v['a'],v['b'])
        if i=='paie':assert v['n']%v['a'] and v['m']==v['n']//v['a']*v['a'] and v['k']==v['m']+v['a']
        if i=='relais':assert v['d']==2*v['a']
        print(i,'|',re.sub(r'[\[\]*]','',rem(q['dit'],v)),'|',rem(q['repliques']['juste'][0],v))
# --- Les erreurs classiques des épreuves : elles doivent exister, et ne jamais tomber sur la bonne réponse
C=json.load(open(D+'chapitre2.json'))
assert set(C['ascenseur']['erreurs'])=={'sens_etage','monte','descend'} and set(C['horloge']['erreurs'])=={'produit','depuis','diviseur'} and set(C['miroir']['erreurs'])=={'glisse','cote','droit'}
assert set(C['purs']['etapes'][1]['erreurs'])=={'impair','deux'}
# horloge : le produit des périodes n'est jamais le premier moment commun (sinon « multiplier » serait juste) ; le premier moment commun tient sur le cadran (119 au plus)
for i,e in enumerate(C['horloge']['etapes']):
    for P in e['periodes']:
        m=math.lcm(*P);pr=math.prod(P);assert pr!=m and m<=119,(i,P)
        if 'depart' in e:
            for dep in range(e['depart'][0],e['depart'][1]+1):
                if any(dep%p==0 for p in P):continue
                but=(dep//m+1)*m;assert (dep+m)%m!=0 and dep+m!=but,(P,dep)
        print('horloge',i,P,'premier chant commun',m,'| produit',pr,'(possible sur le cadran)' if pr<=119 else '(hors du cadran)')
# cristaux : les pièges sont des impairs qui ne sont pas purs ; 2 est le seul pair pur que l'on peut oublier
for e in C['purs']['etapes']:
    if e['genre']=='tri':assert all(x%2 and not pur(x) for x in e['pieges']) and pur(2)
# cartes : échanger les deux nombres, ou se tromper de signe, donne toujours un autre point (sinon l'explication tomberait sur une réponse juste)
for l in C['carte']['lieux']:
    x,y=l['ou'];assert x!=y and x and y and -6<=x<=8 and -4<=y<=5,l['id']
print('TOUT EST JUSTE')

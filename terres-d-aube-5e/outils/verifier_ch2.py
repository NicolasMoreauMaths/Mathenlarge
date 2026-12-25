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
print('TOUT EST JUSTE')

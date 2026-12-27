# Vérifie les maths du duel contre Prosper et du registre : la proposition marquée est la seule fausse, les nombres sont justes.
import json,re,sys
D=(sys.argv[1] if len(sys.argv)>1 else '/atelier/essai5')+'/contenu/';R=json.load(open(D+'repartie_prosper.json'));C=json.load(open(D+'chapitre3.json'))
val=lambda s:int(str(s).replace('−','-'))
def rem(t,v):
    x=re.sub(r'\{(\w+)(:M)?\}',lambda m:str(v[m[1]]),t);assert '{' not in x,x;return x
for q in R['phrases']:
    assert q['dit'].count('[*')==1 and q['dit'].count('[')==3 and len(q['repliques']['faux'])==3,q['id']
    for v in q['variantes']:
        for t in [q['dit'],q['indice'],q['rate_mot'],q['bravo'],*[x for l in q['repliques'].values() for x in l]]:rem(t,v)
        i=q['id']
        if i=='vente':assert v['c']==v['a']+v['b'] and val(v['r'])==v['b']-v['a']<0
        if i=='deux':assert v['c']==v['a']+v['b']
        if i=='temps':assert v['d']==v['b']-v['a'] and v['r']==v['a']+v['b']
        if i=='ordre':assert val(v['r'])==v['b']-v['a']
        print(i,'|',re.sub(r'[\[\]*]','',rem(q['dit'],v)),'|',rem(q['repliques']['juste'][0],v))
G=C['registre'];assert all(60-g[2]==72 for g in G['gens']) and all(60-g[2]!=72 for g in G['pieges']) and len(G['gens'])==3
# Les erreurs classiques expliquées : elles ne tombent jamais sur la bonne réponse, et l'explication ne donne jamais la réponse.
F=C['frises']['etapes']
for k,n in F[3]['ecarts']:assert n<0 and len({60-n,60+n,-n,60})==4,n
assert set(F[3]['erreurs'])=={'moins','zero','apres'} and set(F[4]['erreurs'])=={'moins','apres'} and all(k in F[1] for k in('rate_auj','rate_signe')) and 'rate_ordre' in F[0]
assert all('{r}' not in t and '72' not in t for e in F[3:] for t in e['erreurs'].values())
B=C['ballon'];assert set(B['erreurs'])=={'sens','oppose','signe','depart'} and '{x}' in B['rate_court'] and '{calc}' not in B['rate_court']
for v in C['vannes']:assert v['erreurs'] and all('{r}' not in t and '{egal}' not in t for t in v['erreurs'].values()),v['titre']
assert [g for g in G['pieges'] if g[2]==12] and '{age}' in G['rate_signe']
assert 60-(-12)==72;print('TOUT EST JUSTE')

# Vérifie les maths de l'essai : un seul code par énigme, retours des drones, fausses et bonnes réponses du duel.
import json,re,math,sys
D=(sys.argv[1] if len(sys.argv)>1 else '/atelier/essai5')+'/contenu/';I=json.load(open(D+'infiltration.json'));R=json.load(open(D+'repartie.json'))
for e in I['enigmes']:
    m=int(re.search(r'multiple de (\d+)',e['indices'][0])[1]);a,b=map(int,re.search(r'entre (\d+) et (\d+)',e['indices'][1]).groups());s=int(re.search(r'font (\d+)',e['indices'][2])[1])
    S=[n for n in range(10,100) if n%m==0 and a<=n<=b and n//10+n%10==s];deux=[len([n for n in range(10,100) if (n%m==0 or k==0) and (a<=n<=b or k==1) and (n//10+n%10==s or k==2)]) for k in range(3)];print(e['code'],S,'sans un indice :',deux);assert S==[e['code']] and min(deux)>1
for a,b in I['montre']['paires']:p=math.lcm(a,b);print((a,b),'->',p);assert max(a,b)<p<=60
def rem(t,v):return re.sub(r'\{(\w+)(:M)?\}',lambda m:(lambda x:x[0].upper()+x[1:] if m[2] else x)(str(v[m[1]])),t)
for q in R['phrases']:
    assert q['dit'].count('[*')==1,q['id']
    for v in q['variantes']:
        for t in [q['dit'],q['indice'],q['rate_mot'],q['bravo'],*[x for l in q['repliques'].values() for x in l]]:rem(t,v)
        print(q['id'],'|',re.sub(r'[\[\]*]','',rem(q['dit'],v)),'|',rem(q['repliques']['juste'][0],v),'| X',rem(q['repliques']['faux'][0],v))
        if q['id']=='pourcent':assert v['p']==100/v['n']
        if q['id']=='ages':assert v['a']+v['c']==v['A'] and v['b']+v['c']==v['B']
        if q['id']=='renvoyes':assert v['t']-v['r']==v['o']
        if q['id']=='fois':assert v['a']*v['b']==v['p'] and v['a']+v['b']==v['f'] and v['m']!=v['p']
        if q['id']=='moyenne':assert v['a']+v['b']+v['c']==3*v['m']
        if q['id']=='grille':assert v['t']==v['n']*v['p'] and v['m']*v['n']>v['t']
        if q['id']=='remise':assert v['t']==4*v['p']
print('TOUT EST JUSTE')

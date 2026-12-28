# Chaque cour de Flocon a-t-elle bien sa solution, et pas de raccourci sous la limite ?
import json,itertools
D=json.load(open(__import__('os').path.join(__import__('os').path.dirname(__file__),'../contenu/chapitre4.json')))['flocon'];DX=[0,1,0,-1];DY=[1,0,-1,0]
def joue(P,C):
    L=C['plan'][::-1];st={};mur=set()
    for j,l in enumerate(L):
        assert len(l)==D['large'],l
        for i,k in enumerate(l):
            if k=='#':mur.add((i,j))
            if k=='S':x,y=i,j
            if k=='G':but=(i,j)
    d=C['vers'];n=C.get('n');pas=0;libre=lambda i,j:0<=i<D['large'] and 0<=j<D['haut'] and (i,j) not in mur
    def un(Q):
        nonlocal x,y,d,pas
        for b in Q:
            pas+=1
            if pas>160:return 'boucle'
            if b=='A':
                i,j=x+DX[d],y+DY[d]
                if not libre(i,j):return 'mur'
                x,y=i,j
                if (x,y)==but:return 'but'
            elif b in 'GD':d=(d+(1 if b=='D' else 3))%4
        return None
    def ex(Q):
        nonlocal x,y,d
        for b in Q:
            if isinstance(b,str):r=un([b])
            else:
                r=None
                if b[0]=='J':
                    k=0
                    while libre(x+DX[d],y+DY[d]):
                        r=ex(b[1:]);k+=1
                        if r or k>40:break
                else:
                    for _ in range(n if b[0]=='n' else b[0]):
                        r=ex(b[1:])
                        if r:break
            if r:return r
    return ex(P)
nb=lambda P:sum(1+(nb(b[1:]) if not isinstance(b,str) else 0) for b in P)
SOL=[['A','A','G','A','A','A','D','A'],[[6,'A'],'G',[5,'A']],[[5,'A','G','A','D']],[['J','A'],'G',['J','A']],[[4,['n','A'],'G']]]
if __name__=='__main__':
    for N,P in zip(D['niveaux'],SOL):
        print(N['titre'],nb(P),'/',N['blocs'],[joue(P,C) for C in N['cours']])
        court=[Q for l in range(1,5) for Q in itertools.product('AGD',repeat=l) if all(joue(list(Q),C)=='but' for C in N['cours'])];print('   raccourcis',court[:3])

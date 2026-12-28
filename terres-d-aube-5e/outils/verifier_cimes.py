# Vérifie tous les tirages de contenu/cimes4.json : les divisions du quai, le pliage des patrons (on les plie pour de bon, en trois dimensions), le tour du tambour,
# les critères de divisibilité du carnet et des rangées de la piste.   python verifier_cimes.py
import json,sys,math
import os;J=(sys.argv[1] if len(sys.argv)>1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/';D=json.load(open(J+'contenu/cimes4.json'));E=[];N=0
def v(ok,*m):
    global N;N+=1
    if not ok:E.append(' '.join(map(str,m)))
# ---- le quai ----
Q=D['quai']
for n,d in Q['charger']['cas']:q,r=divmod(n,d);v(0<r<d and 4<=q<=12,'charger',n,d)
for n,d in Q['file']['cas']:q,r=divmod(n,d);v(0<r<d and d-r>=1 and q+1<=10 and n<=40,'file',n,d)
for c in Q['registre']['cas']:
    F=[i for i,(n,d,q,r) in enumerate(c['lignes']) if not(d*q+r==n and 0<=r<d)];v(F==[c['fausse']],'registre',c)
# ---- les patrons : on plie ----
def plier(R): # rend, pour chaque face, ses quatre coins dans l'espace ; None si le patron n'est pas d'un seul tenant
    def voisin(p,q): # le bord de q qui touche p : ('e',…) si q est à droite de p
        (x,y,w,h),(X,Y,W,H)=p,q;rec=lambda a,b,c,d:min(b,d)-max(a,c)
        if abs(x+w-X)<1e-9 and rec(y,y+h,Y,Y+H)>1e-9:return 'e'
        if abs(X+W-x)<1e-9 and rec(y,y+h,Y,Y+H)>1e-9:return 'o'
        if abs(y+h-Y)<1e-9 and rec(x,x+w,X,X+W)>1e-9:return 's'
        if abs(Y+H-y)<1e-9 and rec(x,x+w,X,X+W)>1e-9:return 'n'
    # une transformation : point à plat (x, y, z) -> espace ; on compose les charnières de la racine à la face
    ident=lambda p:p
    def charniere(cote,p,q):
        (x,y,w,h),(X,Y,W,H)=p,q
        if cote=='e':hx=X;return lambda P:(hx-P[2],P[1],P[0]-hx)
        if cote=='o':hx=X+W;return lambda P:(hx+P[2],P[1],hx-P[0])
        if cote=='s':hy=Y;return lambda P:(P[0],hy-P[2],P[1]-hy)
        hy=Y+H;return lambda P:(P[0],hy+P[2],hy-P[1])
    T={0:ident};file=[0]
    while file:
        i=file.pop(0)
        for j in range(len(R)):
            if j in T:continue
            c=voisin(R[i],R[j])
            if c:f=charniere(c,R[i],R[j]);g=T[i];T[j]=(lambda f,g:lambda P:g(f(P)))(f,g);file.append(j)
    if len(T)<len(R):return None
    return[[tuple(round(u,6) for u in T[i]((x+dx*w,y+dy*h,0))) for dx,dy in((0,0),(1,0),(1,1),(0,1))] for i,(x,y,w,h) in enumerate(R)]
def ferme(R): # six faces, huit sommets, chaque arête partagée par deux faces exactement
    F=plier(R)
    if not F or len(F)!=6:return False
    A={}
    for f in F:
        for k in range(4):a=frozenset((f[k],f[(k+1)%4]));A[a]=A.get(a,0)+1
    return len({p for f in F for p in f})==8 and len(A)==12 and all(n==2 for n in A.values())
v(ferme([[2,2,4,3],[0,2,2,3],[6,2,2,3],[8,2,4,3],[2,0,4,2],[2,5,4,2]]),'le pliage lui-même')
vo=D['bache']['voir']['patron'];v(len(vo)==3,'voir')
for c in D['bache']['choix']['patrons']:
    a,b,cc=c['dim'];v(len({a,b,cc})==3,'choix : trois mesures différentes',c['dim'])
    for m in c['morceaux']:
        v(ferme(m['faces'])==(m['genre']=='bon'),'choix',c['dim'],m['genre']);v(all(min(f[:2])>=0 for f in m['faces']),'choix hors du tissu',c['dim'])
        if m['genre']=='taille':v(sorted(tuple(sorted(f[2:])) for f in m['faces'])!=sorted(tuple(sorted(f[2:])) for f in c['morceaux'][0]['faces']),'taille : mêmes pièces',c['dim'])
        if m['genre']=='meme':v(sorted(tuple(sorted(f[2:])) for f in m['faces'])==sorted(tuple(sorted(f[2:])) for f in c['morceaux'][0]['faces']),'meme : pièces différentes',c['dim'])
def poser(F,i,cote,piece): # la pièce cousue au bord « cote » de la face i : tournée si l'un de ses côtés fait la longueur du bord
    x,y,w,h=F[i];l,t=piece;bord=w if cote in'ns' else h
    if cote in'ns':
        if l!=bord and t==bord:l,t=t,l
        return[x+(w-l)/2,y-t if cote=='n' else y+h,l,t]
    if t!=bord and l==bord:l,t=t,l
    return[x-l if cote=='o' else x+w,y+(h-t)/2,l,t]
for c in D['bache']['face']['patrons']:
    a,b,cc=c['dim'];v(len({a,b,cc})==3,'face : trois mesures différentes',c['dim']);bons=0
    for k,(i,cote) in enumerate(c['coutures']):
        for j,p in enumerate(c['pieces']):
            ok=ferme(c['faces']+[poser(c['faces'],i,cote,p)]);bons+=ok;v(not ok or j==0,'face : une mauvaise pièce ferme',c['dim'],k,j)
        v(ferme(c['faces']+[poser(c['faces'],i,cote,c['pieces'][0])])==(k<3),'face : couture',c['dim'],k)
    v(bons==3,'face : trois bonnes coutures',c['dim'],bons)
for d,h in D['bache']['tambour']['cas']:L=round(3.14*d,1);v(abs(L-math.pi*d)<.6 and L<200,'tambour',d)
# ---- la piste ----
P=D['piste'];som=lambda n:sum(map(int,str(n)))
v(P['somme']['nombre']%3==0,'somme')
for c in P['tri']['cas']:k=sum(n%3==0 for n in c);v(2<=k<=3 and len(c)==5,'tri',c)
for c in P['neuf']['cas']:k=sum(n%9==0 for n in c);v(k>=2 and any(n%3==0 and n%9 for n in c) and len(c)==5,'neuf',c)
for n in P['tout']['cas']:k=[d for d in(2,3,5,9,10) if n%d==0];v(1<=len(k)<=4,'tout',n,k)
for t,T in enumerate(P['troncons']):
    v(len(T)>=12,'tronçon trop court',t)
    for r in T:
        ok=[all(n%d==0 for d in r['r']) for n in r['n']];v(ok.count(True)==1 and ok.index(True)==r['bon'] and len(set(r['n']))==3,'rangée',t,r)
    if t==1:v(all(any(n%3==0 and n%9 for n in r['n']) for r in T),'tronçon 2 : un piège multiple de 3 par rangée')
# ---- les erreurs classiques expliquées : elles ne tombent jamais sur la bonne réponse, et chaque texte attendu par le moteur existe ----
for n,d in Q['charger']['cas']:q,r=divmod(n,d);v(q!=r,'charger : quotient et reste égaux, l\'erreur « échangés » serait juste',n,d)
for n,d in Q['file']['cas']:q,r=divmod(n,d);v(r!=d-r,'file : le reste vaut les places vides',n,d)
for d,h in D['bache']['tambour']['cas']:L=round(3.14*d,1);v(abs(h-L)>.6 and h!=3*d and 3*d!=L and abs(d-L)>.6 and abs(2*L-L)>.6 and len(str(round(2*L,1)).replace('.0',''))<=5,'tambour : erreurs classiques',d,h)
v(any(n%3 and n%10 in(3,6,9) for c in P['tri']['cas'] for n in c),'tri : aucun numéro piège (finit par 3, 6 ou 9 sans être multiple de 3)')
v(any(n%3==0 and n%9 for n in P['tout']['cas']) and any(n%10==5 for n in P['tout']['cas']) and any(n%9==0 for n in P['tout']['cas']),'tout : cas pour chaque erreur classique')
for a,L in((Q['charger'],('rate_reste','rate_inverse')),(Q['file'],('rate_bennes','rate_places')),(Q['registre'],('rate_reste',)),(D['bache']['tambour'],('diametre','trois','double','hauteur')),(P['tri'],('rate_dernier',)),(P['neuf'],('rate_trois',)),(P['tout'],('rate_neuf','rate_dix','rate_trois'))):
    for k in L:v(k in a and '{L}' not in a[k] and '{Q}' not in a[k] and '{v}' not in a[k],'texte manquant, ou qui donne la réponse',k)
# ---- les scènes : qui parle existe ----
G={'celeste':('calme','fiere','surprise','touchee'),'nael':('calme','inquiet','surpris'),'ancien':('calme','fier'),'armel':('calme','fier'),'clotilde':('calme','fier'),'yuka':('calme','fier'),'pia':('calme','fier')}
for k,L in list(D['scenes'].items())+[(k+str(i),l) for k,q in D['causeries'].items() for i,l in enumerate(q)]:
    for qui,t in L:
        if qui:a,b=qui.split(':');v(a in G and b in G[a],'pose inconnue',k,qui)
        v(len(t)<330,'réplique trop longue',k,len(t))
print(N,'cas vérifiés,',len(E),'erreurs');[print('  ',e) for e in E[:30]];sys.exit(1 if E else 0)

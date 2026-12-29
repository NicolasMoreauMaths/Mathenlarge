# args: largeur spp dossier ; rend les images cles, du plus grossier au plus fin, reprend ou il en etait
exec(open('film.py').read())
W=int(A[0]);config(W,W*9//16,int(A[1]));OUT=A[2];LIM=A[3] if len(A)>3 else None
PAS={'1':8,'2':6,'3':6,'4':4,'5':6,'6':8,'7':8};L=[]
for p,(f,D) in PL.items():
    N=round(D*24);k=PAS[p]*(int(LIM) if LIM else 1);K=sorted(set(range(0,N,k))|{N-1}|(set(range(40,62,3)) if p=='3' else set()))
    for i,n in enumerate(K):L.append((0 if i%4==0 or n==N-1 else 1 if i%2==0 else 2,p,n))
L.sort();fait=0;T0=time.time();cour=None;print('A FAIRE',len(L),flush=True)
for niv,p,n in L:
    o=os.path.abspath(f'{OUT}/{p}/{n:04d}.png')
    if os.path.exists(o):continue
    f,D=PL[p]
    if cour!=p:cacher(p,D,f);cour=p
    zero();f(n/24,D);os.makedirs(os.path.dirname(o),exist_ok=True);S.render.filepath=o[:-4]+'_tmp.png';bpy.ops.render.render(write_still=True);os.rename(o[:-4]+'_tmp.png',o);fait+=1;print('CLE',niv,p,n,fait,round(time.time()-T0),flush=True)
print('FINI',flush=True)

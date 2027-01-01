# Fabrique modeles/gestes.bin à partir des captures de mouvement CMU (mocap.cs.cmu.edu). python3 atelier/gestes.py <dossier data>
import sys,os,json,struct
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,bvh
D0=sys.argv[1];ICI=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
b=open(ICI+'/modeles/joueurs.bin','rb').read();n=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+n]);OS,PERE=H['os'],H['pere'];POS=np.array(H['pos']['h'])
# nom : (capture, début, fin, boucle, image clé en images de la capture)
C={'attente':('124_05',545,630,1,0),'marche':('06_01',60,330,2,0),'course':('102_10',0,96,2,0),'dribble':('102_05',0,108,2,0),'garde':('102_27',26,52,1,0),'glisse':('102_27',50,170,2,0),'tir':('124_05',338,482,0,410),'double':('124_06',318,480,0,404),'contre':('124_05',358,482,0,408),'repos':('06_15',132,178,1,0)}
ENF={'hanches':'dos','dos':'buste','buste':None,'cou':'tete','tete':None}
for c in 'GD':ENF.update({'clavi'+c:'bras'+c,'bras'+c:'avant'+c,'avant'+c:'main'+c,'main'+c:None,'cuisse'+c:'jambe'+c,'jambe'+c:'pied'+c,'pied'+c:'orteil'+c,'orteil'+c:None})
def aligne(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def quat(R):
    q=np.zeros(R.shape[:-2]+(4,));m=R;t=m[...,0,0]+m[...,1,1]+m[...,2,2]
    K=np.zeros(R.shape[:-2]+(4,4));K[...,0,0]=m[...,0,0]-m[...,1,1]-m[...,2,2];K[...,1,1]=m[...,1,1]-m[...,0,0]-m[...,2,2];K[...,2,2]=m[...,2,2]-m[...,0,0]-m[...,1,1];K[...,3,3]=t
    K[...,0,1]=K[...,1,0]=m[...,0,1]+m[...,1,0];K[...,0,2]=K[...,2,0]=m[...,0,2]+m[...,2,0];K[...,1,2]=K[...,2,1]=m[...,1,2]+m[...,2,1]
    K[...,0,3]=K[...,3,0]=m[...,2,1]-m[...,1,2];K[...,1,3]=K[...,3,1]=m[...,0,2]-m[...,2,0];K[...,2,3]=K[...,3,2]=m[...,1,0]-m[...,0,1]
    w,v=np.linalg.eigh(K);return v[...,:,-1]
idx={o:i for i,o in enumerate(OS)};dat=b'';out={}
for nom,(f,a,z,bo,cle) in C.items():
    J,D=bvh.lire(f'{D0}/{f[:-3].zfill(3)}/{f}.bvh');D=D[1:];z=min(z,len(D));D=D[a:z:4];G,P=bvh.monde(J,D);O={j['n']:j for j in J};ech=.9/np.median([1]);k=.0562*.9
    RG=np.stack([G[bvh.LIEN[o]] for o in OS],1);kk=np.linalg.norm(POS[idx['cuisseG']]-POS[idx['jambeG']])+np.linalg.norm(POS[idx['jambeG']]-POS[idx['piedG']]);kk/=np.linalg.norm(O['LeftLeg']['o'])+np.linalg.norm(O['LeftFoot']['o'])
    Cz=np.stack([np.eye(3)]*21)
    for o,e in ENF.items():
        if e and o not in('hanches','dos','cou') and not o.startswith('clavi'):
            Cz[idx[o]]=aligne(POS[idx[e]]-POS[idx[o]],O[bvh.LIEN[e]]['o'])
    for c in 'GD':Cz[idx['main'+c]]=Cz[idx['avant'+c]];Cz[idx['orteil'+c]]=Cz[idx['pied'+c]]
    RG=RG@Cz[None];hp=P['Hips']*kk
    # cap
    if nom in('marche','course','dribble'):d=hp[-1]-hp[0];cap=np.full(len(D),np.arctan2(d[0],d[2]));vit=np.hypot(d[0],d[2])/((len(D)-1)/30)
    else:
        h=RG[:,0];cap=np.arctan2(h[:,0,2],h[:,2,2]);cap=np.full(len(D),np.median(np.unwrap(cap)) if not cle else np.unwrap(cap)[(cle-a)//4]);vit=np.hypot(*(hp[-1]-hp[0])[[0,2]])/((len(D)-1)/30)
    Y=np.zeros((len(D),3,3));c,s=np.cos(-cap),np.sin(-cap);Y[:,0,0]=c;Y[:,0,2]=s;Y[:,1,1]=1;Y[:,2,0]=-s;Y[:,2,2]=c;RG=Y[:,None]@RG
    # hauteur : pieds posés comme dans la capture
    M=np.zeros((len(D),21,3))
    for i in range(1,21):M[:,i]=M[:,PERE[i]]+np.einsum('tij,j->ti',RG[:,PERE[i]],POS[i]-POS[PERE[i]])
    ba=np.minimum.reduce([M[:,idx['piedG'],1]-.1,M[:,idx['piedD'],1]-.1,M[:,idx['orteilG'],1]-.01,M[:,idx['orteilD'],1]-.01]);r=np.minimum(P['LeftFoot'][:,1],P['RightFoot'][:,1]);sol=np.percentile(r,8);to=np.minimum(P['LeftToeBase'][:,1],P['RightToeBase'][:,1]);st=np.percentile(to,8)
    hy=-ba+np.maximum(0,np.minimum(r-sol,to-st))*kk
    X=np.zeros((len(D),3));X[:,1]=hy
    L=RG.copy()
    for i in range(1,21):L[:,i]=np.swapaxes(RG[:,PERE[i]],1,2)@RG[:,i]
    q=quat(L)
    for t in range(1,len(q)):
        s=np.sign((q[t]*q[t-1]).sum(-1));s[s==0]=1;q[t]*=s[:,None]
    N=len(q)
    if bo==2:   # boucle : meilleure fenêtre
        best=None
        for i in range(0,N-14):
            for j in range(i+14,N-1):
                if nom in('course','dribble') and not 18<=j-i<=26 or nom=='marche' and not 26<=j-i<=40 :continue
                e=(1-np.abs((q[i]*q[j]).sum(-1))).sum()+(1-np.abs((q[i+1]*q[j+1]).sum(-1))).sum()+abs(hy[i]-hy[j])
                if best is None or e<best[0]:best=(e,i,j)
        e,i,j=best;q2=q[i:j].copy();m=j-i
        for t in range(6):   # raccord
            w=(1-t/6)*.5+.0;a_=q[j+t] if j+t<N else q[i+t];s=np.sign((a_*q2[t]).sum(-1))[:,None];q2[t]=q2[t]*(1-(1-t/6))+a_*s*(1-t/6);q2[t]/=np.linalg.norm(q2[t],axis=-1,keepdims=True)
        q=q2;X=X[i:j];print(nom,'boucle',i,j,round(e,3))
    if bo==1:q=np.concatenate([q,q[-2:0:-1]]);X=np.concatenate([X,X[-2:0:-1]])
    out[nom]=dict(n=len(q),b=bool(bo),d=len(dat),v=round(float(vit),2),c=round((cle-a)/120,3) if cle else 0);dat+=np.round(q*32000).astype('<i2').tobytes()+np.round(X[:,1]*10000).astype('<i2').tobytes();dat+=b'\0'*(-len(dat)%4)
t=json.dumps(dict(g=out,fps=30)).encode();t+=b' '*(-len(t)%4);open(ICI+'/modeles/gestes.bin','wb').write(struct.pack('<I',len(t))+t+dat);print(out,len(dat))

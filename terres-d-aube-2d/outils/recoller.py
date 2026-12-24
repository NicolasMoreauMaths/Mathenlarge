# Recolle les morceaux de morceaux.sh, en fondant les bords : recoller.py <zone> <points> <colonnes> <lignes>
import sys,os;import numpy as np;from PIL import Image
S=__import__('os').environ['ATELIER']
z,p,C,L=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);D=S+'/rendu/decor/';f=lambda k,n:(float('%.4f'%max(0,k/n-.012)),float('%.4f'%min(1,(k+1)/n+.012)))
import json;K=json.load(open(S+f'/jeu/contenu/zones/{z}/carte.json'))['cadre'];W=round((K['est']-K['ouest'])*float(p));H=round((K['nord']-K['sud'])*float(p)*2**-.5)
A=np.zeros((H,W,3),np.float32);N=np.zeros((H,W,1),np.float32)
for j in range(L):
    for i in range(C):
        a,b=f(i,C);c,d=f(j,L);m=np.asarray(Image.open(D+f'{z}_aube_{p}_{a:g}_{c:g}.png').convert('RGB'),np.float32);h,w=m.shape[:2];x=min(round(a*W),W-w);y=max(0,min(H-round(d*H),H-h))
        X,Y=np.arange(w),np.arange(h);g,e=.018*W,.018*H
        u=np.minimum(1 if a==0 else (X+1)/g,1)*np.minimum(1 if b==1 else (w-X)/g,1);v=np.minimum(1 if d==1 else (Y+1)/e,1)*np.minimum(1 if c==0 else (h-Y)/e,1);q=np.clip(np.outer(v,u),1e-4,1)[...,None];A[y:y+h,x:x+w]+=m*q;N[y:y+h,x:x+w]+=q
Image.fromarray(np.clip(A/N+.5,0,255).astype(np.uint8)).save(D+f'{z}_aube_{p}.png');print('recollé',W,H)

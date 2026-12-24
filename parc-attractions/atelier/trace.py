# Le tracé des montagnes russes : la hauteur h(t) est exactement celle du graphique de la feuille 2 (t en s, h en m).
import numpy as np, math
ECH=6.0; Z0=.42; YF,YB=-2.25,2.75; R=(YB-YF)/2; YM=(YF+YB)/2; XG,XD=-5.3,5.2; XL=3.75; RL=7.5/ECH; XA,XH=-4.05,-1.35      # XA : arrêt en gare (tête du train)
TF=42; HT=[0,4,8,10,12,14,18,20,22,30,32,34,36,38,42]; HH=[0,0,10,15,20,25,30,20,5,5,10,15,7.5,0,0]
def pchip(X,Y,x):
    X,Y,x=map(lambda v:np.asarray(v,float),(X,Y,x)); h=np.diff(X); d=np.diff(Y)/h; m=np.zeros(len(X))
    for i in range(1,len(X)-1):
        if d[i-1]*d[i]>0: w1,w2=2*h[i]+h[i-1],h[i]+2*h[i-1]; m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i])
    k=np.clip(np.searchsorted(X,x,side='right')-1,0,len(h)-1); t=(x-X[k])/h[k]; H=h[k]
    return (1+2*t)*(1-t)**2*Y[k]+t*(1-t)**2*H*m[k]+t*t*(3-2*t)*Y[k+1]+t*t*(t-1)*H*m[k+1]
def hauteur(t):
    t=np.asarray(t,float); return np.where((t>=22)&(t<=30),5+7.5*(1-np.cos(2*np.pi*(t-22)/8)),pchip(HT,HH,t))
# plan au sol, repéré par la longueur s
A1=XA-XG; A2=A1+math.pi*R; A3=A2+XD-XG; A4=A3+math.pi*R; A5=A4+XD-XL
def plan(s):
    if s<A1: return XA-s,YF,(0,0)
    if s<A2: a=(s-A1)/R; return XG-R*math.sin(a),YM-R*math.cos(a),(math.sin(a),math.cos(a))
    if s<A3: return XG+s-A2,YB,(0,0)
    if s<A4: a=(s-A3)/R; return XD+R*math.sin(a),YM+R*math.cos(a),(-math.sin(a),-math.cos(a))
    return XD-(s-A4),YF,(0,0)
ST=[0,2,4,18,20,22]; SS=[0,.95,A1+1.2,A3-.2,A3+3.6,A5]
DX,DY=.5,.62; X28=XL-DX
def point(t):                                          # -> position, « vers le haut »
    h=float(hauteur(t))
    if t<=22:
        x,y,c=plan(float(pchip(ST,SS,t))); v=min(1,abs(h)/8+.15) if c!=(0,0) else 0; up=np.array([c[0]*.55*v,c[1]*.55*v,1.])
    elif t<=30:
        a=2*math.pi*(t-22)/8; k=(t-22)/8; e=k*k*(3-2*k); x=XL-RL*math.sin(a)-DX*k; y=YF+DY*e; up=np.array([math.sin(a),0,math.cos(a)])
    else:
        x=float(pchip([30,32,34,36,38,40,42],[X28,2.2,1.1,-.05,XH,-3.0,XA],t)); k=min(1,(t-30)/8); y=YF+DY*(1-k*k*(3-2*k)); up=np.array([0,0,1.])
    return np.array([x,y,Z0+h/ECH]),up/np.linalg.norm(up)
def courbe(pas=.045):
    T=np.linspace(0,TF,8401); P=np.array([point(t)[0] for t in T]); U=np.array([point(t)[1] for t in T]); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
    s=np.linspace(0,L[-1],int(L[-1]/pas)+1); Q=np.stack([np.interp(s,L,P[:,i]) for i in range(3)],1); V=np.stack([np.interp(s,L,U[:,i]) for i in range(3)],1); t=np.interp(s,L,T)
    d=np.roll(Q,-1,0)-np.roll(Q,1,0); d[0]=Q[1]-Q[-2]; d[-1]=d[0]; d/=np.linalg.norm(d,axis=1)[:,None]
    for _ in range(12): V[1:-1]=(V[:-2]+V[1:-1]*2+V[2:])/4
    V-=(V*d).sum(1)[:,None]*d; V/=np.linalg.norm(V,axis=1)[:,None]; return s,Q,d,V,t,(T,L)
if __name__=='__main__':
    s,Q,d,V,t,_=courbe(); print('longueur',s[-1],'x',Q[:,0].min(),Q[:,0].max(),'zmax',Q[:,2].max()); print([ (k,round(float(hauteur(k)),2)) for k in (6,10,12,14,16,18,19,20,21,22,24,26,30,32,34,36)])
    print('vitesse',[round(float((np.interp(k+.25,*_)-np.interp(k-.25,*_))*2*ECH),1) for k in range(1,42)])

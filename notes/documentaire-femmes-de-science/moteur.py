# Moteur du documentaire : clips propres (sans fondus ni titres) + transitions calculees
import cv2,numpy as np,os,glob,sys,math
B='/tmp/claude-0/s/785320219814/scratchpad/'
sys.path.insert(0,B+'leavitt')
from flot import flot,inter
cv2.setNumThreads(1)
W,H,FPS=1920,1080,24
def ease(a):a=min(1,max(0,a));return a*a*(3-2*a)
_ns={}
def film(f):
    if f in _ns:return _ns[f]
    c=os.getcwd();os.chdir(B+f);s=open('montage.py').read().split("if __name__=='__main__'")[0];ns={'__name__':'m'};exec(s,ns);os.chdir(c)
    ns['T_']=ns['titres'];ns['titres']=lambda im,p,t:im;ns['FONDU']={p:(0,0) for p in '123456789'};_ns[f]=ns;return ns
class Clip:
    def __init__(s,f,p):
        s.f,s.p=f,p;s.ns=film(f);s.D=s.ns['DUR'][p];s.K=sorted((int(os.path.basename(q)[:-4]),q) for q in glob.glob(f'{B}{f}/img/{p}/*.png') if '_tmp' not in q);s.ca={}
    def brut(s,n):
        K=s.K;n=min(max(0,n),K[-1][0]);i=0
        while i+1<len(K)-1 and K[i+1][0]<=n:i+=1
        a,b=K[i],K[min(i+1,len(K)-1)]
        for k in list(s.ca):
            if k not in(a[0],b[0],'f'):del s.ca[k]
        for k,f in(a,b):
            if k not in s.ca:s.ca[k]=s.ns['lire'](f)
        u=(n-a[0])/max(1,b[0]-a[0])
        if u<=.001 or a is b:return s.ca[a[0]]
        if u>=.999:return s.ca[b[0]]
        if s.ca.get('f',(0,))[0]!=(a[0],b[0]):s.ca['f']=((a[0],b[0]),flot(s.ca[a[0]],s.ca[b[0]]),flot(s.ca[b[0]],s.ca[a[0]]))
        im=inter(s.ca[a[0]],s.ca[b[0]],s.ca['f'][1],s.ca['f'][2],u);return im+.15*4*u*(1-u)*(im-cv2.GaussianBlur(im,(0,0),1.2))
    def image(s,t,graine=1):
        return s.ns['finir'](s.brut(t*FPS),s.p,min(max(t,0),s.D),s.D,graine)
# --- outils 2D
def zoom(im,k,c=(.5,.5),d=(0,0)):
    # agrandit de k autour du point c (fractions), puis deplace ce point de d (fractions)
    M=np.float32([[k,0,(c[0]*(1-k)+d[0])*W],[0,k,(c[1]*(1-k)+d[1])*H]]);return cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
def zoomflou(im,k0,k1,c,d=(0,0),n=7):
    if abs(k1/k0-1)<.004:return zoom(im,k1,c,d)
    return sum(zoom(im,k0*(k1/k0)**(i/(n-1)),c,d) for i in range(n))/n
yy,xx=np.mgrid[:H,:W].astype('f4')
def lueur(c,r):
    q=((xx/W-c[0])*16/9)**2+(yy/H-c[1])**2;return np.exp(-q/(2*r*r))[...,None]
def lin(a):return np.clip(a,0,1)**2.2
def gam(a):return np.clip(a,0,1)**(1/2.2)
def fondu(a,b,u,par):
    # fondu en lumiere avec mouvement continu
    k=par.get('k',.05);c=par.get('c',(.5,.5));e=ease(u);a=zoom(a,1+k*u*u,c);b=zoom(b,1+k*(1-u)**2,c);return gam(lin(a)*(1-e)+lin(b)*e)
def zoomer(a,b,u,par):
    # on plonge dans un point de A, on en ressort dans B
    ca,cb=par['a'],par['b'];K=par.get('k',3.2);du=1/par['n'];f=lambda v:K**(ease(v)**1.0*2) if v<.5 else 0
    pr=lambda v:ease(min(1,max(0,v)));ka=lambda v:K**(pr(v)*1.6);kb=lambda v:K**((pr(v)-1)*.55+.0) if 0 else (1+(K-1)*.45*(1-pr(v)))
    dx=((cb[0]-ca[0])*pr(u),(cb[1]-ca[1])*pr(u));a=zoomflou(a,ka(u-du*.5),ka(u+du*.5),ca,dx);b=zoomflou(b,kb(u-du*.5),kb(u+du*.5),cb,(0,0))
    # B apparait d'abord au point vise, puis partout
    m=np.clip(ease((u-.22)/.6)*1.9-(1-lueur(cb,par.get('r',.28)))*.9,0,1);m=m*m*(3-2*m);return gam(lin(a)*(1-m)+lin(b)*m)
def lumiere(a,b,u,par):
    # une lumiere de A (flamme, eclat) devient celle de B : tout s'eteint sauf elle, puis B s'allume autour
    ca,cb=par['a'],par['b'];K=par.get('k',1.7);e=ease(u);c=(ca[0]+(cb[0]-ca[0])*e,ca[1]+(cb[1]-ca[1])*e);col=np.float32(par.get('col',(.35,.70,1.)))
    a=zoom(a,1+(K-1)*e,ca,(c[0]-ca[0],c[1]-ca[1]));b=zoom(b,1+par.get('kb',(K-1)*.5)*(1-e),cb,(c[0]-cb[0],c[1]-cb[1]))
    ra,rb=par.get('ra',.10),par.get('rb',.10);ga=lueur(c,ra+1.6*(1-ease(u/.55))**2);gb=lueur(c,rb+2.2*ease((u-.42)/.58)**2)
    ea=1-ease((u-.38)/.3);eb=ease((u-.30)/.3);g=lueur(c,.05)*.55+lueur(c,.13)*.13;p=math.sin(math.pi*u)**2*par.get('g',1)
    s=lin(a)*(ga*(1-ease((u-.02)/.3))+ga*ease((u-.02)/.3)*ea if 0 else ga*ea)+lin(b)*gb*eb;s=1-(1-np.clip(s,0,1))*(1-np.clip(g*p*lin(col),0,1));return gam(s)
def eclat(a,b,u,par):
    # les parties claires de B apparaissent d'abord a travers A
    e=ease(u);k=par.get('k',.06);a=zoom(a,1+k*u,par.get('c',(.5,.5)));b=zoom(b,1+k*(1-u),par.get('c',(.5,.5)))
    l=cv2.GaussianBlur((b if par.get('de','b')=='b' else a).max(2),(0,0),5);l=np.clip(l*1.2,0,1);m=np.clip(ease(u*1.12+.03)*1.8-(1-l)*.8,0,1)[...,None];m=m*m*(3-2*m);return gam(lin(a)*(1-m)+lin(b)*m)
def inverse(a,b,u,par):
    # la plaque passe en negatif : etoiles noires -> lumieres ; puis B
    k=par.get('k',.5);c=par.get('c',(.5,.5));a=zoom(a,1+k*ease(u*.8),c);v=ease(u/.5);g=a.mean(2,keepdims=True)
    loc=cv2.resize(cv2.GaussianBlur(cv2.resize(g[...,0],(W//8,H//8),interpolation=cv2.INTER_AREA),(0,0),16),(W,H))[...,None];neg=np.clip((loc*1.02-g)/np.maximum(loc,.05)*par.get('f',2.0)-.25,0,1)*np.float32(par.get('col',(1,.95,.88)));a2=a*(1-v)+neg*v;w=ease((u-.42)/.55);b=zoom(b,1+.06*(1-u),c);return 1-(1-np.clip(a2*(1-w),0,1))*(1-np.clip(b*w,0,1))
TR=dict(fondu=fondu,zoom=zoomer,lumiere=lumiere,eclat=eclat,inverse=inverse)
def pano(a,b,u,par):
    # la camera file dans une direction (dx,dy) : A sort, B entre, avec flou de mouvement
    dx,dy=par['d'];n=9;du=1/par['n'];s=0
    ax=np.float32([[1,0,0],[0,1,0]])
    f=lambda v:ease(v)**1.0
    for i in range(n):
        v=min(1,max(0,u+(i/(n-1)-.5)*du*.9));e=f(v);e=e*e*(3-2*e)
        s=s+np.stack([0]) if 0 else s
        M=ax.copy();M[0,2]=-dx*W*e;M[1,2]=-dy*H*e;A=cv2.warpAffine(a,M,(W,H),borderMode=cv2.BORDER_REFLECT_101)
        M2=ax.copy();M2[0,2]=dx*W*(1-e);M2[1,2]=dy*H*(1-e);Bq=cv2.warpAffine(b,M2,(W,H),borderMode=cv2.BORDER_REFLECT_101)
        # bord fondu large entre les deux images
        if dy:q=(yy/H-(1-e if dy>0 else e))*np.sign(dy)
        else:q=(xx/W-(1-e if dx>0 else e))*np.sign(dx)
        m=np.clip(q/.5+.5,0,1);m=(m*m*(3-2*m))*1.0;m=m*(min(1,e*4))+0;m=np.maximum(m,ease((e-.75)*4))[...,None];s=s+lin(A)*(1-m)+lin(Bq)*m
    return gam(s/n)
def points(im,n,seuil=.45,graine=1,zone=None):
    g=cv2.GaussianBlur(im.max(2),(0,0),1.5)
    if zone:z=np.zeros_like(g);z[int(zone[1]*H):int(zone[3]*H),int(zone[0]*W):int(zone[2]*W)]=1;g=g*z
    r=np.random.default_rng(graine);mx=(g>=cv2.dilate(g,np.ones((9,9))))&(g>seuil);y,x=np.nonzero(mx)
    if len(x)<n:y2,x2=np.nonzero(g>seuil*.8);k=r.choice(len(x2),min(len(x2),n-len(x)),replace=False);x=np.r_[x,x2[k]];y=np.r_[y,y2[k]]
    k=r.permutation(len(x))[:n];return np.c_[x[k],y[k]].astype('f4')
def grains(a,b,u,par):
    # des grains de lumiere quittent A et vont former B
    P0,P1=par['p0'],par['p1'];N=min(len(P0),len(P1));r=np.random.default_rng(4);ph=r.random(N)*.30;ang=r.random(N)*6.283;am=r.uniform(40,190,N);sz=r.uniform(1.0,2.6,N);col0,col1=np.float32(par['c0']),np.float32(par['c1'])
    L=np.zeros((H,W,3),'f4')
    for tr in range(10):
        v=u-tr*.0022
        if v<0:continue
        w=np.clip((v-ph)/.66,0,1);e=w*w*(3-2*w);b_=np.sin(np.pi*e);x=P0[:N,0]*(1-e)+P1[:N,0]*e+np.cos(ang+2.2*e)*am*b_;y=P0[:N,1]*(1-e)+P1[:N,1]*e+np.sin(ang+2.2*e)*am*b_-60*b_
        al=np.clip(w/.12,0,1)*np.clip((1.0-v)/.25,0,1)*(.42-.04*tr)
        for i in range(N):
            if al[i]>.01 and 3<x[i]<W-4 and 3<y[i]<H-4:
                X,Y=int(x[i]),int(y[i]);fx,fy=x[i]-X,y[i]-Y;c=(col0*(1-e[i])+col1*e[i])*al[i]*sz[i]
                L[Y,X]+=c*(1-fx)*(1-fy);L[Y,X+1]+=c*fx*(1-fy);L[Y+1,X]+=c*(1-fx)*fy;L[Y+1,X+1]+=c*fx*fy
    g=cv2.GaussianBlur(L,(0,0),1.5)*9+cv2.resize(cv2.GaussianBlur(cv2.resize(L,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),3.5),(W,H))*30
    s=lin(a)*(1-ease((u-.12)/.5))+lin(b)*ease((u-.45)/.5);return gam(1-(1-np.clip(s,0,1))*(1-np.clip(g,0,1)))
def globe(a,b,u,par):
    # la Terre de A retrecit et rejoint la petite Terre de B
    (cx,cy,r0),(dx,dy,r1)=par['a'],par['b'];e=ease(u);k=(r1/r0)**e;X=cx+(dx-cx)*e;Y=cy+(dy-cy)*e;M=np.float32([[k,0,(X-k*cx)*W],[0,k,(Y-k*cy)*H]]);A=cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_AREA,borderValue=0)
    q=np.maximum(np.abs((xx-X*W)/(k*W*.5)),np.abs((yy-Y*H)/(k*H*.5)));A=A*np.clip((1.0-q)/.25,0,1)[...,None] if u>.02 else a*(1-u*0)
    f=ease((u-.80)/.2);w=ease((u-.25)/.6);disc=np.clip((np.hypot(xx-dx*W,yy-dy*H)/(r1*W)-1.05)/.35,0,1)[...,None];B_=lin(b)*w*(disc*(1-f)+f);return gam(1-(1-np.clip(lin(A)*(1-f),0,1))*(1-np.clip(B_,0,1)))
TR.update(pano=pano,grains=grains,globe=globe)

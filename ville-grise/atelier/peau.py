# Le caméléon : la silhouette du dessin de Nicolas, gonflée en volume, puis queue et pattes fondues dedans.
import numpy as np, sys
from skimage import io, measure
from scipy import ndimage as N
S=sys.argv[1]; pas=2.2                                   # taille d'un cube, en unités du dessin
im=io.imread(S+'/av/corps.png')[...,0]>128              # 1500 x 1000 = 750 x 500 unités, origine (-25,-50)
X=np.arange(30,720,pas); Y=np.arange(20,380,pas); Z=np.arange(-112,112.1,pas)
m=im[((Y+50)*2).astype(int)[:,None],((X+25)*2).astype(int)[None,:]]
h=np.zeros(m.shape); 
for k in range(6000):                                    # gonflage : une membrane tendue sur la silhouette
    g=.25*(np.roll(h,1,0)+np.roll(h,-1,0)+np.roll(h,1,1)+np.roll(h,-1,1))+pas*pas*.25*1.0; h=np.where(m,g,0)
ep=np.sqrt(np.maximum(h,0)*2.0); ep=ep*62/ep.max(); print('épaisseur',ep.max())
gx,gy,gz=np.meshgrid(X,Y,Z,indexing='xy')
V=(np.abs(gz)<ep[...,None])
def tube(P,pro=1):
    global V
    P=np.array(P,float)
    for a,b in zip(P[:-1],P[1:]):
        n=max(2,int(np.linalg.norm(b[:3]-a[:3])/4))
        for t in np.linspace(0,1,n):
            x,y,z,r=a+(b-a)*t; i=(np.abs(X-x)<=r+3); j=(np.abs(Y-y)<=r+3); k=(np.abs(Z-z)<=r+3)
            I=np.ix_(j,i,k); V[I]|=(gx[I]-x)**2+(gy[I]-y)**2+(gz[I]-z)**2<r*r
c=np.array([603,268]); Q=[(470,190,0,58),(520,184,0,46),(556,176,0,38)]
for t in np.linspace(0,1,90):
    a=np.radians(-102+640*t); r=91*(1-t)**.92+9; Q.append((c[0]+r*np.cos(a),c[1]+r*np.sin(a),0,30*(1-t)**.9+7.5))
tube(Q)
for s in (-1,1):
    for (hx,hy),(gx_,gy_),(px,py) in [((262,252),(226,300),(250,338)),((462,252),(500,300),(462,338))] if s<0 else [((312,262),(340,304),(314,338)),((412,262),(384,304),(404,338))]:
        tube([(hx,hy,s*30,27),(gx_,gy_,s*62,16),(px,py,s*50,13)])
        for d in (-1,1): tube([(px,py,s*50,13),(px+d*17,py+7,s*46,10.5),(px+d*24,py+16,s*42,8)])
d=N.distance_transform_edt(V)-N.distance_transform_edt(~V); d=N.gaussian_filter(d,2.1)
v,f,n,_=measure.marching_cubes(d,0); x=X[0]+v[:,1]*pas; y=Y[0]+v[:,0]*pas; z=Z[0]+v[:,2]*pas
np.savez(S+'/ville/peau.npz',v=np.c_[x/100,z/100,(354-y)/100],f=f[:,::-1],xb=(x+np.tan(np.radians(10))*y),ep=ep,X=X,Y=Y)
print(len(v),len(f))

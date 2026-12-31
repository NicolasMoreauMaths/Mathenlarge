from moteur import *
from concurrent.futures import ProcessPoolExecutor as P
def f(a):
    c=Clip(*a);return (np.hstack([cv2.resize(c.image(t),(640,360),interpolation=3) for t in(.3,c.D-.3)])*255).astype('u1')
L=[(f_,str(i)) for f_,n in(('ada',8),('curie',7),('leavitt',7)) for i in range(1,n+1)]
with P(3) as e:R=list(e.map(f,L))
for (a,p),r in zip(L,R):cv2.putText(r,f'{a[0]}{p}',(8,30),0,1,(0,255,255),2)
R+= [R[0]*0]*(24-len(R))
cv2.imwrite('p.jpg',np.vstack([np.hstack(R[i:i+2]) for i in range(0,24,2)]))

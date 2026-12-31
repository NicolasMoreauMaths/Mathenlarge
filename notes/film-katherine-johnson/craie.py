import cv2,numpy as np
r=np.random.default_rng(2);W,H=4200,2100
def p(n):return 255-cv2.imread(f'rapport/h-{n:02d}.png',0)
def crop(n,x0,y0,x1,y1):im=p(n);h,w=im.shape;return im[int(y0*h):int(y1*h),int(x0*w):int(x1*w)].astype('f4')/255
A=np.zeros((H,W),'f4');T=np.zeros((H,W),'f4')
def pose(c,x,y,w,t0,t1,ep=1.2):
    h=int(c.shape[0]*w/c.shape[1]);c=cv2.GaussianBlur(cv2.resize(c,(w,h),interpolation=cv2.INTER_CUBIC),(0,0),ep*1.3);c=np.clip((c-.20)*3.2,0,1);print(w,h)
    yy,xx=np.mgrid[:h,:w].astype('f4');nx=cv2.GaussianBlur(r.standard_normal((h,w)).astype('f4'),(0,0),26)*70;ny=cv2.GaussianBlur(r.standard_normal((h,w)).astype('f4'),(0,0),26)*70;c=cv2.remap(c,xx+nx,yy+ny,1)
    A[y:y+h,x:x+w]=np.maximum(A[y:y+h,x:x+w],c);q=t0+(t1-t0)*(xx/w*.75+yy/h*.25);T[y:y+h,x:x+w]=np.where(T[y:y+h,x:x+w]>0,T[y:y+h,x:x+w],q)
c28=crop(28,.265,.135,.985,.43);c28=np.clip(c28-cv2.morphologyEx(cv2.GaussianBlur(c28,(0,0),1),cv2.MORPH_OPEN,np.ones((41,41)))-.12,0,1)*1.25;pose(c28,130,130,2181,.02,.34,1.8)
pose(crop(30,.20,.570,.74,.810),2640,90,1180,.30,.60,1.5)
pose(crop(7,.42,.272,.63,.332),200,1440,760,.36,.50,1.3)
pose(crop(7,.42,.750,.63,.835),1080,1400,760,.46,.60,1.3)
pose(crop(20,.187,.312,.81,.468),2020,960,1900,.55,.85,1.3)
pose(crop(6,.415,.630,.60,.690),3500,1640,600,.75,.92,1.3)
A[:1300,2272:2330]=0
gr=np.clip(.5+cv2.GaussianBlur(r.standard_normal((H,W)).astype('f4'),(0,0),1.4)*1.6,0,1);A=A*(.45+.55*gr)
po=cv2.GaussianBlur(A,(0,0),14)*.5+cv2.resize(cv2.GaussianBlur(r.standard_normal((H//20,W//20)).astype('f4'),(0,0),6),(W,H))*.8
# traces d'effacement horizontales
s=cv2.GaussianBlur(cv2.resize(r.standard_normal((H//6,W//120)).astype('f4'),(W,H),interpolation=cv2.INTER_CUBIC),(0,0),3)*.022
P=np.clip(.10+po*.35+s,0,1)
cv2.imwrite('craie.png',(np.dstack([P,T,A])*255).astype('u1'));cv2.imwrite('n.jpg',cv2.resize((np.clip(P*.35+A,0,1)*255).astype('u1'),(1600,800),interpolation=3))

import cv2,numpy as np
c=cv2.imread('terre/a.jpg');cv2.imwrite('terre/sol.jpg',cv2.resize(c,(8192,4096),interpolation=cv2.INTER_CUBIC),[1,93])
n=cv2.imread('terre/c.tif').astype('f4');s=cv2.resize(c,(8192,4096)).astype('f4')
# nuages : ce que la version « avec nuages » a de plus clair et de moins colore
mi=n.min(2);d=np.clip((mi-70)/150,0,1)*np.clip(1-(n.max(2)-mi)/70,0,1);cv2.imwrite('terre/nuages.jpg',(d*255).astype('u1'),[1,93]);cv2.imwrite('terre/lune.jpg',cv2.imread('terre/lune4k'),[1,95])
o=cv2.resize(np.hstack([cv2.resize(n,(1000,500)),cv2.cvtColor(cv2.resize(d*255,(1000,500)),8)]).astype('u1'),(2000,500));cv2.imwrite('n.jpg',o)
for a,b in(('p1','j-01'),('p2','j-03'),('p6','j-06'),('p28','j-28'),('p20','j-20'),('p30','j-30'),('p12','j-12')):
    m=cv2.imread(f'rapport/{b}.jpg').astype('f4');h,w=m.shape[:2];m=m[int(.01*h):int(.93*h),int(.02*w):int(.97*w)]
    if a=='p28':m[:, :int(.17*w)]=250;m[int(.80*h):]=250;m[:,int(.93*w):]=250
    m=255*(m/255)**1.5;e_=cv2.erode(m,np.ones((3,3)))*.75+m*.25 if a in('p1','p2') else m
    if a=='p1':e_[:int(.40*len(m))]=m[:int(.40*len(m))]
    m=e_
    r=np.random.default_rng(3);g=cv2.GaussianBlur(cv2.resize(r.standard_normal((40,30)).astype('f4'),(m.shape[1],m.shape[0]),interpolation=cv2.INTER_CUBIC),(0,0),20)
    m=(m/255)*(np.float32([.80,.90,.95])*(1+.018*g[...,None])*255);cv2.imwrite(f'feuille-{a}.jpg',np.clip(m,0,255),[1,93])

import numpy as np,cv2
r=np.random.default_rng(4);W,H=3600,2700;S=2
im=np.ones((H,W),'f4')*.80;yy,xx=np.mgrid[:H,:W].astype('f4')
im*=1-.22*(((xx/W-.5)*1.6)**2+((yy/H-.5)*1.6)**2);im+=cv2.GaussianBlur(r.standard_normal((H,W)).astype('f4'),(0,0),1.1)*.045+cv2.resize(cv2.GaussianBlur(r.standard_normal((H//30,W//30)).astype('f4'),(0,0),3),(W,H),interpolation=cv2.INTER_CUBIC)*.10
V=[(1500,1130,13),(1930,1400,17),(2230,1610,11),(1720,1560,9),(2420,1290,14)]
D=np.zeros((H,W),'f4')
def et(x,y,a,s):
    k=int(s*4)+2;x0,y0=int(x),int(y)
    if any((x-a_)**2+(y-b_)**2<(c_*3.4+s*2)**2 for a_,b_,c_ in V):return
    if not(k<x0<W-k-1 and k<y0<H-k-1):return
    g=np.exp(-(((np.mgrid[-k:k+1,-k:k+1]-np.array([y-y0,x-x0]).reshape(2,1,1))**2).sum(0))/(2*s*s));D[y0-k:y0+k+1,x0-k:x0+k+1]+=a*g
def lot(n,cx=None,cy=None,sx=0,sy=0,an=0,d=1.):
    m=r.pareto(1.45,n);
    for q in m:
        if cx is None:x,y=r.uniform(0,W),r.uniform(0,H)
        else:a,b=r.normal(0,sx),r.normal(0,sy);x,y=cx+a*np.cos(an)-b*np.sin(an),cy+a*np.sin(an)+b*np.cos(an)
        q=min(q,60)*d;et(x,y,min(6,.45+q*.32),1.6+min(8.5,q**.60*.8))
lot(5200);lot(5200,1900,1350,520,230,.45,.55);lot(1500,1750,1300,200,110,.5,.6);lot(260,720,560,30,30)
nb=cv2.GaussianBlur(np.exp(-((((xx-1900)*np.cos(.45)+(yy-1350)*np.sin(.45))/620)**2+((-(xx-1900)*np.sin(.45)+(yy-1350)*np.cos(.45))/270)**2)),(0,0),9)
d=1-np.exp(-(D+nb*.20));im=im*(1-.96*d)
c=np.stack([im*.80,im*.93,im],-1)
ink=np.zeros((H*2//2,W),'f4')
def cercle(x,y,R_):
    p=[];a0=r.uniform(0,6)
    for i in range(70):a=a0+i/62*6.283;q=R_*(1+.05*np.sin(a*2+a0)+.0022*i);p.append((int(8*(x+q*np.cos(a))),int(8*(y+q*np.sin(a)))))
    cv2.polylines(ink,[np.array(p)],False,1,4,cv2.LINE_AA,3)
for x,y,s in V:cercle(x,y,s*4.4)
PO=[(a,b) for a,b,_ in V]
while len(PO)<20:
    x,y=r.normal(1900,560),r.normal(1350,300)
    if min((x-a)**2+(y-b)**2 for a,b in PO)>150**2:PO.append((x,y));cercle(x,y,r.uniform(24,34))
ink=cv2.GaussianBlur(ink,(0,0),1.0);c=c*(1-ink[...,None]*np.float32([.35,.72,.80])*.95)
cv2.imwrite('plaque.jpg',np.clip(c,0,1)*255,[1,94])

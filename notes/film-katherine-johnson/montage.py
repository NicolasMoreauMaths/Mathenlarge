# monte les images calculees : interpolation, halo, titres, grain, video
import cv2,numpy as np,sys,os,glob,subprocess,math
from PIL import Image,ImageDraw,ImageFont
from flot import flot,inter
IMG=os.environ.get('IMG','img')
FT='/tmp/claude-0/s/785320219814/scratchpad/film/fonts/'
W,H,FPS=1920,1080,24
DUR={'1':12,'9':12,'2':10,'3':11,'4':8.5,'5':10,'6':10,'7':9,'8':13}
exec(open('titres.py').read())
def ease(a):a=min(1,max(0,a));return a*a*(3-2*a)
_c={}
def ligne(txt,style):
    k=(txt,style)
    if k in _c:return _c[k]
    f,c,esp=STY[style];fo=ImageFont.truetype(FT+f,c);xs=[];x=0
    for i,ch in enumerate(txt):xs.append(x);x+=fo.getlength(txt[:i+1])-fo.getlength(txt[:i])+esp
    a,d=fo.getmetrics();im=Image.new('L',(int(x-esp)+8,a+d+8),0);dr=ImageDraw.Draw(im)
    for ch,p in zip(txt,xs):dr.text((p+4,4),ch,font=fo,fill=255)
    _c[k]=np.asarray(im).astype('f4')/255;return _c[k]
def titres(im,p,t):
    out=im
    for ti in TIT.get(p,[]):
        t0,t1,x,y,al,style,txt=ti[:7]
        if not t0<=t<=t1:continue
        e=ease((t-t0)/1.1)*ease((t1-t)/.7);L=ligne(txt,style);h,w=L.shape;s=1+.012*(t-t0)
        X=x*W-(0 if al=='g' else w*s/2 if al=='c' else w*s);Y=y*H-h*s/2
        M=np.float32([[s,0,X],[0,s,Y]]);m=cv2.warpAffine(L,M,(W,H),flags=cv2.INTER_CUBIC)
        fl=(1-e)*7
        if fl>.3:m=cv2.GaussianBlur(m,(0,0),fl)
        m=np.clip(m*e,0,1);q=cv2.resize(cv2.GaussianBlur(cv2.resize(m,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),9),(W,H))
        out=out*(1-.34*np.clip(q*2.2,0,1)[...,None]);col=np.float32(COUL[p])
        out=out*(1-m[...,None])+m[...,None]*np.float32([.88,.95,1.0])+q[...,None]*col*.30
    return out
yy,xx=np.mgrid[:H,:W].astype('f4');vig=1-.42*np.clip((((xx/W-.5)*1.25)**2+((yy/H-.5)*1.1)**2)*2,0,1)[...,None]**1.3
def finir(im,p,t,D,n):
    im=cv2.resize(im,(W,H),interpolation=cv2.INTER_CUBIC) if im.shape[1]!=W else im
    im=np.clip(im,0,1)**GAM[p];im=im+.35*(im-cv2.GaussianBlur(im,(0,0),1.3));im=np.clip(im,0,1)
    pt=cv2.resize(im,(W//4,H//4),interpolation=cv2.INTER_AREA);lu=np.clip((pt-.52)/.48,0,1)**1.3
    b=sum(k*cv2.GaussianBlur(lu,(0,0),s) for k,s in((.30,5),(.26,16),(.30,46)));b=cv2.resize(b,(W,H),interpolation=cv2.INTER_LINEAR)*np.float32((1.0,.95,.95))
    if p in HAUT:im=im*(1-HAUT[p]*np.clip((.34-yy/H)/.26,0,1)[...,None]**1.2)
    if p in GRAD:im=im*(1-GRAD[p]*np.clip((yy/H-.52)/.26,0,1)[...,None]**1.2)
    im=1-(1-im)*(1-np.clip(b*BLOOM.get(p,1),0,1));im=im*vig;im=titres(im,p,t)
    fi,fo=FONDU.get(p,(.5,.5));e=(ease(t/fi) if fi else 1)*(ease((D-t)/fo) if fo else 1);im=im*e
    r=np.random.default_rng(n);g=cv2.GaussianBlur(r.standard_normal((H,W)).astype('f4'),(0,0),.8)[...,None];return np.clip(im+g*.017*(.35+im.mean(2,keepdims=True)),0,1)
def lire(f):a=cv2.imread(f,-1);return a[...,:3].astype('f4')/(65535 if a.dtype==np.uint16 else 255)
def plan(p,sortie):
    D=DUR[p];K=sorted((int(os.path.basename(f)[:-4]),f) for f in [q for q in glob.glob(f'{IMG}/{p}/*.png') if '_tmp' not in q]);N=round(D*FPS);v=sorti(sortie);i=0;ca={}
    for n in range(N):
        while i+1<len(K)-1 and K[i+1][0]<=n:i+=1
        a,b=K[i],K[min(i+1,len(K)-1)]
        for k in list(ca):
            if k not in(a[0],b[0],'f'):del ca[k]
        for k,f in(a,b):
            if k not in ca:ca[k]=lire(f)
        u=(n-a[0])/max(1,b[0]-a[0])
        if u<=0 or a is b:im=ca[a[0]]
        elif u>=1:im=ca[b[0]]
        else:
            if ca.get('f',(0,))[0]!=(a[0],b[0]):ca['f']=((a[0],b[0]),flot(ca[a[0]],ca[b[0]]),flot(ca[b[0]],ca[a[0]]))
            im=inter(ca[a[0]],ca[b[0]],ca['f'][1],ca['f'][2],u)
            im=im+{'2':.15,'5':.2}.get(p,.1)*4*u*(1-u)*(im-cv2.GaussianBlur(im,(0,0),1.2)) # compense la douceur des images reconstituees
        v.stdin.write((finir(im,p,n/FPS,D,n)*255+.5).astype('u1').tobytes())
    v.stdin.close();v.wait()
def sorti(o):return subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','medium','-crf','15','-pix_fmt','yuv420p','-threads','2',o],stdin=subprocess.PIPE)
if __name__=='__main__':
    if sys.argv[1]=='fixe':
        for a in sys.argv[2:]:
            p,t,f=a.split(':');cv2.imwrite(f'f-{p}-{t}.jpg',finir(lire(f),p,float(t),DUR[p],1)*255,[1,92])
    else:
        for p in sys.argv[1:]:plan(p,f'plan-{p}.mp4')

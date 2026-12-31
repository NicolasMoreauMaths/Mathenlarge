# rend un morceau : python doc.py i... -> m/ii.mp4 (plan i + transition vers i+1)
from suite import *
import subprocess,time
R=chrono();N=len(R);G=[round(r['g']*FPS) for r in R];NT=[round(r['so']*FPS) for r in R];TOT=round((R[-1]['g']+R[-1]['L'])*FPS)
def morceau(i,sortie):
    ra=R[i];A=Clip(ra['f'],ra['p']);d=G[i]+(NT[i-1] if i else 0);f=G[i+1]+NT[i] if i+1<N else TOT;rb=R[i+1] if i+1<N else None;B_=par=None;tmp=sortie[:-4]+'_t.mp4'
    v=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','medium','-crf','14','-pix_fmt','yuv420p','-threads','2',tmp],stdin=subprocess.PIPE)
    for n in range(d,f):
        ta=(n-G[i])/FPS;im=A.image(source(ra,ta),n)
        if rb and n>=G[i+1]:
            if B_ is None:B_=Clip(rb['f'],rb['p']);par=prepare(ra['tr'],A,B_,ra,rb)
            tb=(n-G[i+1])/FPS;im=TR[ra['tr'][0]](im,B_.image(source(rb,tb),n+7),(n-G[i+1]+.5)/NT[i],par);im=titrer(im.astype('f4'),rb,tb)
        im=titrer(im.astype('f4'),ra,ta)
        e=ease(n/(1.8*FPS))*ease((TOT-n)/(2.6*FPS));v.stdin.write((np.clip(im*e,0,1)*255+.5).astype('u1').tobytes())
    v.stdin.close();v.wait();os.rename(tmp,sortie)
if __name__=='__main__':
    os.makedirs('m',exist_ok=True)
    for i in map(int,sys.argv[1:]):
        o=f'm/{i:02d}.mp4'
        if os.path.exists(o):continue
        t=time.time();morceau(i,o);print('MORCEAU',i,R[i]['f'],R[i]['p'],round(time.time()-t),flush=True)

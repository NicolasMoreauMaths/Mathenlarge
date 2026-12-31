import subprocess,numpy as np
from suite import chrono
SR=48000;S='/home/user/Mathenlarge/femmes-de-science/sons/';M='../leavitt/mus/';R=chrono();T=R[-1]['g']+R[-1]['L']+GEN if (GEN:=9.) else 0
def lire(f):return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').reshape(-1,2)
def deb(f,p):return [r for r in R if (r['f'],r['p'])==(f,p)][0]
n=int(T*SR);o=np.zeros((n,2),'f4');t=np.arange(n)/SR
def rms(x):q=x[:len(x)//SR*SR].reshape(-1,SR*2);e=np.sqrt((q**2).mean(1));return np.sqrt((e[e>e.max()*.2]**2).mean())
def mus(f,a,b,d0,fi=3.5,fo=4.,g=1.):
    m=lire(f);m=m/rms(m)*.1*g;m=m[int(d0*SR):];i=int(a*SR);k=min(int((b-a)*SR),len(m),n-i);x=np.arange(k)/SR;L=k/SR;env=np.sqrt(np.clip(x/fi,0,1))*np.sqrt(np.clip((L-x)/fo,0,1));o[i:i+k]+=m[:k]*env[:,None];print(f[-12:],round(a,1),round(a+L,1),'dispo',round(len(m)/SR,1))
c,l,j,g=[deb(*x)['g'] for x in(('curie','1'),('leavitt','1'),('johnson','1'),('galerie','2'))];X=3.
mus(S+'sentier.mp3',0,c+X,0,fi=2.5,fo=5);mus(S+'hangar.mp3',c-1,l+X,0,fo=5);mus(M+'ice.mp3',l-1,j+X,0,fo=5);mus(M+'nov.mp3',j-1,g+3,float(__import__('os').environ.get('NOV','0')),fo=6);mus(S+'sentier.mp3',g-1.5,T,0,fi=4,fo=7)
# vent sur le lac
v=lire(S+'vent.mp3');r=deb('leavitt','5');i=int((r['g']-.5)*SR);k=int((r['L']+1)*SR);v=np.tile(v,(k//len(v)+1,1))[:k];x=np.arange(k)/k;o[i:i+k]+=v/rms(v)*.022*(np.sin(np.pi*x)**.7)[:,None]
# grondement du decollage : bruit grave filtre
r=deb('johnson','4');k=int((r['L']+1.5)*SR);z=np.random.default_rng(1).standard_normal((k,2));F=np.fft.rfft(z,axis=0);fr=np.fft.rfftfreq(k,1/SR)[:,None];z=np.fft.irfft(F*(1/(1+(fr/75)**4)+.10/(1+(fr/420)**2))*(fr>28),k,axis=0);x=np.arange(k)/SR;L=k/SR;i=int((r['g']+.6)*SR);o[i:i+k]+=(z/z.std()*.040*(np.clip(x/2.5,0,1)*np.clip((L-x)/3.0,0,1))[:,None]).astype('f4')
o*=.8/np.abs(o).max();subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-15:TP=-1.5:LRA=11','-ar','48000','son.wav'],input=o.astype('f4').tobytes())
q=subprocess.run(['ffmpeg','-hide_banner','-i','son.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;print([a.strip() for a in q[-900:].split('\n') if 'I:' in a or 'Peak:' in a])
w=lire('son.wav');print(' '.join(f'{np.sqrt((w[i*5*SR:(i+1)*5*SR]**2).mean())*100:.0f}' for i in range(int(T//5))))

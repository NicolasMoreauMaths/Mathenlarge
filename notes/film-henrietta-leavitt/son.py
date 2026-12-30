import subprocess,numpy as np
SR=48000;D='/home/user/Mathenlarge/femmes-de-science/sons/';T=78.5+5.
def lire(f):return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',D+f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').reshape(-1,2)
D='mus/';m=lire('ice.mp3');b=[np.sqrt((m[i*SR:(i+1)*SR]**2).mean()) for i in range(len(m)//SR)];print('morceau',' '.join(f'{x*100:.0f}' for x in b))
import sys;d0=float(sys.argv[1]) if len(sys.argv)>1 else 0
n=int(T*SR);t=np.arange(n)/SR;I=lambda xs,ys:np.interp(t,xs,ys)[:,None]
m=m[int(d0*SR):][:n];o=np.zeros((n,2));o[:len(m)]=m
o*=I([0,2.5,73,82],[0,1,1,0]);o*=.85/np.abs(o).max()
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-15:TP=-1.5:LRA=11','-ar','48000','son.wav'],input=o.astype('f4').tobytes())
r=subprocess.run(['ffmpeg','-hide_banner','-i','son.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;print([l.strip() for l in r[-900:].split('\n') if 'I:' in l or 'Peak:' in l])

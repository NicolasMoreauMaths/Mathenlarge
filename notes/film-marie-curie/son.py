import subprocess,numpy as np,cv2
SR=48000;D='/home/user/Mathenlarge/femmes-de-science/sons/';T=74.
def lire(f):return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',D+f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').reshape(-1,2)
n=int(T*SR);t=np.arange(n)/SR;I=lambda xs,ys:np.interp(t,xs,ys)[:,None]
m=lire('hangar.mp3')[:n];o=np.zeros((n,2));dep=int(.8*SR);o[dep:dep+len(m)]+=m[:n-dep]
NOIR=18+1.9
o*=I([0,2.5,NOIR-.3,NOIR+.25,NOIR+1.4,NOIR+4.5,64,69,73.5],[.0,1,1,.10,.12,1.15,1.15,.9,0])
v=lire('vent.mp3');v=np.tile(v,(int(n/len(v))+1,1))[:n];o+=v*I([0,1.5,NOIR,NOIR+.4,NOIR+3,30,66,73],[0,.35,.3,.6,.55,.22,.2,0])
# souffle sur la lampe : le vent, bref et filtre
k=int(.55*SR);s=v[SR*3:SR*3+k]*np.interp(np.arange(k)/SR,[0,.12,.3,.55],[0,1,.7,0])[:,None];s=s-cv2.blur(s.astype('f4'),(1,61));a=int((NOIR-.22)*SR);o[a:a+k]+=s/np.abs(s).max()*.22
o*=.80/np.abs(o).max();o=np.tanh(o*1.1)/np.tanh(1.1)
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','son.wav'],stdin=subprocess.PIPE);p.communicate(o.astype('f4').tobytes())
b=[np.sqrt((o[i*SR:(i+1)*SR]**2).mean()) for i in range(int(T))];print(' '.join(f'{x*100:.0f}' for x in b))

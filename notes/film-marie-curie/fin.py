# carton final puis assemblage
import numpy as np,subprocess,sys,cv2
import montage as M
C=["Modèles et textures : Poly Haven (CC0)","Musique : « Another August », The Cynic Project","Portrait : Wikimedia Commons, vers 1920"]
v=M.sorti('plan-8.mp4');N=5*24
M.TIT['8']=[(.3,4.6,.5,.40+.065*i,'c','petit',c) for i,c in enumerate(C)];M.COUL['8']=(.3,.3,.3)
for n in range(N):
    im=M.titres(np.zeros((M.H,M.W,3),'f4'),'8',n/24);v.stdin.write((np.clip(im*.8,0,1)*255).astype('u1').tobytes())
v.stdin.close();v.wait()
open('l.txt','w').write(''.join(f"file 'plan-{i}.mp4'\n" for i in range(1,9)))
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-i','l.txt','-i','son.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',sys.argv[1]],check=True)

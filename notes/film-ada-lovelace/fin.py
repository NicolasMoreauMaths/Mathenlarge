# carton final puis assemblage
import numpy as np,subprocess,sys,cv2
import montage as M
C=['Modèles et textures : Poly Haven (CC0)','Musique : joth et extenz (CC0)','Note G : tableau original de 1843, domaine public','Portrait attribué à A. E. Chalon, vers 1840']
v=M.sorti('plan-9.mp4');N=5*24
M.TIT['9']=[(.3,4.6,.5,.40+.065*i,'c','petit',c) for i,c in enumerate(C)];M.COUL['9']=(.3,.3,.3)
for n in range(N):
    im=M.titres(np.zeros((M.H,M.W,3),'f4'),'9',n/24);v.stdin.write((np.clip(im*.8,0,1)*255).astype('u1').tobytes())
v.stdin.close();v.wait()
open('l.txt','w').write(''.join(f"file 'plan-{i}.mp4'\n" for i in range(1,10)))
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-i','l.txt','-i','son.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',sys.argv[1]],check=True)

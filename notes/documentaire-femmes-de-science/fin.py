# generique + assemblage : python fin.py sortie.mp4   (python fin.py carton -> carton.png)
import sys,subprocess,glob
import numpy as np
from PIL import Image,ImageDraw,ImageFont
W,H,FPS,D=1920,1080,24,9
F=lambda n,s:ImageFont.truetype('../film/fonts/'+n,s)
L=[('cg.ttf',46,'FEMMES DE SCIENCE',60),('cg.ttf',30,'Ada Lovelace   ·   Marie Curie   ·   Henrietta Leavitt   ·   Katherine Johnson',70),
('cgi.ttf',28,'Portraits',42),('cg.ttf',27,'attribué à A. E. Chalon, vers 1840   ·   Henri Manuel, vers 1920   ·   anonyme, vers 1898   ·   NASA, 1971',64),
('cgi.ttf',28,'Décors, objets et matières',42),('cg.ttf',27,'Poly Haven (CC0)',64),
('cgi.ttf',28,'Images et documents',42),('cg.ttf',27,'NASA   ·   NASA/JPL-Caltech   ·   rapport NASA TN D-233, T. H. Skopinski et K. G. Johnson, 1960',64),
('cgi.ttf',28,'Musiques (CC0)',42),('cg.ttf',27,'joth et extenz   ·   The Cynic Project : « Another August », « Icy Realm », « November Snow »',80),
('cgi.ttf',28,'Les décors sont des évocations, pas des reconstitutions exactes.',0)]
im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im);y=(H-sum(l[3] for l in L))/2
for f,s,t,h in L:
    fo=F(f,s);assert d.textlength(t,fo)<W-120,t
    d.text((W/2,y),t,(236,226,205) if f=='cg.ttf' else (176,160,130),fo,anchor='mm');y+=h
if sys.argv[1]=='carton':im.save('carton.png');sys.exit()
a=np.asarray(im)[...,::-1].astype('f4')
v=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','medium','-crf','14','-pix_fmt','yuv420p','m/gen.mp4'],stdin=subprocess.PIPE)
for n in range(D*FPS):
    t=n/FPS;e=max(0,min(1,t/1.2,(D-t)/1.5));v.stdin.write((a*e+.5).astype('u1').tobytes())
v.stdin.close();v.wait()
m=[f'm/{i:02d}.mp4' for i in range(33)]+['m/gen.mp4']
open('liste.txt','w').write(''.join(f"file '{x}'\n" for x in m))
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-i','liste.txt','-i','son.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',sys.argv[1]],check=True)

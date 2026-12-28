# Vignettes de la salle d'essai, à partir des photos du robot. python3 outils/vignettes.py <dossier des photos> [préfixe]
import sys,glob,os,io,json,base64
from PIL import Image
d,pre=sys.argv[1],(sys.argv[2] if len(sys.argv)>2 else '');V={}
for f in sorted(glob.glob(f'{d}/{pre}*.png')):
    im=Image.open(f).convert('RGB');l,h=im.size;im=im.crop((0,0,l,min(h,l//2))).resize((320,160),Image.LANCZOS);t=io.BytesIO();im.save(t,'WEBP',quality=62);V[os.path.basename(f)[len(pre):-4]]='data:image/webp;base64,'+base64.b64encode(t.getvalue()).decode()
json.dump(V,open(os.path.join(os.path.dirname(__file__),'salle/vignettes.json'),'w'),separators=(',\n',':'));print(len(V),'vignettes')

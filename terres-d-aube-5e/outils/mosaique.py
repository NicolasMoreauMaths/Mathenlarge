# mosaique.py sortie largeur colonnes images…
import sys;from PIL import Image
o,w,c,*L=sys.argv[1:];w,c=int(w),int(c);I=[Image.open(f).convert('RGB') for f in L];I=[i.resize((w,round(i.height*w/i.width)),Image.LANCZOS) for i in I];h=max(i.height for i in I);M=Image.new('RGB',(w*c+4*(c-1),(h+4)*((len(I)+c-1)//c)))
for k,i in enumerate(I):M.paste(i,(k%c*(w+4),k//c*(h+4)))
M.save(o,quality=84)

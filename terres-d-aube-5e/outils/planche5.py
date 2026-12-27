# colle des photos : planche5.py sortie largeur colonnes fichiers…
import sys;from PIL import Image
o,l,c=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);I=[Image.open(f).convert('RGB') for f in sys.argv[4:]];w=l//c;I=[i.resize((w,round(i.height*w/i.width))) for i in I];h=max(i.height for i in I);P=Image.new('RGB',(l,h*-(-len(I)//c)))
for k,i in enumerate(I):P.paste(i,(k%c*w,k//c*h))
P.save(o)

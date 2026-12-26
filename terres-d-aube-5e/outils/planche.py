# planche.py <sortie> <colonnes> <largeur> images... : assemble des photos pour les regarder d'un coup
import sys;from PIL import Image;o,c,w,*F=sys.argv[1:];c=int(c);w=int(w);I=[Image.open(f).convert('RGB') for f in F];I=[i.resize((w,round(i.height*w/i.width))) for i in I];h=max(i.height for i in I);P=Image.new('RGB',(c*w,h*-(-len(I)//c)))
for k,i in enumerate(I):P.paste(i,(k%c*w,k//c*h))
P.save(o,quality=84)

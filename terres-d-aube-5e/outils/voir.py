# colle des images, chacune dans une case carrée. voir.py sortie colonnes case images…
import sys;from PIL import Image
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);F=sys.argv[4:];im=Image.new('RGB',(c*w,-(-len(F)//c)*w),(60,64,80))
for i,f in enumerate(F):a=Image.open(f).convert('RGBA');a.thumbnail((w-8,w-8));im.paste(a,(i%c*w+(w-a.width)//2,i//c*w+(w-a.height)//2),a)
im.save(o)

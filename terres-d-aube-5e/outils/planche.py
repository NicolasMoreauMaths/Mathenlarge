# colle des captures en planche : planche.py sortie.jpg colonnes fichiers…
import sys;from PIL import Image
out,cols,F=sys.argv[1],int(sys.argv[2]),sys.argv[3:];L=[Image.open(f) for f in F];w,h=L[0].size;r=(len(L)+cols-1)//cols;W=Image.new('RGB',(w*cols,h*r))
for i,im in enumerate(L):W.paste(im,((i%cols)*w,(i//cols)*h))
W.thumbnail((2000,2000));W.save(out,quality=84);print(W.size)

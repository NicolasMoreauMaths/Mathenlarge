# Planche d'ébauches de décors de duel : voir_arenes.py <largeur> <nom…> → rendu/ar.png
import sys;sys.argv,A=[sys.argv[0]],sys.argv[1:]
from finir_arene import *
W=int(A[0]);I=[Image.fromarray((peint(n,'aube',W)[0]*255+.5).astype(np.uint8)) for n in A[1:]];w,h=I[0].size;c=min(3,len(I))
P=Image.new('RGB',(c*(w+4),((len(I)+c-1)//c)*(max(i.height for i in I)+4)))
for i,x in enumerate(I):P.paste(x,(i%c*(w+4),i//c*(h+4)))
P.save(S+'/rendu/ar.png')

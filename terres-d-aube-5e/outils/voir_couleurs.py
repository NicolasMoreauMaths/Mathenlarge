# Test des couleurs : montre des captures telles que les voit une personne deutéranope (rouge et vert confondus).
# usage : python3 voir_couleurs.py sortie.jpg image1 image2 ...
import sys,numpy as np
from PIL import Image
M=np.array([[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.011820,.042940,.968881]]) # Machado, Oliveira, Fernandes 2009, sévérité 1
def lin(c):c=c/255;return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def srgb(c):c=np.clip(c,0,1);return(np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)*255).astype('uint8')
I=[Image.open(f).convert('RGB').resize((683,384)) for f in sys.argv[2:]]
o=Image.new('RGB',(683*2+6,len(I)*390))
for k,i in enumerate(I):
    o.paste(i,(0,k*390));o.paste(Image.fromarray(srgb(lin(np.asarray(i).astype(float))@M.T)),(689,k*390))
o.save(sys.argv[1],quality=88)

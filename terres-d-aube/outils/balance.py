# Découpe les trois morceaux mobiles de la grande balance -> jeu/images/duel/balance_*.webp, et affiche leurs places pour duels.json (« balance » -> « pieces »).
import os,json,numpy as np;from PIL import Image
S=__import__('os').environ['ATELIER'];os.makedirs(S+'/jeu/images/duel',exist_ok=True);R={}
for n in('fleau','plateau_g','plateau_d'):
    im=Image.open(S+f'/rendu/decor/morceau_balance_{n}_1920.png').convert('RGBA')
    if n=='fleau':a=im.getchannel('A');a.paste(0,(929,0,991,1080));im.putalpha(a) # le mât passe devant
    b=im.getchannel('A').point(lambda v:255*(v>8)).getbbox();im.crop(b).save(S+f'/jeu/images/duel/balance_{n}.webp',quality=90,method=5);R[n]=[b[0],b[1],b[2]-b[0],b[3]-b[1]]
print(json.dumps(R))

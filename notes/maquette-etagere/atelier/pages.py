"""Images du rendu → WebP et places.js. python3 pages.py <rendu> <maquette>"""
import json,sys,os
from PIL import Image
R,M=sys.argv[1:3]
for n in ['livres-couleur','livres-pale','livres-poussiere','meuble-pc','meuble-tel']: Image.open(f'{R}/{n}.png').save(f'{M}/img/{n}.webp',quality=86,method=6)
j=lambda n:json.load(open(f'{R}/{n}.json')); P={'livre':j('livres-couleur')}
for k in('pc','tel'): m=j('meuble-'+k); P[k]={'taille':m['taille'],'places':[[a,b,c] for a,b,c,_ in m['places']]}
open(f'{M}/places.js','w').write('/* fait par atelier/pages.py : où poser chaque livre (gauche, bas, droite) */\nconst PLACES = '+json.dumps(P)+';\n')

# Reprend des Familiers du premier jeu dans la suite : leurs planches et leurs réglages.   python familiers.py nom…
import json,shutil,sys;S='/atelier/'
A=json.load(open(S+'jeu/persos/persos.json'));f=S+'essai5/persos/persos.json';B=json.load(open(f))
for n in sys.argv[1:]:B[n]=A[n];shutil.copy(S+f'jeu/persos/{n}.webp',S+f'essai5/persos/{n}.webp')
json.dump(B,open(f,'w'),ensure_ascii=False,separators=(',',':'));print(len(B))

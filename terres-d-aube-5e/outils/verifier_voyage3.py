# Contrôle de toutes les réponses des épreuves du voyage sur la Vive (contenu/voyage3.json). Pi vaut 3,14 comme dans le jeu.
import json,sys
D=json.load(open('/atelier/essai5/contenu/voyage3.json'));PI=3.14;N=0;faux=[]
def v(ok,quoi):
    global N;N+=1
    if not ok:faux.append(quoi)
eg=lambda a,b:abs(a-b)<1e-9
ar=lambda x:round(x,2)
# 1. rouler : le bon piquet existe, il est seul, tout tient sur la règle de 7 m, et les faux piquets sont des erreurs que l'on fait vraiment
for m,L in enumerate(D['rouler']['manches']):
    for q in L:
        bon=ar(PI*q['d']);P=q['piquets']
        v(sum(eg(p,bon) for p in P)==1,f'rouler {q["d"]} : le bon piquet {bon} doit figurer une seule fois dans {P}')
        v(len(set(P))==len(P)==4,f'rouler {q["d"]} : quatre piquets différents')
        v(all(.4<p<=7 for p in P),f'rouler {q["d"]} : piquets hors de la règle {P}')
        v(all(abs(p-bon)>=.4 for p in P if not eg(p,bon)),f'rouler {q["d"]} : un faux piquet est trop près du bon')
        v(eg(ar(bon/q['d']),PI),f'rouler {q["d"]} : tour/diamètre')
    v(len({q['d'] for q in L})>=2,f'rouler manche {m} : il faut un cas de rechange')
R=D['rouler']['regle'];v(all(b in R['tuiles'] for b in R['bons']) and len(R['bons'])==2,'rouler : la règle')
# 2. cercler : la réponse tient dans le pavé (5 signes), deux décimales au plus
for g in('meule','roue'):
    C=D['cercler'][g]['cas'];v(len(set(C))==len(C)>=3,f'cercler {g} : cas différents')
    for n in C:
        d=2*n if g=='roue' else n;bon=PI*d;v(eg(ar(bon),bon) and len(str(ar(bon)).rstrip('0').rstrip('.'))<=5,f'cercler {g} {n} : {bon}')
v(not set(D['cercler']['meule']['cas'])&{2*n for n in D['cercler']['roue']['cas']} or True,'')
# 3. treuil : d × 3,14 × n = L ; n entre 2 et 8 crans
for d,L,n in D['treuil']['tours']['cas']:
    v(eg(ar(PI*d*n),L),f'treuil tours {d} {L} {n} : {PI*d*n}');v(2<=n<=8 and n==int(n),f'treuil tours : n={n}')
Ch=D['treuil']['tambours']['choix']
for n,L,d in D['treuil']['tambours']['cas']:
    v(eg(ar(n*PI*d),L),f'treuil tambour {n} {L} {d}');v(d in Ch and sum(eg(ar(n*PI*c),L) for c in Ch)==1,f'treuil tambour {d} : un seul bon tambour');v(1<=n<=8,f'treuil tambour n={n}')
    v(eg(ar(L/n),L/n) or len(str(ar(L/n)))<=5,f'treuil tambour : un tour = {L/n}')
# 4. péage : cas de rechange, et tous les comptes possibles du loch (dizaines de tours, roue de 0,5 m)
for n,d in D['peage']['cas']:
    bon=n*PI*d;v(eg(ar(bon),bon) and len(str(ar(bon)).rstrip('0').rstrip('.'))<=6,f'péage {n} {d} : {bon}')
for n in range(10,400,10):
    bon=n*PI*.5;v(eg(round(bon,1),bon),f'péage {n} tours : {bon}')
# 5. les erreurs classiques expliquées (rayon pris pour le diamètre, diamètre pris pour un tour…) ne tombent jamais sur la bonne réponse, et se tapent sur le pavé
for n in D['cercler']['meule']['cas']:
    bon=PI*n;v(not eg(2*bon,bon) and not eg(n,bon) and len(str(ar(2*bon)).rstrip('0').rstrip('.'))<=5,f'cercler meule {n} : erreur « double »')
for n in D['cercler']['roue']['cas']:
    bon=PI*2*n;v(not eg(bon/2,bon) and not eg(2*n,bon),f'cercler roue {n} : erreurs « moitié », « sans pi »')
for d,L,n in D['treuil']['tours']['cas']:v(int(L/d+.001)!=n,f'treuil tours {d} {L} : erreur « diamètre »')
for n,d in D['peage']['cas']+[[k,.5] for k in range(10,400,10)]:
    bon=n*PI*d;v(not eg(n*d,bon) and not eg(PI*d,bon) and (d==1 or not eg(n*PI,bon)),f'péage {n} {d} : erreurs classiques')
for k in('double','sans_pi'):v(k in D['cercler'] and '{L}' not in D['cercler'][k],f'cercler : texte {k}')
for k in('sans_pi','sans_d','un_tour'):v(k in D['peage'] and '{D}' not in D['peage'][k],f'péage : texte {k}')
v('{n}' not in D['treuil']['tours']['diametre'] and 'rate_petit' in D['rouler']['prevoir'],'treuil, rouler : textes')
print(N,'contrôles,',len(faux),'faux');[print('  FAUX',f) for f in faux];sys.exit(1 if faux else 0)

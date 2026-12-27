# Inventaire des retours après une erreur : pour chaque épreuve d'un fichier de contenu, les phrases dites quand l'élève se trompe.  python3 retours.py chapitre3 [long]
import json,sys
B='/atelier/essai5/contenu/'
SK={'titre','indices','bravo','consigne','valider','nom','unite','question','intro','debut','fin','suite','bouton','objectif','legende','note','but','merci'}
N=int(sys.argv[2]) if len(sys.argv)>2 else 170
def fb(d,pre=''):
    if isinstance(d,dict):
        for k,v in d.items():
            if isinstance(v,str) and k not in SK and len(v)>25 and not k.startswith('indice') and not k.startswith('bravo'):print(f'{pre}.{k}'[-46:],'|',v[:N])
            elif isinstance(v,(dict,list)) and k not in('scenes','causeries','notes','objectifs','agir','cas','variantes','lieux'):fb(v,pre+'.'+k)
    elif isinstance(d,list):
        for i,v in enumerate(d[:8]):
            if isinstance(v,dict):fb(v,pre+f'[{i}]')
D=json.load(open(B+sys.argv[1]+'.json'))
for k in D:
    if k not in('_lisez-moi','scenes','causeries','notes','objectifs','agir','titre','nom','fin','choix','questions','familiers'):fb(D[k],k)

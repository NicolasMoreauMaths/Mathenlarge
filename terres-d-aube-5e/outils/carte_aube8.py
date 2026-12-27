# Les Bas-Fonds au lever du soleil (chapitre 8, la dernière scène) : le plan du quartier de Naël (carte_fonds.py), sous la première lumière depuis soixante ans.
# Fabrique cinq/zones/aube8/carte.json (pour cinq/ruines.py).
import json,os
S='/atelier';C=json.load(open(S+'/cinq/zones/fonds/carte.json'))
C['_lisez-moi']="Les Bas-Fonds au lever du soleil (chapitre 8) : le plan de cinq/zones/fonds, sous une autre lumière. Fabriqué par outils/carte_aube8.py."
C['sous']='Les Bas-Fonds, le dernier matin';C['ambiance']={'ciel':'#b6ceff','force_ciel':2.3,'lune':'#ffb672','force_lune':9.5};C['sol']=dict(C['sol'],teinte='#8f869e',clair=1.0)
# au soleil, l'asphalte presque noir des rues ferait des rectangles sombres, comme des trous : les rues passent en béton clair
C['nappes']=[q[:4]+['beton']+q[5:] if q[4]=='asphalte' else q for q in C['nappes']]
os.makedirs(S+'/cinq/zones/aube8',exist_ok=True);json.dump(C,open(S+'/cinq/zones/aube8/carte.json','w'),ensure_ascii=False,indent=1);print('aube8',len(C['objets']))

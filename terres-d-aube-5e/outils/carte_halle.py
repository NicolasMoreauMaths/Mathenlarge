# Halle-Grain un jour de grand marché, soixante ans après le premier jeu. Même terrain, mêmes maisons. Fabrique contenu/zones/halle5/carte.json (pour atelier/decor.py).
import json,os
S='/atelier';D=json.load(open(S+'/jeu/contenu/zones/halle/carte.json'));G='Models/GLB format/';K=lambda k,f:f'../qt/og/{k}/z/{f}.glb'
D['_lisez-moi']='Halle-Grain, jour 2 : le grand marché. Fabriqué par outils/carte_halle.py à partir de la carte du premier jeu. Mêmes repères que la place sous verre (carte_verriere.py).';D['nom']='Halle-Grain';D['sous']='Le grand marché'
M=D['modeles']
A=json.load(open(S+'/jeu/contenu/zones/aurore/carte.json'))['modeles']
for n in('Etal_rouge','Etal_vert','Fanion_rouge','Fanion_vert','Banc_etal','Eolienne_b','Panneau_p','Poteau','Fromage','Pain','Chou'):M.setdefault(n,A[n])
FO=lambda f:'food/'+G+f+'.glb'
M.update({'Banc':['../oga7/grave/'+G+'bench.glb',1.0,0,{'nuance':[.522,.88,.8]}],'Citrouille':[FO('pumpkin'),.5,0],'Citrouille_p':[FO('pumpkin-basic'),.36,0],'Tente_m':['../oga5/pirate/'+G+'tower-watch.glb',3,0] if 0 else M['Etal_rouge'],'Caisse_v':['town/'+G+'planks.glb',.3,0]})
del M['Tente_m'],M['Caisse_v']
ot={(-2.6,-3.6),(2.6,-3.4),(2.6,-1.2),(5.8,-4.2),(4.1,-5.2),(4.4,-3.6),(21.9,1.1),(-4.4,-4.9),(10.6,-4.2),(16.2,2.2)}
O=[q for q in D['objets'] if (q[1],q[2]) not in ot]
B=[0,-4.2] # le banc : au milieu de la place, dos à la fontaine
O+=[['Banc',*B,0,1.05,.62],['Lampadaire',0,0,0,1,0] if 0 else ['Vase_2',-1.75,-4.0,0,1.25,.4],['Vase_2',1.75,-4.0,0,1.25,.4]]
# trois étals de plus, des citrouilles partout
O+=[['Etal_vert',-6.9,-8.2,164,1,1.0],['Etal_rouge',5.9,-7.4,-160,1,1.0],['Etal_vert',11.8,1.5,-74,1,1.0],['Stall_Cart_Empty',7.6,-3.6,-150,1.05,1.1]]
for x,y,r,e,n in((3.6,-8.6,0,1.1,0),(4.2,-8.9,40,.9,0),(3.3,-9.3,80,1,1),(4.0,-9.6,10,1.2,1),(-4.6,-9.2,30,1.1,0),(-5.2,-9.6,0,.9,1),(-8.6,-9.0,70,1,0),(6.7,4.6,0,1,1),(-7.6,3.0,0,1.1,0),(-3.4,-6.9,0,.9,1),(3.5,-6.6,20,.9,1),(12.2,-1.0,0,1.1,0),(12.8,-.6,50,.9,1),(-10.6,-3.8,0,1,0),(-11.2,-3.9,60,.8,1),(9.4,3.0,10,1,0)):O.append([['Citrouille','Citrouille_p'][n],x,y,r,e,.32])
O+=[['FarmCrate_Apple',7.6,-7.9,-20,1.1,.4],['FarmCrate_Carrot',-8.6,-7.5,20,1.1,.4],['Barrel_Apples',-5.2,-7.6,0,1,.45],['FarmCrate_Empty',10.6,2.6,10,1.1,.35],['Bag',12.6,2.9,30,1.1,.35],['Bag',13.0,2.2,80,1,.35],['Barrel',5.6,-5.8,0,1,.45]]
O+=[['Fanion_rouge',-2.1,-9.6,0,1,.2],['Fanion_vert',2.1,-9.6,0,1,.2],['Fanion_vert',-2.4,-13.2,0,1,.2],['Fanion_rouge',2.4,-13.2,0,1,.2],['Fanion_rouge',-3.4,9.2,0,1,.2],['Fanion_vert',3.4,9.2,0,1,.2]]
# le pré du ballon, au sud-est : des piquets, des sacs de lest, un vieux panneau
O+=[['Bag',11.2,-16.2,20,1.1,.35],['Bag',11.7,-16.7,70,1,.35],['Bag',11.0,-16.9,140,1.1,.35],['Bag',11.5,-16.4,200,1,0,.45],['Crate_Wooden',17.4,-16.6,20,1,.5],['Barrel',18.0,-16.0,0,1,.45],['Prop_Crate',17.6,-14.4,10,1,.6],['Bench',9.2,-14.0,24,.85,.7],['Poteau',6.6,-14.4,-10,1,.25],['Citrouille',18.8,-15.0,10,1.1,.32]]
O+=[['Eolienne_b',-20.2,9.0,0,1,.6],['Panneau_p',10.2,8.6,-10,1,.6]]
D['objets']=O;D['banc']=B
D['disques']=D.get('disques',[])+[{'ou':[14.4,-15.8],'rayon':2.7,'sol':'terre'}]
D['degage']+=[[14.4,-15.6,5.6],[8,-15,5],[0,-9,6.5],[0,-14,4.5],[-7,-8,4]]
# des tuiles neuves sur quelques toits : le bourg a changé
BLEU,VERT,ARD=[.10,.62,.95],[.90,.55,.95],[.12,.32,.8]
for i,t in((3,VERT),(4,BLEU),(5,ARD)):D['maisons'][i]['toit']=t
FE=['#e8503c','#f6efe0','#2f86c8','#f6efe0','#3fa66a','#f6efe0']
D['drapeaux']=[[[-8.0,2.2,3.6],[0,.4,3.9],.6,FE],[[0,.4,3.9],[8.4,2.4,3.6],.6,FE],[[-8.6,-2.4,3.0],[0,.4,3.9],.7,FE],[[0,.4,3.9],[8.6,-2.0,3.0],.7,FE],[[-2.1,-9.6,2.3],[2.1,-9.6,2.3],.35,FE],[[-2.4,-13.2,2.3],[2.4,-13.2,2.3],.35,FE],[[-3.0,7.2,3.0],[-3.4,9.2,2.4],.15,FE],[[8.4,2.4,3.6],[11.6,5.6,4.8],.4,FE]]
D['fils']=[[[-20.2,9,4.4],[-14,8.6,5.6],.7]]
D['massifs']=[m for m in D['massifs'] if m['de']!=[5.4,-19.4]];D['clotures']=[c for c in D['clotures'] if c[0] not in([4.2,-13.6],[4.6,-13.4])]+[[[15.4,-12.4],[21,-12.6]]]
D['chemins']+=[{'nom':'ballon','largeur':.95,'points':[[.3,-14.6],[6,-15.2],[13,-15.6]]}]
D['lanternes']+=[[-3.4,-6.2],[3.4,-6.0],[8.4,-12.6]]
D['vegetation']['graine']=31;D['arenes']={}
D['ambiances']={'aube':{'ciel':['#a8c8fa',1.3],'soleil':['#ffe2b0',4.7,-40,44,1.4],'lampes':0.0,'feuilles':.13,'fenetres':.25,'exposition':0.0},'soir':{'ciel':['#7c7fc9',.8],'soleil':['#ff9a5a',4.2,-68,17,1.8],'lampes':.6,'feuilles':.10,'fenetres':6,'exposition':.12}}
L=S+'/jeu/contenu/zones/halle5/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1);print('halle5',len(O),[ (m['de'],m['colonnes'],m['rangees']) for m in D['massifs']])

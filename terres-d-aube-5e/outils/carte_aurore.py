# Bourg-Aurore, soixante ans après le premier jeu : même terrain, mêmes maisons, le village a grandi. Fabrique contenu/zones/aurore/carte.json pour atelier/decor.py.
import json,os,copy
S='/atelier';D=json.load(open(S+'/jeu/contenu/zones/village/carte.json'));K=lambda k,f:f'../qt/og/{k}/z/{f}.glb'
D['_lisez-moi']="Bourg-Aurore, jour 0. Fabriqué par outils/carte_aurore.py à partir de la carte du premier jeu.";D['nom']='Bourg-Aurore';D['sous']='Soixante ans plus tard'
D['marche']={'ouest':-22,'est':36,'sud':-15.4,'nord':22}
G='Models/GLB format/'
D['modeles']={'Eolienne':[K('city-kit-industrial',G+'windmill'),9.5,-90,{'sans':'blades'}],'Eolienne_b':[K('city-kit-industrial',G+'windmill-low'),6.5,-90,{'sans':'blades'}],'Panneau':[K('city-kit-industrial',G+'solar-panel-landscape-group'),1.5,0],'Panneau_p':[K('city-kit-industrial',G+'solar-panel-portrait'),1.3,0],
'Etal_rouge':['town/'+G+'stall-red.glb',2.7,0],'Etal_vert':['town/'+G+'stall-green.glb',2.7,0],'Fanion_rouge':['town/'+G+'banner-red.glb',2.4,0],'Fanion_vert':['town/'+G+'banner-green.glb',2.4,0],'Banc_etal':['town/'+G+'stall-bench.glb',.55,0],
'Socle':['town/'+G+'wall-block.glb',.95,0],'Statue':['../cinq/mod/statue.glb',2.5,0],'Barque':['../oga5/pirate/Models/GLB format/boat-row-large.glb',.85,0],'Voilier':['../oga5/watercraft/Models/GLB format/boat-sail-a.glb',5.2,0],'Poteau':[K('survival-kit',G+'signpost'),1.7,0],
'Pain':['food/'+G+'loaf-round.glb',.22,0],'Fromage':['food/'+G+'cheese.glb',.26,20],'Chou':['food/'+G+'cabbage.glb',.3,0],'Bateau_glb':['../oga5/watercraft/Models/GLB format/boat-fishing-small.glb',3.6,0]}
O=D['objets'];ote={(-5.4,3.9),(6.0,3.6),(-13.4,-11.8),(5.2,11.4),(6.0,12.6),(15.6,3.1),(17.1,3.4),(18.6,3.1),(15.2,.2),(19.2,0.0),(18.8,3.8),(-7.9,-8.4),(-9.2,-11.6),(-14.4,-9.8)}
O=[q for q in O if (q[1],q[2]) not in ote]
O+=[['Etal_rouge',-5.5,4.1,28,1,1.05],['Etal_vert',5.7,4.2,-32,1,1.05],['Fromage',6.6,2.9,0,1.1,0,.55],['Crate_Wooden',6.6,2.9,-20,1,.5],['Pain',-3.9,3.6,10,1.2,0,.42],['FarmCrate_Empty',-3.9,3.6,10,1.1,.35],
['Fanion_rouge',-2.4,8.4,0,1,.2],['Fanion_vert',2.4,8.4,0,1,.2],['Fanion_vert',-2.4,13.2,0,1,.2],['Fanion_rouge',2.6,13.2,0,1,.2],
 ['Eolienne',-21.4,12.6,0,1,.7],['Eolienne',22.0,17.6,0,1,.7],['Eolienne_b',-4.6,20.4,0,1,.6],
 ['Panneau',14.6,14.6,0,1,1.6],['Panneau',19.2,14.4,0,1,1.6],['Panneau_p',12.6,2.9,-10,1,.6],
 ['Barque',24.2,3.2,60,1,1.0],['Barque',24.8,6.0,40,1,1.0],['Voilier',31.4,1.4,80,1,0,-.35],['Bateau_glb',33.2,-9.6,20,1,0,-.35],
 ['Poteau',1.9,18.9,0,1,.25],['Bench',-9.6,8.6,14,.85,.7],['Bench',18.0,-1.6,180,.85,.7],
 ['Prop_Wagon',-14.0,-13.4,62,1,1.4],['FarmCrate_Empty',-11.2,-13.2,20,1.1,.35],['Bucket_Wooden_1',-6.9,-13.0,0,1.2,.25],['Bag',-11.4,-12.4,40,1,.35]]
O+=[['Socle',.6,-3.4,0,1,.75],['Statue',.6,-3.4,0,1,0,.93]]
D['objets']=O
# deux maisons neuves, au nord et au bord de l'eau
D['maisons']+=[{'modele':'chaumiere','ou':[-10.4,19.6],'tourne':6,'demi':[2.1,2.1]},{'modele':'chaumiere','ou':[16.0,19.4],'tourne':-6,'demi':[2.1,2.1]}]
D['chemins']+=[{'nom':'vers_nord_o','largeur':.95,'points':[[-.4,15.4],[-5,15.6],[-9.8,16.6]]},{'nom':'vers_nord_e','largeur':.95,'points':[[.6,15.2],[8,15.8],[15.6,16.4]]},{'nom':'plage','largeur':1.0,'points':[[21,-3.4],[22.8,1],[23,6]]}]
# des tuiles neuves, une rue d'aujourd'hui
BLEU,VERT,ARDOISE=[.10,.62,.95],[.90,.55,.95],[.12,.32,.8] # décalages de teinte
for i,t in((1,VERT),(2,BLEU),(4,ARDOISE),(6,BLEU),(7,VERT)):D['maisons'][i]['toit']=t
FE=['#e8503c','#f6efe0','#2f86c8','#f6efe0','#3fa66a','#f6efe0']
D['drapeaux']=[[[-5.6,4.4,2.9],[-.2,1.2,4.6],.6,FE],[[.3,1.2,4.6],[5.8,4.5,2.9],.6,FE],[[-12.4,3.6,4.6],[-5.9,4.4,2.9],.7,FE],[[6.4,4.6,2.9],[8.4,8.8,5.2],.4,FE],[[8.9,8.8,5.4],[13.6,5.4,4.4],.6,FE],[[-7.6,10.4,3.6],[-2.4,8.4,2.4],.4,FE],[[2.4,8.4,2.4],[7.0,9.6,4.4],.4,FE]]
D['fils']=[[[-21.4,12.6,6.4],[-15.4,6,8.6],.9],[[-4.6,20.4,4.4],[-10,19,6.6],.7],[[22,17.6,6.4],[17.5,9,10],.8]]
# le poulailler, à la ferme : ouvert à l'est
D['clotures']=[c for c in D['clotures'] if c[0][0]>-13 and c!=[[-6.6,-13.8],[-6.2,-9.6]]]+[[[-12.6,-14.4],[-6.0,-14.4]],[[-5.8,-14.2],[-5.8,-12.2]],[[-5.8,-10.6],[-5.8,-9.4]],[[-12.4,16.2],[-12.6,18.6]]]
D['lanternes']+=[[-6.6,14.6],[10.6,14.8],[21.2,2.6]]
D['place']['rayon']=7.0;D['arbre_place']['echelle']=.54
D['vegetation']['graine']=11;D['vegetation']['arbres']['nombre']=150;D['vegetation']['sapins']['nombre']=62;D['vegetation']['fleurs']['nombre']=900
D['arenes']={}
D['herbes_hautes']=[];D['champignons']=[];D['degage']=[[0,0,9.5],[0,9,5],[0,16,4.5],[-15.4,1.6,5],[-8.6,9,4],[17,3,6],[8.6,7,4],[-9.4,-11.6,6],[12.4,-13,4],[-5,17,5],[-10,16,3.5],[15.8,16,4.5],[21,-3,4],[-9.2,-15,5],[-5,-7.5,5],[16.5,-4.5,5],[8,-6,5],[-11,-3,4],[-12,2,4],[3.5,-9,4]]
D['ambiances']={'aube':D['ambiances']['aube'],'jour':{'ciel':['#a8d0ff',1.35],'soleil':['#fff0d0',4.9,-34,52,1.2],'lampes':0.0,'feuilles':.12,'fenetres':.2,'exposition':0.0},'soir':{'ciel':['#7c7fc9',.8],'soleil':['#ff9a5a',4.2,-68,17,1.8],'lampes':.55,'feuilles':.10,'fenetres':6,'exposition':.12}}
L=S+'/jeu/contenu/zones/aurore/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1);print(len(O))

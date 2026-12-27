# La Grotte des Échos, soixante ans après le premier jeu : le relais radio d'Hélène, la dalle aux miroirs, le Grand Cristal. Fabrique contenu/zones/grotte5/carte.json (pour atelier/decor.py).
import json,os
S='/atelier';D=json.load(open(S+'/jeu/contenu/zones/grotte/carte.json'));K=lambda k,f:f'../qt/og/{k}/z/{f}.glb';G='Models/GLB format/'
C,V,R,J='#58d7ff','#b98cff','#ff8fd0','#ffd27a'
D['_lisez-moi']='La Grotte des Échos, jour 1. Fabriqué par outils/carte_grotte5.py. Même plan que la station de Naël (carte_metro.py).';D['nom']='Grotte des Échos';D['sous']='Le relais radio'
SA=[('entree',[2,2],[4.6,3.4]),('voie',[17.5,3.2],[9.0,5.8]),('lac',[4.6,17.8],[9.0,6.2]),('miroirs',[23.5,18.0],[8.0,6.0]),('coeur',[23.5,29.8],[6.8,4.4]),('cachette',[35.4,10],[4.6,3.9])]
CO=[([[2,-14],[2,2]],1.5),([[2,2],[8,2.6],[12,3]],1.5),([[3,3],[2.4,9],[4.6,14]],1.35),([[5.5,17.5],[14,17.4],[20,17.6]],1.45),([[24,3.6],[30,5.4],[34,9]],1.35),([[35,11],[33.4,15],[29,17.4]],1.35),([[23.5,18],[23.5,29]],1.5)]
D['cavites']['salles']=[{'nom':n,'ou':o,'rayon':r} for n,o,r in SA];D['cavites']['couloirs']=[{'points':p,'largeur':l} for p,l in CO]
D['disques']=[{'ou':[17.5,3.0],'rayon':4.8,'sol':'terre'},{'ou':[23.5,17.8],'rayon':4.6,'sol':'terre'},{'ou':[23.5,29.2],'rayon':3.0,'sol':'terre'}]
D['chemins']=[{'nom':'entree','largeur':.85,'points':[[2,-14],[2,-3],[2.2,1.4],[8,2.4],[13,3]]},{'nom':'lac','largeur':.75,'points':[[2.2,1.6],[2.4,9],[4.8,13.6],[9,14.8],[14,17.2],[21,17.6]]},{'nom':'est','largeur':.8,'points':[[22,3.2],[30,5.4],[34.4,9.6],[33.4,15],[28,17.4]]},{'nom':'nord','largeur':.8,'points':[[23.5,20],[23.5,29]]}]
D['modeles'].update({'Dalle':['../qt/og/sf/z/Ultimate Modular Sci-Fi - Feb 2021/OBJ/FloorTile_Basic.obj',.05,0,{'nuance':[.56,.5,.5]}],'Antenne':[K('espace','Roof Antenna'),2.7,0],'Radar':[K('espace','Roof Radar'),2.0,0],'Banc_etal':['town/'+G+'stall-bench.glb',.55,0]})
CP=[(-1.6,4.0,1.0,C),(6.0,4.4,.7,V),(25.4,6.6,1.0,C),(10.0,-.2,.8,V),(-2.6,20.6,1.25,V),(11.8,20.0,1.0,C),(9.6,22.6,.9,R),(17.2,21.2,1.0,C),(29.6,21.4,1.1,V),(17.6,31.4,1.5,R),(29.2,31.6,1.6,V),(27.4,33.2,1.0,C),(19.4,33.2,1.1,C),(38.4,10.8,1.2,J),(33.0,12.6,.8,C),(17.0,15.0,.8,R),(30.4,14.6,.7,C)]
cr=lambda n,x,y,r,e,c,f=0,ra=None:[n,x,y,r,e,c,f,ra if ra is not None else round(.42*e,2)]
D['cristaux']=[]
for x,y,g,c in CP:D['cristaux']+=[cr('Cristal_A',x,y,0,1.15*g,c,g),cr('Cristal_B',x+.75*g,y-.35*g,70,.75*g,c,0,.3*g),cr('Cristal_C',x-.7*g,y-.3*g,-50,.6*g,c,0,.25*g)]
# le Grand Cristal
D['cristaux']+=[cr('Cristal_A',23.5,32.0,10,2.9,'#8fe6ff',2.2,1.5),cr('Cristal_B',22.0,31.5,60,1.7,'#a9b4ff',.6,.7),cr('Cristal_B',25.1,31.6,-30,1.75,'#a9b4ff',.6,.7)]
RAIL=7.0
D['rails']=[[[11.4,RAIL],[23.6,RAIL],'Rail']]
D['objets']=[['Portique',2.3,6.0,0,.78,0],['Etai',11.3,7.7,0,.9,.25],['Etai',23.4,8.0,0,.9,.25],['Portique',28.6,6.6,-30,.78,0],['Portique',23.5,24.6,0,.82,0],
 ['Wagon',20.6,RAIL,90,1.0,.75],['Wagon_bas',18.6,RAIL,90,1.0,.75],['Levier',12.6,5.6,20,1,.45],['Crate_Wooden',22.8,5.6,15,1,.55],['Barrel',9.9,4.6,0,1,.45],['Seau',14.4,5.2,0,1,.3],['Pioche',16.6,8.2,30,1,.15],['Bag',24.4,4.9,40,1.1,.35],
 ['Antenne',14.0,8.1,0,1,.5],['Radar',16.4,8.5,20,1,.6],['Antenne',37.2,12.2,0,.9,.4],['Crate_Wooden',36.2,12.6,20,.9,.5],['Banc_etal',13.6,1.0,8,1,.7],['Crate_Wooden',15.4,.6,-12,.9,.5],['Chest_Wood',37.9,8.6,-60,1,.55]]
GX,GY,NX,NY,PAS=23.5,17.8,8,6,1.1
D['objets']+=[['Dalle',round(GX+(i-NX/2+.5)*PAS,3),round(GY+(j-NY/2+.5)*PAS,3),90*((i*3+j)%4),1.0,0,.03] for i in range(NX) for j in range(NY)]
D['dalle']={'centre':[GX,GY],'colonnes':NX,'rangees':NY,'pas':PAS}
D['cables']=[[[14.0,8.1,2.4],[16.4,8.5,1.7],.4,.03],[[16.4,8.5,1.4],[23.4,8.0,2.6],.5,.03],[[23.4,8.0,2.6],[28.6,6.6,2.2],.5,.03],[[28.6,6.6,2.2],[37.2,12.2,2.2],.7,.03]]
D['lanternes']=[[4.6,5.0],[9.2,5.2],[13.0,7.4],[24.9,5.9],[19.4,22.4],[27.6,22.4],[3.9,10.4],[31.6,7.6]]
D['champignons']=[[-3.0,18.4],[12.2,18.6],[2.0,13.4],[-1.2,1.0],[36.4,12.9],[18.0,22.6],[-1.8,21.4]]
D['percees']=[];D['herbes_hautes']=[{'nom':'rive','ou':[-1.6,15.4],'rayon':1.9}]
D['degage']=[[2,0,2.4],[17.5,3.0,6.4],[23.5,17.6,6.4],[23.5,28.6,4.6],[5.5,15.4,3.2],[36,10.0,2.6]]
D['fermetures']={};D['arenes']={}
A=D['ambiances']['aube'];D['ambiances']['soir']={**A,'cristaux':.035,'ciel':['#5d68b8',.5],'soleil':['#7f8fff',.38,-60,58,22],'lampes':.95}
os.makedirs(S+'/jeu/contenu/zones/grotte5',exist_ok=True);json.dump(D,open(S+'/jeu/contenu/zones/grotte5/carte.json','w'),ensure_ascii=False,indent=1);print('grotte5',len(D['objets']),len(D['cristaux']))

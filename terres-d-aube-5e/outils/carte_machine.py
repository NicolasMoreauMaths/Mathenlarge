# La grande salle de l'usine de Montrempart, où Hélène construit sa machine (chapitre 5). Fabrique contenu/zones/machine5/carte.json (pour atelier/interieur.py).
# La salle des chiffres de Zénith (carte_chiffres.py) reprend le même plan, soixante ans plus tard.
import json,os
S='/atelier';K=lambda k,n:f'kit:{k}:{n}'
VE={'corps':'#2c6a60','fer':'#5f5a68','accent':'#c98f3a'};RO={'corps':'#8a3b32','fer':'#5f5a68','accent':'#c98f3a'};BO={'corps':'#8f5c32','fer':'#5f5a68','accent':'#b87f4a'}
N=14.0
D={'_lisez-moi':'La grande salle de l’usine de Montrempart, jour 5. Écrite par outils/carte_machine.py, composée par outils/interieur.py.','nom':'L’usine de Montrempart','interieur':True,
 'cadre':{'ouest':-14.2,'est':14.2,'sud':-3.2,'nord':21.0,'points_par_metre':100,'tuiles':[2,2]},'marche':[[-11.6,.3,11.6,12.9],[-1.2,-1.2,1.2,.5]],'planchers':[],'herbes_hautes':[],
 'sols':[['Floor_UnevenBrick',-12,0,12,N],['Floor_WoodDark',-10,5.6,-5.4,12.2,.03],['Floor_WoodDark',4.2,.0,12,4.2,.03],['Floor_Brick',4.0,6.0,10.0,11.4,.03],['Floor_WoodDark',-1.6,-1.6,1.6,0]],
 'murs':[{'mur':'UnevenBrick','nord':N,'ouest':-12,'etages':['###f####f##p','FF#F####F#FF'],'poteaux':3}],'cotes':[[-12.1,0,N,6],[12.1,0,N,6]],
 'modeles':{'Machine':[K('factory-kit','machine-window'),1.9,0,VE],'Machine_f':[K('factory-kit','machine-fortified'),2.0,0,VE],'Lit':[K('factory-kit','machine-bed'),1.7,0,VE],'Tremie':[K('factory-kit','hopper-high-round'),2.1,0,VE],'Tremie_c':[K('factory-kit','hopper-square'),1.5,0,VE],'Piston':[K('factory-kit','piston-round'),1.3,0,RO],'Grue':[K('factory-kit','crane'),4.6,0,VE],
  'Tapis_r':[K('factory-kit','conveyor-long'),.55,0,VE],'Tapis_b':[K('factory-kit','conveyor-bars-fence'),.95,0,VE],'Levier':[K('factory-kit','lever-single'),.62,0,VE],'Vanne':[K('factory-kit','pipe-large-valve'),1.1,0,VE],'Colis':[K('factory-kit','box-large'),.75,0,BO],'Colis_p':[K('factory-kit','box-small'),.7,0,BO],'Pont':[K('factory-kit','catwalk-straight'),.7,0,VE],'Engrenage':[K('factory-kit','cog-a'),.3,0,VE]}}
O=[];o=lambda n,x,y,r=0,e=1,ra=0,z=0:O.append([n,x,y,r,e,ra,z])
# --- au fond : la grande machine ---
for k in(-1,1):o('Machine_f',k*3.9,12.4,0,1.15,1.1);o('Tremie',k*3.9,12.5,0,.95,0,2.15);o('Piston',k*2.75,12.7,0,1,0,.0)
# --- à l'ouest : le poste du mélange ; un tapis roulant y amène les cristaux ---
o('Workbench',-8.6,12.9,0,1.25,0);o('SmallBottles_1',-9.3,12.8,0,1.4,0,1.02);o('Potion_1',-8.5,12.8,0,1.5,0,1.02);o('Potion_2',-8.1,12.9,0,1.5,0,1.02);o('Potion_4',-7.7,12.75,0,1.5,0,1.02)
for i in range(3):o('Tapis_r',-11.0,4.6+i*2.0,90,1,.0)
o('Colis_p',-11.0,4.4,8,.9,0,.55);o('Colis_p',-11.0,6.6,-6,.9,0,.55);o('Tremie_c',-11.0,10.4,0,1.0,.8)
# --- au sud-ouest : la bascule et les caisses livrées ---
for x,y,r,e in((-10.9,1.3,6,1),(-9.7,1.1,-8,1),(-10.3,1.2,14,.92)):o('Crate_Wooden',x,y,r,e,.62 if e==1 else 0,0 if e==1 else .95)
o('Chain_Coil',-5.0,1.0,0,1,.35)
# --- à l'est : les cuves, l'établi d'Hélène et ses plans ---
o('Machine',10.9,7.2,90,1,1.0);o('Vanne',10.9,8.9,0,1,.6);o('Piston',10.9,5.6,0,1,.6)
o('Workbench',8.4,2.1,0,1.3,0);o('Book_Stack_1',9.3,2.1,20,1.5,0,1.13);o('Scroll_1',7.6,2.2,30,1.8,0,1.13);o('CandleStick_Triple',9.7,2.3,0,1.3,0,1.13)
o('Bookcase_2',7.6,13.7,0,1,.5);o('Barrel',6.4,.9,0,1,.45);o('Bucket_Metal',5.6,1.0,0,1,.3);o('Grue',-6.3,9.4,-60,.95,.7);o('Colis',10.9,1.5,-10,1,.6);o('Stool',7.7,3.5,0,1.1,.3);o('Torch_Metal',10.0,13.8,0,1,0,2.0);o('Torch_Metal',-6.4,13.8,0,1,0,2.0);o('grande_plante',-11.3,12.9,0,1,.4);o('Bucket_Metal',-5.6,12.6,0,1,.3);o('Crate_Metal',5.6,13.3,0,1,.5);o('Barrel_Holder',11.2,11.9,-90,1,.6)
o('Anvil_Log',4.8,4.0,30,1,.5) if 0 else None
D['objets']=O
M=[{'quoi':'estrade','ou':[0,10.4],'rayon':2.5,'haut':.28},{'quoi':'roue','ou':[0,13.55,3.9],'rayon':1.9,'dents':24},{'quoi':'roue','ou':[-2.75,13.6,3.1],'rayon':.85,'dents':12,'tourne':9},{'quoi':'roue','ou':[2.75,13.6,3.1],'rayon':.85,'dents':12,'tourne':9},{'quoi':'roue','ou':[-2.2,13.62,5.3],'rayon':.6,'dents':10,'couleur':'#a9583a','tourne':4},{'quoi':'roue','ou':[2.35,13.62,5.1],'rayon':.5,'dents':8,'couleur':'#a9583a'},
 {'quoi':'colonne_verre','ou':[-1.75,12.9,.3],'rayon':.36,'haut':3.0,'niveau':.72},{'quoi':'colonne_verre','ou':[1.75,12.9,.3],'rayon':.36,'haut':3.0,'niveau':.55},
 {'quoi':'tube','points':[[-3.9,12.5,4.2],[-3.4,12.7,4.9],[-1.75,12.9,4.6],[-1.75,12.9,3.4]],'rayon':.13},{'quoi':'tube','points':[[3.9,12.5,4.2],[3.4,12.7,4.9],[1.75,12.9,4.6],[1.75,12.9,3.4]],'rayon':.13},
 {'quoi':'tube','points':[[-7.4,13.2,.8],[-6.6,13.2,1.3],[-5.6,13.0,1.2],[-4.9,12.7,.9]],'rayon':.11,'matiere':'cuivre'},{'quoi':'tube','points':[[10.9,9.4,.55],[10.6,11.4,.6],[8.8,12.9,.6],[5.0,12.7,.8]],'rayon':.16,'matiere':'cuivre'},
 {'quoi':'tapis','ou':[-1.1,.15,1.1,6.6],'couleur':'#7c2f36'},{'quoi':'planche','ou':[-7.6,3.4,.09],'taille':[3.2,2.2,.16],'matiere':'planche1'}]
D['montages']=M
D['blocs']=[[-5.2,11.2,5.2,14],[-2.3,9.0,2.3,12.6],[-10.2,12.1,-7.0,14],[-11.8,3.4,-10.2,11.4],[10.0,4.8,11.8,9.6],[6.6,13.2,8.6,14],[7.1,1.5,9.8,2.8]]
D['lampes']=[[-3.0,10.6,4.2,1.3],[3.0,10.6,4.2,1.3],[-8.6,11.8,2.6,.6],[8.6,3.2,3.0,.5],[-7.6,4.4,4.2,.7],[7.0,8.0,4.2,.6],[11.3,12.8,2.6,.35],[0,3.0,5.4,.6]]
D['jours']=[[-11,13.4,4.8,1.3,1.4,.8],[-9,13.4,4.8,1.3,1.4,.8],[-5,13.4,4.8,1.3,1.4,.8],[5,13.4,4.8,1.3,1.4,.8],[9,13.4,4.8,1.3,1.4,.8],[11,13.4,4.8,1.3,1.4,.8]]
D['ambiances']={'aube':{'ciel':['#c9c4e0',1.0],'soleil':['#ffe0b0',2.0,-52,54,5],'fenetres':3.2,'lampes':.75,'exposition':.08},'soir':{'ciel':['#5a5c9c',.75],'soleil':['#8f8fe0',.7,-60,48,5],'fenetres':1.2,'vitre':'#4f5fae','jour':'#8f9ae8','lampes':1.25,'exposition':.2}}
D['arenes']={'ciels':{'aube':{'degrade':[[0,'#2a1c2a'],[1,'#120b14']],'nuage':'#2a1c1a','nuages':0,'clarte':1}}}
L=S+'/jeu/contenu/zones/machine5/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1);print('machine5',len(O))

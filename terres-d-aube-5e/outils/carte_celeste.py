# La grande pièce de la maison du héros, devenue celle de Céleste, soixante ans après le premier jeu. Pour atelier/interieur.py.
import json,os
S='/atelier';D=json.load(open(S+'/jeu/contenu/zones/m_maman/carte.json'))
D['_lisez-moi']="La maison de Céleste. Fabriqué par outils/carte_celeste.py.";D['nom']='Chez Céleste'
D['cadre']={'ouest':-10.2,'est':10.2,'sud':-2.6,'nord':12.6,'points_par_metre':100,'tuiles':[2,1]}
X,N=7.0,8.2
D['marche']=[[-X+.35,.25,X-.35,N-.6],[-.8,-.75,.8,.6]]
D['sols']=[['Floor_WoodDark',-X,0,X,N],['Floor_WoodDark',-1,-1,1,0]]
D['murs']=[{'mur':'Plaster','nord':N,'ouest':-X,'etages':['F#f#F#F'],'poteaux':2}]
D['cotes']=[[-X-.1,0,N,3],[X+.1,0,N,3]]
O=[];o=lambda n,x,y,r=0,e=1,ra=0,z=0:O.append([n,x,y,r,e,ra,z])
t=.82
# la table du dîner
o('table_nappe',-.4,3.6,0,1.25);[o('Chair_1',x,4.75,0,.95,.3) for x in(-1.5,-.4,.7)];[o('Chair_1',x,2.5,180,.95,.3) for x in(-1.5,-.4,.7)];o('Chair_1',-2.55,3.6,90,.95,.3);o('Chair_1',1.75,3.6,-90,.95,.3)
# le fauteuil du héros et la cheminée
o('fauteuil_rouge',3.0,6.1,-150,1,.5);o('pouf',5.4,5.5,0,.9,.35);o('livres',5.4,5.5,20,1,0,.42)
# le coin de Céleste : établi, radio, bric-à-brac
o('Workbench',-5.7,6.9,0,1.1,0);o('Bucket_Metal',-6.4,5.4,0,.9,.3);o('Crate_Wooden',-6.3,4.4,12,.85,.45);o('Book_Stack_1',-6.25,4.45,30,1.1,0,.8);o('biblio_basse',-3.3,N-.45,0,1);o('livres',-3.1,N-.45,0,1.1,0,.92);o('plante2',-3.7,N-.45,0,.9,0,.92)
# cuisine à l'est
o('Cabinet',6.2,3.6,-90,1,0);o('Pot_1',6.2,3.7,0,.8,0,1.02);o('Barrel_Apples',6.3,1.9,0,.9,.45);o('Vase_2',6.3,.9,0,.8,.35);o('Bag',5.6,.8,30,.9,.35);o('Cauldron',2.9,6.95,20,.6,.35)
# à gauche de l'entrée
o('porte_manteau',-4.6,.7,0,1,.3);o('Vase_4',-6.4,.7,0,1.05,.3);o('Barrel',-6.3,1.7,20,.9,.45);o('grande_plante',-6.3,2.8,0,.95,.35);o('lampadaire',6.4,6.9,0,1,.25);o('fleurs',-.4,3.6,0,.9,0,t)
D['objets']=O
D['blocs']=[[-6.75,6.3,-4.6,N],[-4.1,7.3,-2.5,N],[3.0-.05,7.1,5.7,N],[-1.9,2.95,1.1,4.25],[5.8,2.9,6.8,4.4]]
D['montages']=[{'quoi':'tapis','ou':[-.75,.12,.75,.95],'couleur':'#3d5f7a'},{'quoi':'cheminee','ou':[4.35,N],'large':2.3},{'quoi':'tapis','ou':[-3.1,1.7,2.3,5.4],'couleur':'#2f6f7d'},{'quoi':'image_','ou':[0,N-.12,2.05],'taille':[1.2,.95],'image':'peintures/village/plan.webp','cadre':'or','coupe':[.25,.3,.65,.72]},{'quoi':'image_','ou':[-4.0,N-.12,2.1],'taille':[.75,.95],'image':'peintures/village/plan.webp','cadre':'or','coupe':[.4,.2,.55,.5]}]
D['lampes']=[[-.4,3.4,2.2,.3],[-4.3,2.4,5.6,.9],[0,3.6,5.6,.95],[4.3,2.4,5.6,.9],[-5.6,6.2,2.4,.35]]
D['jours']=[[-6.0,N-.8,1.8,1.2,1.3,.8],[-2,N-.8,1.8,.8,1.3,.8],[2.0,N-.8,1.8,1.2,1.3,.8],[6,N-.8,1.8,1.2,1.3,.8]]
D['ambiances']={'aube':{**D['ambiances']['aube'],'ciel':['#cfd0dc',1.25],'soleil':['#fff0cf',2.6,-50,56,4],'fenetres':5}}
D['ambiances']['soir']={**D['ambiances']['aube'],'ciel':['#8c7aa8',.6],'soleil':['#ff9d62',.9,-60,40,6],'fenetres':1.2}
L=S+'/jeu/contenu/zones/m_celeste/';os.makedirs(L,exist_ok=True);os.makedirs(S+'/jeu/peintures/m_celeste',exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1)

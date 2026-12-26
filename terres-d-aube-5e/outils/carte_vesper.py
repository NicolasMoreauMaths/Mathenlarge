# La galerie de Vesper, à Montrempart : un long couloir de dalles, des gardiens, et son bureau tout au bout. Fabrique contenu/zones/m_galerie/carte.json (pour atelier/interieur.py).
import json,os
S='/atelier';K=lambda k,n:f'kit:{k}:{n}';N=9.0
CO={'corps':'#4a2f5e','fer':'#6b6470','accent':'#c98f3a'}
D={'_lisez-moi':'La galerie de Vesper, la nuit du jour 6. Écrite par outils/carte_vesper.py, composée par outils/interieur.py. Le damier : une dalle = un mètre.','nom':'La galerie de Vesper','interieur':True,
 'cadre':{'ouest':-18.2,'est':18.2,'sud':-2.2,'nord':13.2,'points_par_metre':100,'tuiles':[2,1]},'marche':[[-15.6,.5,15.6,8.3]],'planchers':[],'herbes_hautes':[],
 'sols':[['Floor_WoodDark',-16,0,16,N]],'murs':[{'mur':'Plaster','nord':N,'ouest':-16,'etages':['p#F##F#f##F##F##']}],'cotes':[[-16.1,0,N,3],[16.1,0,N,3]],
 'modeles':{'Banc_c':['../oga9/kenney/Models/benchCushion.obj',.8,0],'Banniere':['castle/Models/GLB format/flag-banner-long.glb',2.4,0],'Coffre':[K('factory-kit','box-large'),.75,0,CO]}}
O=[];o=lambda n,x,y,r=0,e=1,ra=0,z=0:O.append([n,x,y,r,e,ra,z])
# les cachettes : basses, contre le tapis, à un nombre entier de dalles du départ (le départ est à x = -13)
CA=[(-9,'fauteuil_rouge'),(-6,'Crate_Metal'),(-3,'canape'),(1,'Barrel'),(3,'fauteuil_rouge'),(6,'grande_plante'),(9,'canape')]
for x,n in CA:
    if n=='Barrel':o('Barrel',x-.35,6.8,0,1,0);o('Barrel',x+.45,6.85,40,.95,0)
    elif n=='Crate_Metal':o(n,x-.5,6.8,6,1.1,0);o(n,x+.5,6.85,-10,1.05,0)
    elif n=='grande_plante':o(n,x-.45,6.8,0,1.1,0);o(n,x+.45,6.85,50,1.0,0)
    else:o(n,x,6.8,180,1.1,0)
for x in(-13.4,-7.5,4.6,7.6):o('Bookcase_2',x,8.6,0,1,0)
for x in(-11.4,-1.9,11.4):o('CandleStick_Stand',x,8.3,0,1.15,0)
o('lampadaire',14.9,7.9,0,1.05,.25);o('bureau',13.0,7.0,180,1.5,0);o('fauteuil',13.0,8.2,180,1.1,0);o('Book_Stack_2',12.3,7.0,20,1.2,0,1.35);o('CandleStick_Triple',13.8,7.1,0,1.2,0,1.35);o('petite_table',10.2,8.1,0,1.1,0)
for x in(-14.6,-7.4,-.2,7.0,14.4):o('Vase_4',x,.75,0,1.1,.3)
for x,r in((-11.0,0),(-4.0,0),(3.4,0),(10.4,0)):o('Banner_1',x,.62,r,1,0) if 0 else o('banc_coussin',x,.85,180,1,0)
o('horloge_p',0,0,0,1,0) if 0 else None
o('Chair_1',15.0,5.6,90,1.1,.3);o('Coffre',15.1,1.4,80,1,.6);o('Coffre',14.9,2.6,96,1,.6)
D['objets']=O
D['montages']=[{'quoi':'damier','ou':[-14,2,12,6]},{'quoi':'tapis','ou':[11.0,5.6,15.4,8.6],'couleur':'#4b2a57'},{'quoi':'cage_ombre','ou':[10.2,8.1,1.02],'rayon':.36,'haut':.85},
 {'quoi':'rideau','ou':[-9,8.75],'large':1.6,'haut':2.6,'couleur':'#4b2a57'} if 0 else {'quoi':'planche','ou':[0,.12,.06],'taille':[32,.24,.12]}]+[{'quoi':'image_','ou':[x,N-.12,1.95],'taille':[l,1.15],'image':im,'cadre':'or','bord':.12} for x,l,im in((-5.0,1.7,'peintures/duel/eau_miroir_aube.webp'),(-2.6,1.2,'peintures/duel/mer_aube.webp'),(2.6,1.7,'peintures/duel/rite_nuit.webp'),(5.9,1.0,'peintures/duel/coeur_aube.webp'),(12.9,1.9,'peintures/duel/foret_aube.webp'))]
D['blocs']=[[-14.6,8.0,-12.2,9],[12.0,6.5,14.0,7.6],[9.6,7.6,10.8,9],[-9.7,6.4,-8.3,7.3],[-7.0,6.4,-5.0,7.3],[-4.2,6.4,-1.8,7.3],[.2,6.4,1.8,7.3],[2.3,6.4,3.7,7.3],[5.1,6.4,6.9,7.3],[7.8,6.4,10.2,7.3]]
D['lampes']=[[-11.4,8.0,1.75,.45],[-1.9,8.0,1.75,.45],[11.4,8.0,1.75,.5],[13.8,7.0,2.2,.5],[14.9,7.7,2.0,.35]]
D['jours']=[[x,8.4,2.0,1.4,1.5,1.0] for x in(-11,-5,5,11)]+[[-1,8.4,2.0,.8,1.4,.7]]
D['ambiances']={'aube':{'ciel':['#6468b4',1.0],'soleil':['#93a4ff',.55,-58,50,5],'fenetres':1.6,'vitre':'#6f86e0','jour':'#93a8ff','lampes':1.5,'exposition':.42}}
D['arenes']={'ciels':{'aube':{'degrade':[[0,'#1c1530'],[1,'#0b0714']],'nuage':'#1c1530','nuages':0,'clarte':1}}}
L=S+'/jeu/contenu/zones/m_galerie/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1);print('m_galerie',len(O))

# Le niveau −12 de Zénith : Bourg-Aurore, soixante ans après la nuit. Mêmes repères que le village du premier jeu (place, arbre, tour, maisons, ponton).
import json,os,numpy as np
S='/atelier';K=lambda p,n:f'kit:{p}:{n}';rng=np.random.default_rng(12)
V="cyb/ville/Models/GLB format/";I={"ville":True};U='retro-urban-kit';SF=lambda n:K('sf',n)
n_=lambda t=.5,s=.55,v=.55:{'nuance':[t,s,v]}
MO={ # nom : [fichier, hauteur, tourne, réglages] ; « echelle » : pièce modulaire, taille telle quelle
 # la ville du dessus
 "Gratte_a":[V+"building-skyscraper-a.glb",15,0,I],"Gratte_b":[V+"building-skyscraper-b.glb",17,0,I],"Gratte_c":[V+"building-skyscraper-c.glb",16,0,I],"Gratte_d":[V+"building-skyscraper-d.glb",16,0,I],"Gratte_e":[V+"building-skyscraper-e.glb",15,0,I],
 "Imm_a":[V+"building-a.glb",6,0,I],"Imm_h":[V+"building-h.glb",6,0,I],"Imm_i":[V+"building-i.glb",7,0,I],"Imm_l":[V+"building-l.glb",7,0,I],"Imm_n":[V+"building-n.glb",9,0,I],
 # murs en ruine et bric-à-brac
 **{n:[K(U,n),1,0,{'echelle':3,**n_()}] for n in('wall-a-window','wall-a-door','wall-a-garage','wall-b-door','wall-b-window','wall-b-garage','wall-a-roof-slant','wall-b-roof-slant','wall-broken-type-a','wall-broken-type-b','wall-fence','balcony-ladder-bottom','balcony-type-a','scaffolding-structure','roof-metal-type-a','wall-a-low','wall-b-low','detail-awning-wide','planks','detail-cables-type-a')},
 "gravats":[K(U,'detail-bricks-type-a'),.55,0,n_()],"gravats2":[K(U,'detail-bricks-type-b'),.6,0,n_()],"bloc":[K(U,'detail-block'),.7,0,n_()],"poutre":[K(U,'detail-beam'),.5,0,n_()],"muret":[K(U,'detail-barrier-strong-damaged'),1.0,0,n_()],"muret2":[K(U,'detail-barrier-strong-type-a'),1.0,0,n_()],"benne":[K(U,'detail-dumpster-open'),1.3,0,n_(.5,.7,.6)],"benne2":[K(U,'detail-dumpster-closed'),1.3,0,n_(.5,.7,.6)],"lampadaire":[K(U,'detail-light-double'),4.4,0,n_()],"feu":[K(U,'detail-light-traffic'),3.8,0,n_()],"camion":[K(U,'truck-grey-cargo'),2.6,0,n_()],"palette":[K(U,'pallet'),.22,0,n_()],"route":[K(U,'road-asphalt-damaged'),1,0,{'echelle':3,**n_(.5,.3,.5)}],
 # épaves de voitures, pneus
 "auto_a":[K('car-kit','sedan'),1.35,0,n_(.62,.5,.42)],"auto_b":[K('car-kit','race-future'),1.0,0,n_(.5,.7,.5)],"auto_c":[K('car-kit','van'),1.7,0,n_(.55,.45,.42)],"portiere":[K('car-kit','debris-door'),.8,0,n_(.5,.5,.45)],"pneu":[K('car-kit','debris-tire'),.6,0,n_(.5,.5,.5)],"moteur":[K('car-kit','debris-drivetrain'),.5,0,n_(.5,.5,.5)],
 # la rue vivante
 "arcade":[K('mini-arcade','arcade-machine'),1.75,0,{'nuance':[.42,1,.75],'allume':'rose'}],"arcade2":[K('mini-arcade','arcade-machine'),1.75,0,{'nuance':[.0,1,.8],'allume':'cyan'}],"pince":[K('mini-arcade','claw-machine'),1.9,0,{'nuance':[.5,.9,.7],'allume':'violet'}],"distributeur":[K('mini-arcade','vending-machine'),1.8,0,{'nuance':[.5,.9,.6],'allume':'cyan'}],"distributeur2":[K('mini-arcade','vending-machine'),1.8,0,{'nuance':[.5,.9,.6],'allume':'rose'}],
 "conteneur_a":[K('city-kit-industrial','shipping-container-a'),2.7,90,n_(.40,.75,.5)],"conteneur_b":[K('city-kit-industrial','shipping-container-b'),2.7,90,n_(.78,.75,.5)],"conteneur_c":[K('city-kit-industrial','shipping-container-c'),2.7,90,n_(.5,.7,.5)],"citerne":[K('city-kit-industrial','water-tower'),6.2,0,{'nuance':[.55,.5,.5],'allume':'rose'}],
 "bache":[K('survival-kit','structure-canvas'),2.3,0,n_(.28,.9,.5)],"bache2":[K('survival-kit','structure-canvas'),2.3,0,n_(1,.8,.5)],"tole":[K('survival-kit','structure-metal-roof'),2.5,0,n_(.5,.7,.6)],"etabli":[K('survival-kit','workbench'),1.05,0,n_(.6,.5,.55)],"baril":[K('survival-kit','barrel-open'),1.0,0,n_(.62,.7,.5)],"tente":[K('survival-kit','tent-canvas-half'),1.5,0,n_(.7,.9,.55)],"carton":[K('survival-kit','box-large'),.6,0,n_(.6,.35,.6)],"seau":[K('survival-kit','bucket'),.5,0,n_()],"tole_p":[K('survival-kit','metal-panel'),1.6,0,n_()],
 "bar":[K('meubles','kitchenBar'),1.0,0,{'brut':1,'clarte':.5}],"tabouret":[K('meubles','stoolBar'),.75,0,{'brut':1,'clarte':.5}],"tele":[K('meubles','televisionVintage'),.7,0,{'brut':1,'clarte':.5}],"canape":[K('meubles','loungeSofa'),.8,0,{'brut':1,'clarte':.45}],"enceinte":[K('meubles','speaker'),1.2,0,{'brut':1,'clarte':.4}],
 "Bench":[K('props','Bench'),.55,0,{'matiere':'bois'}],"Etal":[K('props','Stall_Empty'),2.35,0,{'matiere':'bois'}],
 # matériel de Midi
 "Caisse":[SF("Props_Crate"),1.25,0,{"clarte":.5}],"Caisse_l":[SF("Props_CrateLong"),1.0,0],"Coffre":[SF("Props_Chest"),.9,0],"Ecran":[SF("Props_Computer"),1.9,0],"Ecran_p":[SF("Props_ComputerSmall"),1.5,0],"Capsule":[SF("Props_Capsule"),1.6,0],"Borne":[SF("Props_Teleporter_1"),.8,0],"Cuve":[SF("Props_Vessel"),1.5,0],"Porte_d":[SF("Door_Double"),2.5,0,{"clarte":.55}],"Plaque":[SF("FloorTile_Basic"),.09,0,{"clarte":.24}],"Tuyaux":[SF("Details_Pipes_Long"),.5,0],
 "Radar":["cyb/espace/Roof Radar.glb",1.8,0],"Antenne":["cyb/espace/Roof Antenna.glb",2.6,0],"Barriere":[K('station','structure-barrier-high'),2.0,0,{"nuance":[.6,.6,.4],"allume":"rose"}],"Fut":[K('station','container-tall'),1.3,0,{"nuance":[.6,.6,.45],"allume":"rose"}],"Panneau":["cyb/espace/Solar Panel Ground.glb",1.2,0],
 # la mer à sec
 "epave":[K('pirate','ship-wreck'),5.2,0,n_(.5,.35,.5)],"barque":[K('pirate','boat-row-large'),.8,0,n_(.5,.35,.5)],"chalutier":[K('bateau','boat-fishing-small'),4.6,0,n_(.55,.4,.45)],"remorqueur":[K('bateau','boat-tug-a'),4.4,0,n_(.5,.45,.45)],
 "train_a":[K('train-kit','train-electric-bullet-a'),3.0,0,n_(.56,.45,.5)],"train_b":[K('train-kit','train-electric-bullet-b'),3.0,0,n_(.56,.45,.5)],"pile":[K('city-kit-roads','bridge-pillar'),8.5,0,n_(.5,.4,.45)],"pile_c":[K('city-kit-roads','bridge-pillar'),5,0,n_(.5,.4,.45)],"tablier":[K('city-kit-roads','road-bridge'),2.2,0,n_(.5,.4,.45)],"portique":[K('city-kit-roads','sign-highway'),5.2,90,n_(.85,.8,.5)],"rover":["cyb/espace/Rover.glb",2.2,0,{'clarte':.4}],
 # ce qui repousse
 "Arbre":[K('nature','TwistedTree_1'),7.2,0,{'sans':'Leaves','nuance':[.5,.25,1.1]}],"Mort_a":[K('nature','DeadTree_1'),4.4,0,n_(.5,.3,.8)],"Mort_b":[K('nature','DeadTree_3'),4.0,0,n_(.5,.3,.8)],
 "Buisson":[K('nature','Bush_Common'),.95,0,{'nuance':[.63,.8,.55]}],"Fougere":[K('nature','Fern_1'),.5,0,{'nuance':[.62,.8,.6]}],"Herbe":[K('nature','Grass_Common_Tall'),.55,0,{'nuance':[.63,.7,.5]}],"Herbe_c":[K('nature','Grass_Wispy_Short'),.4,0,{'nuance':[.63,.7,.5]}],"Plante":[K('nature','Plant_7_Big'),.8,0,{'nuance':[.65,.8,.5]}],"Champi":[K('nature','Mushroom_Common'),.42,0,{'nuance':[.5,.6,.8],'luit':'cyan','eclat':.9}],"Champi_r":[K('nature','Mushroom_Common'),.36,0,{'nuance':[.5,.6,.8],'luit':'rose','eclat':.8}],"Roc":[K('nature','Rock_Medium_1'),1.2,0,n_(.5,.3,.5)],"Roc2":[K('nature','Rock_Medium_3'),1.6,0,n_(.5,.3,.5)],
}
D={"_lisez-moi":"Zénith, niveau −12 : le village du premier jeu, soixante ans après la nuit. Fabriqué par outils/carte_fonds.py.","nom":"Zénith","sous":"Niveau −12",
"cadre":{"ouest":-27,"est":37,"sud":-18,"nord":27,"points_par_metre":80,"tuiles":[2,1]},"marche":{"ouest":-23.4,"est":35.6,"sud":-14.6,"nord":19.6},"modeles":MO,
"sol":{"maille":.2,"clair":.8,"teinte":"#5d6796"},"ambiance":{"ciel":"#4a5cb0","force_ciel":1.5,"lune":"#9db0ff","force_lune":2.3}}
O=[];B=[];C=[] # objets, rectangles bloqués, cachettes
def o(n,x,y,r=0,e=1,z=0,p=None,b=None,c=False):
    O.append([n,x,y,r,e,0,z,p])
    if b:
        w,h=(b,b) if not isinstance(b,(list,tuple)) else b;R=[round(v,2) for v in(x-w,y-h,x+w,y+h)];B.append(R)
        if c:C.append(R)
mais=lambda m,x,y,r,t,mu,w,h,**k:(D.setdefault('maisons',[]).append({'modele':m,'ou':[x,y],'tourne':r,'trous':t,'murs':mu,**k}),B.append([round(v,2) for v in(x-w,y-h,x+w,y+h)]))
# --- les maisons d'autrefois ---
mais('maison_maman',-15.4,5.4,8,.60,.36,3.5,3.5,clair=.66) # celle du héros, puis de Céleste : abandonnée
mais('chaumiere',-9.4,12.6,14,.42,.0,2.6,2.7,clair=.7)
mais('tour',8.6,11,-8,.5,.2,2.4,2.4,clair=.62)
mais('atelier',17.2,8.4,-7,.52,.18,4.6,3.6,clair=.66)
mais('grange',-17.4,-8.6,24,.44,.1,3.0,3.6,clair=.66)
mais('chaumiere',12.4,-9.6,-14,.55,.2,2.6,2.7,clair=.66)
# --- la place : l'arbre rouge est mort debout ---
o('Arbre',0,1.2,40,1,b=.8)
o('Bench',-3.4,1.0,60,.85,b=.6);o('Bench',3.4,1.2,-58,.85,b=.6)
# le marchand de soupe, à la place de l'étal de fruits
o('Etal',-5.7,4.1,28,1.05,b=(1.4,.9));o('bar',-5.1,2.75,28,1,b=(.6,.4));o('bar',-6.05,2.3,28,1,b=(.6,.4));
for x,y in((-4.6,1.95),(-5.6,1.45)):o('tabouret',x,y,0,1)
o('Cuve',-7.4,3.6,0,.75,b=.45);o('carton',-7.6,2.5,30,1,b=.4)
# le bloc de Naël : des conteneurs empilés au bout de la rue
for i,(x,k) in enumerate(((-3.9,'b'),(-.9,'c'),(2.1,'a'))):o('conteneur_'+k,x,20.6,0,1);
for i,(x,k) in enumerate(((-2.6,'a'),(.6,'b'))):o('conteneur_'+k,x,20.7,rng.uniform(-3,3),1,2.72)
o('conteneur_c',-1.2,20.6,4,1,5.44);o('Antenne',1.2,20.4,0,1,5.4);o('Panneau',-3.2,20.6,0,1,5.44)
B.append([-8.6,18.2,7.4,24]);C.append(B[-1])
o('balcony-ladder-bottom',2.9,17.75,180,1,.1);o('tole',-.9,17.2,0,1.05,0);o('Porte_d',-.9,17.82,0,.78)
o('distributeur',-3.6,17.6,0,1,b=(.6,.5));o('Capsule',4.6,17.6,0,.8,b=.5);o('baril',5.6,17.4,0,1,b=.4);o('carton',-4.8,17.7,15,1,b=.4)
# la tour de l'horloge porte l'écran de Midi
o('Radar',8.6,11,0,1.2,9.3)
# --- la ferrailleuse, devant l'ancien atelier ---
o('bache',14.4,2.9,-6,1.15,b=None);o('etabli',14.4,3.5,-6,1.25,b=(.8,.6));o('auto_a',21.6,2.6,62,1,0,b=(1.6,1.3));o('auto_a',21.7,2.7,58,1,1.2,8);o('auto_b',20.8,-1.6,-30,1,b=(1.6,1.2))
for x,y,z in((18.9,4.3,0),(18.9,4.3,.34),(19.6,4.5,0),(18.4,3.8,0)):o('pneu',x,y,rng.uniform(0,90),1,z,90)
B.append([18.0,3.4,20.0,5.0]);o('benne',11.2,4.4,-10,1,b=(.9,.7));o('moteur',16.9,3.7,40,1.3,b=.5);o('portiere',12.7,4.9,70,1);o('Tuyaux',16.0,4.4,0,1.6);o('citerne',22.2,8.4,0,1.05,b=1.2);o('conteneur_b',21.8,13.6,12,1,b=(3,1.6))
# --- les jeux, devant la grange ---
for i,(n,x,y) in enumerate((('arcade',-14.2,-11.6),('arcade2',-13.1,-11.1),('pince',-11.8,-10.7))):o(n,x,y,24,1,b=(.55,.5))
o('bache2',-12.9,-11.9,24,1.35);o('canape',-9.4,-12.6,150,1,b=(1,.6));o('tele',-15.4,-12.3,20,1,b=.4);o('enceinte',-10.6,-10.0,20,1,b=.35)
# --- le dépôt du robot vendeur ---
o('tole',7.3,-10.2,-10,1.35);o('distributeur2',9.3,-8.4,-14,1,b=.55);o('Fut',5.4,-9.4,0,1,b=.4)
# --- la rue qui monte, ses épaves ---
o('auto_c',-3.3,11.2,100,1,b=(1.6,1.1));o('muret',3.8,14.0,80,1.1,b=(.5,1.1),c=True);o('muret2',-4.2,14.6,95,1.1,b=(.5,1.1),c=True);o('feu',2.9,7.4,-90,1,b=.25);o('lampadaire',-2.6,7.7,90,1,b=.25)
o('camion',-22.4,-1.6,96,1,b=(1.6,2.8),c=True)
# le train d'autrefois, couché en travers du bas de la place ; les piles du viaduc qui le portait
o('train_a',3.4,-12.8,84,1,-.1,9,b=(4.2,1.0),c=True);o('train_b',-4.6,-13.0,97,1,-.15,-14,b=(3.6,1.0),c=True)
o('pile',-7.6,17.0,0,1,b=.8,c=True);o('pile_c',9.6,16.6,0,1,b=.8,c=True);o('pile_c',-21.4,8.4,0,1,0,8,b=.8);o('tablier',-20.4,14.2,14,1.2,-.6,16,b=(2.6,2.2));o('portique',.5,10.6,0,1);o('rover',19.6,-6.4,30,1,b=(1.3,1.3),c=True)
# les murs tombés, tout autour
for x,y,r,n in((-11.6,9.0,4,'a'),(-8.4,-5.6,-8,'b'),(5.9,-5.0,10,'a'),(12.2,-2.6,-6,'b'),(-20.6,11.8,0,'b'),(13.4,15.6,2,'a'),(-6.4,-9.0,30,'b')):o('wall-broken-type-'+n,x,y,r,1);B.append([x-1.5,y-.3,x+1.5,y+.3]);C.append(B[-1])
for x in np.arange(-24,24,3.05):o('wall-broken-type-'+('a' if rng.random()<.5 else 'b'),x+rng.uniform(-.2,.2),-15.4+rng.uniform(-.2,.2),rng.uniform(-6,6),1)
# --- la mer à sec : grillage de Midi, puis les bateaux échoués ---
X=23.6
for y in np.arange(-13.4,19,3.0):
    if abs(y+4.4)<1.3:continue
    o('wall-fence',X,y,90,1);o('Fut',X,y+1.5,0,.7)
B+=[[X-.35,-16,X+.35,-5.95],[X-.35,-3.35,X+.35,20]];C+=[]
D['fermetures']={'porte':{'objets':[['Porte_d',X,-4.65,90,.8]],'neons':[[23.45,-5.9,1.0,23.55,-3.4,1.06,'rose'],[23.45,-5.9,1.5,23.55,-3.4,1.56,'rose']]}}
o('epave',31.6,9.0,-60,1,b=(2.8,3.2),c=True);o('chalutier',30.6,-9.4,24,1,.0,-9,b=(2.5,1.5),c=True);o('remorqueur',34.4,-1.8,100,1,-.1,7,b=(1.4,2.2),c=True);o('barque',27.2,3.4,40,1,b=(1.2,.8),c=True);o('barque',26.6,-12.6,-20,1,0,24,b=(1.2,.8));o('conteneur_c',28.2,-3.6,8,1,b=(2.6,1.3),c=True);o('Caisse',26.3,-.2,10,1,b=.7,c=True);o('Caisse',27.7,-.4,-6,1,b=.7,c=True);o('Fut',30.2,1.6,0,1,b=.4)
# --- la ville du dessus, sur les bords ---
for x,k in((-24.5,'a'),(-18.6,'d'),(-12.6,'b'),(10.8,'c'),(16.8,'e'),(22.6,'b')):o('Gratte_'+k,x,24.6+rng.uniform(-.6,.6),0,1)
for y,k in((17,'n'),(9.6,'i'),(3.0,'l'),(-6.4,'h'),(-12.4,'a')):o('Imm_'+k,-26.2,y,90,1)
o('wall-b-window',-20.6,18.6,0,1);o('wall-b-door',-17.6,18.6,0,1);o('wall-b-roof-slant',-20.6,18.6,0,1,3);o('wall-a-window',12.6,19.2,0,1);o('wall-a-garage',15.6,19.2,0,1);o('wall-a-window',12.6,19.2,0,1,3);o('scaffolding-structure',18.6,19.0,0,1);o('scaffolding-structure',18.6,19.0,0,1,3)
B+=[[-23.6,16.8,-15.8,24],[10.8,17.4,20.4,24]]
D['epars']=[[['gravats','gravats2','bloc'],-23,-14.5,23,19,46,.6,1.3],[['gravats','bloc','gravats2'],-19.5,1.6,-11,3.0,9,.6,1.2],[['Herbe','Herbe_c','Fougere'],-23,-14.5,23,19,420,.7,1.5],[['Buisson','Plante','Fougere'],-22,7,-10,16.5,46,.7,1.3],[['Buisson','Plante','Fougere'],-22,-14.4,23,-12.8,46,.7,1.3],[['Champi','Champi_r'],-2.4,-.6,2.4,3.4,20,.6,1.3],[['Champi','Champi_r','Herbe_c'],-21,1.4,-10,9,26,.6,1.3],[['Roc','Roc2','gravats'],24.6,-16,36.5,22,26,.4,1.1],[['Champi','Herbe_c'],24.6,-15,36,19,40,.6,1.4],[['planks','palette'],-20,-13,22,16,8,.5,.8]]
D['eviter']=[[-1.6,3,2.6,18.6],[-5.2,-3.4,5.2,.2],[23,-5.8,27,-3.4]]+[[b[0]-.1,b[1]-.1,b[2]+.1,b[3]+.1] for b in B if (b[2]-b[0])*(b[3]-b[1])<60]
D['nappes']=[[-1.7,4.5,2.7,19,'asphalte',.014],[-23,-4.6,-5,-2.2,'asphalte',.013],[5,-3.6,24,-1.0,'asphalte',.013],[24.4,-19,40,28,'terre',.02]]
D['dalles']=[['Plaque',-5,-4.2,6,5,2,.34],['Plaque',4.6,-11.8,3,2,2,.2]]
D['objets']=O;D['bloque']=B;D['cachettes']=C
# néons, enseignes, câbles
c=lambda a,b,f=.9,e=.035:[list(a),list(b),f,e]
D['cables']=[c((-2.6,7.7,4.3),(6.9,10.4,6.8)),c((-2.6,7.7,4.2),(-7.6,11.6,4.4)),c((8,10,8.6),(16,8,7.0),1.3),c((8,11,8.8),(-1.2,20,7.8),1.6),c((-15,5,6.5),(-9.8,12.4,4.9),.7),c((-15,5.4,7),(-2.6,7.7,4.1),1.4,.05),c((8,10,8.2),(20,2,2.6),1.2),c((-22,9,7),(-15.4,5.4,6.8),.8),c((17,8,7.6),(23,14,9),.8),c((-9,12.5,5),(-4,20,5),.6),c((12.4,-9.6,4.6),(20.8,-1,1),.5),c((-17.4,-8.6,5.4),(-22,-2,2.6),.5)]
D['guirlandes']=[[[-6.4,3.4,2.9],[0,1.2,4.6],.5,['rose','violet','cyan']],[[0,1.2,4.8],[6.4,3.6,4.2],.6,['cyan','rose','bleu']],[[-6.4,3.4,2.9],[-2.6,7.7,4.0],.4,['rose','cyan','violet']],[[-.9,17,3.0],[-8.0,11.4,3.4],.6,['cyan','violet','rose']],[[-14.6,-12.4,2.9],[-9.4,-10.4,2.8],.35,['rose','cyan','violet']]]
D['enseignes']=[['NOUILLES',-5.35,2.85,2.8,.62,'rose',5,28],['TOUT VA BIEN',8.95,8.1,4.6,.5,'cyan',5,0],['−12',-.9,17.05,3.15,.95,'rose',6,0],['FERRAILLE',14.6,1.75,2.75,.5,'violet',5,-6],['JEUX',-12.4,-13.1,3.2,.62,'cyan',5,24],['TROC',7.0,-11.9,3.3,.55,'rose',5,-10],['ZONE FERMÉE',23.2,-2.0,2.4,.4,'rose',4,-90]]
D['boites']=[[7.15,8.36,3.95,10.75,8.5,7.2,'nuit']]
D['anneaux']=[[8.95,8.12,6.05,.86,.08,'cyan',6],[8.95,8.12,6.05,.32,.06,'blanc',5]]
D['neons']=[[7.1,8.2,3.9,10.8,8.3,4.0,'violet'],[7.1,8.2,7.15,10.8,8.3,7.25,'violet'],[-2.3,17.0,2.62,.5,17.06,2.7,'rose'],[-6.2,19.1,3.0,-6.1,19.2,5.0,'cyan'],[-4.9,19.15,.2,-4.8,19.25,2.5,'violet'],[3.6,19.1,.3,3.7,19.2,2.4,'cyan']]
D['lampes']=[[-5.2,2.2,2.6,'rose',230],[0,-1.5,4.5,'violet',300],[8.9,6.6,3.4,'cyan',420],[-.9,15.6,2.8,'rose',300],[-3.8,16.4,2,'cyan',120],[14.4,1.2,2.6,'violet',330],[20.6,1.0,3.6,'bleu',300],[-12.6,-13.2,2.4,'cyan',260],[-13.2,-10.0,2.6,'rose',150],[7.2,-11.8,2.6,'rose',240],[-15.2,1.0,3.4,'bleu',330],[-15.6,5.6,2.2,'violet',260],[-20.4,-4,3.4,'bleu',330],[1,9.6,4,'bleu',330],[-9.2,9.4,2.6,'cyan',170],[-9.4,12.6,2.0,'rose',120],[22.4,-4.6,2.6,'rose',230],[28,-6.6,4,'violet',380],[31,3.6,4,'cyan',380],[27,8,4,'bleu',330],[17.2,8.4,2.6,'rose',220],[12.4,-9.6,2,'violet',120],[3,-7.6,3.6,'bleu',260],[33,-13,4,'bleu',300],[-1,-12,3.6,'violet',260],[17,-9,4,'cyan',260],[17,14.4,4,'violet',260]]
for l in D['lampes']:l[4]=round(l[4]*1.9)
D['enseignes']+=[['SORTIE CONDAMNÉE',.5,10.25,4.35,.46,'rose',5,0]]
L=S+'/cinq/zones/fonds/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1);print(len(O),'objets',len(B),'murs')

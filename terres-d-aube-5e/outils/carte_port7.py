# Le quai du Phare, à Port-Sablier : là où Céleste vieillit, sous la nuit et les lanternes (chapitre 7). Un lieu neuf : rien n'est repris du plan du premier jeu.
# Fabrique contenu/zones/port7/carte.json (pour atelier/decor.py). Le même plan, soixante ans plus tard et à sec : carte_sec7.py.
import json,os
S='/atelier';B=json.load(open(S+'/jeu/contenu/zones/sablier/carte.json'));SA=json.load(open(S+'/jeu/contenu/zones/sanctuaire/carte.json'))
P="../oga5/pirate/Models/GLB format/";W="../oga5/watercraft/Models/GLB format/";BO={'peint':[.525,.8,.8]};MER=-.42
M={k:B['modeles'][k] for k in('Palmier_A','Palmier_B','Palmier_C','Mat','Barque','Barque_p','Voilier','Caisse_port','Caisse_bouteilles','Tonneau_port','Coffre','Roche_mer','Roche_sable','Roche_sable2','Drapeau','Bouee','Etal_vert','Etal_rouge','Charrette')}
M.update({'Brasero':SA['modeles']['Brasero'],**{n:[P+m+'.glb',h,0,{'peint':[.5,.25,1.45],'maille':.34}] for n,m,h in(('Ph_bas','tower-base-door',2.3),('Ph_mil','tower-middle',2.3),('Ph_fen','tower-middle-windows',2.3),('Ph_haut','tower-top',3.0))},'Remise':[P+'structure.glb',3.1,0,BO],'Remise_toit':[P+'structure-roof.glb',4.4,0,BO],'Estrade':[P+'structure-platform-dock-small.glb',1.0,0,BO],
 'Peche':[W+'boat-fishing-small.glb',3.5,0,BO],'Remorqueur':[W+'boat-tug-a.glb',3.0,0,BO],'Balise':[W+'buoy-flag.glb',2.7,0,BO],'Planches':[P+'platform-planks.glb',.3,0,BO],'Pagaie':[P+'tool-paddle.glb',.2,0,BO]})
D={k:B[k] for k in('sol','teintes','eau_calme')};D.update({'_lisez-moi':"Le quai du Phare, à Port-Sablier, sous la nuit. Fabriqué par outils/carte_port7.py.",'nom':'Port-Sablier','sous':'Le quai du Phare',
 'cadre':{'ouest':-26,'est':26,'sud':-20,'nord':30,'points_par_metre':80,'tuiles':[2,2]},'marche':{'ouest':-23.5,'est':23.6,'sud':-17.2,'nord':27},'modeles':M,'ruisseaux':[],'plateaux':[],'fermetures':{},'cristaux':[],'remparts':[],'clotures':[],'champignons':[],'massifs':[],'arenes':{}})
D['cote']={'mer':MER,'pente':.16,'terres':[[[-60,-4.6],[-24,-5.0],[-14,-5.6],[-4,-5.8],[6,-5.6],[10.6,-6.2],[12.2,-9.4],[13.4,-13.0],[15.8,-15.6],[19.4,-16.2],[22.4,-14.6],[23.6,-10.6],[24.6,-6.6],[28,-4.4],[60,-4],[60,80],[-60,80]]]}
D['planchers']=[{'nom':'quai','de':[-21.4,-6.3],'a':[9.8,-6.3],'demi':1.5,'hauteur':.12,'borde':True},{'nom':'ponton','de':[-8,-7.6],'a':[-8,-16.2],'demi':1.1,'hauteur':.12},{'nom':'ponton2','de':[2.6,-7.6],'a':[2.6,-12.8],'demi':1.0,'hauteur':.12}]
D['disques']=[{'ou':[0,-.6],'rayon':4.4,'sol':'pave'},{'ou':[-13.4,2.8],'rayon':2.6,'sol':'pave'},{'ou':[18.6,-11.0],'rayon':3.6,'sol':'pave'},{'ou':[11.8,-1.4],'rayon':3.3,'sol':'pave'}]
D['chemins']=[{'nom':'quai','largeur':1.5,'points':[[-21,-4.2],[-10,-4.4],[0,-4.4],[9.6,-4.6]]},{'nom':'phare','largeur':1.3,'points':[[9.6,-4.8],[13.4,-6.6],[16.4,-8.8],[18.2,-10.2]]},{'nom':'rue','largeur':1.5,'points':[[0,-4],[0,2.6],[.4,9]]},
 {'nom':'haut','largeur':1.3,'points':[[-13.4,2.6],[-6,1.6],[0,1.8],[7.6,1.2],[10.4,-3.2]]},{'nom':'nord','largeur':1.2,'points':[[.4,9],[-2.6,15.4],[-9.6,21.4],[-16,26.6]]},{'nom':'est','largeur':1.1,'points':[[8,1.6],[10.4,7.6],[15.6,12.4],[21.4,16.6]]}]
D['plans_maisons']={'maison_heros':{'etages':[{'mur':'Plaster','avant':'Fp','arriere':'mm','gauche':'mF','droite':'mF'},{'mur':'Plaster','avant':'db','arriere':'db','gauche':'db','droite':'db'}],'toit':'Roof_RoundTiles_4x4','pignon':'Roof_Front_Brick4','plus':[['Lantern_Wall',0,2.0,2.12,0]]},
 'criee':{'etages':[{'mur':'UnevenBrick','avant':'mppm','arriere':'mmmm','gauche':'fmf','droite':'fmf'}],'toit':'Roof_RoundTiles_8x8','pignon':'Roof_Front_Brick8','plus':[['Lantern_Wall',-2.05,2.0,3.12,0],['Lantern_Wall',2.05,2.0,3.12,0]]},
 'maison_blanche':B['plans_maisons']['maison_blanche'],'maison_haute':B['plans_maisons']['maison_haute']}
D['maisons']=[{'modele':'maison_heros','ou':[-14.4,7.4],'tourne':5,'demi':[2.1,2.1]},{'modele':'criee','ou':[2.4,7.6],'tourne':-3,'demi':[4.1,3.1]},{'modele':'maison_blanche','ou':[-21.4,3.6],'tourne':12,'demi':[2.1,2.1]},{'modele':'maison_blanche','ou':[-6.8,9.4],'tourne':-6,'demi':[2.1,2.1]},
 {'modele':'maison_haute','ou':[11.4,12.6],'tourne':-10,'demi':[2.1,2.1]},{'modele':'maison_blanche','ou':[19.4,8.4],'tourne':-16,'demi':[2.1,2.1]},{'modele':'maison_haute','ou':[-4.6,20.6],'tourne':8,'demi':[2.1,2.1]},{'modele':'maison_blanche','ou':[6.6,20.4],'tourne':-4,'demi':[2.1,2.1]},{'modele':'maison_blanche','ou':[-19.6,17.4],'tourne':16,'demi':[2.1,2.1]}]
T=lambda n,*a:[n,*a]
O=[T('Ph_bas',18.6,-11.0,-70,1,2.0),T('Ph_fen',18.6,-11.0,-70,1,0,2.3),T('Ph_mil',18.6,-11.0,-70,1,0,4.6),T('Ph_fen',18.6,-11.0,110,1,0,6.9),T('Ph_mil',18.6,-11.0,-70,1,0,9.2),T('Ph_haut',18.6,-11.0,0,1,0,11.5),T('Brasero',18.6,-11.0,0,1.5,0,13.1),T('Drapeau',-19.6,-4.3,0,1,.3),
 # la remise aux bateaux : l'atelier
 T('Remise',11.8,.4,0,1,1.3),T('Remise_toit',11.8,.4,0,1,0,3.0),T('Workbench',10.5,-2.0,0,1,.6),T('Workbench_Drawers',12.5,-2.0,0,1,.6),T('Anvil_Log',14.0,-1.6,30,1,.4),T('Barque_p',8.9,.4,80,1,.6,.34),T('Bucket_Metal',11.5,-2.9,0,1,.25),T('Chain_Coil',14.2,.2,0,1.1,.3),T('Rope_2',9.4,-1.6,40,1,.25),T('Crate_Wooden',13.6,1.4,10,1,.5),
 # devant la maison du héros : le fauteuil, la marmite, le banc
 T('Chair_1',-12.4,4.0,-18,1.25,.45),T('Stool',-11.2,3.4,0,1,.3),T('Brasero',-15.4,3.6,0,.8,.4),T('Cauldron',-15.4,3.6,0,.85,0,.55),T('Bench',-16.6,5.0,60,.9,.6),T('Barrel',-10.6,5.6,0,1,.45),T('FarmCrate_Empty',-16.8,3.0,20,1,.45),
 # la place et la criée
 T('Etal_rouge',-3.6,1.6,14,1,1.2),T('Etal_vert',4.2,2.4,-12,1,1.2),T('Charrette',6.6,-2.4,70,1,1.0),T('Barrel_Apples',-2.2,2.6,0,1,.4),T('Bag',5.4,.8,20,1.1,.35),T('Vase_2',-4.8,2.6,0,1.2,.35),T('Bench',-3.4,-2.6,-90,.9,.6),T('Bench',3.4,-2.6,90,.9,.6),T('Tonneau_port',1.4,3.6,0,1,.45),
 # le quai
 T('Caisse_port',-17.2,-4.0,14,1,.55),T('Caisse_port',-16.2,-3.8,-20,1,.55),T('Caisse_port',-16.7,-3.9,30,.9,0,.74),T('Tonneau_port',-15.2,-4.2,0,1,.45),T('Caisse_bouteilles',-4.6,-4.0,10,1,.5),T('Tonneau_port',-3.6,-4.2,0,1,.45),T('Rope_1',-10.4,-5.6,0,1,.2),T('Rope_3',5.2,-5.6,60,1,.2),
 T('Caisse_port',7.6,-4.0,24,1,.55),T('Caisse_port',8.5,-3.7,-10,1,.55),T('Tonneau_port',8.2,-2.8,0,1,.45),T('Bucket_Wooden_1',-7.0,-8.4,0,1,.2,.12),T('Caisse_port',-8.6,-15.2,20,.9,.5,.12),T('Tonneau_port',2.2,-12.0,0,.9,.4,.12),T('Coffre',14.8,-3.4,-30,1,.5),
 # les bateaux, les balises, les roches
 T('Voilier',-14.0,-12.4,96,1,0,MER-.25),T('Barque',-5.6,-12.6,8,1,0,MER-.12),T('Barque_p',-10.0,-9.8,-80,1,0,MER-.1),T('Peche',5.6,-10.6,6,1,0,MER-.05),T('Barque',-.2,-9.4,100,1,0,MER-.12),T('Remorqueur',-19.6,-10.0,60,1,0,MER-.05),
 T('Bouee',9.4,-15.6,0,1,0,MER-.2),T('Balise',-2.6,-17.4,0,1,0,MER),T('Balise',22.6,-18.0,0,1,0,MER),T('Roche_mer',11.4,-12.6,30,1,0,MER-.5),T('Roche_mer',14.2,-17.2,120,.9,0,MER-.5),T('Roche_mer',24.4,-13.4,200,1,0,MER-.5),T('Roche_mer',21.2,-17.6,60,.8,0,MER-.5),T('Roche_mer',-23.6,-9.6,40,.9,0,MER-.5),
 T('Roche_sable',21.6,-8.2,10,1,1.0),T('Roche_sable2',15.2,-12.2,80,1,.7),T('Roche_sable2',22.0,-12.4,150,1.1,.8),T('Roche_sable',23.0,-2.6,60,1,1.0)]
D['objets']=O;D['flammes']=[[-15.4,3.6,.5,1.0],[18.6,-11.0,13.9,3.4]]
D['lanternes']=[[-18.4,-4.5],[-12.6,-4.5],[-6.6,-4.6],[-1.6,-4.6],[4.4,-4.6],[9.2,-4.4],[-8,-16.0,-.1],[2.6,-12.6,-.1],[12.8,-7.2],[16.2,-9.6],[-11.4,2.4],[-3.2,-1.0],[3.2,-1.0],[13.6,-3.0],[-2.4,12.6],[-8.6,17.4],[6.4,15.6],[17.6,4.4],[-18.4,10.6],[-20.6,22.6],[14.6,18.6]]
D['herbes_hautes']=[{'nom':'oyats','ou':[22.0,22.4],'rayon':2.6},{'nom':'dune','ou':[-12.6,24.4],'rayon':2.4}]
D['degage']=[[0,-1,7],[-13.4,3.6,4.6],[11.8,-1,5],[18.6,-11,5.5],[2.4,4,4],[-8,-5,4],[8,-4,4],[12,-6,3.5],[-19,-4,3.5]]
V=dict(B['vegetation']);V['graine']=73;V['isoles']=[['Palmier_A',-9.6,-3.2,1],['Palmier_B',15.4,3.4,.95],['Palmier_C',-18.6,.6,1],['Palmier_A',-9.2,5.6,.9],['Palmier_B',7.6,3.6,1],['Palmier_C',21.4,2.4,1.1],['Palmier_A',-1.6,16.4,1],['Palmier_B',15.6,6.6,1.05],['Palmier_C',-23.0,12.6,1],['Palmier_A',12.4,22.4,1]]
V['arbres']=dict(V['arbres'],nombre=30);V['buissons']=dict(V['buissons'],nombre=70);V['fleurs']=dict(V['fleurs'],nombre=60);D['vegetation']=V
N={'ciel':['#5b83f0',.6],'soleil':['#9fbcff',1.5,236,48,3],'lampes':1.25,'feuilles':.03,'fenetres':9,'cristaux':1,'exposition':.4};D['ambiances']={'aube':N,'nuit':N}
L=S+'/jeu/contenu/zones/port7/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1);print('port7',len(O))

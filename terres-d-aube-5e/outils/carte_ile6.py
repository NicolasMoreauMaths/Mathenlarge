# L'île du Sanctuaire, soixante ans après le premier jeu : le Soleil-machine est monté autour de la Grande Balance (chapitre 6). Fabrique contenu/zones/ile6/carte.json (pour atelier/decor.py).
# Le sommet interdit de Zénith (carte_sommet6.py) reprend le même plan, soixante ans plus tard.
import json,os,math
S='/atelier';D=json.load(open(S+'/jeu/contenu/zones/sanctuaire/carte.json'));K=lambda f:'../qt/og/factory-kit/z/Models/GLB format/'+f+'.glb';P=lambda f:'../cinq/pieces/'+f+'.glb';MER=-.42
D['_lisez-moi']="L'île du Sanctuaire, le Jour zéro. Fabriqué par outils/carte_ile6.py à partir de la carte du premier jeu.";D['nom']="L'île du Sanctuaire";D['sous']='Le Soleil-machine'
M=D['modeles'];BO={'peint':[.525,.8,.8]};VE={'nuance':[.46,.75,.62]}
M.update({'Machine_f':[K('machine-fortified'),2.0,0,VE],'Machine_w':[K('machine-window'),1.9,0,VE],'Tremie':[K('hopper-high-round'),2.1,0,VE],'Piston':[K('piston-round'),1.3,0,VE],'Grue':[K('crane'),4.6,0,VE],'Tube':[K('pipe-large'),.8,0,VE],'Coude':[K('pipe-large-bend'),.8,0,VE],'Vanne':[K('pipe-large-valve'),1.05,0,VE],'Colis':[K('box-large'),.75,0,{'nuance':[.5,.7,.72]}],
 'Roue_s':[P('roue_soleil'),6.75,0],'Roue_m':[P('roue_m'),2.62,0],'Roue_p':[P('roue_p'),1.68,0],'Colonne_l':[P('colonne_lumiere'),3.0,0],'Socle_m':[P('socle_machine'),.34,0]})
OTER={'Gradin','Banniere','Fanion_rouge','Fanion_or','Tente_corail','Tente_or','Tente_blanche','Etal_rouge','Trophee','Voilier','Barque','Brasero'}
for o in D['objets']: # la porte recule, pour qu'on voie la cage
    if o[2]==11.6 and o[0] in('Colonne','Linteau'):o[2]=9.4
O=[o for o in D['objets'] if o[0] not in OTER and not(o[0]=='Roche_mer' and o[1]==18.8) and not(o[0]=='Bench' and o[2]>7)]
T=lambda n,*a:[n,*a]
O+=[ # la machine : la grande roue derrière la Balance, les réservoirs de chaque côté, le socle de la cage devant
 T('Roue_s',0,24.0,0,1,1.0),T('Socle_m',0,16.2,0,1,0),
 T('Machine_f',-4.3,22.0,0,1.1,1.1),T('Machine_f',4.3,22.0,0,1.1,1.1),T('Tremie',-4.3,22.1,0,.95,0,2.1),T('Tremie',4.3,22.1,0,.95,0,2.1),T('Colonne_l',-2.75,22.4,0,1,.5),T('Colonne_l',2.75,22.4,0,1,.5),
 T('Roue_m',-6.0,20.4,0,1,.5),T('Roue_m',6.0,20.4,0,1,.5),T('Roue_p',-5.0,19.5,0,1,.4),T('Roue_p',5.0,19.5,0,1,.4),T('Piston',-3.1,19.6,0,1,.4),T('Piston',3.1,19.6,0,1,.4),
 T('Tube',-3.4,18.2,90,1,.4),T('Coude',-3.4,17.4,0,1,.4),T('Tube',3.4,18.2,90,1,.4),T('Coude',3.4,17.4,90,1,.4),
 # le chantier : grue, caisses, bobines
 T('Grue',-8.8,8.6,-150,1,.8),T('Colis',-7.0,8.4,12,1,.5),T('Colis',-6.2,9.2,-20,1,.5),T('Colis',-7.0,8.45,30,.9,0,.75),T('Colis',7.2,8.4,-14,1,.5),T('Colis',8.2,8.9,24,1,.5),T('Colis',7.7,9.7,6,.9,.5),T('Crate_Wooden',9.8,8.2,14,1,.5),T('Chain_Coil',6.2,7.7,0,1.2,.35),T('Barrel',-9.9,7.4,0,1,.45),
 # le camp des gardes de Vesper, à l'ouest
 T('Tente_azur',-17.6,-2.6,24,1,1.7),T('Tente_azur',-18.2,3.2,8,1,1.7),T('Brasero',-10.6,-1.4,0,1.1,.4),T('Caisse_port',-10.0,3.8,14,1,.5),
 # le bout de l'île où l'on débarque : un îlot, une barque, et l'ancien ponton
 T('Barque',20.4,-17.6,96,1,0,MER-.12),T('Roche_ile',21.6,-12.6,40,.9,.8),T('Roche_mer',10.2,-17.4,50,.8,0,MER-.5),T('Roche_mer',3.6,-18.6,150,.7,0,MER-.5),T('Tonneau_port',21.4,-14.0,0,1,.45),T('Caisse_port',22.2,-15.6,20,1,.5),
 T('Bench',5.6,8.0,-14,.85,.75)]
FEUX=[[-3.7,13.0],[3.7,13.0],[-3.4,25.6],[3.4,25.6],[-5.9,17.0],[5.9,17.0]];O+=[T('Brasero',x,y,20*i,1.1,.45) for i,(x,y) in enumerate(FEUX)];D['flammes']=[[x,y,.95,1.5] for x,y in FEUX+[[-10.6,-1.4]]]
D['objets']=O;Y=-14.6
D['planchers']=[{'nom':'ponton','de':[0,-10.6],'a':[0,-13.4],'demi':1.2,'hauteur':.12},{'nom':'ponton2','de':[0,-13.4],'a':[0,-15.8],'demi':1.2,'hauteur':.12,'cotes':[-1]},{'nom':'ponton3','de':[0,-15.8],'a':[0,-17.4],'demi':1.2,'hauteur':.12},{'nom':'ouest','de':[5,Y],'a':[1.0,Y],'demi':1.0,'hauteur':.12},{'nom':'milieu','de':[13,Y],'a':[10,Y],'demi':1.0,'hauteur':.12},{'nom':'est','de':[19.6,Y],'a':[16,Y],'demi':1.0,'hauteur':.12}]
D['passages']=[{'de':[19.6,Y],'a':[.4,Y],'demi':.8}]
D['cote']['terres'].append([[17.6,-13.0],[20.0,-12.2],[22.6,-12.6],[23.4,-14.6],[22.6,-17.0],[20.4,-17.2],[18.4,-16.6],[17.4,-15.0]])
D['disques'][0]={'ou':[0,0],'rayon':6.0,'sol':'pave'};D['marche']={'ouest':-21,'est':22.4,'sud':-18,'nord':29}
D['lanternes']=[l for l in D['lanternes'] if l[:2] not in([12.0,-7.6],[-3.4,9.6],[4.6,9.6])]+[[18.6,-12.4],[13.0,-13.4],[5.0,-13.4],[9.2,-5.6],[-6.8,11.0],[6.8,11.0]]
D['herbes_hautes']=[h for h in D['herbes_hautes'] if h['nom']!='cypres']
D['degage']+=[[20,-14.6,3.5],[-7,8.6,3.4],[8,8.8,3.4],[0,16.2,6],[0,23,8]];D['arenes']={}
D['ambiances']={'aube':{'ciel':['#a9a2ea',.95],'soleil':['#ffb27a',3.6,-62,13,2.2],'lampes':.55,'feuilles':.1,'fenetres':.6,'cristaux':1,'exposition':.05},'soir':{'ciel':['#5b83f0',.6],'soleil':['#9fbcff',1.5,236,48,3],'lampes':1.15,'feuilles':.03,'fenetres':9,'cristaux':1,'exposition':.4}}
L=S+'/jeu/contenu/zones/ile6/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1);print('ile6',len(O))

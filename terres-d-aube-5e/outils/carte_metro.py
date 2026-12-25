# La station aux cristaux, étage −19 : la Grotte des Échos, soixante ans plus tard. Même plan que carte_grotte5.py ; les rails de la mine sont devenus ceux du métro. Fabrique contenu/zones/metro/carte.json.
import json,os
S='/atelier';D=json.load(open(S+'/jeu/contenu/zones/grotte5/carte.json'));G='Models/GLB format/';K=lambda k,n:f'../qt/og/{k}/z/{G}{n}.glb'
import glob
T=lambda k,n:'../'+os.path.relpath(next(p for e in('glb','gltf','obj','fbx') for p in glob.glob(S+f'/qt/og/{k}/**/{glob.escape(n)}.{e}',recursive=True)+glob.glob(S+f'/qt/og/{k}/z/**/{glob.escape(n)}.{e}',recursive=True)),S)
C,V,R='#58d7ff','#b98cff','#ff7fcf'
D['_lisez-moi']='La station aux cristaux (étage −19), jour 1. Fabriqué par outils/carte_metro.py, sur le même plan que la grotte de Céleste.';D['nom']='Station de la Grotte';D['sous']='Étage −19'
D['cavites']['couloirs']=[c for c in D['cavites']['couloirs'] if c['points'][0]!=[2,-14]];D['cavites']['noir']='#090a1c'
n_=lambda t=.62,s=.5,v=.5:{'nuance':[t,s,v]}
D['modeles'].update({
 'Rame_a':[K('train-kit','train-electric-subway-a'),3.0,90,n_(.60,.55,.62)],'Rame_b':[K('train-kit','train-electric-subway-b'),3.0,90,n_(.60,.55,.62)],'Voie':[K('train-kit','railroad-straight'),.2,0,n_(.6,.3,.5)],
 'Dalle':[T('sf','FloorTile_Basic'),.05,0,{'nuance':[.62,.6,.5]}],'Porte':[T('sf','Door_Double'),2.7,0],'Ecran_p':[T('sf','Props_ComputerSmall'),1.5,0],'Caisse':[T('sf','Props_Crate'),1.05,0],'Coffre':[T('sf','Props_Chest'),.9,0],
 'Barriere':[K('station','structure-barrier-high'),1.7,0,n_(.6,.6,.5)],'Fut':[K('station','container-tall'),1.3,0,n_(.6,.6,.5)],'Banc':[K('retro-urban-kit','detail-bench'),.75,0,n_(.98,.55,.5)],'Distrib':[K('mini-arcade','vending-machine'),1.8,0,n_(.5,.9,.6)],'Arcade':[K('mini-arcade','arcade-machine'),1.75,0,n_(.42,1,.7)],
 'Tente':[K('survival-kit','tent-canvas'),1.7,0,n_(.2,.9,.62)],'Etabli':[K('survival-kit','workbench'),1.05,0,n_(.6,.5,.6)],'Canape':[T('meubles','loungeSofa'),.85,0],'Tapis':[T('meubles','rugRound'),.04,0],'Tele':[T('meubles','televisionVintage'),.7,0],'Lampe_p':[T('meubles','lampRoundFloor'),1.6,0],'Plante':[T('meubles','pottedPlant'),1.0,0],'Table':[T('meubles','tableRound'),.7,0],
 'Barque':['../oga5/pirate/Models/GLB format/boat-row-large.glb',.95,0,n_(.55,.5,.6)],'Pilier':[K('city-kit-roads','bridge-pillar'),4.6,0,n_(.6,.4,.55)],'Gravats':[K('retro-urban-kit','detail-bricks-type-a'),.6,0,n_(.98,.55,.5)],'Gravats2':[K('retro-urban-kit','detail-bricks-type-b'),.7,0,n_(.98,.55,.5)],'Poutre':[K('retro-urban-kit','detail-beam'),.5,0,n_(.98,.55,.5)],'Muret':[K('retro-urban-kit','detail-barrier-strong-type-a'),.95,0,n_(.98,.55,.5)],'Escalier':[K('station','stairs-handrail'),2.6,0,n_(.6,.5,.5)],
 'Wagon':[D['modeles']['Wagon'][0],1.15,0,n_(.62,.6,.5)]})
CP=[(-3.0,3.2,1.0,C),(6.2,4.6,1.0,V),(26.0,6.2,1.4,C),(9.4,-.5,1.0,V),(-3.0,20.4,1.6,V),(11.4,20.8,1.5,C),(9.0,22.8,1.3,R),(16.8,21.4,1.3,C),(30.2,21.4,1.5,V),(17.4,31.2,1.9,R),(29.6,31.4,2.0,V),(28.0,33.4,1.3,C),(19.0,33.4,1.4,C),(38.4,10.8,1.6,R),(33.0,13.0,1.1,C),(16.8,15.0,1.0,R),(30.8,14.4,1.0,C),(25.8,-.6,1.1,R),(14.8,-1.2,.8,C),(20.4,8.9,1.2,V)]
cr=lambda n,x,y,r,e,c,f=0,ra=None:[n,x,y,r,e,c,f,ra if ra is not None else round(.42*e,2)]
D['cristaux']=[]
for x,y,g,c in CP:D['cristaux']+=[cr('Cristal_A',x,y,0,1.15*g,c,g),cr('Cristal_B',x+.75*g,y-.35*g,70,.75*g,c,0,.3*g),cr('Cristal_C',x-.7*g,y-.3*g,-50,.6*g,c,0,.25*g)]
D['cristaux']+=[cr('Cristal_A',23.5,32.2,10,3.5,'#8fe6ff',2.6,1.7),cr('Cristal_B',21.8,31.6,60,2.1,'#a9b4ff',.7,.8),cr('Cristal_B',25.3,31.7,-30,2.2,'#a9b4ff',.7,.8)]
# les cristaux qui sonnent sous les pas, dans le lac à sec : on peut marcher dessus, mais tout le monde l'entend
D['sonnants']=[[5.2,15.9,.8],[1.4,18.9,.8],[7.0,21.0,.75],[10.6,18.3,.75],[-1.9,17.6,.7]]
for x,y,r in D['sonnants']:
    for i,(a,b,e) in enumerate(((0,.1,.42),(.45,-.2,.34),(-.4,-.15,.36),(.15,.5,.32),(-.3,.42,.3))):D['cristaux'].append(cr(('Cristal_C','Cristal_B')[i%2],round(x+a*r/.8,2),round(y+b*r/.8,2),40*i,e,R,.12 if i==0 else 0,0))
RAIL=7.0
D['rails']=[[[10.6,RAIL],[25.0,RAIL],'Voie']]
DA=[q for q in D['objets'] if q[0]=='Dalle']
D['objets']=[['Rame_a',22.6,RAIL,180,1,1.3],['Rame_b',17.5,RAIL,0,1,1.3],['Rame_a',12.4,RAIL,0,1,1.3],
 ['Porte',-.6,4.9,0,1,.9],['Fut',1.1,5.0,0,1,.35],['Muret',2.2,-1.0,4,1,.9],['Gravats2',3.6,-.7,20,1.2,.5],['Gravats',.6,-.8,-20,1.2,.5],['Poutre',1.6,-.2,30,1.2,0],
 ['Pilier',9.0,7.4,0,.8,.7],['Pilier',26.6,8.4,0,.8,.7],['Banc',20.4,4.9,0,1,.6],['Distrib',24.4,5.0,-12,1,.55],['Arcade',9.0,5.0,14,1,.5],
 ['Tente',12.2,-.6,25,1,1.2],['Canape',18.4,-.6,180,1,.75],['Tapis',18.2,.9,0,.85,0,.035],['Table',20.2,.2,0,1,.5],['Lampe_p',16.8,-.7,0,1,.25],['Tele',22.0,-.4,200,1,.4],['Plante',23.6,.2,0,1,.35],['Plante',15.4,4.9,40,.9,.3],['Etabli',22.4,2.0,-80,1,.7],
 ['Barque',3.0,17.1,40,1,1.05],['Wagon',7.8,18.7,15,1,.95],['Rock_Medium_2',.2,16.4,30,.62,.85],['Caisse',9.7,16.1,12,1,.6],['Barque',-.4,20.6,-28,1,1.05],['Wagon',5.0,20.6,-70,1,.95],['Ecran_p',2.4,22.9,0,1,.5],
 ['Pilier',19.4,23.4,0,.8,.7],['Pilier',27.6,23.6,0,.8,.7],['Muret',18.0,13.4,8,1,.9],['Muret',28.6,13.6,-10,1,.9],['Gravats2',20.4,13.0,40,1.2,.5],['Gravats',29.6,16.0,10,1.2,.4],['Poutre',19.0,14.6,60,1.3,0],
 # l'éboulement qui ferme le couloir de l'est
 ['Muret',28.5,5.1,62,1,1.0],['Gravats2',29.1,3.9,20,1.6,.9],['Gravats',27.9,6.2,-30,1.6,.9],['Rock_Medium_2',29.6,5.4,10,.7,.9],['Poutre',28.0,4.6,-40,1.5,0],
 ['Coffre',37.4,8.2,-50,1,.6],['Caisse',36.8,12.4,20,.9,.5],['Tente',34.8,12.2,-30,.8,1.0]]+[q[:6]+[.03] for q in DA]
GX,GY=D['dalle']['centre']
D['cables']=[[[9.0,7.4,4.0],[26.6,8.4,4.0],.8,.04],[[9.0,7.4,3.6],[-.6,5.0,2.9],.7,.03],[[26.6,8.4,3.8],[38,12,2.8],1.2,.03],[[19.4,23.4,3.8],[27.6,23.6,3.8],.6,.04]]
D['guirlandes']=[[[9.0,7.2,3.3],[12.4,-.4,1.9],.5,['rose','violet','cyan']],[[12.4,-.4,1.9],[16.8,-.7,1.8],.4,['cyan','rose','violet']],[[16.8,-.7,1.8],[24.4,4.8,2.2],.5,['violet','cyan','rose']]]
D['panneaux']=[[13.4,8.55,3.35,21.6,8.7,4.25,'#1a2250'],[-1.55,5.05,2.75,.35,5.2,3.5,'#1a2250']]
D['enseignes']=[["STATION DE LA GROTTE",17.5,8.5,3.8,.62,'cyan',5,0],['−19',-.6,5.0,3.12,.66,'rose',6,0]]
D['neons']=[[13.4,8.5,3.3,21.6,8.56,3.36,'violet'],[13.4,8.5,4.24,21.6,8.56,4.3,'violet'],[10.0,5.62,.16,25.0,5.66,.2,'cyan'],[-1.9,4.75,.05,-1.84,4.81,2.6,'rose'],[.64,4.75,.05,.7,4.81,2.6,'rose']]
F=[]
for x,c in((11.0,'rose'),(13.6,'rose'),(16.1,'cyan'),(18.8,'cyan'),(21.3,'violet'),(24.0,'violet')):F.append([x-.5,5.66,1.62,x+.5,5.7,2.14,c]) # les fenêtres allumées : on habite dans les rames
D['fenetres_neon']=F
D['lueurs']=[[-.6,3.6,2.2,'rose',90],[2.4,1.4,3.2,'bleu',90],[12.4,4.6,2.2,'cyan',130],[17.5,4.6,2.2,'rose',130],[22.6,4.6,2.2,'violet',130],[18.2,.6,1.6,'rose',90],[12.4,.8,1.6,'cyan',70],[24.0,3.8,1.8,'cyan',60],[9.2,4.0,1.6,'violet',60],[23.4,1.6,2.0,'violet',50],[4.6,16.6,4,'bleu',120],[2.4,21.8,1.6,'cyan',70],[23.5,17.8,4.5,'bleu',150],[35.4,9.8,2.6,'violet',90],[23.5,27.4,3.2,'bleu',90],[14,17.2,2.4,'rose',60],[8,3,2.4,'bleu',60],[30,5.4,2.4,'bleu',60]]
D['lanternes']=[];D['herbes_hautes']=[];D['ruisseaux']=[];D['eau_calme']=0
D['chemins']=[q for q in D['chemins'] if q['nom']!='entree']+[{'nom':'entree','largeur':.85,'points':[[2,0],[2.2,1.4],[8,2.4],[13,3]]}]
D['disques']=[{'ou':[17.5,2.6],'rayon':5.4,'sol':'terre'},{'ou':[23.5,17.8],'rayon':5.0,'sol':'terre'},{'ou':[23.5,29.2],'rayon':3.0,'sol':'terre'},{'ou':[4.6,18.2],'rayon':4.6,'sol':'terre'}]
D['champignons']=[[-2.6,17.0],[12.6,18.8],[2.0,12.8],[4.4,-.4],[36.4,12.9],[18.0,22.8],[-1.8,22.0],[25.0,.6],[16.6,-1.6],[27.0,4.6],[10.4,4.9],[29.8,19.0]]
D['degage']=[[2,1.4,3.4],[17.5,2.4,6.6],[23.5,17.6,6.6],[23.5,28.6,4.6],[4.6,17.6,7.4],[36,10.0,2.6]]
D['fermetures']={'grille':{'objets':[['Barriere',14.2,16.55,90,.95,.3],['Barriere',14.2,18.15,90,.95,.3]]}}
D['sol']={**D['sol'],'herbe':['#3c4172','#4a5088'],'sous_bois':['#30345f','#444a7e'],'terre':['#575f98','#6f78b0'],'roche':'#5b62a4','roche_force':.6}
D['ambiances']={'aube':{'ciel':['#4a5cae',.8],'soleil':['#8fa6ff',.7,-60,58,22],'lampes':1.1,'cristaux':1.0,'feuilles':.05,'fenetres':5,'exposition':.62}}
D['ambiances']['soir']={**D['ambiances']['aube'],'cristaux':.035,'ciel':['#3a4a92',.5],'soleil':['#8fa6ff',.35,-60,58,22]}
os.makedirs(S+'/jeu/contenu/zones/metro',exist_ok=True);json.dump(D,open(S+'/jeu/contenu/zones/metro/carte.json','w'),ensure_ascii=False,indent=1);print('metro',len(D['objets']),len(D['cristaux']))

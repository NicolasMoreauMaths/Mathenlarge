# Le gué des Passeurs, à Mirelac, tel que Mamina s'en souvient : en plein soleil, sous les cerisiers (chapitre 8). Un lieu neuf.
# Fabrique contenu/zones/lac8s/carte.json (pour atelier/decor.py). Le même plan, soixante ans plus tard, sous la ville : carte_lac8.py.
# Le ponton en zigzag suit un quadrillage de 1,5 m centré sur la borne O (0 ; 1). Dans le souvenir, il s'arrête à l'îlot : après, Mamina ne voit plus rien.
import json,os
S='/atelier';B=json.load(open(S+'/jeu/contenu/zones/mirelac/carte.json'));SB=json.load(open(S+'/jeu/contenu/zones/sablier/carte.json'));PO=json.load(open(S+'/jeu/contenu/zones/port7/carte.json'))
O0=(0,1);U=1.5;GUE=[(-5,-6),(-5,-5),(-4,-5),(-4,-4),(-3,-4),(-2,-4),(-2,-3),(-1,-3),(-1,-2)];W=lambda c:(O0[0]+U*c[0],O0[1]+U*c[1]);MER=-.42
M={k:B['modeles'][k] for k in('Cristal_A','Cristal_B','Cristal_C','Fontaine','Haie','Tour_reflet','Tour_mid','Tour_toit','Socle','Pilier','Etal_vert','Fanion_vert')}
M.update({k:SB['modeles'][k] for k in('Barque','Barque_p','Caisse_port','Tonneau_port','Roche_mer','Bouee')})
D={k:B[k] for k in('sol','teintes','eau_calme')};D.update({'_lisez-moi':"Le gué des Passeurs, à Mirelac, dans le souvenir de Mamina. Fabriqué par outils/carte_lac8s.py.",'nom':'Mirelac','sous':'Le gué des Passeurs',
 'cadre':{'ouest':-26,'est':26,'sud':-20,'nord':30,'points_par_metre':80,'tuiles':[2,2]},'marche':{'ouest':-23.5,'est':23.5,'sud':-17.4,'nord':27},'modeles':M,'ruisseaux':[],'plateaux':[],'fermetures':{},'remparts':[],'clotures':[],'champignons':[],'massifs':[],'arenes':{}})
D['cote']={'mer':MER,'pente':.16,'terres':[[[-60,-60],[60,-60],[60,-7.2],[24,-7.5],[15,-8.1],[6,-7.5],[-3,-7.7],[-12,-8.2],[-20,-7.4],[-60,-7.2]],
 [[-3.4,-2.2],[0,-2.9],[3.4,-2.2],[4.2,1],[3.4,4.2],[0,4.9],[-3.4,4.2],[-4.2,1]],
 [[-60,9.4],[-21,9.3],[-12,10.2],[-4,9.6],[4,10.0],[13,9.4],[23,9.9],[60,9.6],[60,80],[-60,80]]]}
P=[W(c) for c in GUE];PL=[]
for i in range(len(P)-1):
    (x0,y0),(x1,y1)=P[i],P[i+1];dx,dy=(x1-x0)/U,(y1-y0)/U;PL.append({'nom':f'gue{i}','de':[x0-dx*.72,y0-dy*.72],'a':[x1+dx*.72,y1+dy*.72],'demi':.72,'hauteur':.12+.004*i})
PL+=[{'nom':'cale','de':[12.6,-7.4],'a':[12.6,-11.6],'demi':1.0,'hauteur':.1},{'nom':'cale_n','de':[-13,9.6],'a':[-13,6.4],'demi':.9,'hauteur':.1}];D['planchers']=PL
D['disques']=[{'ou':[2.0,-12.4],'rayon':3.6,'sol':'pave'},{'ou':[0,21.8],'rayon':3.4,'sol':'pave'},{'ou':[7.5,11.4],'rayon':1.9,'sol':'pave'},{'ou':[-7.5,-8.9],'rayon':1.7,'sol':'pave'}]
D['chemins']=[{'nom':'sud','largeur':1.5,'points':[[0,-17.4],[.8,-14],[-2.6,-11.2],[-6.4,-9.6],[-7.5,-8.6]]},{'nom':'auberge','largeur':1.3,'points':[[2,-12.4],[7,-11.6],[12.4,-9.6]]},{'nom':'passeur','largeur':1.1,'points':[[-2.6,-11.2],[-9,-12.4],[-15.4,-11.6]]},
 {'nom':'nord','largeur':1.5,'points':[[7.5,10.4],[7.2,13.6],[4.2,17.4],[1.0,19.6],[0,23.6]]},{'nom':'huttes','largeur':1.1,'points':[[4.2,17.4],[-3,16.6],[-10,15.2],[-13,11.0]]},{'nom':'est','largeur':1.1,'points':[[7.2,13.6],[13.6,15.4],[19.6,14.6]]}]
D['plans_maisons']={'cabane':PO['plans_maisons']['maison_heros'],'auberge':B['plans_maisons']['auberge'],'maison':SB['plans_maisons']['maison_blanche']}
D['maisons']=[{'modele':'auberge','ou':[12.6,-14.6],'tourne':-6,'demi':[4.1,3.1]},{'modele':'cabane','ou':[-16.6,-13.6],'tourne':8,'demi':[2.1,2.1]},{'modele':'maison','ou':[-8.6,-16.4],'tourne':-4,'demi':[2.1,2.1]},
 {'modele':'cabane','ou':[-12.4,19.6],'tourne':10,'demi':[2.1,2.1]},{'modele':'maison','ou':[14.6,19.6],'tourne':-12,'demi':[2.1,2.1]},{'modele':'maison','ou':[-20.4,15.4],'tourne':16,'demi':[2.1,2.1]}]
T=lambda n,*a:[n,*a]
O=[# la borne du milieu, sur l'îlot
 T('Socle',0,1,0,.9,.9),T('Cristal_B',0,1,20,.6,0,.9),T('Bench',2.5,2.3,-70,.8,.55),T('Lantern_Wall',0,0,0,0,0) if 0 else T('Vase_2',-2.4,2.9,0,1.1,.3),
 # le hameau du gué : la fontaine, l'étal, les barques tirées au sec
 T('Fontaine',2.0,-12.4,0,.8,1.1),T('Etal_vert',-1.8,-14.6,20,1,1.2),T('Bench',5.0,-10.0,-30,.9,.6),T('Bench',-.8,-9.6,10,.9,.6),T('Barrel',7.6,-13.2,0,1,.45),T('Crate_Wooden',8.4,-12.4,20,1,.5),T('Barrel_Apples',-3.2,-14.2,0,1,.4),T('Bag',-.6,-15.6,30,1.1,.35),
 T('Barque_p',-11.6,-9.4,70,1,.6,.3),T('Barque',17.4,-9.2,-20,1,.8,.3),T('Caisse_port',-9.4,-10.6,10,1,.55),T('Tonneau_port',-10.4,-11.2,0,1,.45),T('Rope_1',-8.6,-8.8,0,1,.2),T('Bucket_Wooden_1',-6.6,-8.6,0,1,.2),T('Rope_3',11.4,-8.6,40,1,.2),
 T('Fanion_vert',-8.4,-9.2,0,1,.2),T('Fanion_vert',-6.6,-9.2,0,1,.2),T('Pilier',-14.4,-9.4,0,.8,.3),T('Workbench',-14.6,-10.6,10,1,.6),T('Chair_1',-18.2,-10.4,30,1.1,.4),T('Cauldron',-19.4,-11.6,0,.8,.45),
 # sur l'eau
 T('Barque',-14.6,-3.6,60,1,0,MER-.12),T('Barque_p',15.4,2.6,-30,1,0,MER-.1),T('Barque',9.6,-4.4,110,1,0,MER-.12),T('Bouee',-9.6,3.4,0,1,0,MER-.2),T('Bouee',18.6,-3.6,0,1,0,MER-.2),T('Roche_mer',-19.6,3.4,30,.8,0,MER-.5),T('Roche_mer',20.6,6.0,120,.8,0,MER-.5),T('Roche_mer',-21.6,-3.6,200,.7,0,MER-.5),
 # la rive nord : le débarcadère, les séchoirs, la Porte du Reflet
 T('Fanion_vert',6.6,10.4,0,1,.2),T('Fanion_vert',8.4,10.4,0,1,.2),T('Bench',10.4,12.4,-20,.9,.6),T('Caisse_port',3.6,12.2,14,1,.55),T('Tonneau_port',4.6,11.6,0,1,.45),T('Barque_p',-9.4,11.6,20,1,.6,.3),T('Crate_Wooden',-6.6,14.4,10,1,.5),T('Barrel',-7.6,14.0,0,1,.45),T('Workbench_Drawers',-9.6,17.6,10,1,.6),
 T('Tour_reflet',-4.2,24.4,0,1,1.3),T('Tour_mid',-4.2,24.4,0,1,0,2.0),T('Tour_toit',-4.2,24.4,0,1,0,4.3),T('Tour_reflet',4.2,24.4,0,1,1.3),T('Tour_mid',4.2,24.4,0,1,0,2.0),T('Tour_toit',4.2,24.4,0,1,0,4.3),
 T('Haie',-7.4,24.4,0,1,.9),T('Haie',-10.4,24.2,0,1,.9),T('Haie',7.4,24.4,0,1,.9),T('Haie',10.4,24.2,0,1,.9),T('Pilier',-1.9,23.2,0,1,.3),T('Pilier',1.9,23.2,0,1,.3),T('Bench',-3.9,20.6,60,.9,.6),T('Bench',3.9,20.6,-60,.9,.6),T('Vase_2',16.4,16.4,0,1.2,.35)]
D['objets']=[o for o in O if o[0] in M or True]
D['cristaux']=[['Cristal_B',-6.4,23.0,30,.8,'#ffb7dc',.8,1.0],['Cristal_B',6.4,23.0,140,.8,'#c8b7ff',.8,1.0],['Cristal_C',-15.6,12.4,60,.8,'#ffd0e8',.4,.7],['Cristal_A',19.6,11.4,10,.8,'#bfe0ff',.5,.7],['Cristal_C',21.4,-10.6,80,.8,'#ffd0e8',.4,.7],['Cristal_A',-21.6,-9.4,10,.7,'#bfe0ff',.5,.7]]
D['flammes']=[[-19.4,-11.6,.5,.9]]
D['lanternes']=[[-5.6,-9.4],[-9.4,-8.4],[3.6,-9.4],[-1.4,-13.2],[5.6,-14.2],[10.4,-9.6],[-12.6,-10.8],[5.6,10.8],[9.4,10.6],[5.4,15.4],[-2.4,18.2],[-8.6,13.2],[-2.6,21.4],[2.6,21.4],[16.4,13.2],[-3.0,.2],[3.0,.4]]
D['herbes_hautes']=[{'nom':'roseaux','ou':[20.4,-9.6],'rayon':2.2},{'nom':'roseaux2','ou':[-19.6,11.4],'rayon':2.4},{'nom':'pre','ou':[18.4,21.4],'rayon':2.6}]
D['degage']=[[2,-12.4,5],[-7.5,-9,3.5],[0,1,4.6],[7.5,11.4,3.6],[0,21.8,5],[-2,-15,3.5],[4,17,3.5],[-13,11,3],[12.6,-9.6,3],[-11,-10,3.5],[-4,17,3],[-9,15,3]]
V=dict(B['vegetation']);V['graine']=88;V['isoles']=[['CommonTree_2',-12.4,-13.4,.75],['CommonTree_1',7.4,-16.4,.8],['CommonTree_5',19.6,-12.6,.8],['CommonTree_3',-21.4,-13.0,.8],['CommonTree_4',-3.0,3.6,.5],['CommonTree_1',12.4,12.6,.75],['CommonTree_2',-16.4,13.6,.8],['CommonTree_5',9.4,22.6,.85],['CommonTree_3',-8.4,22.4,.85],['CommonTree_4',21.0,17.4,.8],['CommonTree_1',-21.6,21.6,.85],['CommonTree_2',-4.6,-17.4,.7]]
V['arbres']=dict(V['arbres'],nombre=26);V['sapins']=dict(V['sapins'],nombre=8);V['buissons']=dict(V['buissons'],nombre=60);V['fleurs']=dict(V['fleurs'],nombre=120);D['vegetation']=V
D['ambiances']={'aube':{'ciel':['#bcd4ff',1.25],'soleil':['#fff0d2',4.8,-42,50,1.2],'lampes':0.02,'feuilles':.14,'fenetres':.3,'cristaux':1.0,'exposition':.05}}
L=S+'/jeu/contenu/zones/lac8s/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1);print('lac8s',len(O))

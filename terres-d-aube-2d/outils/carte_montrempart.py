# Écrit contenu/zones/montrempart/carte.json : la ville forteresse, sous la neige.
import json,os
C="castle/Models/GLB format/";H="holiday/Models/GLB format/";K={"chateau":True};N=[.5,.85,.95]
mur=lambda x0,x1,y:{"de":[x1,y],"a":[x0,y],"modele":"Mur","demi":.75}
D={"_lisez-moi":"Fabriqué par outils/carte_montrempart.py. La carte de Montrempart, la ville forteresse. Positions en mètres : [est, nord]. remparts : un tronçon répété de « de » à « a ». neige : à partir de quelle pente elle tient.",
"nom":"Montrempart","sous":"La ville forteresse","cadre":{"ouest":-23,"est":23,"sud":-18,"nord":45,"points_par_metre":80,"tuiles":[2,2]},"marche":{"ouest":-19.5,"est":19.5,"sud":-16.6,"nord":36.2},
"modeles":{"Cristal_A":["../oga4/cristaux/crystal_3_bevel.glb",1.6,0],"Mur":[C+"wall-narrow.glb",3.1,0,K],"Porte":[C+"wall-doorway.glb",4.4,90,K],"Tour":[C+"tower-square-roof.glb",6.4,0,K],"Tour_basse":[C+"tower-square.glb",4.6,0,K],"Tour_ronde":[C+"tower-hexagon-base.glb",4.6,0,K],
 "Catapulte":[C+"siege-catapult.glb",2.1,0,{"chateau":True,"bois":True}],"Baliste":[C+"siege-ballista.glb",1.5,0,{"chateau":True,"bois":True}],
 "Grille":[C+"metal-gate.glb",3.3,90,{"nuance":[.5,.5,.55]}],"Donjon":[C+"tower-square-mid-windows.glb",4.0,180,K],"Donjon_haut":[C+"tower-square-top-roof-high.glb",4.9,0,K],"Socle":[C+"tower-hexagon-base.glb",.95,0,K],"Fanion":["town/Models/GLB format/banner-red.glb",2.6,0,{"nuance":[.5,.82,.5]}],
 "Bonhomme":[H+"snowman-hat.glb",1.5,0],"Tas_neige":[H+"snow-pile.glb",.42,0],"Muret_neige":[H+"snow-bunker.glb",.6,0],"Luge":[H+"sled-long.glb",.5,0,{"nuance":[.5,.85,.8]}]},
"plans_maisons":{
 "forge":{"etages":[{"mur":"UnevenBrick","avant":"mpF","arriere":"mFm","gauche":"mFm","droite":"mFm"}],"toit":"Roof_RoundTiles_6x6","pignon":"Roof_Front_Brick6","plus":[["Prop_Chimney",-1.9,4.4,-1.0,0],["Prop_Chimney2",1.4,4.4,-1.4,0],["Lantern_Wall",1.02,2.0,3.12,0]]},
 "maison_haute":{"etages":[{"mur":"UnevenBrick","avant":"FpF","arriere":"mFm","gauche":"mFm","droite":"mFm"},{"mur":"Plaster","avant":"dFb","arriere":"dFb","gauche":"dFb","droite":"dFb"}],"toit":"Roof_RoundTiles_6x6","pignon":"Roof_Front_Brick6","plus":[["Prop_Chimney",-1.9,7.2,-1.0,0],["Lantern_Wall",1.02,2.0,3.12,0]]},
 "soins":{"etages":[{"mur":"UnevenBrick","avant":"FpFF","arriere":"mFFm","gauche":"fFf","droite":"fFf"}],"toit":"Roof_RoundTiles_8x8","pignon":"Roof_Front_Brick8","plus":[["Prop_Chimney",2.4,4.4,-1.4,0],["Banner_1",1.05,3.4,3.2,-90],["Lantern_Wall",-2.05,2.0,3.12,0],["Lantern_Wall",0,2.0,3.12,0]]}},
"disques":[{"ou":[0,2.2],"rayon":4.6,"sol":"pave"},{"ou":[0,19.6],"rayon":5.6,"sol":"pave"},{"ou":[0,33],"rayon":4.2,"sol":"pave"}],
"chemins":[{"nom":"montee","largeur":1.0,"points":[[0,-32],[0,-12],[0,-7]]},{"nom":"axe","largeur":1.2,"points":[[0,-7],[0,37],[0,48]]},{"nom":"rue","largeur":.8,"points":[[-11,1.4],[-5,1.8],[0,1.6],[5,1.4],[11.5,1.2]]}],
"ruisseaux":[],"planchers":[],
"plateaux":[{"nom":"ouest","hauteur":5,"points":[[-60,-60],[-19.6,-60],[-20.4,-20],[-19.8,-10],[-21,0],[-20.2,12],[-21,24],[-20,60],[-60,60]]},{"nom":"est","hauteur":5,"points":[[60,-60],[19.8,-60],[20.2,-20],[20,-10],[21,2],[20,14],[21,26],[20.2,60],[60,60]]}],
"fermetures":{"_lisez-moi":"Une grille baissée tant que l'histoire ne la lève pas : peinte à part (AVEC=…), puis posée par le jeu en calque.","cour":{"objets":[["Grille",0,11.2,0,1,0]]},"salle":{"objets":[["Grille",0,26.2,0,1,0]]},"pierre":{"cristaux":[["Cristal_A",0,35.0,20,.62,"#ffc861",1.2,0,.9]]}},
"cote":{"sec":True,"mer":-40,"pente":0},
"remparts":[mur(-21,-4.9,-7),mur(4.9,21,-7),mur(-21,-4.9,12),mur(4.9,21,12),mur(-21,-4.9,27),mur(4.9,21,27)],
"maisons":[{"modele":"forge","ou":[-13.4,5.4],"tourne":10,"demi":[3.1,3.1]},{"modele":"soins","ou":[13.2,5.6],"tourne":-8,"demi":[4.1,3.1]}],
"objets":[["Anvil_Log",-9.0,3.6,20,1,.5],["Whetstone",-10.8,1.9,-10,1,.7],["WeaponStand",-16.8,2.6,60,1,.6],["Cauldron",-8.2,5.4,0,.9,.55],["Barrel",-9.8,6.8,0,1,.45],["Crate_Metal",-9.0,7.6,20,1,.5],
 ["Barrel",9.0,6.4,0,1,.45],["Crate_Wooden",8.6,7.4,14,1,.5],["Bench",9.2,2.9,0,1,.7],["Bonhomme",5.6,-3.4,160,1,.6],["Luge",7.2,-2.6,30,1,.5],["Tas_neige",-5.6,-4.2,0,2.2,.9],["Tas_neige",6.4,9.4,50,2.6,1.0],["Tas_neige",-6.8,9.6,120,2.0,.9],
 ["Dummy",-8.4,17.2,0,1,.4],["Dummy",-10.6,18.4,20,1,.4],["Dummy",-12.8,17.0,-14,1,.4],["WeaponStand",-10.4,22.8,0,1,.6],["WeaponStand",-13.0,22.6,0,1,.6],["Baliste",8.6,23.8,-120,1,1.0],["Crate_Metal",9.4,17.2,10,1,.5],["Barrel",10.2,18.0,0,1,.45],["Bench",10.6,16.0,0,1,.7],["Muret_neige",-15.6,20.4,60,2.0,1.1],["Tas_neige",17.2,16.0,20,2.4,1],["Stall_Empty",-9.4,-2.6,14,1.05,.95],["Bag",-7.4,-3.4,40,1.1,.35],["Crate_Wooden",-11.4,-3.4,-12,1,.5],["Tas_neige",13.6,-3.4,0,2.8,1.1],["Luge",12.2,-1.4,-40,1,.5],
 ["Tas_neige",-8.4,31.0,20,2.4,1],["Tas_neige",9.2,34.2,80,2.6,1],["Catapulte",-9.4,34.4,-60,1,1.3],["Catapulte",12.6,31.4,-150,1,1.3],["Donjon",0,38.4,0,1,2.2],["Donjon_haut",0,38.4,0,1,0,3.95],["Socle",0,35.0,0,1,.5],["Fanion",-1.45,35.95,90,1,1.0,.4],["Fanion",1.45,35.95,90,1,1.0,.4]],
"clotures":[],"lanternes":[[-2.4,-10.4],[2.4,-10.4],[-5.2,3.6],[5.2,-.6],[-5.8,16.4],[5.8,16.4],[-4.8,31.0],[4.8,31.0]],"champignons":[],
"herbes_hautes":[{"nom":"givre","ou":[-9.4,-12.4],"rayon":2.6},{"nom":"congeres","ou":[10.4,-12.6],"rayon":2.6}],"massifs":[],
"degage":[[0,-12,4],[0,1.6,8],[0,19.6,9],[0,33,7],[-12,2,5],[12,2,5],[15,16.4,5],[-10,22.5,5.5],[10,22.5,4]],
"neige":{"couleur":"#eef4ff","objets":[.95,1.15],"feuilles":[.75,1.25],"force":.95},
"sol":{"herbe":["#dbe6f6","#f4f8ff"],"grain":.12,"sous_bois":["#c9d3e4","#dfe7f3"],"bout":["#d9dcc4","#f2f4ea"],"terre":["#b9a893","#d3c6b4"],"pave":"#eef0f6","roche":"#8f98b4","roche_force":.5},
"teintes":{"_lisez-moi":"Couleur des feuillages, par matière : [décalage de teinte, saturation, clarté].","Leaves_Pine":[.03,.7,1.7],"Leaves":[.02,.6,1.7],"Grass":[-.04,.45,2.2],"Vine":[0,.7,1.2]},
"vegetation":{"graine":61,"isoles":[["Pine_2",-17.4,-2.8,.8],["Pine_3",17.6,8.6,.8],["Pine_1",-17.6,8.6,.85]],
 "sapins":{"modeles":["Pine_1","Pine_2","Pine_3","Pine_4","Pine_5"],"nombre":120,"echelle":[.8,1.25],"ecart_chemin":3.4,"ecart_entre":2.3,"rayon":.5,"recul":6.5},
 "rochers":{"modeles":["Rock_Medium_1","Rock_Medium_2","Rock_Medium_3"],"nombre":26,"echelle":[.3,.8],"ecart_chemin":2.2,"ecart_entre":2.6,"rayon":1.1},
 "cailloux":{"modeles":["Pebble_Round_1","Pebble_Round_3","Pebble_Square_2"],"nombre":120,"echelle":[.6,1.3],"ecart_chemin":-.4,"ecart_entre":.6},
 "herbe":{"modele":"Grass_Common_Short","densite":.5,"echelle":[.2,.36],"ecart_chemin":.5},"herbe_haute":{"modele":"Grass_Common_Tall","densite":15,"echelle":[.42,.62]}},
"arenes":{"_lisez-moi":"Décors des duels, photographiés par outils/arene.py. oeil et vise : [est, nord, hauteur] en mètres ; angle : largeur du champ en degrés.","ciels":{"aube":{"degrade":[[0,"#ffe6c4"],[.07,"#ffd3b0"],[.22,"#d8c4dc"],[.6,"#7fa8e4"]],"nuage":"#fff6ea","nuages":.8,"clarte":1}},
 "neige":{"oeil":[-2.2,-21,3.5],"vise":[.9,-7.5,-.5],"angle":50,"oter":[[-2.4,-10.4],[2.4,-10.4]],"vide":[[-1.2,-15.5,6]]},
 "etal":{"oeil":[-2.7,-2.9,3.1],"vise":[-4.9,.12,1.2],"angle":52,"oter":[],"vide":[],"objets":[["Table_Large",-4.5,-.5,36,1.6,0]],"lueurs":[[-4.9,.1,2.3,.8]],"sans_neige":[-4.5,-.5,1.2,2.4]},
 "cour":{"oeil":[-2.6,13.9,3.4],"vise":[1.3,24.6,.5],"angle":52,"oter":[],"vide":[[-1,18.6,4.5]],"avec":"salle"},
 "manoeuvres":{"oeil":[0,5.6,8.4],"vise":[0,19.6,.6],"angle":56,"oter":[],"vide":[[0,19.6,7.5]],"avec":"salle","sans_remparts":[2,3]},
 "cave_verre":{"veillee":[[.25,.5,.42,.62],[.78,.55,.4,.5]],"oeil":[-10.6,17.4,1.75],"vise":[-10.6,27,1.55],"angle":31,"oter":[[-11.7,26.15],[-9.3,26.15],[-6.9,26.15],[-10.4,22.8],[-13.0,22.6],[-8.4,17.2],[-10.6,18.4],[-12.8,17.0]],"vide":[[-10.6,22,6]]},
"boucliers":{"oeil":[-10.6,17.4,2.7],"vise":[-10.6,27,1.75],"angle":50,"oter":[[-11.7,26.15],[-9.3,26.15],[-6.9,26.15],[-10.4,22.8],[-13.0,22.6],[-8.4,17.2],[-10.6,18.4],[-12.8,17.0]],"vide":[[-10.6,22,6]]},
 "donjon":{"oeil":[2.8,27.8,3.6],"vise":[-.6,37.4,.5],"angle":54,"oter":[[0,27],[3.35,27],[-3.35,27]],"sans_remparts":[4,5],"vide":[[1,31.4,4]],"avec":"pierre"}},
"ambiances":{"aube":{"ciel":["#a9c6f5",.95],"soleil":["#ffd9a8",3.3,-42,36,1.5],"lampes":.35,"feuilles":.06,"fenetres":2.2,"cristaux":1.0,"exposition":-.25}}}
for y in(-7,12,27):
    D["objets"]+=[["Porte",0,y,0,1,0],["Tour",-3.35,y,0,1,1.7],["Tour",3.35,y,0,1,1.7]]
for i,x in enumerate((-11.7,-9.3,-6.9,6.9,9.3,11.7)):D["objets"]+=[["Shield_Wooden",x,26.15,0,2.1,0,1.9]]
for y in(-7,12,27):D["objets"]+=[["Tour_basse",-17.4,y,0,1,1.8],["Tour_basse",17.4,y,0,1,1.8]]
D["arenes"]["manoeuvres"]["oter"]=[[q[1],q[2]] for q in D["objets"] if (4<q[2]<13.6 and abs(q[1])<18) or (13.5<q[2]<25.4 and abs(q[1])<8.2)]+[q[:2] for q in D["lanternes"] if 4<q[1]<25 and abs(q[0])<8.2]
S=__import__('os').environ['ATELIER']
L=S+'/jeu/contenu/zones/montrempart/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1)

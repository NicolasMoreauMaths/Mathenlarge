# Écrit les cartes des trois routes : contenu/zones/route3 (Col des Brumes), route4 (Forêt des Lucioles), route5 (Côte des Dunes).
import json,os,math
S=__import__('os').environ['ATELIER']
C="castle/Models/GLB format/";H="holiday/Models/GLB format/";T="town/Models/GLB format/";P="../oga5/pirate/Models/GLB format/";G="../oga7/grave/Models/GLB format/";A="../oga7/arena/Models/GLB format/";Q="../oga7/pieces/"
lire=lambda z:json.load(open(S+f'/jeu/contenu/zones/{z}/carte.json'))
BO={"peint":[.525,.8,.8]};PI={"pierre":True};W={"chalet":True}
GI,R1,SA=lire('givrepic'),lire('route1'),lire('sablier')
def ecrire(z,D):
    L=S+f'/jeu/contenu/zones/{z}/';os.makedirs(L,exist_ok=True);json.dump({"_lisez-moi":"Fabriqué par outils/carte_routes.py. Positions en mètres : [est, nord].",**D},open(L+'carte.json','w'),ensure_ascii=False,indent=1)
VIDE={"plans_maisons":{},"ruisseaux":[],"planchers":[],"plateaux":[],"fermetures":{},"maisons":[],"objets":[],"cristaux":[],"remparts":[],"clotures":[],"lanternes":[],"champignons":[],"massifs":[]}
rond=lambda cx,cy,r,a:(round(cx+r*math.cos(math.radians(a)),2),round(cy+r*math.sin(math.radians(a)),2))

# =============== Route 3 : le Col des Brumes, de Montrempart (au sud) à Givrepic (au nord) ===============
V=GI['vegetation']
ecrire('route3',{**VIDE,"nom":"Col des Brumes","sous":"Là où l'on se perd à trois pas","cadre":{"ouest":-23,"est":23,"sud":-22,"nord":38,"points_par_metre":80,"tuiles":[2,2]},"marche":{"ouest":-19.5,"est":19.5,"sud":-20.4,"nord":36.6},
"modeles":{"Refuge":["chalets/chalet_soins.glb",4.9,0,W],"Tas_neige":[H+"snow-pile.glb",.42,0],"Bonhomme":[H+"snowman-hat.glb",1.5,0],"Muret_neige":[H+"snow-bunker.glb",.6,0],"Luge":[H+"sled-long.glb",.5,0,{"nuance":[.5,.85,.8]}],"Buche":[C+"tree-log.glb",.42,0,{"nuance":[.53,.9,.6]}],
 "Tour_guet":[C+"tower-square-roof.glb",6.6,0,{"chateau":True}],"Cairn":[G+"rocks.glb",.8,0,PI],"Rocher_haut":[G+"rocks-tall.glb",2.6,0,PI],"Borne":[G+"pillar-small.glb",1.0,0,PI],"Fanion":[C+"flag-pennant.glb",1.6,0,BO],"Mur_ruine":[A+"border-straight.glb",.8,0,PI],"Colonne_basse":[A+"column-damaged.glb",1.3,0,PI],
 "Mat_cloche":["town/Models/GLB format/pillar-wood.glb",2.6,0],"Charrette":[T+"cart.glb",1.3,0,BO]},
"plans_maisons":{"Refuge":{"monte":True,"plus":[["Lantern_Wall",-1.0,1.9,2.3,0],["Prop_Chimney",1.05,3.6,-1.1,0]]}},
"disques":[{"ou":[-9.6,-7.4],"rayon":3.2,"sol":"terre"},{"ou":[9.4,24.6],"rayon":3.2,"sol":"terre"}],
"chemins":[{"nom":"col","largeur":.95,"points":[[0,-40],[0,-20],[-1.0,-14.6],[-4.6,-9.4],[-4.0,-3.8],[1.8,-.6],[6.4,3.0],[7.0,7.6],[2.6,11.4],[-4.6,14.0],[-8.0,18.6],[-5.0,23.0],[.6,26.0],[2.0,31],[1.4,36],[1.4,54]]},{"nom":"refuge","largeur":.7,"points":[[-4.6,-8.4],[-7.4,-7.8],[-10.4,-6.4]]},{"nom":"tour","largeur":.6,"points":[[.6,26.0],[5.4,25.4],[9.4,24.8]]}],
"plateaux":[{"nom":"ouest","hauteur":5,"points":[[-60,-60],[-18.8,-60],[-19.6,-22],[-17.4,-15],[-19.0,-9],[-18.6,-1],[-14.0,1.6],[-6.0,2.4],[-2.6,4.6],[-3.6,7.8],[-9.6,9.2],[-17.6,10.4],[-19.4,16],[-18.4,24],[-19.8,30],[-18.6,60],[-60,60]]},{"nom":"est","hauteur":5,"points":[[60,-60],[19.4,-60],[18.6,-20],[19.6,-11],[17.8,-5],[19.2,2],[18.4,9.4],[12.6,12.8],[4.2,15.0],[1.0,17.2],[2.4,20.4],[9.0,21.2],[16.4,20.6],[19.4,24],[18.6,32],[19.6,60],[60,60]]}],
"cote":{"sec":True,"mer":-40,"pente":0},
"maisons":[{"modele":"Refuge","ou":[-11.6,-3.6],"tourne":8,"demi":[4.4,2.4]}],
"objets":[["Tas_neige",-15.6,-7.4,20,2.6,1],["Buche",-6.6,-4.2,80,1,.4],["Buche",-6.1,-4.1,100,1,0],["Buche",-6.35,-4.15,88,1,0,.36],["Bench",-13.6,-7.6,14,1,.7],["Barrel",-7.0,-3.0,0,1,.45],["Luge",-6.6,-10.6,-34,1,.6],["Mat_cloche",-6.4,-6.6,0,1,.35],
 ["Borne",1.8,-16.0,0,1,.35],["Borne",-2.2,-5.6,40,1,.35],["Borne",8.6,5.2,80,1,.35],["Borne",-6.4,12.0,20,1,.35],["Borne",-6.8,22.6,60,1,.35],["Borne",3.8,29.4,10,1,.35],["Fanion",3.2,-19.0,0,1,.2],["Fanion",3.6,34.6,0,1,.2],
 ["Rocher_haut",13.6,-14.8,30,1.1,1.1],["Rocher_haut",12.6,3.4,120,.9,.9],["Rocher_haut",-13.4,16.8,200,1.1,1.1],["Rocher_haut",-11.6,31.0,60,1,1],["Rocher_haut",12.6,32.8,150,1.1,1.1],
 ["Tour_guet",11.4,28.0,8,1,1.8],["Mur_ruine",7.6,28.8,20,1.4,.7],["Mur_ruine",15.4,26.2,100,1.4,.7],["Colonne_basse",6.6,23.2,0,1,.5],["Charrette",12.4,22.8,60,1,1],["Buche",9.2,22.2,10,1,.4],["Buche",9.6,22.7,30,1,0],
 ["Tas_neige",5.4,-6.4,80,2.4,.9],["Tas_neige",-2.8,18.2,10,2.4,.9],["Muret_neige",-3.6,28.4,30,1.8,1],["Bonhomme",-15.4,-10.4,30,1,.6],["Cairn",-.4,-11.6,0,1.1,.45],["Cairn",3.0,8.0,0,1.1,.45],["Cairn",-10.2,20.6,0,1.1,.45]],
"lanternes":[[2.0,-18.4],[-6.6,-9.8],[4.0,-1.0],[-1.6,28.0],[3.8,32.4]],
"herbes_hautes":[{"nom":"bas","ou":[8.4,-11.4],"rayon":3.0},{"nom":"eperon","ou":[13.0,-.6],"rayon":2.6},{"nom":"brume","ou":[-13.4,13.2],"rayon":2.4},{"nom":"crete","ou":[-12.0,26.6],"rayon":2.8}],
"degage":[[0,-18,3],[-3,-11,3.6],[-10,-7.6,4.6],[-6,-4,3],[0,-1,3],[7,4,3.6],[3,11,3.4],[-5,14,3.4],[-8,19,3.4],[-3,24,3.4],[2,30,3.4],[10,24,5],[11.2,24.6,4.6],[8.4,-12.6,3.8],[13,-2,3.4],[-13.4,12,3],[-12,25,3.6],[12,28,3],[8.6,20.8,3.6],[12.6,20.4,3.4],[12.4,16.8,3.4]],
"neige":GI['neige'],"sol":GI['sol'],"teintes":GI['teintes'],
"vegetation":{**V,"graine":29,"isoles":[["Pine_2",-16.6,-12.4,.85],["Pine_3",15.6,-9.6,.85],["Pine_1",4.6,-15.6,.8],["Pine_4",15.4,6.6,.85],["Pine_2",-14.8,20.6,.8],["Pine_5",6.0,33.8,.8],["Pine_3",-7.0,32.6,.85]],"sapins":{**V['sapins'],"nombre":170},"rochers":{**V['rochers'],"nombre":46},"cailloux":{**V['cailloux'],"nombre":150}},
"arenes":{"_lisez-moi":"Décors des duels et du défi, photographiés par outils/arene.py.","ciels":{"aube":{"degrade":[[0,"#eef0f6"],[.07,"#dfe6f4"],[.22,"#bcd0ee"],[.6,"#86a8dc"]],"nuage":"#ffffff","nuages":1,"clarte":1}},
 "col":{"oeil":[1.6,-22.6,3.3],"vise":[-2.6,-8.0,.2],"angle":52,"oter":[[2.0,-18.4],[1.8,-16.0],[3.2,-19.0]],"vide":[[-.6,-15.6,5.4]]},
 "tour":{"oeil":[-4.8,21.6,3.4],"vise":[8.6,29.4,1.4],"angle":52,"oter":[[6.6,23.2],[9.2,22.2],[9.6,22.7],[-1.6,28.0],[7.6,28.8],[12.4,22.8],[3.8,29.4]],"vide":[[1.0,22.6,6],[4.4,24.6,5]]},
 "vallee":{"oeil":[0,8,95],"vise":[0,8.01,0],"angle":21,"oter":[],"vide":[]}},
"ambiances":{"aube":{**GI['ambiances']['aube'],"ciel":["#b4ccf4",1.15],"soleil":["#fff0dc",2.4,-42,42,6],"exposition":-.28}}})

# =============== Route 4 : la Forêt des Lucioles, de Givrepic (au sud) à Mirelac (au nord). Il y fait toujours nuit. ===============
V={k:v for k,v in R1['vegetation'].items() if k!='falaise'};PIERRES=[["Menhir",*rond(9.4,14.6,4.3,a),a*2.3,k,.6] for a,k in((20,1),(62,.86),(104,1.1),(146,.9),(214,1),(322,.92))]
ecrire('route4',{**VIDE,"nom":"Forêt des Lucioles","sous":"Ici, la nuit ne finit jamais","cadre":{"ouest":-23,"est":23,"sud":-22,"nord":36,"points_par_metre":80,"tuiles":[2,2]},"marche":{"ouest":-19.5,"est":19.5,"sud":-20.4,"nord":34.6},
"modeles":{"Barriere":[T+"fence-gate.glb",.8,0,BO],"Menhir":[G+"pillar-obelisk.glb",2.5,0,PI],"Souche":[C+"tree-trunk.glb",.7,0,{"nuance":[.52,.8,.7]}],"Buche":[C+"tree-log.glb",.42,0,{"nuance":[.52,.8,.6]}],"Tronc":[G+"trunk-long.glb",.8,0,BO],"Borne":[G+"pillar-small.glb",1.0,0,PI],"Barque":[P+"boat-row-small.glb",.8,0,BO],"Autel":[G+"altar-stone.glb",.8,0,PI],"Charrette":[T+"cart.glb",1.3,0,BO],"Caisse_verre":[P+"crate-bottles.glb",.86,0,BO],"Luge":[H+"sled-long.glb",.5,0,{"nuance":[.5,.85,.8]}]},
"plans_maisons":{"Cabane":{"etages":[{"mur":"UnevenBrick","avant":"Fp","arriere":"mm","gauche":"mF","droite":"mF"}],"toit":"Roof_RoundTiles_4x4","pignon":"Roof_Front_Brick4","plus":[["Lantern_Wall",0,2.0,2.12,0],["Prop_Chimney",1.0,4.2,-.8,0]]}},
"disques":[{"ou":[-10.6,-9.8],"rayon":2.8,"sol":"terre"},{"ou":[9.4,14.6],"rayon":3.4,"sol":"terre"}],
"chemins":[{"nom":"sentier","largeur":1.0,"points":[[2,-40],[2,-20],[.4,-14.6],[-3.6,-9.8],[-3.4,-4.4],[-2.0,0],[-2.0,6.4],[.8,11],[4.4,14.4],[4.8,18.6],[.4,22.4],[-3.4,26.4],[-1.4,31],[0,36],[0,54]]},{"nom":"cabane","largeur":.75,"points":[[-3.8,-9.4],[-7,-10],[-10.6,-9.2]]},{"nom":"pierres","largeur":.7,"points":[[4.4,14.4],[7,14.6],[9.4,14.6]]},{"nom":"ouest","largeur":.6,"points":[[-2.0,7.4],[-6.4,10.4],[-10.6,13.6]]}],
"ruisseaux":[{"largeur":1.5,"points":[[-60,2],[-23,3.4],[-12,2.0],[-2,3.2],[7,2.2],[14,4.0],[23,3.0],[60,3]]},{"largeur":3.6,"points":[[11.4,3.0],[14.6,3.8]]}],
"planchers":[{"nom":"pont","de":[-2.0,.5],"a":[-2.0,5.9],"demi":1.0,"hauteur":.14}],
"plateaux":[{"nom":"ouest","hauteur":3.2,"points":[[-60,-60],[-19.2,-60],[-20,-22],[-18.4,-12],[-19.6,-4],[-20,.2],[-60,.2]]},{"nom":"nord","hauteur":3.4,"points":[[-60,60],[-6.4,60],[-6.8,37],[-10.6,34.4],[-18,33.4],[-60,32]]},{"nom":"est","hauteur":3.4,"points":[[60,60],[6.6,60],[6.2,37],[10.4,33.8],[17,33.6],[60,32]]}],
"cote":{"sec":True,"mer":-40,"pente":0},
"maisons":[{"modele":"Cabane","ou":[-12.2,-6.2],"tourne":10,"demi":[2.2,2.2]}],
"objets":[*PIERRES,["Autel",9.4,16.6,0,1,.75],["Souche",-8.0,-12.4,20,1,.5],["Souche",5.4,-9.8,60,1.1,.55],["Souche",-9.4,16.6,10,1.1,.55],["Souche",7.4,21.8,90,1,.5],["Buche",-15.0,-9.8,80,1,.4],["Buche",-14.5,-9.7,96,1,0],["Buche",-14.75,-9.75,88,1,0,.36],["Tronc",12.4,-3.6,24,1.2,1.2],["Tronc",-12.6,7.6,-30,1.1,1.1],
 ["Barque",9.8,.6,30,1,.9],["Borne",3.8,-17.0,0,1,.35],["Borne",-5.0,-6.6,40,1,.35],["Borne",2.0,8.2,80,1,.35],["Borne",-5.4,24.6,10,1,.35],["Borne",1.8,32.6,30,1,.35],["Luge",4.6,-19.0,30,1,.6],["Bench",-8.4,-7.4,20,.9,.7],["Bucket_Wooden_1",-9.0,-11.4,0,1,.35],
 ["Charrette",-7.4,22.6,-40,1,1],["Caisse_verre",-9.2,21.2,20,1,.5],["Caisse_verre",-8.4,20.6,50,1,.5]],
"lanternes":[[4.0,-15.6],[-5.6,-11.6],[-7.8,-4.0],[-3.6,7.0],[-.4,-1.0]],
"champignons":[[5.6,-13.0],[-6.4,-1.8],[2.6,-5.2],[8.4,-1.8],[-9.6,4.6],[4.4,7.4],[13.4,8.8],[-14.6,10.8],[-13.0,16.6],[13.2,17.6],[6.2,10.6],[-1.2,17.0],[-7.6,28.2],[4.2,26.6],[12.8,24.4],[-13.4,24.8],[15.6,-13.0],[-16.6,-14.6],[2.8,30.6],[-3.6,33.4],[13.0,30.4]],
"herbes_hautes":[{"nom":"fougeres","ou":[10.8,-10.6],"rayon":3.0},{"nom":"etang","ou":[13.8,9.0],"rayon":2.2},{"nom":"mousses","ou":[-12.4,13.4],"rayon":2.7},{"nom":"profonde","ou":[9.6,27.2],"rayon":2.8}],
"degage":[[2,-18,3],[-2,-12,3.4],[-11,-10.4,4.6],[-3.4,-6,3],[-2,3,3.6],[0,10,3],[9.4,13.6,5.8],[4.6,19,3],[-1,24,3.2],[-6.8,21.6,3.6],[-2,30,3],[10.8,-12,3.8],[13.8,7.4,3],[-12.4,12,3.5],[9.6,25.6,3.6],[9.8,0,2],[-9.2,-13,4],[-6.6,18,3.8],[-9.4,18.6,3]],
"sol":{"herbe":["#2f6a4a","#4f9460"],"sous_bois":["#3e4a3a","#565a44"],"bout":["#58b088","#98dca4"]},
"teintes":{**R1['teintes'],"Leaves_NormalTree":[.06,.85,2.5],"Leaves_Pine":[.05,.85,2.2],"Leaves_TwistedTree":[-.33,.8,1.9],"Grass":[.05,.85,1.9],"Leaves":[.06,.9,2.1]},
"vegetation":{**V,"graine":83,"isoles":[["TwistedTree_3",-15.6,-1.4,.55],["TwistedTree_1",15.4,-5.4,.52],["TwistedTree_2",-15.4,-15.6,.5],["TwistedTree_5",3.6,-1.6,.42],["TwistedTree_4",-15.4,19.4,.55],["TwistedTree_3",15.0,20.6,.55],["TwistedTree_1",-9.8,31.0,.5],["TwistedTree_2",5.6,30.2,.45],["TwistedTree_5",-6.2,16.6,.44]],"sapins":{**V['sapins'],"nombre":130},"arbres":{**V['arbres'],"nombre":110},"champis":{"modeles":["Mushroom_Common"],"nombre":60,"echelle":[.8,1.6],"ecart_chemin":.5,"ecart_entre":2.2}},
"arenes":{"_lisez-moi":"Décors des duels et du défi, photographiés par outils/arene.py.","ciels":{"aube":{"degrade":[[0,"#4a78b8"],[.06,"#2f5496"],[.22,"#1b3268"],[.6,"#0c1a40"]],"nuage":"#5a86c8","nuages":.5,"clarte":1}},
 "sous_bois":{"oeil":[4.4,-20.4,3.0],"vise":[-3.2,-6.0,.4],"angle":52,"oter":[[4.0,-15.6],[3.8,-17.0],[4.6,-19.0]],"vide":[[.6,-14.4,5]]},
 "pierres":{"oeil":[7.0,6.2,3.5],"vise":[9.8,18.6,.8],"angle":54,"oter":[list(rond(9.4,14.6,4.3,a)) for a in(214,322)],"vide":[[8.6,11.6,5]]},
 "danse":{"oeil":[-2,-2.5,3.6],"vise":[-2,14,4.2],"angle":56,"objets":[["Pine_3",.6,47,0,1.1,0],["Pine_1",-2.4,48,60,1.2,0],["Pine_4",3.4,46,120,1.1,0],["Pine_2",-.7,43.5,40,1.1,0],["Pine_5",1.9,44.5,200,1.0,0]],"oter":[[-3.6,7.0],[-.4,-1.0]],"sans_planchers":True,"vide":[[-2,9,9.5]]}},
"fermetures":{"_lisez-moi":"La barrière du pont, peinte à part (AVEC=barriere) puis posée en calque.","barriere":{"objets":[["Barriere",-2.0,.7,90,1.9,0]]}},
"eau_calme":.7,
"ambiances":{"aube":{"ciel":["#5a8cf0",.62],"soleil":["#9fc4ff",1.7,236,50,3],"lampes":1.0,"feuilles":.03,"fenetres":9,"cristaux":1.0,"exposition":.42}}})

# =============== Route 5 : la Côte des Dunes, de l'embouchure (au nord) à Port-Sablier (au sud) ===============
V=SA['vegetation'];MER=-.42;M_={k:v for k,v in SA['modeles'].items() if k in('Palmier_A','Palmier_B','Palmier_C','Barque','Barque_p','Voilier','Roche_mer','Roche_sable','Roche_sable2','Caisse_port','Caisse_bouteilles','Tonneau_port','Coffre','Drapeau','Epave','Charrette','Etal_rouge','Navire')}
ecrire('route5',{**VIDE,"nom":"Côte des Dunes","sous":"Entre le sable et la mer","cadre":{"ouest":-25,"est":21,"sud":-22,"nord":36,"points_par_metre":80,"tuiles":[2,2]},"marche":{"ouest":-21,"est":18.4,"sud":-20.4,"nord":33.6},
"modeles":{**M_,"Tente_corail":[Q+"tente_corail.glb",3.0,0],"Tente_azur":[Q+"tente_azur.glb",3.0,0],"Tente_or":[Q+"tente_or.glb",3.0,0],"Panneau_bois":[T+"wall-wood-block-half.glb",.01,0],"Colonne":[Q+"colonne.glb",3.6,0],"Colonne_basse":[A+"column-damaged.glb",1.3,0,PI],"Statue":[A+"statue.glb",2.6,0,PI],"Pelle":[P+"tool-shovel.glb",1.0,0,BO],"Charrette_haute":[T+"cart-high.glb",1.7,0,BO]},
"disques":[{"ou":[8.0,9.6],"rayon":3.6,"sol":"terre"}],
"chemins":[{"nom":"piste","largeur":1.05,"points":[[-10.6,28.4],[-6.4,27.4],[-1.0,24.6],[3.0,20.6],[3.6,15.4],[2.4,10.4],[-1.8,5.8],[-.6,.8],[.8,-4.4],[2.8,-9.4],[1.8,-15],[1.0,-20],[1.0,-40]]},{"nom":"camp","largeur":.8,"points":[[2.6,10.8],[5.4,10],[8,9.6]]},{"nom":"plage","largeur":.7,"points":[[-1.8,6.2],[-6,9.0],[-9.4,12.4]]},{"nom":"oasis","largeur":.7,"points":[[3.2,18.6],[7,20.2],[9.6,22.4]]}],
"planchers":[{"nom":"ponton","de":[-11.0,28.6],"a":[-17.4,28.6],"demi":1.1,"hauteur":.12}],
"plateaux":[{"nom":"cap","hauteur":2.8,"points":[[-17.6,-2.4],[-10,-1.6],[-4.6,-1.8],[-3.2,-3.8],[-3.6,-6.8],[-7.2,-8.6],[-13,-8.8],[-18.4,-7.4]]},{"nom":"falaise","hauteur":3.6,"points":[[60,-.6],[17.4,-.8],[10,-1.4],[4.8,-1.6],[4.0,-4.0],[5.4,-7.2],[11,-8.4],[18,-8.0],[60,-9]]},{"nom":"nord","hauteur":3.4,"points":[[60,60],[2,60],[1.0,37],[5.0,33.6],[11.6,31.8],[17.8,29.4],[60,28]]}],
"fermetures":{"_lisez-moi":"La caravane arrêtée en travers du passage, peinte à part (AVEC=caravane) puis posée en calque.","caravane":{"objets":[["Charrette",-1.2,-3.4,78,1.15,0],["Charrette",2.2,-3.9,102,1.15,0],["Caisse_port",.4,-2.9,20,1,0],["Caisse_port",.6,-3.0,50,.85,0,.74],["Tonneau_port",3.6,-2.9,0,1,0],["Caisse_port",-2.4,-2.6,40,1,0]]}},
"cote":{"mer":MER,"pente":.16,"terres":[[[-10.8,-60],[-12.0,-24],[-10.6,-15],[-13.4,-9],[-13.8,-3.4],[-11.6,2],[-13.8,8],[-14.4,14],[-12.0,19.4],[-13.2,25],[-11.4,31],[-9.6,37],[-9.6,80],[80,80],[80,-60]]],"bassins":[[[9.8,23.0],[12.4,21.2],[15.8,21.6],[17.2,24.0],[15.0,26.2],[11.6,25.8]]]},
"objets":[["Tente_corail",11.6,12.6,-24,1,1.7],["Tente_azur",7.2,13.6,8,1,1.7],["Tente_or",12.8,7.6,-60,1,1.7],["Caisse_port",9.8,11.4,14,1,.5],["Tonneau_port",5.4,12.6,0,1,.45],["Coffre",10.4,6.0,-30,1,.5],["Bag",6.2,7.4,20,1.1,.35],["Bag",6.7,7.0,70,.9,.3],["Cauldron",8.0,9.6,0,.9,.6],["Charrette_haute",13.8,3.6,70,1,1],
 ["Barque",-15.4,26.4,20,1,0,MER-.12],["Voilier",-20.4,16.0,110,1,0,MER-.25],["Barque_p",-9.8,17.0,-50,1,1.0],["Epave",-13.0,-13.6,60,1,2.4],["Roche_mer",-20.8,5.0,30,1,0,MER-.5],["Roche_mer",-20.0,-13.4,120,1,0,MER-.5],["Roche_mer",-18.6,33.0,200,.9,0,MER-.5],["Roche_sable",14.8,-12.6,0,1.1,1.4],["Roche_sable",15.6,16.6,90,1,1.3],["Roche_sable2",6.0,2.4,20,1.1,.9],["Roche_sable2",-3.4,14.6,70,1,.8],["Roche_sable",9.6,-17.6,150,1.1,1.4],
 ["Colonne",13.2,-15.8,0,1,.5],["Colonne_basse",11.2,-14.4,30,1,.5],["Statue",-6.0,21.4,20,1,.8],["Drapeau",-10.4,30.4,0,1,.25],["Drapeau",3.4,-17.6,0,1,.25],["Caisse_bouteilles",5.8,-10.4,20,1,.55],["Caisse_port",6.6,-9.8,50,1,.5],["Pelle",-7.8,13.8,20,1,.2],["Bucket_Wooden_1",-7.2,12.8,0,1.1,.3]],
"lanternes":[[-8.8,30.2],[4.8,17.0],[4.4,8.0],[-3.0,.6],[4.6,-12.0],[-.8,-17.4]],
"herbes_hautes":[{"nom":"embouchure","ou":[-3.6,29.8],"rayon":2.8},{"nom":"oasis","ou":[8.2,25.8],"rayon":2.0},{"nom":"plage","ou":[-9.6,5.0],"rayon":2.4},{"nom":"sud","ou":[9.6,-12.4],"rayon":2.7}],
"degage":[[-10,28,3],[-4,26.4,3],[2,21,3],[3.4,15.6,3],[8.6,9.6,6.4],[-1,6,3.4],[0,0,3.6],[1,-5,3.6],[2.6,-11,3.6],[1.4,-17,3],[-8.4,12.6,4.4],[-3.6,28.4,3.6],[9.6,21.4,3],[-9.6,3.6,3.4],[9.6,-13.8,3.5],[13.4,23.8,3.4],[6.4,-12.4,2.8],[5.4,6,2.6]],
"sol":{**SA['sol'],"roche":"#d9b988","roche_force":.72},"teintes":SA['teintes'],
"vegetation":{**V,"graine":64,"isoles":[["Palmier_A",8.6,20.0,1],["Palmier_B",16.6,20.4,1.05],["Palmier_C",10.0,27.8,1],["Palmier_A",17.0,26.4,1],["Palmier_B",-6.6,1.4,.95],["Palmier_C",5.6,5.0,.9],["Palmier_A",-6.8,16.4,1],["Palmier_B",15.6,11.2,1],["Palmier_A",-4.4,-12.6,1],["Palmier_C",6.6,-14.8,.95],["Palmier_B",-7.4,24.0,.95]],"arbres":{**V['arbres'],"nombre":44},"rochers":{**V['rochers'],"nombre":10}},
"arenes":{"_lisez-moi":"Décors des duels et du défi, photographiés par outils/arene.py.","ciels":SA['arenes']['ciels'],
 "plage":{"oeil":[-3.8,6.6,3.2],"vise":[-13.6,17.4,.3],"angle":52,"au_large":True,"oter":[[-7.8,13.8],[-7.2,12.8]],"vide":[[-7.4,10.6,5]]},
 "camp_dunes":{"oeil":[4.0,2.6,3.5],"vise":[9.4,14.8,.6],"angle":54,"oter":[[6.2,7.4],[6.7,7.0],[4.4,8.0],[8.0,9.6],[6.0,2.4],[5.6,5.0]],"vide":[[7,8,5]]},
 "sable":{"oeil":[-5.2,12.6,2.5],"vise":[-16.0,13.6,.7],"angle":52,"au_large":True,"oter":[[-7.8,13.8],[-7.2,12.8],[-9.8,17.0],[-6.8,16.4],[-20.4,16.0]],"vide":[[-9,12.8,6]]}},
"eau_calme":.7,"ambiances":SA['ambiances']})

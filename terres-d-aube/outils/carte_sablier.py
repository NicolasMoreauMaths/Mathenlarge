# Écrit contenu/zones/sablier/carte.json : le port, la Tour des Marées, l'entrepôt, le navire de Coralie et les dunes.
import json,os,random
S=__import__('os').environ['ATELIER']
P="../oga5/pirate/Models/GLB format/";W="../oga5/watercraft/Models/GLB format/";T="town/Models/GLB format/"
H=json.load(open(S+'/jeu/contenu/zones/halle/carte.json'));V=H['vegetation'];BO={"peint":[.525,.8,.8]}
MER=-.42

# --- décors des duels et des défis ---
def pont(): # le pont du navire de Coralie : un plancher en pleine mer, face au port
    z=1.5;L=[["Floor_WoodDark",x,y,0,1,0,z] for x in range(-9,10,2) for y in range(-35,-22,2)]
    L+=[["Prop_WoodenFence_Single",x,-22.2,0,1,0,z] for x in range(-9,10,2)]+[["Prop_WoodenFence_Single",k*9.8,y,90,1,0,z] for k in(-1,1) for y in range(-35,-22,2)]
    return L+[["Mat",3.9,-24.6,0,1,0,z],["Tonneau_port",-7.6,-23.6,0,1.1,0,z],["Tonneau_port",-6.5,-23.2,40,1,0,z],["Caisse_port",-8.2,-24.9,20,1.2,0,z],["Caisse_port",6.9,-23.5,-15,1.2,0,z],["Caisse_bouteilles",8.1,-24.2,30,1.1,0,z],["Rope_1",1.2,-23.4,0,1.5,0,z+.04],["Coffre",-4.6,-23.4,10,1.2,0,z]]
B=[7.9,-14.6],[-8.6,-12.6],[13.4,-12.4],[-15.4,-14.6],[16.4,-16.6],[-23.0,-16.4],[20.8,-17.0],[-21.6,13.6],[-19.4,-1.0]
import math
def ile(px,py,r,g): # une île ronde un peu irrégulière ; place et rayon en points de la peinture (64 points par mètre)
    n=9;return [[round((px+r*(1+.13*math.sin(g+k*2.1))*math.cos(k*2*math.pi/n)-960)/64,2),round(-24-(py+r*(1+.13*math.sin(g+k*2.1))*math.sin(k*2*math.pi/n)-540)/64,2)] for k in range(n)]
vers=lambda px,py:((px-960)/64,-24-(py-540)/64)
ILES=[[[-60,-60],[-13.2,-60],[-13.0,-33],[-12.0,-29.4],[-12.9,-27.4],[-11.35,-24.9],[-12.5,-21.6],[-13.9,-19],[-13.0,-10],[-60,-10]],ile(746,247,20,1),ile(928,350,16,3),ile(1080,668,18,5),ile(1568,425,84,2)]
PA=[["Palmier_A",*vers(742,235),20,.34,0],["Palmier_C",*vers(705,275),120,.3,0],["Palmier_B",*vers(930,350),70,.34,0],["Palmier_A",*vers(1090,650),200,.34,0],["Palmier_C",*vers(1050,700),20,.3,0],["Palmier_A",*vers(1500,500),40,.36,0],["Palmier_B",*vers(1640,520),160,.36,0],["Palmier_C",*vers(1660,350),220,.34,0],["Palmier_A",*vers(1520,330),300,.34,0],["Palais_ile",*vers(1572,420),0,1,0],["Tour_marees",*vers(236,610),0,.16,0],["Palmier_A",*vers(150,480),0,.34,0],["Palmier_B",*vers(120,740),90,.34,0],["Palmier_C",*vers(210,330),200,.34,0]]
ARENES={"quai":{"oeil":[-7.6,-11.0,3.4],"vise":[.2,4.6,1.0],"angle":52,"oter":[[-2.6,-6.3],[-5.2,-4.4],[-7.6,-3.0],[-10.0,-9.0],[4.8,-4.6]],"vide":[[-4,-5.5,4.6]]},
"dunes":{"oeil":[6.2,11.6,3.4],"vise":[.6,24.6,.7],"angle":52,"oter":[[4.0,13.0]],"vide":[[4,16.6,5]]},
"entrepot":{"oeil":[9.6,-12.6,3.7],"vise":[13.4,-1.0,.9],"angle":54,"oter":[[9.2,-6.0],[9.3,-5.9],[10.3,-6.3],[10.0,-2.4],[10.0,-9.8],[17.6,-5.2]],"vide":[[12.4,-5,5]]},
"etal_port":{"oeil":[8.0,-1.6,3.3],"vise":[-1.0,8.0,.5],"angle":54,"oter":[[6.8,2.6],[3.6,4.8],[8.6,1.2],[8.2,.7],[5.4,3.6],[2.0,4.3],[4.8,-4.6],[2.8,7.0],[2.6,-6.3]],"vide":[[4.6,3,3.4]],"objets":[["Table_Large",5.93,.5,47,2.0,0]]},
"pont_navire":{"oeil":[-1.6,-37.6,5.2],"vise":[.7,-23.6,2.6],"angle":54,"oter":[*B],"objets":pont(),"vide":[]},
"bassin_port":{"oeil":[1.5,-55,.6],"vise":[1.5,-28,-2.2],"angle":40,"oter":[*B],"vide":[],"cote":{"falaise":6,"mer":-40}},
"carte_mer":{"oeil":[0,-24.1,120],"vise":[0,-24,0],"angle":14.25,"oter":[*B],"vide":[[0,-24,19]],"sans_planchers":True,"cote":{"terres":ILES},"objets":PA}}
D={"_lisez-moi":"Fabriqué par outils/carte_sablier.py. La carte de Port-Sablier : au sud et à l'ouest la mer, au milieu la place et la Tour des Marées, au nord les dunes. Positions en mètres : [est, nord].",
"nom":"Port-Sablier","sous":"Ici, tout se mesure","cadre":{"ouest":-25,"est":23,"sud":-20,"nord":32,"points_par_metre":80,"tuiles":[2,2]},"marche":{"ouest":-22.5,"est":20.5,"sud":-18,"nord":29.5},
"modeles":{"Palmier_A":[P+"palm-detailed-bend.glb",4.6,0,{"peint":[.53,.72,.74],"feuilles":True,"couronne":["Fern_1",1.75,-.2]}],"Palmier_B":[P+"palm-detailed-straight.glb",5.2,0,{"peint":[.53,.72,.74],"feuilles":True,"couronne":["Fern_1",1.85,-.2]}],"Palmier_C":[P+"palm-bend.glb",3.6,0,{"peint":[.53,.72,.74],"feuilles":True,"couronne":["Fern_1",1.6,-.2]}],
 "Mat":[P+"mast.glb",9.5,0,BO],"Palais_ile":["castle/Models/GLB format/tower-square-top-roof-high.glb",1.9,0,{"chateau":True}],"Navire":[P+"ship-large.glb",11.0,0,BO],"Barque":[P+"boat-row-large.glb",.95,0,BO],"Barque_p":[P+"boat-row-small.glb",.8,0,BO],"Voilier":[P+"ship-small.glb",5.6,0,BO],
 "Tour_marees":[P+"tower-complete-large.glb",11.0,0,{"peint":[.5,.45,.98],"maille":.34}],"Caisse_port":[P+"crate.glb",.72,0,BO],"Caisse_bouteilles":[P+"crate-bottles.glb",.86,0,BO],"Tonneau_port":[P+"barrel.glb",.92,0,BO],"Coffre":[P+"chest.glb",.7,0,BO],
 "Roche_mer":[P+"rocks-b.glb",1.9,0,{"peint":[.5,.5,1.25]}],"Roche_sable":[P+"rocks-sand-b.glb",1.9,0,{"peint":[.52,.62,1.3]}],"Roche_sable2":[P+"rocks-sand-a.glb",1.3,0,{"peint":[.52,.62,1.3]}],"Drapeau":[P+"flag-high-pennant.glb",4.0,0,BO],"Bouee":[W+"buoy.glb",1.5,0,BO],"Epave":[P+"ship-wreck.glb",4.2,0,BO],
 "Grand_sablier":["../oga6/sablier.glb",3.9,0],"Lit_sable":["../oga6/lit_sable.glb",1.0,0],"Socle":[T+"fountain-round.glb",.62,0,{"pierre":True}],"Etal_vert":[T+"stall-green.glb",2.7,0],"Etal_rouge":[T+"stall-red.glb",2.7,0],"Charrette":[T+"cart.glb",1.3,0,BO]},
"plans_maisons":{
 "capitainerie":{"etages":[{"mur":"Plaster","avant":"FpF","arriere":"mFm","gauche":"mFm","droite":"mFm"},{"mur":"Plaster","avant":"dFb","arriere":"dFb","gauche":"dFb","droite":"dFb"}],"toit":"Roof_RoundTiles_6x6","pignon":"Roof_Front_Brick6","plus":[["Lantern_Wall",1.02,2.0,3.12,0],["Banner_2",-2.0,4.9,3.15,-90]]},
 "entrepot":{"etages":[{"mur":"UnevenBrick","avant":"mppm","arriere":"mmmm","gauche":"fmf","droite":"fmf"}],"toit":"Roof_RoundTiles_8x8","pignon":"Roof_Front_Brick8","plus":[["Lantern_Wall",-2.05,2.0,3.12,0],["Lantern_Wall",2.05,2.0,3.12,0]]},
 "maison_blanche":{"etages":[{"mur":"Plaster","avant":"Fp","arriere":"mm","gauche":"mF","droite":"mF"}],"toit":"Roof_RoundTiles_4x4","pignon":"Roof_Front_Brick4","plus":[]},
 "maison_haute":{"etages":[{"mur":"Plaster","avant":"pF","arriere":"mm","gauche":"mF","droite":"mF"},{"mur":"Plaster","avant":"db","arriere":"db","gauche":"db","droite":"db"}],"toit":"Roof_RoundTiles_4x4","pignon":"Roof_Front_Brick4","plus":[["Lantern_Wall",0,2.0,2.12,0]]}},
"disques":[{"ou":[0,-.6],"rayon":6.4,"sol":"pave"},{"ou":[0,7.0],"rayon":2.6,"sol":"pave"},{"ou":[12.6,-4.6],"rayon":3.2,"sol":"pave"},{"ou":[-9.6,-1.2],"rayon":2.6,"sol":"pave"}],
"chemins":[{"nom":"quai","largeur":1.5,"points":[[-11,-6.6],[-4,-7.0],[4,-7.2],[14,-7.0]]},{"nom":"place","largeur":1.6,"points":[[-1.9,-7],[-2.2,0],[0,6]]},{"nom":"jetee","largeur":1.3,"points":[[-4,-1],[-8,-1.2],[-11.8,-1.4]]},{"nom":"entrepot","largeur":1.2,"points":[[4,-1.4],[8,-3.4],[12,-4.6]]},{"nom":"marche","largeur":1.1,"points":[[4,2],[8.4,3.4],[13,5.0]]},{"nom":"dunes","largeur":1.0,"points":[[2.4,7.4],[5.6,10.4],[5.2,15],[1.6,19],[.4,24]]},{"nom":"plage","largeur":.8,"points":[[1.0,20],[-6,20.4],[-12.4,18.6]]},{"nom":"est","largeur":.8,"points":[[4.6,16.6],[10,18.4],[14.4,20.4]]}],
"ruisseaux":[],
"planchers":[{"nom":"quai_bois","de":[-13.2,-9.4],"a":[17.0,-9.4],"demi":1.5,"hauteur":.12,"borde":True},{"nom":"ponton","de":[5.0,-9.6],"a":[5.0,-16.6],"demi":1.1,"hauteur":.12},{"nom":"jetee","de":[-11.4,-1.4],"a":[-16.2,-1.4],"demi":1.1,"hauteur":.12}],
"plateaux":[],"fermetures":{},
"cote":{"mer":MER,"pente":.16,"terres":[[[-13.0,-7.6],[-9,-8.8],[0,-9.2],[8,-9.0],[15,-8.4],[19.6,-9.6],[26,-11.4],[60,-12],[60,80],[-60,80],[-60,27],[-32,25],[-24,21.6],[-18.4,17.0],[-15.0,11.4],[-13.2,5],[-13.0,-1]]]},
"maisons":[{"modele":"capitainerie","ou":[-7.4,6.6],"tourne":6,"demi":[3.1,3.1]},{"modele":"entrepot","ou":[14.2,0.6],"tourne":-4,"demi":[4.1,3.1]},{"modele":"maison_blanche","ou":[9.4,8.4],"tourne":-8,"demi":[2.1,2.1]},{"modele":"maison_haute","ou":[15.6,10.4],"tourne":-14,"demi":[2.1,2.1]},{"modele":"maison_blanche","ou":[-10.6,15.2],"tourne":14,"demi":[2.1,2.1]}],
"objets":[["Tour_marees",0,11.4,0,1,2.1],["Socle",0,.4,0,1,1.35],["Grand_sablier",0,.4,18,1,0,.42],["Lit_sable",0,.4,0,1.0,0,-.4],
 ["Navire",-19.4,-1.0,0,1,0,MER-.35],["Barque",7.9,-14.6,24,1,0,MER-.12],["Barque_p",-8.6,-12.6,-60,1,0,MER-.1],["Barque_p",13.4,-12.4,80,1,0,MER-.1],["Voilier",-15.4,-14.6,130,1,0,MER-.25],["Bouee",16.4,-16.6,0,1,0,MER-.2],["Roche_mer",-23.0,-16.4,30,1,0,MER-.5],["Roche_mer",20.8,-17.0,120,.9,0,MER-.5],["Roche_mer",-21.6,13.6,200,.8,0,MER-.5],
 ["Etal_rouge",6.8,2.6,-24,1,1.2],["Etal_vert",3.6,4.8,-10,1,1.2],["Bag",8.6,1.2,20,1.1,.35],["Bag",8.2,.7,70,.9,.3],["Vase_2",5.4,3.6,0,1.2,.35],["Barrel_Apples",2.0,4.3,0,1,.4],
 ["Caisse_port",9.2,-6.0,14,1,.55],["Caisse_port",9.3,-5.9,30,.9,0,.76],["Caisse_port",10.3,-6.3,60,1,.55],["Tonneau_port",16.8,-4.0,0,1,.5],["Tonneau_port",17.7,-3.4,40,1,.5],["Caisse_bouteilles",17.6,-5.2,20,1,.55],["Caisse_port",8.6,-1.0,10,1,.55],["Tonneau_port",8.4,.0,0,1,.45],
 ["Tonneau_port",-12.2,-4.4,0,1,.45],["Caisse_port",-12.0,-5.6,40,1,.5],["Caisse_port",-11.2,1.6,20,1,.55],["Caisse_port",-11.3,1.5,50,.9,0,.76],["Coffre",-3.0,8.0,20,1,.45],
 ["Drapeau",-13.0,-8.6,0,1,.25,.1],["Drapeau",16.4,-8.6,0,1,.25,.1],["Bench",-5.2,-4.4,30,.85,.75],["Bench",4.8,-4.6,-30,.85,.75],["Rope_1",-10.0,-9.0,0,1.3,0,.16],["Rope_2",10.0,-9.8,40,1.3,0,.16],["Charrette",11.0,3.4,70,1,1.0],
 ["Epave",-19.6,23.8,40,1,2.4],["Roche_sable",10.4,25.6,0,1,1.3],["Roche_sable",-6.4,27.6,90,1.1,1.4],["Roche_sable2",17.4,16.4,20,1.1,.9],["Roche_sable2",-3.6,15.4,70,.9,.7],["Roche_sable",18.8,26.6,150,1.2,1.4],["Barque_p",-14.6,16.0,-30,1,1.0]],
"cristaux":[],"remparts":[],"clotures":[],"lanternes":[[-2.6,-6.3],[2.6,-6.3],[-7.6,-3.0],[10.0,-2.4],[2.8,7.0],[-2.8,6.2],[6.2,-16.0,-.1],[-15.6,-.3,-.1],[4.0,13.0]],"champignons":[],
"herbes_hautes":[{"nom":"oyats","ou":[10.6,21.8],"rayon":2.7},{"nom":"palmeraie","ou":[-2.8,23.4],"rayon":2.5},{"nom":"plage","ou":[-13.6,21.4],"rayon":2.4},{"nom":"jardin","ou":[18.0,5.4],"rayon":2.0}],"massifs":[],
"degage":[[0,-1,9],[0,9,5],[-7.4,3,4.5],[-10,-1,5],[12.6,-5,5.5],[14,.6,5.5],[7,3,4.5],[9.4,6,3.5],[15.6,7.4,3.5],[-10.6,12.4,3.2],[5.4,12,3.4],[4.6,16.6,3],[1,21.4,3.6],[-12.6,18.8,3.6],[10.6,20.8,3.6],[-2.8,22.6,3.4],[18,4.6,3],[-19.4,22.6,3.4]],
"sol":{"herbe":["#d9b878","#ecd29a"],"grain":.3,"sous_bois":["#c9b07a","#d8c08a"],"bout":["#c8cf86","#eee3a4"],"terre":["#cfa878","#e4c79a"],"pave":"#f0dfc0","roche":"#c8b090","roche_force":.4},
"teintes":{"_lisez-moi":"Couleur des feuillages, par matière : [décalage de teinte, saturation, clarté].","Leaves_Palme":[-.055,.95,2.3],"Leaves_NormalTree":[-.02,.8,3.0],"Leaves_Pine":[0,.8,2.1],"Leaves_TwistedTree":[.02,.9,1.7],"Grass":[-.07,.6,2.4],"Flowers":[0,1.1,1.5],"Vine":[0,1,1.4],"Leaves":[-.03,.7,2.3]},
"vegetation":{**V,"graine":57,"isoles":[["Palmier_A",-6.6,-5.4,1],["Palmier_B",6.8,-5.2,.95],["Palmier_C",-10.6,3.8,1],["Palmier_A",4.6,9.2,.9],["Palmier_B",-4.4,11.6,1],["Palmier_C",18.8,-6.4,1.1],["Palmier_A",12.4,13.4,1],["Palmier_B",19.0,12.6,1.05],["Palmier_A",-16.0,19.4,1],["Palmier_C",-13.6,12.0,1]],
 "sapins":{**V["sapins"],"nombre":0},"arbres":{**V["arbres"],"modeles":["Palmier_A","Palmier_B","Palmier_C","Palmier_A"],"nombre":46,"echelle":[.8,1.15],"ecart_chemin":2.0,"ecart_entre":3.0},"rochers":{**V["rochers"],"nombre":16},"buissons":{**V["buissons"],"modeles":["Plant_1","Fern_1","Plant_1_Big","Bush_Common"],"nombre":90},"fleurs":{**V["fleurs"],"nombre":120},"cailloux":{**V["cailloux"],"nombre":200},"herbe":{**V["herbe"],"densite":1.6}},
"arenes":{**ARENES,"_lisez-moi":"Décors des duels, photographiés par outils/arene.py.","ciels":{"aube":{"degrade":[[0,"#fff0d4"],[.07,"#ffe3b8"],[.22,"#b8dcf0"],[.6,"#5aa6dc"]],"nuage":"#fffaf0","nuages":.8,"clarte":1}}},
"eau_calme":.7,
"ambiances":{"aube":{"ciel":["#bcd8ff",1.15],"soleil":["#ffe2b0",4.4,-38,42,1.5],"lampes":.1,"feuilles":.13,"fenetres":.4,"cristaux":1.0,"exposition":0}}}
L=S+'/jeu/contenu/zones/sablier/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1)

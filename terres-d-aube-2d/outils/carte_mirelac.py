# Écrit contenu/zones/mirelac/carte.json : la ville au bord du lac, les deux tours dans l'eau et l'île du Jardin des Reflets.
import json,os
S=__import__('os').environ['ATELIER']
T="town/Models/GLB format/";C="castle/Models/GLB format/"
H=json.load(open(S+'/jeu/contenu/zones/halle/carte.json'));PL=H['plans_maisons']
V=H['vegetation']
# La place des Repères : des dalles rangées sur un quadrillage. La dalle (x ; y) est en origine + pas × (x, y).
OX,OY,PAS,NX,NY=-6.0,-7.6,1.75,8,6
D={"_lisez-moi":"Fabriqué par outils/carte_mirelac.py. La carte de Mirelac : au sud la ville, au milieu le lac et ses deux tours, au nord l'île du Jardin des Reflets. Positions en mètres : [est, nord].",
"nom":"Mirelac","sous":"La ville au bord du lac","cadre":{"ouest":-23,"est":23,"sud":-22,"nord":45,"points_par_metre":80,"tuiles":[2,2]},"marche":{"ouest":-20.5,"est":20.5,"sud":-20.6,"nord":41},
"reperes":{"_lisez-moi":"La place des Repères : la dalle (x ; y) est en origine + pas × (x, y).","origine":[OX,OY],"pas":PAS,"nombre":[NX,NY]},
"modeles":{"Cristal_A":["../oga4/cristaux/crystal_3_bevel.glb",1.6,0],"Cristal_B":["../oga4/cristaux/crystal_2_bevel.glb",2.2,0],"Cristal_C":["../oga4/cristaux/crystal_4_bevel.glb",1.3,0],
 "Fontaine":[T+"fountain-round-detail.glb",1.25,0,{"pierre":True}],"Haie":[T+"hedge-large.glb",1.5,0],"Haie_porte":[T+"hedge-large-gate.glb",2.6,0],
 "Tour_reflet":[C+"tower-hexagon-base.glb",2.0,0,{"pierre":True}],"Tour_mid":[C+"tower-hexagon-mid.glb",2.3,0,{"pierre":True}],"Tour_toit":[C+"tower-hexagon-roof.glb",2.4,0],"Socle":[C+"tower-hexagon-base.glb",.95,0,{"pierre":True}],
 "Pilier":[T+"pillar-stone.glb",2.4,0],"Etal_vert":[T+"stall-green.glb",2.7,0],"Fanion_vert":[T+"banner-green.glb",2.4,0]},
"plans_maisons":{k:PL[k] for k in("boulangerie","auberge","chaumiere","arene_grain") if k in PL},
"disques":[{"ou":[0,-3.4],"rayon":7.6,"sol":"pave"},{"ou":[-1.2,9.2],"rayon":2.4,"sol":"pave"},{"ou":[1.6,28.0],"rayon":2.4,"sol":"pave"},{"ou":[0,37.2],"rayon":4.6,"sol":"pave"}],
"chemins":[{"nom":"col","largeur":1.2,"points":[[0,-36],[0,-21],[.6,-15],[0,-10]]},{"nom":"quai","largeur":1.2,"points":[[0,3],[-.6,6],[-1.2,9],[-1.6,12.4]]},{"nom":"verrerie","largeur":.9,"points":[[-6,-1],[-9.8,.6],[-12.6,1.4]]},{"nom":"est","largeur":.9,"points":[[6,-1],[9.6,.4],[12.8,1.2]]},{"nom":"auberge","largeur":.8,"points":[[5.4,-8.6],[9,-10.6],[12.6,-11]]},{"nom":"rive","largeur":.7,"points":[[-1.2,8.6],[-8,8.8],[-14.6,8.4]]},{"nom":"jardin","largeur":1.1,"points":[[1.9,25],[1.6,28],[.4,32],[0,36]]}],
"ruisseaux":[],
"planchers":[{"nom":"quai","de":[-1.0,10.2],"a":[-1.75,15.6],"demi":1.3,"hauteur":.14}],
"passages":[{"nom":"lumiere","de":[-1.75,15.2],"a":[2.0,26.2],"demi":1.1}],
"plateaux":[],
"fermetures":{"_lisez-moi":"Peint à part (AVEC=…) puis posé en calque quand l'histoire le veut : le pont de lumière, la dalle soulevée, la Pierre des Reflets.",
 "pont":{"cristaux":[["Floor_WoodDark",-1.7+3.4*(i+.5)/6,15.6+10.0*(i+.5)/6,-18.8,1,"#ffe9a8",.8 if i%2 else 0,0,.1] for i in range(6)]},
 "portail":{"objets":[["Bush_Common_Flowers",round(-2.35+i*.52,2),31.8+(.1 if i%2 else -.08),(i*67)%360,1.12+.06*(i%3),.55] for i in range(10)]},
 "trappe":{"objets":[["Floor_WoodDark",round(OX+PAS*5,3),round(OY+PAS*4,3),0,.8,0,.06]]},
 "pierre":{"cristaux":[["Cristal_A",0,39.2,20,.62,"#ffb7dc",1.4,0,.9]]}},
"cote":{"mer":-.42,"pente":.16,"terres":[
 [[-60,-60],[60,-60],[60,9.0],[30,9.6],[21,8.6],[14,10.6],[8,11.2],[3,12.0],[-1.4,12.6],[-6,11.8],[-12,11.0],[-18,12.4],[-24,11.4],[-60,12]],
 [[-1.6,25.6],[2.0,24.6],[6,25.4],[10.6,27.2],[14.6,31],[15.8,36],[14.2,41],[11,45],[8,60],[-8,60],[-11.6,45],[-15,41],[-16.2,35.4],[-13.8,30.2],[-8.6,27.0]],
 [[-11.6,19.0],[-9,17.9],[-6.7,18.8],[-6.2,20.8],[-8,22.7],[-10.6,22.4],[-12,20.8]],
 [[6.6,14.9],[8.6,13.4],[11.2,13.9],[12.0,15.8],[10.6,17.6],[8.0,17.6],[6.4,16.4]]]},
"maisons":[{"modele":"boulangerie","ou":[-14.2,4.4],"tourne":8,"demi":[3.1,3.1]},{"modele":"auberge","ou":[14.4,4.6],"tourne":-8,"demi":[4.1,3.1]},{"modele":"chaumiere","ou":[-14.6,-6.4],"tourne":10,"demi":[2.1,2.1]},{"modele":"chaumiere","ou":[14.4,-7.4],"tourne":-10,"demi":[2.1,2.1]}],
"objets":[["Fontaine",OX-1.9,OY-1.3,0,.8,1.1],["Bench",-8.4,5.4,20,.85,.75],["Bench",6.4,7.0,-14,.85,.75],["Barrel",-10.4,3.0,0,1,.45],["Crate_Wooden",-17.8,1.4,14,1,.5],["Crate_Wooden",-10.6,1.8,40,.9,.45],["Etal_vert",8.8,-3.6,-70,1,1.2],["Bag",10.0,-5.4,20,1.1,.35],["Vase_2",10.2,1.6,0,1.2,.45],["Barrel",18.4,.6,0,1,.45],["Prop_Wagon",-8.8,-14.0,60,1,1.4],
 ["Tour_reflet",-9,20.4,0,1,1.3],["Tour_mid",-9,20.4,0,1,0,1.9],["Tour_mid",-9,20.4,60,1,0,4.1],["Tour_toit",-9,20.4,0,1,0,6.3],["Tour_reflet",9.2,15.6,0,1,1.3],["Tour_mid",9.2,15.6,0,1,0,1.9],["Tour_mid",9.2,15.6,60,1,0,4.1],["Tour_toit",9.2,15.6,0,1,0,6.3],
 ["Socle",0,39.2,0,1,.5],["Pilier",-3.4,41.2,0,1.2,.5],["Pilier",3.4,41.2,0,1.2,.5],["Pilier",-4.6,37.6,0,1,.5],["Pilier",4.6,37.6,0,1,.5],["Vase_2",-2.6,35.0,0,1.3,.5],["Vase_2",2.6,35.0,0,1.3,.5],["Bench",-9.6,34.4,50,.85,.75],["Bench",9.8,34.0,-50,.85,.75]],
"cristaux":[["Cristal_B",-13.0,37.6,30,.9,"#ffb7dc",.8,1.1],["Cristal_B",13.0,37.4,140,.9,"#c8b7ff",.8,1.1],["Cristal_C",-6.8,40.6,60,.8,"#ffd0e8",.4,.7],["Cristal_C",6.8,40.6,10,.8,"#d8c8ff",.4,.7]],
"remparts":[],
"clotures":[],"lanternes":[[-3.2,-14.0],[3.0,-12.4],[-8.2,-.6],[8.0,1.6],[-3.4,8.0],[1.4,8.6],[-3.5,15.2,-.1],[.1,15.5,-.1],[-.8,27.4],[4.2,27.4],[-2.4,33.8],[2.4,33.8]],"champignons":[],
"herbes_hautes":[{"nom":"roseaux","ou":[-17.0,8.6],"rayon":2.5},{"nom":"pre","ou":[7.4,-15.2],"rayon":2.7},{"nom":"cerisiers","ou":[-8.4,29.2],"rayon":2.0},{"nom":"petales","ou":[8.6,37.8],"rayon":2.3}],"massifs":[],
"degage":[[OX-1.9,OY-4.2,4.2],[OX-1.9,OY-1.3,3],[-8,31,3],[8,31,3],[0,-3,10],[0,-17,4],[-13,0,5],[13,0,5],[-1.4,9,5.5],[-15,8.6,4],[8,8.6,4],[7.4,-16.6,4],[12.6,-11,4],[-13,-10.6,4],[1.6,28,5],[0,34,5],[0,38,6.5],[-8.4,28.2,3.2],[8.6,36.6,3.2],[-9,20.4,4],[9.2,15.6,4]],
"sol":{"herbe":["#5a9a4a","#9cc25a"],"grain":.35,"sous_bois":["#6a7a4a","#8a9a5a"],"bout":["#8fcf6a","#d6e88a"],"terre":["#c4a888","#e2cdae"],"pave":"#d6dcec","roche":"#9aa6c0","roche_force":.4},
"teintes":{"_lisez-moi":"Couleur des feuillages, par matière : [décalage de teinte, saturation, clarté]. Les arbres ronds sont des cerisiers en fleur.","Leaves_NormalTree":[.67,.5,5.4],"Leaves_Pine":[.03,.8,2.1],"Leaves_TwistedTree":[.02,.9,1.7],"Grass":[-.01,.85,1.9],"Flowers":[0,1.1,1.5],"Vine":[.67,.55,2.8],"Leaves":[.01,.9,2.1]},
"vegetation":{**V,"graine":91,"isoles":[["CommonTree_2",-11.6,-12.6,.8],["CommonTree_1",9.4,-13.0,.8],["CommonTree_5",6.8,10.0,.75],["CommonTree_3",-9.4,10.0,.75],["CommonTree_4",-6.0,34.6,.85],["CommonTree_1",6.4,34.4,.85],["CommonTree_2",-11.4,40.6,.95],["CommonTree_5",11.6,40.4,.95],["CommonTree_3",-12.2,34.0,.8],["CommonTree_4",12.6,33.8,.8]],
 "sapins":{**V["sapins"],"nombre":46},"arbres":{**V["arbres"],"nombre":90},"rochers":{**V["rochers"],"nombre":34},"buissons":{**V["buissons"],"nombre":170},"fleurs":{**V["fleurs"],"nombre":420},"cailloux":{**V["cailloux"],"nombre":220}},
"arenes":{"_lisez-moi":"Décors des duels, photographiés par outils/arene.py.","ciels":{"aube":{"degrade":[[0,"#ffe6da"],[.07,"#ffd0d6"],[.22,"#c9c4f0"],[.6,"#7fa6e4"]],"nuage":"#fff4f0","nuages":.85,"clarte":1}},
 "_lac":"Vu du ciel, tout droit : les distances y sont justes (60 points par mètre).","eau_miroir":{"oeil":[0,18.95,120],"vise":[0,19,0],"angle":7.4,"oter":[[-9,20.4],[9.2,15.6],[-3.5,15.2],[.1,15.5],[-.8,27.4],[4.2,27.4]],"vide":[],"sans_planchers":True,"cote":{"terres":[[[-60,-40],[60,-40],[60,14.6],[4,14.9],[0,14.5],[-5,14.95],[-60,14.6]]]}},"deux_tours":{"oeil":[0,17.95,120],"vise":[0,18,0],"angle":15.19,"oter":[],"vide":[]},
 "bassin":{"oeil":[0,20.25,120],"vise":[0,20.3,0],"angle":8.44,"oter":[[-9,20.4],[9.2,15.6],[-3.5,15.2],[.1,15.5],[-.8,27.4],[4.2,27.4]],"vide":[[0,20.3,8.2]],"sans_planchers":True,"cote":{"sans_sable":True,"terres":[[[-60,-40],[60,-40],[60,80],[-60,80]]],"bassins":[[[-6.6,15.9],[-3,15.5],[3,15.5],[6.6,15.9],[7.0,18],[7.0,22.6],[6.6,24.7],[3,25.1],[-3,25.1],[-6.6,24.7],[-7.0,22.6],[-7.0,18]]]},"objets":[["Floor_Brick",round(1.1*(i-4.5),3),round(20.3+1.1*(j-2.5),3),0,.51,0,-.3] for i in range(10) for j in range(6)]+[["Bush_Common_Flowers",x,y,r,e,0] for x,y,r,e in((7.9,24.6,20,1.0),(8.5,22.9,90,1.15),(8.4,17.4,200,1.1),(7.8,15.9,140,.95),(-8.6,24.4,60,1.05),(-7.6,25.1,10,.8),(-8.5,16.1,250,1.0))]},
 "place_reperes":{"oeil":[-4.6,-13.8,3.3],"vise":[1.0,5.0,.9],"angle":52,"oter":[[-3.2,-14.0],[3.0,-12.4]],"vide":[[-1,-9,5]]},
 "jardin":{"oeil":[2.6,31.6,3.4],"vise":[-.8,42,.9],"angle":54,"oter":[[-2.4,33.8],[2.4,33.8],[-2.6,35.0],[2.6,35.0]],"vide":[[0,35.6,4.5]],"avec":"pierre"}},
"eau_calme":.3,
"ambiances":{"aube":{"ciel":["#b4c8fa",1.2],"soleil":["#ffd9b4",4.0,-42,36,1.5],"lampes":.15,"feuilles":.13,"fenetres":.5,"cristaux":1.0,"exposition":0}}}
D["objets"]+=[["Floor_UnevenBrick",OX+PAS*i,OY+PAS*j,0,.8,0,.035] for i in range(NX) for j in range(NY)]
import random
g=random.Random(4)
for x0,x1 in((-14.0,-2.3),(2.3,14.0)): # les haies du jardin : des buissons serrés
    n=round((x1-x0)/.62)
    for i in range(n):x=x0+(x1-x0)*(i+.5)/n;D["objets"].append(["Bush_Common_Flowers",round(x,2),round(31.8+g.uniform(-.12,.12),2),g.randrange(360),round(g.uniform(1.0,1.25),2),.55])
D["objets"]+=[["CommonTree_4",0,42.6,40,1.5,.8]]
L=S+'/jeu/contenu/zones/mirelac/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1)

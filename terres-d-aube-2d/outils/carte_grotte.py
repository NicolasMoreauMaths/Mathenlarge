# Écrit contenu/zones/grotte/carte.json (positions en mètres : [est, nord]).
import os,json
C='#58d7ff';V='#b98cff';R='#ff8fd0';J='#ffd27a'
cr=lambda n,x,y,r,e,c,f=0,ra=None:[n,x,y,r,e,c,f,ra if ra is not None else round(.42*e,2)]
D={
"_lisez-moi":"La carte de la Grotte des Échos. Positions en mètres : [est, nord]. Tout est rocher, sauf les salles et les couloirs de « cavites ». Peinte d'avance : après un changement ici, il faut relancer les rendus (ZONE=grotte).",
"nom":"Grotte des Échos","sous":"Là où les voix se répètent",
"cadre":{"ouest":-6,"est":42,"sud":-6,"nord":37,"points_par_metre":80,"tuiles":[2,2]},
"marche":{"ouest":-5,"est":41,"sud":-3.2,"nord":35},
"eau_calme":0.55,"cavites":{"haut":3.9,"bas":0.55,"monte":0.85,"nuit":[1.5,3.4],"noir":"#0b0a18",
 "salles":[{"nom":"entree","ou":[2,2],"rayon":[4.6,3.4]},{"nom":"mine","ou":[17.5,3.4],"rayon":[8.0,4.6]},{"nom":"lac","ou":[4.6,17.8],"rayon":[9.0,6.2]},{"nom":"miroirs","ou":[23.5,17.6],"rayon":[7.0,5.0]},{"nom":"coeur","ou":[23.5,29.6],"rayon":[6.8,4.2]},{"nom":"cachette","ou":[35.6,10],"rayon":[4.6,3.9]}],
 "couloirs":[{"points":[[2,-14],[2,2]],"largeur":1.5},{"points":[[2,2],[8,2.6],[12,3]],"largeur":1.35},{"points":[[3,3],[2.4,9],[4.6,14]],"largeur":1.35},{"points":[[5.5,17.5],[14,17.2],[20,17.4]],"largeur":1.45},{"points":[[17.5,5],[19.4,10.4],[21.6,15]],"largeur":1.35},{"points":[[23.5,18],[23.5,29]],"largeur":1.5},{"points":[[23.5,29.6],[23.5,46]],"largeur":1.5},{"points":[[24,4],[30,6.4],[34.6,9.4]],"largeur":1.2}]},
"modeles":{n:["../oga4/cristaux/crystal_%d_bevel.glb"%k,1.6 if n!="Cristal_C" else 1.3,0] for n,k in(("Cristal_A",3),("Cristal_B",6),("Cristal_C",8))}|{n:["../oga4/mine_glb/%s.glb"%f,h,t,{"nuance":nu}] for n,f,h,t,nu in(("Rail","Rail",.13,90,[.52,.72,.62]),("Wagon","Wagon",1.35,0,[.515,.8,.8]),("Wagon_bas","Wagon_bas",1.1,0,[.515,.8,.8]),("Etai","Etai",3.0,0,[.525,.66,.6]),("Portique","Portique",3.0,0,[.525,.66,.6]),("Pioche","Pioche",.95,0,[.52,.7,.8]),("Levier","Levier",1.25,0,[.515,.75,.75]),("Barriere_mine","Fence",.95,0,[.525,.66,.6]),("Seau","Bucket",.5,0,[.5,.8,1]))},"plans_maisons":{},
"disques":[{"ou":[17.5,3.2],"rayon":4.6,"sol":"terre"},{"ou":[23.5,17.4],"rayon":3.4,"sol":"terre"},{"ou":[23.5,29.2],"rayon":3.0,"sol":"terre"}],
"chemins":[{"nom":"entree","largeur":.85,"points":[[2,-14],[2,-3],[2.2,1.4],[8,2.4],[13,3]]},{"nom":"lac","largeur":.75,"points":[[2.2,1.6],[2.4,9],[4.8,13.6],[9,14.8],[14,17.2],[21,17.4]]},{"nom":"nord","largeur":.8,"points":[[18,4],[19.4,10.4],[22,15.4],[23.5,18],[23.5,29],[23.5,46]]}],
"ruisseaux":[{"largeur":2.5,"points":[[2.2,20.0],[5.0,20.6],[8.2,19.9]]}],
"planchers":[],"plateaux":[],"cote":{"sec":True,"mer":-40,"pente":0},"maisons":[],
"objets":[["Portique",2.3,6.0,0,.78,0],["Etai",12.9,5.9,0,1,.25],["Etai",22.2,6.4,0,1,.25],["Portique",19.0,8.4,10,.78,0],["Portique",23.5,22.6,0,.82,0],
  ["Wagon",21.6,1.7,90,1.05,.75],["Wagon",19.5,1.7,90,1.05,.75],["Wagon_bas",17.4,1.7,90,1.05,.75],["Levier",13.2,4.6,20,1,.45],["Crate_Wooden",23.6,4.4,15,1,.55],["Crate_Wooden",24.5,3.6,-20,.9,.5],["Barrel",13.6,.6,0,1,.45],["Seau",15.2,6.3,0,1,.3],["Pioche",16.2,6.7,30,1,.15],["Bag",22.9,3.4,40,1.1,.35],["Barriere_mine",20.4,-.2,0,1,.0],
  ["Chest_Wood",37.6,11.8,-14,1,.55]],"cristaux":[],"rails":[[[12.2,1.7],[24.8,1.7],"Rail"]],
"fermetures":{"_lisez-moi":"Ce qui ferme un passage tant que l'histoire ne l'ouvre pas : peint à part (AVEC=ombre), puis posé par le jeu en calque.","ombre":{"cristaux":[["Cristal_A",23.5,24.3,0,1.9,"#3a2a66",0,1.2],["Cristal_B",22.2,24.0,60,1.45,"#33255c",0,.8],["Cristal_B",24.8,24.1,-40,1.4,"#33255c",0,.8],["Cristal_C",23.0,23.4,20,.9,"#40306e",0,.5],["Cristal_C",24.2,23.4,-70,.95,"#40306e",0,.5]]}},"clotures":[],"lanternes":[[4.4,4.6],[10.6,4.8],[14.0,7.2],[21.4,7.0],[21.4,20.8],[25.6,20.9],[3.9,10.4]],
"champignons":[[-3.0,18.4],[11.6,17.4],[2.0,13.2],[-1.2,1.0],[36.4,12.6],[17.6,18.8]],
"percees":[{"nom":"cachette","largeur":.45,"points":[[22.4,5.25],[26.2,5.45]]}],
"herbes_hautes":[{"nom":"rive","ou":[-1.0,15.2],"rayon":2.5},{"nom":"lueurs","ou":[28.4,17.0],"rayon":2.0},{"nom":"cachette","ou":[34.2,9.6],"rayon":2.2}],"massifs":[],
"degage":[[2,0,2.4],[17.5,3.4,5.4],[23.5,17.5,4.8],[23.5,29,4.6],[5.5,15.4,3.2],[36,10.6,2.6]],
"arenes":{"_lisez-moi":"Décors des duels, photographiés par outils/arene.py. oeil et vise : [est, nord, hauteur] en mètres ; angle : largeur du champ en degrés.","ciels":{"aube":{"degrade":[[0,"#1a1838"],[.6,"#0b0a18"]],"nuage":"#1a1838","nuages":0,"clarte":1}},
 "mine":{"oeil":[18.5,-8.2,6.0],"vise":[18.5,2.4,0.5],"angle":50,"vide":[[18.5,-3,6],[21.9,2,1.2]],"salles":[{"ou":[18.5,-4],"rayon":[13,6.2]}],"oter":[[21.6,1.7],[19.5,1.7],[17.4,1.7],[13.6,.6],[20.4,-.2]]},
 "miroirs":{"oeil":[23.5,9.4,6.4],"vise":[23.5,20.6,1.0],"angle":50,"vide":[[23.5,14.5,5]],"salles":[{"ou":[23.5,12],"rayon":[8,5]}],"avec":"ombre"},
 "lac":{"oeil":[6.0,6.6,2.8],"vise":[4.8,16.4,1.3],"angle":52,"vide":[[5.6,11.6,4.6]],"salles":[{"ou":[6,10.4],"rayon":[7,5.2]}],"oter":[[3.9,10.4],[2.6,15.4],[4.6,15.2]],"plafond":{"z":4.15,"zone":[-12,20,17,34],"graine":5},"cristaux":[["Cristal_A",1.4,21.5,20,-1.3,"#4fd8ff",1.6,0,4.0],["Cristal_B",7.6,22,70,-1.0,"#ff7ac0",1.3,0,4.0]]},
 "galerie":{"oeil":[14.6,-2.6,2.7],"vise":[20.4,6.0,1.3],"angle":52,"vide":[[16.4,1,3.2]],"salles":[{"ou":[14.6,-2.4],"rayon":[4.4,3.2]}],"oter":[[21.6,1.7],[19.5,1.7],[17.4,1.7],[13.6,.6],[20.4,-.2]],"plafond":{"z":4.15,"zone":[8,36,3,24],"graine":7}},
 "coeur":{"oeil":[23.5,23.6,2.7],"vise":[23.5,32.6,1.7],"angle":54,"vide":[[23.5,27.6,3.6]],"salles":[{"ou":[23.5,25],"rayon":[5,3.6]}],"plafond":{"z":4.15,"zone":[8,39,29,50],"graine":9},"cristaux":[["Cristal_A",21.6,33.4,20,-1.5,"#ff7ac0",2.2,0,4.0],["Cristal_B",26.2,34.6,70,-1.2,"#b78bff",1.8,0,4.0]]}},
"sol":{"herbe":["#4b4a63","#605d78"],"sous_bois":["#3d3b55","#57536e"],"bout":["#4fae9c","#8fe0c4"],"terre":["#7d6f74","#a08e8c"],"roche":"#6f6b92","roche_force":.55,"roche_mode":"MULTIPLY"},
"teintes":{"_lisez-moi":"Couleur des feuillages, par matière : [décalage de teinte, saturation, clarté].","Leaves":[.12,.7,1.2],"Grass":[.12,.8,1.1],"Vine":[.1,.8,1.0]},
"vegetation":{"graine":52,"isoles":[],
 "rochers":{"modeles":["Rock_Medium_1","Rock_Medium_2","Rock_Medium_3"],"nombre":46,"echelle":[.35,.8],"ecart_chemin":1.3,"ecart_entre":1.9,"rayon":.6},
 "champis":{"modeles":["Mushroom_Common"],"nombre":34,"echelle":[.8,1.5],"ecart_chemin":.5,"ecart_entre":.9},
 "cailloux":{"modeles":["Pebble_Round_1","Pebble_Round_3","Pebble_Square_2"],"nombre":330,"echelle":[.6,1.5],"ecart_chemin":-.5,"ecart_entre":.45},
 "herbe":{"modele":"Grass_Common_Short","densite":.8,"echelle":[.16,.3],"ecart_chemin":.5},
 "herbe_haute":{"modele":"Grass_Common_Tall","densite":16,"echelle":[.36,.52]}},
"ambiances":{"aube":{"ciel":["#7f86d8",.85],"soleil":["#a9b4ff",.85,-60,58,22],"lampes":1.15,"cristaux":1.0,"feuilles":.05,"fenetres":5,"exposition":.45}}}
# cristaux : de grandes grappes contre les parois, des petites au sol
for x,y,g,c in [(-1.6,4.0,1.0,C),(6.0,3.9,.7,V),(24.0,6.4,1.0,C),(10.8,1.0,.8,V),(-2.6,20.4,1.25,V),(11.8,19.6,1.0,C),(9.6,22.4,.9,R),(17.4,20.2,1.1,C),(28.8,20.4,1.2,V),(17.8,31.4,1.5,R),(29.0,31.6,1.6,V),(27.2,33.0,1.0,C),(19.6,33.0,1.1,C),(38.6,10.6,1.2,J),(33.0,12.2,.8,C),(26.8,14.2,.7,C),(16.8,14.6,.8,R)]:
    D["cristaux"]+=[cr("Cristal_A",x,y,0,1.15*g,c,g),cr("Cristal_B",x+.75*g,y-.35*g,70,.75*g,c,0,.3*g),cr("Cristal_C",x-.7*g,y-.3*g,-50,.6*g,c,0,.25*g)]
S=__import__('os').environ['ATELIER']
json.dump(D,open(S+'/jeu/contenu/zones/grotte/carte.json','w'),ensure_ascii=False,indent=1)

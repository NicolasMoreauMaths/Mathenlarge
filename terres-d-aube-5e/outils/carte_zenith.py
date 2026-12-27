import json,os
S='/atelier';C="oga2/castle/Models/GLB format/";SF="cyb/scifi/Ultimate Modular Sci-Fi - Feb 2021/FBX/";V="cyb/ville/Models/GLB format/";T="cyb/station/Models/GLB format/";P={"matiere":"pierre"};I={"ville":True};PR="src/fantasy_props_megakitstandard/Exports/glTF/"
mur=lambda x0,x1,y:{"de":[x1,y],"a":[x0,y]}
D={"_lisez-moi":"La même cour, soixante ans plus tard. Fabriqué par outils/carte_zenith.py. bloque : rectangles où l'on ne marche pas ; cachettes : ce qui arrête la lumière des drones.","nom":"Zénith","sous":"Les archives de Midi",
"cadre":{"ouest":-15,"est":15,"sud":-11,"nord":20,"points_par_metre":80,"tuiles":[2,1]},"marche":{"ouest":-12.6,"est":12.6,"sud":-9.4,"nord":18.2},
"modeles":{"Mur":[C+"wall-narrow.glb",3.1,0,P],"Porte":[C+"wall-doorway.glb",4.4,90,P],"Tour":[C+"tower-square-mid.glb",4.6,0,P],"Tour_basse":[C+"tower-square.glb",4.6,0,P],"Statue":["cinq/mod/statue.glb",2.5,0,{"matiere":"statue"}],"Socle":[C+"tower-hexagon-base.glb",.95,0,{"matiere":"pierre_claire"}],
 "Gratte_a":[V+"building-skyscraper-a.glb",13,0,I],"Gratte_b":[V+"building-skyscraper-b.glb",15,0,I],"Gratte_c":[V+"building-skyscraper-c.glb",14,0,I],"Gratte_e":[V+"building-skyscraper-e.glb",13,0,I],"Imm_h":[V+"building-h.glb",6,0,I],"Imm_i":[V+"building-i.glb",7,0,I],"Imm_l":[V+"building-l.glb",7,0,I],"Imm_n":[V+"building-n.glb",9,0,I],
 "Baie":[SF+"Props_Shelf_Tall.fbx",2.5,0,{"neon":"cyan","bas":.44}],"Baie_r":[SF+"Props_Shelf_Tall.fbx",2.5,0,{"neon":"cyan"}],"Caisse":[SF+"Props_Crate.fbx",1.25,0,{"clarte":.5}],"Caisse_l":[SF+"Props_CrateLong.fbx",1.0,0],"Coffre":[SF+"Props_Chest.fbx",.9,0],"Ecran":[SF+"Props_Computer.fbx",1.9,0],"Ecran_p":[SF+"Props_ComputerSmall.fbx",1.5,0],"Capsule":[SF+"Props_Capsule.fbx",1.6,0],"Borne":[SF+"Props_Teleporter_1.fbx",.8,0],"Couronne":[SF+"Props_Teleporter_1.fbx",2.0,0,{"clarte":.3,"eclat":.15}],"Cuve":[SF+"Props_Vessel.fbx",1.5,0],"Colonne":[SF+"Column_3.fbx",4.2,0],"Porte_d":[SF+"Door_Double.fbx",2.5,0,{"clarte":.55}],"Plaque":[SF+"FloorTile_Basic.fbx",.09,0,{"clarte":.24}],"Plaque_b":[SF+"FloorTile_Basic2.fbx",.09,0,{"clarte":.24,"eclat":1.2}],
 "Radar":["cyb/espace/Roof Radar.glb",1.8,0],"Antenne":["cyb/espace/Roof Antenna.glb",2.6,0],"Tuyau":[T+"pipe.glb",3.0,0,{"nuance":[.55,.7,.35]}],"Fut":[T+"container-tall.glb",1.3,0,{"nuance":[.6,.6,.45],"allume":"rose"}],"Barriere":[T+"structure-barrier.glb",1.0,0,{"nuance":[.6,.6,.4],"allume":"rose"}],"Banc":[PR+"Bench.gltf",.55,0,{"matiere":"bois"}],"Console":[T+"table-display.glb",1.1,0,{"nuance":[.55,.7,.45],"allume":"cyan"}]},
"remparts":[mur(-17,-4.9,5),mur(4.9,17,5)],
"dalles":[["Plaque",-2,-9,3,7,2],["Plaque_b",-10,8.6,2,1,2],["Plaque",-10,10.6,9,4,2]],
"objets":[["Porte",0,5,0,1,0],["Tour",-3.35,5,0,1,1.7],["Tour",3.35,5,0,1,1.7],["Tour_basse",-13.4,5,0,1,1.8],["Tour_basse",13.4,5,0,1,1.8],["Antenne",-3.35,5,0,1,0,4.6],["Radar",3.35,5,0,1,0,4.6],
 ["Socle",-6.6,-1.4,0,1.15,.95],["Statue",-8.4,-2.7,38,1,0,.38,82],["Banc",-10.4,-4.6,4,1,.7],
 ["Caisse",-1.5,-6.9,8,1.1,.6],["Caisse",.05,-6.8,-4,1.1,.6],["Caisse_l",1.7,-6.9,3,1.15,.6],["Fut",3.1,-6.8,0,1,.5],
 ["Borne",-6.4,2.4,0,1,.6],["Borne",6.4,2.4,0,1,.6],["Capsule",-10.7,2.9,0,1,.5],["Barriere",9.0,-1.0,60,1,.5],["Fut",10.6,2.6,0,1,.5],["Fut",9.7,2.9,0,1,.5],["Ecran",-4.2,3.0,0,1,.4],
 ["Imm_l",-14.3,-.2,0,1.0,0],["Gratte_c",-14.4,-7.4,0,.8,0],["Imm_h",14.2,-.4,0,1.1,0],["Gratte_a",14.5,-7.8,0,.8,0],["Imm_i",-14.4,10.6,0,1,0],["Imm_h",-14.2,17.4,0,1,0],["Imm_i",14.6,10.2,0,1,0],["Imm_l",14.4,17.2,0,1,0],
 ["Couronne",5.5,15.1,0,1,1.55],["Cuve",3.2,15.9,0,1,.45],["Cuve",7.9,16.0,0,1,.45],["Console",-9.6,16.9,0,1.2,.8]]+
 [["Imm_"+k,x,19.6,0,1,0] for k,x in(("n",-7.6),("h",-1.8),("i",3.0),("n",9.2))],
"neons":[[-11.9,3.98,1.0,-11.6,4.1,2.9,"rose"],[-9.0,3.98,1.5,-6.9,4.1,1.62,"rose"],[-9.0,3.98,1.85,-7.6,4.1,1.97,"rose"],[7.2,3.98,1.4,7.35,4.1,2.7,"violet"],[7.6,3.98,1.4,9.6,4.1,1.52,"violet"],[7.6,3.98,1.8,9.0,4.1,1.92,"violet"],[-17,4.05,2.35,-4.9,4.12,2.45,"cyan"],[4.9,4.05,2.35,17,4.12,2.45,"cyan"],[-1.7,3.05,3.3,1.7,3.12,3.42,"rose"],[-4.6,3.2,3.9,-2.1,3.27,4.0,"violet"],[2.1,3.2,3.9,4.6,3.27,4.0,"violet"]],
"lampes":[[0, 2.2, 3.0, "rose", 272], [-8, 3, 2.6, "cyan", 255], [8, 3, 2.6, "cyan", 255], [-11.4, -6, 3.6, "violet", 442], [11.4, -6, 3.6, "rose", 391], [0, -9.6, 3.5, "bleu", 289], [-9, 9.5, 3.2, "cyan", 323], [-1.5, 13.6, 4, "bleu", 442], [8.8, 12.4, 3.4, "violet", 408], [-8.5, 17, 3, "cyan", 255], [5.5, 15.1, 2.6, "violet", 102], [2, 8.2, 3, "rose", 204]],
"fermetures":{"porte":{"objets":[["Porte_d",0,3.72,0,1,0]]}},"arenes":{},"interieur":False}
# Les rayonnages des archives : ce sont eux qui cachent Naël. Ils sont bas (1,1 m) : la caméra regarde à 45°, un rayonnage haut cacherait aussi le joueur.
# Trois allées de 2,6 m et plus ; les trous entre deux rayonnages sont les abris.  [x, y, nombre côte à côte]
R=[[-9.96,9.4,2],[-3.2,9.4,2],[3.3,9.4,2],[-7.56,13.1,2],[-.8,13.1,2],[-6.0,16.5,1]]
D["baies"]=R
D["bloque"]=[[-15,3.6,-1.15,6.4],[1.15,3.6,15,6.4],[-7.7,-2.4,-5.5,-.4],[-9.9,-3.5,-7.2,-2.0],[-11.3,-5.1,-9.5,-4.2],[-2.3,-7.6,3.7,-6.2],[-7.1,1.8,-5.7,3.0],[5.7,1.8,7.1,3.0],[-4.7,2.5,-3.7,3.4],[8.4,-1.6,9.6,-.4],[9.2,2.1,11.2,3.3],[-11.3,2.4,-10.1,3.4],[4.0,13.7,7.0,16.5],[2.7,15.5,3.7,16.4],[7.4,15.6,8.4,16.5],[-10.8,16.3,-8.4,17.5]]
D["cachettes"]=[[-2.3,-7.6,3.7,-6.2],[-15,3.6,-1.3,6.4],[1.3,3.6,15,6.4],[4.2,13.9,6.8,16.3]]
for x,y,n in R:
    for i in range(n):D["objets"].append(["Baie",x+i*2.08,y,0,1,0])
    b=[x-1.04,y-.42,x+1.04+(n-1)*2.08,y+.42];D["bloque"].append(b);D["cachettes"].append(b)
# La grille de lumière qui ferme le fond de la cour, avec son code
D["laser"]={"x":8.1,"de":6.4,"a":18.2};D["objets"]+=[["Ecran_p",7.4,10.4,-60,1,.4]];D["bloque"]+=[[7.0,10.1,7.8,10.8]]
L=S+'/cinq/zones/zenith/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1)

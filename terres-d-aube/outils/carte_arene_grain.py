# Écrit contenu/zones/arene_grain/carte.json : la salle des poids d'Anselme, à Halle-Grain.
import json,os
S=__import__('os').environ['ATELIER']
O=[]
o=lambda *q:O.append(list(q))
# le long du mur du fond : étagères, sacs, tonneaux
o('Bookcase_2',8.6,6.5,0,1.15,.9);o('Cabinet',4.9,6.5,0,1.1,.7)
o('Shelf_Small_Bottles',6.8,6.8,0,1.3,0,1.7)
for x,y,e,r in((6.7,6.0,1.2,20),(7.5,5.0,1.3,80),(6.2,5.2,1.1,150),(8.4,4.2,1.2,220),(8.3,5.3,1.15,40),(7.3,4.0,1.0,300)):o('Bag',x,y,r,e,.45)
o('Bag',7.4,4.9,130,1.1,0,.55)
for x,y in((-9.2,-3.0),(9.2,-2.9)):o('Barrel',x,y,30,1.1,.55)
o('Barrel_Apples',-8.3,-3.4,0,1.05,.55);o('FarmCrate_Carrot',8.2,-2.6,12,1.1,.6);o('FarmCrate_Apple',8.3,-3.9,-8,1.1,.6);o('Crate_Wooden',-8.3,-5.0,14,1.15,.6)
# le comptoir du maître des poids, à droite de l'entrée
o('Table_Large',5.6,-4.6,0,1,0)
for x in(4.6,5.6,6.6):o('Stool',x,-5.6,0,1,.3)
o('Scroll_1',5.0,-4.5,20,1.2,0,.98);o('Coin_Pile_2',5.9,-4.4,0,1.1,0,.98);o('CandleStick_Triple',6.5,-4.5,0,1,0,.98);o('Book_Stack_1',4.4,-4.7,-12,1.1,0,.98)
o('BookStand',-5.6,-4.8,20,1.1,.45);o('CandleStick_Stand',-3.2,5.9,0,1.15,.3);o('CandleStick_Stand',3.2,5.9,0,1.15,.3)

for y in(-1.4,.4,2.2):o('Bench',-8.6,y,90,1.1,.55);o('Bench',8.6,y,90,1.1,.55)
for x in(-9.3,9.3):o('Barrel',x,3.7,40,1.0,.5)
o('Vase_4',-3.0,-6.0,0,1.1,.35);o('Vase_2',3.0,-6.0,0,1.1,.35)
for x in(-6,6):o('Banner_1',x,6.85,0,1.25,0,5.5)
for x in(-2,2):o('Banner_2',x,6.85,0,1.25,0,5.6)
for x in(-9.4,-2.8,2.8,7.6):o('Torch_Metal',x,6.7,0,1.2,0,2.2)
D={"_lisez-moi":"La salle des poids d'Anselme. Écrite par outils/carte_arene_grain.py, composée par outils/interieur.py.","interieur":True,
"cadre":{"ouest":-14,"est":14,"sud":-11,"nord":15,"points_par_metre":80,"tuiles":[2,2]},
"marche":[[-9.3,-6.7,9.3,6.3],[-1.0,-7.6,1.0,-6.0]],"planchers":[],"herbes_hautes":[],
"sols":[["Floor_WoodDark",-10,-7,-6,7.2],["Floor_WoodDark",6,-7,10,7.2],["Floor_UnevenBrick",-6,-7,6,7.2],["Floor_WoodDark",-1.2,-8.2,1.2,-7]],
"murs":[{"mur":"UnevenBrick","nord":7.2,"ouest":-10,"etages":["##########","F##F##F##F"],"poteaux":2}],
"cotes":[[-10.1,-7,7.2,6],[10.1,-7,7.2,6]],"objets":O,
"montages":[{"quoi":"balance","ou":[0,3.4],"bras":4.2,"hauteur":5.0,"rayon":1.75,"haut":.12,"devant":-.4,"variantes":{"hauts":2.4}},{"quoi":"tapis","ou":[-1.1,-6.9,1.1,2.0],"couleur":"#8e2f3c"},
 {"quoi":"panneau","ou":[-6.3,6.75,.3],"taille":[4.2,2.5]},{"quoi":"tremie","ou":[-8.7,6.0,2.9]},{"quoi":"roue","ou":[-7.4,6.55,1.7],"rayon":.72,"dents":10},{"quoi":"roue","ou":[-6.0,6.55,1.4],"rayon":.58,"dents":10,"tourne":18},{"quoi":"roue","ou":[-4.95,6.55,1.75],"rayon":.44,"dents":10}],
"lampes":[[-3.9,5.4,3.6,.6],[-2.8,6.2,3.0,.9],[2.8,6.2,3.0,.9],[7.6,6.2,3.0,.8],[-5.5,-3,4.5,.7],[5.5,-3,4.5,.7],[0,-2,5,.7],[6.5,-4.7,1.7,.5],[-3.2,5.7,2.0,.5],[3.2,5.7,2.0,.5]],
"jours":[[-9,6.4,4.8,1.4,1.6,.15],[-3,6.4,4.8,1.4,1.6,1.2],[3,6.4,4.8,1.4,1.6,1.2],[9,6.4,4.8,1.4,1.6,.3]],
"ambiances":{"aube":{"ciel":["#b9a8c8",.55],"soleil":["#ffd9a6",1.5,-60,58,6],"fenetres":3.2,"lampes":1,"exposition":.3}},
"arenes":{"ciels":{"aube":{"degrade":[[0,"#2a1c1a"],[1,"#120b10"]],"nuage":"#2a1c1a","nuages":0,"clarte":1}},
 "balance":{"oeil":[0,-15.2,3.6],"vise":[0,3.2,2.35],"angle":56,"calques":["fleau","plateau_g","plateau_d"],"murs":[{"mur":"UnevenBrick","nord":7.2,"ouest":-14,"etages":["##############","##F##F##F##F##","#F##F##F##F##F"],"poteaux":2}],"cotes":[],"sols":[["Floor_WoodDark",-14,-7,-10,7.2],["Floor_WoodDark",10,-7,14,7.2],["Floor_UnevenBrick",-14,-13,14,-7]],"oter":[[-3.0,-6.0],[3.0,-6.0],[5.6,-4.6],[4.6,-5.6],[5.6,-5.6],[6.6,-5.6],[5.0,-4.5],[5.9,-4.4],[6.5,-4.5],[4.4,-4.7],[-5.6,-4.8]],"lampes":[[-4,-2,5,1],[4,-2,5,1],[0,-6,5,1]]},
 "machine":{"oeil":[0,-1.2,2.35],"vise":[0,6.9,2.25],"angle":50,"calques":["bras","roue"],"sans_montages":True,"oter":[[q[1],q[2]] for q in O if q[2]>3 and abs(q[1])<4],"sans_lampes":True,"lampes":[[-3.6,2.6,4.0,1.0],[1.2,2.4,4.2,1.0],[3.4,3.4,3.4,.6]],
  "montages":[{"quoi":"panneau","ou":[-1.0,6.7,.25],"taille":[4.7,4.0]}]+[{"quoi":"planche","ou":[-1.0,6.5,z],"taille":[4.5,.34,.07],"matiere":"planche0"} for z in(3.36,2.84)]+[{"quoi":"planche","ou":[x,6.55,3.3],"taille":[.06,.3,1.05],"matiere":"planche1"} for x in(-3.1,-1.7,-.3,1.1)]+[{"quoi":"fenetre_","ou":[x,6.55,2.32],"taille":[.62,.62]} for x in(-2.4,-1.0,.4)]+[{"quoi":"suspendu","ou":[2.55,6.0,1.0],"rayon":.62,"chaine":1.5,"calque":"bras"},{"quoi":"roue","ou":[-1.0,6.5,1.45],"rayon":.5,"dents":10,"calque":"roue"}]}}}
os.makedirs(S+'/jeu/contenu/zones/arene_grain',exist_ok=True);json.dump(D,open(S+'/jeu/contenu/zones/arene_grain/carte.json','w'),ensure_ascii=False,indent=1);print(len(O),'objets')

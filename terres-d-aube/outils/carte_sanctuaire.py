# Écrit contenu/zones/sanctuaire/carte.json : l'île de l'Aube. Au sud le ponton, au milieu la lice du Tournoi, au nord le Sanctuaire et la Grande Balance.
import json,os,math
S=__import__('os').environ['ATELIER']
P="../oga5/pirate/Models/GLB format/";W="../oga5/watercraft/Models/GLB format/";T="town/Models/GLB format/";A="../oga7/arena/Models/GLB format/";G="../oga7/grave/Models/GLB format/";Q="../oga7/pieces/";C="castle/Models/GLB format/"
H=json.load(open(S+'/jeu/contenu/zones/halle/carte.json'));V=H['vegetation'];BO={"peint":[.525,.8,.8]};PI={"pierre":True}
MER=-.42
rond=lambda cx,cy,r,a:(round(cx+r*math.cos(math.radians(a)),2),round(cy+r*math.sin(math.radians(a)),2))

# --- la lice : un muret rond, ouvert au sud et au nord ; les gradins à l'ouest et à l'est ---
LICE=[]
for a in range(0,360,12):
    if min(abs(a-90),abs(a-270))<20:continue
    x,y=rond(0,0,6.1,a);LICE.append(["Muret",x,y,a+90,1,.62])
for a in(66,114,246,294):x,y=rond(0,0,6.1,a);LICE+=[["Colonne",x,y,0,.62,.45]]
for a in(66,114):x,y=rond(0,0,6.1,a);LICE+=[["Fanion_or" if a==66 else "Fanion_rouge",x,y,0,1,0,2.05]]
GRADINS=[{"nom":f"gradin_{'ouest' if k<0 else 'est'}{i}","de":[k*(7.7+i*.98),-3.9],"a":[k*(7.7+i*.98),3.9],"demi":.5,"hauteur":round(.5+i*.5,2),"gradin":True,"invisible":True} for k in(-1,1) for i in range(3)]
GR=[["Gradin",round(k*(7.7+i*.98),2),round(-3.5+j,2),0,1,0,round(.5*z+.001,3)] for k in(-1,1) for i in range(3) for j in range(8) for z in range(i+1)];LICE+=GR
for k in(-1,1):LICE+=[["Banniere",k*x,4.7,0,1,.3] for x in(7.7,9.0,10.3)]
# --- le Sanctuaire : une couronne de colonnes et huit socles autour de la Grande Balance ---
SX,SY=0,20.4;SANCT=[["Grande_balance",SX,SY,0,1,1.35]]
for a in range(18,170,18):x,y=rond(SX,SY,7.0,a);SANCT.append(["Colonne",x,y,a,1,.5])
for a in(200,340):x,y=rond(SX,SY,7.0,a);SANCT.append(["Colonne_basse",x,y,a*1.7,1,.5])
SOCLES=[rond(SX,SY,4.7,a) for a in(-28,4,34,68,112,146,176,208)]
SANCT+=[["Socle_pierre",x,y,20*i,1,.5] for i,(x,y) in enumerate(SOCLES)]
FEUX=[[-2.5,13.2],[2.5,13.2],[-3.4,25.2],[3.4,25.2],[-5.8,17.2],[5.8,17.2],[-10.6,-1.4]];SANCT+=[["Brasero",x,y,20*i,1.1,.45] for i,(x,y) in enumerate(FEUX[2:6])]
PORTE=[["Colonne",-2.5,11.6,0,1,.5],["Colonne",2.5,11.6,0,1,.5],*[["Linteau",x,11.6,0,1,0,3.55] for x in(-2.4,-1.2,0,1.2,2.4)]]

# --- décors des duels et des défis ---
B=[-9.6,-16.8],[8.0,-14.4],[13.6,-15.0],[-15.8,-15.2],[18.8,-14.6]
def tribune(): # les gradins de l'ouest, refaits plus grands et vus de face : quatre rangs de bois
    return [['Gradin',round(-8.2-i*.98,2),round(-4.5+j,2),0,1,0,round(.62*z+.001,3)] for i in range(4) for j in range(10) for z in range(i+1)]
RITE=[[-2.5,11.6],[2.5,11.6],[2.5,13.2],[-2.5,13.2],[4.6,9.6],[-3.4,9.6],[4.6,11.4],[-4.6,11.4],*[[x,11.6] for x in(-2.4,-1.2,0,1.2,2.4)]]
ARENES={"lice":{"oeil":[-4.4,-10.6,3.7],"vise":[1.5,3.6,.9],"angle":54,"oter":[list(rond(0,0,6.1,a)) for a in range(204,300,12)]+[list(rond(0,0,6.1,a)) for a in(246,294)]+[[-3.2,-7.0],[3.2,-7.0],[-2.0,-10.4],[2.0,-10.4],[-3.6,-9.2]],"vide":[[0,0,5.6]]},
"sautoir":{"oeil":[13.6,-10.6,2.7],"vise":[13.6,-3.6,1.05],"angle":54,"oter":[[12.0,-7.6],[9.4,-6.0],[18.6,-5.6]],"vide":[[13.6,-4,3.4],[13.6,-7,3.4]]},
"tribune":{"oeil":[-.6,.0,3.3],"vise":[-9.4,.0,1.35],"angle":58,"sans_planchers":True,"objets":tribune()+[["Banniere",-11.4,k*6.1,90,1.15,0] for k in(-1,1)],"oter":[[q[1],q[2]] for q in GR if q[1]<0]+[[-7.7,4.7],[-9.0,4.7],[-10.3,4.7],[-10.6,-1.4],[-10.4,5.0],[-15.4,-4.8]]+[list(rond(0,0,6.1,a)) for a in range(108,260,12)]+[list(rond(0,0,6.1,a)) for a in(114,246)],"vide":[[-8,0,6.5]]},
"banquet":{"oeil":[-13.6,-.4,3.1],"vise":[-13.6,8.0,.5],"angle":54,"oter":[[-13.6,3.0],[-13.0,8.0],[-13.6,4.3],[-13.6,1.7]],"lanternes":[[-10.0,6.6],[-17.4,5.6]],"vide":[[-13.6,3,3.6]],"objets":[["Table_Large",-13.6,3.1,0,1.9,0]]},
"rite":{"oeil":[3.2,10.4,3.4],"vise":[-.5,23,1.5],"angle":56,"oter":RITE,"vide":[[0,18,7]]},
"pesee":{"oeil":[3.2,10.4,3.4],"vise":[-.5,23,1.5],"angle":56,"oter":RITE+[[SX,SY]],"vide":[[0,18,7]]}}
D={"_lisez-moi":"Fabriqué par outils/carte_sanctuaire.py. L'île de l'Aube : au sud le ponton, au milieu la lice du Tournoi et ses gradins, à l'ouest le banquet, à l'est le sautoir, au nord le Sanctuaire. Positions en mètres : [est, nord].",
"nom":"Île de l'Aube","sous":"Le Tournoi et le Sanctuaire","cadre":{"ouest":-24,"est":24,"sud":-20,"nord":32,"points_par_metre":80,"tuiles":[2,2]},"marche":{"ouest":-21,"est":21,"sud":-18,"nord":29},
"modeles":{"Cypres":[A+"tree.glb",4.2,0,{"peint":[.5,.9,.8],"feuilles":True}],
 "Gradin":[A+"block.glb",.5,0,PI],"Muret":[A+"border-straight.glb",.66,0,PI],"Socle_pierre":[G+"urn-square.glb",.01,0,PI],"Colonne":[Q+"colonne.glb",3.6,0],"Colonne_basse":[A+"column-damaged.glb",1.3,0,PI],"Statue":[A+"statue.glb",2.6,0,PI],"Trophee":[A+"trophy.glb",.95,0,BO],
 "Linteau":[A+"border-straight.glb",.5,0,PI],"Banniere":[T+"banner-red.glb",3.0,0],"Fanion_rouge":[C+"flag-pennant.glb",1.5,0,BO],"Fanion_or":[C+"flag-pennant.glb",1.5,180,BO],
 "Tente_corail":[Q+"tente_corail.glb",3.0,0],"Tente_or":[Q+"tente_or.glb",3.0,0],"Tente_azur":[Q+"tente_azur.glb",3.0,0],"Tente_blanche":[Q+"tente_blanche.glb",2.7,0],
 "Grande_balance":[Q+"grande_balance.glb",5.3,0],"Brasero":[G+"fire-basket.glb",.5,0,BO],"Autel":[G+"altar-stone.glb",.8,0,PI],
 "Navire":[P+"ship-large.glb",11.0,0,BO],"Barque":[P+"boat-row-large.glb",.95,0,BO],"Voilier":[P+"ship-small.glb",5.6,0,BO],"Voilier_b":[W+"boat-sail-a.glb",4.6,0,BO],
 "Roche_mer":[P+"rocks-b.glb",1.9,0,{"peint":[.5,.35,1.35]}],"Roche_ile":[P+"rocks-a.glb",1.5,0,{"peint":[.5,.35,1.35]}],"Tonneau_port":[P+"barrel.glb",.92,0,BO],"Caisse_port":[P+"crate.glb",.72,0,BO],"Drapeau":[P+"flag-high-pennant.glb",4.0,0,BO],"Etal_rouge":[T+"stall-red.glb",2.7,0]},
"plans_maisons":{},
"disques":[{"ou":[0,0],"rayon":6.3,"sol":"terre"},{"ou":[SX,SY],"rayon":7.8,"sol":"pave"},{"ou":[0,9.0],"rayon":2.4,"sol":"pave"},{"ou":[0,-8.6],"rayon":2.2,"sol":"pave"},{"ou":[-13.6,3.4],"rayon":3.8,"sol":"terre"}],
"chemins":[{"nom":"ponton","largeur":1.3,"points":[[0,-11],[0,-9],[0,-6]]},{"nom":"nord","largeur":1.3,"points":[[0,6],[0,9],[0,14]]},{"nom":"tour_ouest","largeur":1.0,"points":[[-1.4,-8.4],[-7.6,-7.4],[-12.0,-4.4],[-12.6,0],[-11.6,5.6],[-6.6,8.8],[-1.6,9.2]]},{"nom":"tour_est","largeur":1.0,"points":[[1.4,-8.4],[7.6,-7.4],[11.4,-6.6],[12.6,3.0],[10.6,7.2],[6.0,9.0],[1.6,9.2]]},{"nom":"jardin","largeur":.8,"points":[[-11.6,5.6],[-13.4,10.6],[-14.6,15.0]]},{"nom":"sautoir","largeur":1.25,"points":[[9.6,-4.0],[13.4,-4.0],[17.6,-4.0]]},{"nom":"falaise","largeur":.8,"points":[[12.0,5.6],[14.0,10.4],[14.8,15.6]]}],
"ruisseaux":[],
"planchers":[{"nom":"ponton","de":[0,-10.6],"a":[0,-17.4],"demi":1.2,"hauteur":.12},*GRADINS],
"plateaux":[],"fermetures":{},
"cote":{"ile":True,"mer":MER,"pente":.16,"terres":[[[-3.6,-11.6],[0,-11.9],[4.2,-11.6],[9.6,-11.0],[14.8,-10.4],[19.2,-8.0],[21.4,-2.6],[21.0,3.4],[19.6,8.2],[20.0,14.0],[18.4,19.6],[14.6,23.6],[10.4,26.6],[5.4,29.6],[0,30.4],[-5.4,29.6],[-10.4,26.6],[-15.0,23.0],[-19.0,18.6],[-20.2,12.6],[-19.4,7.4],[-21.2,2.0],[-21.0,-4.2],[-18.4,-8.6],[-12.8,-10.8]]]},
"maisons":[],
"objets":[*LICE,*SANCT,*PORTE,
 ["Navire",-9.6,-16.8,90,1,0,MER-.35],["Barque",8.0,-14.4,24,1,0,MER-.12],["Voilier",13.6,-15.0,110,1,0,MER-.25],["Barque",-15.8,-15.2,-50,1,0,MER-.1],["Roche_mer",18.8,-14.6,30,1,0,MER-.5],["Roche_mer",-22.6,-12.6,120,1,0,MER-.5],["Roche_mer",22.4,18.8,200,1.1,0,MER-.5],["Roche_mer",-21.8,22.4,80,1.1,0,MER-.5],["Roche_mer",13.6,28.4,10,1,0,MER-.5],["Roche_mer",-14.4,28.2,60,1,0,MER-.5],
 ["Table_Large",-13.6,3.0,0,1.5,1.5],["Bench",-13.6,1.7,0,1,.75],["Bench",-13.6,4.3,180,1,.75],["Tente_corail",-17.6,-2.6,24,1,1.7],["Tente_or",-18.2,3.2,8,1,1.7],["Tente_azur",-16.8,8.4,-22,1,1.7],["Brasero",-10.6,-1.4,0,1,.4],["Tonneau_port",-16.0,.6,0,1,.45],["Tonneau_port",-15.4,-.1,40,.9,.4],["Caisse_port",-15.6,5.8,20,1,.5],["Bag",-11.0,2.0,30,1,.35],
 ["Tente_blanche",17.8,-.4,-80,1,1.7],["Etal_rouge",17.0,4.4,-70,1,1.2],["Trophee",3.6,8.2,-10,1,.4,.78],["Autel",3.6,8.2,0,1,.7],["Caisse_port",16.8,1.6,14,1,.5],["Tonneau_port",9.4,-6.0,0,1,.4],["Tonneau_port",18.6,-5.6,0,1,.4],
 ["Statue",-3.6,-9.2,0,1,.8],["Statue",3.6,-9.2,0,1,.8],["Bench",-5.6,8.0,14,.85,.75],["Bench",8.8,9.4,-20,.85,.75],["Drapeau",-2.0,-10.4,0,1,.25],["Drapeau",2.0,-10.4,0,1,.25],["Brasero",-2.5,13.2,0,1.1,.45],["Brasero",2.5,13.2,0,1.1,.45],["Vase_2",-4.6,11.4,0,1.3,.4],["Vase_2",4.6,11.4,0,1.3,.4],
 ["Roche_ile",-18.4,13.4,40,1,.9],["Roche_ile",18.2,9.8,160,1,.9]],
"cristaux":[],"remparts":[],"clotures":[],"lanternes":[[-1.6,-14.6,-.1],[1.6,-16.6,-.1],[-3.2,-7.0],[3.2,-7.0],[-10.4,5.0],[10.6,5.2],[-3.4,9.6],[4.6,9.6],[-13.0,8.0],[13.0,8.4],[-15.4,-4.8],[12.0,-7.6]],"champignons":[],
"herbes_hautes":[{"nom":"cypres","ou":[-7.6,14.4],"rayon":2.2},{"nom":"lauriers","ou":[-15.0,17.2],"rayon":2.5},{"nom":"falaise","ou":[15.4,17.8],"rayon":2.5},{"nom":"crique","ou":[-16.4,-7.0],"rayon":1.7}],"massifs":[],"flammes":[[x,y,.95,1.5] for x,y in FEUX],
"degage":[[0,0,9],[-9,0,4.4],[9,0,4.4],[0,-9,4.5],[0,9,4.5],[0,13,4],[SX,SY,9],[-13.6,3,5.2],[-17.4,-2,3],[-17.6,4,3],[-16.6,8,3],[13.4,-3,5.2],[17,1,4],[-7.6,13.4,3.2],[-15,16,3.4],[15.4,16.6,3.4],[-16,-7.4,2.6],[12,6,3]],
"sol":{"herbe":["#8aa84e","#c3c86a"],"grain":.35,"sous_bois":["#9aa860","#b8b878"],"bout":["#b8d070","#ecec9c"],"terre":["#dcbf8c","#f2dcaa"],"pave":"#f3ead8","roche":"#d8cfc0","roche_force":.4},
"teintes":{"_lisez-moi":"Couleur des feuillages, par matière : [décalage de teinte, saturation, clarté]. Les arbres ronds sont des oliviers, les buissons des lauriers-roses.","Leaves_Palme":[-.09,.95,1.5],"Leaves_NormalTree":[.05,.4,3.2],"Leaves_Pine":[0,.8,2.1],"Leaves_TwistedTree":[.02,.9,1.7],"Grass":[-.04,.75,2.2],"Flowers":[0,1.1,1.5],"Vine":[0,1,1.4],"Leaves":[.0,.8,2.2]},
"vegetation":{**V,"graine":71,"isoles":[["Cypres",-6.0,-8.6,1],["Cypres",6.0,-8.6,1],["Cypres",-5.2,12.6,1],["Cypres",5.2,12.6,1],["Cypres",-9.0,17.4,1.1],["Cypres",9.0,17.4,1.1],["Cypres",-9.8,21.8,1.15],["Cypres",9.8,21.8,1.15],["Cypres",-8.0,26.0,1.1],["Cypres",8.0,26.0,1.1]],
 "sapins":{**V["sapins"],"nombre":0},"arbres":{**V["arbres"],"nombre":26,"echelle":[.55,.8],"ecart_chemin":1.8,"ecart_entre":2.8},"rochers":{**V["rochers"],"nombre":20},"buissons":{**V["buissons"],"nombre":110},"fleurs":{**V["fleurs"],"nombre":320},"cailloux":{**V["cailloux"],"nombre":160},"herbe":{**V["herbe"],"densite":3.2}},
"arenes":{**ARENES,"_lisez-moi":"Décors des duels, photographiés par outils/arene.py.","ciels":{"aube":{"degrade":[[0,"#ffe6b4"],[.07,"#ffd2a0"],[.22,"#bcd8f0"],[.6,"#5a9edc"]],"nuage":"#fff4e2","nuages":.8,"clarte":1},"nuit":{"degrade":[[0,"#6f86d0"],[.06,"#4660b4"],[.22,"#26408c"],[.6,"#121f55"]],"nuage":"#6a80cc","nuages":.55,"clarte":1.0}}},
"eau_calme":.7,
"ambiances":{"nuit":{"ciel":["#5b83f0",.6],"soleil":["#9fbcff",1.7,236,48,3],"lampes":1.0,"feuilles":.03,"fenetres":9,"cristaux":1.0,"exposition":.4},"aube":{"ciel":["#bcd8ff",1.15],"soleil":["#ffd9a4",4.5,-40,40,1.5],"lampes":.05,"feuilles":.13,"fenetres":.4,"cristaux":1.0,"exposition":0}}}
D["modeles"]["Socle_pierre"]=[A+"column-damaged.glb",.8,0,PI]
json.dump({"socles":[list(s) for s in SOCLES]},open(S+'/rendu/socles.json','w'))
L=S+'/jeu/contenu/zones/sanctuaire/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1)

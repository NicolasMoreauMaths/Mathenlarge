# Le voyage vers Givrepic (chapitre 4, côté Céleste). L'ancien sentier du premier jeu est sous une avalanche : on monte par la télébenne de la Compagnie des Cimes,
# et l'on redescend en luge de l'autre côté du col. Deux lieux neufs, qui ne reprennent aucune carte du premier jeu :
#  « cimes4 » : la gare d'en bas, le ravin, le relais du Pas-du-Vent sur son éperon, un second ravin, le col ;
#  « piste4 » : la piste de luge, du col jusqu'à la porte de Givrepic (un lieu tout en hauteur : on descend vers le bas de l'écran).
# Fabrique jeu/contenu/zones/<lieu>/carte.json (pour atelier/decor.py) et essai5/contenu/voyages/<lieu>.json (les points du voyage).   python carte_cimes.py
import json,os,math,random
S='/atelier';t=open(S+'/cinq/carte_vive.py').read();exec(t[:t.index('\ng=random.Random(11)')])
G5=json.load(open(S+'/jeu/contenu/zones/givrepic5/carte.json'));g=random.Random(23)
HO="holiday/Models/GLB format/";SU="../qt/og/survival-kit/z/Models/GLB format/";BOIS={'nuance':[.52,.9,.8]}
MOD.update({k:G5['modeles'][k] for k in('Luge','Luge_p','Cabane','Tas_neige','Muret_neige','Rocs','Lanterne_n','Barriere','Banc_n','Drapeau','Bonhomme','Poteau','Mur','Porte','Tour','Fanion_rouge','Fanion_vert','Drapeau_l')})
MOD.update({"Rocs_m":[HO+"rocks-medium.glb",.6,0],"Rocs_p":[HO+"rocks-small.glb",.35,0],"Neige_plate":[HO+"snow-flat-large.glb",.14,0],"Tente":[SU+"tent-canvas.glb",2.0,0],"Auvent":[SU+"structure-canvas.glb",2.5,0],"Etabli":[SU+"workbench.glb",.95,0,BOIS],
 "Feu":[SU+"campfire-pit.glb",.32,0],"Couchage":[SU+"bedroll-packed.glb",.4,0],"Seau":[SU+"bucket.glb",.42,0,BOIS],"Planches_t":[SU+"resource-planks.glb",.35,0,BOIS],"Buches":[SU+"resource-wood.glb",.4,0,BOIS],"Coffre":[SU+"chest.glb",.6,0,BOIS],
 "Cloture":[SU+"fence.glb",.9,0,BOIS],"Vigie":[P+"tower-watch.glb",4.2,0,BO],"Sapin_n":[HO+"tree-snow-a.glb",3.4,0],"Sapin_n2":[HO+"tree-snow-b.glb",2.8,0]})
BRUN="#6b4a2e";CLAIR="#c9a66e";ROUGE="#a8321c"
def neuf(nom,sous,lisez,cadre,marche):
    D=base(nom,sous,lisez,cadre,marche)
    for k in("neige","sol","teintes"):D[k]=G5[k]
    D["ambiances"]={"aube":{"ciel":["#a9c6f8",1.05],"soleil":["#ffe6c8",3.4,-40,38,1.5],"lampes":.5,"feuilles":.06,"fenetres":1.6,"cristaux":1.0,"exposition":-.25}};D["panneaux"]=[];return D
def T_(D,n,x,y,r=0,e=1,ra=.4,z=None):D["objets"].append([n,round(x,2),round(y,2),r,e,ra]+([z] if z is not None else []))
def planche(D,x,y,l=2.0,h=1.0,z=.75,c=CLAIR): # une planche sur deux piquets, face au sud
    D["panneaux"]+=[[x-l/2,y+.02,z,x+l/2,y+.09,z+h,c],[x-l/2+.12,y+.09,0,x-l/2+.24,y+.2,z+h+.1,BRUN],[x+l/2-.24,y+.09,0,x+l/2-.12,y+.2,z+h+.1,BRUN]]
def portique(D,x,y,haut=3.1,demi=1.45): # deux poteaux de part et d'autre du câble, une traverse, le galet
    for s in(-1,1):D["panneaux"].append([x-.13,y+s*demi-.13,0,x+.13,y+s*demi+.13,haut+.25,BRUN]);D["panneaux"].append([x-.1,y+s*demi-.1,haut+.25,x+.1,y+s*demi+.1,haut+.33,"#eef4ff"])
    D["panneaux"]+=[[x-.11,y-demi-.3,haut,x+.11,y+demi+.3,haut+.2,BRUN],[x-.2,y-.18,haut-.32,x+.2,y+.18,haut,"#4a4f5e"]]
    D["degage"].append([x,y,2.2])
# =====================================================================================================  cimes4
D=neuf("La télébenne des Cimes","Compagnie des Cimes","La montée vers Givrepic : la gare d'en bas, le ravin, le relais du Pas-du-Vent, le col. L'ancien sentier est sous l'avalanche. Fabriqué par outils/carte_cimes.py. Positions en mètres : [est, nord] ; on marche à la hauteur 0, le fond du ravin est à −12.",
  {"ouest":-36,"est":36,"sud":-22,"nord":21,"points_par_metre":80,"tuiles":[3,1]},{"ouest":-35,"est":35,"sud":-20,"nord":14})
GARE=[-19.0,-8.0];RELAIS=[0.0,-3.4];COL=[19.4,1.2];HC=3.1 # les trois portiques, la hauteur du câble
T1=[[-60,-60],[-9.5,-60],[-10.4,-22],[-11.6,-16],[-13.2,-11.5],[-14.8,-7.4],[-14.6,-3.4],[-15.6,.6],[-18.4,4.4],[-22,7.2],[-28,8.6],[-36,9.2],[-60,9.4]]
T2=[[-3.4,-9.4],[.4,-10.2],[3.6,-8.6],[4.6,-4.6],[4.2,-.4],[3.4,4],[4.4,9],[5.2,60],[-8.6,60],[-6.6,9],[-4.6,4],[-4.9,-1],[-5.0,-5.6]]
T3=[[14.6,-7.6],[20,-9.4],[28,-9.0],[60,-9.6],[60,60],[11.6,60],[11.0,12],[12.6,6.2],[14.6,2.6],[14.9,-2.6]]
D["cote"]={"mer":-14.5,"pente":.3,"falaise":12,"sans_sable":True,"terres":[T1,T2,T3]}
D["plateaux"]=[{"nom":"mont_o","hauteur":5.2,"points":[[-60,60],[-60,11.2],[-36,11.0],[-28,10.6],[-22,9.6],[-17,8.6],[-14,12],[-12.6,60]]},{"nom":"mont_o2","hauteur":3.4,"points":[[-60,60],[-60,14.6],[-30,14.2],[-20,13.6],[-16,60]]},
 {"nom":"arete","hauteur":4.6,"points":[[-9,60],[-7.2,10.4],[-5.2,6.2],[-1,5.0],[3.2,6.4],[4.8,10.6],[5.6,60]]},{"nom":"mont_e","hauteur":5.0,"points":[[11,60],[10.6,14.6],[13,12.4],[18,11.4],[24,12.6],[26,60]]},
 {"nom":"mont_s","hauteur":3.8,"points":[[60,-60],[60,-6.4],[36,-6.2],[30,-6.6],[24,-7.6],[21,-9.8],[22,-60]]},{"nom":"butte_g","hauteur":3.0,"points":[[-60,-60],[-60,-16.4],[-36,-16.6],[-30.6,-17.4],[-29.4,-60]]}]
D["chemins"]=[{"nom":"route","largeur":1.3,"points":[[-25.4,-30],[-25.2,-21],[-24.6,-15.6],[-23.0,-11.2],[-21.2,-9.0]]},{"nom":"sentier","largeur":.8,"points":[[-23.0,-11.2],[-27.6,-6.4],[-31.6,-1.6],[-34.2,3.6]]},
 {"nom":"relais","largeur":.8,"points":[[-.8,-4.6],[-1.6,-1.2],[-1.0,1.8]]},{"nom":"col","largeur":1.2,"points":[[20.6,1.0],[24.2,2.2],[27.6,4.6],[29.2,8.2],[29.6,13],[29.4,26]]}]
D["planchers"]=[{"nom":"quai_gare","borde":True,"de":[-21.6,-8.7],"a":[-16.4,-7.3],"demi":1.5,"hauteur":.22,"cotes":[]},{"nom":"quai_relais","borde":True,"de":[-1.9,-3.9],"a":[1.9,-2.9],"demi":1.35,"hauteur":.22,"cotes":[]},{"nom":"quai_col","borde":True,"de":[17.2,.6],"a":[21.8,1.8],"demi":1.5,"hauteur":.22,"cotes":[]}]
D["disques"]=[{"ou":[-23.4,-10.4],"rayon":2.6,"sol":"pave"},{"ou":[25.6,3.4],"rayon":2.4,"sol":"pave"}]
for q in(GARE,RELAIS,COL):portique(D,q[0],q[1],HC)
# ---- la gare d'en bas : la cabane de la Compagnie, la file, le charbon du refuge, le sentier fermé ----
for q in(("Cabane",-26.6,-5.6,160,.82,2.3),("Lanterne_n",-21.9,-6.2,0,1.5,.2),("Lanterne_n",-16.3,-10.0,0,1.5,.2),("Banc_n",-25.6,-12.4,20,1,.6),("Barriere",-22.9,-13.3,0,1,.3),("Barriere",-21.4,-13.3,0,1,.3),("Barriere",-19.9,-13.3,0,1,.3),
 ("Bag",-17.5,-11.1,0,1.15,.3),("Bag",-16.9,-11.6,40,1.1,.3),("Bag",-17.9,-11.9,80,1.2,.3),("Bag",-17.1,-12.3,10,1.05,.3),("Bag",-16.3,-11.0,70,1.1,.3),("Bag",-16.6,-12.1,130,1.15,.3),("Caisse",-15.9,-12.7,15,1.1,.5),("Tonneau",-18.9,-12.6,0,1,.45),
 ("Tas_neige",-29.4,-10.6,0,2.4,.9),("Tas_neige",-14.9,-13.6,0,1.8,.6),("Luge_p",-28.4,-12.6,30,1.3,.5),("Poteau",-23.9,-8.0,-20,1,.2),("Drapeau",-24.0,-4.4,0,1,.2),("Seau",-20.9,-10.2,0,1,.2),
 # le vieux sentier : barré, puis enseveli
 ("Cloture",-32.2,-1.9,40,1.2,.5),("Cloture",-31.2,-.9,40,1.2,.5),("Muret_neige",-33.6,3.0,30,3.4,1.4),("Tas_neige",-34.8,5.0,0,4.2,1.6),("Tas_neige",-32.0,5.2,0,3.6,1.4),("Rocs",-33.4,6.6,0,1.6,1.2),("Rocs_m",-30.6,3.6,40,1.5,.6),("Pine_3",-31.4,6.6,60,.7,.5,-1.2),("Rocs_m",-35.2,1.4,0,1.4,.6)):T_(D,*q)
planche(D,-23.4,-6.4,3.2,.85,1.5);planche(D,-31.0,-2.9,2.0,.9,.8);planche(D,-19.0,-5.9,1.9,.6,2.2)
D["enseignes"]+=[["TÉLÉBENNE",-23.4,-6.44,2.02,.3,"#3a2a1c",0,0],["Compagnie des Cimes",-23.4,-6.44,1.68,.19,"#8a5a1c",0,0],["SENTIER FERMÉ",-31.0,-2.94,1.36,.2,ROUGE,0,0],["avalanche",-31.0,-2.94,1.04,.2,"#3a2a1c",0,0],["GARE D'EN BAS",-19.0,-5.94,2.5,.2,"#3a2a1c",0,0]]
# ---- le relais du Pas-du-Vent : la tente de la bâchière, l'établi, le feu, la vigie ----
for q in(("Tente",-2.6,1.6,200,1.15,1.2),("Auvent",1.6,2.3,180,.9,1.1),("Etabli",1.6,2.3,180,1.1,.7),("Feu",-.2,-.2,0,1.5,.5),("Buches",-1.9,-.6,30,1.2,.4),("Couchage",2.6,.4,60,1.2,.3),("Coffre",-3.2,-1.6,100,1,.4),("Planches_t",2.9,-1.4,20,1.3,.5),
 ("Lanterne_n",2.3,-5.2,0,1.5,.2),("Lanterne_n",-2.9,-5.6,0,1.5,.2),("Tas_neige",-3.6,3.6,0,2.0,.7),("Rocs_m",3.2,-7.4,0,1.3,.5),("Drapeau_l",3.4,-2.2,0,1,.2),("Tonneau",-3.9,-3.9,0,1,.45)):T_(D,*q)
planche(D,0,-1.4,2.3,.6,2.2);D["enseignes"]+=[["LE PAS-DU-VENT",0,-1.44,2.5,.19,"#3a2a1c",0,0]]
D["drapeaux"]=[[[-2.6,2.2,2.1],[1.6,3.0,2.5],.4,["#c7412e","#e9e4d6","#3f6fb0"]],[[1.6,3.0,2.5],[3.4,-2.2,2.6],.4,["#3f6fb0","#e9e4d6","#c7412e"]]]
# ---- le col : l'abri du haut, les luges, le départ de la piste ----
for q in(("Cabane",24.0,7.6,200,.78,2.2),("Drapeau",15.9,6.4,0,1.2,.2),("Rocs",14.9,8.2,30,1.3,1.0),("Luge",26.6,1.2,80,1.5,.6),("Luge",27.6,1.5,95,1.5,.6),("Luge_p",28.5,2.2,60,1.4,.5),("Luge",23.2,-2.9,10,1.5,.6),("Lanterne_n",22.3,2.9,0,1.5,.2),("Lanterne_n",17.0,-1.4,0,1.5,.2),
 ("Banc_n",21.9,5.2,-10,1,.6),("Bonhomme",27.9,6.4,200,1,.5),("Tas_neige",19.6,8.6,0,2.6,.9),("Tas_neige",31.2,2.4,0,2.2,.8),("Rocs",32.6,-3.2,0,1.5,1.1),("Rocs_m",15.6,-5.6,20,1.3,.5),("Fanion_rouge",27.6,10.4,0,1.1,.2),("Fanion_rouge",31.4,10.4,0,1.1,.2),
 ("Barriere",30.6,-.6,0,1,.3),("Barriere",32.1,-.6,0,1,.3),("Poteau",25.0,-.4,20,1,.2)):T_(D,*q)
planche(D,29.5,12.4,2.6,.8,1.7);planche(D,19.4,3.4,1.5,.6,2.2);D["enseignes"]+=[["PISTE DE LUGE",29.5,12.36,2.2,.26,"#3a2a1c",0,0],["Givrepic : 300 m plus bas",29.5,12.36,1.88,.17,"#8a5a1c",0,0],["LE COL",19.4,3.36,2.5,.2,"#3a2a1c",0,0]]
# ---- au fond des ravins, et loin en bas : des sapins que l'on voit de haut, des rochers ----
for x,y,e in((-9.6,-6.4,1.1),(-8.2,-12.6,1.3),(-11.2,-1.0,1.0),(-7.4,-17.6,1.2),(-9.9,3.6,.9),(8.2,-2.4,1.1),(9.6,-9.6,1.2),(7.6,-15.4,1.3),(9.4,4.4,.9),(1.2,-15.6,1.2),(-3.6,-18.4,1.3),(13.2,-13.6,1.1),(4.4,-19.4,1.2),(17.6,-16.4,1.2),(-6,-13.2,.9)):
    T_(D,g.choice(("Pine_1","Pine_2","Pine_3","Pine_4")),x,y,g.uniform(0,360),e*.8,0,-12)
for x,y,e in((-8.6,-9.4,1.6),(-10.2,-15,1.4),(8.6,-6.4,1.7),(9.2,-12.4,1.3),(-1.4,-13.4,1.5),(12.2,-17.4,1.6),(-7.2,-.6,1.2),(8.0,1.2,1.2)):T_(D,g.choice(("Rocs","Rocs_m")),x,y,g.uniform(0,360),e,0,-12)
for q in([-21.9,-6.2],[-16.3,-10.0],[2.3,-5.2],[-2.9,-5.6],[22.3,2.9],[17.0,-1.4],[-.2,-.2]):D["lanternes"].append(q)
D["degage"]+=[[-23.4,-10.4,5.2],[-19,-8,4.6],[-17,-11.8,2.6],[0,-3,5.6],[-1,1,4.2],[19.4,1.2,4.8],[25.6,3.4,5.2],[29.4,10,3.4],[-31,-1,3.2],[-26.6,-5.6,3.4],[24,7.6,3.2],[-17.4,-14.6,4.6],[-24.8,-17,3.6],[-21,-13.6,3.2],[27.4,1.4,3.6],[22,-2.6,3.4],[30.6,-1,2.6]]
D["vegetation"]={**G5["vegetation"],"graine":57,"sapins":{**G5["vegetation"]["sapins"],"nombre":80,"ecart_chemin":3.0,"recul":6.5},"rochers":{**G5["vegetation"]["rochers"],"nombre":26},
 "isoles":[["Pine_2",-31.6,-13.4,.9],["Pine_1",-33.4,-8.2,.8],["Pine_4",-13.0,-18.4,.7],["Pine_5",29.6,-4.4,.8],["Pine_2",33.4,6.4,.85],["Pine_1",16.6,9.6,.7]]}
os.makedirs(S+'/jeu/contenu/zones/cimes4',exist_ok=True);json.dump(D,open(S+'/jeu/contenu/zones/cimes4/carte.json','w'),ensure_ascii=False,indent=1)
V={"_lisez-moi":"La télébenne des Cimes : les points du voyage (outils/carte_cimes.py). Mètres : [est, nord, hauteur].","fond":-12,"cable":HC,
 "gare":{"ou":GARE,"quai":[-20.6,-9.3],"chef":[-22.2,-10.6],"sacs":[-17.1,-11.7],"file":[[-22.6,-12.2],[-21.4,-12.4],[-20.2,-12.2],[-23.8,-12.0]],"arrivee":[-25.0,-17.6],"sentier":[-30.2,-3.6],"vue":[-20.6,-9.0]},
 "relais":{"ou":RELAIS,"quai":[-1.0,-5.0],"bachiere":[.6,1.2],"etabli":[1.6,1.3],"feu":[-.2,-.2],"tambour":[3.0,-3.9],"pia":[-.9,2.0]},
 "col":{"ou":COL,"quai":[20.6,-.2],"pisteuse":[27.0,3.4],"luges":[26.9,2.6],"depart":[29.4,11.6],"vue":[24,4]},
 "ravins":[[-14.6,-4.9],[4.4,14.8]],"autres":[[.32,0],[.74,1]]}
json.dump(V,open(S+'/essai5/contenu/voyages/cimes4.json','w'),ensure_ascii=False,indent=1);print('cimes4',len(D["objets"]),'objets')
# =====================================================================================================  piste4
SUD,NORD=-72,62
D=neuf("La piste de Givrepic","La grande descente","La piste de luge, du col (au nord) à la porte de Givrepic (au sud). Fabriqué par outils/carte_cimes.py. Positions en mètres : [est, nord].",
  {"ouest":-13,"est":13,"sud":SUD,"nord":NORD,"points_par_metre":80,"tuiles":[1,3]},{"ouest":-11,"est":11,"sud":SUD+2.5,"nord":NORD-4})
D["cote"]={"sec":True,"mer":-40,"pente":0};D["sol"]={**G5["sol"],"terre":["#bcd0ee","#dde8f8"]}
axe=lambda y:2.6*math.sin((y-10)/15.5)+.9*math.sin(y/6.3+1) # le milieu de la piste, à la hauteur y
DEMI=4.3 # demi-largeur de la piste damée
D["chemins"]=[{"nom":"piste","largeur":DEMI,"points":[[round(axe(y),2),y] for y in range(NORD+6,SUD-8,-4)]}]
bord=lambda s,ecart:[[round(axe(y)+s*(DEMI+ecart+.5*math.sin(y/3.1+s)),2),y] for y in range(SUD-12,NORD+14,3)]
D["plateaux"]=[{"nom":"talus_o","hauteur":4.4,"points":[[-60,SUD-12]]+bord(-1,3.2)+[[-60,NORD+14]]},{"nom":"talus_e","hauteur":4.4,"points":[[60,NORD+14]]+bord(1,3.2)[::-1]+[[60,SUD-12]]}]
# les rangées de portes : trois tronçons de quatre rangées ; entre deux tronçons, un replat où la luge s'arrête
RANGS=[[45,37,29,21],[5,-3,-11,-19],[-35,-43,-51,-59]];REPLATS=[55,13,-27];FIN=-66;ARRET=-63 # FIN : le pied du mur de Givrepic ; ARRET : là où la luge s'arrête, bien en vue devant le mur
for y in(55.5,13.5,-26.5):
    x=axe(y);planche(D,x-DEMI-1.2,y+.6,2.2,1.0,.9);T_(D,"Lanterne_n",x+DEMI+.9,y+.4,0,1.5,.2);D["lanternes"].append([round(x+DEMI+.9,2),y+.4]);T_(D,"Barriere",x+DEMI+.7,y-1.2,90,1,.3)
# le départ, sous le col
x=axe(57);T_(D,"Cabane",x-8.2,58.2,150,.7,2.0);T_(D,"Luge",x+6.2,57.6,70,1.5,.6);T_(D,"Luge_p",x+6.9,56.2,100,1.4,.5);T_(D,"Fanion_rouge",x-DEMI-.3,52.5,0,1.1,.2);T_(D,"Fanion_rouge",x+DEMI+.3,52.5,0,1.1,.2);T_(D,"Tas_neige",x+7.4,59.4,0,2.4,.9)
# le long de la piste : barrières dans les virages, tas de neige, bonshommes, rochers
for y in range(NORD-12,SUD+10,-6):
    s=g.choice((-1,1));x=axe(y)+s*(DEMI+g.uniform(.7,1.3));q=g.random()
    if any(abs(y-r)<3 for r in REPLATS):continue
    T_(D,"Tas_neige" if q<.4 else "Rocs_m" if q<.6 else "Barriere" if q<.85 else "Bonhomme",x,y,90 if .6<=q<.85 else g.uniform(0,360),g.uniform(1.2,2.0) if q<.4 else 1.1 if q<.6 else 1,.4)
# l'arrivée : le mur de Givrepic, sa porte, la file des luges qui remontent
xf=axe(FIN);D["remparts"]=[{"de":[xf-3.4,SUD+2.6],"a":[-16,SUD+2.6],"modele":"Mur","demi":.75},{"de":[16,SUD+2.6],"a":[xf+3.4,SUD+2.6],"modele":"Mur","demi":.75}]
for q in(("Porte",xf,SUD+2.6,0,1,0),("Fanion_vert",xf-4.6,FIN+2.4,0,1.2,.2),("Fanion_vert",xf+4.6,FIN+2.4,0,1.2,.2),("Lanterne_n",xf-3.0,SUD+4.0,0,1.5,.2),("Lanterne_n",xf+3.0,SUD+4.0,0,1.5,.2),("Luge",xf+6.4,FIN+.6,20,1.5,.6),("Luge",xf+7.2,FIN-.6,35,1.5,.6),
 ("Luge_p",xf+6.0,FIN-1.6,80,1.4,.5),("Barriere",xf-6.4,FIN-.4,0,1,.3),("Barriere",xf-7.9,FIN-.4,0,1,.3),("Bonhomme",xf-7.2,FIN+1.6,160,1,.5),("Tas_neige",xf+8.6,FIN+2.6,0,2.4,.9)):T_(D,*q)
planche(D,xf-6.6,FIN-1.6,2.4,.8,1.6);D["enseignes"]+=[["ARRIVÉE",xf-6.6,FIN-1.64,2.1,.28,"#3a2a1c",0,0],["Givrepic",xf-6.6,FIN-1.64,1.78,.19,"#8a5a1c",0,0]]
D["disques"]=[{"ou":[xf,FIN-1.6],"rayon":3.6,"sol":"pave"}]
D["lanternes"]+=[[xf-3.0,SUD+4.0],[xf+3.0,SUD+4.0]]
D["degage"]+=[[axe(y),y,DEMI+1.4] for y in range(SUD,NORD+2,5)]
D["vegetation"]={**G5["vegetation"],"graine":77,"sapins":{**G5["vegetation"]["sapins"],"nombre":130,"ecart_chemin":DEMI+1.2,"recul":4.5},"rochers":{**G5["vegetation"]["rochers"],"nombre":22,"ecart_chemin":DEMI+.8},"isoles":[]}
os.makedirs(S+'/jeu/contenu/zones/piste4',exist_ok=True);json.dump(D,open(S+'/jeu/contenu/zones/piste4/carte.json','w'),ensure_ascii=False,indent=1)
V={"_lisez-moi":"La piste de luge : les points du voyage (outils/carte_cimes.py). axe : le milieu de la piste tous les mètres, [nord, est]. rangs : la hauteur (nord) des rangées de portes, par tronçon. replats : où la luge s'arrête avant chaque tronçon.",
 "nord":NORD,"sud":SUD,"demi":DEMI,"axe":[[y,round(axe(y),2)] for y in range(NORD,SUD-1,-1)],"rangs":RANGS,"replats":REPLATS,"fin":ARRET,"depart":56,"porte":[round(xf,2),SUD+3.6],"panneaux":[[round(axe(y)-DEMI-1.2,2),y+.6] for y in(55.5,13.5,-26.5)],"couloirs":[-2.7,0,2.7]}
json.dump(V,open(S+'/essai5/contenu/voyages/piste4.json','w'),ensure_ascii=False,indent=1);print('piste4',len(D["objets"]),'objets')

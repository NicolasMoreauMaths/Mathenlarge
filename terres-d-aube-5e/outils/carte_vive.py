# La Vive : la rivière entre Bourg-Aurore et Halle-Grain, soixante ans après le premier jeu. L'ancienne route 1 est fermée (on y pose le chemin de fer de Vesper) : on voyage sur l'eau.
# Deux lieux neufs, qui ne reprennent aucune carte du premier jeu : « vive3 » (l'embarcadère, le vieux pont, le moulin, l'entrée de l'écluse) et « echasses3 » (l'écluse, les deux bras, le village sur pilotis).
# Fabrique contenu/zones/<lieu>/carte.json (pour atelier/decor.py) et essai5/contenu/voyages/<lieu>.json (le lit de la rivière, pour le radeau).
import json,os,math,random
S='/atelier';H=json.load(open(S+'/jeu/contenu/zones/halle/carte.json'));V=H['vegetation']
T="town/Models/GLB format/";C="castle/Models/GLB format/";P="../oga5/pirate/Models/GLB format/";W="../oga5/watercraft/Models/GLB format/";R="../qt/og/train-kit/z/Models/GLB format/";F="../qt/og/factory-kit/z/Models/GLB format/"
BO={'peint':[.525,.8,.8]};PI={'peint':[.5,.35,1.35]}
MOD={"Pilier":[T+"pillar-stone.glb",2.4,0],"Etal":[T+"stall-green.glb",2.7,0],"Fanion":[T+"banner-red.glb",2.6,0],"Charrette":[T+"cart-high.glb",1.5,0],"Roche_eau":[P+"rocks-b.glb",1.5,0,PI],"Roche_plate":[P+"rocks-a.glb",1.0,0,PI],"Roche_c":[P+"rocks-c.glb",1.2,0,PI],
 "Barque":[P+"boat-row-small.glb",.62,0,BO],"Barque_l":[P+"boat-row-large.glb",.8,0,BO],"Tonneau":[P+"barrel.glb",.92,0,BO],"Caisse":[P+"crate.glb",.72,0,BO],"Rame":[P+"tool-paddle.glb",.12,0,BO],"Bouee":[W+"buoy.glb",1.15,0],"Bouee_f":[W+"buoy-flag.glb",1.7,0],
 "Pile_pont":[C+"bridge-straight-pillar.glb",2.3,0,{"pierre":True}],"Tablier_pont":[C+"bridge-straight.glb",.5,0,{"pierre":True}],"Rail":[R+"railroad-straight.glb",.22,0],"Wagon_bois":[R+"train-carriage-lumber.glb",1.7,0],"Wagon_plat":[R+"train-carriage-flatbed.glb",1.0,0],
 "Grue":[F+"crane.glb",6.2,0,{'nuance':[.46,.75,.62]}],"Colis":[F+"box-large.glb",.75,0,{'nuance':[.5,.7,.72]}],"Plateforme":[P+"structure-platform.glb",1.3,0,BO],"Quai_pilotis":[P+"structure-platform-dock.glb",1.3,0,BO],"Cabane":[P+"structure.glb",2.5,0,BO],"Toit_cabane":[P+"structure-roof.glb",2.3,0,BO],
 "Planches":[P+"platform-planks.glb",.3,0,BO],"Peniche":[W+"boat-house-c.glb",2.6,0],"Bateau_peche":[W+"boat-fishing-small.glb",2.3,0],"Tour_guet":[P+"tower-watch.glb",3.6,0,BO]}
def base(nom,sous,lisez,cadre,marche):
    return {"_lisez-moi":lisez,"nom":nom,"sous":sous,"cadre":cadre,"marche":marche,"modeles":MOD,"plans_maisons":{},"disques":[],"chemins":[],"ruisseaux":[],"planchers":[],"passages":[],"plateaux":[],"maisons":[],"objets":[],"cristaux":[],"remparts":[],"clotures":[],"lanternes":[],"champignons":[],"herbes_hautes":[],"massifs":[],"degage":[],"rails":[],"enseignes":[],
     "sol":{"herbe":["#5f9c3e","#a3c552"],"grain":.35,"sous_bois":["#5f7a40","#86a052"],"bout":["#8fcf6a","#d6e88a"],"terre":["#b89a6c","#dcc59a"],"pave":"#d6cfc0","roche":"#9a9aa6","roche_force":.4},
     "teintes":{"Leaves_NormalTree":[.0,.95,1.9],"Leaves_Pine":[.02,.8,1.8],"Leaves_TwistedTree":[.2,.75,1.7],"Grass":[-.01,.85,1.9],"Flowers":[0,1.1,1.5],"Vine":[.02,.8,2.0],"Leaves":[.01,.9,2.1]},
     "arenes":{},"eau_calme":.45,"ambiances":{"aube":{"ciel":["#bcd2fa",1.25],"soleil":["#ffe2bc",4.2,-38,40,1.5],"lampes":.1,"feuilles":.13,"fenetres":.35,"cristaux":1.0,"exposition":0}}}
def lisse(Pts,n=6): # la même courbe que decor.py, avec la demi-largeur
    Q=[Pts[0]]+Pts+[Pts[-1]];o=[]
    for i in range(1,len(Q)-2):
        p=Q[i-1:i+3]
        for k in range(n):
            t=k/n;o.append([.5*((2*p[1][j])+(p[2][j]-p[0][j])*t+(2*p[0][j]-5*p[1][j]+4*p[2][j]-p[3][j])*t*t+(3*p[1][j]-p[0][j]-3*p[2][j]+p[3][j])*t**3) for j in range(len(p[1]))])
    return o+[list(Pts[-1])]
def rives(Pts): # le contour d'un bras : la rive gauche, puis la rive droite à rebours
    L=lisse(Pts,4);G,D_=[],[]
    for i,(x,y,d,*_) in enumerate(L):
        a,b=L[max(0,i-1)],L[min(len(L)-1,i+1)];tx,ty=b[0]-a[0],b[1]-a[1];l=math.hypot(tx,ty) or 1;nx,ny=-ty/l,tx/l;G.append([round(x+nx*d,2),round(y+ny*d,2)]);D_.append([round(x-nx*d,2),round(y-ny*d,2)])
    return G+D_[::-1]
def ecrire(lieu,D,bras,voyage):
    D["cote"]={"mer":-.42,"pente":.34,"sans_sable":True,"terres":[[[-200,-200],[200,-200],[200,200],[-200,200]]],"bassins":[rives(b["points"]) for b in bras]}
    L=S+f'/jeu/contenu/zones/{lieu}/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1)
    os.makedirs(S+'/essai5/contenu/voyages',exist_ok=True)
    json.dump({"_lisez-moi":"Fabriqué par outils/carte_vive.py. bras : le lit de la rivière, [est, nord, demi-largeur, courant en nœuds] le long de chaque bras ; le radeau reste à l'intérieur. roches : [est, nord, rayon].",
      "bras":[{"nom":b["nom"],"ferme":b.get("ferme",False),"points":[[round(v,2) for v in p] for p in lisse(b["points"],3)]} for b in bras],**voyage},open(S+f'/essai5/contenu/voyages/{lieu}.json','w'),ensure_ascii=False,indent=1)
    print(lieu,len(D['objets']),'objets')
g=random.Random(11)
# ============ 1. La Vive, en amont ============
D=base("La Vive","La rivière, en amont","La Vive en amont : l'embarcadère de Bourg-Aurore, le vieux pont de la route 1, le moulin, le chantier du chemin de fer et l'entrée de l'écluse. Fabriqué par outils/carte_vive.py. Positions en mètres : [est, nord].",
  {"ouest":-36,"est":36,"sud":-18,"nord":20,"points_par_metre":80,"tuiles":[3,1]},{"ouest":-35,"est":35,"sud":-17,"nord":19})
VIVE=[[-52,5,4.6,2],[-40,4.8,4.6,2],[-30,3.6,5.2,2],[-21,.4,5.6,2],[-12,-2.6,6,2],[-3,-2.6,6,2],[5,.2,5.6,2.5],[12,2.6,5.2,3],[19,3.2,5,3],[25,2.6,4.2,2.5],[30,1.8,3.0,1.5],[36,1.6,2.7,1],[50,1.6,2.7,1]]
BARRAGE=[[21,3.4,3.6,3],[26,6.4,3.8,4],[31,11,4.0,5],[36,16.4,4.4,6],[44,25,4.6,6]]
BRAS=[{"nom":"vive","points":VIVE},{"nom":"barrage","points":BARRAGE,"ferme":True}]
D["plans_maisons"]={k:H['plans_maisons'][k] for k in("boulangerie","auberge")}
D["chemins"]=[{"nom":"bourg","largeur":1.2,"points":[[-48,24],[-36,17.5],[-30.4,13.4],[-27.6,10.6]]},{"nom":"route1_nord","largeur":1.3,"points":[[-9,30],[-8.6,20],[-8,10],[-7.6,4.6]]},{"nom":"route1_sud","largeur":1.3,"points":[[-7.4,-9.8],[-6.6,-14],[-5,-24]]},
  {"nom":"halage","largeur":.8,"points":[[-27,10.4],[-18,7.6],[-9,5],[0,5.0],[5.6,8.4],[7.2,11.8]]},{"nom":"moulin","largeur":1.0,"points":[[7.2,11.8],[8.4,16.4],[13.6,17.4],[19.4,15.6],[21.2,10.6]]},{"nom":"chantier","largeur":1.6,"points":[[-6.6,-13.6],[4,-12.6],[16,-11.4],[30,-9.6],[44,-8.4]]}]
D["disques"]=[{"ou":[-28.2,11.4],"rayon":2.6,"sol":"pave"},{"ou":[21.4,10.4],"rayon":2.6,"sol":"pave"}]
D["planchers"]=[{"nom":"embarcadere","de":[-27.2,9.9],"a":[-26.6,5.0],"demi":1.15,"hauteur":.14},{"nom":"lavoir","de":[-17.2,5.3],"a":[-11.8,3.6],"demi":.95,"hauteur":.1,"borde":True,"cotes":[]},
  {"nom":"quai_moulin","de":[17.0,8.25],"a":[24.2,7.5],"demi":1.05,"hauteur":.14,"borde":True,"cotes":[]},{"nom":"pont_nord","de":[-7.5,4.9],"a":[-7.3,1.2],"demi":1.2,"hauteur":.5},{"nom":"pont_sud","de":[-7.2,-7.4],"a":[-7.3,-10.2],"demi":1.2,"hauteur":.5}]
D["maisons"]=[{"modele":"auberge","ou":[13.4,11.7],"tourne":0,"demi":[4.1,3.1]}]
O=D["objets"]
def T_(n,x,y,r=0,e=1,ra=.4,z=None):O.append([n,x,y,r,e,ra]+([z] if z is not None else []))
# l'embarcadère de Nour
for q in(("Barque",-31.4,7.6,70,1,.8),("Rame",-30.6,8.6,20,1,0),("Tonneau",-25.2,11.2,0,1,.45),("Caisse",-24.6,12.2,20,1,.5),("Caisse",-25.4,12.5,50,.9,.45),("Etal",-31.6,13.6,24,1,1.3),("Bag",-30.2,12.0,10,1.1,.35),("Rope_1",-28.6,9.6,0,1.2,0),("Bench",-24.4,9.9,-20,.85,.7),("Barrel_Apples",-32.6,11.9,0,1,.45),("Fanion",-29.6,10.2,0,1,.2)):T_(*q)
for q in([-26.0,10.4],[-28.6,5.6,-.05]):D["lanternes"].append(q)
# le lavoir
for q in(("Bucket_Wooden_1",-16.6,7.4,0,1.2,.3),("Bag",-13.2,6.2,40,1,.3),("Barrel",-11.2,6.4,0,.9,.45),("Bench",-15.6,8.6,10,.85,.7)):T_(*q)
# le vieux pont de la route 1 : il reste les deux bouts et une pile au milieu de l'eau
for q in(("Pile_pont",-7.3,-2.9,0,1,1.1,-1.0),("Tablier_pont",-7.3,-2.9,90,1.5,0,1.25),("Roche_plate",-6.6,-3.6,40,1.2,0,-.75),("Roche_plate",-8.2,-2.2,160,1,0,-.8),("Roche_eau",-9.4,-5.6,30,.8,.9,-.6),("Roche_c",-4.6,-.6,80,.8,.8,-.6),
  ("Prop_WoodenFence_Single",-8.4,7.8,0,1,.3),("Prop_WoodenFence_Single",-6.9,7.8,0,1,.3),("Prop_WoodenFence_Single",-7.9,-11.6,0,1,.3),("Prop_WoodenFence_Single",-6.4,-11.6,0,1,.3),("Crate_Wooden",-9.6,8.4,30,1,.5),("DeadTree_1",-11.4,-11.8,0,.8,.4)):T_(*q)
D["enseignes"]=[["ROUTE 1",-7.65,7.66,1.42,.34,"#3a2a1c",0,0],["FERMÉE",-7.65,7.66,1.02,.34,"#a03a2a",0,0],["CHEMIN DE FER",-7.15,-11.74,1.42,.2,"#3a2a1c",0,0],["VESPER",-7.15,-11.74,1.08,.3,"#a03a2a",0,0]]
def panneau(x,y,l=2.0,h=1.0,z=.75): # une planche sur deux piquets
    D.setdefault("panneaux",[]).extend([[x-l/2,y+.02,z,x+l/2,y+.09,z+h,"#c9a66e"],[x-l/2+.12,y+.09,0,x-l/2+.24,y+.2,z+h+.1,"#6b4a2e"],[x+l/2-.24,y+.09,0,x+l/2-.12,y+.2,z+h+.1,"#6b4a2e"]])
panneau(-7.65,7.7);panneau(-7.15,-11.7)
# le chantier du chemin de fer, sur la rive sud
D["rails"]=[[[2,-14.6],[44,-10.4],"Rail"]]
for q in(("Grue",21.6,-12.0,-160,1,.9),("Wagon_bois",10.4,-13.6,97,1,1.3),("Wagon_plat",28.4,-10.9,97,1,1.2),("Colis",17.6,-9.6,12,1,.5),("Colis",18.6,-9.9,-20,1,.5),("Colis",18.0,-9.7,30,.9,0,.75),("Colis",25.4,-8.4,8,1,.5),("Crate_Wooden",14.4,-10.4,14,1,.5),("Crate_Wooden",15.2,-9.6,50,.9,.45),
  ("Barrel",23.6,-8.2,0,1,.45),("Fanion",12.8,-9.6,0,1,.2),("Fanion",31.4,-7.4,0,1,.2),("Charrette",5.6,-11.0,-30,1,1.0),("Workbench",20.2,-8.2,6,1,.7),("Bucket_Metal",21.6,-8.4,0,1.1,.25)):T_(*q)
for i in range(7):T_("Prop_WoodenFence_Single",7.0+i*1.5,-8.1+.03*i,1.5,1,.3)
# le moulin d'Ondine : la roue est posée par le jeu (elle tourne)
for q in(("Bag",19.2,9.2,0,1.2,.35),("Bag",19.9,9.5,60,1.1,.35),("Bag",19.5,9.3,20,1,0,.42),("Barrel",23.6,9.2,0,1,.45),("Prop_Wagon",6.6,14.6,-70,1,1.3),("Crate_Wooden",24.2,10.6,20,1,.5),("FarmCrate_Empty",18.4,10.6,0,1,.4),("Bench",21.6,13.2,-14,.85,.7),("Barrel_Holder",24.4,12.2,30,1,.6)):T_(*q)
D["lanternes"]+=[[25.0,8.6],[18.2,9.4]]
# l'entrée de l'écluse, et la ligne de bouées devant le barrage
for q in(("Bouee",24.4,6.6,0,1,.5,-.5),("Bouee_f",26.4,5.2,0,1,.5,-.5),("Bouee",28.6,4.3,0,1,.5,-.5),("Pilier",31.6,5.2,0,1,.4),("Pilier",31.6,-1.9,0,1,.4),("Fanion",33.6,-2.6,0,1,.2),("Cabane",33.4,-5.6,0,1,1.5),("Toit_cabane",33.4,-5.6,0,1,0,2.3),("Tonneau",31.2,-5.2,0,1,.45),("Bench",30.6,-3.4,90,.85,.7)):T_(*q)
D["enseignes"]+=[["ÉCLUSE",31.0,-8.34,1.25,.36,"#3a2a1c",0,0]];panneau(31.0,-8.3)
# des roches dans le courant
ROCHES=[[-18.6,-2.4,1.0],[-1.6,-5.2,.9],[6.4,2.6,.8],[-9.4,-5.6,.9],[-4.6,-.6,.8],[-7.3,-2.9,1.25]]
for x,y,r in ROCHES[:3]:T_("Roche_eau",x,y,g.randrange(360),.75*r+.1,r,-.62)
D["herbes_hautes"]=[{"nom":"roseaux_a","ou":[-22,7.4],"rayon":2.2},{"nom":"roseaux_b","ou":[2,5.4],"rayon":2.4},{"nom":"roseaux_c","ou":[-16,-7.6],"rayon":2.6},{"nom":"roseaux_d","ou":[9,-5.4],"rayon":2.2},{"nom":"pre","ou":[-22,14.6],"rayon":3}]
D["clotures"]=[[[-20,17.4],[-12.4,18.2]],[[-12.4,18.2],[-11.6,12.6]]]
D["degage"]=[[-28,11,5.5],[-7.6,6,3.4],[-7.3,-11,3.4],[13.4,12,7.5],[21,10,4.5],[18,-10.5,9],[30,-9,6],[5,-12,4],[-15,6.5,4],[32.5,-4.6,4],[-16,15.4,4.5]]
D["vegetation"]={**V,"graine":57,"isoles":[["TwistedTree_3",-22.6,9.6,.5],["TwistedTree_1",-2.4,7.4,.55],["TwistedTree_3",4.6,-7.2,.5],["CommonTree_2",-33,16,.9],["CommonTree_5",-18.6,-9.6,.85],["CommonTree_1",27.6,12.6,.9],["TwistedTree_1",-30.6,-3.6,.55],["CommonTree_3",8.4,15.6,.85],["CommonTree_2",-1.6,-10.4,.8]],
  "sapins":{**V["sapins"],"nombre":16},"arbres":{**V["arbres"],"nombre":70},"rochers":{**V["rochers"],"nombre":26},"buissons":{**V["buissons"],"nombre":230},"fleurs":{**V["fleurs"],"nombre":560},"cailloux":{**V["cailloux"],"nombre":240}}
ecrire('vive3',D,BRAS,{"roches":[[x,y,round(r*.82,2)] for x,y,r in ROCHES],"depart":[-26.6,2.6],
  "pontons":{"embarcadere":{"radeau":[-26.4,2.9],"pied":[-26.7,5.6],"dir":4},"moulin":{"radeau":[20.6,5.4],"pied":[20.6,7.7],"dir":4}},
  "quais":[[-26.7,6.6,1.2],[-26.6,5.2,1.2],[-16.2,4.9,1.0],[-13.4,4.0,1.0],[-7.4,2.6,1.0],[-7.3,1.6,1.0],[-7.2,-7.8,1.0],[18,7.9,1.2],[20.6,7.7,1.2],[23.2,7.4,1.2]],"bouees":[[24.4,6.6],[26.4,5.2],[28.6,4.3]],"sortie":{"x":34.6,"vers":"echasses3"},"roue":[15.9,7.2,0.9]})
# ============ 2. Les Échasses, en aval ============
g=random.Random(23)
D=base("Les Échasses","La rivière, en aval","La Vive en aval : le sas de l'écluse taillé dans le rocher, l'île et ses deux bras (les rapides au sud, les roseaux au nord), le village sur pilotis des Échasses et le canal de Halle-Grain. Fabriqué par outils/carte_vive.py. Positions en mètres : [est, nord].",
  {"ouest":-36,"est":36,"sud":-20,"nord":20,"points_par_metre":80,"tuiles":[3,1]},{"ouest":-35,"est":35,"sud":-19,"nord":19})
MOD["Mur_sas"]=[C+"wall-narrow.glb",1.9,0,{"pierre":True}]
SAS=[[-52,1,2.5,0],[-36,1,2.5,0],[-25.5,1,2.5,0],[-21,1,5.4,1]]
NORD=[[-21,1,5.4,1],[-15,3.6,3.6,1],[-8,8.4,3.3,.5],[1,11.2,3.4,.5],[10,10.6,3.4,.5],[17,7.2,3.6,1],[22,3.4,5.0,1.5]]
SUD=[[-21,1,5.4,2],[-15,-1.6,3.6,4],[-8,-5.6,3.4,5],[1,-7.4,3.3,6],[10,-6.4,3.4,6],[17,-2.6,3.6,4],[22,2.0,5.0,2]]
AVAL=[[22,2.6,5.6,1.5],[28,3.0,6.4,1.5],[33,3.0,6.6,1.5],[40,2.6,6.4,1.5],[52,2.6,6.4,1.5]]
LAGUNE=[[25.0,6.4,5.4,0],[26.8,11.4,7.2,0],[27.6,16.6,6.0,0],[27.6,22,5.6,0]]
CANAL=[[29.4,-1.6,2.6,-1.5],[30.6,-7,2.4,-1.5],[31.6,-13,2.4,-1.5],[32.2,-20,2.4,-1.5],[33,-30,2.4,-1.5]]
BRAS=[{"nom":"sas","points":SAS},{"nom":"roseaux","points":NORD},{"nom":"rapides","points":SUD},{"nom":"aval","points":AVAL},{"nom":"lagune","points":LAGUNE},{"nom":"canal","points":CANAL}]
D["plateaux"]=[{"nom":"saut_nord","hauteur":1.5,"points":[[-80,3.9],[-25.4,3.9],[-24.6,8],[-25.6,14],[-24.4,20],[-25,60],[-80,60]]},{"nom":"saut_sud","hauteur":1.5,"points":[[-80,-1.9],[-25.4,-1.9],[-24.6,-6],[-25.4,-12],[-24.6,-18],[-25,-60],[-80,-60]]}]
D["remparts"]=[{"de":[-25.2,3.75],"a":[-37,3.75],"modele":"Mur_sas","demi":.4},{"de":[-37,-1.75],"a":[-25.2,-1.75],"modele":"Mur_sas","demi":.4}]
D["plans_maisons"]={k:H['plans_maisons'][k] for k in("boulangerie",)};D["disques"]=[{"ou":[33.8,-4.2],"rayon":2.2,"sol":"pave"}]
D["chemins"]=[{"nom":"halle","largeur":1.3,"points":[[34.6,-24],[34.4,-14],[33.6,-6],[33.4,-2.6]]},{"nom":"ile","largeur":.7,"points":[[-6,1.4],[0,2.2],[7,2.0],[12,1.4]]},{"nom":"ile_ponton","largeur":.7,"points":[[0,2.2],[.8,4.6],[1.0,7.0]]},{"nom":"rive","largeur":.8,"points":[[19.4,11.0],[16.6,13.6],[14.6,18],[14,24]]},{"nom":"sud","largeur":.8,"points":[[33.6,-6],[24,-8.6],[14,-12.6],[2,-14.6],[-12,-13.6]]}]
PONT=.3
D["planchers"]=[{"nom":"ponton_ile","de":[1.0,6.9],"a":[1.1,9.7],"demi":.95,"hauteur":.14},
  {"nom":"grand_pont","de":[19.2,11.0],"a":[35.4,11.6],"demi":1.4,"hauteur":PONT,"cotes":[]},{"nom":"jetee","de":[25.9,10.4],"a":[25.5,5.2],"demi":1.05,"hauteur":PONT},
  {"nom":"place_a","de":[23.2,11.8],"a":[23.2,17.4],"demi":2.3,"hauteur":PONT},{"nom":"place_b","de":[30.2,12.0],"a":[30.2,17.6],"demi":2.3,"hauteur":PONT},{"nom":"place_c","de":[30.8,10.6],"a":[30.8,6.6],"demi":1.9,"hauteur":PONT},
  {"nom":"quai_halle","de":[33.2,-.9],"a":[32.9,-5.4],"demi":1.0,"hauteur":.14,"borde":True,"cotes":[]}]
D["clotures"]=[[[19.6,12.5],[20.8,12.55]],[[25.6,12.7],[27.8,12.8]],[[32.6,12.95],[35.2,13.05]],[[19.6,9.6],[24.7,9.8]],[[27.1,9.9],[28.8,9.95]],[[32.8,10.1],[35.2,10.2]]]
D["maisons"]=[]
O=D["objets"]
# le sas : l'échelle graduée, la manivelle, les portes (les portes et l'eau haute sont posées par le jeu)
for q in(("Pilier",-25.0,4.6,0,1,.4,1.5),("Pilier",-25.0,-2.6,0,1,.4,1.5),("Bouee_f",-19.6,6.2,0,1,.5,-.5)):T_(*q)
# l'île : un pré, un pêcheur, un vieux bateau retourné
for q in(("Barque_l",5.4,3.4,130,1,1.2),("Bench",-3.4,3.0,10,.85,.7),("Bucket_Wooden_1",2.6,6.4,0,1.2,.3),("Crate_Wooden",8.4,1.0,30,1,.5),("Rope_1",1.0,8.6,0,1.2,0,.16)):T_(*q)
# les rapides : des roches partout
ROCHES=[[-10.6,-3.2,.9],[-6.4,-6.9,1.0],[-2.2,-5.6,.8],[1.6,-8.9,.9],[4.6,-6.0,1.0],[8.4,-8.0,.8],[11.6,-5.2,.9],[14.6,-4.9,.8]]
for x,y,r in ROCHES:T_(g.choice(["Roche_eau","Roche_c"]),x,y,g.randrange(360),.7*r+.15,r,-.62)
for q in(("Roche_plate",-12.4,-6.6,20,1.4,1,-.3),("Roche_plate",6.6,-10.6,70,1.5,1,-.3),("Roche_eau",-2.6,-10.6,0,1.3,1.2,-.2),("Roche_c",13.4,-9.4,0,1.3,1.1,-.2)):T_(*q)
# les roseaux : des barques, des filets, une péniche habitée
for q in(("Peniche",-3.4,13.2,74,1,1.6,-.5),("Barque",7.4,13.6,100,1,.8,-.42),("Bouee",12.6,12.6,0,.8,.4,-.5),("Bateau_peche",15.4,11.6,-60,1,1.5,-.5)):T_(*q)
# Les Échasses : des chaumières sur pilotis, autour d'une lagune
for x,y,e,r in((23.2,15.6,.56,0),(30.2,15.8,.56,0)):T_("chaumiere",x,y,r,e,2.0,PONT)
T_("Toit_cabane",30.8,8.0,0,1.25,0,PONT);T_("Etal",31.4,7.6,0,.9,.9,PONT)
for x,y in((20.4,9.55),(24.6,9.55),(27.2,9.6),(28.9,9.7),(33.0,10.0),(35.2,10.1),(25.0,5.0),(26.0,5.0),(21.0,12.6),(25.4,12.8),(28.0,12.9),(32.5,13.0),(29.0,6.6),(32.6,6.6),(21.0,17.6),(25.4,17.6),(28.0,17.8),(32.4,17.8)):T_("Corner_Exterior_Wood",x,y,0,1,0,PONT-2.78)
for q in(("Tonneau",21.6,13.4,0,1,.4,PONT),("Caisse",25.0,13.6,20,1,.45,PONT),("Bag",27.0,10.6,0,1.1,.3,PONT),("Bucket_Wooden_1",26.2,6.6,0,1.2,.25,PONT),("Barque",28.4,7.6,160,1,.8,-.42),("Barque",23.2,6.4,40,1,.8,-.42),("Rame",28.6,13.4,60,1,0,PONT+.02),
  ("Fanion",32.2,13.4,0,1,.2,PONT),("Caisse",29.6,8.6,0,1,.45,PONT),("Barrel_Apples",32.2,8.9,0,1,.45,PONT),("Barque_l",26.6,15.4,84,1,1.0,-.42),("Bouee",27.0,18.2,0,.8,.4,-.5),("Bench",34.2,12.2,0,.85,.6,PONT),("Peniche",21.6,4.2,96,1,1.6,-.5)):T_(*q)
D["lanternes"]+=[[24.6,5.6,PONT],[21.4,10.0,PONT],[28.4,10.1,PONT],[34.6,10.4,PONT],[32.2,-2.2]]
# le quai du canal, vers Halle-Grain
for q in(("Etal",34.6,-8.6,-80,1,1.3),("Caisse",34.2,-3.2,10,1,.5),("Tonneau",34.6,-4.4,0,1,.45),("Charrette",35.0,-12.4,170,1,1.0),("Fanion",31.9,-.2,0,1,.2)):T_(*q)
panneau(34.9,-1.0,1.9);D["enseignes"]=[["HALLE-GRAIN",34.9,-1.04,1.42,.24,"#3a2a1c",0,0],["par le canal",34.9,-1.04,1.06,.2,"#3a2a1c",0,0]]
D["herbes_hautes"]=[{"nom":"r1","ou":[-12,9.6],"rayon":2.4},{"nom":"r2","ou":[-3,14.6],"rayon":2.6},{"nom":"r3","ou":[6,15.4],"rayon":2.6},{"nom":"r4","ou":[13,13.6],"rayon":2.2},{"nom":"r5","ou":[2,7.4],"rayon":2.0},{"nom":"r6","ou":[9,6.6],"rayon":2.0},{"nom":"r7","ou":[-6,5.6],"rayon":1.8}]
D["degage"]=[[1,3,7],[33.6,-5,5],[34,-12,4],[19,11,3.5]]
D["vegetation"]={**V,"graine":88,"isoles":[["TwistedTree_3",-9.6,2.2,.5],["TwistedTree_1",10.6,2.6,.5],["TwistedTree_3",-14,13.6,.55],["TwistedTree_1",18.4,-7.6,.5],["CommonTree_2",-18,-12,.9],["CommonTree_5",26,-12.6,.85],["TwistedTree_3",11.6,16.4,.5],["CommonTree_1",-20,15.6,.9]],
  "sapins":{**V["sapins"],"nombre":14},"arbres":{**V["arbres"],"nombre":60},"rochers":{**V["rochers"],"nombre":40},"buissons":{**V["buissons"],"nombre":230},"fleurs":{**V["fleurs"],"nombre":520},"cailloux":{**V["cailloux"],"nombre":260}}
ecrire('echasses3',D,BRAS,{"roches":[[x,y,round(r*.82,2)] for x,y,r in ROCHES],"depart":[-31,1],
  "pontons":{"ile":{"radeau":[1.1,11.3],"pied":[1.1,9.0],"dir":4},"echasses":{"radeau":[25.4,3.2],"pied":[25.6,6.2],"dir":4},"halle":{"radeau":[31.0,-3.4],"pied":[32.8,-3.4],"dir":2}},
  "quais":[[1.05,8.6,1.1],[1.1,9.6,1.1],[25.6,6.4,1.2],[25.5,5.2,1.2],[33.0,-1.4,1.0],[32.9,-3.4,1.0],[32.8,-5.2,1.0]],"sas":{"de":[-36,-1.5],"a":[-25.5,3.5],"chute":1.5,"porte":-25.1,"milieu":1.0,"entree":[-33.8,1.0],"arret":[-29.2,1.0],"eau":[-36,.92,3.5,-.42]},"sortie":{"y":-17.6,"vers":"halle5"}})

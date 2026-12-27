# La ligne de Montrempart : le chemin de fer de la Compagnie Vesper, deux semaines après le voyage sur la Vive. Un lieu neuf, « ligne5 », sous la première neige :
# la halte de Halle-Grain, le viaduc sur la Vive, la tranchée et la halte du Col (prise d'eau), la rampe, puis la gare de Montrempart au pied du rempart.
# Fabrique contenu/zones/ligne5/carte.json (pour atelier/decor.py) et essai5/contenu/voyages/ligne5.json (la voie, les haltes, les limites, la rampe, la brume, les poteaux).
import json,os,math,random
S='/atelier';t=open(S+'/cinq/carte_vive.py').read();exec(t[:t.index('\ng=random.Random(11)')])
G5=json.load(open(S+'/jeu/contenu/zones/givrepic5/carte.json'));E_=1.5 # un pas du kit de trains = 1,5 m
MOD.update({"Voie":[R+"track.glb",.15*E_,0],"Abri":[P+"structure.glb",2.9,0,BO],"Toit_abri":[P+"structure-roof.glb",2.6,0,BO],"Tour_eau":[P+"tower-watch.glb",4.4,0,BO],"Cuve":[P+"barrel.glb",2.3,0,BO],"Mur":[C+"wall.glb",3.6,0,{"pierre":True}],"Porte_ville":[C+"wall-doorway.glb",3.6,0,{"pierre":True}],
 "Tour":[C+"tower-square.glb",6.4,0,{"pierre":True}],"Toit_tour":[C+"tower-square-roof.glb",2.6,0,{"pierre":True}],"Wagon_charbon":[R+"train-carriage-coal.glb",1.65*E_,0],"Wagon_caisse":[R+"train-carriage-box.glb",1.9*E_,0],"Lampe_quai":[T+"lantern.glb",2.3,0],"Banc_quai":[T+"stall-bench.glb",.62,0],"Poteau":[T+"pillar-wood.glb",2.6,0]})
D=base("La ligne de Montrempart","Le chemin de fer de la Compagnie","La ligne de la Compagnie Vesper sous la première neige : halte de Halle-Grain, viaduc sur la Vive, tranchée et halte du Col, rampe, gare de Montrempart. Fabriqué par outils/carte_ligne.py. Positions en mètres : [est, nord].",
  {"ouest":-36,"est":36,"sud":-20,"nord":23,"points_par_metre":80,"tuiles":[3,1]},{"ouest":-35,"est":35,"sud":-19,"nord":18.4})
for k in("neige","sol","teintes"):D[k]=G5[k]
D["ambiances"]={"aube":{"ciel":["#a9c6f8",1.05],"soleil":["#ffe6c8",3.4,-40,38,1.5],"lampes":.5,"feuilles":.06,"fenetres":1.6,"cristaux":1.0,"exposition":-.25}}
# ---- la voie : trois paliers reliés par deux grandes courbes ----
VOIE=[[-48,-12.5],[-36,-12.5],[-24,-12.5],[-12,-12.3],[0,-12],[12,-12],[19.5,-11.6],[25.4,-9.2],[28.4,-5.2],[27.6,-1],[23.2,1.2],[15,1.6],[4,1.6],[-8,1.6],[-18,1.8],[-24,3.3],[-27.6,6.6],[-27.6,10.2],[-24.4,12.8],[-18,13.7],[-8,13.8],[4,13.8],[16,13.8],[28,13.8],[36,13.8],[48,13.8]]
L=lisse(VOIE,12);cum=[0]
for a,b in zip(L,L[1:]):cum.append(cum[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
def ou(s): # le point de la voie à s mètres de son début, et le cap
    i=max(0,min(len(L)-2,next((k for k in range(len(cum)-1) if cum[k+1]>=s),len(L)-2)));a,b=L[i],L[i+1];f=(s-cum[i])/max(1e-9,cum[i+1]-cum[i]);return a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,math.atan2(b[1]-a[1],b[0]-a[0])
def abscisse(x,y):return min(range(0,int(cum[-1]*4)),key=lambda k:math.hypot(ou(k/4)[0]-x,ou(k/4)[1]-y))/4
def cote_voie(s,d): # un point à d mètres à gauche de la voie (à droite si d < 0)
    x,y,c=ou(s);return round(x-math.sin(c)*d,2),round(y+math.cos(c)*d,2)
PONT=(abscisse(1.5,-12),abscisse(11.5,-12)) # le viaduc
pas=1.0;n=int(cum[-1]/pas)
D["rails"]=[]
for k in range(n):
    a,b=ou(k*pas),ou((k+1)*pas);m=ou((k+.5)*pas)
    D["rails"].append([[round(a[0],3),round(a[1],3)],[round(b[0],3),round(b[1],3)],"Voie"]+([.3] if PONT[0]-.6<(k+.5)*pas<PONT[1]+.6 else []))
# le ballast : deux chemins, de part et d'autre du viaduc
D["chemins"]=[{"nom":"voie_a","largeur":1.15,"points":[[round(v,2) for v in ou(k*3)[:2]] for k in range(int((PONT[0]-1)/3)+1)]},{"nom":"voie_b","largeur":1.15,"points":[[round(v,2) for v in ou(PONT[1]+1+k*3)[:2]] for k in range(int((cum[-1]-PONT[1]-1)/3)+1)]},
 {"nom":"halle","largeur":1.3,"points":[[-40,-7.4],[-34,-7.7],[-29,-8.2]]},{"nom":"col","largeur":.8,"points":[[-12,4.4],[-10,8.6],[-13,10.4]]},{"nom":"ville","largeur":1.6,"points":[[26.6,16.6],[26.6,19.4],[26.6,26]]}]
# ---- la Vive : elle vient de l'ouest et tourne au sud, sous le viaduc ----
VIVE=[[-52,-2.4,2.6,1],[-36,-2.6,2.6,1],[-24,-3.4,2.7,1],[-12,-5.0,2.8,1],[-3,-6.6,2.9,1],[3.6,-9.0,2.9,1],[6.2,-12.4,2.8,1],[7.2,-17,2.8,1],[7.6,-22,2.8,1],[8,-32,2.8,1]]
D["cote"]={"mer":-.42,"pente":.34,"sans_sable":True,"terres":[[[-200,-200],[200,-200],[200,200],[-200,200]]],"bassins":[rives(VIVE)]}
D["planchers"]=[{"nom":"viaduc","de":[1.2,-12],"a":[11.8,-12],"demi":1.25,"hauteur":.24,"borde":True,"cotes":[]},
 {"nom":"quai_halle","borde":True,"de":[-33.4,-10.3],"a":[-20.4,-10.3],"demi":1.05,"hauteur":.2,"cotes":[]},{"nom":"quai_col","borde":True,"de":[-17.6,3.6],"a":[-7.2,3.5],"demi":.95,"hauteur":.2,"cotes":[]},{"nom":"quai_mont","borde":True,"de":[19.4,15.75],"a":[33.6,15.75],"demi":1.0,"hauteur":.2,"cotes":[]}]
# ---- le relief : la butte de la tranchée (le train passe derrière), la montagne au nord-ouest ----
D["plateaux"]=[{"nom":"butte","hauteur":3.2,"points":[[0.6,-2.6],[4,-3.4],[9,-3.2],[13.4,-2.4],[14.2,-.6],[12.6,.35],[7,.4],[2,.35],[.2,-.8]]},
 {"nom":"mont","hauteur":4.6,"points":[[-60,60],[-60,15.8],[-36,15.6],[-28,16.4],[-18,17.4],[-8,17.2],[2,18.2],[8,19.4],[10,60]]},{"nom":"mont2","hauteur":3.0,"points":[[-60,60],[-60,18.4],[-30,18.2],[-16,19.2],[-4,19.4],[4,60]]}]
D["disques"]=[{"ou":[26.6,16.9],"rayon":2.2,"sol":"pave"},{"ou":[-27,-8.4],"rayon":2.0,"sol":"pave"}]
# ---- Montrempart : le rempart, sa porte, deux tours ----
D["remparts"]=[{"de":[24.9,18.9],"a":[14,18.9],"modele":"Mur","demi":.9},{"de":[40,18.9],"a":[28.3,18.9],"modele":"Mur","demi":.9}]
O=D["objets"]
def T_(n,x,y,r=0,e=1,ra=.4,z=None):O.append([n,x,y,r,e,ra]+([z] if z is not None else []))
T_("Porte_ville",26.6,18.9,0,1,0);T_("Tour",13.2,18.9,0,1,1.6);T_("Toit_tour",13.2,18.9,0,1,0,6.4)
for x in(22.6,30.6):T_("Fanion",x,18.2,0,1.2,.2)
# la gare de Montrempart
for q in(("Abri",22.0,17.3,0,1,1.4),("Toit_abri",22.0,17.3,0,1,0,2.9),("Lampe_quai",19.9,16.6,0,1,.15),("Lampe_quai",33.2,16.6,0,1,.15),("Banc_quai",30.2,16.9,0,1,.5),("Caisse",31.8,17.0,20,1.1,.5),("Caisse",32.5,17.2,50,1,.45),("Tonneau",24.4,17.2,0,1,.45),("Colis",29.0,17.1,10,1,.5)):T_(*q)
# la halte de Halle-Grain
for q in(("Abri",-30.6,-8.3,0,1,1.4),("Toit_abri",-30.6,-8.3,0,1,0,2.9),("Lampe_quai",-33.0,-9.4,0,1,.15),("Lampe_quai",-20.9,-9.4,0,1,.15),("Banc_quai",-24.4,-9.1,0,1,.5),("Caisse",-22.6,-8.9,15,1.1,.5),("Colis",-23.4,-8.7,40,1,.5),("Bag",-25.8,-8.9,0,1.1,.3),("Tonneau",-27.6,-7.2,0,1,.45),("Charrette",-25.0,-6.2,70,1,.9),
 ("Wagon_charbon",-34.6,-17.7,90,1,0),("Wagon_caisse",-29.4,-17.7,90,1,0)):T_(*q)
D["rails"]+=[[[-38,-17.7],[-25,-17.7],"Voie"]] # la voie de garage
# la halte du Col : la tour à eau, l'abri du garde
for q in(("Tour_eau",-21.4,6.0,0,.8,1.1),("Cuve",-21.4,6.0,0,.8,0,2.65),("Abri",-9.4,5.2,0,.8,1.2),("Toit_abri",-9.4,5.2,0,.8,0,2.32),("Lampe_quai",-17.2,4.3,0,1,.15),("Lampe_quai",-7.5,4.3,0,1,.15),("Banc_quai",-12.6,4.6,0,1,.5),("Tonneau",-15.4,4.7,0,1,.45),("Bucket_Wooden_1",-16.4,4.5,0,1.3,.25),("Colis",-11.0,4.8,25,.9,.45)):T_(*q)
# le long de la voie : poteaux du télégraphe, piles du viaduc
for k,s in enumerate(range(8,int(cum[-1])-6,9)):
    if PONT[0]-2<s<PONT[1]+2:continue
    x,y=cote_voie(s,-2.1 if 60<s<128 else 2.1)
    if not any(a[0]-1.6<x<b[0]+1.6 and min(a[1],b[1])-2.2<y<max(a[1],b[1])+2.2 for a,b in((p["de"],p["a"]) for p in D["planchers"])) and -35<x<35 and -19<y<19:T_("Poteau",x,y,0,1,.15)
for x in(3.6,6.4,9.2):T_("Pile_pont",x,-12,0,.8,0,-1.2)
for q in(("Barque",-14,-7.0,20,1,0),("Roche_eau",-20,-4.2,0,.8,0),("Roche_plate",1.6,-8.2,30,.9,0)):T_(*q)
def panneau(x,y,l=2.0,h=1.0,z=.75): # une planche sur deux piquets
    D.setdefault("panneaux",[]).extend([[x-l/2,y+.02,z,x+l/2,y+.09,z+h,"#c9a66e"],[x-l/2+.12,y+.09,0,x-l/2+.24,y+.2,z+h+.1,"#6b4a2e"],[x+l/2-.24,y+.09,0,x+l/2-.12,y+.2,z+h+.1,"#6b4a2e"]])
# panneaux : les noms des haltes, la limite du viaduc, la rampe
panneau(-27.0,-7.0,3.0,.8,1.5);panneau(-13.0,5.9,2.6,.8,1.4)
RX,RY=cote_voie(abscisse(-22.4,2.6)+1,2.6);panneau(RX,RY,1.6,1.0,.9);panneau(17.6,-9.6,1.3,.9,.9)
D["enseignes"]=[["HALLE-GRAIN",-27.0,-7.04,1.98,.3,"#3a2a1c",0,0],["Compagnie Vesper",-27.0,-7.04,1.66,.2,"#8a5a1c",0,0],["LE COL",-13.0,5.86,1.88,.3,"#3a2a1c",0,0],["prise d'eau",-13.0,5.86,1.56,.2,"#3a2a1c",0,0],["RAMPE",RX,RY-.04,1.56,.26,"#3a2a1c",0,0],["4 %",RX,RY-.04,1.14,.4,"#a8321c",0,0],["VIADUC",17.6,-9.64,1.5,.2,"#3a2a1c",0,0],["LENT",17.6,-9.64,1.14,.3,"#a8321c",0,0]]
for q in([-30.6,-9.9],[-9.4,3.9],[22.0,15.9],[26.6,17.6]):D["lanternes"].append(q)
D["degage"]=[[26.6,16.4,3.2],[-27,-8.4,3.4],[-13,4.6,3.2]]
D["vegetation"]={**G5["vegetation"],"sapins":{**G5["vegetation"]["sapins"],"recul":7.5},"graine":142,"isoles":[["Pine_2",-33,3.2,.9],["Pine_1",-6,-3.2,.8],["Pine_4",18,-4.6,.7],["Pine_2",20.6,6.4,.85],["Pine_5",-4,8.2,.8],["Pine_1",12,8.6,.75],["Pine_3",-33.6,12,.9],["Pine_2",33,3.6,.85],["Pine_4",-14,-18.6,.7],["Pine_1",22,-16.2,.8],["Pine_5",32,-14,.85]]}
D["vegetation"]["sapins"]={**G5["vegetation"]["sapins"],"nombre":70,"ecart_chemin":3.4,"recul":7.5}
os.makedirs(S+'/jeu/contenu/zones/ligne5',exist_ok=True);json.dump(D,open(S+'/jeu/contenu/zones/ligne5/carte.json','w'),ensure_ascii=False,indent=1)
# ---- pour le jeu : la voie, pas à pas ; les haltes ; les limites ; la rampe ; la brume ; les poteaux du plan ----
arret=lambda x,y:round(abscisse(x,y),1)
Vy={"_lisez-moi":"Fabriqué par outils/carte_ligne.py. voie : [est, nord] tous les demi-mètres ; les abscisses (s) sont en mètres depuis le début de la voie. Sur le compteur et le plan, 1 m du jeu compte pour 5 m.",
 "voie":[[round(v,2) for v in ou(k*.5)[:2]] for k in range(int(cum[-1]*2)+1)],"echelle":5,"pont":[round(v,1) for v in PONT],
 "haltes":{"halle":{"s":arret(-22.4,-12.5),"quai":[-25.6,-9.6],"chef":[-27.6,-9.0]},"col":{"s":arret(-15.6,1.7),"quai":[-13.4,4.0],"garde":[-14.4,5.6]},"mont":{"s":arret(31.6,13.8),"quai":[27.2,15.8]}},
 "limites":[{"de":round(PONT[1]+3,1),"a":arret(23.2,1.2),"v":2.4,"nom":"courbe"},{"de":round(PONT[0]-1,1),"a":round(PONT[1]+1,1),"v":2.4,"nom":"viaduc"}],
 "butte":[arret(13.6,1.6),arret(1.0,1.6)],"fin":arret(34,13.8)}
MONT=Vy["haltes"]["mont"]["s"];Vy["rampe"]={"de":round(MONT-75,1),"a":round(MONT-35,1),"pour_cent":4,"m":200};Vy["brume"]={"de":round(MONT-38,1)}
Vy["brume"]={"de":round(MONT-37,1)};Vy["plan_cm"]=4 # sur le plan, 1 cm pour 20 m : 4 m du jeu
Vy["plan"]={"x0":-8,"x1":36,"y0":5.5,"y1":19.5,"voie":round((19.5-13.8)/14,3)} # le cadre du plan (outils/plan_ligne.py)
Vy["bornes"]=[{"nom":str(k+1),"s":round(MONT-d,1),"m":d*5,"cm":d/4,"ou":list(cote_voie(MONT-d,-1.75))} for k,d in enumerate((34,28,22))] # la 2 d'abord ; après une erreur, la 3, puis la 1
Vy["quai_mont"]=[round(v,2) for v in ou(MONT)[:2]]
json.dump(Vy,open(S+'/essai5/contenu/voyages/ligne5.json','w'),ensure_ascii=False,indent=1)
print('ligne5',len(O),'objets',len(D["rails"]),'rails ; voie',round(cum[-1],1),'m ; haltes',{k:v["s"] for k,v in Vy["haltes"].items()},'rampe',Vy["rampe"],'bornes',[(q['nom'],q['s'],q['cm']) for q in Vy["bornes"]])

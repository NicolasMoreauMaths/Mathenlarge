import json,os
S='/atelier'
D=json.load(open(S+'/jeu/contenu/zones/montrempart/carte.json'));M=D['modeles'];K={"chateau":True}
mur=lambda x0,x1,y:{"de":[x1,y],"a":[x0,y],"modele":"Mur","demi":.75}
SC="../cyb/scifi/Ultimate Modular Sci-Fi - Feb 2021/FBX/"
D.update({"_lisez-moi":"La cour de l'atelier d'Hélène (époque de Céleste). Fabriqué par outils/carte_usine.py.","nom":"Montrempart","sous":"La cour de l'atelier","cadre":{"ouest":-15,"est":15,"sud":-11,"nord":20,"points_par_metre":80,"tuiles":[2,1]},"marche":{"ouest":-13.2,"est":13.2,"sud":-9.6,"nord":18.2},
"disques":[{"ou":[0,-2.2],"rayon":4.4,"sol":"pave"},{"ou":[2.2,10.4],"rayon":4.6,"sol":"pave"}],
"chemins":[{"nom":"axe","largeur":1.2,"points":[[0,-30],[0,5],[1,9]]},{"nom":"atelier","largeur":.9,"points":[[-6.5,9.4],[-3,9.6],[1,9.6]]},{"nom":"cache","largeur":.6,"points":[[4,10.6],[7.5,12.2],[10,12.4]]}],
"plateaux":[],"fermetures":{"porte":{"objets":[["Grille",0,4.2,0,1,0]]}},
"remparts":[mur(-17,-4.9,5),mur(4.9,17,5)],
"maisons":[{"modele":"maison_haute","ou":[-9.2,12.4],"tourne":6,"demi":[3.1,3.1]}],
"lanternes":[[-3.4,-6.6],[3.4,-6.6],[-4.4,8.2],[7.2,9.2]],"herbes_hautes":[],"cristaux":[["Cristal_A",5.4,12.6,20,.95,"#ffc861",1.5,.95,1.1],["Cristal_A",5.7,12.4,80,.6,"#ffc861",1.5,.95,.7]],
"degage":[[0,-4,9],[0,10,12],[10,12,4],[-9,12,4]]})
M["Statue"]=["../cinq/mod/statue.glb",2.5,0];M["Socle"]=["castle/Models/GLB format/tower-hexagon-base.glb",.95,0,K];M["Couronne"]=[SC+"Props_Teleporter_1.fbx",2.0,0,{"peint":[.46,1.15,.62],"grain":.5}];M["Cuve"]=[SC+"Props_Vessel.fbx",1.5,0,{"peint":[.46,1.2,.6],"grain":.5}];M["Tuyau"]=[SC+"Pipes.fbx",.3,0,{"peint":[.46,1.2,.55],"grain":.5}]
D["objets"]=[["Porte",0,5,0,1,0],["Tour",-3.35,5,0,1,1.7],["Tour",3.35,5,0,1,1.7],["Tour_basse",-13.4,5,0,1,1.8],["Tour_basse",13.4,5,0,1,1.8],
 ["Socle",-6.6,-1.4,0,1.15,.95],["Statue",-6.6,-1.4,14,1,0,1.05],["Bench",-9.3,-3.4,0,1,.7],["Tas_neige",-10.6,.6,20,2.2,1.0],["Bonhomme",7.6,-4.6,-20,1,.6],["Tas_neige",11.4,-2.6,60,2.6,1.1],["Luge",9.6,-6.4,40,1,.6],
 ["Stall_Cart_Empty",7.0,.6,-24,1,1.0],["Barrel",8.8,1.4,0,1,.45],["Crate_Wooden",5.4,2.5,10,1,.5],["Crate_Wooden",-5.6,2.7,-14,1,.5],["Barrel",-6.5,2.9,0,1,.45],["Shield_Wooden",-6.6,4.15,0,2.0,0,1.9],["Shield_Wooden",6.6,4.15,0,2.0,0,1.9],
 ["Couronne",5.5,12.6,0,1,1.55],["Cuve",3.2,13.4,0,1,.45],["Cuve",7.9,13.5,0,1,.45],["Cuve",3.0,14.4,0,1,.45],["Tuyau",4.4,13.9,0,1,0],["Crate_Metal",1.6,14.0,12,1,.5],
 ["Workbench",-3.6,12.2,0,1.15,.95],["Scroll_1",-3.9,12.2,20,1.5,0,1.02],["Scroll_2",-3.1,12.3,-30,1.5,0,1.02],["Stool",-3.6,11.0,0,1,.35],["Whetstone",-5.4,8.4,0,1,.6],["Anvil_Log",-10.6,8.6,20,1,.5],["Barrel",-12.0,8.6,0,1,.45],
 ["Crate_Metal",9.6,14.0,-8,1,.5],["Tas_neige",12.4,14.6,0,2.0,.9],["Tas_neige",-.8,14.8,50,1.8,.8],["Tas_neige",-6.4,7.0,0,1.6,.7]]
D["vegetation"].update({"isoles":[["Pine_2",-13.2,-6.6,.8],["Pine_3",13.2,-7.6,.75],["Pine_1",13.6,1.9,.6]]});D["vegetation"]["sapins"].update(nombre=60,ecart_chemin=9.8);D["vegetation"]["rochers"].update(nombre=8);D["vegetation"]["cailloux"].update(nombre=50)
D["arenes"]={"ciels":D["arenes"]["ciels"]}
# la cour intérieure, derrière le mur, est décalée de 2,5 m vers le nord
D["objets"]=[[q[0],q[1],q[2]+(2.5 if q[2]>6 else 0),*q[3:]] for q in D["objets"]];D["maisons"][0]["ou"][1]+=2.2;D["cristaux"]=[[q[0],q[1],q[2]+2.5,*q[3:]] for q in D["cristaux"]]
D["lanternes"]=[[x,y+(2 if y>6 else 0)] for x,y in D["lanternes"]];D["disques"][1]["ou"][1]+=1.6;D["chemins"][1]["points"]=[[-6.9,10.6],[-3,11.2],[1,11.4]];D["chemins"][2]["points"]=[[4,12.6],[7.5,14.4],[10,14.8]];D["chemins"][0]["points"][2]=[1,11]
L=S+'/jeu/contenu/zones/usine/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1)

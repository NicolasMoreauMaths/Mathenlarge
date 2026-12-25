# Écrit contenu/zones/navire/carte.json : le navire de Coralie, au large.
import json,os
S=__import__('os').environ['ATELIER']
D=json.load(open(S+'/jeu/contenu/zones/sablier/carte.json'));z=1.5;MER=-1.0
NA={"pont":z,"demi":5.0,"arriere":11.0,"avant":-4.0,"pointe":-11.5,"dunette":[7.2,2.0],"mats":[[0,9.2,10.5,2.0]],"barre":[0,4.7],"porte":[-2.9,-.9],"lanternes":[]}
O=[["Tonneau_port",-3.9,5.9,0,1.05,.5,z],["Tonneau_port",-3.2,6.5,40,1,.5,z],["Caisse_port",3.7,6.2,14,1.15,.6,z],["Caisse_port",3.75,6.25,40,.9,0,z+.86],["Caisse_bouteilles",-4.0,4.6,80,1.0,.5,z],["Coffre",3.9,4.7,-80,1.1,.5,z],["Rope_1",-2.6,3.4,0,1.4,.3,z+.04],["Rope_2",1.5,-6.6,30,1.4,.3,z+.04],["Tonneau_port",2.0,-8.0,0,.95,.45,z],["Caisse_port",-1.7,-8.2,20,1,.5,z],["Canon",-3.9,1.2,90,1,.6,z],["Canon",3.9,1.2,-90,1,.6,z],["Barque",6.9,-1.9,4,1.1,0,MER-.1]]
D.update({"_lisez-moi":"Fabriqué par outils/carte_navire.py. Le navire de Coralie, au large : le bateau est construit par outils/navire.py.","nom":"Le navire de Coralie","sous":"Au large de Port-Sablier",
"cadre":{"ouest":-15,"est":15,"sud":-17,"nord":21,"points_par_metre":80,"tuiles":[2,2]},"marche":{"ouest":-60,"est":-59,"sud":-60,"nord":-59},"navire":NA,
"disques":[{"ou":[0,120],"rayon":1,"sol":"pave"}],"chemins":[{"nom":"loin","largeur":1,"points":[[0,120],[1,121]]}],"planchers":[{"nom":"pont","de":[0,-9.2],"a":[0,6.9],"demi":2.2,"hauteur":z,"invisible":True},{"nom":"babord","de":[-2.4,-5.6],"a":[-2.4,6.9],"demi":2.2,"hauteur":z,"invisible":True},{"nom":"tribord","de":[2.4,-5.6],"a":[2.4,6.9],"demi":2.2,"hauteur":z,"invisible":True}],
"cote":{"mer":MER,"pente":.16,"terres":[[[-60,140],[60,140],[60,200],[-60,200]]]},"maisons":[],"objets":O,"lanternes":[],"herbes_hautes":[],"degage":[],"tapis":[]})
D["modeles"]["Canon"]=["../oga5/pirate/Models/GLB format/cannon-mobile.glb",1.15,0,{"peint":[.525,.8,.8]}]
V=D["vegetation"]
for k,v in V.items():
    if isinstance(v,dict):
        for c in("nombre","densite"):
            if c in v:v[c]=0
V["isoles"]=[]
cote={"mer":MER}
D["arenes"]={"_lisez-moi":"Décors des duels, photographiés par outils/arene.py.","ciels":D["arenes"]["ciels"],
"large":{"oeil":[0,-10.4,5.2],"vise":[0,3.4,3.1],"angle":58,"oter":[[1.5,-6.6],[2.0,-8.0],[-1.7,-8.2]],"vide":[],"au_large":True,"navire":{"ouvert":-6.5}},
"mer":{"oeil":[60,-24.1,120],"vise":[60,-24,0],"angle":14.25,"oter":[],"vide":[],"sans_planchers":True,"au_large":True,"navire":None}}
L=S+'/jeu/contenu/zones/navire/';os.makedirs(L,exist_ok=True);json.dump(D,open(L+'carte.json','w'),ensure_ascii=False,indent=1);print(len(O),'objets')

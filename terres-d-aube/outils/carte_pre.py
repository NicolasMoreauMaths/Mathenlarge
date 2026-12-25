# Écrit contenu/zones/pre/carte.json : le pré de la Fermière, vu de haut. Il ne sert que de décor au défi des enclos (arène « pre »).
import json,os,math
S=__import__('os').environ['ATELIER'];H=json.load(open(S+'/jeu/contenu/zones/halle/carte.json'));V=H['vegetation']
d,el=100,math.radians(55);ce=[0,.2]
D={**H,"_lisez-moi":"Fabriqué par outils/carte_pre.py. Le pré de la Fermière, vu de haut : le décor du défi des enclos. Positions en mètres : [est, nord].","nom":"Le pré","sous":"Le pré de la Fermière",
"cadre":{"ouest":-15,"est":15,"sud":-11,"nord":12,"points_par_metre":80,"tuiles":[1,1]},"marche":{"ouest":-9,"est":9,"sud":-6,"nord":6},"modeles":{"Botte":["crops/Nature Crops Pack - Jan 2020/FBX/Wheat_4.fbx",.9,0,{"touffe":15,"rayon":.27}]},"plans_maisons":{},
"disques":[{"ou":[-14.5,-6.6],"rayon":1.4,"sol":"terre"}],"chemins":[{"nom":"bord","largeur":.8,"points":[[-14,-6.4],[-6,-5.9],[2,-6.2],[14,-5.8]]}],"ruisseaux":[],"planchers":[],"plateaux":[],"maisons":[],"fermetures":{},
"objets":[["Barrel",-8.3,3.6,0,1,.4],["Bucket_Wooden_1",-7.7,3.1,20,1.2,.3],["FarmCrate_Carrot",-8.4,-3.9,20,1.1,.4],["FarmCrate_Apple",8.4,-4.1,-14,1.1,.4],["Bag",8.2,3.9,10,1.1,.3]],
"clotures":[],"lanternes":[],"massifs":[],"degage":[[0,.2,7.4],[-5,.2,6.2],[5,.2,6.2],[-8,0,4.4],[8,0,4.4]],
"arenes":{"_lisez-moi":"Vu de haut, de très loin : les carreaux du pré restent carrés d'un bout à l'autre.","ciels":H['arenes']['ciels'],"pre":{"oeil":[ce[0],round(ce[1]-d*math.cos(el),2),round(d*math.sin(el),2)],"vise":[ce[0],ce[1],0],"angle":round(2*math.degrees(math.atan(1920/108/2/d)),3),"vide":[[x,y,2.6] for x in(-5.4,-3.2,-1,1,3.2,5.4) for y in(-2.6,-.4,1.8,3.2)]}},
"vegetation":{**V,"isoles":[["CommonTree_2",-10.2,5.6,.8],["CommonTree_1",9.8,6.4,.75],["CommonTree_5",-10.4,-1.2,.7]]}}
os.makedirs(S+'/jeu/contenu/zones/pre',exist_ok=True);json.dump(D,open(S+'/jeu/contenu/zones/pre/carte.json','w'),ensure_ascii=False,indent=1)

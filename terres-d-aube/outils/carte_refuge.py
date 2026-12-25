# Écrit contenu/zones/refuge/carte.json : le grand pré où attendent les Familiers qui ne sont pas dans l'équipe. Il ne sert que de décor (arène « refuge », moteur/refuge.js).
import json,os,math
S=os.environ['ATELIER'];H=json.load(open(S+'/jeu/contenu/zones/halle/carte.json'));V=H['vegetation'];Q=json.load(open(S+'/jeu/contenu/zones/route2/carte.json'))
d,el=34,math.radians(31);vise=[0,1.2]
D={**H,"_lisez-moi":"Fabriqué par outils/carte_refuge.py. Le refuge : le pré où les Familiers attendent leur tour. Positions en mètres : [est, nord].","nom":"Le refuge","sous":"Le pré des Familiers",
"cadre":{"ouest":-22,"est":22,"sud":-12,"nord":26,"points_par_metre":80,"tuiles":[1,1]},"marche":{"ouest":-12,"est":12,"sud":-6,"nord":10},
"modeles":{**H['modeles'],"Botte":["crops/Nature Crops Pack - Jan 2020/FBX/Wheat_4.fbx",.9,0,{"touffe":15,"rayon":.27}]},
"disques":[{"ou":[-9.2,11.6],"rayon":2.0,"sol":"terre"},{"ou":[0,-5.4],"rayon":1.9,"sol":"terre"}],"chemins":[{"nom":"devant","largeur":1.5,"points":[[-16,-6.2],[-6,-5.6],[2,-5.8],[16,-5.4]]},{"nom":"grange","largeur":1.0,"points":[[-9.2,11.4],[-11.6,6],[-11.8,0],[-9.6,-5.6]]}],
"ruisseaux":[{"largeur":1.9,"points":[[21,20],[14.6,13.8],[12.6,9.4],[15.0,5.0],[21,2.2]]}],"planchers":[],"plateaux":[],"fermetures":{},
"maisons":[{"modele":"halle","ou":[-9.6,15.6],"tourne":0,"demi":[3.1,5.1]},{"modele":"chaumiere","ou":[2.4,18.2],"tourne":-8,"demi":[2.1,2.1]}],
"objets":[["Barrel",-5.9,11.2,0,1,.4],["Bucket_Wooden_1",-5.3,10.7,20,1.2,.3],["Botte",-12.4,10.4,0,1.2,.5],["Botte",-11.5,9.6,40,1.1,.5],["Botte",-12.9,9.2,80,1.0,.5],["FarmCrate_Carrot",-7.2,9.9,20,1.1,.4],["FarmCrate_Apple",-6.2,9.7,-14,1.1,.4],["Bag",-12.6,-3.4,10,1.1,.3],["Barrel",12.5,-3.6,0,1,.4],["Bench",6.6,13.2,8,1,.6]],
"clotures":[[[-13.2,-4.2],[-13.8,8.2]],[[-4.2,12.4],[10.6,12.8]],[[13.6,2.4],[13.2,-4.2]],[[-13.2,-4.2],[-3.2,-4.0]],[[3.2,-4.0],[13.2,-4.2]]],
"lanternes":[[-3.0,-4.3],[3.0,-4.3],[-4.0,12.8]],"massifs":[],"degage":[[0,3,8.6],[-6,2,6.6],[6,2,6.6],[0,8,4.5]],
"arenes":{"_lisez-moi":"Vu d'un peu haut : on voit tout le pré, la grange et le ruisseau.","ciels":H['arenes']['ciels'],"refuge":{"oeil":[vise[0],round(vise[1]-d*math.cos(el),2),round(d*math.sin(el),2)],"vise":[*vise,.4],"angle":36,"vide":[[x,y,2.4] for x in range(-10,11,2) for y in(-2,0,2,4,6,8)]}},
"sol":{"herbe":["#4a8a34","#8aa83c"],"sous_bois":["#4a8a34","#7fa53a"]},
"vegetation":{**V,"isoles":[["CommonTree_2",-15.6,3.4,.9],["CommonTree_1",9.6,16.6,.95],["CommonTree_5",15.8,-1.6,.8],["CommonTree_3",-2.4,16.8,.8]]}}
os.makedirs(S+'/jeu/contenu/zones/refuge',exist_ok=True);json.dump(D,open(S+'/jeu/contenu/zones/refuge/carte.json','w'),ensure_ascii=False,indent=1)

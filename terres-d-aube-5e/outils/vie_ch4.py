# Ecrit contenu/vie/givrepic5.json, givre.json, m_ruine.json, et cinq/lieux_ch4.json (repères du chapitre)
import json;S='/atelier/';V_=S+'essai5/contenu/vie/'
L={'givrepic':{'arrivee':[0.2,-19.2],'ivalu':[-1.8,7.9],'barriere':[-15.6,-14.9],'bataille':[9.0,-17.4],'roue':[-6.0,10.9],'zephirin':[-7.7,11.6]},
 'givre':{'entree':[0,-17.4],'dormeurs':[{'ou':[3.4,-7.6],'qui':'champouin','famille':'affine'},{'ou':[8.6,-11.6],'qui':'corbillot','famille':'double'},{'ou':[13.2,-11.2],'qui':'coqtempete','famille':'carre'}],'cour':[-4.0,-12.8],'flocon':[-5.0,-10.4],'gros':[-0.6,2.6]},
 'verriere':{'tison':[1.35,-4.75],'route':[[1.0,-6.6],[-1.6,-8.6],[-5.2,-9.2],[-3.6,-12.4],[-1.0,-10.6],[3.2,-11.2],[2.0,-14.4]]},
 'fonds':{'entree':[0.6,8.6],'route':[[3.2,7.2],[6.0,5.6],[8.6,3.4],[11.6,2.6],[14.6,2.4],[17.2,2.6]],'porte':[17.4,2.9]},
 'ruine':{'fauteuil':[2.2,5.2],'mur':[3.6,6.4]}}
json.dump(L,open(S+'cinq/lieux_ch4.json','w'),ensure_ascii=False,indent=1)
G={"_lisez-moi":"Voir contenu/vie/aurore.json.",
"gens":[
 {"id":"ivalu_v","qui":"ivalu_v","ou":[-2.6,8.4],"dir":0,"gestes":["Interact"],"parle":"ivalu_v","r":1.8,"salut":["Attention à la marche. Il y a quelqu'un qui dort dessous."]},
 {"id":"zephirin","qui":"zephirin","ou":[-7.9,11.5],"dir":0,"gestes":["Interact","Cheer"],"parle":"zephirin","r":1.9,"salut":["Deux cases sur huit ! La chance est généreuse !","Et la roue tourne ! Tourne, la roue !"]},
 {"id":"mila","qui":"mila","ou":[4.9,-7.9],"dir":0,"gestes":["Cheer","Throw"],"parle":"mila","r":1.6,"salut":["Neige-Fort ne se rend jamais !"]},
 {"id":"oscar","qui":"oscar","ou":[9.2,-7.1],"dir":0,"gestes":["Cheer"],"parle":"oscar","r":1.6},
 {"id":"anouk","qui":"anouk","ou":[13.4,-7.9],"dir":0,"gestes":["Cheer"],"parle":"anouk","r":1.6},
 {"id":"lug_a","qui":"lugeur_a","vitesse":1.4,"parle":"nanouk","trajet":[[-1.4,24.0,1,0],[-.3,19.0,0],[-2.9,14.0,.4],[-2.6,8.0,2,3],[-1.6,2.0,.5],[-2.6,8.0,1]],"salut":["Encore une descente ? Il fait déjà sombre."]},
 {"id":"lug_b","qui":"lugeur_b","vitesse":1.5,"parle":"aput","trajet":[[1.6,24.4,2,0],[.3,19.0,0],[2.9,14.0,.4],[4.6,10.2,3,2],[2.4,3.4,1,1],[4.6,10.2,1]],"salut":["Onze chutes ! Douze descentes !"]},
 {"id":"promene","qui":"villageoise_c","vitesse":1.2,"trajet":[[-4.6,3.6,3,6],[1.4,1.2,.5],[5.0,3.4,3,2],[1.2,-4.6,1]],"salut":["Le vin chaud, c'est par là. Pour toi, c'est du jus."]},
 {"id":"client","qui":"villageois_b","ou":[4.4,11.6],"dir":2,"gestes":["Interact"],"salut":["Trois gaufres, s'il vous plaît. Pour moi tout seul."]},
 {"id":"cliente","qui":"villageoise_a","ou":[-5.2,10.7],"dir":5,"gestes":["Cheer"],"salut":["J'ai perdu huit fois. La prochaine, c'est la bonne !"]},
 {"id":"petit","qui":"enfant_a","course":1,"boucle":1,"vitesse":3.0,"taille":.85,"trajet":[[-2.2,5.0,.5],[2.2,4.6,0],[2.8,8.4,.6],[-2.9,3.2,.2]],"salut":["Je suis une luge !"]}],
"bavards":[
 {"entre":["zephirin","cliente"],"pres":7,"lignes":[[[1,"J'ai encore perdu."],[0,"C'est que vous préparez une grande victoire !"]],[[0,"Personne n'a gagné, aujourd'hui."],[1,"Et hier ?"],[0,"Hier, j'étais fermé. Personne n'a gagné non plus."]]]},
 {"entre":["mila","oscar"],"pres":8,"ensemble":7,"lignes":[[[0,"Tu gardes le mur du milieu."],[1,"C'est toujours moi, le milieu."],[0,"C'est parce que tu es large."]]]},
 {"entre":["lug_a","lug_b"],"pres":7,"ensemble":4,"lignes":[[[0,"On ferme plus tôt, cette année."],[1,"Il y a moins de soleil. Tu l'as remarqué ?"],[0,"Tout le monde l'a remarqué. Personne n'en parle."]]]}],
"betes":[
 {"id":"ancien","qui":"ancien","ou":[-.8,-20.0],"suit":1,"cote":1.4,"parle":"ancien","r":1.5},
 {"id":"tison","qui":"chameche","ou":[1.0,-19.6],"suit":1,"taille":.9,"cote":.9,"caresse":["Il ronronne si fort qu'il se fait peur.","Il a de la neige sur le nez. Il l'ignore."],"cri":"chat","ton":1.7,"r":1.3},
 {"qui":"givrot","n":3,"ou":[-12.6,-6.4],"rayon":2.4,"repos":4,"caresse":["Il fond un peu. De plaisir.","Il est exactement à la bonne température."]},
 {"qui":"givrot","n":2,"ou":[14.6,-14.6],"rayon":1.8,"repos":4,"caresse":["Il se prend pour un bonhomme de neige."]},
 {"qui":"frimousson","n":2,"ou":[3.0,21.6],"rayon":1.6,"repos":5,"caresse":["Il a glissé exprès. Il recommence."]},
 {"qui":"lievreclair","n":2,"ou":[-7.4,-3.6],"rayon":2.4,"repos":3,"vitesse":1.4,"peur":1.5,"caresse":["Blanc sur blanc. Il est sûr que tu ne le vois pas."]},
 {"qui":"chien","ou":[6.6,8.6],"rayon":2.0,"vitesse":1.6,"repos":3,"caresse":["Ouaf ! Il a mangé une boule de neige. Il en veut une autre."]},
 {"qui":"grandgivre","ou":[-11.4,21.8],"rayon":1.0,"repos":9,"taille":1.7,"r":2,"caresse":["Il te tapote la tête. Tu t'enfonces de dix centimètres."]},
 {"qui":"chat","ou":[10.8,.2],"rayon":.8,"repos":9,"cri":"chat","caresse":["Elle a trouvé le seul endroit sec du village."]}],
"vols":[{"qui":"oiseau","n":6,"y":[-12,18],"haut":7,"vitesse":5,"toutes":[8,18],"ecart":.9},{"qui":"aigle","n":1,"y":[6,24],"haut":9,"vitesse":3.2,"toutes":[20,40]}],
"fumees":[{"ou":[x,y,z],"alpha":.42,"haut":3.4,"taille":1.1,"vie":6} for x,y,z in((-12.8,13.6,5.6),(13.9,3.9,5.6),(-13.3,3.9,5.6))],
"poussieres":[{"n":90,"zone":[-19,-20,19,26],"teinte":"0xffffff","alpha":.8}],
"lucioles":{"n":20,"zone":[-9,2,9,16],"teinte":"0xffe9a0"},
"lueurs":[{"ou":[x,y,z],"teinte":"0xffb45a","taille":t,"alpha":.5,"rythme":"soir"} for x,y,z,t in((0,10.6,3.0,6),(-12.5,10.6,1.4,3),(-12.6,.6,1.4,3),(11.6,10.6,1.4,4),(11.4,1.2,1.4,3.4),(15.2,-6.2,1.3,3),(-6.4,12.6,2,3.4),(5.8,12,1.8,3))]}
# Le quartier gelé : des dizaines de statues ; chaque réveil en réveille d'autres (groupe k : après le k-ième dormeur)
P=lambda q,x,y,k,**o:{"id":f"d{k}_{q}_{x}_{y}","qui":q,"ou":[x,y],"pierre":1,"rayon":1.6,"repos":4,"dir":0,"caresse":o.pop('c',["Il est encore un peu froid. Il s'en occupe."]),**o}
D=[P('givrot',2.2,-6.6,0),P('petalou',4.7,-6.5,0,c=["Il cherche une fleur. Il y a soixante ans qu'il n'en a pas vu."]),P('flotin',5.6,-7.4,0),P('champouin',1.0,-9.6,0),
 P('corbillot',7.4,-12.6,1),P('ranoflaque',9.8,-12.4,1,c=["Il saute sur place, pour vérifier que ça marche encore."]),P('givrot',10.6,-10.6,1),P('frimousson',6.4,-10.8,1),P('petalou',8.8,-14.0,1),
 P('coqtempete',14.4,-12.8,2,c=["Il gonfle ses plumes. Personne ne chante, ici. Il va s'en charger."]),P('rocaillou',15.6,-9.6,2),P('champouin',11.8,-13.2,2),P('ranoflaque',12.6,-9.6,2),P('flotin',14.9,-15.4,2),
 P('givrot',-4.0,-6.8,3),P('frimousson',-7.6,-6.4,3),P('petalou',-9.8,-5.4,3),P('champouin',-12.4,-6.6,3),
 P('ranoflaque',-3.4,5.6,4),P('corbillot',-3.0,8.8,4),P('petalou',3.6,5.2,4),P('flotin',3.0,3.4,4),P('champouin',-4.6,1.8,4),P('givrot',2.2,.4,4),P('frimousson',6.8,9.2,4),
 P('rocaillou',-1.6,15.6,5),P('corbillot',2.0,15.4,5),P('coqtempete',-9.0,3.2,5),P('givrot',8.6,6.6,5),P('champouin',4.4,-2.6,5)]
N={"_lisez-moi":"Voir contenu/vie/fonds.json. pierre : endormi, gris et immobile, tant que son groupe n'est pas réveillé.",
"gens":[],
"betes":[{"id":"flocon","qui":"flocon","ou":[-4.4,-10.6],"dir":0,"parle":"flocon","r":1.7}]+D+[
 {"qui":"rat","n":2,"ou":[-15.0,-2.4],"rayon":1.6,"repos":3,"vitesse":1.4,"peur":1.6,"cri":"rat"},
 {"qui":"oiseau","ou":[4.8,1.6],"rayon":1.6,"repos":4,"vitesse":1.1,"peur":1.8},
 {"qui":"chat","ou":[8.0,11.0],"rayon":.8,"repos":9,"cri":"chat","caresse":["Elle dort sur le seul tuyau tiède du quartier."]}],
"vols":[{"qui":"oiseau","n":3,"y":[-6,14],"haut":6,"vitesse":4,"toutes":[16,34],"ecart":.9}],
"poussieres":[{"n":110,"zone":[-19,-19,19,26],"teinte":"0xdfe9ff","alpha":.7}],
"fumees":[{"ou":[x,y,1.4],"alpha":.3,"haut":2.4,"taille":1.2,"vie":5,"teinte":"0x9fd8ff"} for x,y in((6.6,12.8),(-6.9,5.0),(-17.6,-10.6))],
"etincelles":[{"ou":[-12.5,11.9,2.4],"toutes":[6,14],"n":7,"teinte":"0xff9ad8"},{"ou":[2.6,8.2,2],"toutes":[9,20],"n":6,"teinte":"0x9fd8ff"}],
"lueurs":[{"ou":[0,18,3.6],"teinte":"0x59d8ff","taille":7,"alpha":.26,"rythme":"neon"},{"ou":[2.6,8.2,1.4],"teinte":"0x59d8ff","taille":2.6,"alpha":.35},{"ou":[-13.0,10.8,1.4],"teinte":"0xff5fc4","taille":4,"alpha":.22,"rythme":"neon"}]}
R={"_lisez-moi":"Voir contenu/vie/m_celeste.json. La maison abandonnée.","gens":[],"betes":[{"qui":"rat","ou":[-2.6,1.6],"rayon":1.0,"repos":4,"vitesse":1.3,"peur":1.6,"cri":"rat"},{"qui":"oiseau","ou":[.9,2.2],"rayon":.9,"repos":5,"vitesse":1.0,"peur":1.4}],"poussieres":[{"n":46,"zone":[-4,0,4,8],"teinte":"0xdfe9ff","alpha":.7}]}
for n,d in(('givrepic5',G),('givre',N),('m_ruine',R)):json.dump(d,open(V_+n+'.json','w'),ensure_ascii=False,indent=1);print(n,len(d['gens']),len(d['betes']))

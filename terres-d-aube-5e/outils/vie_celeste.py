# Ecrit contenu/vie/aurore.json et contenu/vie/m_celeste.json
import json;S='/atelier/essai5/contenu/vie/'
A={"_lisez-moi":"Voir contenu/vie/fonds.json. qui « ancien » et « premier » : le héros de 6e et son premier Familier, selon la partie.",
"gens":[
 {"id":"helene","qui":"helene","ou":[12.9,1.85],"dir":4,"gestes":["Interact"],"parle":"helene","r":1.9},
 {"id":"malo","qui":"vieux_malo","ou":[2.9,-1.4],"dir":7,"parle":"malo","salut":["Céleste ! Ma revanche !","Je t'attends depuis midi moins dix."]},
 {"id":"ninon","qui":"villageoise_c","ou":[-5.2,-8.2],"dir":0,"parle":"ninon","salut":["Mes poules ! Attrapez mes poules !"]},
 {"id":"achille","qui":"villageois_b","ou":[-5.6,2.0],"dir":0,"bloque":False,"parle":"achille","salut":["Cerises ! Tomates ! Et des citrouilles qui ont vu du pays !"],"r":2},
 {"id":"cliente","qui":"villageoise_a","vitesse":1.4,"trajet":[[-4.6,1.0,5,4],[3.6,-3.6,2],[5.4,2.0,4,4],[12.0,-.4,2],[4.4,-2.6,1]],"salut":["Bonjour Céleste. Tu diras à ta mère que ma lampe marche.","Quel beau temps. On en profite, hein ?"]},
 {"id":"promeneur","qui":"villageois_b","vitesse":1.25,"trajet":[[1.3,18.4,3],[1.4,10.0,1],[-3.6,-3.4,2],[-12.6,.6,4],[-6.8,-.4,1]],"salut":["Le soleil s'est levé tard, ce matin. Ou alors c'est moi qui me lève tôt."]},
 {"id":"milo","qui":"enfant_a","course":1,"boucle":1,"vitesse":3.3,"taille":.86,"trajet":[[-3,-4.6,0],[3.2,-4.8,.3],[5.2,-.6,0],[2.6,-.2,1.4],[-2.6,-1.2,.2]],"salut":["C'est moi, l'Aubélion ! Grrr !"]},
 {"id":"lise","qui":"enfant_b","course":1,"boucle":1,"vitesse":3.2,"taille":.84,"trajet":[[2.6,-.2,.4],[-2.6,-1.2,0],[-3,-4.6,1.1],[3.2,-4.8,0],[5.2,-.6,.4]],"salut":["On joue à la nuit ! C'est quand tout le monde crie !"]},
 {"id":"pecheur","qui":"pecheur","ou":[34.4,-4.5],"dir":2,"geste":"Sit_Floor_Idle","bloque":False,"regarde":False,"parle":"pecheur","r":1.8}],
"bavards":[
 {"entre":["milo","lise"],"pres":7,"ensemble":5,"lignes":[[[0,"Maman dit qu'avant, il faisait jour plus tôt."],[1,"Avant quoi ?"],[0,"Avant nous."]],[[1,"L'Aubélion, il mange quoi ?"],[0,"Des nuages !"],[1,"C'est pour ça qu'il fait beau, alors."]]]},
 {"entre":["achille","cliente"],"pres":6,"ensemble":3.4,"lignes":[[[1,"Trois tomates, s'il te plaît."],[0,"J'en mets quatre, il y en a une qui boude."]],[[1,"Tu viens, ce soir, voir l'Aubélion ?"],[0,"Je viens tous les soirs. Et chaque soir je dis que je viens par hasard."]]]}],
"betes":[
 {"id":"tison","qui":"chameche","ou":[18.2,2.6],"suit":1,"taille":.9,"caresse":["Il ronronne si fort qu'il se fait peur.","Tison vérifie que tu es toujours là. Tu es toujours là."],"cri":"chat","ton":1.7},
 {"id":"chien","qui":"chien","ou":[1.6,-8.0],"rayon":5,"vitesse":1.5,"repos":3,"caresse":["Ouaf !","Il pose sa patte sur ton pied. Tu n'as plus le droit de partir."]},
 {"qui":"chat","ou":[9.0,1.6],"rayon":2,"repos":7,"caresse":["Rrrr…","Il te montre son ventre. C'est un piège."],"cri":"chat"},
 {"qui":"chat2","ou":[21.6,1.2],"rayon":2.4,"repos":7,"caresse":["Miaou.","Elle sent le poisson. Le pêcheur doit être content d'elle."],"cri":"chat"},
 {"id":"coq","qui":"coq","ou":[-12.4,-3.4],"rayon":2.2,"repos":4,"gestes":["Chante"],"envie":.4,"peur":1.2,"chant":"Cocorico !"},
 {"qui":"cheval","ou":[-9.6,14.6],"rayon":1.6,"repos":8,"caresse":["Il souffle dans tes cheveux.","Il cherche une pomme dans ta poche. Raté."]},
 {"qui":"vache","ou":[-13.6,-.6],"rayon":1.7,"repos":9,"vitesse":.5,"caresse":["Meuh.","Elle te regarde comme si tu lui devais quelque chose."]},
 {"qui":["lievreclair","petalou"],"n":2,"ou":[6.2,12.6],"rayon":2.2,"repos":4,"vitesse":1.1,"caresse":["Il saute sur place.","Un Familier en liberté. Au village, plus personne ne les attache."]},
 {"qui":["flotin"],"ou":[24.4,12.6],"rayon":1.8,"repos":4,"caresse":["Flotin t'éclabousse. C'est sa façon de dire bonjour."]},
 {"qui":"luciolin","ou":[-1.6,8.4],"rayon":2.4,"repos":3,"caresse":["Il s'allume un peu plus fort."]},
 {"qui":"dardabeille","ou":[-3.4,12.2],"rayon":1.6,"repos":2,"vitesse":1,"caresse":["Bzzz ! Elle a du travail, elle."]}],
"vols":[{"qui":"oiseau","n":6,"y":[-10,12],"haut":6.5,"vitesse":5.5,"toutes":[7,16],"ecart":.9},{"qui":"aigle","n":1,"y":[2,18],"haut":8,"vitesse":3.2,"toutes":[20,40]}],
"fumees":[{"ou":[13.6,-5.4,5.6],"teinte":"0xffffff","alpha":.4,"haut":3.4,"taille":1.1,"vie":6},{"ou":[-18.9,-5.0,6.6],"teinte":"0xffffff","alpha":.35,"haut":3.2,"taille":1,"vie":6},{"ou":[21.9,3.1,.6],"teinte":"0xffffff","alpha":.4,"haut":1.6,"taille":.45}],
"helices":[{"ou":[-21.4,11.7,6.9],"r":2.31,"vitesse":1.0},{"ou":[22,16.7,6.9],"r":2.31,"vitesse":1.2},{"ou":[-4.6,19.5,4.7],"r":2.04,"vitesse":1.5}],
"feuilles":{"n":26,"zone":[-10,-10,22,14],"teintes":["0xd9483b","0xf07a4a","0xffc27a","0xa8d86a"]},
"lucioles":{"n":26,"zone":[-13,-12,22,16],"teinte":"0xffe9a0"},
"lueurs":[{"ou":[6.9,-1.6,2.9],"teinte":"0xffc070","taille":3.4,"alpha":.5,"rythme":"soir"},{"ou":[-6.6,-1.9,2.9],"teinte":"0xffc070","taille":3.4,"alpha":.5,"rythme":"soir"},{"ou":[11.4,1.5,2.6],"teinte":"0xffc070","taille":3.2,"alpha":.45,"rythme":"soir"},{"ou":[-5.6,-9.6,2.9],"teinte":"0xffc070","taille":3.2,"alpha":.45,"rythme":"soir"},{"ou":[6.4,-8.8,2.9],"teinte":"0xffc070","taille":3.2,"alpha":.45,"rythme":"soir"},{"ou":[22.3,-1.4,2.6],"teinte":"0xffc070","taille":3.2,"alpha":.45,"rythme":"soir"}]}
M={"_lisez-moi":"Voir contenu/vie/aurore.json.",
"gens":[{"id":"ancien","qui":"ancien","ou":[2.0,6.55],"dir":1,"parle":"ancien","r":1.8}],
"betes":[{"id":"premier","qui":"premier","ou":[4.2,6.5],"dort":1,"dir":0,"caresse":["Zzz… Il ouvre un œil, te reconnaît, et le referme.","Il a soixante ans de siestes derrière lui."],"r":1.6}],
"flammes":[{"ou":[4.35,7.6,.35],"taille":.55}],
"lueurs":[{"ou":[4.35,7.2,.6],"teinte":"0xff9a4a","taille":4.2,"alpha":.35,"vitesse":5},{"ou":[6.4,6.9,1.9],"teinte":"0xffc070","taille":2.6,"alpha":.5,"rythme":"soir"}],
"poussieres":[{"n":26,"zone":[-4,3,3,7.6],"teinte":"0xffe6b8","alpha":.6,"jour":1}]}
json.dump(A,open(S+'aurore.json','w'),ensure_ascii=False,indent=1);json.dump(M,open(S+'m_celeste.json','w'),ensure_ascii=False,indent=1)

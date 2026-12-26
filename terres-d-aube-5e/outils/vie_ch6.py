# Ce qui vit dans les trois lieux du chapitre 6 : le navire, l'île du Sanctuaire, le sommet interdit. Même forme que les autres fichiers de contenu/vie.
import json;S='/atelier/essai5/contenu/vie/'
NA={"_lisez-moi":"Le navire de Coralie, emprunté par Malo, dans le brouillard.",
"gens":[
 {"id":"malo","qui":"vieux_malo","ou":[1.3,5.2],"dir":0,"gestes":["Interact"],"parle":"malo6","r":1.9},
 {"id":"mousse","qui":"pecheur","ou":[-3.3,-1.4],"dir":1,"taille":.8,"parle":"matelot","r":1.6}],
"betes":[
 {"id":"ancien","qui":"ancien","ou":[-1.6,-.6],"suit":1,"cote":1.3,"parle":"ancien6","r":1.5},
 {"id":"tison","qui":"chameche","ou":[.2,1.4],"rayon":.05,"repos":40,"taille":.9,"caresse":["Il est assis au milieu du pont, le plus loin possible de tous les bords.","Il a une goutte d'eau sur l'oreille. Il fait semblant de ne pas la sentir."],"cri":"chat","ton":1.7,"r":1.3}],
"vols":[{"qui":"oiseau","n":3,"y":[-10,12],"haut":7,"vitesse":4.2,"toutes":[9,18],"ecart":.8}],
"poussieres":[{"n":150,"zone":[-14,-16,14,20],"teinte":"0xe9eeff","alpha":.55}]}
IL={"_lisez-moi":"L'île du Sanctuaire, le Jour zéro : le chantier de Vesper, le camp des gardes, la cage.",
"gens":[
 {"id":"garde","qui":"garde","ou":[1.1,7.4],"dir":0,"gestes":["Interact"],"parle":"garde6","r":1.9},
 {"id":"basile","qui":"basile","ou":[-6.0,7.4],"dir":1,"gestes":["Interact"],"parle":"ouvrier6","r":1.8},
 {"id":"helene","qui":"helene","ou":[2.6,15.3],"dir":6,"gestes":["Interact"],"r":1.8}],
"betes":[
 {"id":"ancien","qui":"ancien","ou":[21.2,-13.6],"suit":1,"cote":1.4,"parle":"ancien6","r":1.5},
 {"id":"tison","qui":"chameche","ou":[19.2,-13.8],"suit":1,"taille":.9,"cote":.9,"caresse":["Il renifle le vent. Il connaît cette odeur : c'est celle de l'Aubélion.","Il marche tout près de toi. Il ne le fait jamais."],"cri":"chat","ton":1.7,"r":1.3},
 {"id":"aubelion","qui":"aubelion","ou":[0,16.2],"dir":0,"rayon":.05,"repos":40,"parle":"aubelion6","r":2.4},
 {"qui":"pousselin","n":2,"ou":[10.6,3.4],"rayon":2.0,"repos":4,"caresse":["Il regarde la machine. Il n'ose pas brouter trop près."]},
 {"qui":"ranoflaque","n":2,"ou":[-12.4,-9.6],"rayon":1.6,"repos":5,"caresse":["Il ne chante pas ce soir. Personne ne chante, sur l'île."]},
 {"qui":"chat","ou":[-14.6,1.6],"rayon":1.4,"repos":5,"caresse":["Le chat du camp. Il a compris que les gardes avaient du poisson."],"cri":"chat"}],
"vols":[{"qui":"oiseau","n":4,"y":[-14,20],"haut":9,"vitesse":4.6,"toutes":[8,18],"ecart":.9}],
"fumees":[{"ou":[-10.6,-1.4,.9],"alpha":.3,"haut":2.4,"taille":.7,"vie":5}],
"poussieres":[{"n":90,"zone":[-22,-18,22,28],"teinte":"0xffe9c0","alpha":.5}]}
SO={"_lisez-moi":"Le sommet interdit de Zénith : la même île, soixante ans plus tard. Personne n'y monte, sauf un robot.",
"gens":[
 {"id":"balai","qui":"robot","vitesse":.7,"parle":"robot6","r":1.7,"trajet":[[9.4,-6.2,3,6],[11.2,-6.2,3,2]],"salut":["« TOUT VA BIEN. »"]}],
"betes":[
 {"qui":"rat","n":2,"ou":[-11.4,6.4],"rayon":1.8,"vitesse":2.4,"repos":2,"peur":1.8},
 {"id":"lucio","qui":"luciolin","ou":[4.6,12.4],"rayon":2.2,"repos":2,"vitesse":.8,"caresse":["Il tourne autour de la fleur bleue. C'est la dernière lumière qui lui plaît."]},
 {"qui":"corbillot","n":2,"ou":[-8.6,-9.4],"rayon":1.6,"repos":4,"peur":1.6,"caresse":["Ils nichent dans les antennes. Midi ne les a jamais remarqués."]}],
"vols":[{"qui":"drone","n":2,"y":[-6,22],"haut":8,"vitesse":2.6,"toutes":[10,22],"ecart":1.2}],
"poussieres":[{"n":110,"zone":[-20,-17,20,27],"teinte":"0x9fd8ff","alpha":.6}]}
for n,o in(('navire6',NA),('ile6',IL),('sommet6',SO)):json.dump(o,open(S+n+'.json','w'),ensure_ascii=False,separators=(',',':'));print(n,len(o['gens']),'gens',len(o['betes']),'betes')

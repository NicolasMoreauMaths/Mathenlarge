# Ecrit contenu/vie/vive3.json et contenu/vie/echasses3.json : les gens et les bêtes des rives de la Vive.
import json;S='/atelier/essai5/contenu/vie/'
V={"_lisez-moi":"Voir contenu/vie/aurore.json. La Vive, entre Bourg-Aurore et l'écluse : la rive nord vit comme avant, la rive sud est le chantier du chemin de fer.",
"gens":[
 {"id":"nour","qui":"nour","ou":[-28.45,9.0],"dir":1,"gestes":["Interact"],"parle":"nour","r":1.9},
 {"id":"lav_a","qui":"villageoise_a","ou":[-15.9,5.35],"dir":0,"gestes":["Interact"],"r":1.7,"salut":["La Vive est plus froide qu'avant. Ou alors c'est mes mains.","Leur train, il lavera le linge, aussi ?"]},
 {"id":"lav_b","qui":"villageoise_c","ou":[-13.3,4.55],"dir":0,"gestes":["Interact"],"r":1.7,"salut":["Une chaussette est partie à l'eau. Si tu la croises, elle est rayée."]},
 {"id":"pecheur","qui":"pecheur","ou":[-7.4,1.9],"dir":0,"geste":"Sit_Floor_Idle","bloque":False,"regarde":False,"r":1.8,"salut":["Depuis que le pont est tombé, ça mord mieux.","Chut."]},
 {"id":"ondine","qui":"ondine","ou":[18.7,8.15],"dir":0,"gestes":["Interact"],"parle":"ondine","r":1.9},
 {"id":"gamin_a","qui":"enfant_a","course":1,"boucle":1,"vitesse":3.0,"taille":.85,"trajet":[[-22.5,9.0,.4],[-14,6.9,0],[-9.6,6.0,.8],[-14,7.2,0]],"salut":["Je fais la course avec le radeau ! Je gagne !"]},
 {"id":"gamin_b","qui":"enfant_b","ou":[-1.6,5.6],"dir":0,"taille":.85,"gestes":["Cheer"],"salut":["Bon voyage ! Rapportez du pain !","Les rochers, il faut passer à côté. C'est mon conseil."]},
 {"id":"promeneur","qui":"villageois_b","vitesse":1.2,"trajet":[[-8.6,15.5,2],[-8.1,8.6,3,0],[-8.4,12,1]],"salut":["Je viens voir le pont tous les matins. Il ne repousse pas."]},
 {"id":"ouvrier_a","qui":"ouvrier","ou":[3.6,-11.9],"dir":2,"gestes":["Interact"],"r":1.7,"salut":["Le rail arrive à Halle-Grain dans un mois. C'est écrit."]},
 {"id":"ouvrier_b","qui":"ouvrier","vitesse":1.1,"trajet":[[10,-11.2,3,4],[17,-10.6,2],[24,-9.6,3,4],[17,-10.8,1]],"salut":["On ne parle pas pendant le service."]},
 {"id":"ouvrier_c","qui":"ouvrier","ou":[27.6,-8.8],"dir":3,"gestes":["Interact"],"r":1.7,"salut":["Compagnie Vesper. Défense de regarder."]}],
"bavards":[
 {"entre":["lav_a","lav_b"],"pres":11,"lignes":[[[0,"Tu as vu ? Ils posent leurs rails la nuit, maintenant."],[1,"La nuit est de plus en plus longue. Ils en profitent."]],[[1,"Mon drap sent le poisson."],[0,"C'est la rivière qui sent ton drap."]],[[0,"Nour prête encore son radeau ?"],[1,"Il revient toujours. Je ne sais pas comment elle fait."]]]},
 {"entre":["ouvrier_a","ouvrier_b"],"pres":14,"ensemble":5,"lignes":[[[0,"Il manque un boulon."],[1,"Il manque toujours un boulon."]],[[1,"C'est qui, ceux-là, sur le radeau ?"],[0,"Des gens qui vont moins vite que le train."],[1,"Le train ne roule pas encore."],[0,"Des gens qui vont plus vite que le train, alors."]]]}],
"betes":[
 {"id":"ancien","qui":"ancien","ou":[-9.4,18.4],"suit":1,"cote":1.4,"parle":"ancien_vive","r":1.5},
 {"qui":"chien","ou":[-25.4,10.6],"rayon":2.0,"vitesse":1.5,"repos":4,"caresse":["Ouaf !","C'est le chien de Nour. Il garde le ponton. De loin."]},
 {"id":"chat_moulin","qui":"chat","ou":[21.6,8.3],"rayon":.5,"repos":9,"caresse":["Rrrr…","Il regarde la roue tourner. Sa tête tourne avec."],"cri":"chat"},
 {"qui":"poule","n":4,"ou":[11.6,15.4],"rayon":2.2,"repos":2,"gestes":["Picore"],"peur":1.3,"cri":"poule"},
 {"qui":"coq","ou":[14.6,16.4],"rayon":1.2,"repos":4,"peur":1.2},
 {"qui":"vache","n":2,"ou":[-19.5,14.2],"rayon":3.2,"repos":8,"caresse":["Meuh.","Elle regarde passer les radeaux. Elle n'a jamais vu de train."]},
 {"qui":"cheval","ou":[-3.4,7.6],"rayon":1.6,"repos":9,"caresse":["Un cheval de halage. Avant, il tirait les barques. Maintenant, il broute."]},
 {"qui":["pousselin","petalou"],"n":3,"ou":[-30.5,15.0],"rayon":2.2,"repos":4,"caresse":["Il a les pattes mouillées. Il boude."]},
 {"qui":"flotin","n":2,"ou":[-24.2,7.9],"rayon":.8,"repos":5,"caresse":["Il attend qu'un radeau l'éclabousse."]}],
"vols":[{"qui":"oiseau","n":8,"y":[-10,16],"haut":7,"vitesse":5.5,"toutes":[6,14],"ecart":.9},{"qui":"aigle","n":1,"y":[4,18],"haut":8.5,"vitesse":3.2,"toutes":[22,44]}],
"fumees":[{"ou":[12.2,13.4,7.6],"alpha":.36,"haut":3.2,"taille":1.0,"vie":6}],
"feuilles":{"n":22,"zone":[-34,2,26,18],"teintes":["0xd9483b","0xf07a4a","0xffc27a","0xa8d86a"]}}
E_={"_lisez-moi":"Voir contenu/vie/aurore.json. Après l'écluse de la Compagnie : l'île, les rapides, les roseaux, et Les Échasses, le village monté sur pilotis quand le pré a été noyé.",
"gens":[
 {"id":"leonce","qui":"leonce","ou":[-27.4,4.75],"dir":0,"gestes":["Interact"],"parle":"leonce","r":1.9,"bloque":False},
 {"id":"solene","qui":"solene","ou":[26.3,8.4],"dir":7,"gestes":["Interact"],"parle":"solene","r":2.0},
 {"id":"echasse_b","qui":"villageois_b","vitesse":1.15,"trajet":[[20.6,11.1,2],[26,11.3,1],[33.6,11.6,3,0],[26,11.3,1]],"salut":["Le pont grince. C'est normal. C'est quand il ne grince plus qu'il faut courir.","On a gardé la clôture. Par habitude."]},
 {"id":"echasse_c","qui":"villageoise_c","ou":[30.4,14.3],"dir":0,"gestes":["Interact"],"r":1.8,"salut":["Poisson frais ! Il a nagé jusqu'ici tout seul.","Avant, je vendais des œufs. Les poules n'aiment pas l'eau."]},
 {"id":"echasse_p","qui":"pecheur","ou":[30.9,7.1],"dir":0,"geste":"Sit_Floor_Idle","bloque":False,"regarde":False,"r":1.8,"salut":["Je pêche dans mon ancien jardin. Ça mord là où il y avait les carottes."]},
 {"id":"echasse_e","qui":"enfant_b","course":1,"boucle":1,"vitesse":2.8,"taille":.85,"trajet":[[22.4,13,.5],[23.6,16.4,0],[22.6,11.4,.4],[29.6,11.5,0],[30.6,16.2,.6],[29.4,11.6,0]],"salut":["Interdit de courir sur le pont ! C'est moi qui l'ai dit !"]},
 {"id":"leon","qui":"leon","ou":[33.75,-3.3],"dir":6,"gestes":["Interact"],"parle":"leon","r":1.9},
 {"id":"commis","qui":"villageois_b","ou":[34.3,-6.4],"dir":7,"gestes":["Interact"],"r":1.7,"salut":["La charrette est prête. Le cheval, presque."]},
 {"id":"ilien","qui":"pecheur","ou":[1.0,9.3],"dir":4,"geste":"Sit_Floor_Idle","bloque":False,"regarde":False,"r":1.8,"salut":["Avant l'écluse, mon île était une colline.","Les rapides emportent tout. Même mes bouchons."]}],
"bavards":[
 {"entre":["echasse_c","echasse_b"],"pres":12,"ensemble":5,"lignes":[[[1,"Il est d'où, ton poisson ?"],[0,"De sous ta maison."],[1,"Alors il est un peu à moi."]],[[0,"La Compagnie dit que l'eau va redescendre."],[1,"La Compagnie dit beaucoup de choses. Elle les écrit, même."]]]},
 {"entre":["leon","commis"],"pres":12,"ensemble":5,"lignes":[[[1,"Et la charrette, elle paie le péage ?"],[0,"Elle ne flotte pas. Je vérifierai quand même."]],[[0,"Cent mètres, un sou. Deux cents mètres, deux sous."],[1,"Et zéro mètre ?"],[0,"Zéro mètre, c'est suspect."]]]}],
"betes":[
 {"id":"ancien","qui":"ancien","ou":[33.6,-1.6],"suit":1,"cote":1.4,"parle":"ancien_vive","r":1.5},
 {"qui":"ranoflaque","n":3,"ou":[23.3,15.6],"rayon":1.6,"repos":4,"caresse":["Croâ.","Elle est ravie. C'est bien la seule."]},
 {"qui":"ranoflaque","n":2,"ou":[30.6,8.6],"rayon":1.2,"repos":5,"caresse":["Elle habitait le pré. Elle habite toujours le pré."]},
 {"qui":"chat2","ou":[29.6,16.6],"rayon":1.0,"repos":8,"caresse":["Miaou.","Un chat sur pilotis. Il déteste chaque planche."],"cri":"chat"},
 {"qui":"cheval","ou":[35.0,-8.4],"rayon":.8,"repos":9,"caresse":["Le cheval du commis. Il attend la farine. Il espère de l'avoine."]},
 {"qui":"lievreclair","n":2,"ou":[4.0,2.2],"rayon":2.2,"repos":4,"vitesse":1.2,"peur":1.3,"caresse":["Il est né sur l'île. Il n'a jamais vu l'autre rive."]},
 {"qui":"chien","ou":[33.9,-9.6],"rayon":1.8,"vitesse":1.5,"repos":4,"caresse":["Ouaf !","Il sent la farine à travers les sacs."]},
 {"qui":"flotin","n":2,"ou":[24.4,11.2],"rayon":.7,"repos":5,"caresse":["Depuis que le pré est noyé, il se croit à la mer."]}],
"vols":[{"qui":"oiseau","n":8,"y":[-12,16],"haut":7,"vitesse":5.5,"toutes":[6,14],"ecart":.9}],
"fumees":[{"ou":[22.6,15.4,5.4],"alpha":.34,"haut":3,"taille":.9,"vie":6},{"ou":[30.7,15.6,5.4],"alpha":.34,"haut":3,"taille":.9,"vie":6}],
"lucioles":{"n":14,"zone":[-12,6,14,13],"teinte":"0xd8ffb0"}}
for n,o in(('vive3',V),('echasses3',E_)):json.dump(o,open(S+n+'.json','w'),ensure_ascii=False,separators=(',',':'));print(n,len(o['gens']),'gens',len(o['betes']),'betes')

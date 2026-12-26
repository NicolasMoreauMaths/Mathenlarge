# Ce qui vit dans les deux lieux du chapitre 7 : Port-Sablier sous les lanternes (à trois âges de Céleste), et le quai sec. Même forme que les autres fichiers de contenu/vie.
# « ages » : à quels âges de Céleste l'habitant est là (le chapitre cache les autres).
import json;S='/atelier/essai5/contenu/vie/'
PO={"_lisez-moi":"Port-Sablier, le quai du Phare, pendant la longue nuit. Céleste y a vingt, trente-cinq, puis cinquante ans.",
"gens":[
 {"id":"pecheur7","qui":"pecheur","ou":[5.4,-5.9],"dir":0,"gestes":["Interact"],"parle":"pecheur7","r":1.8},
 {"id":"allumeuse7","qui":"ondine","ou":[-4.6,-3.4],"dir":0,"parle":"allumeuse7","r":1.8,"trajet":[[-4.6,-3.4,0,5],[-10.4,-3.4,0,5],[-16.2,-3.4,0,4],[-9.0,1.6,2],[1.6,-3.4,0,5],[7.4,-3.4,0,4]]},
 {"id":"gamin7","qui":"enfant_a","ou":[-2.4,1.4],"dir":1,"taille":.82,"parle":"gamin7","r":1.6,"ages":[20,50],"trajet":[[-2.4,1.4,1,4],[2.6,2.4,6,3],[-.6,-1.6,0,3]]},
 {"id":"gamine7","qui":"enfant_b","ou":[1.2,.6],"dir":6,"taille":.8,"parle":"gamin7","r":1.6,"ages":[35,50]},
 {"id":"marchande7","qui":"villageoise_c","ou":[-1.9,3.6],"dir":0,"gestes":["Interact"],"parle":"marchande7","r":1.7}],
"betes":[
 {"id":"chat7","qui":"chat","ou":[-17.6,-3.6],"rayon":.4,"repos":30,"caresse":["Le chat du quai. Il dort sur le filet le plus cher.","Il ouvre un œil. Il décide que tu n'es pas un poisson. Il le referme."],"cri":"chat"},
 {"qui":"poule","n":3,"ou":[-8.6,10.6],"rayon":2.2,"repos":3,"peur":1.4,"caresse":["Elle pond quand même. Elle n'a jamais su quelle heure il était."],"cri":"poule"},
 {"qui":"coq","ou":[-6.4,12.0],"rayon":1.6,"repos":5,"caresse":["Il chante quand on allume la première lanterne. Il s'est fait une raison."]},
 {"qui":"chien","ou":[6.9,-4.4],"rayon":1.0,"repos":8,"caresse":["Le chien du pêcheur. Il surveille le seau."],"cri":"chien"},
 {"qui":"luciolin","n":3,"ou":[7.6,12.4],"rayon":2.6,"repos":2,"vitesse":.8,"caresse":["Ils tournent autour du palmier. Ici, on les compte parmi les lanternes."]},
 {"qui":"flotin","n":2,"ou":[15.4,-4.6],"rayon":1.5,"repos":4,"caresse":["Il regarde la mer. Il attend qu'elle fasse quelque chose."]}],
"vols":[{"qui":"oiseau","n":3,"y":[-16,8],"haut":8,"vitesse":4.4,"toutes":[9,20],"ecart":.9}],
"fumees":[{"ou":[-15.4,3.6,1.0],"alpha":.3,"haut":2.4,"taille":.7,"vie":5}],
"poussieres":[{"n":90,"zone":[-22,-8,22,24],"teinte":"0xffd9a0","alpha":.5}]}
SE={"_lisez-moi":"Le quai sec : le quai du Phare soixante ans après, le jour où Zénith s'est éteinte.",
"gens":[
 {"id":"robot7","qui":"robot","ou":[-11.6,-2.2],"dir":0,"parle":"robot7","r":1.9}],
"betes":[
 {"qui":"rat","n":3,"ou":[-3.6,1.6],"rayon":2.4,"repos":2,"peur":2.0,"caresse":["Il n'a pas peur du noir. Il n'a jamais connu que ça, ou presque."]},
 {"qui":"corbillot","n":2,"ou":[4.6,-2.4],"rayon":1.6,"repos":4,"peur":1.6,"caresse":["Ils nichaient dans les antennes. Ce soir, ils ne savent plus où regarder."]},
 {"qui":"chat2","ou":[13.9,-3.4],"rayon":.8,"repos":14,"caresse":["Un chat maigre, couché sur l'établi. Il a l'air d'attendre quelqu'un depuis longtemps."],"cri":"chat"}],
"poussieres":[{"n":120,"zone":[-22,-17,22,13],"teinte":"0x9fd8ff","alpha":.5}]}
for n,o in(('port7',PO),('sec7',SE)):json.dump(o,open(S+n+'.json','w'),ensure_ascii=False,separators=(',',':'));print(n,len(o['gens']),'gens',len(o['betes']),'betes')

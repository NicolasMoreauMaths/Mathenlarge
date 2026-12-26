# Ecrit contenu/vie/machine5.json, chiffres.json, m_galerie.json : les habitants du chapitre 5
import json;V='/atelier/essai5/contenu/vie/'
G={"_lisez-moi":"Voir contenu/vie/aurore.json.","gens":[
 {"id":"helene","qui":"helene","ou":[1.9,7.2],"dir":4,"gestes":["Interact"],"parle":"helene5","r":1.8,"salut":["Où est passée la clé de douze ? … Dans ma main. D'accord."]},
 {"id":"vesper","qui":"vesper_v","ou":[4.2,4.6],"dir":7,"gestes":[],"r":1.8,"salut":["Un bonbon ?"]},
 {"id":"firmin","qui":"firmin","ou":[-6.2,9.3],"dir":0,"gestes":["Interact"],"parle":"firmin","r":1.8,"salut":["Attention, ça éclabousse. Ça ne mouille pas, mais ça brille."]},
 {"id":"odette","qui":"odette","ou":[3.6,7.3],"dir":1,"gestes":["Interact"],"parle":"odette","r":1.8,"salut":["Personne ne touche aux vannes. Personne sauf moi."]},
 {"id":"basile","qui":"basile","ou":[-4.6,2.4],"dir":6,"gestes":["Interact"],"parle":"basile","r":1.8,"salut":["Une caisse, deux caisses… J'ai perdu le compte."]},
 {"id":"porteur","qui":"villageois_b","vitesse":1.3,"trajet":[[-3.4,.9,2,6],[-2.4,4.6,.4],[2.6,3.6,3,2],[-2.4,5.4,.4]],"salut":["Chaud devant ! Enfin, tiède."]},
 {"id":"apprentie","qui":"villageoise_c","vitesse":1.4,"trajet":[[9.2,5.2,3,4],[5.4,5.2,.5],[3.0,1.4,2,0],[5.4,5.2,.5]],"salut":["J'ai graissé la petite roue. La grande, je n'ose pas."]}],
"bavards":[{"entre":["porteur","apprentie"],"pres":7,"ensemble":4,"lignes":[[[0,"Tu as déjà vu la vieille dame manger un de ses bonbons ?"],[1,"Jamais. Tu crois que c'est mauvais signe ?"]],[[1,"Six jours ! Après, plus d'hiver !"],[0,"J'aime bien l'hiver, moi."]]]},{"entre":["firmin","basile"],"pres":7,"lignes":[[[0,"Doucement avec ces caisses, le nouveau !"],[1,"C'est elles qui vont vite, monsieur Firmin !"]]]}],
"betes":[{"id":"ancien","qui":"ancien","ou":[-1.2,1.0],"suit":1,"cote":1.4,"parle":"ancien5","r":1.5},{"id":"tison","qui":"chameche","ou":[1.0,1.0],"suit":1,"taille":.9,"cote":.9,"caresse":["Il a mis une patte dans la graisse. Il fait semblant de rien.","Il ronronne plus fort que la machine."],"cri":"chat","ton":1.7,"r":1.3},
 {"id":"aubelion","qui":"aubelion","ou":[-1.9,7.3],"dir":1,"rayon":0.05,"repos":40,"parle":"aubelion5","r":1.9},{"qui":"rat","ou":[10.0,4.7],"rayon":1.0,"vitesse":2.2,"repos":3,"peur":1.6},{"qui":"oiseau","n":2,"ou":[3.0,1.6],"rayon":1.6,"repos":3,"vitesse":1.2,"peur":1.8}]}
json.dump(G,open(V+'machine5.json','w'),ensure_ascii=False,indent=1)
Z={"_lisez-moi":"Voir contenu/vie/aurore.json.","gens":[
 {"id":"scribe","qui":"robot","ou":[-4.6,7.4],"dir":3,"parle":"scribe","r":1.8,"salut":["« Ligne 4 012. Ligne 4 013. Ligne 4 014. »"]},
 {"id":"essuie","qui":"robot","vitesse":.9,"parle":"robot5","r":1.7,"trajet":[[3.4,7.6,4,4],[6.0,6.4,.5],[9.2,6.0,3,2],[6.0,6.4,.5]],"salut":["« TOUT VA BIEN. »"]}],
"bavards":[{"entre":["scribe","essuie"],"pres":9,"ensemble":6,"lignes":[[[0,"« Le chiffre du jour ? »"],[1,"« Le même qu'hier. »"],[0,"« Parfait. Je n'ai rien à changer. »"]]]}],
"betes":[{"qui":"rat","n":2,"ou":[-9.4,7.4],"rayon":1.6,"vitesse":2.4,"repos":2,"peur":1.8},{"qui":"rat","ou":[7.6,2.6],"rayon":1.0,"vitesse":2.2,"repos":2,"peur":1.8},{"id":"lucio","qui":"luciolin","ou":[-1.4,6.2],"rayon":1.6,"repos":2,"vitesse":.8,"caresse":["Il cherche une lampe. Il t'a trouvé, toi."]}]}
json.dump(Z,open(V+'chiffres.json','w'),ensure_ascii=False,indent=1)
R={"_lisez-moi":"Voir contenu/vie/aurore.json.","gens":[{"id":"veilleur","qui":"veilleur","ou":[-9.0,4.0],"dir":2}],"bavards":[],"betes":[{"qui":"chat2","ou":[-10.4,1.8],"rayon":.8,"repos":9,"vitesse":.9,"caresse":["Il sait que tu n'as rien à faire là. Il ne dira rien."],"cri":"chat"},{"qui":"rat","ou":[4.6,1.5],"rayon":1.6,"vitesse":2.2,"repos":3,"peur":1.6}]}
json.dump(R,open(V+'m_galerie.json','w'),ensure_ascii=False,indent=1)

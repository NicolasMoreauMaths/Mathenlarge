# Ce qui vit dans les trois lieux du chapitre 8 : le gué de Mirelac dans le souvenir de Mamina, le lac sous la ville, les Bas-Fonds au matin.
# Même forme que les autres fichiers de contenu/vie. « suit » : un compagnon qui suit le héros ; « vmax » : sa plus grande allure.
import json;S='/atelier/essai5/contenu/vie/'
SOUV={"_lisez-moi":"Mirelac, le gué des Passeurs, tel que Mamina s'en souvient : un matin de printemps. Les gens y refont toujours le même geste.",
"gens":[
 {"id":"passeur","qui":"aieul","ou":[-6.1,-8.5],"dir":1,"gestes":["Interact"],"parle":"passeur","r":1.7},
 {"id":"lavandiere","qui":"villageoise_a","ou":[3.9,-11.3],"dir":6,"gestes":["Interact"],"parle":"lavandiere","r":1.7},
 {"id":"pecheur8","qui":"pecheur","ou":[9.4,-8.5],"dir":4,"gestes":["Interact"],"parle":"pecheur8","r":1.7},
 {"id":"gamin8","qui":"enfant_a","course":1,"boucle":1,"vitesse":3.3,"taille":.84,"trajet":[[4.4,-12.4,0],[2,-14.8,0],[-.4,-12.4,0],[2,-10.2,.3]],"salut":["Tu m'attrapes pas !","C'est moi le passeur !"],"parle":"gamins8","r":1.5},
 {"id":"gamine8","qui":"enfant_b","course":1,"boucle":1,"vitesse":3.2,"taille":.82,"trajet":[[-.4,-12.4,0],[2,-10.2,0],[4.4,-12.4,.4],[2,-14.8,0]],"salut":["Attends-moi !","Bonjour, madame Odile !"],"parle":"gamins8","r":1.5},
 {"id":"voisin8","qui":"villageois_b","vitesse":1.3,"trajet":[[-12,13.2,3,0],[-4,14.6,1],[5,13.4,2,0],[13,14.6,3]],"salut":["Bonjour, Odile !","Le marché est ouvert, Odile.","Belle journée pour passer le gué."]},
 {"id":"voisine8","qui":"villageoise_c","ou":[-3.4,19.6],"dir":3,"gestes":["Interact"],"salut":["Les cerises seront en avance, cette année.","Tu as l'air ailleurs, Odile."]}],
"betes":[
 {"qui":"poule","n":3,"ou":[9.6,-12.2],"rayon":2.2,"repos":3,"peur":1.4,"caresse":["Elle picore. Dans un souvenir, il reste toujours des miettes."],"cri":"poule"},
 {"qui":"chat","ou":[-2.6,-9.0],"rayon":.5,"repos":30,"caresse":["Le chat du passeur. Mamina se souvient de lui mieux que de bien des gens.","Rrrr…"],"cri":"chat"},
 {"qui":"petalou","n":3,"ou":[-12.6,-10.6],"rayon":2.4,"repos":3,"caresse":["Il se roule dans les pétales de cerisier."]},
 {"qui":"pousselin","n":2,"ou":[14.6,12.6],"rayon":2.2,"repos":3,"caresse":["Il pousse au soleil. Il ne sait pas faire autre chose, et il le fait très bien."]},
 {"qui":"lievreclair","ou":[-15.4,16.4],"rayon":2.6,"repos":2,"peur":2.2,"vitesse":2.6},
 {"qui":"ranoflaque","n":2,"ou":[-1.4,2.6],"rayon":1.6,"repos":4,"caresse":["Il garde la borne. Personne ne lui a demandé."]}],
"vols":[{"qui":"oiseau","n":4,"y":[-14,22],"haut":8,"vitesse":4.6,"toutes":[7,16],"ecart":.9}],
"feuilles":{"n":34,"zone":[-22,-17,22,26],"teintes":["0xffc4dc","0xffd9e8","0xf7a8c8","0xffffff"]},
"poussieres":[{"n":70,"zone":[-22,-17,22,26],"teinte":"0xfff0c8","alpha":.45}]}
LAC={"_lisez-moi":"Le lac sous la ville, niveau −20 : le même gué, soixante ans après. Personne n'y descend, sauf un robot. Mamina suit Naël.",
"gens":[
 {"id":"robot8","qui":"robot","ou":[9.4,-8.5],"dir":4,"parle":"robot8","r":1.7,"salut":["« ÇA MORD. »"]}],
"betes":[
 {"id":"mamina","qui":"mamina","ou":[-10.6,-12.6],"suit":1,"vmax":3.1},
 {"qui":"rat","n":3,"ou":[-12.6,-10.6],"rayon":2.4,"peur":2.4,"vitesse":1.2,"elan":3.6,"repos":3,"cri":"rat","fort":.08},
 {"qui":"rat","n":2,"ou":[14.6,12.6],"rayon":2.2,"peur":2.4,"vitesse":1.2,"elan":3.6,"repos":3,"cri":"rat","fort":.08},
 {"qui":"chat2","ou":[-2.6,-9.0],"rayon":.5,"repos":30,"caresse":["Une chatte grise, sur le quai. Elle regarde l'eau comme si quelqu'un allait en sortir.","Miaou."],"cri":"chat"},
 {"qui":"corbillot","n":2,"ou":[-15.4,16.4],"rayon":1.8,"repos":4,"peur":1.8,"caresse":["Ils nichent dans les pompes. L'eau qui baisse ne les dérange pas."]},
 {"qui":"luciolin","n":3,"ou":[-1.4,2.6],"rayon":2.2,"repos":2,"vitesse":.8,"caresse":["Ils tournent autour de la borne. Le cristal est fendu, mais il leur plaît encore."]}],
"vols":[{"qui":"drone","n":2,"y":[-16,-10],"haut":6.5,"vitesse":2.8,"toutes":[14,26],"ecart":1.4}],
"lucioles":{"n":40,"zone":[-22,-7,22,9],"teinte":"0x7fd8ff","toujours":1},
"poussieres":[{"n":80,"zone":[-22,-17,22,26],"teinte":"0x9fd8ff","alpha":.5}],
"lueurs":[{"ou":[0,1,1.2],"teinte":"0x5fe8ff","taille":6,"alpha":.2},{"ou":[2.5,16.5,3],"teinte":"0xff5fa8","taille":5,"alpha":.18,"rythme":"neon"}]}
AUBE={"_lisez-moi":"Les Bas-Fonds, le premier matin depuis soixante ans. Tout le monde est dehors, le nez en l'air. Les Familiers de pierre se réveillent (c'est le chapitre qui les fige, puis les lâche).",
"gens":[
 {"id":"okto","qui":"okto","ou":[-5.9,3.35],"dir":0,"bloque":False,"parle":"okto_aube","r":2.2},
 {"id":"client","qui":"passant_z2","ou":[-6.8,.9],"dir":2,"salut":["C'est chaud. Sur la figure. C'est normal ?","Il y a du bleu au-dessus du plafond."]},
 {"id":"rivet","qui":"rivet","ou":[13.6,-.4],"dir":1,"parle":"rivet_aube","r":1.8},
 {"id":"pim","qui":"pim","course":1,"boucle":1,"vitesse":3.4,"taille":.86,"trajet":[[-3,-3,0],[2.6,-3.2,.2],[5.2,.2,0],[1.4,3.4,.6],[-2.6,3.2,0]],"salut":["J'ai une ombre ! Regarde, j'ai une ombre !","Elle me suit partout !"]},
 {"id":"zou","qui":"zou","course":1,"boucle":1,"vitesse":3.2,"taille":.82,"trajet":[[1.4,3.4,0],[-2.6,3.2,.4],[-3,-3,0],[2.6,-3.2,0],[5.2,.2,.3]],"salut":["La mienne est plus grande !"]},
 {"id":"z1","qui":"passant_z1","ou":[-9.8,-3.0],"dir":2,"salut":["Moins douze, et il fait jour. Je ne suis plus perdu."]},
 {"id":"z3","qui":"passant_z3","ou":[6.8,5.2],"dir":1,"salut":["Les drones se sont posés. Tous. Comme des oiseaux."]},
 {"id":"z1b","qui":"passant_z1","ou":[-12.4,-8.6],"dir":1,"salut":["J'ai lâché ma partie. Tu te rends compte ?"]},
 {"id":"z2b","qui":"passant_z2","ou":[9.6,-6.4],"dir":7,"salut":["Ma grand-mère disait que ça existait. Je croyais qu'elle perdait la tête."]},
 {"id":"ko7","qui":"ko7","ou":[5.0,-8.3],"dir":1,"parle":"ko7_aube","salut":["Je ne suis pas un robot."]}],
"betes":[
 {"qui":"chat","ou":[-8.6,-.2],"rayon":1.2,"repos":6,"caresse":["Numéro 3 s'est couché en plein soleil. Il avait compris avant tout le monde."],"cri":"chat"},
 {"qui":"chat2","ou":[14.8,-4.6],"rayon":1.6,"repos":6,"caresse":["Elle cligne des yeux. Elle n'avait jamais eu besoin de le faire."],"cri":"chat"},
 {"id":"s1","qui":"pousselin","ou":[-14.6,2.4],"rayon":2.2,"repos":3,"fige":1,"caresse":["Il s'étire. Soixante ans de pierre, ça ankylose."]},
 {"id":"s2","qui":"petalou","ou":[-1.6,-6.4],"rayon":2.2,"repos":3,"fige":1,"caresse":["Il secoue la poussière de ses pétales."]},
 {"id":"s3","qui":"flotin","ou":[9.4,2.6],"rayon":2.4,"repos":3,"fige":1,"caresse":["Il cherche de l'eau. Il y en a encore, tout en bas."]},
 {"id":"s4","qui":"lievreclair","ou":[19.6,-2.4],"rayon":2.6,"repos":2,"vitesse":2.6,"fige":1},
 {"id":"s5","qui":"braisot","ou":[-18.4,-5.6],"rayon":2,"repos":3,"fige":1,"caresse":["Il est tiède. Il se rallume tout doucement."]},
 {"id":"s6","qui":"champouin","ou":[3.6,9.4],"rayon":1.8,"repos":4,"fige":1,"caresse":["Il bâille. On dirait qu'il n'a dormi qu'une nuit."]},
 {"id":"s7","qui":"luciolin","ou":[-6.6,9.6],"rayon":2.4,"repos":2,"vitesse":.8,"fige":1},
 {"id":"mamina","qui":"mamina","ou":[-1.9,15.0],"suit":1,"vmax":3.1},
 {"id":"tison8","qui":"chameche","ou":[17.4,4.8],"dir":6,"fige":1}],
"vols":[{"qui":"oiseau","n":5,"y":[-10,14],"haut":7,"vitesse":5.5,"toutes":[6,14],"ecart":.9}],
"poussieres":[{"n":110,"zone":[-24,-15,34,24],"teinte":"0xffe2b0","alpha":.55}]}
for n,V in(('lac8s',SOUV),('lac8',LAC),('aube8',AUBE)):json.dump(V,open(S+n+'.json','w'),ensure_ascii=False,indent=1);print(n,len(V['gens']),'habitants',sum(b.get('n',1) for b in V['betes']),'bêtes')

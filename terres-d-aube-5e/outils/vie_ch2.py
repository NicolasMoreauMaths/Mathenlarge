# Ecrit contenu/vie/metro.json et contenu/vie/grotte5.json
import json;S='/atelier/essai5/contenu/vie/'
M={"_lisez-moi":"Voir contenu/vie/fonds.json.",
"gens":[
 {"id":"anatole","qui":"anatole","ou":[13.4,4.4],"dir":0,"gestes":["Interact"],"parle":"anatole","r":1.9,"salut":["Le train de huit heures est annoncé. Celui d'il y a quarante ans.","Éloignez-vous de la bordure du quai, s'il vous plaît."]},
 {"id":"rosalie","qui":"rosalie","ou":[21.7,4.2],"dir":0,"geste":"Sit_Floor_Idle","regarde":False,"parle":"rosalie","r":1.8,"salut":["C'est votre train aussi ?"]},
 {"id":"suie","qui":"suie","course":1,"boucle":1,"vitesse":3.1,"taille":.85,"trajet":[[12.8,2.6,.4],[16.6,4.0,0],[22.2,2.0,1.4],[20.2,3.4,.2],[15.0,2.6,.8]],"parle":"suie","salut":["Bernard dort. Chut.","Tu cours vite, toi ? Moi, oui."]},
 {"id":"joueur","qui":"passant_z1","ou":[9.6,4.3],"dir":4,"regarde":False,"salut":["Encore une partie. Ça fait onze ans que je dis ça."]},
 {"id":"lectrice","qui":"passant_z3","ou":[17.0,-.3],"dir":1,"salut":["Il est resté bien chaud, ton bol."]},
 {"id":"marcheur","qui":"passant_z2","vitesse":1.2,"trajet":[[2.2,3.2,2],[7.4,3.2,1],[14.6,1.8,3,0],[23.0,2.6,2]],"salut":["Doucement, les cailloux coupent.","On n'a jamais trop de guirlandes."]}],
"bavards":[
 {"entre":["anatole","rosalie"],"pres":9,"lignes":[[[1,"Anatole, mon train ?"],[0,"Bientôt, Rosalie."],[1,"Ah. Très bien."]],[[1,"Et s'il arrivait vraiment ?"],[0,"Alors je serais bien embêté : je n'ai plus de sifflet."]],[[0,"Voie une : retard."],[1,"Et voie deux ?"],[0,"Il n'y a pas de voie deux."]]]},
 {"entre":["suie","lectrice"],"pres":8,"ensemble":5,"lignes":[[[0,"Quand les cristaux chantaient, c'était fort ?"],[1,"Assez pour danser. Pas assez pour gêner les voisins."]],[[0,"C'est quoi, « la plage » ?"],[1,"Un endroit où l'on s'allonge par terre exprès."]]]},
 {"entre":["joueur","marcheur"],"pres":7,"ensemble":4,"lignes":[[[1,"Tu gagnes ?"],[0,"L'écran est cassé. Donc, oui."]]]}],
"betes":[
 {"qui":"chat","ou":[19.6,1.0],"rayon":1.4,"repos":8,"caresse":["Rrrr…","Il fait semblant de ne pas te connaître."],"cri":"chat"},
 {"qui":"chat2","ou":[12.6,1.6],"rayon":1.6,"repos":7,"caresse":["Miaou.","Elle habite la tente. Les autres y dorment avec sa permission."],"cri":"chat"},
 {"qui":"rat","n":2,"ou":[4.2,3.4],"rayon":2.2,"repos":3,"vitesse":1.5,"peur":1.6,"cri":"rat"},
 {"qui":"rat","n":2,"ou":[25.6,3.4],"rayon":1.6,"repos":3,"vitesse":1.5,"peur":1.6,"cri":"rat"},
 {"qui":"rat","n":2,"ou":[3.0,20.6],"rayon":2.2,"repos":4,"vitesse":1.5,"peur":1.4},
 {"qui":"rat","n":2,"ou":[21.0,24.0],"rayon":2.2,"repos":4,"vitesse":1.4,"peur":1.6,"cri":"rat"}],
"etincelles":[{"ou":[24.4,5.0,2.0],"toutes":[5,12],"n":8,"teinte":"0x9fd8ff"},{"ou":[14.2,17.3,2.2],"toutes":[6,14],"n":6,"teinte":"0xff9ad8"}],
"lueurs":[{"ou":[17.4,7.0,4.6],"teinte":"0x59d8ff","taille":7,"alpha":.22,"rythme":"neon"},{"ou":[18.4,1.0,.5],"teinte":"0xff6fae","taille":6,"alpha":.2,"vitesse":1.1},{"ou":[-.6,5.2,2.6],"teinte":"0xff5fc4","taille":3.4,"alpha":.35,"rythme":"neon"},{"ou":[24.4,5.0,1.2],"teinte":"0x59d8ff","taille":2.6,"alpha":.3}],
"poussieres":[{"n":30,"zone":[10,-1,26,6],"teinte":"0xbfd0ff","alpha":.45},{"n":26,"zone":[17,13,30,33],"teinte":"0xc9b8ff","alpha":.5}]}
G={"_lisez-moi":"Voir contenu/vie/aurore.json. « suit » : un compagnon qui marche derrière Céleste, du côté « cote » (en radians).",
"gens":[{"id":"gontran","qui":"gontran","ou":[25.4,23.6],"dir":0,"gestes":["Interact"],"parle":"gontran","r":1.9}],
"betes":[
 {"id":"ancien","qui":"ancien","ou":[3.0,-.9],"suit":1,"cote":1.5,"parle":"ancien","r":1.5},
 {"id":"luciolin","qui":"luciolin","ou":[1.2,-.6],"suit":1,"cote":-1.3,"taille":.8},
 {"id":"tison","qui":"chameche","ou":[3.4,-1.7],"rayon":0,"taille":.9,"caresse":["Tison garde l'entrée. Surtout de l'intérieur.","Il veut bien rentrer. À la maison."],"cri":"chat","ton":1.7},
 {"qui":["flotin"],"ou":[6.4,16.0],"rayon":1.6,"repos":4,"caresse":["Il chante faux. Il attend les autres.","Flotin plonge la tête, et t'offre un caillou mouillé."]},
 {"qui":["lievreclair","petalou"],"n":2,"ou":[19.4,2.4],"rayon":2.4,"repos":4,"vitesse":1.1,"peur":1.2,"caresse":["Il a les pattes froides."]},
 {"qui":"luciolin","n":3,"ou":[30.4,18.6],"rayon":1.8,"repos":3,"caresse":["Il s'allume un peu plus fort."]},
 {"qui":"pousselin","ou":[8.4,3.0],"rayon":1.6,"repos":5,"caresse":["Il dormait. Il continue."]},
 {"qui":"rat","n":2,"ou":[33.6,8.6],"rayon":2,"repos":4,"vitesse":1.3,"peur":1.6}],
"lucioles":{"n":34,"zone":[-3,-3,34,30],"teinte":"0xa8f0ff","toujours":1},
"lueurs":[{"ou":[3.9,11.4,1.4],"teinte":"0xffb060","taille":3.4,"alpha":.4,"vitesse":4},{"ou":[4.6,6.0,1.4],"teinte":"0xffb060","taille":3.2,"alpha":.35,"vitesse":5},{"ou":[9.2,6.2,1.4],"teinte":"0xffb060","taille":3.2,"alpha":.35,"vitesse":4},{"ou":[13.0,8.4,1.4],"teinte":"0xffb060","taille":3.2,"alpha":.35,"vitesse":5},{"ou":[24.9,6.9,1.4],"teinte":"0xffb060","taille":3.2,"alpha":.35,"vitesse":4},{"ou":[31.6,8.6,1.4],"teinte":"0xffb060","taille":3.2,"alpha":.35,"vitesse":5},{"ou":[19.4,23.4,1.4],"teinte":"0xffb060","taille":3.2,"alpha":.35,"vitesse":4},{"ou":[27.6,23.4,1.4],"teinte":"0xffb060","taille":3.2,"alpha":.35,"vitesse":5}],
"poussieres":[{"n":26,"zone":[0,12,14,24],"teinte":"0xbfe8ff","alpha":.45},{"n":26,"zone":[17,13,30,33],"teinte":"0xc9e8ff","alpha":.5}]}
json.dump(M,open(S+'metro.json','w'),ensure_ascii=False,indent=1);json.dump(G,open(S+'grotte5.json','w'),ensure_ascii=False,indent=1)

# Le deuxième jour, on parle d'autre chose, au village comme dans le quartier (« si » : seulement au chapitre 2)
def ajoute(n,L):
    d=json.load(open(S+n+'.json'));d['bavards']=[b for b in d.get('bavards',[]) if b.get('si')!='ch2']+[{**b,'si':'ch2'} for b in L];json.dump(d,open(S+n+'.json','w'),ensure_ascii=False,indent=1);print(n,[g.get('id') for g in d['gens']])
ajoute('aurore',[
 {"entre":["milo","lise"],"pres":7,"ensemble":5,"lignes":[[[0,"La grotte, elle fait plus de bruit."],[1,"C'est parce qu'elle boude."],[0,"Une grotte, ça boude pas."],[1,"La nôtre, si."]],[[1,"J'ai vu un monsieur avec plein d'outils."],[0,"Un explorateur ?"],[1,"Non. Il avait peur d'une poule."]]]},
 {"entre":["achille","cliente"],"pres":6,"ensemble":3.4,"lignes":[[[1,"Il s'est levé à quelle heure, le soleil, ce matin ?"],[0,"Quatre minutes après hier."],[1,"Tu comptes, toi ?"],[0,"Mes tomates, oui."]]]}])
ajoute('fonds',[
 {"entre":["client","okto"],"pres":5,"lignes":[[[0,"L'écran a clignoté, ce matin. J'ai cru lire un nombre."],[1,"Lequel ?"],[0,"Vingt-neuf."],[1,"C'est le prix de la soupe, peut-être."]]]},
 {"entre":["pim","zou"],"pres":6,"ensemble":4,"lignes":[[[1,"Il paraît qu'il y a des gens tout en bas."],[0,"Plus bas que nous ?"],[1,"Ils disent pareil de nous, en haut."]]]}])

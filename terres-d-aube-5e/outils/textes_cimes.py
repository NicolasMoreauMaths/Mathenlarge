# Ecrit contenu/cimes4.json : tout ce qui se dit et se règle pendant la montée vers Givrepic (chapitre 4, côté Céleste, entre la statue et l'arrivée à Givrepic).
import json,random;S='/atelier/';C=S+'essai5/contenu/'
c,n,an,ar,cl,yu,pi='celeste','nael','ancien','armel','clotilde','yuka','pia'
def L(*a):return[list(x) for x in a]
D={"_lisez-moi":"Le voyage de Céleste au chapitre 4 : la télébenne des Cimes, puis la piste de luge jusqu'à Givrepic. L'ancien sentier du premier jeu est sous une avalanche. Fabriqué par outils/textes_cimes.py. scenes : [qui:pose, réplique]. Trois épreuves : le quai (division euclidienne : on remplit des bennes, on écrit l'égalité, on compte les voyages, on corrige le registre), la bâche (patrons du pavé droit et du cylindre, que l'on plie pour de bon), la piste (critères de divisibilité par 2, 3, 5, 9 et 10 : d'abord au carnet, puis en luge). « cas » sont les tirages : après une erreur, on passe au suivant. Vérifié par outils/verifier_cimes.py.",
"nom":"La télébenne des Cimes"}
D["scenes"]={
"sentier":L(["","Des jours de route vers le nord. Au pied des Cimes, le chemin de Givrepic s'arrête contre un mur de neige."],[an+":calme","Le sentier passait là. Je l'ai monté à pied, avec un sac et aucune idée de ce qui m'attendait."],[c+":surprise","Il est sous une montagne."],[an+":calme","Avalanche. Il y a longtemps. Depuis, ils ont tendu un câble."],["","Un câble. Il part d'une cabane, saute par-dessus le ravin, et se perd dans le vent. Une caisse en planches y est pendue."],[c+":fiere","J'ai pris un radeau. Je peux prendre une caisse."],["","Tison regarde le ravin. Puis la caisse. Puis Céleste. Il n'a pas l'air d'accord."]),
"armel":L([ar+":calme","Télébenne des Cimes, gare d'en bas. La machine est coupée : trop de vent. Aujourd'hui, on monte à la manivelle, ou on ne monte pas."],[c+":calme","On monte à la manivelle."],[ar+":calme","Pas avant le charbon du refuge. Là-haut, ils se chauffent avec ce tas de sacs. Et mon apprenti est au lit avec la grippe."],[c+":fiere","Si je vous aide à compter, on part plus vite ?"],[ar+":fier","Si tu comptes juste. Je signe le registre de la Compagnie. Chaque ligne fausse, c'est retenu sur ma paie."]),
"voyageurs":L([ar+":calme","Le charbon est parti. Maintenant, les gens. Le marché de Givrepic est demain : toute la vallée veut monter."],[an+":fier","De mon temps, on montait à pied."],[ar+":calme","De votre temps, il y avait un sentier."]),
"registre":L([ar+":calme","Dernière chose. Le registre de la semaine. C'est mon apprenti qui l'a rempli, avec trente-neuf de fièvre."],[ar+":fier","Il y a une ligne fausse. Je le sens. Je ne la vois pas."]),
"pia":L(["","Quelqu'un tire la manche de Céleste. Une petite fille, avec une gamelle serrée contre elle."],[pi+":calme","Vous montez au Pas-du-Vent ? Ma mère y coud les bâches. Elle n'a rien mangé de chaud depuis la tempête."],[pi+":fier","J'ai sa soupe. Monsieur Armel dit que je suis trop petite pour la benne quand il y a du vent."],[ar+":calme","Elle est trop petite pour la benne quand il y a du vent."],[an+":fier","À son âge, je traversais un glacier."],[ar+":calme","Et vous étiez trop jeune pour le glacier."]),
"pia_oui":L([c+":fiere","Elle monte avec nous. On est trois à la tenir. Enfin : deux, et Tison."],[ar+":calme","… Au milieu de la benne. Assise. Et la benne sera plus lourde à tirer, je vous préviens."],[pi+":fier","Je ne pèse rien du tout !"]),
"pia_non":L([c+":calme","Donne-moi la gamelle. Je la lui porte, et je lui dis que c'est toi qui l'as faite."],[pi+":calme","C'est moi qui l'ai réchauffée. C'est presque pareil."],["","Pia tend la soupe. Elle regarde la benne comme on regarde un manège fermé."]),
"depart":L([ar+":calme","Règle un. Quand le vent siffle, on lâche la manivelle. Une benne qui avance dans la rafale se balance. Trop de balancement, et le frein de secours mord le câble."],[ar+":calme","Règle deux. S'il y a du givre sur le câble, les galets patinent. D'habitude, j'envoie quelqu'un avec une torche."],[c+":fiere","J'ai mieux qu'une torche."],["","Tison se redresse. C'est la première fois de la journée qu'on a besoin de lui."]),
"relais":L(["","Le Pas-du-Vent. Un rocher debout au milieu du ravin. Dessus : une tente, un feu, et le vent qui essaie de tout emporter."],[cl+":calme","Ne descendez pas tous du même côté, ça penche. Vous allez au col ? Pas tout de suite."]),
"relais_pia":L([pi+":fier","Maman ! J'ai ta soupe ! Et j'ai pris la benne !"],[cl+":calme","Tu as pris la… Armel t'a laissée monter ? Par ce vent ?"],[an+":calme","Nous la tenions."],[cl+":calme","Bon. On en reparlera. Donne cette soupe. Et vous : merci."]),
"relais_soupe":L([c+":calme","De la part de Pia. Elle voulait monter avec nous."],[cl+":calme","Et tu lui as dit non. Elle va bouder jusqu'à dimanche."],[cl+":fier","Tu as bien fait. Elle est encore chaude. Merci."]),
"housse":L([cl+":calme","Le tambour du deuxième câble a perdu sa housse cette nuit. Sans housse, le givre le prend, et la benne reste au milieu du vide."],[c+":calme","Et vous en recousez une."],[cl+":calme","J'en recouds deux. La caisse à graisse a perdu la sienne aussi. J'ai la toile, j'ai le fil."],[cl+":fier","Il me manque quelqu'un qui sait voir une boîte dans un morceau de tissu posé à plat."]),
"cousu":L(["","Clotilde tire la housse sur le tambour. Elle tombe juste, sans un pli. Le vent tape dessus et repart."],[cl+":fier","Elle tient. Le deuxième câble est à vous."]),
"cadeau":L([cl+":calme","Attends. Pour avoir monté ma fille : un carré de toile cirée. Mets-le sous ta luge, de l'autre côté du col."],[cl+":fier","Si tu te trompes de chemin dans la descente, la toile glisse sur la poudreuse. Une fois. Pas deux."]),
"depart2":L([cl+":calme","La deuxième portée est plus longue, et le vent y tourne. Il y a du givre à deux endroits."],["","Tison saute sur le bord de la benne avant tout le monde."]),
"col":L(["","Le col. De l'autre côté, la montagne redescend d'un seul trait blanc, jusqu'à des toits minuscules."],[an+":fier","Givrepic."],[yu+":fier","Vous êtes montés à la manivelle ? Par ce vent ? Vous êtes fous. J'aime bien."],[yu+":calme","Pour descendre, il n'y a que la luge. La piste traverse trois champs de congères. Je sonde la neige chaque matin, et je n'ai pas le temps de repeindre les portes."],[c+":calme","Alors ?"],[yu+":calme","Alors les portes ont des numéros, et moi, chaque matin, je change la règle. Aujourd'hui, en haut : la neige est dure derrière les multiples de 3. Nulle part ailleurs."],[c+":calme","Et si je me trompe de porte ?"],[yu+":fier","Poudreuse jusqu'au cou. Trois fois de suite, et je viens te chercher avec la corde. Devant tout le monde."]),
"radio":L([n+":calme","Céleste ? J'entends du vent. Tu es où ?"],[c+":fiere","Au-dessus des nuages. Je vais descendre une montagne sur une planche."],[n+":surpris","Exprès ?"],[c+":fiere","Exprès."],[n+":calme","Une montagne. Je connais le mot. Je ne savais pas qu'on pouvait monter dessus."],[c+":calme","Je t'en garde un morceau."]),
"luge":L([yu+":calme","La grande luge. Deux places, et le petit devant. Tu penches, elle tourne. Tu tires la corde, elle freine."],[an+":fier","Je sais. C'est moi qui l'ai descendue le premier."],[yu+":calme","Tout le monde dit ça."]),
"replat2":L(["","Un replat. La luge s'arrête dans un nuage de neige. Sur un panneau, l'écriture de Yuka."],[c+":surprise","« Plus bas : multiples de 9. » Elle change la règle au milieu de la piste."],[an+":calme","Elle a toujours changé les règles au milieu."]),
"replat3":L(["","Dernier replat. On voit les toits de Givrepic. Le panneau est plus long."],[c+":calme","« En bas, chaque rangée a sa règle. Elle est écrite au-dessus. Lis vite. »"],[an+":fier","Ou freine."]),
"repris":L(["","La luge s'enfonce. Une corde tombe du ciel. Au bout de la corde : Yuka, pas essoufflée du tout."],[yu+":calme","On remonte au replat. J'ai changé les numéros pendant que tu creusais."]),
"arrivee":L(["","La luge s'arrête dans un grand éventail de neige, devant une porte de glace."],[c+":surprise","Vous avez crié tout le long."],[an+":fier","C'était de la joie."]),
}
D["objectifs"]={"armel":"Parle au chef de quai, près de la benne","quai":"Aide Armel à faire partir le charbon","benne":"Monte dans la benne","portee":"Traverse le ravin à la manivelle","clotilde":"Parle à la bâchière, près de l'établi","housse":"Aide Clotilde à recoudre les housses","benne2":"Remonte dans la benne","yuka":"Parle à la pisteuse, près des luges","luge":"Monte sur la luge, au départ de la piste","piste":"Descends jusqu'à Givrepic par les bonnes portes"}
D["agir"]={"armel":"Parler au chef de quai","benne":"Monter dans la benne","clotilde":"Parler à Clotilde","yuka":"Parler à la pisteuse","luge":"Monter sur la luge"}
D["notes"]={"cimes":["map-pin","La télébenne des Cimes","L'ancien sentier de Givrepic est sous l'avalanche. On monte par le câble : la gare d'en bas, le Pas-du-Vent, le col."],
 "benne":["hand-pointing","La manivelle","Maintiens pour avancer. Quand la rafale arrive, lâche : la benne se balance moins."],
 "patron":["question","Un patron","C'est le dessin à plat d'un solide. On le découpe, on le plie, et il se referme."],
 "toile":["hand-pointing","La toile cirée","Sur chaque champ de congères, la première mauvaise porte ne compte pas."],
 "luge":["compass","La luge","Elle suit ton doigt ou tes flèches. Tire la corde (le bouton, ou la flèche du haut) pour freiner et réfléchir."]}
D["choix"]={"titre":"Pia et la benne","texte":"Le vent secoue le câble. La gamelle est chaude. Pia attend ta réponse.","oui":"« Monte avec nous. »","non":"« Donne, je la lui porte. »","note_oui":["chat-circle-text","Pia monte avec vous","La benne sera plus lourde."],"note_non":["chat-circle-text","Pia reste en bas","Tu portes la soupe."]}
D["causeries"]={
 "armel":[L([ar+":calme","Trente ans de câble. Je n'ai jamais perdu une benne. Un chapeau, oui. Plusieurs."]),L([ar+":calme","Le sentier ? Il est toujours là. Sous douze mètres de neige. Il attend."])],
 "clotilde":[L([cl+":calme","La toile, ça se coud à plat. C'est pour ça qu'il faut la voir pliée avant."]),L([cl+":fier","Le vent d'ici a un nom. Je ne le dis pas devant les enfants."])],
 "yuka":[L([yu+":calme","Ma grand-mère gardait déjà la vallée. Elle disait : la neige ne ment pas, elle change d'avis."]),L([yu+":fier","Le record de la piste ? Un vieux monsieur, il y a longtemps. Enfin, c'est ce qu'il raconte."])],
 "pia":[L([pi+":calme","Quand je serai grande, c'est moi qui tournerai la manivelle."])],
 "ancien_cimes":[L([an+":calme","Ce ravin, je l'ai contourné à pied. Deux jours. Aujourd'hui : un quart d'heure dans une caisse."]),L([an+":fier","Ne dis pas à Tison que j'ai le vertige."])],
}
# ---------------------------------------------------------------------------------------------- le quai : la division euclidienne
D["quai"]={"titre":"Le quai d'en bas","remplir":"Remplir une benne","verifier":"Vérifier","continuer":"Continuer","refaire":"Un autre chargement","signer":"Signer","sacs":"sacs","bennes":"bennes","reste":"reste",
 "charger":{"donnees":["{N} sacs de charbon","{d} sacs par benne, pas un de plus"],
  "texte":"Remplis des bennes <b>tant que tu peux</b>. Une benne ne part que pleine.","plus":"Il reste <b>{r} sacs</b> sur le quai : pas de quoi remplir une benne. Écris dans le registre ce que tu viens de faire.",
  "egalite":"{N} = {d} × <i data-k=\"q\"></i> + <i data-k=\"r\"></i>","legende":["bennes pleines","sacs qui restent"],
  "indices":["Compte les bennes que tu as remplies.","Le reste, ce sont les sacs encore sur le quai."],
  "bravo":"{N} = {d} × {q} + {r}. <b>{q}</b> bennes pleines, et il reste <b>{r}</b> sacs. Le reste est toujours plus petit que {d} : sinon, on remplirait encore une benne.","rate":"Regarde le quai : {q} bennes pleines, et {r} sacs par terre. {N} = {d} × {q} + {r}. Armel fait descendre un autre chargement.",
  # deux erreurs que l'on fait souvent (cimes.js, charger) : un reste trop grand, les deux nombres échangés
  "rate_reste":"{d} × {a} + {b} fait bien {N}. Mais {b} sacs, c'est assez pour remplir encore une benne : le reste doit être plus petit que {d}.",
  "rate_inverse":"Tu as échangé les deux nombres : le premier trou compte les bennes pleines, le second les sacs qui restent.",
  "voyages":"Les <b>{r} sacs</b> qui restent doivent monter aussi. Combien de <b>voyages</b> en tout pour vider le quai ?","u_voyages":"voyages","i_voyages":["Les bennes pleines : {q} voyages.","Et il faut encore une benne, pas pleine, pour les sacs qui restent."],
  "bravo_v":"{q} bennes pleines, et une dernière pour les {r} sacs : <b>{v} voyages</b>.","rate_v":"Pas {x}. {q} bennes pleines, plus une benne pour les {r} sacs qui restent : {v} voyages.",
  "cas":[[38,5],[44,6],[51,7],[47,4],[58,9],[39,8]]},
 "file":{"monter":"Faire monter","lester":"Poser les sacs","autre":"D'autres voyageurs","revoir":"Réessayer","u_bennes":"bennes","u_sacs":"sacs",
  "texte":"Armel doit dire au machiniste combien de bennes envoyer. Il y a <b>{N} voyageurs</b> sur le quai, et chaque benne a <b>{d} places</b>. Combien de <b>bennes</b> faut-il pour que <b>personne ne reste en bas</b> ?",
  "indices":["Fais des groupes de {d} voyageurs, jusqu'à ce que tout le monde soit monté.","Dans la table de {d}, cherche ce qui s'approche de {N}.","{q} bennes pleines emportent {q} × {d} = {m} voyageurs. Et les autres ?"],
  "bravo":"{q} bennes pleines emportent {m} voyageurs. Il en restait {r} : une benne de plus, et le quai est vide. <b>{b} bennes</b>.",
  # (cimes.js, file) : la dernière benne oubliée ; le reste pris pour les places vides
  "rate_bennes":"{q} bennes pleines, c'est bien calculé. Mais regarde le quai : {reste} voyageurs n'ont pas pu monter. Il leur fallait <b>une benne de plus</b>, même à moitié vide.",
  "court":"{x} bennes, cela fait {x} × {d} = {places} places. Il reste {reste} voyageurs sur le quai.","long":"Tout le monde est monté, mais il y a {vides} benne{s} vide{s} : {x} × {d} = {places} places, pour {N} voyageurs. C'est trop.",
  "vent":"Le vent se lève. La dernière benne n'est pas pleine : <b>{r} voyageurs</b> pour <b>{d} places</b>. Trop légère, elle se balance. Armel pose <b>un sac de sable sur chaque place vide</b>. Combien de sacs ?","i_vent":["Une benne a {d} places. {r} sont déjà prises.","{r} + ? = {d}"],
  "bravo_vent":"{r} voyageurs et {v} sacs : les {d} places sont prises. La benne ne bouge plus.","rate_places":"{r}, c'est le nombre de voyageurs assis dans la benne. Combien de places sont encore <b>vides</b>, sur les {d} ?","trop":"{r} voyageurs et {x} sacs, cela fait {t}. Mais la benne n'a que {d} places !","peu":"{r} voyageurs et {x} sacs : {t} places prises sur {d}. Il en reste de vides, et la benne se balance.",
  "cas":[[23,5],[26,6],[31,7],[34,8],[29,6],[38,7]]},
 "registre":{"texte":"Trois lignes du registre. <b>Une seule est fausse.</b> Vérifie-les, puis touche la ligne fausse.","ligne":"<b>{N}</b> sacs, <b>{d}</b> par benne : <b>{q}</b> bennes pleines, reste <b>{r}</b>",
  "indices":["Pour chaque ligne, refais le calcul : {d0} × {q0} + {r0}, est-ce bien {N0} ?","Et regarde le reste : peut-il rester plus de sacs qu'il n'en tient dans une benne ?"],
  "juste":"Cette ligne-là est juste : {d} × {q} + {r} = {N}, et {r} est plus petit que {d}. Armel soupire et sort trois autres lignes.",
  "trouve_reste":"Oui. {d} × {q} + {r} fait bien {N}… mais il resterait <b>{r} sacs</b>, alors qu'une benne en porte {d} : on peut encore en remplir. <b>Corrige la ligne.</b>",
  "trouve_calcul":"Oui. {d} × {q} + {r} = {faux}, pas {N}. <b>Corrige la ligne.</b>",
  "corrige":"{N} = {d} × <i data-k=\"q\"></i> + <i data-k=\"r\"></i>","i_corrige":["Combien de fois {d} dans {N} ? Essaie la table de {d}.","{d} × {Q} = {P}. Combien manque-t-il pour faire {N} ?"],
  "bravo":"{N} = {d} × {Q} + {R}, et {R} est plus petit que {d}. Armel signe. Il a l'air de respirer pour la première fois de la journée.","rate":"Non : {N} = {d} × {Q} + {R}. Le reste doit être plus petit que {d}, et le calcul doit tomber juste. Trois autres lignes.",
  "rate_reste":"{d} × {a} + {b} fait bien {N}. Mais avec {b} sacs de reste, on remplirait encore une benne de {d} : le reste doit être plus petit que {d}. Trois autres lignes.",
  # chaque cas : trois lignes [N, d, q, r] et le numéro de la fausse
  "cas":[{"lignes":[[47,6,7,5],[61,8,6,13],[52,9,5,7]],"fausse":1},{"lignes":[[58,7,8,2],[43,5,8,3],[70,9,6,16]],"fausse":2},{"lignes":[[39,4,8,7],[66,8,8,2],[50,6,8,2]],"fausse":0},{"lignes":[[64,9,7,1],[57,6,9,5],[45,7,6,3]],"fausse":1},{"lignes":[[73,8,9,1],[38,6,5,8],[55,7,7,6]],"fausse":1},{"lignes":[[49,5,9,4],[80,9,8,8],[67,8,8,5]],"fausse":2}]}}
# ---------------------------------------------------------------------------------------------- la bâche : les patrons
# Un patron : des rectangles [x, y, largeur, hauteur], en décimètres, posés à plat. Le premier est le fond. On plie tout à angle droit, vers le haut.
def croix(a,b,c,devant='fond',derriere='fond'):
    # la bande : fond, côté gauche, côté droit, couvercle ; le devant (en haut) et le derrière (en bas) s'accrochent à une pièce de la bande
    y=a if devant=='gauche' else c;R=[[c,y,a,b],[0,y,c,b],[c+a,y,c,b],[c+a+c,y,a,b]];X={'fond':c,'couvercle':c+a+c}
    for cote,ou in((-1,devant),(1,derriere)):
        if ou=='gauche':R.append([0,y-a if cote<0 else y+b,c,a]) # sur le côté gauche, la pièce est tournée
        else:R.append([X[ou],y-c if cote<0 else y+b,a,c])
    return R
def patrons(a,b,c,k):
    bon=[croix(a,b,c),croix(a,b,c,devant='couvercle'),croix(a,b,c,derriere='gauche'),croix(a,b,c,devant='couvercle',derriere='fond')][k%4]
    y=c # même côté : le devant et le derrière se retrouvent au même endroit, et il reste un trou
    meme=[[c,y,a,b],[0,y,c,b],[c+a,y,c,b],[c+a+c,y,a,b],[c,y-c,a,c],[c+a+c,y-c,a,c]]
    taille=[[c,y,a,b],[0,y,c,b],[c+a,y,c,b],[c+a+c,y,a,c],[c,y-c,a,c],[c,y+b,a,c]] # le couvercle n'a pas la bonne taille
    return bon,meme,taille
def manque(a,b,c):
    y=c;R=[[c,y,a,b],[0,y,c,b],[c+a,y,c,b],[c+a+c,y,a,b],[c,y-c,a,c]]
    # où l'on peut coudre : [la pièce de la bande, le bord (n, s, e, o)] ; la pièce qui manque est le derrière (a × c)
    return {"faces":R,"pieces":[[a,c],[a,b],[c,b]],"coutures":[[0,'s'],[3,'s'],[1,'s'],[3,'n'],[3,'e']]}
D["bache"]={"titre":"Les housses du Pas-du-Vent","plier":"Plier","deplier":"Déplier","choisir":"Coudre celui-ci","coudre":"Coudre ici","verifier":"Vérifier","continuer":"Continuer","refaire":"D'autres morceaux","dm":"dm","cm":"cm",
 "voir":{"texte":"Clotilde pose un morceau de toile à plat. C'est un <b>patron</b> : plié le long des coutures, il devient une boîte. <b>Plie-le</b>, et regarde quelles faces se retrouvent l'une en face de l'autre.","vu":"Six faces, deux par deux : le fond et le couvercle, les deux côtés, le devant et le derrière. Les faces d'une même paire ont <b>la même taille</b>, et ne se touchent jamais sur le patron.","patron":[4,3,2]},
 "choix":{"donnees":["La caisse à graisse : {a} dm de long, {b} dm de large, {c} dm de haut"],"texte":"Trois morceaux de toile. <b>Un seul</b> se referme autour de la caisse. Lequel ?","indices":["Compte les faces de chaque taille : il en faut deux de {a} × {b}, deux de {a} × {c}, deux de {b} × {c}.","Plie dans ta tête : deux faces de la même paire ne doivent jamais arriver au même endroit."],
  "bravo":"Il se referme : chaque face trouve sa place, sans trou et sans pli. Clotilde plante sa première aiguille.","meme":"Plié, il lui manque un côté : deux faces tombent <b>au même endroit</b>, l'une sur l'autre. Clotilde déplie tout et sort d'autres morceaux.","taille":"Plié, il bâille : une face n'a <b>pas la bonne taille</b>. Il y a trois faces de {a} × {c}, et une seule de {a} × {b}. Clotilde sort d'autres morceaux.",
  "cas":[[4,3,2,0],[5,3,2,1],[4,2,3,2],[5,4,2,3],[3,2,4,0],[5,2,3,1]]},
 "face":{"donnees":["Le coffre du câble : {a} dm de long, {b} dm de large, {c} dm de haut"],"texte":"Cette housse-là a perdu <b>une face</b>. Choisis la pièce qui manque, et fais-la glisser sur une <b>couture</b> (les agrafes de cuivre) où elle se refermera.","pieces":"{l} × {h}",
  "indices":["Les faces vont par deux. Laquelle est toute seule sur le patron ?","Il y a déjà le devant ({a} × {c}), en haut. Le derrière doit se rabattre de l'autre côté."],
  "bravo":"Elle se referme. Le derrière fait face au devant, comme le fond fait face au couvercle.","piece":"Pliée, la housse bâille : cette pièce fait {l} × {h}. La face toute seule, c'était le devant : {a} × {c}. D'autres morceaux.","place":"La bonne pièce, mais pas au bon endroit : pliée, elle retombe <b>sur une autre face</b>, et l'autre côté reste ouvert. D'autres morceaux.",
  "cas":[[4,3,2],[5,3,2],[4,2,3],[5,4,3]]},
 "tambour":{"derouler":"Dérouler","reporter":"Reporter le diamètre","enrouler":"Coudre et enrouler",
  "voir":"La housse du tambour s'est envolée, mais Clotilde en a gardé une vieille, toute pareille. Elle a passé un <b>fil rouge</b> sur les bords. Déroule-la, et suis le fil des yeux.",
  "bord":"À plat, la housse, c'est <b>deux disques</b> et <b>un rectangle</b>. Le grand bord rouge du rectangle était cousu tout autour du disque. Il a donc la même longueur que…",
  "phrases":[{"t":"le tour du disque","ok":1},{"t":"le diamètre du disque","non":"Le diamètre traverse le disque tout droit, d'un bord à l'autre. Le fil rouge, lui, en faisait tout le tour."},{"t":"la longueur du tambour","non":"La longueur du tambour, c'est {h} cm : l'autre côté du rectangle. Suis plutôt le fil rouge."}],
  "bord_ok":"Oui : le grand bord fait <b>tout le tour du disque</b>. Mais un mètre ruban ne suit pas bien un rond. Clotilde préfère mesurer le diamètre, tout droit : <b>{d} cm</b>. Combien de fois tient-il dans le tour ?",
  "fois":"Trois fois, et un petit bout ! C'est vrai pour <b>tous les disques</b>, petits ou grands : le tour, c'est environ <b>3,14 fois le diamètre</b>. Ce nombre s'appelle π (« pi »).",
  "texte":"À toi de couper la toile neuve. Le disque a un diamètre de <b>{d} cm</b>. Quelle <b>longueur</b> doit avoir le grand bord du rectangle, pour faire juste le tour ?",
  "indices":["Le grand bord, c'est le tour du disque : le diamètre y tient 3 fois, plus un petit bout.","Tour du disque = 3,14 × diamètre.","3,14 × {d} : la calculatrice est là pour ça."],
  "bravo":"3,14 × {d} = <b>{L} cm</b>. La toile fait le tour du disque, pile. Le vent peut souffler.","court":"{x} cm : il manque <b>{e} cm</b> pour fermer. Le givre entrera par la fente. Le tour, c'est 3,14 fois le diamètre : 3,14 × {d} = {L} cm. Clotilde mesure un autre tambour.","long":"{x} cm : la toile dépasse de <b>{e} cm</b>. Un pli que le vent arrachera. Le tour, c'est 3,14 fois le diamètre : 3,14 × {d} = {L} cm. Clotilde mesure un autre tambour.",
  # (cimes.js, tambour) : le diamètre donné tel quel, trois diamètres sans le petit bout, le diamètre pris pour un rayon, la longueur du tambour à la place du tour
  "diametre":"{d} cm, c'est le diamètre : de quoi traverser le disque, pas en faire le tour. Le tour, c'est 3,14 fois plus long. Clotilde mesure un autre tambour.",
  "trois":"Presque ! Tu as compté 3 diamètres, mais oublié le petit bout : il manque <b>{e} cm</b>. Prends 3,14 au lieu de 3. Clotilde mesure un autre tambour.",
  "double":"La toile fait deux fois le tour ! {d} cm, c'est déjà le diamètre, d'un bord à l'autre : il n'y a pas à le doubler. Clotilde mesure un autre tambour.",
  "hauteur":"{h} cm, c'est la longueur du tambour : l'autre côté du rectangle. Celui que tu cherches fait le tour du disque. Clotilde mesure un autre tambour.",
  "cas":[[20,35],[30,50],[10,25],[50,70]]}}
B=D["bache"];B["choix"]["patrons"]=[{"dim":q[:3],"morceaux":[{"faces":f,"genre":g} for f,g in zip(patrons(*q),("bon","meme","taille"))]} for q in B["choix"]["cas"]];del B["choix"]["cas"]
B["face"]["patrons"]=[{"dim":q,**manque(*q)} for q in B["face"]["cas"]];del B["face"]["cas"]
# ---------------------------------------------------------------------------------------------- la piste : les critères de divisibilité
g=random.Random(41);som=lambda v:sum(map(int,str(v)))
def tire(lo,hi,si):
    while True:
        v=g.randint(lo,hi)
        if si(v):return v
def rang(regle,lo,hi,pieges):
    ok=lambda v:all(v%d==0 for d in regle);R=[tire(lo,hi,ok)]
    for p in pieges:
        for _ in range(4000):
            v=g.randint(lo,hi)
            if not ok(v) and p(v) and v not in R:R.append(v);break
        else:raise SystemExit('pas de piège')
    i=g.randrange(3);R[0],R[i]=R[i],R[0];return{"r":regle,"n":R,"bon":i}
T1=[rang([3],30,98,[lambda v:v%3,lambda v:v%3]) for _ in range(4)]+[rang([3],104,480,[lambda v:v%3,lambda v:v%3 and v%10 in(3,6,9)]) for _ in range(10)]
T2=[rang([9],108,890,[lambda v:v%3==0,lambda v:v%3 and som(v)%9 in(1,8)]) for _ in range(14)]
P3={(2,):[lambda v:v%2 and v%5==0,lambda v:v%2],(5,):[lambda v:v%10 in(2,4,6,8),lambda v:v%3==0],(10,):[lambda v:v%10==5,lambda v:v%2==0],(3,):[lambda v:som(v)%3==1,lambda v:v%10 in(3,9)],(9,):[lambda v:v%3==0,lambda v:v%10==9],
 (2,3):[lambda v:v%2==0,lambda v:v%3==0],(3,5):[lambda v:v%5==0,lambda v:v%3==0],(2,9):[lambda v:v%9==0,lambda v:v%6==0],(5,9):[lambda v:v%5==0 and v%3==0,lambda v:v%9==0]}
T3=[rang(list(r),1010,9890,p) for _ in range(2) for r,p in P3.items()]
D["piste"]={"titre":"Le carnet de Yuka","verifier":"Vérifier","continuer":"Continuer","refaire":"D'autres portes","partir":"Lâcher la corde","frein":"Frein","regle":"Porte sûre","neige":"Neige","et":" et de ","multiple":"multiple de ","sure":"Neige dure","molle":"Poudreuse","toile":"La toile cirée a glissé sur la poudreuse. La prochaine fois, elle ne suffira pas.","mauvaise":"Poudreuse !","car_somme":"{s} = {t}, pas dans la table de {d}.","car_fin":"{n} finit par {u} : pas un multiple de {d}.","bonne":"Neige dure","vitesses":[2.5,3.1,3.4],"lent":.55,
 "somme":{"texte":"Yuka ouvre son carnet. « Pour savoir si un nombre est un multiple de 3, pas besoin de poser la division. <b>Touche ses chiffres</b>, un par un : on les ajoute. »","nombre":471,"vu":"4 + 7 + 1 = <b>12</b>. Et 12 est dans la table de 3. Alors <b>471 est un multiple de 3</b>. Ça marche pour tous les nombres : on ajoute les chiffres, et on regarde la somme."},
 "tri":{"texte":"Cinq portes du haut de la piste. Fais glisser chaque numéro du bon côté : <b>neige dure</b> (multiple de 3) ou <b>poudreuse</b>.","indices":["Ajoute les chiffres de chaque numéro.","Si la somme est dans la table de 3 (3, 6, 9, 12, 15, 18, 21…), le numéro est un multiple de 3."],
  "bravo":"Tout est juste. {detail}","rate":"{n} : {s} = {t}. {verdict} Yuka tourne la page : d'autres numéros.","rate_dernier":"{n} finit par {u}, mais pour 3, le dernier chiffre ne dit rien : {s} = {t}, et ce n'est pas dans la table de 3. Yuka tourne la page : d'autres numéros.","oui":"C'est dans la table de 3.","non":"Ce n'est pas dans la table de 3.",
  "cas":[[234,512,87,405,371],[162,253,96,418,555],[345,208,711,134,69],[423,190,57,266,804]]},
 "neuf":{"texte":"« Pour 9, c'est la même idée : on ajoute les chiffres, et la somme doit être dans la table de <b>9</b>. Attention : 348 donne 3 + 4 + 8 = 15. C'est dans la table de 3, pas dans celle de 9. » Touche <b>tous</b> les multiples de 9.",
  "indices":["Ajoute les chiffres de chaque numéro.","La table de 9 : 9, 18, 27, 36… Une somme de 12 ou de 15 ne suffit pas."],
  "bravo":"Oui : {detail}. Les autres ont une somme qui n'est pas dans la table de 9.","rate":"{n} : {s} = {t}. {verdict} D'autres numéros.","rate_trois":"{n} : {s} = {t}. C'est dans la table de 3, mais pas dans celle de 9 : un multiple de 3 n'est pas toujours un multiple de 9. D'autres numéros.","oui":"C'est dans la table de 9 : c'était une porte sûre.","non":"Ce n'est pas dans la table de 9.",
  "cas":[[378,465,594,283,729],[657,348,801,475,936],[486,219,873,560,165],[747,564,198,907,315]]},
 "tout":{"texte":"« En bas, la règle change à chaque rangée. Voici un numéro. <b>Coche tout ce qui le divise.</b> Pour 2, 5 et 10, regarde seulement son <b>dernier chiffre</b>. Pour 3 et 9, ajoute ses chiffres. »",
  "indices":["Par 2 : il finit par 0, 2, 4, 6 ou 8. Par 5 : il finit par 0 ou 5. Par 10 : il finit par 0.","Par 3 et par 9 : ajoute ses chiffres. {s} = {t}."],
  "bravo":"{n} : il finit par {u}, et {s} = {t}. Tu sais lire les portes d'en bas.","rate":"{n} : il finit par {u}, et la somme de ses chiffres est {s} = {t}. {detail} Un autre numéro.",
  # (cimes.js, tout) : multiple de 3 coché « par 9 » ; finit par 5 coché « par 10 » ; multiple de 9 sans cocher « par 3 »
  "rate_neuf":"{s} = {t} : c'est dans la table de 3, mais pas dans celle de 9. Un multiple de 3 n'est pas toujours un multiple de 9. Un autre numéro.",
  "rate_dix":"{n} finit par 5 : la table de 5, oui. Mais pour 10, il faut finir par 0. Un autre numéro.",
  "rate_trois":"{s} = {t}, c'est dans la table de 9 : alors c'est aussi dans la table de 3. Un multiple de 9 est toujours un multiple de 3. Un autre numéro.",
  "oui":"divisible par {d}","non":"pas divisible par {d}",
  "cas":[4530,7245,1962,8120,3375,6048]},
 "troncons":[T1,T2,T3]}
D["benne"]={"tenir":"Maintiens pour tourner la manivelle","rafale":"Rafale ! Lâche la manivelle","givre":"Du givre sur le câble : maintiens, Tison souffle","eteint":"La rafale a soufflé la flamme","frein":"Le frein de secours a mordu le câble. La benne recule.","balance":"Balancement",
 "portees":[{"de":"gare","a":"relais","givre":[.62],"calme":[2.6,3.6],"rafale":[1.3,1.7],"force":1.0,"recul":.14},{"de":"relais","a":"col","givre":[.36,.72],"calme":[1.9,2.9],"rafale":[1.4,2.0],"force":1.25,"recul":.14}]}
json.dump(D,open(C+'cimes4.json','w'),ensure_ascii=False,indent=1);print('scenes',len(D['scenes']),'rangs',[len(t) for t in D['piste']['troncons']])

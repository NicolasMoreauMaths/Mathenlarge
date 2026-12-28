# Fabrique contenu/chapitre1.json et contenu/repartie_malo.json. « qui:pose| texte », une réplique par ligne ; « | texte » : récit.
import json,re;S='/atelier/essai5/contenu/'
def sc(t):return[[a.strip(),b.strip()] for a,b in (l.split('|',1) for l in t.strip().split('\n') if l.strip())]
SC={
'prologue':'''
| Il y a soixante ans, {heros} a libéré l'Aubélion, le Familier qui fait lever le soleil.
| Depuis, chaque matin, le soleil est revenu. Enfin… c'est ce que tout le monde croyait.
''',
'matin':'''
midi| Bonjour, étage moins douze. Il est sept heures. C'est le matin. Tout va bien.
nael:calme| Il fait nuit. Il fait toujours nuit. Mais Midi dit que c'est le matin, alors c'est le matin.
nael:calme| Midi, c'est la machine qui commande la ville. Elle parle dans tous les murs.
''',
'cadeau':'''
mamina:calme| Viens là, mon grand. Quel âge ça te fait, aujourd'hui ?
nael:calme| Douze ans, Mamina.
mamina:calme| Douze. C'est un bon âge pour les bêtises. Après, on n'ose plus.
| Du bout du doigt, elle tapote l'accoudoir. Trois coups courts, un coup long. Elle fait toujours ça.
mamina:tendre| Tiens. C'est lourd. Je l'ai gardée longtemps.
nael:surpris| Une radio ?
mamina:tendre| Je crois que c'était pour toi. Je ne sais plus pourquoi.
nael:inquiet| Pour moi ? Mais elle est plus vieille que moi.
mamina:calme| Oui. C'est ça qui est drôle.
''',
'etabli':'''
nael:calme| Elle est trop lourde pour une radio. Il y a quelque chose de coincé au fond.
nael:calme| Et il manque trois choses. Une pile. Une antenne. Et deux lampes : ces petits tubes de verre qui rendent le son plus fort.
mamina:calme| Descends voir au quartier. On trouve de tout, sous les tôles.
nael:inquiet| Tu viens avec moi ?
mamina:calme| Pas aujourd'hui. Demain, peut-être.
nael:calme| Elle dit ça depuis un an.
''',
'quartier':'''
nael:calme| Une pile chez Rivet, à la ferraille. Une antenne au fond de la mer, derrière la grille. Et des lampes… KO-7 garde des caisses pleines de vieilles pièces.
nael:inquiet| Il faudra leur parler. Bon. Je commence par quoi ?
''',
'rivet':'''
nael:inquiet| Euh… bonjour. Est-ce que vous auriez une pile pleine ?
rivet:calme| Une pile pleine ! Vous entendez ça ? La dernière, je l'ai vue quand j'avais encore tous mes cheveux.
rivet:calme| J'ai des fonds de piles. Un quart par-ci, un huitième par-là. Vide-les dans l'accumulateur.
nael:calme| L'accumulateur ?
rivet:calme| Le gros tube, là. Il avale le courant des petites piles et il le garde. Mais attention : il en veut pile la bonne dose.
''',
'rivet_fin':'''
rivet:calme| Eh ben. Moi, au troisième essai, j'avais fait sauter tout l'étage.
rivet:calme| C'est pour quoi, tout ce courant ?
nael:calme| Pour une radio.
rivet:calme| Une radio ? Et tu vas écouter qui ? Y a que Midi qui parle, ici.
''',
'grille':'''
nael:calme| La grille du port. Derrière, avant, il y avait la mer.
nael:calme| Mamina dit qu'elle bougeait toute seule. J'ai du mal à y croire.
nael:calme| Fermée. Mais la serrure est toute petite. J'ai mes crochets.
''',
'grille_ratee':'''
midi| J'entends gratter à la grille. Il n'y a rien à voir au port.
nael:inquiet| Doucement. Je recommence.
''',
'port':'''
nael:inquiet| Deux drones. Ils surveillent des bateaux qui ne bougeront plus jamais.
nael:calme| Accroupi, ils ne m'entendent pas. Et leur lumière s'arrête sur les épaves.
nael:calme| Là-bas, sur le grand bateau couché : une antenne.
''',
'antenne':'''
nael:surpris| Je l'ai ! Elle tient dans mon sac. Presque.
nael:inquiet| Maintenant, il faut revenir.
''',
'antenne_fin':'''
nael:calme| Personne ne m'a vu. Personne ne me voit jamais. Pour une fois, c'est pratique.
''',
'ko7':'''
nael:inquiet| Bonjour. Je cherche des lampes de radio.
ko7| Il n'y a aucune lampe dans ces caisses.
nael:calme| Ah. Tant pis.
ko7| Je ne suis pas un robot.
nael:surpris| … Pardon ?
ko7| Je suis très petit, et je ne dis que la vérité.
nael:calme| Il est énorme. Et c'est un robot. Il dit toujours le contraire. Alors s'il n'y a « aucune lampe »…
nael:calme| Je n'ai pas besoin d'insister. Il suffit de le laisser parler, et de retourner ses phrases.
''',
'ko7_une':'''
nael:surpris| Une lampe ! Entière !
ko7| Vous n'avez rien trouvé. Il n'en reste pas une deuxième.
nael:calme| Donc il en reste une deuxième.
''',
'ko7_fin':'''
nael:calme| Deux lampes. Merci, KO-7. Je veux dire : pas merci du tout.
ko7| Ne revenez jamais. Je m'amuse énormément, tout seul.
nael:calme| … Je repasserai.
''',
'tout':'''
nael:calme| La pile, l'antenne, les lampes. J'ai tout. Je rentre.
''',
'reparer':'''
nael:calme| La pile ici. Les lampes là. L'antenne derrière.
mamina:calme| Attention au circuit. Il a son caractère : il ne passe pas toujours par où on croit.
''',
'reparee':'''
| Trois grésillements courts. Un long. Puis une voix.
''',
'contact':'''
celeste:calme| Ici Céleste. Il y a quelqu'un ?
nael:surpris| …
celeste:fiere| Je t'entends respirer, tu sais.
nael:inquiet| Euh. Oui. Bonjour. Je m'appelle Naël.
celeste:surprise| Ça marche ! ÇA MARCHE ! Tison, ça marche !
nael:calme| C'est qui, Tison ?
celeste:fiere| Mon Familier. Il est sous la table, la radio lui fait peur. Tu appelles d'où, toi ? Il fait beau, chez toi ?
nael:inquiet| Il fait… étage moins douze.
celeste:calme| C'est pas une météo, ça.
nael:calme| Et chez toi ?
celeste:fiere| Grand soleil. J'ai même dû fermer un volet.
nael:surpris| Tu as vu le soleil ?
celeste:calme| Ben… oui ? Il est là, il est gros, il est difficile à rater. Attends, on m'appelle. Je te reprends ce soir. Ne bouge pas !
| La voix disparaît. Au fond de la radio, quelque chose s'est mis à briller.
nael:surpris| Une pierre. Elle est tiède. Ici, rien n'est jamais tiède.
mamina:tendre| Qui c'était ?
nael:calme| Une fille. Elle dit qu'elle voit le soleil.
mamina:calme| Quelle chance elle a.
''',
'celeste':'''
celeste:fiere| Un garçon qui n'a jamais vu le soleil. Soit il est très drôle, soit il habite dans une cave.
ancien:calme| À qui tu parles ?
celeste:calme| À la radio, {papi|mamie}. J'ai réparé l'antenne. Quelqu'un a répondu !
ancien:calme| Moi, à ton âge, quand une voix sortait du noir, c'était dans une grotte. Je t'ai raconté la grotte ?
celeste:calme| Quarante fois. Mais j'aime bien quand tu la racontes.
helene:calme| Céleste ! C'est la fête, ce soir : soixante ans jour pour jour que l'Aubélion est libre. Et on n'a rien de prêt.
helene:calme| Il manque les œufs, et des cerises. Et je dois finir de régler ma machine. Tu t'en occupes ?
celeste:fiere| Je m'occupe de tout. Comme d'habitude.
''',
'village':'''
celeste:fiere| Les œufs chez Ninon. Les cerises… c'est Malo qui les a. Aïe. Et maman est à sa machine, elle va oublier l'heure.
celeste:calme| Viens, Tison. Tu viens ? … Il attend toujours devant les portes. Jamais dedans, jamais loin.
''',
'poules':'''
ninon| Céleste ! Mes quatre poules se sont sauvées. Pas de poules, pas d'œufs. Pas d'œufs, pas de tarte.
celeste:fiere| Laisse-moi faire. Je parle couramment la poule.
ninon| Elles filent droit devant toi, à l'opposé. Alors mets-toi derrière, et pousse-les vers l'enclos.
''',
'poules_fin':'''
ninon| Toutes les quatre ! Tiens, voilà les œufs. Tout frais, un peu secoués.
celeste:calme| Tison, tu peux descendre de cet arbre. Elles sont rentrées.
''',
'malo':'''
vieux_malo:fier| Céleste ! Justement. {Ton grand-père|Ta grand-mère} me doit une revanche depuis soixante ans.
celeste:calme| Et moi j'ai besoin de tes cerises.
vieux_malo:calme| Alors c'est toi qui joues à sa place. Tu me bats, tu les as. Tu perds, je raconte tout. Depuis le début.
celeste:fiere| Un duel de répartie ? Contre toi ? Tu dis au moins une bêtise par phrase.
vieux_malo:fier| Trouve-la, alors.
''',
'malo_fin':'''
vieux_malo:surpris| Bon. D'accord. Tu as gagné. Comme {lui|elle}. Exactement comme {lui|elle}.
celeste:calme| On t'attend ce soir, tu sais.
vieux_malo:calme| Je sais. J'y suis déjà. J'ai douze minutes d'avance.
''',
'helene':'''
celeste:calme| Maman ? La fête, c'est ce soir. Tu te souviens ?
helene:calme| Oui, oui. Regarde ça. Hier, le soleil s'est levé quatre minutes plus tard que l'an dernier à la même date. Et l'an dernier, c'était déjà trois.
celeste:calme| Quatre minutes, c'est rien.
helene:inquiete| Aujourd'hui, c'est rien. L'Aubélion fatigue, Céleste. Personne ne veut le dire.
helene:calme| Alors je construis de quoi garder un peu de lumière pour l'hiver. Un Soleil-machine. Dans trente jours, on l'allume.
celeste:fiere| Tu vas mettre le soleil en bocaux.
helene:calme| Voilà. Comme des confitures. J'arrive, promis.
''',
'helene_plus':'''
celeste:calme| Elle a dit « j'arrive ». Ça veut dire dans une heure. Ce sera juste l'heure du dîner.
''',
'soir':'''
celeste:calme| Tout est prêt. Et le soleil descend. Il va arriver.
''',
'aubelion':'''
| Chaque soir, l'Aubélion traverse le village à pied. Personne ne le lui demande.
ancien:fier| Le voilà. Soixante ans, et il a toujours la même démarche.
celeste:calme| Il te cherche, {papi|mamie}.
ancien:calme| Il marchait devant moi. Moi, derrière. Maintenant, c'est l'inverse : c'est moi qu'il attend.
celeste:calme| Et la statue ? Elle te ressemble.
ancien:fier| Ils ont raté mon nez.
helene:inquiete| Il boite un peu. Vous avez vu ?
ancien:calme| Il est vieux, Hélène. Comme moi. Allez. À table.
''',
'diner':'''
helene:calme| Malo, {papa|maman}, et moi. Chacun a déjà choisi sa part. Céleste, tu coupes ?
celeste:fiere| Et le reste, c'est pour moi et Tison.
''',
'recit':'''
ancien:fier| L'année de mes douze ans, il faisait nuit en plein jour. Alors je suis {parti|partie} avec {premier}, et…
vieux_malo:calme| Et moi !
helene:calme| {Papa|Maman}… On connaît.
vieux_malo:calme| {Il|Elle} va dire qu'{il|elle} a monté la montagne {tout seul|toute seule}.
ancien:calme| … Bon. Mangez, ça refroidit.
| Tout le monde a soupiré. Sauf Céleste.
celeste:calme| Et après ? L'Aubélion, quand les chaînes sont tombées, il a fait quoi ?
ancien:fier| Rien. C'est ça que personne ne croit. Il aurait pu s'envoler. Il s'est assis à côté de moi, et il a attendu que je me lève.
''',
'part':'''
celeste:calme| Je porte sa part à Tison.
''',
'tison':'''
celeste:calme| Tiens. Avec la croûte, comme tu aimes.
celeste:calme| Tu peux entrer, tu sais. Il y a un feu, il y a un coussin.
| Tison regarde la porte ouverte. Il s'assoit devant.
celeste:fiere| D'accord. Tu gardes la maison. T'es le pire gardien du monde, mais tu restes. C'est déjà ça.
| Derrière elle, dans la maison, trois grésillements courts. Un long.
celeste:surprise| Naël !
''',
'nuit':'''
celeste:fiere| Ici Céleste. Tu es là ?
nael:calme| Je n'ai pas bougé.
celeste:surprise| Depuis ce matin ?
nael:inquiet| Tu avais dit « ne bouge pas ».
celeste:fiere| … Je vais bien t'aimer, toi.
celeste:calme| Ma mère construit une machine à garder le soleil. Elle l'allume dans trente jours. Je te raconterai.
''',
'nuit_nael':'''
nael:inquiet| Trente jours ? C'est drôle.
nael:inquiet| Tout à l'heure, l'écran de Midi a tremblé. À la place de « Tout va bien », il y avait écrit : « Lumière restante : 30 jours ». Juste une seconde.
celeste:calme| Et après ?
nael:calme| Après, c'était de nouveau marqué « Tout va bien ».
celeste:calme| Naël… quand quelqu'un répète que tout va bien, chez moi, c'est que rien ne va.
| Dans le fauteuil, Mamina dort. Sa main tapote l'accoudoir. Trois coups courts. Un long.
''',
'perdu_poules':'''
celeste:calme| Doucement. Si je cours, elles s'éparpillent. Un petit pas, et elles avancent.
'''}
CH={"_lisez-moi":"Le chapitre 1. scenes : [qui:pose, réplique] ; « » seul = récit ; {a|b} : garçon ou fille du premier jeu. causeries : ce que disent les habitants quand on leur parle. piles, radio, tarte, ko7 : les réglages des mini-jeux (nombres tirés au hasard à chaque essai).",
"titre":"Chapitre 1","nom":"L'anniversaire",
"questions":{"titre":"Il y a longtemps, un enfant a sauvé le soleil.","nom":"Comment s'appelait-il ?","exemple":"Son prénom","genre":["Un garçon","Une fille"],"familier":"Et son tout premier Familier ?","ok":"C'est bien ça","connu":"Je me souviens de ta partie de 6e. Le soleil a été sauvé par <b>{heros}</b>, avec <b>{premier}</b>.","autre":"Non, quelqu'un d'autre"},
"familiers":{"braisot":"Braisot","flotin":"Flotin","pousselin":"Pousselin"},
"scenes":{k:sc(v) for k,v in SC.items()},
"objectifs":{"mamina":"Va voir Mamina","etabli":"Pose la radio sur l'établi","sortir":"Descends au quartier","pieces":"Trouve les trois pièces, dans l'ordre que tu veux","caisses":"Ouvre la caisse où se cache une lampe","port":"Prends l'antenne sans te faire voir","retour":"Repasse la grille sans te faire voir","rentrer":"Rapporte les pièces à la maison","radio":"Répare la radio","sortirC":"Sors dans le village","village":"Prépare la fête, dans l'ordre que tu veux","poules":"Pousse les quatre poules dans l'enclos","rentrerC":"Rentre à la maison pour le dîner","table":"Passe à table","tison":"Porte sa part à Tison, dehors","appel":"Retourne à la radio"},
"pieces":[["pile","Une pile pleine"],["antenne","Une antenne"],["lampes","Deux lampes de radio"]],
"fete":[["oeufs","Les œufs de Ninon"],["cerises","Les cerises de Malo"],["maman","Prévenir maman"]],
"regle_malo":{"titre": "Duel de répartie", "points": ["Malo parle. <b>Touche le morceau de sa phrase qui est faux</b>, puis valide. Tu peux changer d'avis avant.", "Ensuite, <b>choisis ta réplique</b>. Si elle est juste, Céleste prend le dessus. Si elle est fausse, c'est lui.", "La jauge du haut montre qui a le dessus. <b>Toute bleue</b>, les cerises sont à toi. <b>Toute rouge</b>, Malo gagne, et tu recommences."]},
"notes":{"poules":["arrows-out-cardinal","Pousse les poules","Elles fuient à l'opposé de toi. Passe derrière elles."],"accroupi":["arrow-fat-down","Accroupi, tu ne fais aucun bruit","Debout, tu vas plus vite, mais les drones t'entendent."],"tison":["hand-pointing","Tison te suit","Il a peur de presque tout. Tu peux le caresser."],"parler":["chat-circle-text","Parle aux gens","Beaucoup de monde vit ici. Approche-toi, et caresse aussi les animaux."],"retourne":["question","KO-7 dit toujours le contraire","Retourne chacune de ses phrases, puis cherche le numéro de la caisse."]},
"causeries":{
 "mamina":[sc('''mamina:calme| Tu sais ce qui me manque ? Avoir trop chaud. Se plaindre d'avoir trop chaud, à plusieurs.'''),sc('''mamina:calme| Quand j'étais petite, je parlais trop vite. On me le disait tout le temps.
nael:calme| Toi ?
mamina:tendre| Moi.'''),sc('''mamina:calme| Tu as mangé ? … Je t'ai déjà demandé ?
nael:calme| Oui, Mamina. Et oui, Mamina.''')],
 "okto":[sc('''okto:calme| Bouillon ? Il est chaud. C'est sa seule qualité.
nael:calme| Je n'ai pas de quoi payer.
okto:calme| Alors il est gratuit. C'est ton anniversaire, il paraît. Ta grand-mère l'a dit à tout le monde. Trois fois.'''),sc('''okto:calme| L'arbre, là, au milieu ? Il est mort avant ma naissance. On l'arrose quand même.
nael:calme| Pourquoi ?
okto:calme| On sait jamais.'''),sc('''okto:calme| Midi m'a proposé de m'installer plus haut, à l'étage zéro. J'ai demandé qui donnerait à manger aux chats. Il n'avait pas la réponse.''')],
 "rivet":[sc('''rivet:calme| Tu regardes mon bonnet ? C'est un ours. Un ours, c'était comme un gros chat, mais qui te mangeait.'''),sc('''rivet:calme| Je répare. Je répare ce qui a déjà été réparé. Un jour il n'y aura plus que des réparations, et plus rien dessous.''')],
 "ko7":[sc('''ko7| Je n'ai aucun ami. C'est merveilleux.
nael:calme| … Tu veux dire que tu es triste ?
ko7| Non. Pas du tout. Jamais.
nael:calme| D'accord. Je reviendrai te voir.''')],
 "helene":[sc('''helene:calme| Deux minutes, Céleste. Deux vraies minutes. Pas comme tout à l'heure.''')],
 "malo":[sc('''vieux_malo:calme| Tu lui diras que je suis arrivé avant.
celeste:calme| Avant quoi ?
vieux_malo:fier| Avant tout.''')],
 "ninon":[sc('''ninon| Tu entends ? Plus un bruit. Quatre poules qui réfléchissent.''')],
 "achille":[sc('''achille| Regarde-moi ce potiron ! Il a poussé d'un kilo par semaine. Moi aussi, mais moi on ne m'applaudit pas.'''),sc('''achille| J'étais petit quand la nuit est tombée en plein jour. Mon père a compté les secondes, il paraît. Il s'est arrêté à mille.''')],
 "pecheur":[sc('''| Le pêcheur pose un doigt sur sa bouche. Dans son seau, il n'y a rien. Il a l'air très content.''')],
 "ancien":[sc('''ancien:calme| {premier} dort toute la journée, maintenant. À son âge, il a le droit. Moi aussi, d'ailleurs. Mais moi on me réveille.'''),sc('''ancien:calme| Tu l'as vue, la statue ? Un casque ! Je n'ai jamais porté de casque.
celeste:fiere| Et le nez ?
ancien:fier| Ne me parle pas du nez.'''),sc('''ancien:calme| Ta mère travaille trop. Dis-le-lui, toi. Moi, elle me répond des nombres.''')]},
"piles":{"etapes":[
 {"titre":"L'accumulateur","but":[1,1],"denominateurs":[2,4,8],"k":3,"n":5,"texte":"Chaque pile a gardé une partie de sa charge. <b>Choisis des piles qui font exactement 1</b> ensemble, puis branche.","indices":["Une demi-pile, c'est autant que deux quarts, ou quatre huitièmes. Compte tout en huitièmes.","Compte tout en huitièmes : il en faut 8. Une des piles à prendre est {a}."]},
 {"titre":"Une deuxième dose","but":[1,1],"denominateurs":[2,3,6,12],"k":3,"n":6,"texte":"Celles-ci viennent d'une autre machine. <b>Encore 1, exactement.</b>","indices":["Des demis, des tiers, des sixièmes : compte tout en douzièmes.","Compte tout en douzièmes : il en faut 12. Une des piles à prendre est {a}."]},
 {"titre":"La dose de la radio","but":[3,4],"denominateurs":[2,3,4,6,12],"k":3,"n":6,"texte":"La vieille radio est fragile : elle ne supporte que <b>trois quarts</b> de charge. Pas plus.","indices":["Trois quarts, c'est combien de douzièmes ? Compte tout avec la même unité.","Trois quarts, c'est 9 douzièmes. Une des piles à prendre est {a}."]}],
 "erreurs":{"haut_bas":"<b>Rivet</b> : « {a} en haut, {d} en bas ? On n'ajoute jamais les nombres du bas : ils disent seulement en combien de parts égales on a partagé une pile pleine. »",
  "unites":"<b>Rivet</b> : « {a} en haut, {d} en bas : ça semble tomber juste. Mais tes piles ne sont pas toutes partagées en {d} : on n'ajoute les nombres du haut que si ceux du bas sont les mêmes. »"}},
"radio":{"etapes":[
 {"titre":"1. L'aiguille","formes":["+ ×","− ×","+ × −"],"max":9,"texte":"Le courant traverse les modules et arrive à un nombre. <b>Place l'aiguille sur ce nombre</b>, puis allume.","indices":["Le module × attire le courant plus fort que + et −. Où qu'il soit, c'est par lui que le courant passe d'abord.","Fais d'abord la multiplication. Ensuite seulement, le reste."]},
 {"titre":"2. La pince","formes":["+ ×","× +","− ×","× −"],"max":9,"pince":1,"texte":"La station est sur <b>{v}</b>, l'aiguille y est déjà. <b>Pose la pince sur les modules par où le courant doit passer en premier.</b>","indices":["Sans la pince, le circuit donne {s}. Essaie dans ta tête : que se passe-t-il si + ou − passe en premier ?","La pince oblige à calculer d'abord ce qu'elle serre. Tu cherches {v}."],"bravo":"La pince fait le travail des parenthèses."},
 {"titre":"3. Le grand circuit","formes":["× + ×","+ × −","× − +","+ × ×","× − ×"],"max":9,"pince":1,"texte":"Quatre modules. La station est sur <b>{v}</b>. La pince peut en serrer deux, ou trois.","indices":["Sans la pince, le circuit donne {s}. Il faut donc {v} : essaie la pince sur chaque + et chaque −.","Ce qui est dans la pince passe d'abord. Ensuite les ×. À la fin, les + et les −."]}],
 "erreurs":{"gauche":"<b>Mamina</b> : « Tu as compté de gauche à droite, comme on lit. Le courant, lui, court d'abord au module ×, où qu'il soit. »",
  "inutile":"Ta pince ne change rien : le courant passait déjà par là en premier. Avec ou sans elle, il arrive à <b>{s}</b>."}},
"serrure":{"goupilles":2,"max":5,"bruit":3},
"veille":{"vue":{"loin":4,"accroupi":0.95},"rondes":[{"vitesse":1.25,"pause":1.4,"points":[[24.9,5.4],[24.9,8.0],[28.0,8.0],[28.0,15.4]]},{"vitesse":1.2,"pause":1.6,"points":[[29.3,4.6],[34.4,4.6]]}],"abris":[[24.9,-4.7],[25.0,0.9],[30.6,5.2]],"antenne":[31.4,5.2]},
"ko7":{"places":[[-2.6,-6.2],[-1,-6.2],[0.6,-6.2],[2.2,-6.2],[-3.4,-8.6],[-1.8,-8.6],[-.2,-8.6],[1.4,-8.6]],
 "dit":{"multiple":"Ce n'est surtout pas un multiple de {m}.","pair":"C'est un nombre pair.","impair":"C'est un nombre impair.","plus":"C'est plus grand que {b}.","moins":"C'est plus petit que {b}."},
 "vrai":{"multiple":"c'est un multiple de {m}","pair":"il est impair","impair":"il est pair","plus":"il n'est pas plus grand que {b} : il vaut {b} ou moins","moins":"il n'est pas plus petit que {b} : il vaut {b} ou plus"},
 "rate":["Un rat ! Rien qu'un rat.","Vide. Enfin, vide… il y avait un rat.","Des boulons. Et un rat dessus."],"mele":"Perdu ! Enfin… bravo ! Je ne mélange surtout pas les numéros."},
"poules":{"zone":[-12.6,-13.6,-1.4,-4.6],"enclos":[-11.4,-13.5,-6.3,-10.4],"depart":[[-3.4,-7.2],[-1.0,-6.6],[-4.6,-11.2],[-3.0,-9.4]]},
"tarte":{"titre":"La tarte aux cerises","convives":[{"nom":"ancien"},{"nom":"helene"},{"nom":"vieux_malo"}],"demandes":[[[1,4],[1,3],[1,6]],[[1,2],[1,5],[1,10]],[[1,3],[1,6],[2,9]],[[1,4],[1,8],[5,12]],[[2,5],[1,3],[1,15]]],
 "texte_coupe":"Chacun a dit ce qu'il voulait. <b>En combien de parts égales couper la tarte</b>, pour pouvoir servir tout le monde sans recouper ?","texte_sert":"{N} parts égales : tout le monde peut être servi. <b>Glisse les parts dans les assiettes.</b> Tu peux aussi toucher une assiette, puis les parts.","indice_coupe":"{nom} veut {f} de la tarte. Pour ça, il faut pouvoir partager la tarte en {d} morceaux de même taille : le nombre de parts doit être dans la table de {d}. Et pareil pour les autres.","indice_sert":"Pour prendre un tiers de {N} parts, on partage {N} en 3.","miettes":"On ne peut pas la servir sans faire de miettes.","autre":"Chacun change d'avis","change":"Il faut recommencer, et chacun a changé d'avis.","bravo":"Tout le monde est servi.","reste":"C'est pour Céleste et Tison.",
 "erreurs":{"un_seul":"{n} parts, c'est parfait pour {nom}. Mais il faut un nombre qui convienne aux trois à la fois.",
  "haut":"{f}, c'est {a} {parts} quand la tarte est coupée en {d}. Ici, elle est coupée en {n} : les parts sont plus petites, il en faut plus.",
  "bas":"Dans {f}, le {d} dit en combien partager la tarte, pas combien de parts donner."}},
"fin":{"titre":"Fin du chapitre 1","texte":"Naël a une voix dans sa nuit. Céleste a un secret dans sa radio. La suite : « Même adresse ».","jours":"jours","celeste":"avant d'allumer la machine","nael":"de lumière restante"}}
json.dump(CH,open(S+'chapitre1.json','w'),ensure_ascii=False,indent=1)
D={"_lisez-moi":"Le duel de Malo. Même format que repartie.json, sans botte finale. {il|elle} : le héros de 6e.",
"adversaire":{"nom":"Malo","visage":"vieux_malo"},"reglages":{"but":3,"ou":[2.2,-1.5],"vise":2.1,"elan":3,"sans_chrono":99},
"phrases":[
 {"id":"parties","premiere":True,"dit":"[On a joué {n} parties], {lui|elle} et moi. [J'en ai gagné {g}]. [*J'ai gagné plus d'une partie sur deux], quand même.","variantes":[{"n":20,"g":8,"m":10,"p":12},{"n":30,"g":14,"m":15,"p":16},{"n":50,"g":22,"m":25,"p":28}],"indice":"Combien fait la moitié de {n} ? Compare avec {g}.","rate_mot":"Ça, je l'ai noté dans un carnet. Tout est noté.",
  "repliques":{"juste":["La moitié de {n}, c'est {m}. Avec {g}, tu as gagné moins d'une fois sur deux."],"faux":["Tu en as gagné {p}, en fait. Tu comptes mal.","{p}, c'est ce que j'ai perdu. Merci de me le rappeler.","Il a gagné {g} parties sur {n}. La moitié serait {m} : c'est moins de la moitié."],"hors":["Vous jouiez à quoi, d'abord ?","À tout. C'est bien le problème."],"mechant":["Même mon chat gagne plus souvent que toi."]},"bravo":"Moins de… Mais j'étais tellement près !"},
 {"id":"casquette","dit":"[Tous les champions du village portaient une casquette]. [Moi, je portais une casquette]. [*Donc j'étais un champion].","variantes":[{}],"indice":"Tous les chats ont des moustaches. Le facteur a des moustaches. Est-ce un chat ?","rate_mot":"C'est la vérité. Il y a des photos.",
  "repliques":{"juste":["Tous les chats ont quatre pattes. Ma table aussi. Et ma table, c'est pas un chat."],"faux":["Tu n'étais pas champion, parce que ta casquette était trop grande.","Elle m'allait très bien, ma casquette.","Tous les champions ont une casquette, mais d'autres gens aussi en portent. La casquette ne prouve rien."],"hors":["Elle est où, maintenant, cette casquette ?","Au musée. Enfin, dans mon grenier."],"mechant":["Ta casquette était plus intelligente que ce qu'il y avait dessous."]},"bravo":"Ma… table ? … Ah. Ah oui. Zut."},
 {"id":"avance","dit":"[J'avais rendez-vous à {h} heures]. [Je suis arrivé avec {a} minutes d'avance]. [*Il était {h} h {a}] et personne n'était là !","variantes":[{"h":15,"a":20,"k":14,"b":40},{"h":17,"a":12,"k":16,"b":48},{"h":11,"a":25,"k":10,"b":35}],"indice":"Être en avance, c'est arriver avant l'heure. {h} h {a}, est-ce avant ou après {h} h ?","rate_mot":"Oui. Je suis toujours en avance. Demande à n'importe qui.",
  "repliques":{"juste":["{a} minutes avant {h} heures, il est {k} h {b}. À {h} h {a}, c'est toi qui étais en retard."],"faux":["{a} minutes avant {h} h, il est {k} h {a}.","Et la petite aiguille, tu l'as mangée ?","Une heure a 60 minutes : 60 − {a} = {b}. Il était {k} h {b}."],"hors":["Tu as attendu longtemps ?","Assez pour finir ma tartine. Et la sienne."],"mechant":["Peut-être que personne n'avait envie de te voir."]},"bravo":"En retard ? MOI ? … Ça expliquerait beaucoup de choses."},
 {"id":"course","dit":"[Je courais jusqu'au port en {a} secondes]. [{Lui|Elle}, en {b} secondes]. [*J'étais le plus rapide] : {a}, c'est plus que {b}.","variantes":[{"a":54,"b":47,"d":7},{"a":63,"b":55,"d":8},{"a":71,"b":65,"d":6}],"indice":"Le plus rapide, est-ce celui qui met le plus de temps, ou le moins de temps ?","rate_mot":"Chronométré par Lubin en personne. Rien à redire.",
  "repliques":{"juste":["{a} secondes, c'est plus long. Le plus rapide, c'est celui qui met le moins de temps. Tu as perdu de {d} secondes."],"faux":["Vous êtes à égalité : le port n'a pas bougé.","Voilà. Égalité. On va dire égalité.","Même distance, mais {a} secondes contre {b} : celui qui met {a} secondes arrive {d} secondes après."],"hors":["Vous alliez faire quoi, au port ?","Courir. Je viens de le dire."],"mechant":["À te voir marcher, j'ai du mal à croire que tu aies couru un jour."]},"bravo":"Le moins de temps… Soixante ans que je raconte ça à l'envers."},
 {"id":"cerises","dit":"[J'ai cueilli {t} kilos de cerises]. [J'en ai mangé la moitié, puis encore la moitié du reste]. [*Il ne reste donc plus rien]. Désolé !","variantes":[{"t":8,"m":4,"r":2},{"t":12,"m":6,"r":3},{"t":20,"m":10,"r":5}],"indice":"Fais-le en deux fois. Après la première moitié, combien reste-t-il ? Puis partage ce reste.","rate_mot":"Ça, demande à mon ventre. Il confirme.",
  "repliques":{"juste":["La moitié de {t}, il reste {m}. La moitié de {m}, il reste {r}. Tu me dois {r} kilos de cerises."],"faux":["Il en reste {m} kilos. Donne.","Ça, c'était avant ma deuxième faim.","Après la première moitié, il reste {m} kilos. Il en mange encore la moitié : il en reste {r}."],"hors":["Et tu as gardé les noyaux ?","Oui. Pour les lancer sur les statues."],"mechant":["Vu ton ventre, tu as aussi mangé le panier."]},"bravo":"Tu as regardé sous la table, avoue. … Bon, {r} kilos, oui."},
 {"id":"moyen","dit":"[J'ai demandé ma revanche {a} fois par mois]. [Pendant {b} ans]. [*Ça fait {f} fois], et {il|elle} a toujours dit « demain ».","variantes":[{"a":3,"b":10,"f":30,"q":36,"p":360,"x":130},{"a":2,"b":20,"f":40,"q":24,"p":480,"x":240},{"a":5,"b":10,"f":50,"q":60,"p":600,"x":150}],"indice":"Combien de mois dans une année ? Calcule d'abord pour un an.","rate_mot":"Ça, c'est vrai. J'ai même usé une porte à force de frapper.",
  "repliques":{"juste":["{a} fois par mois, ça fait {q} fois par an. Pendant {b} ans : {p} fois. Tu es plus têtu que tu crois."],"faux":["{x} fois, plutôt. Il faut compter les mois.","Tu les as comptés sur tes doigts, tes mois ?","Un an, c'est 12 mois : {a} × 12 = {q} fois par an. Puis {q} × {b} = {p}."],"hors":["Et si tu demandais gentiment ?","Je demande TOUJOURS gentiment. En criant un peu."],"mechant":["Soixante ans à demander, et personne ne t'a dit que tu étais lourd ?"]},"bravo":"{p} fois. Et pas UNE fois « oui ». Tu te rends compte ?"}],
"silence":["Alors ? On donne sa langue au chat ?","Je t'ai coupé le souffle, c'est ça ?"],"elan":"Trois d'affilée : ça compte double !","pique":["Oh. … Tu tiens ça de ta mère, ça.","Aïe. Celle-là, elle pique."],
"perdu":["HA ! J'ai gagné ! Attends que je le note quelque part. Bon… je te laisse une autre chance.","Il est trop content. Allez, je me concentre, et je recommence."],"perdu_pose":"calme"}
json.dump(D,open(S+'repartie_malo.json','w'),ensure_ascii=False,indent=1)
print(len(json.dumps(CH)),sorted({q for v in CH['scenes'].values() for q,_ in v}|{q for v in CH['causeries'].values() for s in v for q,_ in s}))

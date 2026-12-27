# Fabrique contenu/chapitre2.json et contenu/repartie_gontran.json. Même écriture que textes_ch1.py : « qui:pose| texte », une réplique par ligne ; « | texte » : récit.
import json;S='/atelier/essai5/contenu/'
def sc(t):return[[a.strip(),b.strip()] for a,b in (l.split('|',1) for l in t.strip().split('\n') if l.strip())]
SC={
'silence':'''
midi| Bonjour, étage moins douze. Il est sept heures. C'est le matin. Tout va bien.
| Sur l'écran de Midi, une demi-seconde : « Lumière restante : 29 jours ».
nael:inquiet| Vingt-neuf. Hier, c'était trente.
''',
'radio_muette':'''
nael:calme| Ici Naël. Céleste ? Tu es là ?
| Rien. Un souffle, un grésillement. Même pas une mauvaise nouvelle.
nael:inquiet| Hier, on l'entendait comme si elle était derrière la porte.
mamina:calme| Elle a toujours fait ça, cette radio. Elle parle à certaines heures. Quand ça chante.
nael:surpris| Quand quoi chante ?
mamina:tendre| En dessous. Très en dessous. Pose ta main par terre.
| Le sol tremble un tout petit peu. Trois fois. Puis plus rien.
nael:surpris| Il y a quelque chose, en bas.
mamina:calme| Demande à Okto. Il livre partout, lui. Même là où il n'y a plus d'étages.
''',
'okto':'''
nael:inquiet| Okto ? Qu'est-ce qu'il y a, tout en dessous ?
okto:calme| Des gens qui ont faim. Comme au-dessus.
okto:calme| L'ascenseur descend jusqu'à moins vingt. Mais il n'a plus de boutons, et les numéros des étages sont tombés. Moi, j'ai le vertige.
nael:calme| Et ça chante, en bas ?
okto:calme| À la station de métro. Tu veux y aller ? Alors tu livres en passant. Quatre soupes. Les clients sont prévenus : ils te diront où ils habitent.
okto:calme| Enfin, ils te le diront à leur façon.
''',
'ascenseur':'''
nael:calme| Moins onze en haut, moins vingt en bas. Plus on descend, plus le nombre après le « moins » est grand.
nael:inquiet| Et presque aucun numéro sur les portes. Il va falloir réfléchir avant de sonner.
''',
'station':'''
| Moins dix-neuf. Les portes s'ouvrent sur du noir, des guirlandes, et des gens.
nael:surpris| Ils habitent dans le métro.
nael:surpris| Et les murs… ce sont des cristaux. Il y en a partout. Mais ils sont éteints.
''',
'anatole':'''
anatole:fier| Attention à la fermeture automatique des portes ! Prochain départ : bientôt.
nael:calme| Bonjour. Il part où, votre train ?
anatole:calme| Il ne part pas. Il a un peu de retard.
nael:inquiet| Beaucoup ?
anatole:calme| Je préfère ne pas compter, ça inquiète les voyageurs. Alors j'annonce. Une station sans annonces, c'est une grotte.
nael:calme| On m'a dit que ça chantait, ici.
anatole:fier| Les cristaux ! Réglés comme des horloges. Chacun chante à son rythme. Et quand ils chantent tous à la même minute, mon garçon… toutes les lampes se rallument. Même les vieilles radios.
nael:surpris| Même les radios ? Et c'est quand, la prochaine fois ?
anatole:calme| Ça, il faut le demander à la grande horloge. Elle est arrêtée. Mais on peut encore la tourner à la main.
''',
'horloge_fin':'''
anatole:fier| Mesdames et messieurs, silence en gare. Dans trois, deux, un…
''',
'chant':'''
| Un cristal chante. Puis deux. Puis toute la station.
celeste:surprise| … -ël ? Naël ! Enfin ! J'ai parlé toute seule pendant une heure. Tison en a eu assez avant moi.
nael:surpris| Céleste ! Je suis dans une station. Les cristaux chantent, et la radio remarche.
celeste:surprise| Les cristaux ? Chez moi aussi, il y a des cristaux qui chantent. Dans la Grotte des Échos.
nael:inquiet| Ici, le grand est éteint, au fond. Je crois que c'est lui qui porte nos voix.
celeste:fiere| Alors on fait simple. Toi, tu réveilles le tien. Moi, je réveille le mien.
nael:calme| Il y a des drones.
celeste:fiere| Et moi, il y a sûrement quelqu'un qui dira non. On échange ?
nael:calme| … Non. Garde les gens.
| La lumière baisse. La voix s'efface au milieu d'un rire.
''',
'aurore':'''
celeste:calme| Elle s'est encore coupée. Bon. La Grotte des Échos. C'est au nord, après le pont de bois.
ancien:fier| J'ai entendu « grotte ».
celeste:surprise| {Papi|Mamie} ! Tu étais là depuis quand ?
ancien:calme| Depuis « Tison en a eu assez ». Je viens avec toi. J'y suis {entré|entrée} à douze ans, avec {premier} et une lampe qui n'éclairait rien.
celeste:calme| Et ton dos ?
ancien:fier| Mon dos reste ici. Moi, je viens.
''',
'grotte':'''
celeste:surprise| Il fait tout noir. Tu m'avais dit que ça brillait comme une fête foraine.
ancien:calme| Ça brillait. Même en plein midi, on aurait cru la nuit de Noël.
| Tison s'assoit à l'entrée. Il regarde le noir. Le noir le regarde.
celeste:calme| Toi, tu gardes la porte. D'accord. Comme toujours.
| Une petite lumière se pose sur l'épaule de Céleste. Un Luciolin. Lui n'a pas peur.
celeste:fiere| Voilà. Un volontaire.
''',
'boitier':'''
celeste:calme| C'est quoi, ce tube ? Il ronfle. Il y en a un au pied de chaque cristal.
ancien:calme| Ils boivent la lumière. Regarde l'étiquette.
celeste:calme| « Société Vesper. Lumière garantie. Ne pas toucher. »
ancien:calme| Vesper. Je croyais avoir rangé ce nom-là avec mes mauvais souvenirs.
celeste:fiere| « Ne pas toucher », c'est presque une invitation.
''',
'purs':'''
ancien:calme| Pour réveiller le grand cristal, il faut des morceaux purs. Un mélange, ça chante faux.
celeste:calme| Pur, ça veut dire propre ?
ancien:calme| Ça veut dire qu'on ne peut pas le partager. Tu vois ces quatre marteaux ? Le marteau 2 fend un cristal en 2 parts égales. Le 3, en 3 parts égales. Et ainsi de suite.
ancien:fier| Un cristal pur, tu peux taper dessus toute la journée : il reste entier. C'est un peu comme moi.
''',
'purs_fin':'''
celeste:fiere| Des morceaux purs. Et j'ai encore mes dix doigts.
ancien:calme| Avec ça, on faisait chanter la dalle, au milieu de la grotte. Un grand carrelage. Je n'ai jamais su qui l'avait posé.
''',
'gontran':'''
gontran:fier| Stop ! On ne marche pas là. Relais radio de la société Vesper. Zone de travaux, zone de silence, zone interdite.
celeste:calme| Ça fait beaucoup de zones pour un seul monsieur.
gontran:calme| Je suis technicien. Mes boîtiers font taire ces cailloux, parce qu'ils brouillent les antennes. On me paie pour le silence.
celeste:fiere| Et si je prouve que vous dites des bêtises ?
gontran:fier| Moi ? J'ai une ceinture à outils, un badge et une formation de deux jours.
ancien:calme| Vas-y. Moi, je m'assois. J'attends ça depuis le petit déjeuner.
''',
'gontran_fin':'''
gontran:touche| Bon. D'accord. Je les éteins, mes boîtiers. De toute façon, ce ronflement me donnait mal à la tête.
gontran:calme| Et puis… la nuit, avant qu'on les branche, ça chantait. J'avais bien aimé.
celeste:calme| Alors pourquoi vous l'avez fait taire ?
gontran:calme| Pour la machine. Celle qui doit garder le soleil. C'est monsieur Vesper qui paie les pièces. Il a dit : pas un bruit avant l'allumage.
celeste:surprise| La machine de ma mère ?
ancien:calme| … On en reparlera à la maison.
''',
'dalle':'''
celeste:calme| Naël ? Je suis au milieu. Il y a une dalle avec des carreaux. Huit sur six. Et toi ?
| Un grésillement. Pas encore de réponse.
''',
'lac':'''
nael:inquiet| Le fond de la station. Avant, il y avait un lac. L'eau est partie, les barques sont restées.
nael:calme| Trois drones. Et des petits cristaux, par terre. Si je marche dessus, ils répètent mes pas. Très fort.
nael:surpris| Là-bas ! Des éclats brillent encore. Il y en a trois. Si je veux réveiller le grand, il va m'en falloir.
nael:calme| Donc : pas dans la lumière, pas sur les touffes roses, et les trois éclats. Ensuite, la grille.
''',
'crisse':'''
nael:inquiet| Aïe. Ils ont répété mon pas à toute la grotte.
''',
'grille':'''
nael:calme| Une grille de Midi. Trois goupilles, cette fois.
''',
'grille_ratee':'''
midi| J'entends gratter à moins dix-neuf. Il n'y a rien derrière cette grille. Tout va bien.
nael:inquiet| S'il n'y avait rien, il n'y aurait pas de grille. Je recommence.
''',
'grille_fin':'''
nael:surpris| Ouverte. Et derrière… un carrelage. Au milieu d'une grotte.
''',
'miroir1':'''
nael:calme| Céleste ? Je suis devant une dalle. Des carreaux. Huit sur six.
celeste:surprise| Huit sur six ? La mienne aussi !
nael:inquiet| Il y a des cristaux coincés dans mes carreaux. Ils viennent de s'allumer.
celeste:surprise| Je les vois. Naël, je les VOIS. Il y a des lumières roses dans MES carreaux.
ancien:calme| Ah. Ça, ça ne me l'avait jamais fait.
celeste:fiere| Il manque l'autre moitié du dessin. Comme dans un miroir. C'est à moi de la poser.
''',
'miroir2':'''
nael:surpris| Tes cristaux bleus s'allument chez moi ! Attends. À moi. J'ai toujours mes éclats roses.
''',
'miroir3':'''
celeste:calme| Encore un. Cette fois, le miroir est de travers.
nael:calme| Alors penche la tête.
''',
'grand':'''
| Au fond de la grotte, le Grand Cristal respire. Puis il chante.
''',
'grand_nael':'''
| Au fond de la station, le Grand Cristal chante aussi. La même note. À la même seconde.
anatole:fier| Mesdames et messieurs… les lampes sont revenues.
nael:surpris| Céleste. Tu entends ?
''',
'doute':'''
celeste:surprise| Je t'entends comme si tu étais à côté de moi.
nael:inquiet| Une dalle de huit sur six. Un grand cristal au fond, un lac à gauche.
celeste:calme| Un lac à gauche, oui. … Comment tu sais ça ?
nael:calme| Parce que chez moi aussi. Sauf qu'il n'y a plus d'eau.
celeste:calme| Tu habites où, exactement ?
nael:inquiet| Étage moins douze.
celeste:fiere| Un étage en dessous de zéro, ça n'existe pas. Bon. J'ai une carte. Tu as une carte ?
nael:calme| Une vieille. Il ne reste presque rien dessus. Juste l'arbre de la place, et deux flèches avec des nombres.
celeste:surprise| L'arbre de la place, avec deux flèches ? Moi aussi, elles se croisent à l'arbre. Dicte.
''',
'arbre':'''
celeste:calme| La tour, les maisons, le bord de la mer. Tout tombe au même endroit.
celeste:calme| Naël. Va sur ta place. Devant l'arbre. Moi, j'y suis.
''',
'arbre_nael':'''
nael:calme| J'y suis aussi.
celeste:calme| Mon arbre est rouge. Il y a des guirlandes, et un chien qui dort.
nael:inquiet| Le mien n'a plus de feuilles. On l'arrose quand même.
celeste:surprise| C'est le même endroit. Naël, on habite au MÊME ENDROIT.
nael:surpris| Mais je ne te vois pas.
celeste:calme| Moi non plus.
nael:inquiet| Il fait jour, chez toi. Ici, il fait nuit. Au même endroit, à la même heure. Ça ne va pas.
celeste:fiere| Demain, c'est grand marché à Halle-Grain. Il y a un banc, devant la fontaine. On s'assoit dessus. Tous les deux, en même temps. On verra bien.
nael:inquiet| Un banc devant une fontaine… Je vais chercher.
nael:calme| Et si je te rentre dedans ?
celeste:fiere| Alors on saura.
''',
'mamina_nuit':'''
nael:calme| Mamina ? Tu connais un village qui s'appelle Bourg-Aurore ?
| La main de Mamina s'arrête sur l'accoudoir.
mamina:calme| C'est un joli nom.
nael:calme| C'est ici. Je crois que c'est ici.
mamina:tendre| Va dormir, mon grand. Demain, tu as rendez-vous.
nael:surpris| … Je ne te l'ai pas dit, ça.
| Elle dort déjà. Ou elle fait très bien semblant.
'''}
LI=[
 {"id":"tour","ou":[2,3],"dit":"Il y a une tour avec un écran géant. « Tout va bien », dit l'écran. Elle est en","c":"tour","nom_c":"la tour ronde","n":"ecran","nom_n":"l'écran de Midi","meme":"<b>Céleste</b> : « Mais… sur ma carte, là, il y a déjà une tour. La tour ronde. »"},
 {"id":"jeux","ou":[-4,-2],"dit":"La salle de jeux, celle qui clignote. Elle est en","c":"ferme","nom_c":"la ferme de Ninon","n":"jeux","nom_n":"la salle de jeux","meme":"<b>Céleste</b> : « C'est la ferme de Ninon. Les poules seraient ravies. »"},
 {"id":"troc","ou":[3,-2],"dit":"Le troc : on échange un clou contre une vis. C'est en","c":"chaumiere","nom_c":"la petite maison","n":"ruine","nom_n":"le troc","meme":"<b>Céleste</b> : « Là, moi, j'ai une petite maison à toit rouge. Encore une coïncidence ? »"},
 {"id":"fenetres","ou":[-1,4],"dit":"La maison aux fenêtres bleues. Personne n'y dort, mais c'est toujours allumé. En","c":"grange","nom_c":"la maison verte","n":"ruine","nom_n":"les fenêtres bleues","meme":"<b>Céleste</b> : « La maison au toit vert ! Elle est exactement là. »"},
 {"id":"mur","ou":[-4,1],"dit":"Une grande maison tombée, avec des plantes violettes dedans. En","c":"maison","nom_c":"la maison des lauriers","n":"ruine","nom_n":"la maison tombée","meme":"<b>Céleste</b> : « Chez moi, elle est debout. C'est même la plus jolie. »"},
 {"id":"chez_moi","ou":[4,2],"lire":1,"demande":"« Et moi, dit Céleste, j'habite… attends, je lis sur ma carte. » <b>Quelles sont les coordonnées de sa maison ?</b>","c":"atelier","nom_c":"chez Céleste","n":"maison","nom_n":"la maison vide","faux":"Naël cherche. « Là ? Il n'y a rien, là. »","meme":"<b>Naël</b> : « Il y a une grande maison, là. Fermée à clé. Personne n'y va jamais. »"},
 {"id":"ponton","ou":[7,-1],"lire":1,"demande":"« Et le ponton, où on attache les bateaux ? » <b>Quelles sont ses coordonnées ?</b>","c":"ponton","nom_c":"le ponton","n":"conteneur","nom_n":"le grand bateau","faux":"« Là, dit Naël, il y a juste un rat. »","meme":"<b>Naël</b> : « Là, il y a un grand bateau couché. Et plus une goutte d'eau. »"}]
CH={"_lisez-moi":"Le chapitre 2, « Même adresse ». Fabriqué par outils/textes_ch2.py. scenes, causeries : comme dans chapitre1.json. ascenseur, horloge, purs, miroir, carte, lac : les réglages des mini-jeux (nombres tirés au hasard à chaque essai).",
"titre":"Chapitre 2","nom":"Même adresse","scenes":{k:sc(v) for k,v in SC.items()},
"objectifs":{"radio":"Appelle Céleste à la radio","okto":"Va voir Okto, au comptoir","ascenseur":"Prends l'ascenseur, sous le grand panneau","anatole":"Parle au vieux conducteur, sur le quai","horloge":"Va à la grande horloge","village":"Prends le chemin du nord, vers la grotte","boitier":"Regarde ce qui ronfle au pied du cristal","purs":"Rejoins {papi|mamie} près des cristaux","dalle":"Va jusqu'à la dalle, au milieu de la grotte","lac":"Rejoins la grille sans être vu","eclats":"Ramasse les éclats roses, sans être vu ({n} sur 3)","dalleN":"Va jusqu'à la dalle","grand":"Approche-toi du Grand Cristal","mamina":"Rentre à la maison"},
"notes":{"cristaux":["ear","Les cristaux roses répètent tes pas","Contourne-les : les drones viennent voir d'où vient le bruit."],"metro":["chat-circle-text","La station est habitée","Va parler aux gens. Il y a même des chats."]},
"ascenseur":{"livraisons":[
  {"genre":"etage","merci":"« De la soupe ! Et elle est encore dans le bol. Merci, petit. »","essais":[{"qui":"passant_z2","nom":"Sami","dit":"C'est facile."},{"qui":"passant_z3","nom":"Lorna","dit":"Moi aussi, j'ai commandé."}]},
  {"genre":"entre","merci":"« Tu as trouvé tout seul ? Le dernier livreur, on le cherche encore. »","essais":[{"qui":"passant_z1","nom":"Odon","dit":"Mon numéro est tombé, mais pas ceux des voisins."},{"qui":"passant_z2","nom":"Sami","dit":"C'est encore moi. J'ai déménagé dans la nuit."}]},
  {"genre":"deplace","merci":"« Pose ça là. Non, pas sur le chat. »","essais":[{"qui":"passant_z3","nom":"Lorna","dit":"Prends l'escalier dans ta tête."},{"qui":"pim","nom":"Pim","dit":"Je suis en visite chez ma tante !"}]},
  {"genre":"milieu","merci":"« Pile au milieu. J'aime les gens précis. »","essais":[{"qui":"passant_z1","nom":"Odon","dit":"J'ai deux amis, un au-dessus, un au-dessous. Je suis à la même distance des deux."},{"qui":"passant_z2","nom":"Sami","dit":"J'habite exactement au milieu de mes deux sœurs."}]},
  {"genre":"oppose","merci":"La station de métro. On entend de la musique, et quelqu'un qui annonce des trains.","essais":[{"nom":"Un vieux panneau","dit":""}]}],
 "phrases":{"etage":["J'habite à l'étage {n}.","Étage {n}, porte de droite."],"entre":["C'est plus bas que {h}, mais plus haut que {b}."],"deplace":["Je suis {d} étages {sens} de {p}."],"milieu":["Eux, ils habitent à {h} et à {b}."],"oppose":["Station de métro : à l'opposé de l'étage {o}. Même distance de zéro, de l'autre côté."]},
 "indices":{"etage":"Repère un numéro encore lisible, puis compte les étages à partir de là. En descendant : −13, −14, −15…","entre":"Entre {h} et {b}, il n'y a qu'un seul étage. Attention : plus bas, c'est un nombre plus petit, donc −16 est plus bas que −15.","deplace":"Pars de {p}. Descendre d'un étage, c'est passer de −13 à −14. Monter, c'est l'inverse.","milieu":"Compte les étages de {h} à {b}, puis prends la moitié.","oppose":"L'opposé de +5, c'est −5 : autant d'étages, mais sous la terre."},
 "portes":["Un monsieur en pyjama : « Encore Midi ? Je dors, dites-lui ! »","Une pièce remplie de chaussures gauches. Personne.","Un chat ouvre la porte, te regarde, et la referme.","« Je n'ai rien commandé. Mais laisse la soupe, on ne sait jamais. » Tu la reprends.","Deux robots jouent aux dames. Ils trichent tous les deux."],
 "erreurs":{"sens_etage":"Si tu es parti de {v}, tu as compté du mauvais côté : sous terre, plus on descend, plus le nombre écrit après le signe − est grand.",
  "monte":"Tu as bien compté {d} étages à partir de {p}, mais en montant. « Au-dessous », c'est vers le bas : là où les nombres vont vers −20.",
  "descend":"Tu as bien compté {d} étages à partir de {p}, mais en descendant. « Au-dessus », c'est vers le haut : là où les nombres vont vers −11."}},
"horloge":{"etapes":[
 {"titre":"Écoute","voir":1,"periodes":[[4,6],[6,8],[4,10],[6,9]],"texte":"Le bleu chante toutes les <b>{a}</b> minutes, le violet toutes les <b>{b}</b>. <b>Tourne l'aiguille</b> et regarde-les. Arrête-toi à la première minute où ils chantent <b>ensemble</b>.","indices":["Avance doucement, minute par minute. Les deux doivent s'allumer en même temps."],"bravo":"<b>{t}</b> est dans la table de {a} et dans celle de {b}. C'est le premier rendez-vous des deux cristaux."},
 {"titre":"Sans regarder","periodes":[[6,8],[8,12],[10,15],[4,14],[9,12],[6,10],[8,10],[12,18],[10,4]],"texte":"Cette fois, ils restent éteints. Le bleu : toutes les <b>{a}</b> minutes. Le violet : toutes les <b>{b}</b>. À quelle minute chanteront-ils ensemble pour la première fois ?","indices":["Écris les minutes du plus lent : {b}, puis deux fois {b}, trois fois {b}… Arrête-toi à la première qui est aussi dans la table de {a}.","Multiplier {a} par {b} donne bien un moment commun, mais souvent il y en a un plus tôt."],"bravo":"Minute <b>{t}</b> : c'est le plus petit nombre qui est à la fois dans la table de {a} et dans celle de {b}."},
 {"titre":"Le prochain grand chant","periodes":[[4,6,8],[3,4,10],[6,8,12],[4,10,20],[6,9,12],[4,6,10],[5,6,10]],"depart":[31,55],"texte":"Il est déjà la minute <b>{now}</b>. Trois cristaux : toutes les <b>{a}</b>, <b>{b}</b> et <b>{c}</b> minutes depuis la minute zéro. <b>Arrête l'aiguille sur leur prochain chant à trois.</b> Tu peux dépasser l'heure.","indices":["Cherche d'abord la toute première minute commune aux trois, depuis zéro. Ensuite, ce chant revient régulièrement.","S'ils chantent ensemble à la minute M, ils recommencent à 2 fois M, 3 fois M… Lequel vient après {now} ?"],"bravo":"À <b>{h}</b>, les trois chantent. C'est dans {d} minutes. Tout le quai retient son souffle."}],
 "erreurs":{"produit":"{liste} = {t}. En multipliant les nombres, on tombe toujours sur une minute où ils chantent ensemble, mais pas forcément sur la première :",
  "depuis":"{now} + {m} = {t} : tu es parti de maintenant. Mais les cristaux, eux, comptent depuis la minute zéro : à la minute {t}, aucun ne chante.",
  "diviseur":"{t} est un diviseur de {tables} : il les partage sans reste. Mais on cherche l'inverse, un multiple : une minute qui soit dans la table de chacun."}},
"purs":{"etapes":[
 {"genre":"gros","titre":"Les quatre marteaux","nombres":[12,18,20,28],"texte":"<b>Frappe ce cristal</b> avec un marteau, et regarde ce qui se passe. Continue jusqu'à ce que plus rien ne le fende.","indices":["Le marteau 2 marche sur tous les nombres pairs.","Essaie le marteau {f} : {n} est dans sa table."],"bravo":"Il reste un <b>{p}</b>. Aucun marteau ne le fend plus : il est <b>pur</b>. {N} = {f}. On dit aussi que {p} est un <b>nombre premier</b>."},
 {"genre":"tri","titre":"Purs, ou pas ?","purs":4,"total":9,"pieges":[9,15,21,25,27,33,35,39,49,51,57,63,69,77,81,87,91,93],"texte":"Quatre de ces neuf cristaux sont purs. <b>Trouve-les sans les casser.</b> ({n} / {k})","indices":["Essaie les marteaux dans ta tête : ce nombre est-il dans la table de 2 ? de 3 ? de 5 ? de 7 ?","Pour la table de 3, additionne les chiffres : 5 + 1 = 6, et 6 est dans la table de 3, donc 51 aussi. Pour 7, essaie 7 × 7, 7 × 11, 7 × 13."],"bravo":"Quatre cristaux purs. Ils sonnent clair, tous les quatre.",
  "erreurs":{"impair":"Impair ne veut pas dire pur : le marteau 2 ne lui fait rien, mais un autre peut le fendre.","deux":"Il est pair, c'est vrai. Mais le marteau 2 n'en ferait que des miettes de 1 : c'est le seul nombre pair qui soit pur."}},
 {"genre":"gros","titre":"Le bloc du fond","nombres":[84,90,120,126,140,150,168,180,210],"fausses":3,"texte":"Il en faut plus. Ce bloc de <b>{N}</b> est un mélange. <b>Défais-le en morceaux purs.</b> Chaque coup dans le vide fait une fausse note.","indices":["Regarde le dernier chiffre : pair, le marteau 2 passe. 0 ou 5, le marteau 5 passe.","Pour {n}, le marteau {f} fait des parts égales."],"bravo":"<b>{N} = {f}</b>. Quel que soit l'ordre des coups, on trouve toujours les mêmes morceaux."}]},
"miroir":{"etapes":[
 {"axes":["v"],"n":4,"texte":"Le trait blanc est un miroir. <b>Pose tes {n} cristaux là où se reflètent ceux qui brillent déjà.</b>","indices":["Compte les carreaux entre un cristal et le trait. De l'autre côté, il en faut autant, tout droit."],"bravo":"Chaque cristal est à la même distance du miroir que son reflet.","rate":"Le rayon part du cristal, traverse le miroir tout droit, et va aussi loin de l'autre côté. Ici, il arrive dans le vide. Le dessin s'efface, un autre s'allume."},
 {"axes":["h"],"n":5,"texte":"Le miroir est couché, maintenant. <b>Pose les {n} reflets.</b>","indices":["Le reflet d'un cristal est juste au-dessus ou juste au-dessous, aussi loin du trait."],"bravo":"Les deux moitiés se répondent.","rate":"Le rayon traverse le miroir tout droit et va aussi loin de l'autre côté. Il n'a trouvé personne. Un autre dessin s'allume."},
 {"axes":["d","g"],"n":4,"texte":"Le miroir est de travers. <b>Pose les {n} reflets.</b> On voit la dalle de biais, mais ses carreaux sont bien carrés.","indices":["Suis la diagonale des carreaux qui coupe le trait à angle droit : compte les coins, puis continue autant de l'autre côté.","Autre façon : ce qui était couché devient debout. Un cristal à 2 carreaux à côté du trait a son reflet à 2 carreaux au-dessus ou au-dessous."],"bravo":"Même de travers, un miroir reste un miroir.","rate":"Regarde le rayon : il coupe le trait à angle droit, et va aussi loin derrière. Un autre dessin s'allume."}],
 "erreurs":{"glisse":"Tu as fait glisser le dessin sans le retourner. Dans un miroir, ce qui est près du trait reste près du trait, et ce qui est loin reste loin. Un autre dessin s'allume.",
  "cote":"Tes cristaux sont du même côté du trait que ceux qui brillaient. Un reflet est toujours de l'autre côté du miroir. Un autre dessin s'allume.",
  "droit":"Tu as suivi les lignes de carreaux, tout droit. Mais pour aller au reflet, on coupe le trait à angle droit : ici, on passe par les coins des carreaux, en diagonale. Un autre dessin s'allume."}},
"carte":{"titres":["Naël dicte","Céleste répond","Deux cartes"],"combien":3,"lieux":LI,
 "indices":{"place":["Le premier nombre se lit sur la flèche couchée, le second sur la flèche debout. On part toujours de l'arbre.","Les nombres négatifs sont à gauche de l'arbre, ou au-dessous."],"lire":["Pars de l'arbre. De combien de carreaux vers la droite ou la gauche ? C'est le premier nombre.","Ensuite, de combien vers le haut ou le bas ? C'est le second. Vers le bas, il est négatif."]},
 "superpose":"L'arbre au milieu. La mer du même côté. Et chaque chose de Naël tombe sur une chose de Céleste. <b>Et si l'on posait une carte sur l'autre ?</b>","ensemble":"Pas deux villages qui se ressemblent. <b>Le même.</b>","bouton":"Aller devant l'arbre"},
"lac":{"vue":{"loin":3.6,"angle":50,"temps":0.95,"accroupi":0.62},"ouie":{"rayon":5.5,"memoire":2.2},"rondes":[{"vitesse":1.35,"pause":1.3,"vif":2.2,"points":[[1.6,14.6],[8.8,14.6]]},{"vitesse":1.3,"pause":1.4,"vif":2.2,"points":[[9.1,21.4],[9.1,18.0]]},{"vitesse":1.15,"pause":1.6,"vif":2.2,"points":[[1.9,22.4],[1.9,19.8],[-1.6,19.2]]}],"abris":[[2.4,11.0],[-3.0,15.3],[5.7,22.1],[10.9,15.5],[12.8,17.2]],"eclats":[[-2.8,18.6],[2.3,22.4],[10.4,21.6]],"grille":[13.2,17.3],"bruit":7,"sonnants":[[5.2,15.9,0.8],[1.4,18.9,0.8],[7.0,21.0,0.75],[10.6,18.3,0.75],[-1.9,17.6,0.7]]},
"dalle":{"centre":[23.5,17.8],"pas":1.1},"arbre":{"ou":[2.2,-0.9],"vue":{"x":0.6,"y":1.4,"m":12}},"grille_image":[0.3906,0.43,0.4427,0.6],
"serrure":{"goupilles":3,"max":6,"bruit":3},
"boitiers":[[0.7,4.8],[7.0,3.8],[26.4,6.0],[17.6,14.4],[29.0,20.8],[12.4,19.4],[18.4,30.8],[28.4,31.0]],
"causeries":{
 "mamina":[sc('''mamina:calme| Tu descends ? Mets quelque chose sur tes épaules. En bas, l'air est vieux.'''),sc('''mamina:calme| Avant, on prenait le métro pour aller voir la mer.
nael:calme| C'était loin ?
mamina:tendre| Non. C'était juste agréable d'y aller assis.''')],
 "okto":[sc('''okto:calme| Si tu croises mon ancien livreur, dis-lui qu'il est toujours embauché.'''),sc('''okto:calme| Le secret du bouillon, c'est de ne pas demander le secret du bouillon.''')],
 "rivet":[sc('''rivet:calme| Alors, elle marche, ta radio ? Et tu captes quoi ?
nael:calme| Une fille.
rivet:calme| Ah. Moi, une fois, j'ai capté la météo. Elle disait : nuit.''')],
 "ko7":[sc('''ko7| Tu ne m'as pas manqué. Reste loin.
nael:calme| Toi aussi, tu m'as manqué, KO-7.''')],
 "anatole":[sc('''nael:calme| C'est un ours, sur votre tête ?
anatole:fier| C'est l'uniforme d'hiver.
nael:calme| C'est l'hiver ?
anatole:calme| Depuis quarante ans, oui.'''),sc('''anatole:fier| Le train à quai ne prend pas de voyageurs. Il prend la poussière.'''),sc('''anatole:calme| Mon père conduisait. Moi, j'annonce. Mon fils aurait pu rêver de conduire, mais il est devenu ascenseur. Enfin, liftier.'''),sc('''anatole:calme| Tu sais ce qu'il y avait, au bout de la ligne ? « Plage ». C'était le nom de la station. On n'a jamais osé l'enlever du plan.''')],
 "rosalie":[sc('''rosalie:calme| J'attends mon train. J'ai ma valise, mon billet, et tout mon temps.
nael:calme| Vous allez où ?
rosalie:calme| Je ne sais plus. Mais j'y serai bien habillée.'''),sc('''rosalie:calme| Anatole ment très bien. Chaque matin, il me dit « bientôt ». C'est le mot que je préfère.''')],
 "suie":[sc('''suie:calme| Tu viens d'en haut ? C'est comment, moins douze ? C'est vrai qu'il y a un arbre ?
nael:calme| Oui. Il est mort.
suie:calme| Oh. Mais en vrai ? Un vrai mort ?'''),sc('''suie:calme| J'ai donné un nom à tous les cristaux. Lui, c'est Bernard. Elle aussi, c'est Bernard.''')],
 "helene":[sc('''helene:calme| Pas maintenant, Céleste. Ou alors maintenant, mais vite.'''),sc('''celeste:calme| Maman, qui paie les pièces de ta machine ?
helene:inquiete| Un monsieur très poli. Pourquoi ?
celeste:calme| Pour rien.''')],
 "malo":[sc('''vieux_malo:fier| La grotte ? J'y suis allé avant tout le monde. J'ai attendu dehors, mais j'y suis allé.''')],
 "ninon":[sc('''ninon| Quatre poules, quatre ! Je recompte tous les quarts d'heure. Ça m'occupe, et ça les vexe.''')],
 "achille":[sc('''achille| Tu montes à la grotte ? Rapporte-moi un caillou qui brille. Pour mes citrouilles, le soir. Elles ont peur du noir.''')],
 "pecheur":[sc('''| Le pêcheur te montre son seau. Dedans, il y a un très petit poisson. Il le remet à l'eau, et recommence.''')],
 "ancien":[sc('''ancien:calme| Ici, à douze ans, j'ai perdu ma voix. La grotte me l'a rendue trois fois. J'en ai encore une d'avance.'''),sc('''ancien:calme| Le lac n'a pas bougé. C'est moi qui ai rétréci.
celeste:fiere| Tu n'as pas rétréci. Tu t'es tassé.
ancien:fier| Merci. Je me sens beaucoup mieux.'''),sc('''ancien:calme| {premier} adorait cet endroit. Il courait après son propre écho. Il a perdu, à chaque fois.''')],
 "gontran":[sc('''gontran:calme| Vous avez entendu ? Le petit, là, à droite. Il fait un do. Personne ne m'avait dit qu'ils faisaient des do.''')]},
"fin":{"titre":"Fin du chapitre 2","texte":"Même place, même arbre, même adresse. Et pourtant, personne en face. Demain, ils ont rendez-vous sur le banc.","jours":"jours","celeste":"avant d'allumer la machine","nael":"de lumière restante"}}
json.dump(CH,open(S+'chapitre2.json','w'),ensure_ascii=False,indent=1)
D={"_lisez-moi":"Le duel de Gontran, le technicien du relais. Même format que repartie.json, sans botte finale.",
"adversaire":{"nom":"Gontran","visage":"gontran"},"reglages":{"but":5,"ou":[23.5,13.6],"vise":1.6,"elan":3,"sans_chrono":2},
"phrases":[
 {"id":"impairs","premiere":True,"dit":"Vos cristaux purs, je connais. [{a}, {b} et {c} sont purs]. [Ils sont tous les trois impairs]. [*Donc tous les nombres impairs sont purs].","variantes":[{"a":3,"b":7,"c":11,"x":9,"p":3,"q":3,"y":13},{"a":5,"b":13,"c":17,"x":15,"p":3,"q":5,"y":19},{"a":7,"b":11,"c":19,"x":21,"p":3,"q":7,"y":23}],"indice":"Trois exemples ne prouvent rien. Cherche un nombre impair que l'on peut partager en parts égales.","rate_mot":"Ça, j'ai vérifié. Avec un marteau.",
  "repliques":{"juste":["{x} est impair, et {x} = {p} × {q}. Le marteau {p} le fend très bien."],"faux":["Faux : {y} est impair, et il est pur aussi.","Voilà ! Un de plus pour moi.","{y} va dans son sens. Pour le contredire, il faut un impair qui n'est PAS pur, comme {x} = {p} × {q}."],"hors":["Vous avez eu combien, en maths ?","Ça ne figure pas sur le badge."],"mechant":["Ils ont pris votre cerveau, en échange de la ceinture ?"]},"bravo":"{p} fois {q}… Ils ne l'ont pas dit, à la formation."},
 {"id":"froid","dit":"Il fait un temps, dans cette grotte ! [Hier, il faisait −{a} degrés]. [Cette nuit, −{b}]. [*Donc cette nuit, il a fait plus chaud] : {b}, c'est plus que {a}.","variantes":[{"a":3,"b":8,"d":5},{"a":2,"b":9,"d":7},{"a":4,"b":10,"d":6}],"indice":"Pense à l'ascenseur de Naël, ou à un thermomètre. −{b} est-il au-dessus ou au-dessous de −{a} ?","rate_mot":"Relevé au thermomètre. Un très bon thermomètre.",
  "repliques":{"juste":["−{b} est plus bas que −{a} : il a fait {d} degrés de moins. C'est pour ça que vous grelottez."],"faux":["{b} et {a}, avec un moins devant, c'est pareil : c'est froid.","Froid, c'est froid. Merci, mademoiselle.","Avec les nombres négatifs, l'ordre se retourne : −{b} < −{a}. Il a fait plus froid, de {d} degrés."],"hors":["Vous dormez ici ?","Avec trois couvertures. Et une bouillotte."],"mechant":["Le froid vous a gelé les idées."]},"bravo":"Plus bas… Je me disais aussi. J'avais la barbe gelée."},
 {"id":"boitiers","dit":"Ne touchez pas à mes boîtiers ! [Le premier bipe toutes les {a} minutes]. [Le second, toutes les {b} minutes]. [*Ils ne bipent ensemble que toutes les {p} minutes] : {a} fois {b}.","variantes":[{"a":4,"b":6,"p":24,"m":12},{"a":6,"b":8,"p":48,"m":24},{"a":6,"b":9,"p":54,"m":18}],"indice":"Écris les bips du second : {b}, puis le double, le triple… Lequel est le premier dans la table de {a} ?","rate_mot":"C'est écrit sur la notice. En tout petit, mais c'est écrit.",
  "repliques":{"juste":["À la minute {m}, ils bipent déjà ensemble : {m} est dans la table de {a} et dans celle de {b}."],"faux":["Ils ne bipent jamais ensemble : {a} et {b} sont différents.","Jamais ? Et ce mal de tête, alors, il vient d'où ?","Dans la table de {a} et dans celle de {b}, il y a {m}. C'est le premier rendez-vous, avant {p}."],"hors":["Et ça ne vous réveille pas ?","Je mets du coton. Un par oreille."],"mechant":["Ils sont plus intelligents que vous, vos boîtiers. Eux, au moins, ils bipent."]},"bravo":"À la minute {m} ? … C'est donc ÇA qui me réveille toutes les nuits."},
 {"id":"reflet","dit":"[Je me regarde dans le lac, bien droit au bord]. [Mon reflet est aussi loin de la surface que moi]. [*Si je monte d'un mètre sur un rocher, il monte d'un mètre aussi]. Il me suit partout.","variantes":[{}],"indice":"La surface de l'eau est un miroir. Si tu t'en éloignes, ton reflet se rapproche-t-il, ou s'éloigne-t-il aussi ?","rate_mot":"Je le vois tous les matins, mon reflet. On se connaît bien.",
  "repliques":{"juste":["Si vous montez, il descend. Il reste aussi loin de l'eau que vous, mais de l'autre côté."],"faux":["Il ne bouge pas : c'est vous qui montez.","Il ne bouge pas ? Et qui me fait coucou, alors ?","Le reflet est toujours à la même distance de l'eau que lui. S'il s'éloigne, le reflet s'éloigne aussi, vers le bas."],"hors":["Il est mieux coiffé que vous ?","On a le même coiffeur."],"mechant":["Même votre reflet n'a pas envie de vous suivre."]},"bravo":"Il descend… C'est pour ça que je n'arrive jamais à lui serrer la main."},
 {"id":"paie","dit":"[On me paie tous les {a} jours]. [La première fois, c'était le jour {a}]. [*Donc le jour {n}, je serai payé]. J'ai déjà choisi mes bottes.","variantes":[{"a":7,"n":45,"m":42,"k":49},{"a":6,"n":40,"m":36,"k":42},{"a":9,"n":60,"m":54,"k":63}],"indice":"Les jours de paie sont dans la table de {a}. Est-ce que {n} y est ?","rate_mot":"C'est dans mon contrat. La seule page que j'ai lue.",
  "repliques":{"juste":["{n} n'est pas dans la table de {a}. Vous serez payé le jour {m}, puis le jour {k}."],"faux":["Le jour {n}, vous serez payé deux fois.","Deux fois ? Alors deux paires de bottes !","Ses jours de paie : {a}, deux fois {a}, trois fois {a}… jusqu'à {m}, puis {k}. Le jour {n} n'y est pas."],"hors":["Et elles sont comment, ces bottes ?","Fourrées. Je n'en dirai pas plus."],"mechant":["À ce prix-là, moi, je me tairais aussi."]},"bravo":"Le jour {k} ?! Mais elles seront vendues !"},
 {"id":"relais","dit":"[Mon antenne est {a} mètres au-dessus de l'entrée]. [Mon lit est {a} mètres au-dessous]. [*Plus {a} et moins {a}, ça s'annule : je dors juste à côté de mon antenne].","variantes":[{"a":12,"d":24},{"a":15,"d":30},{"a":9,"d":18}],"indice":"Dessine l'entrée au niveau zéro. Combien de mètres faut-il monter pour aller du lit à l'antenne ?","rate_mot":"Mesuré à la corde. Elle avait des nœuds.",
  "repliques":{"juste":["De −{a} à +{a}, il y a {d} mètres. Ils sont à la même distance de l'entrée, mais pas du même côté."],"faux":["C'est l'antenne qui est au-dessous, et le lit au-dessus.","Je dormirais dans le vent, alors. Non merci.","Le lit est à −{a}, l'antenne à +{a}. Pour passer de l'un à l'autre, on monte de {a}, puis encore de {a} : {d} mètres."],"hors":["Et vous montez souvent ?","Jamais. C'est haut."],"mechant":["Et votre bon sens, il est à combien sous terre ?"]},"bravo":"{d} mètres. Voilà pourquoi j'ai mal aux genoux."}],
"silence":["Alors ? Le silence. C'est mon métier, ça, le silence.","Plus rien à dire ? Zone de silence, je vous l'avais dit."],"elan":"Trois d'affilée : ça compte double !","pique":["Oh. … C'est ma mère qui l'a choisie, cette ceinture.","Ah. Bon. Je faisais juste mon travail, moi."],
"perdu":["Affaire classée ! Zone interdite ! … Bon, vous avez froid, vous aussi. Je vous laisse réessayer.","Il a un badge, mais il a tort. Je recommence."],"perdu_pose":"calme"}
json.dump(D,open(S+'repartie_gontran.json','w'),ensure_ascii=False,indent=1)
print(len(json.dumps(CH)),sorted({q for v in CH['scenes'].values() for q,_ in v}|{q for v in CH['causeries'].values() for s in v for q,_ in s}))

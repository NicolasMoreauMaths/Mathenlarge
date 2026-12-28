# Fabrique contenu/chapitre3.json et contenu/repartie_prosper.json. Même écriture que textes_ch2.py : « qui:pose| texte », une réplique par ligne ; « | texte » : récit.
import json;S='/atelier/essai5/contenu/'
def sc(t):return[[a.strip(),b.strip()] for a,b in (l.split('|',1) for l in t.strip().split('\n') if l.strip())]
SC={
'marche':'''
celeste:surprise| Il y a tout le pays, ou quoi ?
ancien:fier| Grand marché. Tu aurais dû voir ça quand j'avais ton âge.
celeste:calme| C'était plus grand ?
ancien:calme| Non. Mais moi, j'étais plus {petit|petite}.
celeste:fiere| La fontaine est là. Et devant la fontaine, un banc. Comme promis.
| La radio crachote dans son sac. Un mot sur cinq. Puis plus rien.
celeste:calme| … Il est là, mais je ne l'entends pas. Il y a trop de toits.
ancien:calme| Alors il faut monter plus haut que les toits. Et je connais quelqu'un qui a un ballon.
''',
'malo':'''
vieux_malo:fier| Mesdames, messieurs, et toi : voici LE COURAGEUX. Le seul ballon qui monte à ma place.
celeste:calme| Vous ne montez pas dedans ?
vieux_malo:calme| J'ai le vertige depuis mes douze ans. Demande à {ton papi|ta mamie} : une histoire de falaise.
ancien:calme| Il s'accrochait à une touffe d'herbe. À trente centimètres du sol.
vieux_malo:fier| Trente-DEUX. Bon. Tu veux envoyer ta radio là-haut ? Alors il va falloir le régler. Les petits ballons le tirent vers le haut, les sacs le tirent vers le bas.
celeste:fiere| Jusque-là, je suis.
vieux_malo:calme| Et attention : derrière le pré, il y a la carrière. Zéro, c'est la place du village. En dessous, ça compte aussi.
''',
'ballon_fin':'''
vieux_malo:fier| Il tient ! Tout là-haut ! Je n'ai jamais été aussi fier de rester en bas.
| La radio grésille au-dessus des toits. Une voix, claire comme de l'eau.
nael:surpris| Céleste ? Céleste ! Je t'entends !
celeste:surprise| Naël ! Je suis à Halle-Grain. J'ai le banc sous les yeux. Il est devant la fontaine.
nael:inquiet| Une fontaine… Il y en a une, plus haut. Au niveau moins neuf. Derrière une porte où il est écrit de ne pas entrer.
celeste:fiere| Tu sais ce que je pense des portes.
nael:calme| Oui. Je commence à le savoir. Donne-moi une heure.
celeste:calme| Je garde la place.
''',
'prosper':'''
celeste:calme| Bonjour. Vous partez bientôt ?
prosper:fier| Prosper, comptable du marché. Je suis assis. Je compte. Quand je compte, je suis assis. C'est un ensemble.
celeste:calme| J'ai rendez-vous sur ce banc.
prosper:calme| Avec qui ?
celeste:calme| C'est compliqué.
prosper:fier| Les chiffres, eux, ne sont pas compliqués. Et ils sont formels : ce banc est complet.
celeste:fiere| Complet ? Vous êtes tout seul dessus. Montrez-moi vos chiffres.
ancien:calme| Oh, le pauvre homme.
''',
'prosper_fin':'''
prosper:touche| … Ma dette fond. Elle FOND. Mais alors, je ne suis pas ruiné ?
celeste:calme| Non. Vous comptez juste beaucoup trop, et un peu de travers.
prosper:calme| Onze ans que je tiens ces livres. Personne ne les avait jamais lus.
celeste:calme| Moi, je les ai trouvés… vivants.
prosper:calme| Prenez le banc, mademoiselle. Je vais m'acheter une gaufre. Avec de l'argent que j'ai.
''',
'nael_monte':'''
mamina:calme| Tu montes, aujourd'hui ? D'habitude, tu descends.
nael:calme| Je vais au niveau moins neuf. Il y a une fontaine.
| Mamina ferme les yeux. On dirait qu'elle écoute de l'eau.
mamina:tendre| Emporte un chiffon.
nael:surpris| Un chiffon ? Pourquoi ?
mamina:calme| Les bancs. C'est toujours sale, les bancs.
nael:inquiet| … Je n'ai pas parlé d'un banc, Mamina.
''',
'porte':'''
midi| Jardin témoin. Tout y pousse. Tout y est parfait. Donc, personne n'entre.
nael:inquiet| « Témoin » de quoi ?
midi| De rien. Tout va bien.
nael:calme| Une serrure à trois goupilles. Bon. Pardon, Midi.
''',
'porte_ratee':'''
midi| J'entends quelqu'un qui n'entre pas. C'est très bien. Continuez.
nael:inquiet| Je recommence. Doucement.
''',
'jardin':'''
nael:surpris| Des maisons. De vraies vieilles maisons. Sous une serre.
nael:calme| Et la fontaine, là-bas, au milieu. Et devant…
nael:surpris| Il y a un banc.
| Un petit robot roule jusqu'à toi. Il arrose tes chaussures.
ronce| Bonjour. Je suis Ronce, je jardine. Vous êtes une plante ?
nael:calme| … Non.
ronce| Dommage. Vous seriez une belle plante. Attention aux drones : ils n'aiment pas ce qui pousse de travers.
nael:inquiet| Et comment on arrive jusqu'au banc ?
ronce| Avec la brume. Quand une plante a la bonne température, elle respire. Quand elle respire, il y a de la brume. Et dans la brume, les drones ne voient rien.
ronce| Il y a trois vannes. Je n'ai pas le droit de les tourner. J'ai le droit de regarder ailleurs.
''',
'vanne0':'''
nael:calme| La première. Les fougères sont gelées depuis longtemps, on dirait.
''',
'vanne0_fin':'''
| Les fougères s'ouvrent. Elles soufflent toutes ensemble, et la brume glisse entre les maisons.
ronce| Oh. Je ne les avais jamais entendues.
''',
'vanne1':'''
nael:inquiet| Le relevé de cette nuit est effacé. Il ne reste que ce que Midi a fait depuis.
''',
'vanne1_fin':'''
| La brume traverse la vieille halle et se couche sur la place.
nael:calme| Une de plus. Je vois la fontaine.
''',
'vanne2':'''
nael:calme| La dernière. C'est le programme de Midi. Il y a des trous dedans.
midi| Ce ne sont pas des trous. Ce sont des nombres qui se reposent.
''',
'vanne2_fin':'''
| Toute la serre respire. On ne voit plus ni les drones, ni les murs. Seulement la fontaine. Et le banc.
midi| Je ne vois rien. Donc, il ne se passe rien. Tout va bien.
nael:calme| Pour une fois, oui.
''',
'banc_celeste':'''
| Céleste s'assoit. Le bois est neuf. Il sent encore l'arbre.
celeste:calme| Naël ? Je suis assise. À gauche. Je t'ai laissé la droite.
''',
'banc_nael':'''
| Naël s'assoit. À droite. Le bois est froid, et doux de mousse.
nael:calme| Je suis assis.
celeste:calme| Moi aussi.
| Personne ne dit rien pendant un moment.
nael:inquiet| Céleste… Il n'y a personne, à côté de moi.
''',
'banc_celeste2':'''
celeste:calme| Je pose ma main sur le bois, à droite. Là où tu devrais être.
| Le vent. La fontaine. Une place vide.
celeste:surprise| C'est bien le même banc, au moins ? Décris-le.
nael:calme| Trois planches. Des clous ronds. Deux gros pots de fleurs, de chaque côté.
celeste:calme| Le mien aussi. Mais des bancs, il y en a beaucoup.
celeste:fiere| Attends. J'ai mon couteau. On va être sûrs.
''',
'grave_fin':'''
celeste:fiere| Voilà. Un C. Il est tout neuf, il a des échardes. Tu vois quelque chose, toi ?
''',
'mousse':'''
nael:calme| Je ne vois que de la mousse.
nael:surpris| … Le chiffon.
''',
'mousse_fin':'''
| Sous la mousse, le bois est gris. Et dans le bois, il y a un C.
nael:surpris| Il est là.
nael:inquiet| Céleste, il est là. Ton C. Mais il n'est pas neuf. Il est usé. On dirait qu'il est là depuis toujours.
''',
'dessin':'''
celeste:surprise| Je viens de le faire. Il y a trente secondes.
celeste:calme| Bon. N'importe qui peut graver un C. Je vais faire quelque chose que personne d'autre ne ferait.
''',
'dessin_nael':'''
celeste:calme| Vas-y. Un peu plus bas que le C.
nael:calme| J'ai peur de regarder.
celeste:calme| Moi aussi. Regarde quand même.
''',
'dessin_fin':'''
| C'est le même. Trait pour trait. Avec de la mousse dans les creux.
nael:surpris| Je le vois. Je le vois exactement.
celeste:surprise| Alors on est sur le même banc.
nael:inquiet| Oui.
celeste:calme| Au même endroit. À la même heure.
nael:inquiet| Mais pas en même temps.
| La fontaine coule d'un côté. De l'autre, elle est à sec.
''',
'plaques':'''
nael:calme| Il y a des plaques, sur les murs. Avec des dates. Ici, on compte les années à partir du Jour zéro.
celeste:calme| C'est quoi, le Jour zéro ?
nael:inquiet| Le jour où la nuit est tombée. Avant, les années sont négatives.
celeste:surprise| … Lis-moi les plaques.
''',
'frises_fin':'''
nael:inquiet| Soixante ans.
celeste:calme| Je suis sur ce banc aujourd'hui. Et toi, tu es sur ce banc dans soixante ans.
nael:calme| Tu es… avant.
celeste:fiere| Non. C'est toi qui es après.
| Il y a un silence. Puis, sans prévenir, ils rient. Tous les deux. À soixante ans l'un de l'autre.
celeste:calme| Naël ? Dans soixante ans, j'en ai soixante-douze. Je suis peut-être encore là. Cherche-moi !
''',
'registre':'''
nael:calme| Une borne de Midi. Le registre des habitants. Tout Zénith est dedans.
midi| Registre à jour. Personne ne manque. Personne n'a jamais manqué.
nael:calme| Les fiches donnent l'année de naissance. Pas l'âge. Il va falloir compter.
''',
'registre_fin':'''
nael:inquiet| Trois personnes de soixante-douze ans. Il n'y a pas de Céleste.
nael:inquiet| J'ai tout relu. Il n'y a de Céleste nulle part.
celeste:calme| Alors ? Tu m'as trouvée ? J'espère que j'ai un chien. Et un vélo.
| Naël regarde l'écran. Puis le banc. Puis le C.
''',
'verite':'''
nael:inquiet| Tu n'y es pas. J'ai cherché partout. Il n'y a pas de Céleste, à Zénith.
| Longtemps, on n'entend que la fontaine.
celeste:calme| … D'accord.
celeste:calme| Merci de me l'avoir dit. Tu aurais pu inventer.
nael:calme| J'y ai pensé.
celeste:fiere| Alors on garde cette règle : on se dit tout. Même quand c'est moche.
''',
'silence':'''
nael:calme| Le registre est… en panne. Il y a trop de brume.
celeste:calme| Ah. Dommage. Tu réessaieras ?
nael:inquiet| Oui. Bien sûr.
| Il éteint l'écran. Le mensonge est petit. Il prend quand même de la place, sur le banc.
''',
'jourzero':'''
celeste:calme| Dis. Si l'on compte à partir du Jour zéro… moi, je suis en quelle année ?
nael:inquiet| En l'an zéro.
celeste:surprise| Donc, c'est cette année. C'est quand ?
nael:inquiet| L'écran affiche combien de jours de lumière il nous reste. Vingt-huit. Et chez toi…
celeste:calme| Chez moi, dans vingt-huit jours, ma mère allume sa machine.
| Le soleil passe derrière la halle. Il y met quatre minutes de moins qu'hier.
celeste:surprise| Naël. La machine qui doit GARDER le soleil.
nael:inquiet| Je crois que c'est elle. Je crois que c'est ça, la nuit.
''',
'jourzero_fin':'''
celeste:fiere| Alors il nous reste vingt-huit jours pour l'empêcher.
nael:calme| Tu ne peux pas changer ce qui s'est déjà passé.
celeste:fiere| Pour toi, c'est déjà passé. Pour moi, c'est dans vingt-huit jours. Et tu viens de me voir graver un banc.
nael:surpris| … Le C n'était pas là, quand je suis arrivé ?
celeste:calme| Je ne sais pas. Tu avais regardé ?
| Naël pose la main sur le bois. Non. Il n'avait pas regardé.
'''}
ZZ=lambda a,b:[a,b]
CH={"_lisez-moi":"Le chapitre 3, « Le banc ». Fabriqué par outils/textes_ch3.py. ballon, vannes, gravure, frises, registre : les réglages des épreuves (nombres tirés au hasard à chaque essai).",
"titre":"Chapitre 3","nom":"Le banc","scenes":{k:sc(v) for k,v in SC.items()},
"objectifs":{"malo":"Va voir Malo et son ballon, au bord du pré","banc":"Va au banc, devant la fontaine","monter":"Monte à la porte du Jardin témoin","vanne":"Atteins la vanne sans être vu ({n} sur 3)","bancN":"Va jusqu'au banc","borne":"Consulte la borne de Midi","retour":"Retourne au banc"},
"notes":{"brume":["ear","La brume te cache","Tant que tu es dedans, les drones ne te voient pas."],"marche":["chat-circle-text","Grand marché","Fais le tour : les marchands ont des choses à dire."]},
# --- le ballon ---
"ballon":{"etapes":[
 {"genre":"ajouter","titre":"Régler Le Courageux","but":[-6,6],"texte":"Un petit ballon <b>{b}</b> fait monter de {bb}. Un sac <b>{s}</b> fait descendre de {ss}. <b>Glisse des objets sur la nacelle pour l'arrêter au drapeau, à {T}.</b>","indices":["Accroche une chose, et regarde de combien la nacelle bouge. Pour la décrocher, touche-la sur la nacelle.","Il faut aller de 0 à {T}. Cherche deux objets qui, ensemble, font {T}."],"bravo":"<b>{calc}</b>. Ajouter un nombre négatif, c'est descendre."},
 {"genre":"retirer","titre":"Plus rien en réserve","coups":1,"texte":"La nacelle est à <b>{A}</b>, le drapeau à <b>{T}</b>. Malo n'a plus rien à accrocher : <b>décroche une seule chose</b> pour y arriver. Touche-la sur la nacelle.","indices":["Si tu décroches un sac, le ballon s'allège. Il monte, ou il descend ?","De {A} à {T}, il faut {sens} de {d}. Cherche ce qui {verbe} de {d} quand on l'enlève."],"bravo":"<b>{calc}</b>. Enlever un sac de {n}, c'est monter de {n} : soustraire un nombre, c'est <b>ajouter son opposé</b>.","bravo_b":"<b>{calc}</b>. Enlever un petit ballon de {n}, c'est descendre de {n} : soustraire un nombre, c'est <b>ajouter son opposé</b>."},
 {"genre":"retirer","titre":"Encore un effort","coups":2,"texte":"Le vent a tourné. La nacelle est à <b>{A}</b>. <b>Décroche exactement deux choses</b> pour l'amener à <b>{T}</b>.","indices":["Décrocher un sac fait monter, décrocher un petit ballon fait descendre.","Au total, il faut {sens} de {d}. Essaie d'abord dans ta tête."],"bravo":"<b>{calc}</b>. Tu l'as fait avant même de toucher aux cordes."},
 {"genre":"prevoir","titre":"L'ordre de Malo","n":2,"texte":"« Écoute bien, je ne le répète pas ! » <b>Pose le drapeau là où la nacelle va s'arrêter</b>, puis lâche les cordes.","indices":["Fais une manœuvre à la fois, en partant de {A}.","« Décrocher » un nombre, c'est ajouter son opposé."],"bravo":"Pile sur le drapeau."},
 {"genre":"prevoir","titre":"Le grand départ","n":4,"texte":"Cette fois, la radio est à bord. <b>Pose le drapeau à l'altitude d'arrivée</b>, puis lâche tout.","indices":["Transforme d'abord chaque « décrocher » : enlever −5, c'est +5. Ensuite, additionne.","Regroupe ce qui monte d'un côté, ce qui descend de l'autre."],"bravo":"Au mètre près. La radio est au-dessus des toits."}],
 "rate":"La nacelle s'arrête à <b>{x}</b>, pas à <b>{T}</b>. {calc}. Malo remet tout en place, et change les poids.","rate_court":"La nacelle s'arrête à <b>{x}</b>, pas à <b>{T}</b>. Malo change les poids.",
 # les erreurs que l'on fait souvent : le ballon dit pourquoi (ballon.js, « classique »)
 "erreurs":{"sens":"Elle est partie du mauvais côté. Décrocher un sac allège la nacelle : elle monte. Décrocher un petit ballon la fait descendre.",
  "oppose":"Tu as tout ajouté, comme si « Décroche » voulait dire « Accroche ». Décrocher, c'est faire le contraire.",
  "signe":"Tu as compté comme si tout ce qu'on accroche faisait monter. Regarde les signes : un sac (−) qu'on accroche fait descendre, un sac qu'on décroche fait monter.",
  "depart":"Tu es parti de 0. Mais la nacelle n'est pas au sol : elle part de <b>{A}</b>."},
 "go":"Lâcher les cordes","mots":{"plus":"Accroche","moins":"Décroche"}},
# --- les vannes ---
"vannes":[
 {"genre":"ecart","titre":"Les fougères","texte":"La serre est à <b>{a} °C</b>. Les fougères respirent à <b>{b} °C</b>. <b>Tourne la roue : de combien de degrés la température doit-elle changer ?</b>","question":"Changement","indices":["Monte ou descend ? Regarde le thermomètre : {b} est-il au-dessus de {a} ?","Va d'abord de {a} jusqu'à 0, puis de 0 jusqu'à {b}. Additionne les deux morceaux.","Un changement, c'est arrivée moins départ : {bz} − ({a})."],"bravo":"{bz} − ({a}) = <b>{r}</b>. Un changement, c'est l'arrivée moins le départ.","rate":"{a} avec un changement de {x}, cela fait <b>{y} °C</b>. Il fallait {b}. Midi remet tout à zéro, avec d'autres températures.",
  "erreurs":{"sens":"{a} avec un changement de {x}, cela fait <b>{y} °C</b> : tu es parti du mauvais côté. De {a} à {b}, la température doit-elle monter ou descendre ? Midi change les températures.",
   "position":"<b>{b}</b>, c'est la température à atteindre, pas le changement. La serre ne part pas de 0 : elle part de {a}. Midi change les températures.",
   "zero":"Tu as calculé l'écart entre {A} et {B}. Mais {a} est sous zéro et {b} au-dessus : pour aller de l'un à l'autre, il faut traverser le zéro. Midi change les températures."}},
 {"genre":"avant","titre":"Le relevé effacé","texte":"Midi a changé la température deux fois : d'abord <b>{p}</b>, puis <b>{q}</b>. Maintenant, il fait <b>{b} °C</b>. <b>Règle la roue sur la température du début</b> : les plantes la connaissent.","question":"Au début","indices":["Fais le chemin à l'envers, en commençant par la fin : si Midi a fait {q}, tu fais le contraire.","De {b}, défais {q}, puis défais {p}."],"bravo":"{r} + ({p}) + ({q}) = {b}. Pour remonter le temps, on fait <b>les opérations contraires</b>, en commençant par la dernière.","rate":"En partant de {x}, avec {p} puis {q}, on arrive à <b>{y} °C</b>, pas à {b}. La vanne se bloque, et le relevé change.",
  "erreurs":{"sens":"Tu as refait les deux changements à partir de {b}. Mais {b} °C, c'est la fin : pour retrouver le début, il faut les <b>défaire</b>. Le relevé change.",
   "un":"Tu n'as défait qu'un seul changement. Midi en a fait deux : {p}, puis {q}. Le relevé change."}},
 {"genre":"trou","titre":"Le programme de Midi","texte":"Un nombre manque dans le programme. <b>Règle la roue sur le nombre effacé</b> pour que l'égalité soit juste.","question":"Le nombre effacé","indices":["Le résultat est-il plus grand ou plus petit que {a} ? Cela te dit déjà dans quel sens aller.","Avec un « − » devant le trou, pense à l'opposé : enlever un négatif fait monter.","Essaie un nombre dans ta tête, et regarde si tu tombes sur {b}."],"bravo":"<b>{egal}</b>. La dernière vanne s'ouvre.","rate":"{essai}, pas {b}. Midi change de programme.",
  "erreurs":{"oppose":"{essai}, pas {b} : tu es parti du mauvais côté. Ajouter un nombre négatif fait descendre ; l'enlever fait monter. Midi change de programme."}}],
"vanne_go":"Ouvrir la vanne",
# --- le bois ---
"gravure":{
 "C":{"texte":"<b>Grave le C de Céleste</b> en suivant la trace, avec le doigt ou la souris.","fin":"C'est gravé."},
 "mousse":{"texte":"<b>Frotte la mousse</b> avec le chiffon de Mamina."},
 "dessin":{"texte":"<b>Grave ce que tu veux</b> : un dessin, un signe, ton prénom… Quelque chose que personne d'autre ne ferait.","fini":"J'ai fini","effacer":"Recommencer","court":"Encore un peu : il faut que l'on te reconnaisse."},
 "mousse2":{"texte":"<b>Frotte encore.</b> Un peu plus bas."}},
# --- les frises ---
"frises":{"zero":"Jour zéro","moi":"aujourd'hui","fontaine":"La fontaine","halle":"La halle rebâtie","arbres":"Les arbres",
 "etapes":[
 {"titre":"Les plaques de Zénith","texte":"<b>Pose chaque plaque à sa place</b> sur la frise de Naël. Avant le Jour zéro, les années sont négatives.","indice":"« An −12 », c'est 12 ans AVANT le Jour zéro : à gauche. Plus le nombre après le « − » est grand, plus c'est loin à gauche.","rate":"« {n} » : {quand}. Les plaques retombent.","rate_ordre":"« {n} » est bien avant le Jour zéro, mais pas à l'an {autre}. Plus le nombre après le « − » est grand, plus on est loin du zéro.","bravo":"La plus ancienne, c'est la halle : −25 est plus petit que −12."},
 {"titre":"La frise de Céleste","texte":"« La fontaine ? Elle a <b>12 ans</b>, comme moi. La halle a été rebâtie il y a <b>25 ans</b>. » <b>Fais glisser la frise de Céleste</b> pour que les mêmes choses tombent aux mêmes dates.","indice":"Mets la fontaine de Céleste sous la fontaine de Naël. Est-ce que la halle tombe juste aussi ?","rate":"La fontaine de Céleste tombe à l'an {x}. Sur la plaque, c'est l'an −12. Glisse encore.","rate_auj":"Tu as mis les deux « aujourd'hui » l'un sous l'autre. Mais Céleste et Naël ne vivent pas la même année : ce sont la fontaine et la halle qui doivent tomber ensemble.","rate_signe":"La fontaine de Céleste tombe à l'an 12. Sur la plaque, c'est l'an −12 : avant le Jour zéro, de l'autre côté du zéro.","bravo":"La fontaine sous la fontaine, la halle sous la halle. Et <b>« aujourd'hui »</b>, pour Céleste, tombe sur le <b>Jour zéro</b>."},
 {"titre":"La plaque abîmée","texte":"Il reste la plaque des arbres : « Plantés en l'an <b><i class=\"tache_v\"></i>40</b> ». Le signe est effacé. Céleste les voit, de son banc : ils sont déjà grands. <b>Où va cette plaque ?</b>","indice":"Pour Céleste, c'est l'an 0, et les arbres sont déjà là. Ils ont été plantés avant ou après ?","rate":"L'an +40, ce serait 40 ans APRÈS Céleste. Elle ne pourrait pas les voir.","bravo":"An <b>−40</b> : ils ont quarante ans quand Céleste s'assoit."},
 {"titre":"Entre eux deux","ecarts":[["halle",-25],["arbres",-40],["fontaine",-12]],"texte":"Naël est en l'an <b>60</b>. <b>Combien d'années se sont écoulées depuis l'an {n}</b> ({quoi}) ?","indice":"De {n} jusqu'à 0, puis de 0 jusqu'à 60 : deux morceaux à additionner.","rate":"De {n} à 0, il y a {m} ans. De 0 à 60, il y en a 60. En tout : 60 − ({n}) = <b>{r}</b>. Et depuis une autre plaque ?","bravo":"60 − ({n}) = 60 + {m} = <b>{r} ans</b>.",
  "erreurs":{"moins":"Tu as calculé 60 − {m}. Mais l'an {n} est <b>avant</b> le Jour zéro : il y a des années des deux côtés du zéro. Et depuis une autre plaque ?","zero":"{m} ans, c'est seulement de l'an {n} jusqu'au Jour zéro. Naël est encore plus loin, de l'autre côté. Et depuis une autre plaque ?","apres":"60 ans, c'est seulement du Jour zéro jusqu'à Naël. L'an {n} est avant le zéro. Et depuis une autre plaque ?"}},
 {"titre":"Céleste","age":1,"texte":"Céleste est née l'année de la fontaine, en l'an <b>−12</b>. <b>Quel âge a-t-elle, là où est Naël ?</b>","indice":"Il lui faut 12 ans pour arriver au Jour zéro. Et ensuite ?","rate":"De −12 à 0, elle a 12 ans : c'est Céleste, aujourd'hui, sur le banc. Il reste à vivre de 0 à 60.","bravo":"60 − (−12) = <b>72 ans</b>. Et entre eux deux, de 0 à 60 : <b>soixante ans</b>.",
  "erreurs":{"moins":"60 − 12, ce serait son âge si elle était née en l'an 12, <b>après</b> le Jour zéro. Elle est née en l'an −12 : avant.","apres":"60 ans, c'est seulement de l'an 0 à l'an 60. Mais au Jour zéro, Céleste n'est pas un bébé : elle est née avant."}}]},
# --- le registre ---
"registre":{"titre":"Registre de Zénith, an 60","texte":"Céleste aurait <b>72 ans</b>. <b>Touche toutes les fiches des gens qui ont 72 ans.</b> ({n} sur 3)","indice":"Quelqu'un né en l'an −5 a vécu 5 ans avant le Jour zéro, puis 60 ans après : il a 65 ans. Et pour avoir 72 ans ?","go":"Ouvrir les fiches","rate":"{nom}, né{e} en l'an {n}, a <b>{age} ans</b>. Midi referme tout, et mélange les fiches.","rate_signe":"{nom} est né{e} en l'an 12, pas en l'an −12 : <b>après</b> le Jour zéro. Cela fait seulement <b>{age} ans</b>. Midi referme tout, et mélange les fiches.","bravo":"Trois personnes de 72 ans : {noms}.",
 "gens":[["Odile","e",-12,"niveau −12"],["Anselme","",-12,"niveau −14"],["Fernande","e",-12,"niveau −11"]],
 "pieges":[["Céleste","e",31,"niveau −15"],["Ilan","",12,"niveau −13"],["Marthe","e",-2,"niveau −16"],["Basile","",-7,"niveau −12"],["Ysé","e",-21,"niveau −19"],["Colin","",22,"niveau −14"],["Rosalie","e",-17,"niveau −19"],["Tom","",48,"niveau −12"],["Nour","e",2,"niveau −17"]]},
"choix":{"titre":"Qu'est-ce que Naël répond ?","texte":"Il n'y a pas de bonne réponse. Mais Céleste s'en souviendra.","oui":"Lui dire la vérité","non":"Ne rien lui dire","note":["chat-circle-text","Céleste s'en souviendra",""]},
"serrure":{"goupilles":3,"max":7,"bruit":3},
# --- le Jardin témoin : les drones, les vannes, la brume ---
"porte_image":[.44,.03,.575,.17],"porte_bloque":[-1.2,-16.4,2.0,-15.5],
"jardin":{"vue":{"loin":4.2,"angle":54,"temps":.9,"accroupi":.78},"ouie":{"rayon":5,"memoire":2.0},"entree":[.4,-12.7],"banc":[0,-5.5],"borne":[-6.2,-4.7],
 "vannes":[{"ou":[-18.0,-10.2],"brume":[-11.4,-12.2,8,3.4]},{"ou":[-10.4,8.7],"brume":[-11.2,5.2,7,5.4]},{"ou":[9.6,2.5],"brume":[7.2,4.6,6.4,5.2]}],
 "centre":[0,-3.4,5.4,4.6],
 "rondes":[
  {"zone":0,"vitesse":1.3,"pause":1.3,"vif":2.2,"points":[[-5.4,-12.45],[-16.6,-12.45]]},{"zone":0,"vitesse":1.15,"pause":1.6,"vif":2.2,"points":[[-15.8,-9.2],[-10.2,-9.2]]},
  {"zone":1,"vitesse":1.3,"pause":1.4,"vif":2.2,"points":[[-16.4,4.6],[-9.6,4.6]]},{"zone":1,"vitesse":1.2,"pause":1.5,"vif":2.2,"points":[[-7.0,7.4],[-7.0,-1.0]]},
  {"zone":2,"vitesse":1.3,"pause":1.4,"vif":2.2,"points":[[2.8,7.5],[9.4,7.5]]},{"zone":2,"vitesse":1.2,"pause":1.5,"vif":2.2,"points":[[6.3,2.4],[6.3,-1.8]]},
  {"zone":3,"vitesse":1.0,"pause":.8,"vif":2.0,"points":[[-2.7,-6.2],[2.7,-6.2]]},{"zone":3,"vitesse":1.0,"pause":.8,"vif":2.0,"points":[[2.7,-2.1],[-2.7,-2.1]]}],
 "abris":[[.4,-14.6],[-7.0,-14.8],[-13.3,-14.8],[-18.6,-12.4],[-17.4,-8.4],[-17.4,-2.4],[-12.0,-2.2],[-18.4,3.2],[-12.6,9.0],[-3.6,9.4],[1.0,8.0],[4.2,9.8],[10.4,.6],[8.8,-10.6],[5.4,-8.4],[12.4,1.8]]},
"place":{"celeste":[-.44,-4.62],"nael":[.44,-4.62],"devant":[0,-5.7],"vue":{"x":0,"y":-3.6,"m":6.4},"large":{"x":0,"y":-2.6,"m":13}},
"causeries":{
 "malo":[sc('''vieux_malo:fier| Je l'ai appelé Le Courageux. Comme ça, il y en a un de nous deux.''')],
 "gisele":[sc('''gisele:calme| Goûtez ce fromage. Il a dix-huit mois. Il est plus vieux que mon mari ne le croit.'''),sc('''gisele:calme| Les gens achètent des lampes, cette année. Beaucoup de lampes. Moi, je vends du fromage. Dans le noir, ça se trouve à l'odeur.''')],
 "perrine":[sc('''perrine:calme| Des citrouilles ! Trois pour le prix de quatre ! … Attends.'''),sc('''perrine:calme| Elles sont petites, je sais. Elles manquent de soleil. Moi aussi, remarque.''')],
 "ambroise":[sc('''ambroise:calme| Mon pain lève moins bien, le matin. Il attend le jour, et le jour traîne.'''),sc('''celeste:calme| Il sent bon, votre pain.
ambroise:calme| Prends-en un. {Ton papi|Ta mamie} m'a sauvé la vie, une fois. Enfin, m'a rendu mon chapeau. Mais il y avait du vent.''')],
 "blaise":[sc('''blaise:fier| Approchez ! Je lis l'avenir dans les nuages ! Pour vous, je vois… de la pluie. Ou un banc.'''),sc('''celeste:calme| Et dans soixante ans, vous voyez quoi ?
blaise:calme| Oh, ça, petite… Il fait trop sombre.''')],
 "prosper":[sc('''prosper:calme| Cette gaufre coûte deux pièces. Je me suis trompé une fois, puis j'ai trouvé. C'est grisant.''')],
 "ancien":[sc('''ancien:calme| Tu vois ce coin de mur ? J'y ai pleuré, une fois. Et mangé une crêpe. Le même jour.'''),sc('''ancien:calme| Avant, il n'y avait pas de banc, ici. C'est bien, un banc. Ça ne demande rien.''')],
 "ronce":[sc('''ronce| J'arrose. Vingt et un mille jours. Aucune plainte des plantes.'''),sc('''ronce| Cette fleur est en plastique. Ne lui dites pas.'''),sc('''nael:calme| Tu n'appelles pas les drones ?
ronce| Je n'ai pas de bouche. J'ai un arrosoir.''')]},
"fin":{"titre":"Fin du chapitre 3","texte":"Le même banc. Le même C. Soixante ans entre les deux.","jours":"jours","celeste":"avant d'allumer la machine","nael":"de lumière restante"}}
json.dump(CH,open(S+'chapitre3.json','w'),ensure_ascii=False,indent=1)
# --- le duel contre Prosper ---
P=lambda i,dit,V,ind,rm,j,f,h,m,b,**k:{"id":i,**k,"dit":dit,"variantes":V,"indice":ind,"rate_mot":rm,"repliques":{"juste":[j],"faux":f,"hors":h,"mechant":[m]},"bravo":b}
D={"_lisez-moi":"Le duel de Prosper, le comptable assis. Même format que repartie.json, sans botte finale. Fabriqué par outils/textes_ch3.py.","adversaire":{"nom":"Prosper","visage":"prosper"},
"reglages":{"but":5,"ou":[0,-6.6],"vise":1.6,"elan":3,"sans_chrono":2},"phrases":[
 P("banc","[Ce banc a {n} places]. [J'en occupe une]. [*Donc il est complet]. C'est mathématique.",[{"n":3,"f":"un tiers","g":"deux tiers"},{"n":4,"f":"un quart","g":"trois quarts"}],"Quelle fraction du banc prend-il, à lui tout seul ?","Je me suis compté deux fois. Je suis bien un.","Vous en occupez {f}. Il reste {g} du banc, et moi, je ne suis pas large.",["Il est vide, alors. Je ne vous vois pas.","Je vous assure que je suis là. J'ai un reçu.","Une place sur {n}, c'est {f} du banc. Il en reste {g}."],["Vous avez réservé ?","À l'année. J'ai rempli un formulaire."],"Vu la taille de vos chevilles, il est complet, oui.","{g:M} de libre… Et je suis assis au bord depuis onze ans.",premiere=True),
 P("vente","[Ma caisse était à −{a}]. [J'ai vendu pour {b} pièces de tampons]. [*Me voilà donc à −{c}].",[{"a":8,"b":5,"c":13,"r":"−3"},{"a":9,"b":4,"c":13,"r":"−5"},{"a":12,"b":7,"c":19,"r":"−5"}],"Il devait {a} pièces, et il en gagne {b}. Est-ce que sa dette grandit, ou est-ce qu'elle fond ?","C'est écrit à l'encre rouge. La plus chère.","−{a} + {b} = {r}. Vous avez gagné de l'argent : votre dette fond.",["Vous êtes à +{c}, voyons.","Riche ? Moi ? Ne plaisantez pas avec ça.","De −{a}, on MONTE de {b}. On arrive à {r}, encore sous zéro, mais plus près."],["Qui achète des tampons ?","Moi, surtout."],"Avec une tête pareille, même les tampons vous fuient.","{r} ?! J'avais prévenu ma famille pour rien."),
 P("barre","[On m'a pardonné une dette de {a} pièces]. [Une dette de {a}, dans mon livre, c'est −{a}]. [*Je l'ai enlevée, donc j'ai {a} de moins] : enlever, c'est moins.",[{"a":6},{"a":9},{"a":7}],"On lui enlève une dette. Est-il plus riche, ou plus pauvre qu'avant ?","Je l'ai barrée moi-même. Avec une règle.","Enlever −{a}, c'est ajouter {a}. Quand on perd une dette, on est plus riche.",["Enlever −{a}, ça ne change rien.","Alors pourquoi m'a-t-on serré la main ?","Soustraire un nombre, c'est ajouter son opposé : − (−{a}) = +{a}."],["Qui vous l'a pardonnée ?","Ma mère. Elle a soupiré, aussi."],"On vous a pardonné la dette. Pas la coiffure.","Plus riche… C'est donc pour ça qu'elle souriait."),
 P("deux","[Je suis à −{a}]. [Je dois encore {b} pièces à Gisèle, pour le fromage]. [*Moins et moins, ça fait plus : je suis à +{c}].",[{"a":4,"b":6,"c":10},{"a":7,"b":5,"c":12},{"a":8,"b":3,"c":11}],"Il a une dette, et il en ajoute une autre. Peut-il se retrouver riche ?","C'est une règle très connue. Je l'ai entendue au café.","−{a} − {b} = −{c}. Deux dettes, ça fait une plus grosse dette, pas un trésor.",["−{a} − {b}, ça fait −{b}.","Et mes {a} pièces de dette, elles se sont évaporées ?","De −{a}, on DESCEND encore de {b}. « Moins et moins font plus », ce n'est pas pour les additions."],["Il est bon, ce fromage ?","Il est surtout cher."],"Gisèle devrait compter les sourires. Avec vous, elle serait ruinée.","−{c}… Je vais arrêter le fromage. Non. Je vais arrêter le reste."),
 P("temps","[Ce matin, il faisait −{a} degrés]. [À midi, il fait {b} degrés]. [*Ça s'est donc réchauffé de {d} degrés]. J'ai fait la soustraction.",[{"a":3,"b":8,"d":5,"r":11},{"a":4,"b":10,"d":6,"r":14},{"a":2,"b":9,"d":7,"r":11}],"Combien de degrés entre −{a} et zéro ? Et entre zéro et {b} ?","Je soustrais très bien. C'est même tout ce que je fais, le dimanche.","De −{a} à {b}, on monte de {a}, puis de {b} : {r} degrés. {b} − (−{a}) = {r}.",["Ça s'est refroidi : il y a un moins.","Refroidi ? Et pourquoi je transpire ?","De −{a} jusqu'à 0, il y a déjà {a} degrés. Il en reste {b} : cela fait {r}."],["Vous relevez la température ?","Toutes les heures. Personne ne me le demande."],"Avec vous, il fait toujours un peu froid.","{r} degrés ! Il me fallait donc un gilet plus léger."),
 P("ordre","[Ce matin, j'ai perdu {a} pièces]. [Cet après-midi, j'en ai gagné {b}]. [*Si j'avais gagné d'abord et perdu ensuite, je serais plus riche ce soir].",[{"a":6,"b":10,"r":"+4"},{"a":9,"b":4,"r":"−5"},{"a":5,"b":12,"r":"+7"}],"Calcule dans les deux sens, en partant de zéro.","C'est du bon sens. On ne perd pas avant de gagner.","−{a} + {b} = {r}, et {b} − {a} = {r}. Dans un sens ou dans l'autre, c'est pareil.",["Oui, l'ordre change tout.","Ah ! Enfin quelqu'un qui me comprend.","−{a} + {b} et {b} + (−{a}) donnent tous les deux {r}. Dans une addition, l'ordre ne compte pas."],["Perdues où, ces pièces ?","Dans ma poche. Elle a un trou. J'ai compté le trou."],"Ce matin, vous avez aussi perdu une occasion de vous taire.","Pareil ? Toutes ces nuits à refaire l'ordre de mes journées…")],
"silence":["Le temps, c'est de l'argent. Le vôtre vient de tomber.","Je note : silence. Zéro pièce."],"elan":"Trois d'affilée : ça compte double !","pique":["… Je vais le noter. Dans la colonne « peines ».","Ah. Celle-là, je ne sais pas dans quelle colonne la mettre."],
"perdu":["Total : zéro pour vous. Le banc reste complet. … Vous voulez vérifier mes comptes encore une fois ? Personne ne le fait jamais.","Il compte comme on arrose : partout. Je recommence."],"perdu_pose":"calme"}
json.dump(D,open(S+'repartie_prosper.json','w'),ensure_ascii=False,indent=1);print('chapitre3',sum(len(v) for v in CH['scenes'].values()),'répliques')

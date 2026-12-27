// L'HISTOIRE de L'Aube enfouie (anciennement Terres d'Aube), version 2D : Bourg-Aurore, la Route 1, Halle-Grain, la Route 2, la Grotte des Échos, Montrempart, Givrepic, Mirelac, Port-Sablier, l'île de l'Aube, et les trois routes qui les relient.
// « Nom : texte » = une réplique. Une ligne sans nom = le récit. « >>> » donne un ordre au jeu.
// etape : 0 début, 1 lanterne reçue, 2 atelier, 3 la Route 1 est ouverte, 4 Soigneuse rencontrée, 5 face au Brouilleur, 9 le soleil est levé,
//   10 le col est ouvert, 11 le Crieur a demandé de l'aide, 12 le marchand est démasqué, 13 l'Emblème du Grain est gagné,
//   14 la Route 2 est commencée, 15 le pont est réparé, 16 le faux péage est démasqué,
//   17 la grotte est ouverte, 18 la mine est libre, 19 les wagonnets sont partis, 20 le mur d'ombre est tombé, 21 Vesper est battue,
//   22 la sentinelle laisse entrer, 23 les soldats sont en rangs, 24 Margot a expliqué les armures, 25 Rémi est battu, 26 la porte aux boucliers est ouverte, 27 le capitaine Armand est battu,
//   28 Siku a raconté le vol du bois, 29 les trois familles ont parlé, 30 le bois est retrouvé, 31 le bois est partagé et la porte de glace a fondu,
//   32 le garde de givre est battu, 33 l'escalier de glace a poussé, 34 Iris est battue et la Pierre du Givre est sauvée,
//   35 arrivée à Mirelac, 36 le billet de Sorel est lu, 37 la trappe est trouvée, 38 Sorel est libre, 39 le pont de lumière est rallumé,
//   40 le Jardin des Reflets est ouvert, 41 Alba est battue et la Pierre des Reflets se révèle fausse,
//   42 arrivée à Port-Sablier, 43 le bol de riz est prêt, 44 l'entrepôt est libre, 45 la vraie Pierre est retrouvée, 46 la cale est pleine, 47 l'heure de la marée est trouvée, 48 la route est tracée, 49 Coralie est battue,
//   50 arrivée sur l'île, 51 le concours de saut, 52 Rémi battu, 53 l'urne, 54 Inès battue, 55 les gradins, 56 la finale est gagnée, 57 le banquet, 58 la pesée, 59 Vesper battue, 60 le Faussaire battu, 61 le soleil est à l'heure.
// Après modification : node outils/histoire.mjs

VAR prenom = "Camille"
VAR fille = true
VAR etape = 0
VAR victoire = false
VAR accepte = false
VAR starter = ""
VAR adversaire = ""
VAR defi_oeufs = false
VAR defi_peche = false
VAR defi_fleurs = false
VAR soigneuse_vue = false
VAR conseil = 0
VAR sauvages = 0
VAR captures = 0
VAR demo_vue = false
VAR traces_vues = false
VAR herbes_vues = false
VAR sacoche_rendue = false
VAR force = false
VAR aide_pommes = false
VAR aide_fromage = false
VAR aide_pains = false
VAR porte_vue = false
VAR salle_vue = false
VAR contrepoids = false
VAR salle_vide_vue = false
VAR duel_perdu_anselme = false
VAR anselme_vu = false
VAR anselme_ile_vu = false
VAR gaspard_vu = false
VAR ines_vue = false
VAR ines_battue = false
VAR mathis_vu = false
VAR mathis_battu = false
VAR elsa_vue = false
VAR elsa_battue = false
VAR line_vue = false
VAR peage_vu = false
VAR echos_vus = false
VAR garde_vu = false
VAR lou_vue = false
VAR paul_vu = false
VAR paul_battu = false
VAR vesper_vue = false
VAR part_juste = false
VAR grotte_vue = false
VAR sentinelle_battue = false
VAR sergent_vu = false
VAR remi_vu = false
VAR porte_nord_vue = false
VAR armand_vu = false
VAR odile_vue = false
VAR faussaire_parti = false
VAR diligence_vue = false
VAR nanouk_vu = false
VAR aput_vu = false
VAR ivalu_vue = false
VAR ivalu_pain = false
VAR tenzin_battu = false
VAR jeu_enclos_vu = false
VAR jeu_peche_vu = false
VAR jeu_luge_vu = false
VAR brouilleur_givre_vu = false
VAR garde_givre_vu = false
VAR mur_vu = false
VAR iris_vue = false
VAR tim_vu = false
VAR nerine_vue = false
VAR brouilleur_la = false
VAR brouilleur_place_vu = false
VAR brouilleur_place_battu = false
VAR trappe_vue = false
VAR pont_vu = false
VAR lise_vue = false
VAR colin_battu = false
VAR alba_vue = false
VAR dalle_x = 0
VAR dalle_y = 0
VAR dalles_vues = 0
VAR essais_dalle = 0
VAR renforts_givre = false
VAR prochain = ""
VAR coffrets = 0
VAR brune_vue = false
VAR barnabe_vu = false
VAR jeanne_vue = false
VAR fanchon_final = false
VAR fanchon_vue = false
VAR ondine_vue = false
VAR dunes_brouilleur_battu = false
VAR rosa_battue = false
VAR rosa_vue = false
VAR lila_battu = false
VAR lila_vu = false
VAR basile_battu = false
VAR basile_vu = false
VAR odette_battu = false
VAR odette_vu = false
VAR titouan_battu = false
VAR titouan_vu = false
VAR colette_battu = false
VAR colette_vu = false
VAR nassim_battu = false
VAR nassim_vu = false
VAR edmond_battu = false
VAR edmond_vu = false
VAR runa_battu = false
VAR runa_vu = false
VAR violette_battu = false
VAR violette_vu = false
VAR hector_battu = false
VAR hector_vu = false
VAR suzon_battu = false
VAR suzon_vu = false
VAR idris_battu = false
VAR idris_vu = false
VAR maelle_battu = false
VAR maelle_vu = false
VAR jonas_battu = false
VAR jonas_vu = false
VAR zaki_battu = false
VAR caravane_partie = false
VAR zaki_vu = false
VAR dunes_vues = false
VAR foret_brouilleur_battu = false
VAR fantine_battue = false
VAR fantine_vue = false
VAR pont_ouvert = false
VAR firmin_vu = false
VAR foret_vue = false
VAR col_brouilleur_battu = false
VAR zelie_battue = false
VAR zelie_vue = false
VAR col_ouvert = false
VAR berthe_vue = false
VAR col_vu = false
VAR pierres_vues = false
VAR faussaire_vu = false
VAR vesper_r_vue = false
VAR rite_vu = false
VAR banquet_vu = false
VAR malo_f_vu = false
VAR gradins_vus = false
VAR ines_t_vue = false
// L'Aubélion : 0 rien, 1 aperçu au bord du lac, 2 il suit l'élève, 3 capturé (la nuit retombe), 4 libre.
VAR aubelion = 0
VAR lueur_vue = false
VAR vesper_lac_la = false
VAR reve_collines = false
VAR reve_cage = false
VAR faussaire_battu = false
VAR chaines_vues = false
VAR chaines_cassees = 0
VAR chaines_essais = 0
VAR voix_entendue = false
VAR urne_vue = false
VAR remi_t_vu = false
VAR octave_vu = false
VAR yann_vu = false
VAR nour_vue = false
VAR malo_port_battu = false
VAR malo_port_vu = false
VAR navire_vu = false
VAR capitaine_dit = false
VAR cercle_trouve = false
VAR duel_coralie_vu = false
VAR carte_vue = false
VAR marine_vue = false
VAR coralie_vue = false
VAR caisses_vues = false
VAR entrepot_vu = false
VAR safia_vue = false
VAR bastide_vu = false

=== intro ===
>>> plan intro_mer
Au bout de la mer, le soleil dort. Chaque matin, huit Pierres d'Aube le tirent jusqu'au ciel.
>>> plan intro_village
Mais depuis quelques jours, il se lève en retard. Dix minutes. Une heure. Puis deux.
>>> plan intro_maison
Ce matin, à Bourg-Aurore, il est 8 heures. Et il fait encore nuit.
>>> plan jeu
Maman : {prenom} ! Tu es debout ? Viens vite.
>>> objectif maman
-> END

=== maman ===
{ etape == 0: -> premiere | -> suite }
= premiere
Maman : Il est 8 heures, et le soleil ne s'est pas levé. Encore.
Maman : Ysée est passée tout à l'heure. Elle avait l'air bouleversée. Elle veut te voir à son atelier, près de la mer.
>>> geste maman Interact
Maman : Prends ma lanterne. Et tes baskets de course, on ne sait jamais.
>>> donner lanterne 1
~ etape = 1
>>> objectif ysee
Maman : Ysée t'attend au bout du chemin éclairé. Fais attention à toi.
-> END
= suite
{ etape < 2: Maman : Ysée t'attend à son atelier, près de la mer. Suis le chemin éclairé.}
{ etape >= 2 && etape < 9: Maman : Un Familier ! Il a l'air de t'aimer déjà. Repose-toi un peu ici.}
{ etape >= 2 && coffrets == 0: Maman : Au fait, Fanchon est passée. Elle a laissé un drôle de petit coffret à la maison, avec un mot pour toi. Entre donc voir.}
{ etape >= 9 && etape < 14: Maman : Tu as vu ce lever de soleil ? Je n'en avais pas vu d'aussi beau depuis des années.}
{ etape >= 14 && etape < 28: Maman : Te voilà ! Tu as grandi, ou c'est ta lanterne qui a rétréci ? Raconte-moi tout.}
{ etape >= 28 && etape < 42: Maman : Tu sens la neige et la fumée. Tu as bien mis ton écharpe, au moins ? Je t'ai gardé de la soupe.}
{ etape >= 42 && etape < 61: Maman : Tu as du sable plein les poches ! Tout le village parle de toi. Moi, j'écoute, et je fais semblant de ne pas être fière.}
{ etape >= 61: Maman : Le soleil s'est levé pile à l'heure, ce matin. J'ai tout de suite su que c'était toi.}
{ etape >= 2:
    >>> soigner
    Tes Familiers ont repris toutes leurs forces.
}
-> END

=== timeo ===
{ etape < 2:
    Timéo : Halte ! Tu ne vas pas dans les herbes sans Familier, quand même ?
    Timéo : Moi j'ai essayé une fois. Un Piouchon m'a couru après jusqu'au ponton.
- else:
    Timéo : Trop bien, tu as un Familier ! Moi, Maman dit que je suis trop petit.
}
-> END

=== barrage ===
Timéo : Halte ! Personne ne passe sans Familier. C'est Ysée qui l'a dit.
{ etape == 0: Timéo : En plus, ta mère te cherche.| Timéo : Va la voir à son atelier, près de la mer.}
>>> reculer
-> END

=== fermiere ===
{ defi_oeufs:
    { not jeu_enclos_vu:
        Fermière : 56 œufs, 9 boîtes pleines. Je m'en souviendrai, de ce calcul !
        Fermière : Tu tombes bien ! Mes moutons ont faim, et mes barrières sont en tas derrière la grange. Tu me fais des enclos ?
    - else:
        { shuffle:
            - Fermière : Mes moutons t'ont reconnu de loin. Ils bêlent dès qu'ils voient ta cape !
            - Fermière : Encore toi ! Tant mieux, il me reste des prés à clôturer.
            - Fermière : Un mouton a mangé mon chapeau. Il est grand temps de les mettre dans un pré.
        }
    }
    >>> proposer enclos
    { not accepte:
        Fermière : Comme tu veux. Ils peuvent attendre un peu. Enfin, je crois.
        -> END
    }
    ~ jeu_enclos_vu = true
    >>> defi enclos
    Fermière : Merci pour le coup de main ! Reviens quand tu veux, l'herbe repousse vite.
    -> END
}
{ etape < 9: Fermière : Mes poules ne savent plus quand pondre, avec cette nuit qui n'en finit pas.| Fermière : Le soleil ! Mes poules vont enfin s'y retrouver.}
Fermière : Tiens, un défi pour toi ! J'ai 2 poules, et chacune pond 1 œuf par jour. Je remplis un panier par semaine.
Fermière : Je vends mes œufs par boîtes de 6. Tu m'aides à préparer les boîtes ?
>>> defi oeufs
{ victoire:
    ~ defi_oeufs = true
    Fermière : 56 œufs : 9 boîtes pleines, et 2 œufs pour l'omelette !
    >>> donner potion 1
- else:
    Fermière : Pas grave. Les œufs seront encore là tout à l'heure, repasse quand tu veux.
}
-> END

=== pecheur ===
{ defi_peche:
    { etape < 9: Pêcheur : D'habitude, le soleil sort de l'eau juste là-bas, au bout du ponton. J'attends.| Pêcheur : Le voilà, mon soleil ! Je commençais à parler aux poissons.}
    { not jeu_peche_vu:
        Pêcheur : Il me reste des appâts, et une place dans la barque. Tu viens pêcher avec moi ?
    }
    >>> proposer peche
    { not accepte:
        Pêcheur : Les poissons et moi, on n'est pas pressés.
        -> END
    }
    ~ jeu_peche_vu = true
    >>> defi poissons
    Pêcheur : Tous tes poissons sont dans ton carnet, à la page Pêche. Il y en a 12 à trouver !
    -> END
}
{ etape < 9: Pêcheur : D'habitude, à cette heure-ci, le soleil sort de l'eau juste devant moi. Alors je pêche dans le noir.| Pêcheur : Enfin, il fait jour ! Je vais pouvoir compter ma pêche.}
Pêcheur : J'ai pris trois poissons. Aide-moi à peser toute ma pêche d'un coup, avec ma vieille balance !
>>> defi peche
{ victoire:
    ~ defi_peche = true
    Pêcheur : 3,5 kg ! Prends ces Liens, je les ai repêchés ce matin.
    >>> donner demi 2
- else:
    Pêcheur : Mes poissons ne vont pas s'envoler. Reviens quand tu veux.
}
-> END

=== habitante ===
{ defi_fleurs:
    { etape < 9: Habitante : 188 fleurs, et pas une qui s'ouvre. Elles attendent le soleil, elles aussi.| Habitante : Regarde-les ! 188 fleurs ouvertes, d'un seul coup !}
    -> END
}
{ etape < 9: Habitante : Mes fleurs attendent le soleil, et elles ont très soif.| Habitante : Mes fleurs s'ouvrent enfin ! Mais elles ont très soif.}
Habitante : Le puits est presque vide. Il faut 1 verre d'eau par fleur, et pas une goutte de trop. Tu veux bien les arroser ?
>>> defi fleurs
{ victoire:
    ~ defi_fleurs = true
    Habitante : 188 verres, juste ce qu'il fallait ! Tiens, pour toi.
    >>> donner potion 1
- else:
    Habitante : Prends ton temps. Mes fleurs ne vont pas s'envoler.
}
-> END

=== ysee ===
{ etape < 1: 
    Ysée : {prenom} ? Va d'abord rassurer ta mère, elle te cherche partout.
    -> END
}
{ etape == 1: -> atelier }
{ etape >= 3: -> conseils }
-> END
= conseils
{ etape == 3: Ysée : La Route 1 part au nord du village, après les deux lanternes. Va vite.}
{ etape > 3 && etape < 9: Ysée : Le voleur est monté vers le belvédère. Prends des forces chez la Soigneuse avant de l'affronter.}
{ etape >= 9 && etape < 14: Ysée : Tu as réveillé le soleil, {prenom}. Il manque encore des éclats, mais pour ce matin, profite de la lumière.}
{ etape >= 14 && etape < 21: Ysée : Halle-Grain, et maintenant la grotte ? Écoute bien, là-bas. Et recompte ce que dit l'écho.}
{ etape >= 9 && etape < 41: Ysée : Si tu trouves des poils dorés sur la route, garde-les. Une vieille histoire raconte qu'une petite bête marche devant le soleil, chaque matin, pour lui montrer le chemin.}
{ etape >= 21 && etape < 34: Ysée : Vesper... Je connais ce nom. Elle calcule vite, et elle ment encore plus vite. Vérifie toujours avant de la croire.}
{ etape >= 34: Ysée : Malo m'a tout raconté. Le Tournoi avancé, et personne pour me dire pourquoi. Je n'aime pas ça. Continue, moi je cherche dans mes vieux registres.}
-> END

= atelier
~ etape = 2
>>> plan atelier
Ysée : Te voilà, {prenom}. Regarde autour de toi : mes registres déchirés, mes tiroirs retournés. Cette nuit, on est entré ici.
Malo : Moi, je les aurais arrêtés.
Ysée : Tu dormais, Malo.
Ysée : Ils ont laissé un masque sur la table. Les Brouilleurs. Ils truquent les nombres pour semer la confusion, et pendant qu'on recompte, ils volent.
Ysée : Cette fois, ils ont arraché un éclat à une Pierre d'Aube. Sans lui, le soleil ne monte plus.
Ysée : Je suis trop vieille pour courir après eux. Malo et toi, vous allez devenir Gardiens. Aujourd'hui.
>>> plan familiers
Ysée : Trois Familiers attendent. Choisis celui qui te ressemble le plus.
>>> choisir_familier
Malo : Alors moi, je prends {adversaire} ! Viens, on les essaie tout de suite. Je te défie !
Ysée : Un premier duel ? D'accord. Je reste avec vous.
>>> combat malo
{ victoire:
    >>> geste malo Hit_A
    Malo : Quoi ?! J'ai perdu ?!
    Malo : Je vais m'entraîner. Reviens me voir, tu verras !
- else:
    >>> geste malo Cheer
    Malo : Ha ! Trop facile ! Reviens me voir quand tu voudras ta revanche.
    Ysée : Perdre fait partie de l'apprentissage. Repense aux nombres : quelle attaque faisait vraiment le plus de dégâts ?
}
>>> soigner
~ etape = 3
>>> geste ysee Interact
Ysée : Écoute-moi bien. Des traces mènent à la Route 1, au nord du village. Le voleur est passé par là.
Ysée : Prends ces Liens ½. Avec eux, tu pourras te faire des amis en chemin. On n'est pas trop de plusieurs contre un Brouilleur.
>>> donner demi 3
Malo : Je pars devant ! Je te montrerai comment ça marche... si tu arrives à me suivre.
>>> objectif route
-> END

=== demo ===
Malo : Ah, te voilà ! Chut... regarde dans l'herbe, juste là.
>>> combat demo
~ demo_vue = true
Malo : Et voilà. Mon premier ami de la Route 1 !
Malo : Retiens bien : la moitié de TOUS ses PV, pas la moitié de ce qui lui reste. Moi, au début, je me trompais tout le temps.
Malo : À toi ! Il y en a plein dans les hautes herbes. Moi, je rentre m'entraîner pour la revanche.
>>> objectif soigneuse
-> END

=== herbes ===
~ herbes_vues = true
Un Familier sauvage ! Tu peux l'affronter pour t'entraîner, essayer de le lier, ou t'éloigner.
-> END

=== epuise ===
Tes Familiers n'en peuvent plus. Tu les ramènes au calme.
>>> repli
>>> soigner
{ etape < 4: Ils ont repris des forces. Tu peux repartir.| Soigneuse : Tu tiens à peine debout ! Voilà, tes Familiers sont soignés.}
-> END

=== soigneuse ===
{ soigneuse_vue:
    { etape >= 9 && not sacoche_rendue:
        ~ sacoche_rendue = true
        >>> plan soigneuse
        Soigneuse : Ma sacoche ! Et le soleil avec ! Je ne sais pas ce que je dois soigner en premier.
        >>> retirer sacoche
        Soigneuse : Tout est là... Tiens, trois potions. Tu les as bien méritées.
        >>> donner potion 3
        Soigneuse : Halle-Grain, c'est juste derrière le col. Mais des rochers sont tombés sur le chemin.
        Soigneuse : Tes Familiers pourraient les pousser... s'ils avaient plus de force. Il leur faudrait 6 potions. Et je n'en ai plus une seule !
        >>> objectif potions
        >>> soigner
        -> potions
    }
    { sacoche_rendue && not force: 
        Soigneuse : Alors, on les prépare, ces 6 potions pour le col ?
        >>> soigner
        -> potions
    }
    Soigneuse : Fais une pause, je m'occupe de tes Familiers.
    >>> soigner
    Tes Familiers ont repris toutes leurs forces.
    >>> completer demi 2
    { force: -> brassin }
    -> END
}
~ soigneuse_vue = true
>>> plan soigneuse
Soigneuse : Oh, {fille:une Gardienne|un Gardien} ! On m'a volé ma sacoche !
Soigneuse : Quelqu'un avec un masque. Il m'a dit : « Compte jusqu'à cent. » Le temps que je compte, il avait filé vers le belvédère.
Soigneuse : Il me reste de quoi remettre tes Familiers sur pattes. Reviens me voir autant que tu veux.
>>> soigner
{ etape < 4:
    ~ etape = 4
}
>>> donner potion 2
>>> objectif belvedere
-> END

// Préparer des potions, autant de fois que l'on veut : la demande change à chaque fois, et l'élève en garde deux.
=== potions ===
>>> proposer brassin6
{ not accepte:
    Soigneuse : Reviens quand tu veux. Le chaudron ne bouge pas d'ici !
    -> END
}
>>> defi potion
{ not victoire:
    Soigneuse : Ce n'est pas grave. J'ai encore plein de champignons ! On recommence quand tu veux.
    -> END
}
~ force = true
Soigneuse : 6 potions, et du premier choix ! J'en donne la moitié aux Familiers de Malo. Il est déjà là-haut.
Tes Familiers boivent chacun leur part. Leurs yeux brillent. Ils ont très, très envie de pousser quelque chose.
>>> soigner
>>> objectif col
-> END

=== col ===
>>> plan col
Malo : Te voilà ! J'ai essayé tout seul. Regarde : ça n'a pas bougé d'un centimètre.
Malo : Avec les potions, à deux Familiers, on va y arriver. Prêts ? Un... deux... trois !
>>> pousser
~ etape = 10
>>> geste malo Cheer
Malo : Ouais ! Tu as vu ça ? Le premier arrivé à Halle-Grain a gagné !
>>> partir malo 14.9 62.6
>>> plan jeu
>>> objectif halle
-> END

=== brassin ===
Soigneuse : Il me faut des potions pour les voyageurs. Tu m'aides à en préparer ? Tu en garderas deux.
>>> proposer brassin
{ not accepte:
    Soigneuse : Une autre fois, alors. Le chaudron ne bouge pas d'ici !
    -> END
}
>>> defi potion
{ victoire:
    Soigneuse : Parfait ! Et voilà ta part.
    >>> donner potion 2
- else:
    Soigneuse : Ce n'est pas grave. J'ai encore plein de champignons !
}
-> END

=== traces ===
~ traces_vues = true
Des traces de pas traversent le pont. Celui qui est passé là courait.
-> END

=== brouilleur ===
{ etape >= 5: -> END }
~ etape = 5
>>> plan brouilleur
Brouilleur : Halte. Personne ne passe. Ordre du Faussaire.
Brouilleur : Tu as vu la sacoche de la Soigneuse ? Moi non plus. Hé hé...
Dans sa main, quelque chose brille comme une braise. L'éclat de Pierre d'Aube.
>>> combat brouilleur
{ victoire: -> aube }
~ etape = 4
Brouilleur : Hé hé. Va donc recompter tout ça chez la Soigneuse.
>>> repli
>>> soigner
Soigneuse : Tu tiens à peine debout ! Voilà, tes Familiers sont soignés.
Soigneuse : Ouvre ton sac et change l'ordre de ton équipe, peut-être. Ou trouve un nouvel ami dans les hautes herbes.
-> END

=== aube ===
~ etape = 9
Brouilleur : Tch... On m'avait dit que les gamins d'Ysée ne savaient pas compter.
>>> fuir brouilleur
Il lâche la sacoche et l'éclat, et disparaît entre les sapins. Un billet glisse au sol.
>>> donner sacoche 1
>>> donner billet 1
« Halle-Grain. Faussez les prix. Pendant qu'ils recomptent, personne ne regardera l'arène. — F. »
>>> objectif rendre
>>> eclat
L'éclat est tiède. Tu le lèves vers la mer.
>>> plan aube_mer
>>> aube
Le soleil se lève. Avec deux heures de retard, mais il se lève.
>>> plan aube_route
En bas, à Bourg-Aurore, 188 fleurs s'ouvrent en même temps.
>>> plan jeu
Il manque encore des éclats. Et quelque part, à Halle-Grain, le Faussaire recompte.
>>> soigner
>>> fin aube
-> END

=== malo ===
{ etape == 9 && force: -> col }
{ etape >= 10: -> malo_halle }
{ etape < 2:
    Malo : Tu en as mis du temps ! Ysée nous attend, viens !
    -> END
}
{ etape == 3 && not demo_vue: -> demo }
{ etape < 9: Malo : Tu veux ta revanche ? J'ai appris un nouveau tour. | Malo : Bon. D'accord. C'était pas mal, ton lever de soleil. Mais en duel, on verra ! }
>>> proposer_revanche
{ accepte:
    >>> combat revanche
    { victoire:
        >>> geste malo Hit_A
        Malo : Encore ?! Bon... tu calcules vite, je dois l'avouer.
    - else:
        >>> geste malo Cheer
        Malo : Et voilà ! Il fallait garder ta garde.
    }
    >>> soigner
- else:
    Malo : Comme tu veux. Je ne bouge pas d'ici.
}
-> END

=== malo_halle ===
{ etape >= 13:
    { etape < 27:
        Malo : Tu l'as eu, ton Emblème ! Moi, Anselme m'a battu deux fois. J'avais oublié la virgule.
    - else:
        Malo : Je l'ai eu, moi aussi, l'Emblème du Grain ! Au quatrième essai. Il paraît que ça compte pareil.
    }
- else:
    { etape == 12:
        Malo : L'arène est ouverte ! Anselme a des Familiers de pierre, avec des Défenses à virgule.
        Malo : La pierre craint la Sève et l'Onde. Un Glandou des hautes herbes, sur la Route 1, ça aide !
    - else:
        Malo : J'ai gagné la course ! Bon, l'arène est fermée. Alors je m'entraîne avec des Défenses à virgule.
    }
    Malo : Par exemple, avec une Défense de 2,5, un coup de 6 n'enlève plus que 3,5 PV. Et le repère peut se poser entre deux traits.
}
>>> proposer revanche2
{ accepte:
    >>> combat revanche2
    { victoire:
        >>> geste malo Hit_A
        Malo : Même avec la virgule, tu ne te trompes pas ! Tu es prêt{fille:e} pour l'arène.
    - else:
        >>> geste malo Cheer
        Malo : Gagné ! Fais bien attention à la virgule quand tu poses ton repère.
    }
    >>> soigner
- else:
    Malo : Comme tu veux. Je reste là, ça sent bon le pain.
}
-> END

=== crieur ===
{ etape > 10: -> encore }
~ etape = 11
>>> plan place
Bienvenue à Halle-Grain, le plus grand marché de la région. D'habitude, on s'y bouscule. Ce matin, tout le monde se dispute.
>>> plan jeu
Crieur : Oyez, oyez ! Le marché est... Oh, et puis zut. Plus aucun prix n'est juste ! Les clients crient, les marchands aussi.
Crieur : Depuis hier, quelqu'un change les prix pendant la nuit. Même l'arène a fermé : Anselme refuse d'ouvrir tant que les comptes sont faux.
Tu repenses au billet du Brouilleur. « Halle-Grain. Faussez les prix. »
Crieur : Tu sais compter ? Alors aide la Fruitière, la Fromagère et le Boulanger. Je t'en supplie. J'ai la voix cassée !
>>> objectif marche
-> END
= encore
{ etape == 11:
    { aide_pommes && aide_fromage && aide_pains:
        Crieur : Les trois étals ont les bons prix ! Mais j'ai vu un marchand bien pressé, avec un chapeau d'ours. Personne ne le connaît.
        >>> objectif marchand
    - else:
        Crieur : Les marchands ont besoin de toi, tout autour de la place !
    }
- else:
    Crieur : Oyez, oyez ! Les prix sont justes ! Et c'est grâce à {prenom} !
}
-> END

=== verifier ===
// Les trois marchands sont aidés : on parle du marchand pressé.
{ aide_pommes && aide_fromage && aide_pains && etape == 11:
    >>> plan marchand
    Marchand : Pommes à prix cassé ! Vite, vite ! On ne compte pas, on achète !
    >>> plan jeu
    Personne ne connaît ce marchand. Et il a l'air très pressé.
    >>> objectif marchand
- else:
    >>> objectif marche
}
-> END

=== fruitiere ===
{ etape < 11: -> crieur }
{ aide_pommes:
    { etape == 11: Fruitière : Le marchand là-bas vend 5 pommes à 2,50 écus. Il dit que c'est une affaire... Toi, tu connais mon prix ! | Fruitière : Mes pommes sont à 0,45 écu, et tout le monde me croit. Merci !}
    -> END
}
Fruitière : Mes pommes sont à 0,45 écu. Mais ce matin, chaque client me dit un prix différent pour 5 pommes. Je ne sais plus qui croire !
Fruitière : Montre-leur. Achète-moi 5 pommes, et paye juste ce qu'il faut. Voici ma bourse d'entraînement.
>>> defi pommes
{ victoire:
    ~ aide_pommes = true
    >>> geste fruitiere Cheer
    Fruitière : 2,25 écus les 5 pommes ! Vous avez entendu, vous autres ? Tiens, voilà une potion à la pomme.
    >>> donner potion 1
    -> verifier
- else:
    Fruitière : Reviens quand tu veux, les pommes t'attendent.
}
-> END

=== fromagere ===
{ etape < 11: -> crieur }
{ aide_fromage:
    Fromagère : Je pars du prix, et je complète jusqu'à ce qu'on m'a donné. Je ne me trompe plus jamais !
    -> END
}
Fromagère : Le Crieur veut ma meule à 3,15 écus. Il me donne 5 écus. Mais on m'a déjà réclamé trois fois trop de monnaie ce matin !
Fromagère : Rends-lui la monnaie à ma place. Moi, je n'ose plus.
>>> defi fromage
{ victoire:
    ~ aide_fromage = true
    >>> geste fromagere Cheer
    Fromagère : 1,85 écu, pile ce qu'il fallait ! Prends ces deux Liens, un client les a laissés pour payer sa tomme.
    >>> donner demi 2
    -> verifier
- else:
    Fromagère : Ce n'est rien. Il attendra encore un peu, son fromage.
}
-> END

=== boulanger ===
{ etape < 11: -> crieur }
{ aide_pains:
    Boulanger : 0,80 écu le pain, sur les trois ardoises. Et cette nuit, je dors à côté !
    -> END
}
Boulanger : J'ai écrit mes trois ardoises hier soir. Tous mes pains sont au même prix. Et ce matin, elles ne vont plus ensemble !
Boulanger : Quelqu'un en a changé une pendant la nuit. Mais laquelle ? Tiens, voilà ma craie.
>>> defi ardoises
{ victoire:
    ~ aide_pains = true
    >>> geste boulanger Cheer
    Boulanger : 10 pains pour 8 écus, bien sûr ! On m'avait ajouté un demi-écu. Tiens, une potion, elle sort du four.
    >>> donner potion 1
    -> verifier
- else:
    Boulanger : Reviens quand tu veux. Je recompte, en attendant.
}
-> END

=== marchand ===
{ etape < 11: -> crieur }
{ not (aide_pommes && aide_fromage && aide_pains):
    Marchand : Pas le temps ! Pas le temps ! Va donc voir les autres !
    -> END
}
>>> plan marchand
Marchand : 5 pommes pour 2,50 écus ! Une affaire ! Il faut se décider tout de suite, il n'en reste presque plus !
>>> proposer affaire
{ accepte:
    Tu sors tes pièces... Mais attends. Tu as déjà acheté 5 pommes chez la Fruitière, ce matin.
    Marchand : Alors, ça vient ? On ne réfléchit pas, on paye !
    Tu ranges tes pièces. Mieux vaut comparer les deux prix avant d'acheter.
    >>> plan jeu
    -> END
}
Marchand : Trop cher ? N'importe quoi ! Ce monsieur vient de m'en acheter 5, et il est ravi !
Le client fronce les sourcils. Il n'a plus l'air ravi du tout.
Marchand : Bon, bon. Si tu es si {fille:maligne|malin}, dis-lui ce que je lui dois !
>>> defi trop_paye
{ not victoire:
    Marchand : Ha ! C'est bien ce que je pensais. Au suivant !
    >>> plan jeu
    -> END
}
Le client récupère ses 0,25 écu. Autour de vous, tout le monde s'est arrêté. Le chapeau d'ours glisse... et dessous, il y a un masque.
>>> renommer marchand Brouilleur
Brouilleur : Tch ! Encore toi ! J'avais presque vidé toutes les bourses de la place !
>>> combat marchand
{ not victoire:
    Brouilleur : Hé hé. Personne ne me croit quand je mens... sauf toi !
    >>> soigner
    Le Crieur t'aide à te relever. Le Brouilleur, lui, a déjà remis son chapeau.
    >>> renommer marchand Marchand
    >>> plan jeu
    -> END
}
~ etape = 12
Brouilleur : Ça ne change rien ! Le Faussaire sait toujours tout. Il saura que tu arrives !
>>> fuir marchand 2.6 -6.2
Il renverse un panier et disparaît derrière les maisons.
>>> soigner
Crieur : Oyez, oyez ! Le tricheur est parti ! Et... écoutez ! Les portes de l'arène !
>>> plan arene
Les lourdes portes s'ouvrent. À l'intérieur, quelque chose grince, comme une très vieille roue.
Une voix, au fond : Entre. La porte est ouverte. Essuie tes pieds.
>>> plan jeu
>>> objectif arene
-> END

=== gaspard ===
// La boutique : la vraie bourse de l'élève. On peut y revenir autant que l'on veut.
{ not gaspard_vu:
    ~ gaspard_vu = true
    Gaspard : Approche, approche ! Gaspard, marchand voyageur. Potions, Liens, tout pour la route !
    Gaspard : Mes prix à moi, le Brouilleur ne les a pas changés. Je dors dans ma charrette, dessus.
    Gaspard : Et j'ai une règle. Trois fois le compte juste, et je t'offre une potion.
- else:
    { etape >= 13:
        Gaspard : Un Emblème ! Pour les vrais voyageurs, j'ai sorti les Super Potions.
    - else:
        Gaspard : Te revoilà ! Qu'est-ce qu'il te faut ?
    }
}
>>> acheter boutique
Gaspard : { victoire: Bonne route, {prenom} ! | Reviens quand tu veux. Je ne bouge pas. }
-> END

=== porte ===
~ porte_vue = true
>>> plan arene
Un mot est cloué sur la porte : « Arène fermée. Je n'ouvrirai que lorsque tous les comptes du marché seront justes. — Anselme »
>>> plan jeu
-> END

=== route2 ===
{ etape < 13:
    Une charrette cassée barre la Route 2. Le charron a laissé un mot : « Je reviens bientôt avec une roue neuve. »
    >>> reculer 18.3 1.1
}
-> END

=== salle_poids ===
~ salle_vue = true
>>> plan salle
Au milieu de la salle, une balance plus haute qu'une maison. Ses deux plateaux pendent dans le vide, bien trop haut pour toi.
Sur les bancs, tout le marché est venu voir. Un vieil homme t'attend sous la balance.
>>> plan jeu
-> END

=== salle_vide ===
~ salle_vide_vue = true
La salle est vide. Anselme est parti sur l'île, pour le tournoi. Il a laissé un mot sur la balance : « Ne touchez à rien. Surtout pas aux cuillères. »
-> END

=== machine_grain ===
>>> plan machine
La machine à grain d'Anselme : trois grandes roues, une étagère, et beaucoup de poussière dorée.
>>> proposer roues
{ not accepte:
    >>> plan jeu
    >>> reculer -6.9 2.6
    -> END
}
>>> defi roues
{ not victoire:
    >>> plan jeu
    >>> reculer -6.9 2.6
    -> END
}
~ contrepoids = true
>>> plan plateaux
Les trois contrepoids glissent le long des chaînes. Très lentement, les deux plateaux descendent, et touchent le sol sans un bruit.
Anselme : Voilà. Viens me voir, {prenom}. Il y a une place pour toi sur le plateau de gauche.
>>> plan jeu
>>> objectif duel_anselme
-> END

=== anselme ===
{ etape >= 13:
    Anselme : L'Emblème te va bien. La charrette est réparée : la Route 2 est ouverte, à l'est.
    Anselme : Repose tes Familiers. Et reviens me voir quand tu veux.
    >>> soigner
    -> END
}
{ not anselme_vu:
    ~ anselme_vu = true
    >>> plan arene
    Anselme : 2,25 écus, et pas 2,50. Bien compté, {prenom}. Je suis Anselme, le maître de cette arène.
    Tu ne te souviens pas de lui avoir dit ton prénom.
    Anselme : Ici, on se bat sur la grande balance. Un Familier sur chaque plateau. Mais tu vois, ils sont restés là-haut.
    Anselme : Pour les faire descendre, il faut trois contrepoids. Le tricheur a mélangé tous mes sacs de grain. Il faut les refaire, et ma vue baisse.
    >>> plan machine
    Anselme : La machine est là, contre le mur. Verse exactement ce que dit l'ardoise. Une cuillère de trop, et rien ne bouge.
    >>> plan jeu
    >>> objectif roues
    -> END
}
{ not contrepoids:
    Anselme : La machine à grain est là-bas, à gauche, contre le mur. Trois contrepoids, et les plateaux descendront.
    >>> objectif roues
    -> END
}
{ not duel_perdu_anselme:
    >>> plan arene
    Anselme : Mes Familiers sont de pierre. Leur Défense a une virgule. Un petit rien, qui change tout.
    Anselme : Et regarde bien la balance pendant le duel. Elle penche du côté de celui qui tient le mieux.
- else:
    >>> plan arene
    Anselme : Tu reviens m'affronter ? Bien. Pense à la virgule. Et aux poids.
}
>>> proposer anselme
{ not accepte:
    Anselme : Prends ton temps. Une balance ne se presse jamais.
    >>> plan jeu
    -> END
}
>>> soigner
>>> combat anselme
{ not victoire:
    ~ duel_perdu_anselme = true
    Anselme : La balance a penché de mon côté. Reprends des forces, et reviens.
    Anselme : Un conseil. La pierre craint la Sève et l'Onde. Si ton équipe n'en a pas, cherche un Glandou dans les hautes herbes de la Route 1.
    >>> soigner
    >>> plan jeu
    -> END
}
~ etape = 13
Anselme : Au centième près... Cela faisait bien longtemps. L'Emblème du Grain est à toi.
>>> geste anselme Interact
>>> donner embleme 1
Anselme : Huit Pierres d'Aube : cinq dans les arènes du pays, trois sur l'île du Sanctuaire. Garde l'œil ouvert, sur la route. On ne sait jamais qui compte, ni pour qui.
>>> soigner
>>> plan jeu
>>> fin grain
>>> objectif route2
-> END

// ---------------------------------------------------------------- LA ROUTE 2

=== collines ===
// La première fois que l'on arrive sur la Route 2.
~ etape = 14
>>> plan collines
Derrière Halle-Grain, les collines sont rousses toute l'année. La route file vers l'est, jusqu'à la montagne.
>>> plan grotte
Tout au bout, il y a une grotte. On dit que l'écho y répète ce qu'on lui dit... mais jamais tout à fait pareil.
>>> plan jeu
>>> objectif pont
-> END

=== ines ===
{ ines_battue:
    Inès : Je m'entraîne ! La prochaine fois, c'est moi qui gagne.
    { etape == 14: Inès : Le pont est cassé, un peu plus loin. Va voir Line, la charpentière. }
    -> END
}
{ not ines_vue:
    ~ ines_vue = true
    Inès : Stop ! Ici, celui qui passe se bat en duel. C'est la règle.
    Inès : Bon, d'accord. C'est MA règle.
- else:
    Inès : Ah, tu reviens ! Prêt{fille:e} pour un duel ?
}
>>> proposer ines
{ not accepte:
    Inès : Pfff. Passe, alors. Mais je t'attends ici !
    -> END
}
>>> combat ines
{ victoire:
    ~ ines_battue = true
    >>> geste ines Hit_A
    Inès : Oh non ! Bon. Tu as le droit de passer. Même deux fois.
- else:
    >>> geste ines Cheer
    Inès : Gagné ! Repose-toi chez Mathis, son feu est juste à côté.
    >>> soigner
}
-> END

=== mathis ===
{ not mathis_vu:
    ~ mathis_vu = true
    Mathis : Bienvenue au camp ! Le feu est à tout le monde. Assieds-toi, tes Familiers ont besoin de souffler.
    >>> soigner
    Mathis : Dans les hautes herbes du coin, il y a des Champouins et des Corbillots. Ils grandissent vite, ces petits-là !
- else:
    Mathis : Encore toi ! Viens te réchauffer.
    >>> soigner
}
{ mathis_battu:
    Mathis : Et merci pour le duel. J'ai encore des étincelles plein les yeux.
    -> END
}
>>> proposer mathis
{ not accepte:
    Mathis : Pas de souci. Le feu ne s'éteint jamais, ici.
    -> END
}
>>> combat mathis
{ victoire:
    ~ mathis_battu = true
    Mathis : Quelle flambée ! Tiens, prends ça. C'est ma recette, elle remonte n'importe qui.
    >>> donner super_potion 1
- else:
    Mathis : Ça chauffe, hein ? Reste un peu près du feu.
}
>>> soigner
-> END

=== line ===
{ etape >= 15:
    Line : Mon pont tient bon ! 9 planches de 40 cm, et pas un trou.
    -> END
}
{ not line_vue:
    ~ line_vue = true
    >>> plan pont
    Line : Halte ! N'avance plus, le pont est cassé. Moi, c'est Line. Je suis charpentière.
    Line : Cette nuit, quelqu'un a retiré les planches, une par une. Il reste un trou de 3,60 m.
    Line : J'ai trois tas de planches, et chaque tas a sa largeur. Si ça tombe juste, le pont tiendra. Sinon, plouf !
- else:
    Line : Le trou fait toujours 3,60 m. On s'y remet ?
}
>>> plan jeu
>>> defi pont
{ not victoire:
    Line : Prends ton temps. La rivière ne va pas se sauver.
    -> END
}
~ etape = 15
Line : Ça ne bouge plus ! Tu as l'œil, toi. Tiens, c'est ta part du travail.
>>> gagner 250
Line : Et fais attention, de l'autre côté. Ce matin, quelqu'un a installé un péage. Il n'y a jamais eu de péage ici !
>>> objectif peage
-> END

=== trou ===
Il manque trop de planches. En bas, l'eau file à toute vitesse.
>>> reculer 28.6 0.1
{ not line_vue: -> line }
-> END

=== elsa ===
{ elsa_battue:
    Elsa : J'ai rempli trois pages de notes ! Regarde bien les plantes, elles racontent tout.
    -> END
}
{ not elsa_vue:
    ~ elsa_vue = true
    Elsa : Chut... Tu vois ce champignon ? Il a bougé. C'est un Champouin !
    Elsa : Je suis botaniste. J'étudie les plantes. Et ceux qui font semblant d'en être.
- else:
    Elsa : Ah, te revoilà. Mon carnet est prêt.
}
>>> proposer elsa
{ not accepte:
    Elsa : Une autre fois, alors. Je ne bouge pas, je compte les pétales.
    -> END
}
>>> combat elsa
{ victoire:
    ~ elsa_battue = true
    Elsa : Magnifique ! Voilà deux Liens ⅓. Ils sont faits pour les Familiers bien fatigués.
    >>> donner tiers 2
- else:
    Elsa : Très intéressant. J'ai tout noté. Tu veux que je les soigne ?
}
>>> soigner
-> END

=== peage ===
{ etape >= 16: -> END }
{ peage_vu: -> encore }
~ peage_vu = true
>>> plan peage
Péagiste : Halte ! Péage obligatoire. Le tarif, c'est un quart de ta bourse. Pas un sou de moins !
Gaspard : Ah, {prenom} ! Tu tombes bien. J'ai 6 écus. Il me demande 2,50 écus, et il dit que c'est un quart.
Péagiste : Évidemment que c'est un quart ! C'est écrit sur le panneau !
Gaspard : Moi, je sais rendre la monnaie. Mais les quarts... Tu veux bien vérifier avec mes pièces ?
-> compter
= encore
>>> plan peage
{ part_juste:
    Péagiste : Je t'ai dit de partir ! Il n'y a rien à voir ici !
    -> demasque
}
Péagiste : Alors ? On paye, ou on fait demi-tour ?
-> compter
= compter
>>> defi quart
{ not victoire:
    Péagiste : Ha ha ! Personne ne vérifie jamais les quarts.
    >>> plan jeu
    >>> reculer 44.6 0.7
    -> END
}
~ part_juste = true
Gaspard : 4 parts de 1,50 écu ! Un quart de 6 écus, c'est 1,50 écu. Pas 2,50 !
Péagiste : Je... C'est... Le panneau est neuf, voilà tout !
Gaspard : Et depuis quand il y a un péage, ici ?
-> demasque
= demasque
Son casque glisse. Dessous, il y a un masque que tu connais bien.
>>> renommer peagiste Brouilleur
Brouilleur : Grrr ! D'abord le marché, maintenant le péage ! Tu vas voir ce que ça coûte, de savoir compter !
>>> combat peage
{ not victoire:
    Brouilleur : Un quart, un tiers, une moitié... Quand je les mélange, tout le monde se trompe !
    >>> renommer peagiste Péagiste
    >>> soigner
    Gaspard t'aide à te relever. Il a encore toutes ses pièces dans la main.
    >>> plan jeu
    >>> reculer 44.6 0.7
    -> END
}
~ etape = 16
Brouilleur : Ça suffit ! Le Faussaire est déjà dans la grotte. Et là-bas, même les échos mentent !
>>> fuir peagiste 6 5.7
Gaspard : Mes 6 écus sont sauvés ! Je m'installe ici. Si tu manques de quelque chose, viens me voir.
>>> soigner
>>> plan jeu
>>> objectif grotte
-> END

=== grotte ===
{ grotte_vue:
    { etape == 16:
        ~ etape = 17
        >>> objectif echos
    }
    -> END
}
{ etape < 16: -> END }
~ grotte_vue = true
>>> plan grotte
Un souffle froid sort de la montagne. Tu lèves ta lanterne.
Tu appelles : « Il y a quelqu'un ? »
« ... quelqu'un ? » répond l'écho. Puis, tout bas : « ... il y a... {prenom}... »
Ton Familier recule d'un pas. Toi, tu n'as jamais dit ton prénom.
~ etape = 17
>>> plan jeu
>>> fin grotte
>>> objectif echos
-> END

// ---------------------------------------------------------------- LA GROTTE DES ÉCHOS

=== echos ===
// Les premiers pas dans la grotte.
{ echos_vus: -> END }
~ echos_vus = true
>>> plan entree
Des cristaux brillent dans le noir. Ta voix te revient de partout.
Tu dis tout haut : « Je vois 2 chemins. »
L'écho : ... 3 chemins... 3 chemins...
Tu recomptes : un chemin à droite, un chemin au fond. Il y en a bien 2. Ici, même les échos se trompent.
>>> plan mine
À droite, on entend des coups de pioche. Et quelqu'un qui crie.
>>> plan jeu
>>> objectif mine
-> END

=== voix_grotte ===
// Une fois l'histoire finie : deux voix que l'on ne connaît pas encore. C'est l'annonce du jeu de 5e.
{ voix_entendue or etape < 61: -> END }
~ voix_entendue = true
>>> plan entree
Au fond de la grotte, un cristal s'allume. Tu l'avais déjà vu, mais il ne brillait pas comme ça.
Une voix : ... Naël ?... Tu me reçois ?...
Ton Familier penche la tête. Ce n'est pas un écho : tu n'as rien dit.
Une autre voix : ... Je te reçois...
Le cristal s'éteint. Naël ? Tu ne connais personne de ce nom.
>>> plan jeu
-> END

=== garde ===
{ etape != 17: -> END }
{ not garde_vu:
    ~ garde_vu = true
    >>> plan mine
    Brouilleur : Plus vite, vieux barbu ! Vesper veut tous ces cristaux ce soir !
    Bertin : Mais vos comptes sont faux ! À chaque fois, le dernier wagonnet sort des rails !
    Brouilleur : Hein ? Qui est là ? Encore toi ! Le marché, le péage, et maintenant la mine ?
- else:
    Brouilleur : Tu en veux encore ?
}
>>> combat garde
{ not victoire:
    Brouilleur : Ha ha ! Va donc compter les cailloux dehors !
    >>> soigner
    >>> plan jeu
    >>> reculer 8.6 2.6
    -> END
}
~ etape = 18
Brouilleur : Bon, bon ! De toute façon, Vesper a presque fini, tout au fond !
>>> fuir brouilleur -7 -0.4
>>> soigner
>>> objectif wagons
-> bertin

=== bertin ===
{ etape < 18:
    Bertin : Chut ! Il nous surveille !
    -> END
}
{ etape >= 19:
    Bertin : Mes wagonnets sont tous arrivés, pleins à ras bord. Trente ans de métier, et c'est toi qui m'apprends à compter !
    { etape == 19: Bertin : Porte tes cristaux à Lou. Suis le couloir, au nord. }
    -> END
}
>>> plan mine
Bertin : Merci, petit{fille:e} ! Moi, c'est Bertin. Je suis mineur : je creuse la montagne pour trouver des cristaux.
Bertin : Ces cristaux-là gardent la lumière. Le village en a besoin pour ses lampes, et les Brouilleurs voulaient tout prendre.
Bertin : Il faut faire partir les wagonnets. Mais ils doivent être pleins, sinon ils sortent des rails. Tu m'aides ?
>>> plan jeu
>>> defi wagons
{ not victoire:
    Bertin : Souffle un peu. Les cristaux ne vont pas s'envoler.
    -> END
}
~ etape = 19
Bertin : Tous pleins, et tous sur les rails ! Voilà les 5 cristaux qui restent, et ta paye de mineur.
>>> donner cristal 5
>>> gagner 300
Bertin : Au nord, il y a Lou. Elle cherche justement de la lumière. Un mur de cristaux noirs lui barre la route.
>>> objectif miroirs
-> END

=== lou ===
{ etape >= 20:
    Lou : Tu as vu ce rayon ? Pile au bon angle ! Repose-toi un peu avec moi.
    >>> soigner
    -> END
}
{ not lou_vue:
    ~ lou_vue = true
    >>> plan mur
    Lou : Attention où tu marches ! Moi, c'est Lou. Je suis géologue : j'étudie les roches.
    Lou : Et celles-là, je ne les ai jamais vues. Des cristaux d'ombre ! Ils avalent la lumière. Seul un rayon très fort peut les casser.
}
{ etape < 19:
    Lou : Il me faudrait des cristaux de lumière pour ma lampe. Bertin en a, à la mine, tout en bas.
    >>> plan jeu
    -> END
}
Lou : Oh, tu as 5 cristaux de lumière ! Avec ça, ma lampe va percer n'importe quoi.
Lou : Il faut juste lui dire de combien tourner. Cette ouverture, entre le rayon et le cristal, ça s'appelle un angle.
Lou : Et pour la mesurer, voilà mon rapporteur : un demi-cercle, avec des nombres de 0 à 180 tout autour.
>>> plan jeu
>>> defi rayon
{ not victoire:
    Lou : Pas de souci, on reprendra. Les cristaux d'ombre ne bougent que si on les manque.
    -> END
}
~ etape = 20
>>> retirer cristal
>>> plan mur
Le mur d'ombre éclate en mille morceaux. Derrière, un couloir monte vers le cœur de la montagne.
Lou : On l'a fait ! Tiens, prends ça. Quelque chose me dit que tu vas en avoir besoin.
>>> donner super_potion 2
>>> soigner
Une voix : ... trop tard... trop tard...
Lou : Ça, ce n'était pas un écho.
>>> plan jeu
>>> objectif coeur
-> END

=== mur ===
{ etape >= 20: -> END }
Un mur de cristaux noirs. Quand tu lèves ta lanterne, ils avalent sa lumière.
{ not lou_vue: -> lou }
>>> reculer 23.4 19.6
-> END

=== paul ===
{ paul_battu:
    Paul : J'ai crié « Paul est le plus fort ». L'écho a répondu « ... presque... ».
    -> END
}
{ not paul_vu:
    ~ paul_vu = true
    Paul : Chut ! J'écoute l'écho. J'ai crié 12, il a répondu 6. J'ai crié 20, il a répondu 10.
    Paul : Il ne répète pas. Il coupe tout en deux ! Moi, c'est Paul, explorateur.
- else:
    Paul : Re-bonjour ! L'écho dit que tu vas perdre. Mais il se trompe tout le temps.
}
>>> proposer paul
{ not accepte:
    Paul : D'accord. Mais marche doucement, j'écoute.
    -> END
}
>>> combat paul
{ victoire:
    ~ paul_battu = true
    Paul : Bien joué ! Tiens, j'ai trouvé ça au bord du lac. Regarde aussi dans les herbes qui brillent : elles sont habitées.
    >>> donner tiers 2
- else:
    Paul : Et voilà, l'écho avait raison, pour une fois ! Je te les soigne.
}
>>> soigner
-> END

=== coeur ===
{ etape != 20: -> END }
{ not vesper_vue:
    ~ vesper_vue = true
    >>> plan coeur
    Faussaire : Encore un éclat, et le Rempart tombera. Huit Pierres d'Aube, Vesper. Quand je les aurai toutes, plus personne ne saura compter juste.
    Vesper : Maître. Nous ne sommes plus seuls.
    Faussaire : Alors, occupe-t'en.
    >>> fuir faussaire 0 4.4
    Vesper : Tiens. {fille:La petite recrue|Le petit protégé} d'Ysée. Tu en as fait, du chemin, depuis ton village.
    Vesper : Je suis Vesper. Et les curieux, c'est moi qui m'en occupe.
- else:
    Vesper : Tu insistes. J'aime bien.
}
>>> combat vesper
{ not victoire:
    Vesper : Rentre chez toi. C'est un conseil d'amie.
    Lou te tire en arrière, dans le couloir.
    >>> soigner
    >>> plan jeu
    >>> reculer 23.5 20.4
    -> END
}
~ etape = 21
Vesper : Plus coriace que prévu. Mais tu arrives trop tard. À Montrempart, tout est déjà en place.
Vesper : Et le Rempart tombera... de l'intérieur.
>>> fuir vesper 0.4 4.2
Ses pas s'éloignent, puis plus rien. Par terre, il reste une feuille.
>>> donner liste 1
Cinq noms, les cinq villes qui ont une arène. Halle-Grain est barré. Le suivant, entouré en rouge, c'est Montrempart.
>>> soigner
>>> plan jeu
>>> objectif montrempart
>>> fin echos
-> END

=== rempart ===
{ etape != 21: -> END }
-> sentinelle

=== sentinelle ===
{ etape < 22:
    >>> plan porte_sud
    Sentinelle : Halte ! Qui va là ?
    Sentinelle : {prenom}, de Bourg-Aurore ? Avec une lanterne ? On m'a parlé de toi. Et pas en bien.
    Sentinelle : Un conseiller est arrivé la semaine dernière. Il a dit au capitaine Armand qu'{fille:une fille|un garçon} à la lanterne viendrait voler la Pierre d'Aube.
    Sentinelle : Mais toi, tu n'as pas l'air d'{fille:une voleuse|un voleur}. Tu as l'air d'avoir froid.
    Sentinelle : Entre. Ici, tout se range : par rangs, par piles, par paquets. Va voir le sergent, sur la place. Lui saura quoi faire.
    ~ etape = 22
    >>> plan jeu
    >>> objectif sergent
    -> END
}
{ etape >= 27: -> diligence }
{ sentinelle_battue:
    Sentinelle : Mes Familiers font encore réparer leurs plaques chez Margot. Bien joué !
    -> END
}
{ etape < 24:
    Sentinelle : Le sergent est au fond de la place, devant la grille. Suis le chemin.
    -> END
}
Sentinelle : Tu connais les armures, maintenant ? Alors aide-moi à me réchauffer. Un petit duel, au pied du rempart ?
>>> proposer sentinelle
{ not accepte:
    Sentinelle : Dommage. Je vais encore compter les flocons.
    -> END
}
>>> combat sentinelle
{ victoire:
    ~ sentinelle_battue = true
    Sentinelle : Mes orteils te disent merci ! Tiens, prends ça.
    >>> donner super_potion 1
- else:
    Sentinelle : Ça réchauffe ! Je te les soigne, et on recommence quand tu veux.
}
>>> soigner
-> END

=== sergent ===
{ etape < 22:
    Sergent : Je n'ai rien demandé à personne. Vois ça avec la sentinelle.
    -> END
}
{ etape == 22:
    { not sergent_vu:
        ~ sergent_vu = true
        >>> plan place
        Sergent : Un peu de tenue ! Ah... tu n'es pas un soldat. Toi, tu es l'enfant qu'on nous a dit d'arrêter.
        Sergent : Ce conseiller ne me plaît pas. Depuis qu'il est là, le capitaine Armand ne quitte plus le donjon, et mes soldats courent dans tous les sens.
        Sergent : Aide-moi à les remettre en rangs, et je t'ouvre la grille de la cour. Pas un trou, et pas un seul soldat laissé de côté !
    - else:
        Sergent : Alors ? On les range, ces soldats ?
    }
    >>> defi rangs
    { not victoire:
        Sergent : Repos ! Reviens quand tu veux. Eux, ils ne sont pas près de se ranger tout seuls.
        >>> plan jeu
        -> END
    }
    ~ etape = 23
    Sergent : Trois armées avec les mêmes soldats ! Le guetteur est parti en courant prévenir le Faussaire.
    Rémi : Attendez-moi ! Je suis là, sergent !
    Sergent : Soldat Rémi. Toujours en retard. Avec toi, ça fait 37... Par 2, il en reste 1. Par 3, il en reste 1. Par 4, il en reste 1 !
    Sergent : 36 se range de plein de façons, et 37 ne veut jamais. Va m'attendre dans la cour, toi.
    Sergent : Tiens, c'est mérité. J'ai fait lever la grille. Mais avant d'entrer, passe voir Margot, à la forge. Là-bas, tous les Familiers portent une armure.
    >>> gagner 300
    >>> plan jeu
    >>> objectif margot
    -> END
}
{ etape < 27:
    Sergent : La grille est ouverte. Moi, je garde un œil sur ce conseiller.
- else:
    Sergent : Le conseiller, c'était lui. Et on lui a tenu la porte ! Merci, {prenom}. Repos !
}
-> END

=== margot ===
{ etape < 23:
    Margot : Bonjour ! Entre te réchauffer, la forge ne s'éteint jamais. Le sergent te cherche, sur la place.
    -> END
}
{ etape == 23:
    >>> plan forge
    Margot : Ah, c'est toi qui vas te battre dans la cour ? Alors regarde bien mon travail.
    Margot : Ça, c'est une Armure 5. Ses plaques s'ouvrent pour laisser passer 5 dégâts d'un coup. Jamais moins.
    Margot : Si ton coup fait 13 dégâts : 5 passent, et encore 5. Il en reste 3, et ces 3-là sont arrêtés. Ton coup n'a fait que 10.
    Margot : Et si ça tombe pile, 5, 10, 15, 20... il ne reste rien à arrêter. Toutes les plaques sautent, et l'armure se brise !
    Margot : À toi. Contre une Armure 5, tu frappes à 14, ou à 10 ?
    >>> proposer armure
    { accepte:
        Margot : Exact ! Les deux font passer 10. Mais avec 14, il en reste 4. Avec 10, rien ne reste : l'armure se brise.
    - else:
        Margot : 14, c'est plus gros. Mais compte : 5, et encore 5, ça fait 10, et les 4 qui restent sont arrêtés.
        Margot : Avec 10, il passe 10 aussi. Et comme rien ne reste, l'armure se brise ! Voilà pourquoi le plus gros coup n'est pas toujours le meilleur.
    }
    ~ etape = 24
    Margot : Tiens, prends ça pour la route. Rémi t'attend dans la cour. Il s'entraîne toujours tout seul, le pauvre.
    >>> donner potion 2
    >>> soigner
    >>> plan jeu
    >>> objectif remi
    -> END
}
Margot : Viens te mettre au chaud. Je m'occupe de tes Familiers.
>>> soigner
{ etape < 27:
    Margot : Et souviens-toi : cherche le coup qui tombe pile sur le nombre de l'armure. 5, 10, 15...
- else:
    Margot : J'ai trois armures à refaire à cause de toi. Tu es {fille:ma meilleure cliente|mon meilleur client} !
}
-> END

=== remi ===
{ etape < 24:
    Rémi : Tu n'as pas encore vu Margot ? Passe à la forge d'abord, à gauche de la place. Sinon, tu vas frapper pour rien.
    -> END
}
{ etape == 24:
    { not remi_vu:
        ~ remi_vu = true
        >>> plan cour
        Rémi : Salut ! Moi, c'est Rémi. Le 37e. Personne ne veut jamais de moi dans un rang.
        Rémi : La porte du donjon ne s'ouvre qu'à ceux qui savent se battre et compter. Montre-moi d'abord la moitié « se battre » !
    - else:
        Rémi : Encore {fille:prête|prêt} ? Mes Familiers ont fait revisser leurs plaques.
    }
    >>> combat remi
    >>> soigner
    { not victoire:
        Rémi : Moi aussi, au début, je frappais toujours le plus fort possible. Cherche plutôt le coup qui tombe pile.
        >>> plan jeu
        -> END
    }
    ~ etape = 25
    Rémi : Ouah ! Bon. Maintenant, la moitié « compter ». Tu vois les boucliers, sur le mur ? Il faut allumer ceux qui se partagent en paquets de 3.
    Rémi : Trouver ça pour 142, c'est long. Mais j'ai un truc. J'ai le temps de réfléchir, quand on me laisse de côté.
    Rémi : Prends 100 soldats. Fais des paquets de 3 : 33 paquets, et il en reste 1. Prends-en 10 : 3 paquets, et il en reste 1 aussi.
    Rémi : Alors 142, c'est 1 centaine : il reste 1. Puis 4 dizaines : il reste 4. Et 2 soldats tout seuls. 1 + 4 + 2, ça fait 7.
    Rémi : 7, ça ne se partage pas par 3. Donc 142 non plus ! Il suffit d'ajouter les chiffres.
    >>> plan jeu
    >>> objectif boucliers
    -> END
}
{ etape == 25:
    Rémi : Ajoute les chiffres du nombre. 142 : 1 + 4 + 2, ça fait 7. Ça ne se partage pas par 3, donc 142 non plus. La porte est derrière moi !
    -> END
}
{ etape == 26:
    Rémi : Tu as ouvert la porte ! Vas-y. Le capitaine Armand est tout en haut. Ses armures sont les plus belles de Margot.
- else:
    Rémi : Le sergent dit qu'avec toi, on aurait été 38. Et 38, ça se range par 2 !
}
-> END

=== porte_boucliers ===
{ etape < 25:
    { etape == 24: Rémi : Hé ! Par ici, d'abord ! | La porte du donjon est fermée. Six boucliers sont accrochés au mur. }
    >>> reculer 0 21.4
    -> END
}
{ etape > 25: -> END }
{ not porte_nord_vue:
    ~ porte_nord_vue = true
    Rémi : Prends la torche. Et attention : si tu te trompes, tout s'éteint, et les nombres changent. Personne ne passe au hasard !
}
>>> defi boucliers
{ not victoire:
    Rémi : On reviendra. Ajoute les chiffres, tu vas voir, ça marche toujours.
    >>> reculer 0 21.4
    -> END
}
~ etape = 26
La grille du donjon remonte dans un bruit de chaînes.
>>> soigner
>>> objectif armand
-> END

=== terrasse ===
{ etape != 26: -> END }
>>> reculer 0 32.5
{ not armand_vu:
    ~ armand_vu = true
    >>> plan donjon
    Capitaine Armand : Voilà donc l'enfant à la lanterne. Mon conseiller avait raison : tu es {fille:venue|venu} pour la Pierre.
    Capitaine Armand : La voici, la Pierre du Rempart. Personne ne l'a jamais prise. Personne ne m'a jamais battu.
- else:
    >>> plan donjon
    Capitaine Armand : Encore toi ? Tu as du courage. Mais la Pierre ne bougera pas d'ici.
}
>>> combat armand
{ not victoire:
    Capitaine Armand : Va te réchauffer chez Margot. Et reviens quand tu sauras briser une armure.
    >>> soigner
    >>> plan jeu
    >>> reculer 0 24
    -> END
}
~ etape = 27
>>> soigner
Capitaine Armand : Impossible... Tu comptes chaque coup avant de frapper. Un voleur ne prend pas ce temps-là.
Un craquement, derrière vous. La lumière de la Pierre s'éteint.
>>> actualiser
Faussaire : Bravo, capitaine. Bravo, {prenom}. Quel beau duel ! Pendant ce temps, personne ne regardait la Pierre.
Capitaine Armand : Mon conseiller ! C'était... c'était toi !
Faussaire : Vesper l'avait promis : le Rempart tomberait de l'intérieur. Merci pour l'accueil !
~ faussaire_parti = true
>>> fuir faussaire 4.4 1.6
Il ne reste qu'un petit mot, posé sur la neige.
>>> donner mot 1
Capitaine Armand : J'ai fermé ma porte à la bonne personne, et je l'ai ouverte à la mauvaise. Pardonne-moi.
Capitaine Armand : Tu as rangé mes soldats, ouvert ma porte et brisé mes armures. Cet Emblème est à toi.
>>> donner embleme_rempart 1
Capitaine Armand : Après Montrempart, la liste du Faussaire parle de Givrepic, tout au nord. C'est là qu'il ira ensuite.
Capitaine Armand : Prends ce laissez-passer. La diligence de la garnison t'y conduira. Demande à la Sentinelle, à la porte de la ville.
>>> donner laissez_passer 1
>>> plan jeu
>>> objectif givrepic
>>> fin rempart
-> END

=== armand ===
{ etape < 27: -> terrasse }
Capitaine Armand : Le socle est vide, mais mes yeux sont ouverts. Je double la garde : deux fois 36 soldats. Et Rémi.
-> END

=== odile ===
{ not odile_vue:
    ~ odile_vue = true
    Odile : Bienvenue chez Odile ! Des potions bien chaudes, des Liens bien solides. Gaspard, c'est mon cousin.
    Odile : La même règle que lui : trois fois le compte juste, et je t'offre une potion.
- else:
    Odile : Encore {fille:toi, ma grande|toi, mon grand} ! Qu'est-ce qu'il te faut ?
}
>>> acheter etal
Odile : { victoire: Couvre-toi bien, {prenom} ! | Reviens quand tu veux. Moi, je ne crains pas le froid. }
-> END



=== diligence ===
{ not diligence_vue:
    ~ diligence_vue = true
    Sentinelle : Un laissez-passer du capitaine ! Alors c'est toi qui pars pour Givrepic. La diligence attend juste derrière la porte.
    Sentinelle : Couvre-toi. Là-haut, il paraît qu'ils n'ont plus de feu depuis trois nuits. Personne ne sait pourquoi.
- else:
    Sentinelle : Les chevaux sont prêts. Tu montes dans la diligence ?
}
{ not sentinelle_battue:
    >>> proposer sentinelle
    { accepte:
        >>> combat sentinelle
        { victoire:
            ~ sentinelle_battue = true
            Sentinelle : Mes orteils te disent merci ! Tiens, prends ça pour la route.
            >>> donner super_potion 1
        - else:
            Sentinelle : Ça réchauffe ! Je te les soigne, et on recommence quand tu veux.
        }
        >>> soigner
    }
}
{ etape == 27 && not col_brouilleur_battu:
    >>> proposer diligence_col
- else:
    >>> proposer diligence
}
{ not accepte:
    Sentinelle : Prends ton temps. Elle ne partira pas sans toi.
    -> END
}
{ etape == 27 && not col_brouilleur_battu:
    >>> voyager route3 0 -18.6 4
    -> arrivee_col
}
{ etape == 27 && not reve_collines:
    ~ reve_collines = true
    La diligence se balance. Tes yeux se ferment tout seuls...
    >>> reve collines
    Tu marches sur une colline. Devant toi trotte une petite bête dorée. À chacun de ses pas, l'herbe s'allume.
    Derrière elle, très haut, le soleil suit. Comme un gros chien au bout d'une ficelle.
    Elle se retourne. Elle te regarde longtemps. On dirait qu'elle veut te demander quelque chose.
    >>> reve fin
    Un cahot te réveille. Dehors, il neige.
}
>>> voyager givrepic 0 -18.4 0
-> arrivee_givre

=== arrivee_givre ===
{ etape != 27: -> END }
~ etape = 28
>>> plan col_givre
Le chemin s'arrête en haut du col. Devant toi, Givrepic. Pas un bruit. Pas une seule fumée au-dessus des toits.
Tenzin : Hé, là-bas ! Tu arrives bien mal. Au village, plus personne n'a de bois, et plus personne ne se parle.
Tenzin : Va voir Siku, sur la place. C'est la plus ancienne. Si quelqu'un peut t'expliquer, c'est elle.
Tenzin : Et méfie-toi des Familiers des hautes herbes. Ici, ils se couvrent de givre !
>>> plan jeu
>>> objectif siku
-> END

=== tenzin ===
{ etape < 28: -> arrivee_givre }
{ tenzin_battu:
    { not jeu_luge_vu:
        Tenzin : J'ai gravi quatorze montagnes. Aucune ne m'a fait transpirer comme toi !
        Tenzin : Bon, plus de duel. Une course ! Nanouk me prête sa luge, et j'ai planté des portes sur toute la pente.
    - else:
        { shuffle:
            - Tenzin : La neige est parfaite. Enfin, elle est froide. C'est pareil.
            - Tenzin : J'ai retassé la piste avec mes pieds. Ils sont gelés. Profites-en !
            - Tenzin : Nanouk dit que son record est imbattable. Il ne l'a jamais dit à personne d'autre.
        }
    }
    >>> proposer descente
    { not accepte:
        Tenzin : Pas de souci. La pente ne va pas s'aplatir.
        -> END
    }
    ~ jeu_luge_vu = true
    >>> defi luge
    Tenzin : Tu remontes déjà ? Moi, je mets une heure à grimper tout ça !
    -> END
}
Tenzin : Je m'entraîne avec mes Familiers pour ne pas geler sur place. Un duel, avant de monter au village ?
>>> proposer tenzin
{ not accepte:
    Tenzin : Je suis là si tu changes d'avis. Je saute sur un pied, puis sur l'autre.
    -> END
}
>>> combat tenzin
{ victoire:
    ~ tenzin_battu = true
    Tenzin : Ouf ! Je ne sens plus mes bras, mais je sens de nouveau mes pieds. Tiens, un Lien d'alpiniste.
    >>> donner tiers 1
- else:
    Tenzin : Le givre fond un peu à chaque coup. Commence par une petite attaque, et garde la plus forte pour la fin !
}
>>> soigner
-> END

=== siku ===
{ etape < 28:
    Siku : Approche, petite flamme. On voit rarement du monde, par ici.
    -> END
}
{ etape == 28 && not (nanouk_vu || aput_vu || ivalu_vue):
    >>> plan place_givre
    Siku : Une lanterne ! Ça fait trois nuits que je n'avais pas vu une flamme. Viens plus près, que je me réchauffe les yeux.
    Siku : Je suis Siku, la plus ancienne du village. Ici, il fait froid neuf mois sur douze. Sans bois, Givrepic s'éteint.
    Siku : Et le bois a disparu. Tout le bois, en une nuit. Chaque famille croit que c'est une autre qui l'a pris.
    Siku : Alors ils se crient dessus d'une maison à l'autre. Moi, je suis trop vieille pour crier. Toi, tu peux écouter.
    Siku : Va parler aux trois familles : Nanouk dans la maison bleue, Aput dans la rouge, Ivalu dans la verte. Quelqu'un a forcément vu quelque chose.
    >>> plan jeu
    >>> objectif famille_nanouk
    -> END
}
{ etape == 28:
    Siku : Tu n'as pas encore écouté tout le monde. {not nanouk_vu:Nanouk est devant la maison bleue.} {not aput_vu:Aput est devant la maison rouge.} {not ivalu_vue:Ivalu est devant la maison verte.}
    -> END
}
{ etape == 29:
    Siku : Une luge, des bottes de ville, de la fumée dans les sapins du sud... Ce n'est donc aucun d'entre nous ! Va voir là-bas. Et sois {fille:prudente|prudent}.
    -> END
}
{ etape == 30: -> partage_bois }
>>> soigner
{ etape == 31:
    Siku : Mets tes Familiers près du feu, ils ont les pattes gelées. La porte du palais est ouverte, au nord. Iris est la championne : c'est elle qui garde la Pierre.
    -> END
}
{ etape < 34:
    Siku : Repose-toi près du feu, petite flamme. Et retourne voir là-haut quand tu seras {fille:prête|prêt}.
- else:
    Siku : Regarde-les : ils ont mis leurs trois tables bout à bout pour souper ensemble. Le bois, ça chauffe deux fois.
}
-> END

=== nanouk ===
{ etape < 28:
    Nanouk : Hmf.
    -> END
}
{ etape == 28 && not nanouk_vu:
    ~ nanouk_vu = true
    Nanouk : C'est Aput ! Ils sont huit, dans cette maison. Ils brûlent plus de bois que tout le monde.
    Nanouk : La preuve ? La nuit du vol, j'ai entendu une luge. Une grosse, bien chargée. Elle descendait vers le sud.
    Nanouk : ... Vers le sud. Et la maison d'Aput est à l'est. C'est vrai que c'est bizarre.
    -> indices
}
{ etape < 31:
    Nanouk : Je ne parle plus à personne. Sauf à toi. Et encore, pas longtemps.
- else:
    Nanouk : J'ai dit pardon à Aput. Il m'a serré dans ses bras. Je préférais quand on ne se parlait pas... Non, je plaisante.
}
-> END

=== aput ===
{ etape < 28:
    Aput : Pas le temps, pas le temps, les petits ont froid !
    -> END
}
{ etape == 28 && not aput_vu:
    ~ aput_vu = true
    Aput : C'est Ivalu ! Avec son four à pain, il lui en faut, du bois. J'ai six enfants qui dorment avec leurs moufles, moi !
    Aput : Et il y avait des traces, devant la réserve. Des traces de bottes avec un talon. Des bottes de ville.
    Aput : ... Ivalu n'a que des chaussons fourrés. Personne n'a de bottes à talon, ici.
    -> indices
}
{ etape < 31:
    Aput : Demain, sans bois, je brûle la table. Après-demain, les chaises.
- else:
    Aput : Les petits ont retrouvé leurs doigts ! Le problème, c'est qu'ils s'en servent.
}
-> END

=== ivalu ===
{ etape < 28:
    Ivalu : Plus de feu, plus de pain. Désolée.
    -> END
}
{ etape == 28 && not ivalu_vue:
    ~ ivalu_vue = true
    Ivalu : C'est Nanouk ! Il ne dit jamais bonjour. Quand on ne dit jamais bonjour, c'est qu'on cache quelque chose.
    Ivalu : Ce matin, en ouvrant ma porte, j'ai senti de la fumée. Moi, le feu, je le sens de loin. Ça venait des sapins, au sud, près de la vieille cabane.
    Ivalu : ... Mais Nanouk n'avait pas bougé de chez lui. Je le voyais bouder par la fenêtre.
    -> indices
}
{ etape < 31:
    Ivalu : Le four est aussi froid que mes pieds. Je n'aurais jamais cru dire ça un jour.
    -> END
}
{ not ivalu_pain:
    ~ ivalu_pain = true
    Ivalu : Le premier pain chaud est pour toi, comme promis ! Il requinque même les Familiers.
    >>> donner super_potion 2
- else:
    Ivalu : Tu sens cette odeur ? Trois cinquièmes de bois, et cinq cinquièmes de bonheur !
}
-> END

=== indices ===
{ nanouk_vu && aput_vu && ivalu_vue:
    ~ etape = 29
    Une luge qui part vers le sud. Des bottes de ville. De la fumée dans les sapins, près de la vieille cabane.
    Aucune des trois familles n'a pris le bois. Quelqu'un d'autre est caché là-bas.
    >>> objectif camp
    -> END
}
{ not nanouk_vu:
    >>> objectif famille_nanouk
    -> END
}
{ not aput_vu:
    >>> objectif famille_aput
    -> END
}
>>> objectif famille_ivalu
-> END

=== brouilleur_bois ===
{ etape != 29: -> END }
{ not brouilleur_givre_vu:
    ~ brouilleur_givre_vu = true
    >>> plan camp
    Brouilleur : Mmh, bien au chaud... Hé ! Qui t'a dit de venir ici ?
    Brouilleur : Trois familles qui se disputent, et personne ne surveille le palais. C'est le plan du chef. Il est beau, le plan, non ?
    Brouilleur : Alors tu ne vas pas tout gâcher avec ta petite lanterne !
- else:
    >>> plan camp
    Brouilleur : Encore toi ? J'allais juste remettre une bûche !
}
>>> combat brouilleur_givre
{ not victoire:
    Brouilleur : Va donc grelotter avec les autres !
    >>> plan jeu
    >>> reculer 0.4 -5.6
    >>> soigner
    -> END
}
~ etape = 30
Brouilleur : D'accord, d'accord ! Gardez-le, votre bois ! De toute façon, il pique les doigts.
>>> fuir brouilleur_bois 3.4 -2.2
Il a laissé tomber un papier dans la neige.
>>> donner mot_bois 1
« Volez le bois et cachez-le sous la neige. Quand ils se disputeront, plus personne ne regardera la Pierre. — F. »
Tu grattes la neige près de la cabane. Dessous, il y a des bûches. Tout le bois du village !
>>> actualiser
Nanouk, Aput et Ivalu arrivent en courant avec leurs luges. Ils se regardent. Personne ne crie plus.
>>> soigner
>>> plan jeu
>>> objectif partage
-> END

=== partage_bois ===
>>> plan place_givre
Siku : Tout le bois est revenu sur la place ! Mais écoute-les : « À moi la moitié ! », « Non, à moi ! ». Ils vont recommencer.
Siku : Autrefois, on partageait avec des fractions. Une fraction, c'est juste une façon de dire quelle part on prend.
Siku : Un quart, c'est écrit 1 sur 4. On fait 4 tas pareils avec tout le bois, et on en prend 1.
Siku : Nanouk vit seul avec son chien : un quart du premier chargement lui suffit. Tu veux bien charger les luges ?
>>> defi buches
{ not victoire:
    Siku : Souffle un peu. Je garde le bois à l'œil. Et les trois autres aussi.
    >>> plan jeu
    -> END
}
~ etape = 31
>>> actualiser
Une allumette, puis une autre. Les cheminées fument. Au milieu de la place, le grand feu de Givrepic se rallume.
>>> plan porte_glace
La chaleur monte jusqu'au palais. Devant l'arche, la glace goutte, craque... et la porte s'ouvre.
Siku : Trois nuits sans feu, et la porte avait gelé ! Iris est là-haut, avec la Pierre du Givre. Le Faussaire la veut : préviens-la !
Siku : Et tiens. Chaque famille a voulu te donner quelque chose.
>>> gagner 400
>>> soigner
>>> plan jeu
>>> objectif garde_givre
-> END

=== garde_givre ===
{ etape < 31: -> END }
{ etape == 31:
    { not garde_givre_vu:
        ~ garde_givre_vu = true
        >>> plan cour_givre
        Garde de Givre : Halte ! Oh, de la visite ! Ça fait si longtemps que j'ai de la glace entre les oreilles.
        Garde de Givre : Personne ne monte chez Iris sans se mesurer à moi. C'est la règle. Et puis, je m'ennuie.
        Garde de Givre : Mes Familiers sont couverts de givre. Le givre garde pour lui une part de chaque coup. D'abord un dégât sur 2 !
        Garde de Givre : Mais plus on tape dessus, plus il fond. Allez, montre-moi !
    - else:
        Garde de Givre : Je t'attendais. J'ai fait regeler tout le monde.
    }
    >>> combat garde_givre
    >>> soigner
    { not victoire:
        Garde de Givre : Une petite attaque pour faire fondre le givre, et la grosse ensuite. Je dis ça, je ne dis rien.
        >>> plan jeu
        -> END
    }
    ~ etape = 32
    Garde de Givre : Splash ! Me voilà en flaque. Bon. L'escalier du palais a fondu l'été dernier. Il faut le faire repousser.
    Garde de Givre : Approche-toi du mur, au fond de la cour. Je vais te donner des graines.
    >>> plan jeu
    >>> objectif mur_givre
    -> END
}
{ etape == 32:
    Garde de Givre : Le mur est derrière moi. Une graine, un trou, une marche !
    -> END
}
{ etape == 33:
    Garde de Givre : Quel bel escalier ! Monte. Iris est tout en haut, et elle déteste attendre.
- else:
    Garde de Givre : Une voleuse est passée devant moi, et je n'ai rien vu. J'ai cru que c'était un courant d'air !
}
-> END

=== mur_givre ===
{ etape != 32: -> END }
{ not mur_vu:
    ~ mur_vu = true
    Garde de Givre : Voilà des graines de givre. Tu en plantes une, et une marche de glace pousse. La fraction gravée dessus dit jusqu'où elle monte.
    Garde de Givre : Un demi, 1 sur 2, ça monte à la moitié du mur. Un tiers, 1 sur 3 : on coupe le mur en 3 parts pareilles, et ça monte d'une part.
    Garde de Givre : Ton Familier grimpera de marche en marche. Mais il ne sait que monter ! Alors, de la plus petite à la plus grande.
}
>>> defi marches
{ not victoire:
    Garde de Givre : Les graines ne fondent pas. Reviens quand tu veux !
    >>> reculer 0 23.4
    -> END
}
~ etape = 33
>>> actualiser
Garde de Givre : Magnifique ! Cet escalier-là, je vais le lustrer tous les matins.
>>> soigner
>>> objectif iris
-> END

=== iris ===
{ etape < 33: -> END }
{ etape > 33:
    Iris : La Pierre est toujours là. Je l'ai recomptée ce matin : une. Va vite à Mirelac, {prenom} !
    -> END
}
>>> plan palais
{ not iris_vue:
    ~ iris_vue = true
    Iris : Alors c'est toi qui as rallumé le feu. J'ai vu la fumée d'ici. Trois maisons, trois fumées. C'était beau.
    Iris : Je suis Iris, championne de Givrepic. Le Faussaire veut ma Pierre ? Il faudra d'abord battre Cornegel. Et toi aussi !
    Iris : Si tu me bats, je saurai que tu peux l'arrêter. Montre-moi comment tu fais fondre la glace.
- else:
    Iris : Te revoilà ! Cornegel commençait à s'endormir. Et quand il dort, il ronfle de la neige.
}
>>> combat iris
{ not victoire:
    Iris : Tu frappes fort, mais trop tôt. Quand le givre a fondu, là, tu peux y aller.
    >>> soigner
    >>> plan jeu
    >>> reculer 0 27
    -> END
}
~ etape = 34
>>> soigner
Iris : Cornegel, debout ! ... Bravo. Personne ne l'avait couché depuis quatre hivers. Cet Emblème est à toi.
>>> donner embleme_givre 1
~ renforts_givre = true
>>> actualiser
Vesper : Quel joli duel. Et quelle championne fatiguée... C'est exactement ce que j'attendais.
Iris : Vesper ! Éloigne-toi de la Pierre !
Malo : Pas cette fois ! J'ai couru depuis Bourg-Aurore, et je suis de très mauvaise humeur !
Vesper : Deux enfants, une championne et un dinosaure. Bon. Je sais compter, moi aussi.
Vesper : Mais vous n'aurez pas la carte !
Elle jette un rouleau de papier dans la flamme d'une lanterne.
>>> fuir vesper_givre 4.2 0.1
Iris : Cornegel, souffle !
La flamme gèle d'un coup. La carte est sauvée... à moitié.
>>> donner carte_brulee 1
Malo : Regarde, il reste un nom. Mirelac, la ville au bord du lac. Et une phrase : « Là-bas, tout a un double. »
Malo : Tu te rends compte ? C'est la première Pierre qu'il n'a pas réussi à prendre !
Iris : Attends, il y a autre chose. Une lettre du Conseil est arrivée ce matin. Le Tournoi de l'Aube aura lieu plus tôt que prévu.
Iris : « À la demande de Maître Anselme », c'est écrit. Lui qui recompte tout trois fois, pourquoi serait-il pressé ?
Malo : Anselme ? Bizarre... Je file prévenir Ysée. Toi, va à Mirelac !
>>> partir malo_givre 0 26
~ renforts_givre = false
>>> plan jeu
>>> actualiser
>>> objectif mirelac
>>> fin givre
-> END

=== nanouk_luge ===
// La luge de Nanouk : elle relie Givrepic et Mirelac, dans les deux sens.
{ etape == 34 && foret_vue:
    Nanouk : Tu retournes dans la forêt ? Je te dépose au bord. La mousse, c'est non.
}
{ etape == 34 && not foret_vue:
    Nanouk : Iris m'a dit pour Mirelac. C'est en bas, après la forêt. Je t'emmène.
    Nanouk : ... Je ne fais pas ça pour tout le monde.
}
{ etape != 34:
    Nanouk : Encore Mirelac ? Bon. Monte. Tiens-toi à la barre, pas à moi.
}
{ etape == 34:
    >>> proposer luge_foret
- else:
    >>> proposer luge
}
{ not accepte:
    Nanouk : D'accord. Je reste là. J'aime bien rester là.
    -> END
}
{ etape == 34:
    >>> voyager route4 2 -18.2 4
    -> arrivee_foret
}
>>> voyager mirelac 0 -17.6 0
-> END

=== nanouk_mirelac ===
Nanouk : Trop chaud, ici. Trop de fleurs. On remonte à Givrepic ?
>>> proposer retour_givre
{ not accepte:
    Nanouk : Alors je t'attends. À l'ombre.
    -> END
}
>>> voyager givrepic 0 -16.4 0
-> END

=== arrivee_mirelac ===
{ etape != 34: -> END }
~ etape = 35
>>> plan arrivee_lac
Les derniers arbres s'écartent, et il fait jour d'un seul coup. Plus bas, des toits, des cerisiers en fleur, et un lac aussi lisse qu'une vitre.
Nanouk : Tu en as mis, du temps. Moi, j'ai glissé. Voilà Mirelac. Tout ce qui est en haut, tu le vois aussi en bas, dans l'eau. Ça me donne mal au cœur.
Nanouk : Il y a du monde devant la verrerie, au nord-ouest. Ça parle fort. Moi, je garde la luge.
>>> plan jeu
>>> objectif tim
-> END

=== tim ===
{ etape < 35: -> END }
{ etape == 35 && not tim_vu:
    ~ tim_vu = true
    >>> plan verrerie
    Tim : Tu n'as pas vu un grand monsieur chauve, avec une barbe blanche et des brûlures plein les manches ? C'est mon maître !
    Tim : Sorel est maître verrier. Il fait fondre du sable dans un four, et ça devient du verre. Le plus beau verre du pays !
    Tim : Il a disparu depuis trois jours. Avant, des hommes masqués venaient la nuit. Ils repartaient avec des caisses, et les caisses faisaient « cling ».
    Tim : Ils ont aussi éteint le pont de lumière. Alba, notre championne, est coincée sur l'île, avec la Pierre des Reflets !
    Tim : Nérine, la pêcheuse, est la dernière à avoir vu Sorel. Elle est au bout du quai. Vas-y, toi, s'il te plaît. Moi, elle me donne toujours du poisson.
    >>> plan jeu
    >>> objectif nerine
    -> END
}
{ etape < 38:
    Tim : {etape == 35:Nérine est au bout du quai, au nord de la place.|La place des Repères est juste au milieu de la ville. Sorel m'a appris à compter dessus.}
    -> END
}
{ etape == 38:
    Tim : Il est revenu ! Il m'a déjà dit que mon établi était mal rangé. Je suis tellement content !
- else:
    Tim : Aujourd'hui, j'ai taillé mon premier triangle. Les trois coins font bien un demi-tour. J'ai vérifié quatre fois.
}
-> END

=== nerine ===
{ etape < 35 || (etape == 35 && not tim_vu):
    Nérine : Chut. Tu fais peur aux poissons.
    -> END
}
{ etape == 35:
    { not nerine_vue:
        ~ nerine_vue = true
        >>> plan quai
        Nérine : Sorel ? Je l'ai vu passer entre deux hommes masqués. Il a trébuché exprès, juste à côté de mon seau.
        Nérine : Et voilà ce que j'ai trouvé sous mes poissons. Un billet. Mais c'est écrit n'importe comment ! Regarde.
        Tu tournes le papier dans tous les sens. Les lettres sont à l'envers, comme dans un miroir.
        Nérine : Un miroir... Dis, ce n'est pas ça qui manque, ici. Approche-le de l'eau, pour voir ?
    - else:
        Nérine : Tu veux essayer encore avec le billet ? L'eau n'a pas bougé.
    }
    >>> defi billet
    { not victoire:
        Nérine : Ne le mouille pas trop. Reviens quand tu veux.
        >>> plan jeu
        -> END
    }
    ~ etape = 36
    >>> donner billet_sorel 1
    >>> actualiser
    >>> plan place_reperes
    Nérine : La place des Repères ! Chaque dalle a une adresse, avec deux nombres.
    Nérine : On part du coin, près de la fontaine. Le premier nombre, c'est vers la droite. Le deuxième, c'est vers le haut. Toujours dans cet ordre !
    Nérine : Par exemple, la dalle (3 ; 1) : 3 vers la droite, 1 vers le haut. Les numéros sont gravés au bord.
    >>> plan jeu
    >>> objectif dalle1
    -> END
}
{ etape < 38:
    Nérine : Premier nombre : vers la droite. Deuxième nombre : vers le haut. La place est juste derrière toi.
    -> END
}
{ etape == 38: -> pont_lumiere }
{ etape >= 41: -> nerine_barque }
>>> soigner
Nérine : Tes Familiers ont bu l'eau du lac, ils sont tout neufs. Le pont tient bon, vas-y.
-> END

=== dalle ===
// L'élève soulève la dalle où il se trouve. dalle_x et dalle_y : son adresse.
{ etape != 36: -> END }
{ dalles_vues == 0 && dalle_x == 5 && dalle_y == 2:
    ~ dalles_vues = 1
    Dalle (5 ; 2). Elle bouge ! Dessous, Sorel a gravé deux nombres : (2 ; 4).
    ~ brouilleur_la = true
    >>> actualiser
    -> brouilleur_place
}
{ dalles_vues == 1 && not brouilleur_place_battu && dalle_x == 2 && dalle_y == 4: -> brouilleur_place }
{ dalles_vues == 1 && dalle_x == 2 && dalle_y == 4:
    ~ dalles_vues = 2
    Dalle (2 ; 4). Dessous, une phrase : « Au-dessus de la première dalle. À la même hauteur que celle-ci. »
    La première dalle était (5 ; 2). Celle-ci est (2 ; 4). Il faut trouver l'adresse de la troisième.
    >>> objectif dalle3
    -> END
}
{ dalles_vues == 2 && dalle_x == 5 && dalle_y == 4:
    ~ etape = 37
    Dalle (5 ; 4). Elle pivote toute seule ! Dessous, il y a une trappe en bois. Et une voix...
    Sorel : Il y a quelqu'un ? Je suis en bas ! Doucement sur les marches, j'ai posé du verre partout !
    >>> actualiser
    >>> objectif trappe
    -> END
}
{ dalles_vues > 0 && dalle_x == 5 && dalle_y == 2:
    Tu as déjà soulevé cette dalle, la (5 ; 2). Dessous, Sorel a gravé (2 ; 4).
    -> END
}
{ dalles_vues == 2 && dalle_x == 2 && dalle_y == 4:
    Celle-ci, c'est la (2 ; 4). « Au-dessus de la première dalle. À la même hauteur que celle-ci. »
    -> END
}
Tu es sur la dalle ({dalle_x} ; {dalle_y}). Rien dessous, sauf un ver de terre très surpris.
{ (dalles_vues == 0 && dalle_x == 2 && dalle_y == 5) || (dalles_vues == 1 && dalle_x == 4 && dalle_y == 2):
    Ce sont les bons nombres, mais dans l'autre ordre. D'abord vers la droite, ensuite vers le haut.
    -> END
}
~ essais_dalle = essais_dalle + 1
{ essais_dalle % 2 == 0:
    { dalles_vues == 2:
        Au-dessus d'une dalle, on garde son premier nombre. À la même hauteur qu'une dalle, on garde son deuxième nombre.
    - else:
        Pars du coin, près de la fontaine : le 0. Le premier nombre dit combien de dalles vers la droite, le deuxième combien vers le haut.
    }
}
-> END

=== brouilleur_place ===
{ etape != 36 || brouilleur_place_battu: -> END }
>>> plan jeu
{ not brouilleur_place_vu:
    ~ brouilleur_place_vu = true
    Brouilleur : Pas touche ! Cette place, c'est moi qui la surveille !
    Brouilleur : J'avais dit au chef : cachez le vieux sous une dalle, il y en a quarante-huit, personne ne trouvera jamais !
    Brouilleur : ... J'ai dit « sous une dalle » tout haut, là ?
- else:
    Brouilleur : Tu ne soulèveras plus rien ! Même pas un caillou !
}
>>> combat brouilleur_place
{ not victoire:
    Brouilleur : Et voilà ! Circulez, il n'y a rien à voir. Surtout pas sous les dalles.
    >>> soigner
    >>> reculer 0 -11
    -> END
}
~ brouilleur_place_battu = true
Brouilleur : Bon. Quarante-huit dalles, ça fait beaucoup à surveiller, aussi. Je démissionne ! Jusqu'à demain.
>>> fuir brouilleur_place 4 -5
~ brouilleur_la = false
>>> soigner
Sous la dalle (5 ; 2), il y avait une autre adresse : (2 ; 4).
>>> objectif dalle2
-> END

=== trappe ===
{ etape != 37: -> END }
{ not trappe_vue:
    ~ trappe_vue = true
    En bas de l'échelle, une porte. Au-dessus, une fenêtre en demi-lune, sans vitre. De l'autre côté, une barbe blanche.
    Sorel : Une lanterne ! Je suis Sorel. Ils m'ont enfermé dans ma propre cave. Mais ils ne connaissent pas ma porte !
    Sorel : C'est une porte de maître verrier. Elle s'ouvre quand sa demi-lune est remplie de verre. Sans un trou !
    Sorel : Il me reste des triangles. Prends-en un, détache ses trois coins, et pose-les l'un contre l'autre. Tu vas voir quelque chose de très joli.
- else:
    Sorel : Te revoilà ! La demi-lune t'attend. Et moi aussi, un peu.
}
>>> defi vitrail
{ not victoire:
    Sorel : Prends ton temps. Ça fait trois jours que je suis là, je ne suis plus à cinq minutes.
    >>> reculer 0.6 -2.2
    -> END
}
~ etape = 38
>>> actualiser
>>> plan place_sorel
Sorel : De l'air ! Du soleil ! Trois jours sans voir une seule couleur, pour un verrier, c'est long. Merci, {prenom}.
Sorel : Ils m'ont forcé à tailler des Pierres d'Aube. En verre ! Huit copies parfaites. On jurerait des vraies.
Tim : Alors c'était ça, les caisses qui font « cling » ?
Sorel : Oui. Mais le verre est plus léger que la pierre. Celui qui en prend une dans sa main sent tout de suite que c'est une fausse.
Sorel : Le bon de commande était signé « F. ». Et les caisses partaient en bateau, pour Port-Sablier.
Sorel : Va voir Alba, sur l'île ! Il faut vérifier sa Pierre. Pour rallumer le pont, demande à Nérine.
>>> soigner
>>> plan jeu
>>> objectif pont_lumiere
-> END

=== sorel ===
{ etape < 38: -> END }
{ etape == 38:
    Sorel : Le pont de lumière s'allume quand la lumière passe pile entre les deux tours. Nérine connaît le lac par cœur : va la voir au bout du quai.
    -> END
}
{ etape < 41:
    Sorel : Le pont ! Il est magnifique ! C'est moi qui l'ai fabriqué. Enfin, c'est toi qui l'as rallumé. Disons : nous.
- else:
    Sorel : Une fausse dans le coffre d'Alba... Taillée de mes propres mains. J'aurais dû en rater une exprès.
}
-> END

=== pont_lumiere ===
{ not pont_vu:
    ~ pont_vu = true
    >>> plan tours
    Nérine : Le pont de l'île ? C'est de la lumière qui durcit. Il s'allume quand elle passe pile entre les deux tours.
    Nérine : Pile entre les deux, ça veut dire : pas plus près de l'une que de l'autre. On va s'entraîner avec mes barques.
    Nérine : Une corde pour chaque barque, et ma lanterne au bout des deux cordes. Quand les deux cordes ont la même longueur, elle prend feu.
- else:
    Nérine : Les barques sont prêtes, les cordes aussi. On y retourne ?
}
>>> defi lanternes
{ not victoire:
    Nérine : Le vent tourne. On réessaiera tout à l'heure.
    >>> plan jeu
    -> END
}
~ etape = 39
>>> actualiser
>>> plan tours
Une ligne de lumière traverse le lac, pile entre les deux tours. Elle s'élargit, elle durcit. Le pont de Mirelac est rallumé !
Nérine : Tu marches dessus sans peur, hein. Il a tenu le poids de Sorel après le banquet du printemps.
>>> soigner
>>> plan jeu
>>> objectif lise
-> END

=== lise ===
{ etape < 39: -> END }
{ etape == 39:
    { not lise_vue:
        ~ lise_vue = true
        >>> plan jardin_porte
        Lise : Quelqu'un ! Trois jours que je ne parle qu'à mes fleurs. Elles sont gentilles, mais elles ne répondent pas.
        Lise : Je suis Lise, la gardienne du Jardin des Reflets. Alba est derrière cette haie. Pour l'ouvrir, il faut réveiller le bassin.
        Lise : Une moitié du bassin est fleurie. L'autre doit être son reflet. Une corde sert de miroir.
    - else:
        Lise : Le bassin est toujours là. Les fleurs aussi. Tu t'y remets ?
    }
    >>> defi bassin
    { not victoire:
        Lise : Les fleurs ne sont pas pressées. Reviens quand tu veux.
        >>> plan jeu
        >>> reculer 0 27.6
        -> END
    }
    ~ etape = 40
    >>> plan jardin_porte
    >>> actualiser
    La haie s'écarte sans un bruit. Derrière, des pétales tombent sur une allée blanche.
    Lise : C'est ouvert ! Alba est au fond. Attention, avec elle, il ne faut pas toujours croire ce qu'on voit.
    >>> soigner
    >>> plan jeu
    >>> objectif alba
    -> END
}
>>> soigner
{ etape == 40:
    Lise : Tes Familiers ont dormi une minute dans les fleurs, et les voilà en forme. Alba t'attend au fond du jardin.
- else:
    Lise : J'ai planté une fleur pour toi. Et son reflet, de l'autre côté. Comme ça, il y en a deux.
}
-> END

=== colin ===
{ etape < 35: -> END }
{ colin_battu:
    Colin : « Engage le jeu, que je le gagne. » Lis-le à l'envers, lettre par lettre. Tu vois ? Même mes défaites se lisent dans les deux sens.
    -> END
}
Colin : Je suis Colin, poète. Je cherche des mots qui se lisent dans les deux sens. Radar. Kayak. Ressasser.
Colin : Et toi, tu perds dans les deux sens ? Un duel, pour voir ?
>>> proposer colin
{ not accepte:
    Colin : « Non » ! Tiens, celui-là aussi se lit dans les deux sens.
    -> END
}
>>> combat colin
{ victoire:
    ~ colin_battu = true
    Colin : Perdu ! À l'envers, ça fait « udrep ». Ça ne veut rien dire, et c'est tant mieux. Tiens, pour ton voyage.
    >>> donner super_potion 1
- else:
    Colin : Gagné ! « Été », comme la saison. Elle aussi, elle se lit dans les deux sens.
}
>>> soigner
-> END

=== alba ===
{ etape < 40: -> END }
{ etape > 40:
    { etape >= 45:
        Alba : La vraie Pierre des Reflets est revenue, cachée sous des poissons ! La fausse brille sur le socle. La vraie dort dans mon panier. Merci, {prenom}.
        -> END
    }
    Alba : J'ai remis la fausse Pierre sur son socle. Que le Faussaire croie que personne n'a rien vu. Nérine t'emmène à Port-Sablier, au bout du quai. File, {prenom} !
    -> END
}
>>> plan jardin
{ not alba_vue:
    ~ alba_vue = true
    Alba : Enfin de la visite ! Trois jours sans pont. J'ai eu le temps de compter tous mes pétales.
    Alba : Je suis Alba, championne de Mirelac. La Pierre des Reflets est là, derrière moi. Bien gardée, comme tu vois.
    Alba : Comme tu vois... ou comme tu crois voir ! Mes Familiers se battent avec leur reflet. Trouve où est le vrai, ou tu frapperas dans le vide.
- else:
    Alba : Tu reviens ! Mon reflet et moi, on t'attendait.
}
>>> combat alba
{ not victoire:
    Alba : Compte tes pas jusqu'au miroir, puis autant de l'autre côté. Tu y étais presque.
    >>> soigner
    >>> plan jeu
    >>> reculer 0 33.4
    -> END
}
~ etape = 41
>>> soigner
Alba : Tu ne t'es pas laissé avoir. Ça, c'est rare. Cet Emblème est à toi.
>>> donner embleme_reflet 1
Alba : Et maintenant, la Pierre. Sorel dit que les fausses sont plus légères ? Voyons ça.
>>> plan pierre_reflets
Elle prend la Pierre à deux mains. Son sourire s'arrête.
Alba : ... Elle ne pèse rien. C'est du verre. C'est une fausse !
Alba : Mais personne n'est venu ! Personne, sauf... un monsieur très poli, la semaine dernière. Une écharpe jusqu'au nez, et une petite balance dans une mallette.
Alba : Il voulait « vérifier » la Pierre, pour le Conseil. Il a recompté mes pétales trois fois. J'ai trouvé ça charmant.
Un monsieur très poli, qui recompte tout trois fois, et qui vient de la part du Conseil...
Alba : Les caisses de Sorel partent pour Port-Sablier. S'il y a une vraie Pierre quelque part, c'est là-bas. Va voir Nérine, au bout du quai : sa barque descend jusqu'à la mer !
Alba : Oh. Attends. Tu as vu, au bord de l'eau, juste après le bassin de Lise ? Il y a une lumière. Et ça, ce n'est pas un reflet. Je les connais tous.
~ aubelion = 1
>>> plan jeu
>>> objectif lueur
>>> fin reflet
-> END

// =============== CHAPITRE 8 : PORT-SABLIER ===============
=== lueur ===
{ aubelion != 1: -> END }
{ not lueur_vue:
    ~ lueur_vue = true
    >>> plan lueur
    Au bord de l'eau, une petite bête boit. Elle est dorée, et le lac brille tout autour d'elle.
    { reve_collines: C'est elle. C'est la petite bête de ton rêve. }
    Elle t'entend. Elle recule d'un pas. Puis elle lève une patte, et elle te regarde.
    Tu recules d'un pas, toi aussi. Tu lèves la main. Elle penche la tête : tu viens de faire son reflet !
- else:
    La petite bête est toujours là. Elle a poussé un éclat brillant du bout du museau. Elle t'attend.
}
>>> defi pattes
{ not victoire:
    Elle se couche au bord de l'eau, le menton sur les pattes. Elle a tout son temps.
    >>> plan jeu
    >>> reculer -3.4 28.6
    -> END
}
>>> plan lueur
Elle vient renifler ta main. Son ventre est chaud, comme une pierre au soleil. Dedans, quelque chose brille doucement.
>>> trouvaille
Lise : Un Aubélion ! Je croyais que c'était une histoire pour les enfants. On dit qu'il marche devant le soleil, chaque matin, pour lui montrer le chemin.
Lise : Il ne suit jamais personne. Jamais. ... Enfin, jusqu'à aujourd'hui.
~ aubelion = 2
>>> actualiser
>>> plan jeu
>>> objectif quai_ensemble
-> END

=== vesper_lac ===
{ aubelion != 2: -> END }
>>> plan cage
>>> reculer -1.0 7.7
>>> devancer 0.6 8.8
L'Aubélion trotte devant toi. Et puis il s'arrête. Ses oreilles se dressent. Il regarde un endroit où il n'y a personne.
~ vesper_lac_la = true
>>> surgir vesper
Vesper : Bonjour, {prenom}. Ne bouge surtout pas. Tu fais ça très bien.
Vesper : Dix nuits que je cours derrière lui. Dix ! Il ne se laisse approcher par personne. Et toi, tu lui montres trois cailloux, et il te suit comme un canard.
Vesper : Je n'ai eu qu'à te suivre, toi.
>>> capturer
L'Aubélion pousse un tout petit cri. Il ne regarde pas la cage. Il ne regarde pas Vesper. Il te regarde.
Vesper : Des barreaux d'ombre. Plus il brille, plus ils serrent. Mon patron sera ravi : avec les Pierres et lui, plus de matin sans sa permission.
Vesper : Ne fais pas cette tête. Tu lui as appris une chose très utile. Il ne faut faire confiance à personne.
>>> emporter
~ aubelion = 3
>>> plan nuit_lac
>>> nuit
Le soleil pâlit, comme une bougie qu'on couvre avec la main. Un oiseau s'arrête au milieu de sa chanson. Et il fait nuit.
Pas seulement ici. Partout. Même dans les villages où tu avais ramené le jour.
>>> actualiser
>>> plan jeu
Nérine : {prenom} ! J'ai tout vu, et je n'ai rien pu faire. Son bateau est déjà loin. Il file vers la mer.
Nérine : Écoute-moi. Il t'a choisi, toi. Il te regardait parce qu'il sait que tu vas venir. Alors viens. Ma barque est prête.
>>> soigner
>>> objectif sablier
>>> fin nuit
-> END

=== nerine_barque ===
// La barque de Nérine : elle relie Mirelac et Port-Sablier, dans les deux sens.
// L'Aubélion d'abord : une partie commencée avant lui le rencontre aussi, tant qu'elle n'a pas quitté Mirelac.
{ etape == 41 && aubelion < 2:
    ~ aubelion = 1
    >>> actualiser
    Nérine : Ma barque est prête. Mais regarde, de l'autre côté du pont : il y a une lumière au bord de l'eau, au pied du Jardin. Ça fait une heure que mes poissons ne regardent plus que ça.
    Nérine : Va voir ce que c'est. Je t'attends.
    >>> objectif lueur
    -> END
}
{ etape == 41 && aubelion == 2: -> vesper_lac }
{ etape == 41:
    Nérine : Le bateau aux caisses est parti pour Port-Sablier, et Vesper aussi. La rivière y va tout droit, et ma barque aussi. On les suit ?
- else:
    Nérine : On redescend à Port-Sablier ? Assieds-toi au milieu. Et ne touche pas au seau.
}
{ etape == 41:
    >>> proposer barque_dunes
- else:
    >>> proposer barque
}
{ not accepte:
    Nérine : D'accord. Je répare un filet, en attendant.
    { etape > 41:
        >>> soigner
    }
    -> END
}
{ etape == 41:
    >>> voyager route5 -11 28.4 0
    -> arrivee_dunes
}
>>> voyager sablier 5 -15 0
-> END

=== nerine_port ===
{ etape >= 45:
    Nérine : La vraie Pierre des Reflets est chez Alba. Elle a pleuré. Moi aussi, un peu. Mais c'était le vent.
}
Nérine : Tu veux remonter à Mirelac ? La marée nous poussera.
>>> proposer retour_mirelac
{ not accepte:
    Nérine : Alors je reste là. Les poissons de mer sont plus bavards que ceux du lac.
    -> END
}
>>> voyager mirelac -1.6 13.2 2
-> END

=== arrivee_sablier ===
{ etape != 41: -> END }
~ etape = 42
>>> actualiser
>>> plan arrivee_port
{ aubelion == 3: Derrière la dernière dune, d'un coup, des lumières. Des mâts, des palmiers, des étals éclairés à la lanterne. On dirait que le port refuse d'aller se coucher. | Derrière la dernière dune, d'un coup, la mer. Des mâts, des palmiers, des étals de toutes les couleurs. } Et au milieu de la place, un sablier plus haut qu'une maison.
Un panneau est planté dans le sable : « Port-Sablier. Ici, tout se mesure : les caisses, le vent, les heures. Même les siestes. »
Et en dessous : « Toute caisse passe devant Bastide, le maître du port. Capitainerie, au sud, à gauche du grand sablier. » Voilà quelqu'un qui doit savoir où sont les caisses du Faussaire.
>>> plan jeu
>>> objectif bastide
-> END

=== bastide ===
{ etape < 42: -> END }
{ etape == 42:
    { not bastide_vu:
        ~ bastide_vu = true
        >>> plan capitainerie
        Bastide : Halte. Nom, taille, poids du sac ? ... Non, laisse. C'est l'habitude.
        Bastide : Des caisses qui font « cling » ? Arrivées cette nuit. Dix d'un coup ! Elles sont dans l'entrepôt, à l'est de la place.
        Bastide : Mais des hommes masqués ont planté l'un des leurs devant la porte. Il ne laisse passer personne. Personne, sauf... le repas.
        Bastide : Il a toujours faim. Safia, l'épicière, cuisine pour tous les marins du port. Va l'aider, et demande-lui un bol en plus.
        >>> plan jeu
        >>> objectif safia
    - else:
        Bastide : Safia est derrière son étal rouge, à droite du grand sablier. Suis l'odeur du riz.
    }
    -> END
}
{ etape == 43:
    Bastide : Tu as le bol ? Alors file à l'entrepôt, à l'est de la place. Je te rejoins dès que la porte est libre.
    -> END
}
{ etape == 44: -> caisses }
>>> soigner
{ etape == 45: Bastide : Coralie est sur la jetée, à l'ouest, à côté de son navire. Tes Familiers ont dormi sur mes registres. Ça leur a fait du bien. }
{ etape == 46: Bastide : Marine garde la Tour des Marées, juste derrière le grand sablier. Elle seule sait quand la mer est assez haute. }
{ etape == 47 || etape == 48: Bastide : Le navire flotte, la voie est libre. Qu'est-ce que tu attends ? Va voir Coralie, sur la jetée ! }
{ etape >= 49: Bastide : J'ai pesé le port entier, ce matin. Tout est juste. Je ne sais plus quoi faire de ma journée. }
-> END

=== safia ===
{ etape < 42 || (etape == 42 && not bastide_vu):
    Safia : Riz, épices, figues sèches ! Tout est frais. Sauf les figues sèches.
    -> END
}
{ etape == 42:
    { not safia_vue:
        ~ safia_vue = true
        >>> plan marche_port
        Safia : Un bol pour le gardien de l'entrepôt ? Celui-là, il mange pour quatre et il ne dit jamais merci.
        Safia : D'accord. Mais d'abord, aide-moi ! Trois équipages arrivent, et j'ai juste une recette : 200 grammes de riz et 3 litres d'eau pour 4 marins.
        Safia : Le secret, c'est que tout grandit ensemble. Deux fois plus de marins ? Deux fois plus de riz, ET deux fois plus d'eau. Sinon, c'est de la colle, ou de la soupe.
        Safia : Tiens mes sacs au-dessus de la marmite, ils se vident tout seuls. Et l'ardoise t'aide à ne rien oublier.
    - else:
        Safia : Les marins ont toujours faim, et moi, j'ai toujours deux mains. On s'y remet ?
    }
    >>> defi rations
    { not victoire:
        Safia : Va souffler un peu. Je surveille le feu.
        >>> plan jeu
        -> END
    }
    ~ etape = 43
    >>> donner bol_riz 1
    >>> actualiser
    Safia : Trois équipages servis, et pas un grain de perdu ! Voilà le bol pour le gardien. Un grand. Avec beaucoup de piment.
    Safia : Pourquoi du piment ? Oh... pour rien. L'entrepôt est juste derrière moi, au bord du quai.
    >>> soigner
    >>> plan jeu
    >>> objectif gardien
    -> END
}
>>> soigner
{ etape == 43:
    Safia : Porte-lui son bol pendant qu'il est chaud. L'entrepôt, c'est la grande maison de pierre, à l'est.
- else:
    Safia : Assieds-toi, mange ! Tes Familiers aussi. Pour 4 marins ou pour 40, c'est toujours la même recette.
}
-> END

=== brouilleur_entrepot ===
{ etape < 43:
    Brouilleur : Entrepôt fermé ! On ne passe pas. À part le repas. Il arrive quand, le repas ?
    -> END
}
{ etape > 43: -> END }
{ not entrepot_vu:
    ~ entrepot_vu = true
    >>> plan entrepot
    Brouilleur : Du riz ! Enfin quelqu'un de bien ! Donne, donne, donne...
    Il avale la moitié du bol d'un coup. Puis il devient rouge. Très rouge.
    Brouilleur : Ça... ça PIQUE ! De l'eau ! DE L'EAU ! ... Attends. Je connais cette lanterne. C'est toi qui as fait démissionner mon cousin !
- else:
    Brouilleur : Encore toi ! J'ai encore la langue en feu, je te préviens.
}
>>> combat brouilleur_entrepot
{ not victoire:
    Brouilleur : Ha ! Et ne reviens pas sans un verre de lait !
    >>> soigner
    >>> plan jeu
    >>> reculer 9.4 -4.2
    -> END
}
>>> retirer bol_riz
~ etape = 44
Brouilleur : Je garde une porte, je mange du piment, et je perds. Quel métier. Je vais boire la mer !
>>> fuir brouilleur_entrepot 8 -8
>>> soigner
>>> actualiser
>>> plan entrepot
Bastide : Beau travail ! Je n'ai rien vu, j'ai seulement tout entendu. Viens, les caisses sont là. Et j'ai apporté ma grande balance.
>>> plan jeu
>>> objectif caisses
-> END

=== caisses ===
{ not caisses_vues:
    ~ caisses_vues = true
    >>> plan entrepot
    Bastide : Dix caisses, en deux tas. Sur chacune, il y a écrit combien de Pierres elle contient. En verre, sûrement. Mais dans chaque tas, une caisse sonne bizarrement...
    Bastide : On ne peut pas tout ouvrir : chaque couvercle fait un bruit terrible, et les autres masqués ne sont pas loin.
    Bastide : Alors on pèse ! Des Pierres pareilles, ça a la même masse. Deux fois plus de Pierres, deux fois plus lourd. Celle qui ne suit pas la règle... c'est elle.
- else:
    Bastide : Les caisses n'ont pas bougé, la balance non plus. On reprend ?
}
>>> defi caisses
{ not victoire:
    Bastide : Rien ne presse. Une caisse, ça ne s'envole pas.
    >>> plan jeu
    -> END
}
~ etape = 45
>>> donner billet_f 1
>>> actualiser
>>> plan entrepot
Bastide : La vraie Pierre des Reflets, cachée au milieu des fausses ! Personne ne l'aurait trouvée. Sauf quelqu'un qui pèse tout.
Bastide : Et ce billet ? « J'échangerai les autres Pierres moi-même, le jour du Tournoi, sur la Grande Balance. F. »
Bastide : La Grande Balance... Elle est sur l'île du Sanctuaire. Le jour du Tournoi de l'Aube, on y pose les huit Pierres, et le soleil se lève pour tout le pays.
{ aubelion == 3: Bastide : Et si, en plus, il tient l'Aubélion... Alors il n'y aura plus jamais de matin. C'est là-bas qu'il l'emmène. J'en mettrais ma balance à couper. }
Bastide : S'il les remplace par des fausses ce jour-là, plus personne ne saura jamais compter juste. Il faut arriver avant lui !
Nérine : Donne-moi la Pierre des Reflets. Je la ramène à Alba cette nuit, sous mes poissons. Personne ne fouille jamais sous mes poissons.
Bastide : Et toi, il te faut un navire. Un seul va jusqu'au Sanctuaire : celui de Coralie. Elle est sur la jetée, à l'ouest. C'est aussi notre championne.
>>> soigner
>>> plan jeu
>>> objectif coralie
-> END

=== coralie ===
{ etape < 45:
    Coralie : Pas maintenant ! Je pars dans... je pars quand la mer voudra. Et quand ma cale sera pleine. Et quand j'aurai retrouvé ma botte.
    -> END
}
{ etape == 45: -> coralie_cale }
{ etape == 46:
    Coralie : La cale est pleine, on est lourds, et l'eau est basse. Va voir Marine, à la Tour des Marées, derrière le grand sablier.
    -> END
}
{ etape == 47: -> coralie_carte }
{ etape == 48: -> coralie_duel }
-> depart_ile

=== coralie_cale ===
{ not coralie_vue:
    ~ coralie_vue = true
    >>> plan jetee
    Coralie : L'île du Sanctuaire ? J'y vais, figure-toi. J'apporte tout ce qu'il faut pour le Tournoi. Enfin, si on arrive à charger !
    Coralie : Je suis Coralie, capitaine de ce navire et championne du port. Et j'ai un problème : le quai ne livre les caisses qu'une seule fois.
    Coralie : Si j'en commande trop, elles restent sur le quai. Pas assez, et tout roule à la première vague. Il faut tomber pile !
    Coralie : Toutes mes caisses sont pareilles : 1 mètre de long, 1 mètre de large, 1 mètre de haut. La place que ça prend, on appelle ça 1 mètre cube.
- else:
    Coralie : Te revoilà ! La cale est toujours vide, et moi, je suis toujours pressée.
}
>>> defi cale
{ not victoire:
    Coralie : On reprendra. La mer n'est pas pressée, elle. C'est bien la seule.
    >>> plan jeu
    -> END
}
~ etape = 46
>>> plan jetee
Coralie : Trois cales pleines, pas un trou ! Mais maintenant, on est lourds. Et à la sortie du port, il y a un banc de sable.
Coralie : À marée basse, on resterait plantés dessus comme un parasol. Va voir Marine, à la Tour des Marées. Elle nous dira quand partir.
>>> soigner
>>> plan jeu
>>> objectif marine
-> END

=== marine ===
{ etape < 46:
    Marine : Chut, j'écoute la mer. Elle monte, elle descend, elle remonte. Elle n'est jamais en retard, elle.
    -> END
}
{ etape > 46:
    >>> soigner
    Marine : { aubelion == 3: L'eau est belle, même la nuit. | L'eau est belle, aujourd'hui. } Un bateau, une hauteur, une heure : tu as tout compris. Repose tes Familiers à l'ombre de ma tour.
    -> END
}
{ not marine_vue:
    ~ marine_vue = true
    >>> plan tour_marees
    Marine : Coralie est chargée ? Alors c'est moi qui commande, maintenant. Je suis Marine, gardienne de la Tour des Marées.
    Marine : La mer monte pendant des heures, puis elle redescend. C'est la marée. À la sortie du port, il y a un banc de sable. À marée basse, on le touche presque du pied !
    Marine : Trois bateaux veulent sortir. Chacun attend qu'il y ait assez d'eau. Trop tôt, il s'échoue. Trop tard, il perd son tour.
    Marine : Moi, je mesure le temps avec mes sabliers. Mets-les bout à bout sur l'étagère : ils coulent l'un après l'autre. À la fin du dernier, le bateau part !
- else:
    Marine : Les bateaux attendent encore. Mes sabliers aussi.
}
>>> defi maree
{ not victoire:
    Marine : La mer reviendra. Elle revient toujours. Toi aussi, j'espère.
    >>> plan jeu
    -> END
}
~ etape = 47
>>> plan tour_marees
Marine : Le grand navire est de l'autre côté du sable. Il attend au bout de la jetée. Va vite, Coralie n'aime pas attendre !
>>> soigner
>>> plan jeu
>>> objectif coralie_carte
-> END

=== coralie_carte ===
{ not carte_vue:
    ~ carte_vue = true
    >>> plan jetee
    Coralie : On flotte ! Bon. Maintenant, la route. Viens voir ma carte. Tout y est, mais en tout petit.
    Coralie : 1 centimètre sur la carte, c'est 5 kilomètres en mer. Et mon navire fait 20 kilomètres en 1 heure.
    Coralie : Une fois au large, il y a tellement de brume qu'on ne voit plus rien. Alors on se fie aux sabliers : quand le dernier est vide, on jette l'ancre.
    Coralie : Trop tôt, on s'arrête en pleine mer. Trop tard, on s'arrête... dans l'île. Je l'ai fait une fois. Je n'aime pas en parler.
- else:
    Coralie : La carte est toujours sur la table. J'ai juste posé mon thé dessus. On y retourne ?
}
>>> defi carte
{ not victoire:
    Coralie : On respire l'air du large, et on s'y remet.
    >>> plan jeu
    -> END
}
~ etape = 48
>>> plan jetee
Coralie : La route est prête. Il reste une chose. Au Sanctuaire, on n'entre pas dans le Tournoi sans tous ses Emblèmes. Et le mien, il se gagne.
>>> soigner
>>> plan jeu
>>> objectif coralie_duel
-> coralie_duel

=== coralie_duel ===
{ not navire_vu:
    Coralie : Mon arène à moi, elle flotte ! On ne se bat pas au port. On se bat là où la marée est la plus forte.
- else:
    Coralie : Le navire est prêt. Et moi, je suis née prête.
}
>>> proposer bord
{ not accepte:
    Coralie : Va te reposer chez Safia ou à la tour. Je ne pars pas sans toi.
    -> END
}
{ not navire_vu:
    Coralie : Larguez les amarres ! Et que quelqu'un ramène mon thé.
}
>>> voyager navire 2.6 -1.9 4.7
{ not navire_vu: -> navire_large }
-> END

=== navire_large ===
~ navire_vu = true
>>> plan pont
Le port a disparu. Autour du navire, il n'y a plus que la mer, et le bois qui craque.
Coralie : Bienvenue sur ma maison. Fais le tour, si tu veux. Et viens me voir quand tu as trouvé l'équilibre.
>>> plan jeu
>>> objectif navire
-> END

=== barre_navire ===
>>> plan barre
La grande barre est encore chaude. Coralie ne la lâche pas souvent.
>>> proposer barre
{ not accepte:
    >>> plan jeu
    >>> reculer 0 2.4
    -> END
}
>>> defi barre
{ not victoire:
    >>> plan jeu
    >>> reculer 0 2.4
    -> END
}
~ cercle_trouve = true
>>> plan pont
L'ancre descend. Tout autour du navire, l'eau se met à tourner, lentement, comme si elle respirait.
Coralie : Le Cercle des marées. Tu nous y as menés sans une rayure, {prenom}. Viens me voir. Tu l'as mérité, ton duel.
>>> plan jeu
>>> objectif duel_coralie
-> END

=== coralie_navire ===
{ not capitaine_dit:
    ~ capitaine_dit = true
    >>> plan capitaine
    Coralie : Je me bats au Cercle des marées. C'est un endroit au large où l'eau monte et descend plus vite qu'ailleurs.
    Coralie : Le problème, c'est la brume. Et mon timonier. C'est lui qui tient la barre, d'habitude. Il a le mal de mer.
    Coralie : Ne ris pas. Ça arrive. Alors c'est toi qui vas nous y conduire.
    >>> plan barre
    Coralie : La barre est là, devant ma cabine. Je te lirai les ordres de route.
    >>> plan jeu
    >>> objectif barre
    -> END
}
{ not cercle_trouve:
    Coralie : La barre t'attend, devant ma cabine. Moi, je surveille l'horizon. Enfin, la brume.
    >>> objectif barre
    -> END
}
>>> plan capitaine
{ not duel_coralie_vu:
    ~ duel_coralie_vu = true
    Coralie : Mes Familiers se battent avec la marée. Elle monte, ils frappent plus fort. Elle descend, ils se calment.
    Coralie : Alors regarde bien la perche, à côté d'eux. Si tu sais où sera la prochaine vague, tu sais te garder.
- else:
    Coralie : La mer est bonne, et moi aussi. On remet ça ?
}
>>> proposer coralie
{ not accepte:
    Coralie : Prends ton temps. L'ancre tient bien.
    >>> plan jeu
    -> END
}
>>> soigner
>>> combat coralie
{ not victoire:
    Coralie : La mer t'a eu ! Elle m'a eue souvent, moi aussi. Regarde la perche : elle dit si l'eau monte ou descend.
    >>> soigner
    >>> plan jeu
    -> END
}
~ etape = 49
>>> soigner
>>> plan capitaine
Coralie : Tu n'as pas bu la tasse une seule fois ! Voilà l'Emblème de la Marée. Il est un peu mouillé. C'est normal.
>>> donner embleme_maree 1
Coralie : Cap sur le port. Cette fois, c'est moi qui barre.
>>> voyager sablier -14.2 -1.4 1.5
>>> plan jetee
Coralie : Prochain arrêt : l'île du Sanctuaire. Le Tournoi, la Grande Balance, les huit Pierres... et ton monsieur F.
Coralie : On lève l'ancre dès que tout le monde est à bord. Prépare ton équipe. Là-bas, il n'y aura que les meilleurs.
>>> plan jeu
>>> objectif ile
>>> actualiser
>>> fin maree
-> END

=== malo_port ===
{ etape < 45: -> END }
{ malo_port_battu:
    Malo : { etape >= 49: Tu as battu Coralie ! On se retrouve au Tournoi, alors. Et là-bas, je ne te laisserai pas gagner. | Bon. Tu es plus fort que moi. Aujourd'hui. Il est quelle heure ? Je veux le noter. }
    -> END
}
{ not malo_port_vu:
    ~ malo_port_vu = true
    Malo : {prenom} ! J'ai couru depuis le village ! Ysée est déjà partie pour le Sanctuaire. Quand je lui ai dit que le Tournoi était avancé, elle est devenue toute blanche.
    Malo : Elle a dit : « Une seule personne peut changer la date. » Et elle a refusé de me dire qui. Tu te rends compte ?
- else:
    Malo : Tu as l'air en forme. Moi aussi.
}
Malo : Bon. En attendant le bateau... un duel ? J'ai beaucoup progressé.
>>> proposer malo_port
{ not accepte:
    Malo : Tu as peur ? ... Non, je plaisante. Reviens quand tu veux.
    -> END
}
>>> combat malo_port
{ victoire:
    ~ malo_port_battu = true
    >>> geste malo Hit_A
    Malo : Encore perdu ! Mais de moins en moins. À ce rythme, je te bats dans... trois duels. J'ai fait un tableau. Tiens, prends ça.
    >>> donner super_potion 1
- else:
    >>> geste malo Cheer
    Malo : Gagné ! J'ai gagné ! Tu l'as vu, hein ? Dis-moi que quelqu'un l'a vu !
}
>>> soigner
-> END

=== nour ===
{ etape < 42: -> END }
{ not nour_vue:
    ~ nour_vue = true
    Nour : Je construis un château. La mer arrive dans une demi-heure. Il me faut dix minutes par tour. J'ai le temps d'en faire combien ?
    >>> proposer nour
    { accepte:
        Nour : Trois ! Oui ! Dix, vingt, trente minutes ! Tiens, j'ai trouvé ça en creusant. Moi, je ne m'en sers pas, j'ai déjà un crabe.
        >>> donner tiers 1
    - else:
        Nour : Deux ? Mais non... Dix et dix, ça fait vingt minutes. Il en reste dix. J'en fais une de plus !
    }
    -> END
}
Nour : { etape >= 47: La mer a mangé mon château. Il a tenu quarante minutes ! C'est mon record. | Je fais la troisième tour. Ne marche pas dessus, s'il te plaît. }
-> END

=== yann ===
{ etape < 42: -> END }
{ not yann_vu:
    ~ yann_vu = true
    Yann : Tu vois cette épave ? C'était mon bateau. « Il y a bien assez d'eau », que j'ai dit. Il y en avait 1 mètre. Il en fallait 2.
    Yann : Depuis, je regarde toujours la courbe de Marine avant de sortir. Et mon bateau me sert de cabane. On y est bien, quand il ne pleut pas.
- else:
    Yann : { etape >= 47: Le grand navire est passé sans toucher ? Alors tu lis mieux la mer que moi à ton âge. Et au mien. | Si tu as le temps, fouille un peu les dunes. La mer y laisse toujours quelque chose. }
}
-> END

// =============== LES TROIS ROUTES ===============
// On les traverse à pied la première fois. Après, la diligence, la luge et la barque vont tout droit.
// etape ne bouge pas en route (27, 34, 41) : ce sont les variables col_…, foret_… et dunes_… qui suivent l'aventure.

// --- LE COL DES BRUMES (entre Montrempart et Givrepic) ---
=== arrivee_col ===
{ col_vu: -> END }
~ col_vu = true
>>> plan arrivee_col
Les chevaux s'arrêtent d'un coup. Devant eux, il n'y a plus de route. Il n'y a plus rien : du blanc, partout.
Une cloche sonne, tout près. Ding. Ding.
Berthe : Par ici ! Suis la cloche ! Et compte tes pieds, on en a perdu, des gens, là-dedans !
La diligence fait demi-tour. Il va falloir passer le col à pied.
>>> plan jeu
>>> objectif berthe
-> END

=== berthe ===
{ col_ouvert:
    { col_brouilleur_battu:
        Berthe : La grande lanterne tient bon, et ma cloche se repose. Mon bras aussi. Assieds-toi, tes Familiers ont froid aux pattes.
    - else:
        Berthe : Zélie est repartie droit à sa tour, avec son bonhomme de neige. Va la voir, tout au nord. Mais d'abord, une soupe pour tout le monde.
    }
    >>> soigner
    -> END
}
{ not berthe_vue:
    ~ berthe_vue = true
    >>> plan refuge
    Berthe : Une personne entière ! Bravo. Moi, c'est Berthe. Je garde le refuge, la soupe et la cloche.
    Berthe : D'habitude, là-haut, le grand feu de la tour chasse la brume. Mais il s'est éteint il y a trois nuits. Quelqu'un a pris tout son bois.
    Berthe : Zélie, la gardienne de la tour, est partie en chercher. Elle n'est pas revenue. Et personne ne voit plus ses propres genoux.
    >>> plan jeu
}
Berthe : J'ai mieux que des yeux : les pierres d'écho. Je sonne, et elles disent à quelle distance se trouve quelqu'un. À nous de le retrouver. Tu viens ?
>>> proposer cercles
{ not accepte:
    Berthe : Prends d'abord un peu de soupe. Tes Familiers aussi.
    >>> soigner
    -> END
}
>>> defi cercles
{ not victoire:
    Berthe : La brume s'est refermée. Souffle un peu, on recommence quand tu veux.
    -> END
}
~ col_ouvert = true
>>> plan mur_brume
>>> actualiser
La grande lanterne s'allume. La brume recule, se déchire, et s'en va en longs rubans. Derrière, il y avait toute une montagne.
Zélie : J'ai marché en rond pendant deux jours ! J'ai croisé mes propres traces. Je leur ai dit bonjour.
Berthe : Tu as froid, tu dis n'importe quoi. Viens boire quelque chose.
Zélie : Plus tard ! Avant la brume, j'ai vu une lumière près de ma tour. Le voleur de bois y est peut-être encore. Je t'attends là-haut !
>>> donner potion 2
>>> soigner
>>> plan jeu
>>> objectif zelie
-> END

=== mur_brume ===
{ col_ouvert: -> END }
La brume est si épaisse que ta lanterne n'éclaire plus que ta main. Impossible d'avancer.
{ berthe_vue:
    Au loin, la cloche de Berthe sonne. Elle saura quoi faire.
- else:
    Une cloche sonne, plus bas, sur la gauche. Il y a quelqu'un.
}
>>> reculer 1.6 1.4
-> END

=== zelie ===
{ not zelie_vue:
    ~ zelie_vue = true
    >>> plan tour_col
    Zélie : Te voilà ! Regarde : ma tour, mon grand feu... et pas une bûche. Enfin si. Elles sont toutes sur cette charrette.
    Zélie : Et il y a un homme masqué qui dort dessus. Il ronfle. C'est comme ça que je l'ai trouvé.
    >>> plan jeu
    >>> objectif col_brouilleur
}
{ zelie_battue:
    { col_brouilleur_battu:
        Zélie : Le grand feu est reparti ! Si la brume revient, elle va trouver à qui parler.
    - else:
        Zélie : Le ronfleur est toujours là, à côté de la charrette. Vas-y, je garde la tour !
    }
    -> END
}
Zélie : Frimousson et moi, on est gelés. Un petit duel, pour se dégourdir ? Le premier qui grelotte a perdu !
>>> proposer zelie
{ not accepte:
    Zélie : Tant pis. Je vais sauter sur place, alors.
    -> END
}
>>> combat zelie
{ victoire:
    ~ zelie_battue = true
    Zélie : Je n'ai plus froid du tout ! Tiens, prends ça. Je le gardais pour les jours de brume, mais des jours de brume, il n'y en a plus.
    >>> donner super_potion 1
- else:
    Zélie : Gagné, et j'ai chaud ! On recommence quand tu veux.
}
>>> soigner
-> END

=== col_nord ===
{ col_brouilleur_battu: -> END }
{ zelie_vue:
    Zélie : Hé ! Tu ne vas pas laisser le voleur filer ? Il est là, près de la charrette !
- else:
    Zélie : Hé ho ! Par ici, à la tour ! J'ai trouvé notre voleur de bois !
}
>>> reculer 5.6 25.4
-> END

=== brouilleur_col ===
{ col_brouilleur_battu: -> END }
>>> plan charrette_col
{ not zelie_vue:
    ~ zelie_vue = true
    Sur la charrette, il y a tout le bois de la tour. Et sur le bois, un homme masqué qui ronfle.
}
Brouilleur : Rrrr... Hein ? Quoi ? Je ne dormais pas ! Je surveillais les paupières fermées !
Brouilleur : Le bois de la tour ? Un peu de brume, c'est joli, non ? Et puis personne ne nous voit passer.
>>> combat brouilleur_col
{ not victoire:
    Brouilleur : Ha ! Et maintenant, silence. Je dors.
    >>> plan jeu
    >>> reculer 5.6 25.4
    >>> soigner
    -> END
}
~ col_brouilleur_battu = true
Brouilleur : Bon, bon, reprenez-le ! De toute façon, c'était le petit chargement. Le vrai travail, c'est plus haut.
Brouilleur : Euh... Je n'ai rien dit. C'était un rêve.
>>> fuir brouilleur_col 2.6 -1.6
>>> actualiser
Zélie : « Plus haut » ? Plus haut, il n'y a que Givrepic. Et à Givrepic, sans bois, on ne tient pas longtemps...
Zélie : File ! Le chemin du nord est tout droit. Moi, je rallume le grand feu, pour que tu puisses toujours revenir.
>>> soigner
>>> plan jeu
>>> objectif vers_givrepic
-> END

// --- LA FORÊT DES LUCIOLES (entre Givrepic et Mirelac) ---
=== arrivee_foret ===
{ foret_vue: -> END }
~ foret_vue = true
>>> plan arrivee_foret
La luge file, glisse, puis grince. Puis s'arrête. Sous les patins, il n'y a plus de neige. Il y a de la mousse.
Nanouk : ... Plus de neige. Ma luge n'aime pas la mousse. Moi non plus.
Nanouk : Mirelac, c'est tout droit, de l'autre côté de la forêt. Avant, des lucioles éclairaient le chemin. Il paraît qu'elles ne dansent plus.
Nanouk : Firmin doit savoir pourquoi. C'est lui qui a la cabane, à gauche. Je t'attendrai en bas, je fais le tour par la montagne.
>>> plan jeu
>>> objectif firmin
-> END

=== nanouk_foret ===
Nanouk : Je me repose. La mousse, c'est mou. C'est louche.
Nanouk : Tu veux remonter à Givrepic ?
>>> proposer retour_givre
{ not accepte:
    Nanouk : Bon. Je continue à me méfier de la mousse.
    -> END
}
>>> voyager givrepic 0 -16.4 0
-> END

=== firmin ===
{ pont_ouvert:
    Firmin : Écoute... Tu les entends ? Non ? Normal. Une luciole, ça ne fait pas de bruit. C'est pour ça que je les aime bien.
    >>> soigner
    -> END
}
{ not firmin_vu:
    ~ firmin_vu = true
    >>> plan cabane
    Firmin : Doucement, doucement. Pose tes pieds un par un. Il y a des lucioles qui dorment par terre.
    Firmin : Je suis Firmin. Mon métier, c'est d'allumer la forêt. Enfin, c'était. Depuis que le soleil se lève en retard, elles sont perdues.
    Firmin : Une luciole, ça danse le soir, et ça s'arrête au matin. Quand le matin ne venait pas, elles ont dansé, dansé... et elles ont tout oublié.
    Firmin : Sans leur lumière, on tombe dans le ruisseau. Trois personnes, cette semaine, et un âne. J'ai fermé la barrière du pont.
    >>> plan jeu
}
Firmin : Si quelqu'un leur rappelait les figures, elles éclaireraient le pont. Moi, je me souviens du début. Toi, tu trouves la suite. D'accord ?
>>> proposer lucioles
{ not accepte:
    Firmin : Rien ne presse. Elles non plus ne savent plus l'heure. Repose-toi un peu.
    >>> soigner
    -> END
}
>>> defi lucioles
{ not victoire:
    Firmin : Elles se sont rendormies. On réessaiera. Elles ne sont pas rancunières.
    -> END
}
~ pont_ouvert = true
>>> plan pont_foret
>>> actualiser
Firmin : La barrière est ouverte. Et regarde le pont : on dirait une guirlande !
Firmin : Tiens, c'est pour la route. Si tu passes près du cercle de pierres, salue Fantine. Elle parle aux cailloux. Les cailloux l'aiment bien.
>>> donner super_potion 1
>>> soigner
>>> plan jeu
>>> objectif fantine
-> END

=== barriere_pont ===
{ pont_ouvert: -> END }
La barrière est fermée. Un panneau, écrit très petit : « Pas de lumière, pas de pont. Voir Firmin, à la cabane. Merci de ne pas réveiller les lucioles. »
>>> reculer -2.2 -2.6
-> END

=== fantine ===
{ not fantine_vue:
    ~ fantine_vue = true
    >>> plan pierres
    Fantine : Chut. Celle de gauche allait me dire quelque chose. ... Trop tard. Il faudra attendre cent ans.
    Fantine : Je suis Fantine. Ces pierres sont plus vieilles que tous les villages. Elles montrent où le soleil se lève. Quand il veut bien.
    Fantine : Mon grand-père racontait qu'il y a trente ans, un homme très poli est venu les mesurer. Il disait que l'aube allait s'arrêter, un jour. Tout le monde a ri.
    Fantine : Mon grand-père n'a pas ri. Mais il ne l'a dit à personne. Il s'en voulait encore, à la fin.
    >>> plan jeu
    >>> objectif foret_brouilleur
}
{ fantine_battue:
    { foret_brouilleur_battu:
        Fantine : Les pierres disent que tu arriveras au lac. Bon, il n'y a qu'un seul chemin. Mais elles l'ont dit.
    - else:
        Fantine : Les pierres ont entendu passer une charrette, cette nuit. Elle faisait « cling ». Elle s'est arrêtée au nord-ouest, dans les arbres.
    }
    -> END
}
Fantine : Elles disent aussi que tu te bats bien. On vérifie ?
>>> proposer fantine
{ not accepte:
    Fantine : Elles avaient prévu que tu dirais ça.
    -> END
}
>>> combat fantine
{ victoire:
    ~ fantine_battue = true
    Fantine : Elles avaient raison. C'est agaçant, à force. Tiens, elles veulent que tu prennes ceci.
    >>> donner super_potion 1
    { not foret_brouilleur_battu: Fantine : Et elles ont entendu passer une charrette, cette nuit. Elle faisait « cling ». Elle s'est arrêtée au nord-ouest, dans les arbres. }
- else:
    Fantine : Les pierres sont désolées. Moi, pas du tout.
}
>>> soigner
-> END

=== foret_nord ===
{ foret_brouilleur_battu: -> END }
« Cling. » Un bruit de verre, sur la gauche, entre les arbres. Il y a quelqu'un, avec une charrette.
>>> objectif foret_brouilleur
>>> reculer -3.4 23.6
-> END

=== brouilleur_foret ===
{ foret_brouilleur_battu: -> END }
>>> plan charrette_foret
Brouilleur : Un, deux, trois caisses... Aïe ! Qui a mis cette racine là ? ... Et qui es-tu, toi ?
Brouilleur : Là-dedans ? C'est du pain. Du pain qui fait « cling ». C'est une recette de chez moi.
Une caisse est ouverte. Elle est remplie de verre, si pur qu'on le voit à peine.
Brouilleur : Bon. Tu en as trop vu. Enfin, justement : on ne voit rien, c'est du très bon verre !
>>> combat brouilleur_foret
{ not victoire:
    Brouilleur : Et on ne touche pas au pain !
    >>> plan jeu
    >>> reculer -1.4 24.6
    >>> soigner
    -> END
}
~ foret_brouilleur_battu = true
Brouilleur : Garde-le, ton verre ! Le chef en a déjà assez. Et bientôt, il aura le meilleur verrier du pays pour... pour... pour rien du tout ! Au revoir !
>>> fuir brouilleur_foret -3.2 1.2
>>> actualiser
Du verre très pur. Et un maître verrier. Que peut-on bien vouloir fabriquer, en cachette, avec ça ?
>>> soigner
>>> plan jeu
>>> objectif vers_mirelac
-> END

// --- LA CÔTE DES DUNES (entre Mirelac et Port-Sablier) ---
=== arrivee_dunes ===
{ dunes_vues: -> END }
~ dunes_vues = true
>>> plan arrivee_dunes
{ aubelion == 3: Vous glissez dans le noir. Nérine a posé une lanterne à l'avant, et personne ne parle. }
La rivière s'élargit, et l'air sent le sel. Puis la barque frotte, racle, et s'arrête. Devant elle, un grand banc de sable ferme le passage.
Nérine : La mer a encore déménagé la plage. À deux, on est trop lourds pour passer. Toute seule, je me faufile.
Nérine : Descends ici, et suis la côte vers le sud. Port-Sablier est juste derrière les dunes. Je t'y retrouve !
Nérine : Et si tu vois des tentes, arrête-toi chez Zaki. Il fait du thé. Et des dessins.
>>> plan jeu
>>> objectif zaki
-> END

=== nerine_dunes ===
Nérine : J'attends que l'eau remonte un peu. En attendant, je compte les crabes. Ils trichent : ils marchent de côté.
Nérine : Tu veux remonter à Mirelac ?
>>> proposer retour_mirelac
{ not accepte:
    Nérine : Alors je recompte.
    -> END
}
>>> voyager mirelac -1.6 13.2 2
-> END

=== zaki ===
{ caravane_partie:
    { not zaki_battu: -> duel_zaki }
    Zaki : Du thé ? Il est chaud, il est sucré, et il a un peu de sable au fond. C'est le meilleur.
    >>> soigner
    -> END
}
{ not zaki_vu:
    ~ zaki_vu = true
    >>> plan camp_dunes
    Zaki : Bienvenue au camp ! Attention, tu marches sur les dattes. ... Non, là, ce sont les épices. Oui, là, c'est bien.
    Zaki : Je suis Zaki, chef de caravane. Enfin, chef d'une caravane qui ne bouge plus. Mes charrettes bouchent le passage du sud, et personne ne veut repartir.
    Zaki : Pour traverser les dunes, il faut savoir ce qu'on emporte, et combien d'eau. Moi, je dessine tout dans le sable, comme ça tout le monde comprend. Mais cette nuit, le vent a tout effacé.
    >>> plan jeu
}
Zaki : Tu m'aides à refaire mes dessins ? Dès que chacun aura compris, on libère le passage.
>>> proposer sable
{ not accepte:
    Zaki : Alors prends un thé. Le sable, ça ne se sauve pas. Enfin... si, un peu.
    >>> soigner
    -> END
}
>>> defi sable
{ not victoire:
    Zaki : Le vent s'est levé. On attend qu'il se calme, et on recommence.
    -> END
}
~ caravane_partie = true
>>> plan passage_dunes
>>> actualiser
Zaki : En route, tout le monde ! Les gourdes sont pleines, les sacs sont comptés ! ... Et voilà, le passage est libre.
Zaki : Cette histoire de panneau me chiffonne. Des gens masqués, qui dépensent autant de peinture pour tromper des marchands de dattes ?
Zaki : Ils sont partis vers le sud, avec des caisses. Garde l'œil ouvert. Et si tu as envie d'un duel, je t'attends ici : je suis très reposé.
>>> donner super_potion 1
>>> soigner
>>> plan jeu
>>> objectif dunes_brouilleur
-> END

=== duel_zaki ===
Zaki : Je suis assis depuis quatre jours. J'ai besoin de bouger ! Un duel, entre les tentes ?
>>> proposer zaki
{ not accepte:
    Zaki : Alors un thé !
    >>> soigner
    -> END
}
>>> combat zaki
{ victoire:
    ~ zaki_battu = true
    Zaki : Quel duel ! J'ai du sable jusque dans les moustaches. Et je n'ai pas de moustaches. Tiens, tu l'as bien gagné.
    >>> donner super_potion 1
- else:
    Zaki : Ha ! Le vieux chameau court encore. Un thé, et on recommence ?
}
>>> soigner
-> END

=== caravane ===
{ caravane_partie: -> END }
Des charrettes, des caisses, des tonneaux : toute une caravane est arrêtée en travers du passage. Personne aux rênes.
{ zaki_vu:
    Il faut d'abord aider Zaki à refaire ses dessins.
- else:
    Plus au nord, il y a des tentes de toutes les couleurs. Leur chef est sûrement là-bas.
}
>>> reculer .4 1.4
-> END

=== rosa ===
{ rosa_battue:
    Rosa : { shuffle:
        - Un château de sable, ça ne dure qu'une marée. C'est pour ça que j'en fais un tous les jours.
        - Aujourd'hui, j'ai trouvé onze coquillages. Hier, neuf. Demain, je vise la baleine.
        - Mon record : un château avec quatre tours. Un crabe s'est installé dedans. Il ne paie même pas de loyer.
    }
    -> END
}
{ not rosa_vue:
    ~ rosa_vue = true
    Rosa : Attention au château ! ... Trop tard. Ce n'est rien, c'était la cuisine.
    Rosa : Je m'appelle Rosa. Je ramasse tout ce que la mer oublie. Hier, elle a oublié une botte. Une seule. Une belle botte de capitaine.
}
Rosa : Tu veux te battre ? Le sable, c'est parfait : quand on tombe, ça ne fait pas mal.
>>> proposer rosa
{ not accepte:
    Rosa : Alors tiens-moi cette pelle. ... Merci. Je la reprends.
    -> END
}
>>> combat rosa
{ victoire:
    ~ rosa_battue = true
    Rosa : Je suis tombée six fois, et c'était très confortable ! Tiens, la mer avait oublié ça aussi.
    >>> donner super_potion 1
- else:
    Rosa : Gagné ! Et mon château est toujours debout. Enfin, il est penché.
}
>>> soigner
-> END

=== dunes_sud ===
{ dunes_brouilleur_battu: -> END }
Derrière toi, quelqu'un souffle très fort. Près des caisses, un homme masqué essaie de pousser tout seul un chargement deux fois plus gros que lui.
>>> objectif dunes_brouilleur
>>> reculer 2.2 -12.4
-> END

=== brouilleur_dunes ===
{ dunes_brouilleur_battu: -> END }
>>> plan caisses_dunes
Brouilleur : Pousse, pousse... Les autres sont partis sans moi ! « On t'attend au port », qu'ils ont dit. Et ils ont pris la charrette !
{ caravane_partie: Brouilleur : Et en plus, on a trafiqué mon beau panneau. Quelqu'un a écrit un zéro à côté ! C'était toi ? }
Brouilleur : Tu veux savoir ce qu'il y a dans les caisses ? Il faudra passer devant moi. Et je suis très large !
>>> combat brouilleur_dunes
{ not victoire:
    Brouilleur : Et maintenant, aide-moi à pousser. ... Non ? Alors file !
    >>> plan jeu
    >>> reculer 1.4 -7.6
    >>> soigner
    -> END
}
~ dunes_brouilleur_battu = true
Brouilleur : Garde-les, elles sont vides ! Les pleines sont déjà au port, bien rangées, avec un gardien. Un gros gardien. Qui a toujours faim.
Brouilleur : ... Pourquoi je raconte toujours tout ?
>>> fuir brouilleur_dunes 3.4 -2.4
>>> actualiser
>>> soigner
>>> plan jeu
>>> objectif vers_sablier
-> END

// =============== LES MAISONS ===============
// On y entre librement. Les coffrets et leurs indices sont dans contenu/maisons.json ; ici, seulement ceux qui y habitent.
=== fanchon ===
{ not fanchon_vue: -> premiere }
{ coffrets == 15 && not fanchon_final: -> finale }
{ coffrets == 15:
    Fanchon : Quinze coffrets sur quinze. J'ai dû en parler à toute ma famille.
- else:
    Fanchon : { coffrets == 0:Aucun coffret ouvert pour l'instant ? Prends ton temps. Le bois n'est jamais pressé.|Tu en as ouvert {coffrets} sur 15 !}
    Fanchon : Si tu cherches, il y en a un {prochain}.
}
-> atelier
= premiere
~ fanchon_vue = true
Fanchon : Oh, une visite ! Pas sur cette chaise-là, elle sèche. Et ne regarde pas trop le tabouret, il est timide.
Fanchon : Moi, c'est Fanchon. Je suis ébéniste : je fabrique des meubles. La Fermière me prête sa grange, je lui répare ses barrières.
Fanchon : J'ai caché quinze coffrets dans les maisons du pays. Dans chacun, il y a un meuble.
Fanchon : Un par maison... et parfois un autre à l'étage. Si tu vois un escalier, monte !
Fanchon : Comment un meuble tient dans un coffret ? Il est très bien plié.
Fanchon : Le code est toujours dans la pièce. Il faut lire, regarder, et réfléchir un peu. Essaie chez toi, c'est un bon début.
Fanchon : Ce que tu gagnes part directement dans ta chambre : chez toi, la porte du fond. Tu y ranges tout comme tu veux.
-> atelier
= atelier
Fanchon : Et si tu as quelques écus, je vends aussi des meubles sans énigme. Tu veux voir ?
>>> proposer meublerie
{ accepte:
    >>> acheter meublerie
    { victoire: Fanchon : Prends-en soin. Ils t'aiment déjà.}
- else:
    Fanchon : Pas de souci. Les meubles, ça ne s'en va pas tout seul.
}
-> END
= finale
~ fanchon_final = true
Fanchon : Attends... Quinze ? Tu les as ouverts tous les quinze ?!
Fanchon : Je croyais que personne n'y arriverait. J'avais même prévu un discours pour consoler les gens.
Fanchon : Tiens. C'est ma plus belle pièce. Je ne l'ai jamais vendue, parce que personne n'en veut dans sa chambre.
>>> meuble baignoire
Fanchon : Ne me remercie pas. Remplis-la.
-> END

=== jeanne ===
{ not jeanne_vue:
    ~ jeanne_vue = true
    Jeanne : Entre, entre, {prenom} ! C'est ouvert, ici c'est toujours ouvert. Timéo garde encore le chemin ? Il a mis son bonnet, au moins ?
    Jeanne : Prends un cookie. Prends-en deux, tu as l'air fatigué. C'est cette nuit qui n'en finit pas... { etape >= 9: enfin, qui n'en finissait pas.}
    Jeanne : Ah, le coffret ? C'est Fanchon qui l'a laissé. Elle m'a dit de ne pas t'aider. Je lui ai promis. Mais la recette est sur le pupitre, hein.
- else:
    Jeanne : L'horloge ? Elle s'est arrêtée quand j'ai commencé ma tarte. Je ne la fais pas réparer : il est toujours l'heure du goûter.
    { etape >= 2:
        Jeanne : Tes petites bêtes ont l'air de tenir à peine debout. Allez, tout le monde sur le tapis.
        >>> soigner
    }
}
-> END

=== ondine ===
{ not ondine_vue: -> premiere }
Ondine : {&Te revoilà ! On change de tête, aujourd'hui ?|Entre, entre ! J'ai justement trop de tissu et pas assez d'idées.|Ah ! Le miroir demandait de tes nouvelles.}
-> essayer
= premiere
~ ondine_vue = true
Ondine : Bienvenue au salon ! Moi, c'est Ondine. Je couds, je teins, je coiffe. Et je mets des aiguilles partout, regarde où tu t'assois.
Ondine : Tu voyages toujours dans la même tunique ? On va arranger ça. Devant mon miroir, tu essaies tout ce que tu veux. Essayer, c'est gratuit.
Ondine : Et quand quelque chose te plaît, on le fabrique ensemble. Tu plies, tu coupes, tu mélanges les couleurs.
Ondine : Je ne vends rien de tout fait. Un vêtement que l'on a cousu soi-même, on ne le perd jamais.
>>> miroir
Ondine : Tiens, prends ce miroir pour ta chambre. Chez toi, tu pourras te changer quand tu veux, avec tout ce que tu as fabriqué ici.
>>> meuble miroir
Ondine : Et reviens me voir. J'ai des idées de couleurs qui n'existent pas encore.
-> END
= essayer
>>> miroir
Ondine : {&Ça, c'est quelqu'un qui a du style. Reviens quand tu veux !|Mon miroir est jaloux. Il voudrait être à ta place.|Parfait. Même les Familiers vont se retourner.}
-> END

=== barnabe ===
{ not barnabe_vu:
    ~ barnabe_vu = true
    Barnabé : Bienvenue à l'auberge ! Quatre chambres prises ce soir. Lesquelles ? Regarde les clés : si elle n'est plus là, c'est que quelqu'un dort.
    Barnabé : Mes clients d'aujourd'hui sont des farceurs. Je demande un numéro de chambre, ils me répondent par une devinette. Tout est dans le registre.
    Barnabé : Fanchon a trouvé ça si drôle qu'elle en a fait un code.
- else:
    Barnabé : Assieds-toi près du feu. Pour les Familiers, c'est la maison qui offre.
    Barnabé : La grande chambre est libre, à l'étage. Tu peux monter voir. Ne saute pas sur les lits.
}
>>> soigner
Tes Familiers ont repris toutes leurs forces.
-> END

=== brune ===
{ not brune_vue:
    ~ brune_vue = true
    Brune : Attention, c'est chaud. Ça aussi. Ça aussi. En fait, ne touche à rien.
    Brune : Je suis Brune, la forgeronne. C'est moi qui frappe les boucliers du capitaine Armand. Il en casse beaucoup.
    Brune : Fanchon voulait un code solide. Alors on l'a gravé dans le fer. En trois morceaux, un peu partout dans la forge.
- else:
    Brune : Un bon bouclier, c'est comme un bon nombre : il faut qu'il tombe juste. Sinon, il se casse.
}
-> END

// =============== CHAPITRE 9 : L'ÎLE DE L'AUBE, LE TOURNOI ===============
=== depart_ile ===
// Le navire de Coralie : il relie Port-Sablier et l'île de l'Aube, dans les deux sens.
{ etape == 49:
    Coralie : La mer est haute, la brume se lève, et j'ai mes deux bottes. Prochain arrêt : l'île de l'Aube, son Tournoi et son Sanctuaire !
- else:
    Coralie : On retourne sur l'île ? Le navire connaît le chemin par cœur, maintenant.
}
>>> proposer ile
{ not accepte:
    Coralie : Pas de souci. Je recompte mes caisses, en attendant.
    -> END
}
{ etape == 49 && aubelion == 3 && not reve_cage:
    ~ reve_cage = true
    Le navire quitte le port. Tu t'assois contre un mât, et la mer te berce...
    >>> reve cage
    Il est là. Dans le noir, derrière des barreaux. Sa lumière est toute petite, comme une veilleuse.
    Il a posé un éclat brillant devant lui. Il attend que quelqu'un pose l'autre.
    >>> reve fin
    Coralie : Terre ! ... Tu as dormi ? Tu serrais le poing très fort.
}
>>> voyager sanctuaire 0 -13.6 4
{ etape == 49: -> arrivee_ile }
-> END

=== coralie_ile ===
{ etape >= 56 && etape <= 60:
    Coralie : Partir maintenant ? Ce soir ? Jamais de la vie. Il se passe quelque chose, sur cette île.
    -> END
}
{ etape < 56:
    Coralie : Je garde le navire. Et j'entends tout d'ici : le public fait plus de bruit que la mer !
- else:
    Coralie : Le soleil sur l'eau, comme ça... Je n'avais jamais vu la mer de cette couleur.
}
Coralie : Tu veux que je te ramène à Port-Sablier ?
>>> proposer retour_port
{ not accepte:
    Coralie : Tu as raison. On est bien, ici.
    -> END
}
>>> voyager sablier -13.6 -1.2 2
-> END

=== arrivee_ile ===
{ etape != 49: -> END }
~ etape = 50
>>> actualiser
>>> plan arrivee_ile
{ aubelion == 3: Une île ronde, piquée de lumières. Des tentes, une arène, des torches partout. Et tout en haut, une balance dorée, plus grande qu'une maison. | Une île ronde, couverte de fleurs. Des tentes de toutes les couleurs, une arène, des bannières. Et tout en haut, une balance dorée, plus grande qu'une maison. }
Malo : {prenom} ! Tu es là ! Tu as vu la foule ? Il y a des gens de Givrepic. Ils ont apporté des coussins. En neige.
{ aubelion == 3: Malo : Les gens ont peur, mais ils sont venus quand même. Ysée dit que c'est ici que le jour doit revenir. Alors tout le monde attend. }
Malo : On est quatre à avoir tous nos Emblèmes : toi, moi, Inès et Rémi. Il n'y aura qu'un seul nom sur le trophée.
Malo : Va voir Octave, le héraut. C'est lui qui annonce tout. Il est au sautoir, à droite de l'arène. Tu ne peux pas le rater : son chapeau parle avant lui.
>>> plan jeu
>>> objectif octave
-> END

=== octave ===
{ etape == 50: -> octave_saut }
{ etape == 51:
    Octave : Rémi t'attend au milieu de l'arène ! Il sautille sur place. Il va s'user avant le début.
    -> END
}
{ etape == 52: -> octave_urne }
{ etape == 53:
    Octave : Inès t'attend dans l'arène. Elle, elle ne sautille pas. Elle te regarde. C'est pire.
    -> END
}
{ etape == 54: -> octave_gradins }
{ etape == 55:
    Octave : Mesdames, messieurs... Non. Je garde ma voix. File dans l'arène, Malo t'attend !
    -> END
}
{ etape < 61:
    Octave : Moi, sans voix ? Oui. C'est la première fois. Note la date.
    -> END
}
Octave : J'ai crié si fort quand le soleil s'est levé que mon chapeau est tombé dans la mer. J'en ai trois autres.
-> END

=== octave_saut ===
{ not octave_vu:
    ~ octave_vu = true
    >>> plan sautoir
    Octave : OYEZ ! Oyez ! Voici le Tournoi de l'Aube ! ... Pardon. Je ne sais pas parler doucement. Je suis Octave, le héraut.
    Octave : Tu tombes bien. Le Tournoi s'ouvre par le concours de saut. Les Familiers ont sauté, j'ai noté leurs sauts, et là... un coup de vent. Pfuit. Tous les drapeaux par terre !
    Octave : Un drapeau, ça se plante là où le Familier a posé les pattes. Pas à côté. Sur cette île, on ne plaisante pas avec les mesures.
    Octave : Il y a cinquante ans, un arbitre s'est trompé en pleine finale. On n'en parle jamais. Depuis, tout est mesuré, et par quelqu'un de l'extérieur. Aujourd'hui, c'est toi.
- else:
    Octave : Les drapeaux sont toujours par terre. Je les ai comptés. C'est tout ce que j'ai fait.
}
>>> defi saut
{ not victoire:
    Octave : Prends ton temps ! Je vais raconter une blague au public. J'en ai une. Une seule.
    >>> plan jeu
    -> END
}
~ etape = 51
>>> actualiser
>>> plan sautoir
Octave : OYEZ ! Les drapeaux sont à leur place ! Le concours de saut a son podium !
Octave : Et maintenant, les duels. Ta première rencontre : Rémi. Il est déjà dans l'arène. Il y est depuis hier, en fait.
>>> soigner
>>> plan jeu
>>> objectif remi_tournoi
-> END

=== remi_tournoi ===
{ etape < 51: -> END }
{ etape > 51:
    Rémi : { etape >= 61: J'ai battu le record du plus long câlin avec un Familier. Il n'y avait pas d'épreuve. J'ai gagné quand même. | J'ai perdu, mais le public a crié mon nom. Enfin, un nom qui ressemblait. }
    -> END
}
{ not remi_t_vu:
    ~ remi_t_vu = true
    >>> plan arene
    Rémi : Te voilà ! Tu te souviens de Montrempart ? Le 37e, celui qui ne rentrait dans aucun rang. J'arrivais en retard, je perdais mes duels, je perdais mes chaussettes. C'est fini, tout ça !
    Rémi : Enfin, sauf les chaussettes.
- else:
    Rémi : On recommence ? Le public a adoré la fin. Surtout moi.
}
>>> proposer remi_tournoi
{ not accepte:
    Rémi : D'accord, je m'échauffe encore. Un, deux, un, deux...
    >>> plan jeu
    -> END
}
>>> combat remi_tournoi
{ not victoire:
    Rémi : J'ai gagné ?! Attends, j'ai gagné ? Octave a dit que ça ne compte pas tant que tu n'as pas dit ton dernier mot. Reviens !
    >>> soigner
    >>> plan jeu
    -> END
}
~ etape = 52
>>> soigner
Rémi : Bon. Tu es vraiment plus fort que moi. Mais regarde les gradins : ils applaudissent les deux !
Octave : Quel duel ! QUEL DUEL ! Viens me voir au bord de l'arène. Le tirage au sort t'attend.
>>> plan jeu
>>> actualiser
>>> objectif octave_urne
-> END

=== octave_urne ===
{ not urne_vue:
    ~ urne_vue = true
    >>> plan arene
    Octave : Avant les demi-finales, on tire au sort celui qui attaquera en premier. Une boule corail, c'est toi. Une boule azur, c'est Inès.
    Octave : Tout le monde doit avoir la même chance. Mais quelqu'un a préparé l'urne avant moi... et je la trouve bizarre. Viens regarder dedans.
- else:
    Octave : L'urne est là, les boules aussi, le public aussi. Il ne manque que toi.
}
>>> defi urne
{ not victoire:
    Octave : Je pose le couvercle. Personne n'y touche. Même pas moi. Et pourtant, ça me démange.
    >>> plan jeu
    -> END
}
~ etape = 53
>>> actualiser
>>> plan arene
Octave : Un tirage juste, enfin ! C'est curieux, tout de même. Qui a bien pu remplir cette urne de travers ?
Octave : Seuls les membres du Conseil ont la clé... Bah ! Une étourderie, sûrement. EN PISTE, Inès !
>>> soigner
>>> plan jeu
>>> objectif ines_tournoi
-> END

=== ines_tournoi ===
{ etape < 53:
    Inès : Je regarde les autres duels. On apprend plus en regardant qu'en parlant. Chut.
    -> END
}
{ etape > 53:
    Inès : { etape >= 61: J'ai noté tout ce qui s'est passé cette nuit. Onze pages. Un jour, ça fera un livre. | Tu m'as battue, alors gagne la finale. Comme ça, je pourrai dire que j'ai perdu contre le meilleur nom du trophée. }
    -> END
}
{ not ines_t_vue:
    ~ ines_t_vue = true
    >>> plan arene
    Inès : J'ai regardé tous tes duels. Tu calcules, puis tu frappes. Les autres font l'inverse.
    Inès : Moi aussi, je calcule. Voyons qui de nous deux se trompe en premier.
- else:
    Inès : J'ai noté tes erreurs. Il y en a trois. Tu veux essayer de m'en montrer moins ?
}
>>> proposer ines_tournoi
{ not accepte:
    Inès : Prends ton temps. Je relis mes notes.
    >>> plan jeu
    -> END
}
>>> combat ines_tournoi
{ not victoire:
    Inès : Tu y étais presque. Repose tes Familiers, et reviens. Je préfère gagner contre toi en forme.
    >>> soigner
    >>> plan jeu
    -> END
}
~ etape = 54
>>> soigner
Inès : Zéro erreur. Je vais devoir changer de page. Bravo.
Octave : ET VOILÀ NOTRE FINALE ! {prenom} contre Malo ! ... Oh non. Les gradins. Viens vite, c'est la pagaille !
>>> plan jeu
>>> actualiser
>>> objectif octave_gradins
-> END

=== octave_gradins ===
{ not gradins_vus:
    ~ gradins_vus = true
    >>> plan gradins
    Octave : Tout le monde veut voir la finale ! Ils sont venus de trois villages, et ils ont tous les pieds sur les pieds de quelqu'un.
    Octave : Le Conseil a donné des parts, pour qu'il n'y ait pas de dispute. Là, c'est écrit : 50 % des places pour ceux de Mirelac...
    Octave : Le petit signe, ça se lit « pour cent ». 50 %, ça veut dire 50 places sur 100. Mais moi, des places, j'en ai 20 ! Pas 100 !
    Octave : 50 sur 100, c'est la moitié. Alors la moitié de 20... Tu vois l'idée ? Aide-moi à faire asseoir tout ce monde.
- else:
    Octave : Ils sont toujours debout. Il y en a un qui est debout sur moi.
}
>>> defi gradins
{ not victoire:
    Octave : Une pause ? D'accord. Mais ils chantent, maintenant. Et ils ne connaissent qu'une chanson.
    >>> plan jeu
    -> END
}
~ etape = 55
>>> actualiser
>>> plan gradins
Octave : Assis ! Tous assis ! Je pourrais pleurer. Écoute ce silence... Bon, il est déjà fini.
Octave : LA FINALE ! Dans l'arène ! {prenom} contre Malo !
>>> soigner
>>> plan jeu
>>> objectif malo_finale
-> END

=== malo_ile ===
{ etape < 55:
    Malo : { etape >= 54: J'ai gagné ma demi-finale ! Trois Familiers K.O., et j'ai à peine pleuré. On se retrouve en finale, {prenom} ! | J'attends mon tour. J'ai mangé, j'ai dormi, j'ai mangé. Je suis au maximum. }
    -> END
}
{ etape == 55: -> malo_finale }
{ etape < 61:
    Malo : Je ne quitte pas les Pierres des yeux. Même quand je cligne, je cligne un œil après l'autre.
    -> END
}
Malo : On rentre au village quand tu veux. Ou pas tout de suite. Il paraît qu'il reste des Familiers dorés, là-haut, dans les herbes. Enfin, des Familiers.
-> END

=== malo_finale ===
{ not malo_f_vu:
    ~ malo_f_vu = true
    >>> plan arene
    Malo : Tu te rappelles notre premier duel ? À l'atelier d'Ysée, en pleine nuit. J'avais dit : « Un jour, on fera ça devant tout le pays. »
    Malo : Bon, je n'avais rien dit du tout. Mais je l'avais pensé très fort.
    Malo : Alors on y va à fond, d'accord ? Et après, quoi qu'il arrive, on mange de la tarte.
- else:
    Malo : Encore ? Avec plaisir. J'ai le bras qui fatigue, à force de saluer.
}
>>> proposer malo_finale
{ not accepte:
    Malo : Respire un bon coup. Moi aussi, je respire. On respire bien, hein ?
    >>> plan jeu
    -> END
}
>>> combat malo_finale
{ not victoire:
    >>> geste malo_ile Cheer
    Malo : J'ai... Non. Non, non. Je ne veux pas gagner parce que tu as glissé sur un calcul. On la refait. Octave est d'accord !
    >>> soigner
    >>> plan jeu
    -> END
}
~ etape = 56
>>> soigner
>>> geste malo_ile Hit_A
Malo : ... Je suis trop content. C'est bizarre, non ? J'ai perdu et je suis content.
Octave : MESDAMES ET MESSIEURS... LE NOM GRAVÉ SUR LE TROPHÉE DE L'AUBE... {prenom} !
>>> donner trophee 1
Les gradins se lèvent d'un seul coup. On crie ton nom jusque sur le navire de Coralie. Même les mouettes ont l'air de le savoir.
Malo : Bon. La tarte, maintenant.
>>> crepuscule
>>> plan banquet
{ aubelion == 3: On rajoute du bois dans les braseros. Pour un soir, plus personne ne regarde le ciel noir. | Le soir tombe sur l'île. On allume les braseros. } Sous les tentes, une longue table t'attend, et tous les champions sont là.
>>> plan jeu
>>> objectif banquet
-> END

=== ysee_ile ===
{ etape < 56: -> END }
{ etape == 56: -> banquet }
{ etape == 57:
    Ysée : Je suis juste derrière toi. Va parler à Solenne, près de la Grande Balance. Et ouvre l'œil.
    -> END
}
{ etape == 58: -> vesper_rite }
{ etape == 59: -> faussaire_rite }
{ etape == 60: -> pierres }
>>> soigner
Ysée : Le jour où tu as couru derrière ce voleur, avec ta petite lanterne, je me suis dit : « Ce sera long. » J'avais raison. Et j'ai eu raison d'attendre.
-> END

=== banquet ===
{ not banquet_vu:
    ~ banquet_vu = true
    >>> plan banquet
    Ysée : Assieds-toi, {fille:ma petite|mon petit}. À la meilleure place. Tu l'as gagnée.
    Armand : Il y a de la tarte. Mais il y a moins de tartes que de monde. C'est un siège, et on n'a pas assez de vivres.
    Iris : On coupe. En parts bien égales. Si quelqu'un a une miette de plus que moi, je le saurai.
- else:
    Ysée : Les tartes refroidissent, et Iris surveille les miettes. On coupe ?
}
>>> defi tartes
{ not victoire:
    Armand : Repli ! On reprendra le siège plus tard.
    >>> plan jeu
    -> END
}
>>> plan banquet
Sorel : Mmmh. On ne parle jamais bien le ventre vide. Maintenant, écoutez-moi. Ce ne sont pas des bandits qui font ces fausses Pierres. C'est un travail d'orfèvre.
Alba : L'homme qui est venu voir ma Pierre avait une petite balance dans une mallette. Il recomptait tout trois fois. Et il a gardé son écharpe jusqu'au nez. Je n'ai jamais vu son visage.
Iris : Chez moi aussi, quelqu'un est venu. Pour « vérifier ». Avec une écharpe, mais chez moi, tout le monde en a une. Il a essuyé ses pieds avant d'entrer. Dans un palais de glace.
Armand : Chez moi, il s'est fait passer pour un conseiller. Toujours sous sa capuche. Il disait venir de la part du Conseil. Il a volé ma Pierre. Et la semaine dernière, le Conseil me l'a rendue. « Retrouvée. » Sans dire où.
Ysée : Le Tournoi devait avoir lieu au printemps. Une seule personne avait le droit d'en changer la date.
Personne ne dit plus rien. On entend seulement la mer. Et, un peu plus loin, quelqu'un qui compte à voix basse. Un, deux, trois. Un, deux, trois.
Solenne : C'est l'heure. Les huit Pierres sont sur les socles. Montez au Sanctuaire. Le Rite commence.
~ etape = 57
>>> actualiser
>>> soigner
>>> plan jeu
>>> objectif solenne
-> END

=== solenne ===
{ etape < 57:
    Solenne : Je suis Solenne, gardienne du Sanctuaire. On ne passe pas avant l'heure du Rite. Les Pierres dorment. Toi, va jouer.
    -> END
}
{ etape == 57: -> rite }
{ etape == 58: -> vesper_rite }
{ etape == 59: -> faussaire_rite }
{ etape == 60: -> pierres }
Solenne : Vingt ans que je veille ici, et je n'avais jamais applaudi. Ne le répète pas.
-> END

=== rite ===
{ not rite_vu:
    ~ rite_vu = true
    >>> plan rite
    Solenne : Voici la Grande Balance. Une fois par an, on y pèse les huit Pierres d'Aube. Une vraie Pierre pèse 3 kilos. Pile. Depuis toujours.
    Anselme : Oui, oui. Je les ai déjà pesées ce matin. Trois fois ! Tout est en ordre. On peut passer au lever du soleil, n'est-ce pas ?
    Ysée : Ce matin, Maître Anselme ? Tout seul ?
    Anselme : Je... Le Conseil est très occupé. Et puis, une balance ne se presse jamais. Il vaut mieux ne pas la fatiguer.
    Solenne : Le Rite, c'est le Rite. Celui dont le nom est sur le trophée pèse les Pierres. Mes poids sont vieux. Celui de 3 kilos a roulé dans la mer, l'an dernier. À toi de t'en passer.
- else:
    Solenne : La Balance t'attend. Elle attend depuis mille ans, elle n'est plus à ça près.
    Anselme : On pourrait aussi aller se coucher. Je dis ça, je ne dis rien.
}
>>> defi pesee
{ not victoire:
    Solenne : Redescends un peu, regarde la mer. La Balance ne bouge pas.
    >>> plan jeu
    -> END
}
~ etape = 58
>>> objectif vesper
>>> plan rite
Ysée : 2,4 kilos. La même masse que les fausses Pierres de Sorel. C'est du verre.
Solenne : C'est impossible. Personne n'est entré ici aujourd'hui. Personne, sauf...
Tout le monde se tourne vers la même personne. Elle compte les nuages. Trois fois.
Malo : « J'échangerai les autres Pierres moi-même, le jour du Tournoi, sur la Grande Balance. » Signé F. C'est vous ! C'est VOUS, le Faussaire !
Anselme : Baissez d'un ton, jeune homme. On n'accuse pas un membre du Conseil sur une affaire de quelques grammes. ... Vesper ? Maintenant, s'il vous plaît.
>>> actualiser
-> vesper_rite

=== vesper_rite ===
{ not vesper_r_vue:
    ~ vesper_r_vue = true
    >>> plan rite
    Vesper : Bonsoir. J'adore les cérémonies. On ne regarde jamais derrière les colonnes.
    Vesper : Tu m'as battue dans la grotte. J'y ai repensé tous les soirs. Ça m'a donné des cernes, et une bien meilleure équipe.
    { aubelion == 3: Vesper : Ton petit soleil ? Il est là, juste derrière. Il ne ronfle plus. Il attend quelqu'un, je crois. C'est attendrissant. }
- else:
    Vesper : Toujours debout ? Tu commences à m'agacer. Pour de vrai, cette fois.
}
>>> proposer vesper_rite
{ not accepte:
    Vesper : Je t'en prie. Je ne suis pas pressée. Lui non plus.
    >>> soigner
    >>> plan jeu
    >>> objectif vesper
    -> END
}
>>> combat vesper_rite
{ not victoire:
    Ysée : Recule, {prenom} ! Je soigne tes Familiers. Elle ment avec ses jauges, comme toujours. Compte avant de la croire.
    >>> soigner
    >>> plan jeu
    >>> objectif vesper
    -> END
}
~ etape = 59
>>> objectif faussaire
Vesper : ... Deux fois. Bien. Moi, je sais m'arrêter de compter. Bonne chance, patron.
>>> fuir vesper_ile 5 3
Ysée : Laisse-la filer. Viens ici, je soigne ton équipe. Le plus dur est devant toi.
>>> soigner
>>> actualiser
-> faussaire_rite

=== faussaire_rite ===
{ faussaire_battu: -> aubelion_rite }
{ not faussaire_vu:
    >>> plan rite
    Anselme : Assez.
    Il enlève ses petites lunettes. Il plie son mouchoir en trois. Et de sa mallette, il sort un masque.
    ~ faussaire_vu = true
    >>> actualiser
    Faussaire : Vous voulez savoir pourquoi ? Il y a cinquante ans, j'étais là. Dans cette arène. En finale. J'avais douze ans.
    Faussaire : J'avais gagné. L'arbitre s'est trompé en comptant. Je l'ai dit. J'ai refait le calcul devant lui. Trois fois. Et tout le monde a ri.
    Faussaire : Alors j'ai compris. Personne ne vérifie. Jamais. On peut dire n'importe quel nombre, si on le dit avec le sourire.
    Faussaire : Sans les Pierres, plus une mesure ne sera juste. Et ce jour-là, enfin, tout le monde sera obligé de recompter !
- else:
    Faussaire : Encore ? Compte donc tes chances, avant de compter mes Familiers.
}
>>> proposer faussaire
{ not accepte:
    Faussaire : Sage décision. Le soleil peut attendre. Il attend très bien.
    >>> soigner
    >>> plan jeu
    >>> objectif faussaire
    -> END
}
>>> combat faussaire
{ not victoire:
    Ysée : Reviens près de moi ! Il mélange tout : l'armure, le givre, le reflet, la marée. Une seule chose à la fois, et tu l'auras.
    >>> soigner
    >>> plan jeu
    >>> objectif faussaire
    -> END
}
~ faussaire_battu = true
>>> soigner
-> aubelion_rite

=== aubelion_rite ===
// Le dernier duel : on ne bat pas l'Aubélion, on le libère.
{ not chaines_vues:
    ~ chaines_vues = true
    >>> plan rite
    Le Faussaire recule. Son masque est de travers. Il pose la main sur un drap noir, derrière la Balance.
    Faussaire : Tu calcules bien. Très bien, même. Mais il me reste une chose que personne n'a jamais su compter.
    >>> plan cage
    >>> cage 0.2 18.5
    Il tire le drap. Une cage. Et dedans, une toute petite lumière.
    { aubelion == 3: L'Aubélion. Il a maigri. Il te voit, et ses oreilles se lèvent. | C'est un Aubélion, la bête qui marche devant le soleil. Vesper l'a attrapé au bord d'un lac, et la nuit n'a plus voulu finir. }
    Faussaire : Il ne voulait pas se battre. Alors je l'ai aidé à vouloir.
    >>> ouvrir
    La cage s'ouvre. Cinq chaînes en sortent, et chacune est faite de nombres. L'Aubélion avance. Ce n'est pas lui qui marche : ce sont elles.
- else:
    >>> cage 0.2 18.5
    >>> ouvrir
    Faussaire : Encore toi ? Il ne tient debout que par mes chaînes. Et mes chaînes tiennent bien.
    { chaines_cassees > 0: Ysée : Ne l'écoute pas ! Celles que tu as défaites ne se sont pas refermées. Continue ! }
}
>>> objectif aubelion
>>> proposer aubelion
{ not accepte:
    L'Aubélion gémit tout doucement. Il t'attend.
    >>> soigner
    >>> plan jeu
    -> END
}
>>> combat aubelion
{ not victoire:
    ~ chaines_essais = chaines_essais + 1
    Ysée : Reviens près de moi ! Prends ton temps. Une chaîne défaite, c'est pour toujours. Il en reste moins qu'avant.
    >>> soigner
    >>> plan jeu
    -> END
}
~ aubelion = 4
~ etape = 60
>>> soigner
>>> objectif pierres
>>> plan cage
>>> liberer
>>> actualiser
L'Aubélion se secoue, comme un chien qui sort de l'eau. Des nombres tombent de son poil, et ils s'éteignent un par un.
Il pourrait partir. Personne ne le retient plus. Il fait trois pas vers les colonnes. Il s'arrête. Et il revient s'asseoir à côté de toi.
Malo : Il est... Il est resté. Il est resté tout seul !
>>> plan rite
Le masque tombe sur les pavés. Il fait un tout petit bruit. Dessous, il y a un vieux monsieur fatigué.
>>> actualiser
Anselme : Cinquante ans... Cinquante ans à recompter. Et c'est un enfant qui vérifie mes calculs.
Ysée : Anselme. J'étais dans les gradins, ce jour-là. J'avais compté, moi aussi. Tu avais raison. Et je n'ai rien dit. J'ai eu honte pendant cinquante ans.
Anselme : ... Vous aviez compté ?
Ysée : Deux fois. J'aurais dû me lever. Je te demande pardon.
Il ne répond pas. Il ouvre sa mallette. Les vraies Pierres sont là, chacune dans son mouchoir plié en trois.
Anselme : Reprenez-les. Elles sont lourdes. Elles l'ont toujours été.
-> pierres

=== pierres ===
{ not pierres_vues:
    ~ pierres_vues = true
    >>> plan rite
    Solenne : La nuit devrait être finie depuis longtemps. L'Aubélion est libre, mais il est trop fatigué pour marcher seul devant le soleil. Il lui faut les Pierres.
    Solenne : Un nombre est gravé sur chacune. On les pose de la plus petite à la plus grande, de gauche à droite. C'est le dernier geste du Rite. Il est pour toi.
- else:
    Solenne : Les Pierres sont tièdes. Elles t'attendent.
}
>>> defi socles
{ not victoire:
    Solenne : La nuit est longue. Elle le sera encore quand tu reviendras.
    >>> plan jeu
    >>> objectif pierres
    -> END
}
~ etape = 61
-> lever_soleil

=== lever_soleil ===
>>> plan lever
>>> lever
La première lumière touche la Balance, puis les colonnes, puis ton visage. Sur la mer, on dirait que quelqu'un déroule un tapis d'or.
Anselme : Il est à l'heure. À la seconde près. J'ai compté. ... Une seule fois.
Ysée : Tu viendras au village, Anselme. J'ai une classe pleine d'enfants qui oublient les retenues. Il leur faut quelqu'un qui recompte.
Malo : Eh ! Regardez l'Aubélion ! Il marche devant ! Il a montré le chemin au soleil, et maintenant... il redescend !
>>> rejoindre aubelion 52
Il revient vers toi en trottant. Il pose un petit éclat brillant devant tes pieds. Puis il te regarde, il bâille, et il s'assoit sur ta chaussure.
Solenne : Personne ne possède un Aubélion. C'est lui qui choisit avec qui il marche. En mille ans, je crois bien que tu es {fille:la première|le premier}.
Malo : Et Vesper ? Elle court toujours !
Ysée : Elle court. Mais maintenant, partout dans le pays, les gens savent compter. Il lui faudra courir longtemps.
>>> generique
>>> fin tournoi
>>> plan jeu
>>> actualiser
>>> objectif rien
-> END

=== anselme_ile ===
{ etape < 57:
    { not anselme_ile_vu:
        ~ anselme_ile_vu = true
        Anselme : Un, deux, trois. Un, deux, trois. Un, deux... Oh, {prenom}. Bonjour. Je vérifie que ce trophée a bien deux anses. Il en a deux. J'ai recompté.
        Anselme : C'est un beau Tournoi, n'est-ce pas ? J'ai joué ici, moi aussi, quand j'étais petit. Une seule fois.
    - else:
        Anselme : Mes balances sont prêtes, mes mouchoirs sont pliés, tout est en ordre. Bonne chance. Et compte bien. On ne compte jamais assez bien.
    }
    -> END
}
{ etape == 57:
    Anselme : Vous n'allez pas vraiment tout repeser ? À cette heure-ci ?
    -> END
}
{ etape == 58:
    Anselme : Ne me regardez pas comme ça. Regardez Vesper, plutôt. Elle adore ça.
    -> END
}
{ etape == 59: -> faussaire_rite }
{ etape == 60:
    Anselme : Posez-les. S'il vous plaît. J'aimerais voir ça.
    -> END
}
Anselme : J'ai fait mes excuses à tout le monde. Trois fois. Armand m'a dit qu'une seule suffisait. Je vais essayer de m'habituer.
-> END

=== armand_ile ===
Armand : { etape < 61: Une bonne défense, c'est des murs. Un bon banquet, c'est des tartes. La vie est simple. | La Pierre du Rempart rentre à la maison. Je la porterai moi-même. Sur le dos. Jusqu'en haut. }
-> END
=== iris_ile ===
Iris : { etape < 61: Il fait trop chaud, ici. Mais la tarte est bonne. | J'ai dormi dehors, sans manteau. Je me sens toute molle. C'est ça, le soleil ? }
-> END
=== alba_ile ===
Alba : { etape < 61: Tout le monde se ressemble un peu, la nuit. Regarde bien qui est qui. | Le soleil a un reflet dans la mer. Pour une fois, je ne sais pas lequel est le plus beau. }
-> END
=== sorel_ile ===
Sorel : { etape < 61: Je mange, je pense. Je pense, je mange. Ça avance. | Le vieux travaille bien, tu sais. Ses fausses Pierres étaient presque parfaites. Je lui ai proposé une place à l'atelier, le mardi. }
-> END
=== soin_ile ===
>>> soigner
Soigneuse : Voilà, tes Familiers sont tout neufs. Entre deux duels, passe toujours par ma tente. L'eau vient de la source, et la caresse vient de moi.
-> END

// --- les dresseurs facultatifs (maj_defis.py) ---

=== lila ===
{ not lila_vu:
    ~ lila_vu = true
    Lila : Oh, tu as un vrai Familier ! Moi aussi, je suis dresseuse. Depuis ce matin.
}
{ lila_battu:
    Lila : Un jour, j'aurai quatre Familiers. Et l'arbre en aura un aussi.
    >>> soigner
    -> END
}
Lila : Tu veux bien faire un duel contre moi ? Je suis presque sûre de connaître les règles.
>>> proposer lila
{ not accepte:
    Lila : D'accord. Je continue de m'entraîner contre cet arbre, alors.
    -> END
}
>>> combat lila
{ victoire:
    { not lila_battu:
        ~ lila_battu = true
        Lila : J'ai perdu ! C'était trop bien ! Tiens, maman m'en avait donné une en trop.
        >>> donner potion 1
    - else:
        Lila : Encore gagné ! On ne t'arrête plus.
    }
- else:
    Lila : J'ai gagné ? J'ai gagné ! L'arbre va être fier de moi. Viens, je soigne tes Familiers.
}
>>> soigner
-> END

=== basile ===
{ not basile_vu:
    ~ basile_vu = true
    Basile : Approchez, approchez ! La Roue de Basile ! On perd, on gagne, mais on ne s'ennuie jamais !
}
{ basile_battu:
    Basile : Une grande roue impressionne. Mais c'est la part d'or qui compte. Encore un tour ?
- else:
    Basile : Un duel à la roue, ça te tente ? Avant chaque coup, tu choisis ta roue. Il faut avoir l'œil !
}
>>> proposer basile
{ not accepte:
    Basile : Reviens quand tu veux. La roue tourne, mais elle ne s'en va pas !
    -> END
}
>>> combat basile
{ victoire:
    { not basile_battu:
        ~ basile_battu = true
        Basile : Quel œil ! Tu sais lire une roue avant qu'elle tourne. Voilà ton lot !
        >>> donner super_potion 1
    - else:
        Basile : Encore gagné ! On ne t'arrête plus.
    }
- else:
    Basile : La maison gagne cette fois. Allez, je soigne tes Familiers, c'est offert par la maison.
}
>>> soigner
-> END

=== odette ===
{ not odette_vu:
    ~ odette_vu = true
    Odette : Tiens, quelqu'un qui marche vite. Moi, je réfléchis longtemps, et je marche après.
}
{ odette_battu:
    Odette : Quand un Familier atteint le niveau 10, il apprend une tactique. Garde-la pour le bon moment.
    >>> soigner
    -> END
}
Odette : Mes Familiers connaissent tous une tactique. Saurais-tu les déjouer ?
>>> proposer odette
{ not accepte:
    Odette : Prends ton temps. C'est d'ailleurs tout mon conseil.
    -> END
}
>>> combat odette
{ victoire:
    { not odette_battu:
        ~ odette_battu = true
        Odette : Tu as déjoué mes tours un par un. C'est du beau travail.
        >>> donner super_potion 1
    - else:
        Odette : Encore gagné ! On ne t'arrête plus.
    }
- else:
    Odette : Une tactique bien placée vaut trois coups pressés. Laisse-moi soigner tout ce monde.
}
>>> soigner
-> END

=== titouan ===
{ not titouan_vu:
    ~ titouan_vu = true
    Titouan : Chut ! J'entraîne mes Familiers à changer de place dans le noir. On est presque au point.
}
{ titouan_battu:
    Titouan : Regarde qui attend derrière l'adversaire. Tu sauras qui il va appeler.
    >>> soigner
    -> END
}
Titouan : Quatre Familiers, et aucun ne reste en danger ! Tu veux voir comment on tourne ?
>>> proposer titouan
{ not accepte:
    Titouan : Pas grave. On va répéter encore un peu.
    -> END
}
>>> combat titouan
{ victoire:
    { not titouan_battu:
        ~ titouan_battu = true
        Titouan : Tu as deviné qui allait sortir à chaque fois ! Comment tu fais ?
        >>> donner super_potion 1
    - else:
        Titouan : Encore gagné ! On ne t'arrête plus.
    }
- else:
    Titouan : On a tourné plus vite que toi ! Viens, je m'occupe de tes Familiers.
}
>>> soigner
-> END

=== colette ===
{ not colette_vu:
    ~ colette_vu = true
    Colette : Halte ! ... Pardon, c'est l'habitude. Je garde ce sablier depuis onze ans.
}
{ colette_battu:
    Colette : Compter les coups avant de frapper, c'est déjà gagner. On retourne le sablier ?
- else:
    Colette : Mon Lièvréclair prépare une tempête. Tu auras quelques coups pour l'arrêter, pas un de plus. Tu te sens de taille ?
}
>>> proposer colette
{ not accepte:
    Colette : C'est sage. Le sablier et moi, on ne bouge pas.
    -> END
}
>>> combat colette
{ victoire:
    { not colette_battu:
        ~ colette_battu = true
        Colette : Au dernier grain ! Voilà ce que j'appelle un plan.
        >>> donner tiers 1
    - else:
        Colette : Encore gagné ! On ne t'arrête plus.
    }
- else:
    Colette : Le temps passe vite, hein ? Je soigne tes Familiers, et on recommence quand tu veux.
}
>>> soigner
-> END

=== nassim ===
{ not nassim_vu:
    ~ nassim_vu = true
    Nassim : Zéro. C'est mon nombre préféré. Il est rond, il est calme, et personne ne le vise jamais.
}
{ nassim_battu:
    Nassim : Un coup trop fort, et la barre rebondit. Le plus dur, c'est l'avant-dernier coup. On rejoue ?
- else:
    Nassim : Chez moi, il faut arriver à zéro. Exactement. Tu veux essayer ?
}
>>> proposer nassim
{ not accepte:
    Nassim : Je comprends. Le zéro fait un peu peur, au début.
    -> END
}
>>> combat nassim
{ victoire:
    { not nassim_battu:
        ~ nassim_battu = true
        Nassim : Zéro pile. C'est magnifique. J'en ai presque les larmes aux yeux.
        >>> donner super_potion 1
    - else:
        Nassim : Encore gagné ! On ne t'arrête plus.
    }
- else:
    Nassim : Tu y étais presque. Presque zéro, c'est encore quelque chose. Viens, je te soigne.
}
>>> soigner
-> END

=== edmond ===
{ not edmond_vu:
    ~ edmond_vu = true
    Edmond : Ouf ! Monter ce col en armure, quelle idée. Mais je ne l'enlève jamais, elle est coincée.
}
{ edmond_battu:
    Edmond : Une armure ne laisse passer que des paquets entiers. Un coup qui tombe pile, et elle se brise.
    >>> soigner
    -> END
}
Edmond : Mes Familiers aussi sont en armure. Un petit duel, le temps que je reprenne mon souffle ?
>>> proposer edmond
{ not accepte:
    Edmond : Tu as raison, repose-toi. Moi aussi, je me repose.
    -> END
}
>>> combat edmond
{ victoire:
    { not edmond_battu:
        ~ edmond_battu = true
        Edmond : Mon armure n'a pas une bosse, et pourtant j'ai perdu. C'est un comble !
        >>> donner super_potion 1
    - else:
        Edmond : Encore gagné ! On ne t'arrête plus.
    }
- else:
    Edmond : Solide, hein ? Attends, je soigne tes Familiers. Si j'arrive à me baisser.
}
>>> soigner
-> END

=== runa ===
{ not runa_vu:
    ~ runa_vu = true
    Runa : Je dors dehors, je mange dehors, et je gagne mes duels dehors. Tu as froid, toi ?
}
{ runa_battu:
    Runa : La soupe est bonne. Elle est froide, mais elle est bonne.
    >>> soigner
    -> END
}
Runa : Bouge un peu, ça va te réchauffer ! Quatre contre toi, ça te va ?
>>> proposer runa
{ not accepte:
    Runa : Brrr, je vois. Reviens quand tu auras chaud.
    -> END
}
>>> combat runa
{ victoire:
    { not runa_battu:
        ~ runa_battu = true
        Runa : Bon. C'est moi qui fais la soupe, alors.
        >>> donner super_potion 1
    - else:
        Runa : Encore gagné ! On ne t'arrête plus.
    }
- else:
    Runa : Tu feras la soupe ! ... Je plaisante. Je soigne tes Familiers d'abord.
}
>>> soigner
-> END

=== violette ===
{ not violette_vu:
    ~ violette_vu = true
    Violette : Ne bouge plus ! Il y a deux moi. Une seule est vraie. ... Non, je te taquine, je suis toute seule.
}
{ violette_battu:
    Violette : Compte les pas jusqu'au miroir. Le vrai est aussi loin, de l'autre côté.
    >>> soigner
    -> END
}
Violette : Mes Familiers, eux, se cachent vraiment derrière leur reflet. Tu les trouveras ?
>>> proposer violette
{ not accepte:
    Violette : Tant pis. Mon reflet jouera avec moi.
    -> END
}
>>> combat violette
{ victoire:
    { not violette_battu:
        ~ violette_battu = true
        Violette : Tu as l'œil ! Même mon reflet a l'air vexé.
        >>> donner super_potion 1
    - else:
        Violette : Encore gagné ! On ne t'arrête plus.
    }
- else:
    Violette : Tu as tapé dans le vide, comme tout le monde. Allez, je soigne tes Familiers.
}
>>> soigner
-> END

=== hector ===
{ not hector_vu:
    ~ hector_vu = true
    Hector : Basile ? C'est mon frère ! Lui, il a pris les petites roues. Moi, j'ai pris les difficiles.
}
{ hector_battu:
    Hector : Pour comparer deux roues, imagine qu'elles ont le même nombre de parts. Un autre tour ?
- else:
    Hector : Mes roues sont pleines de pièges. Tu crois que tu sauras choisir la bonne ?
}
>>> proposer hector
{ not accepte:
    Hector : Je le dirai à Basile. Il va bien rire.
    -> END
}
>>> combat hector
{ victoire:
    { not hector_battu:
        ~ hector_battu = true
        Hector : Incroyable ! Même Basile se trompe avec celles-là. Surtout Basile, d'ailleurs.
        >>> donner tiers 1
    - else:
        Hector : Encore gagné ! On ne t'arrête plus.
    }
- else:
    Hector : Mes roues ne pardonnent pas. Mes potions, si : je soigne tes Familiers.
}
>>> soigner
-> END

=== suzon ===
{ not suzon_vu:
    ~ suzon_vu = true
    Suzon : Attention où tu mets les pieds, je trie mes poids ! Un gros, un petit, un gros...
}
{ suzon_battu:
    Suzon : Un gros, un petit, un gros... Zut, j'ai perdu le compte.
    >>> soigner
    -> END
}
Suzon : Chaque coup que mes Familiers reçoivent les rend plus lourds. Tu veux essayer de les bousculer ?
>>> proposer suzon
{ not accepte:
    Suzon : Alors aide-moi à trier ! Non ? Bon.
    -> END
}
>>> combat suzon
{ victoire:
    { not suzon_battu:
        ~ suzon_battu = true
        Suzon : Tout est par terre ! Je vais devoir tout trier encore une fois...
        >>> donner super_potion 1
    - else:
        Suzon : Encore gagné ! On ne t'arrête plus.
    }
- else:
    Suzon : Trop lourds pour toi ! Viens, je te soigne. Et je te prête un petit poids pour t'entraîner.
}
>>> soigner
-> END

=== idris ===
{ not idris_vu:
    ~ idris_vu = true
    Idris : Assieds-toi. Regarde le sable tomber de ma main. Le dernier grain, voilà ce qui m'intéresse.
}
{ idris_battu:
    Idris : Avant de frapper, demande-toi où tu veux être au coup suivant. On rejoue ?
- else:
    Idris : Je joue à pile zéro, comme mon ami Nassim. Mais mes Familiers sont plus coriaces. On joue ?
}
>>> proposer idris
{ not accepte:
    Idris : Le sable ne va nulle part. Reviens quand tu veux.
    -> END
}
>>> combat idris
{ victoire:
    { not idris_battu:
        ~ idris_battu = true
        Idris : Le dernier grain est tombé juste où il fallait. Bravo.
        >>> donner tiers 1
    - else:
        Idris : Encore gagné ! On ne t'arrête plus.
    }
- else:
    Idris : Le vent a tourné. Laisse-moi soigner tes Familiers, puis recommence.
}
>>> soigner
-> END

=== maelle ===
{ not maelle_vu:
    ~ maelle_vu = true
    Maëlle : La mer monte, la mer descend. Moi, je reste, et je gagne des duels entre les deux.
}
{ maelle_battu:
    Maëlle : La marée monte trois fois, puis elle redescend trois fois. Toujours pareil.
    >>> soigner
    -> END
}
Maëlle : Mes Familiers suivent la marée. Tu sauras lire les vagues ?
>>> proposer maelle
{ not accepte:
    Maëlle : Pas de souci. La prochaine vague arrive dans six heures.
    -> END
}
>>> combat maelle
{ victoire:
    { not maelle_battu:
        ~ maelle_battu = true
        Maëlle : Tu as frappé juste quand la mer était basse. Malin !
        >>> donner super_potion 1
    - else:
        Maëlle : Encore gagné ! On ne t'arrête plus.
    }
- else:
    Maëlle : La vague t'a eu ! Je soigne tes Familiers, et on les fait sécher.
}
>>> soigner
-> END

=== jonas ===
{ not jonas_vu:
    ~ jonas_vu = true
    Jonas : J'ai traversé onze tempêtes. La douzième, je l'ai apprivoisée. Elle dort dans mon Dracotempête.
}
{ jonas_battu:
    Jonas : Garde ta plus belle attaque pour le bon moment. C'est vrai aussi en mer. On remet ça ?
- else:
    Jonas : Si tu l'arrêtes avant qu'elle se réveille, je te tire mon chapeau. Et je n'aime pas le tirer. On y va ?
}
>>> proposer jonas
{ not accepte:
    Jonas : C'est ce que disent les gens raisonnables. Ils vivent vieux.
    -> END
}
>>> combat jonas
{ victoire:
    { not jonas_battu:
        ~ jonas_battu = true
        Jonas : Chapeau. Voilà, c'est fait. Je le remets, j'ai froid aux oreilles.
        >>> donner tiers 1
    - else:
        Jonas : Encore gagné ! On ne t'arrête plus.
    }
- else:
    Jonas : Personne ne l'arrête du premier coup. Je soigne tes Familiers, et tu réessaies.
}
>>> soigner
-> END

// L'HISTOIRE de Terres d'Aube, version 2D : Bourg-Aurore, la Route 1, Halle-Grain, la Route 2, la Grotte des Échos et Montrempart.
// « Nom : texte » = une réplique. Une ligne sans nom = le récit. « >>> » donne un ordre au jeu.
// etape : 0 début, 1 lanterne reçue, 2 atelier, 3 la Route 1 est ouverte, 4 Soigneuse rencontrée, 5 face au Brouilleur, 9 le soleil est levé,
//   10 le col est ouvert, 11 le Crieur a demandé de l'aide, 12 le marchand est démasqué, 13 l'Emblème du Grain est gagné,
//   14 la Route 2 est commencée, 15 le pont est réparé, 16 le faux péage est démasqué,
//   17 la grotte est ouverte, 18 la mine est libre, 19 les wagonnets sont partis, 20 le mur d'ombre est tombé, 21 Vesper est battue,
//   22 la sentinelle laisse entrer, 23 les soldats sont en rangs, 24 Margot a expliqué les armures, 25 Rémi est battu, 26 la porte aux boucliers est ouverte, 27 le capitaine Armand est battu.
// Après modification : node outils/histoire.mjs

VAR prenom = "Lou"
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
VAR anselme_vu = false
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
{ etape >= 9: Maman : Tu as vu ce lever de soleil ? Je n'en avais pas vu d'aussi beau depuis des années.}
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
    Fermière : 56 œufs, 9 boîtes pleines. Je m'en souviendrai, de ce calcul !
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
{ etape >= 9: Ysée : Tu as réveillé le soleil, {prenom}. Il manque encore des éclats, mais pour ce matin, profite de la lumière.}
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
{ etape == 13:
    Malo : Tu l'as eu, ton Emblème ! Moi, Anselme m'a battu deux fois. J'avais oublié la virgule.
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
Les lourdes portes s'ouvrent. Un vieil homme en sort, tranquille, une balance à la main.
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
    Anselme : Mes Familiers sont de pierre. Leur Défense a une virgule : 2,5 pour l'un, 3,5 pour l'autre. Un petit rien, qui change tout.
- else:
    Anselme : Tu reviens m'affronter ? Bien. Pense à la virgule.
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
Anselme : Huit Pierres d'Aube, huit arènes. Garde l'œil ouvert, sur la route. On ne sait jamais qui compte, ni pour qui.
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
Huit noms de villages. Halle-Grain est barré. Le suivant, entouré en rouge, c'est Montrempart.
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
>>> fuir faussaire -4.4 1.6
Il ne reste qu'un petit mot, posé sur la neige.
>>> donner mot 1
Capitaine Armand : J'ai fermé ma porte à la bonne personne, et je l'ai ouverte à la mauvaise. Pardonne-moi.
Capitaine Armand : Tu as rangé mes soldats, ouvert ma porte et brisé mes armures. Cet Emblème est à toi.
>>> donner embleme_rempart 1
Capitaine Armand : Et prends ce laissez-passer. Les diligences de la garnison t'emmèneront au Tournoi de l'Aube. C'est là qu'il va frapper.
>>> donner laissez_passer 1
>>> plan jeu
>>> objectif rien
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



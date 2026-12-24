// L'HISTOIRE de Terres d'Aube, version 2D : Bourg-Aurore, la Route 1 et Halle-Grain.
// « Nom : texte » = une réplique. Une ligne sans nom = le récit. « >>> » donne un ordre au jeu.
// etape : 0 début, 1 lanterne reçue, 2 atelier, 3 la Route 1 est ouverte, 4 Soigneuse rencontrée, 5 face au Brouilleur, 9 le soleil est levé,
//   10 le col est ouvert, 11 le Crieur a demandé de l'aide, 12 le marchand est démasqué, 13 l'Emblème du Grain est gagné.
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

=== porte ===
~ porte_vue = true
>>> plan arene
Un mot est cloué sur la porte : « Arène fermée. Je n'ouvrirai que lorsque tous les comptes du marché seront justes. — Anselme »
>>> plan jeu
-> END

=== route2 ===
Une charrette cassée barre la Route 2. Le charron a laissé un mot : « Je reviens bientôt avec une roue neuve. »
>>> reculer 18.3 1.1
-> END

=== anselme ===
{ etape >= 13:
    Anselme : L'Emblème te va bien. Repose tes Familiers. La Route 2 sera bientôt réparée.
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
>>> objectif rien
>>> fin grain
-> END

// L'HISTOIRE de Terres d'Aube, version 2D : Bourg-Aurore et la Route 1.
// « Nom : texte » = une réplique. Une ligne sans nom = le récit. « >>> » donne un ordre au jeu.
// etape : 0 début, 1 lanterne reçue, 2 atelier, 3 la Route 1 est ouverte, 4 Soigneuse rencontrée, 5 face au Brouilleur, 9 le soleil est levé.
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
Fermière : Tiens, un défi pour toi ! Mes 2 poules pondent chacune 1 œuf par jour, et je vends les œufs par boîtes de 6.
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
Pêcheur : J'ai pris trois poissons : 1,2 kg, 0,8 kg et 1,5 kg.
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
{ etape < 9: Habitante : Mes fleurs restent fermées. Elles attendent le soleil.| Habitante : Mes fleurs s'ouvrent enfin ! Tu m'aides à les compter ?}
Habitante : J'en ai planté 12 rangées de 15. Et il m'en reste 8 en pot.
>>> defi fleurs
{ victoire:
    ~ defi_fleurs = true
    Habitante : 188 ! Tiens, pour toi.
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
        >>> objectif rien
        Soigneuse : Halle-Grain, c'est par le col. Mais des rochers sont tombés sur le chemin. Repose-toi, on verra ça demain.
    - else:
        { etape >= 9: Soigneuse : Ne t'en fais pas pour les rochers du col. On finira bien par passer !}
    }
    { etape < 9: Soigneuse : Fais une pause, je m'occupe de tes Familiers.}
    >>> soigner
    Tes Familiers ont repris toutes leurs forces.
    >>> completer demi 2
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
>>> fin
-> END

=== malo ===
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

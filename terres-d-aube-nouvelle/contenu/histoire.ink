// L'HISTOIRE de Terres d'Aube : réveil à Bourg-Aurore, Route 1, première aube.
// Tout se modifie ici. « Nom : texte » = une réplique. Une ligne sans nom = le récit.
// Les lignes « >>> » donnent un ordre au jeu :
//   >>> objectif X    >>> ambiance X secondes    >>> plan X (caméra)    >>> combat X    >>> defi X
//   >>> donner objet nombre    >>> geste personnage Geste    >>> aller personnage est sud    >>> cacher X    >>> montrer X
// Après modification : node outils/histoire.mjs

VAR prenom = "Lou"
VAR fille = true
VAR etape = 0
VAR victoire = false
VAR starter = ""
VAR adversaire = ""
VAR defi_oeufs = false
VAR defi_peche = false
VAR defi_fleurs = false
VAR soigneuse_vue = false
VAR conseil = 0
VAR sauvages = 0
VAR captures = 0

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
    Timéo : Astuce : dans les hautes herbes, ils te voient de loin. Approche doucement, ou fonce !
}
-> END

=== barrage ===
Timéo : Halte ! Pas dans les herbes sans Familier !
{ etape == 0: Timéo : En plus, ta mère te cherche.| Timéo : Va voir Ysée à son atelier, elle en a trois à te montrer.}
>>> reculer
-> END

=== fermiere ===
{ defi_oeufs:
    Fermière : 56 œufs, 9 boîtes pleines. Je m'en souviendrai, de ce calcul !
    -> END
}
Fermière : Mes poules ne savent plus quand pondre, avec cette nuit qui n'en finit pas.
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
    Pêcheur : D'habitude, le soleil sort de l'eau juste là-bas, au bout du ponton. J'attends.
    -> END
}
Pêcheur : D'habitude, à cette heure-ci, le soleil sort de l'eau juste devant moi. Alors je pêche dans le noir.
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
    Habitante : 188 fleurs, et pas une qui s'ouvre. Elles attendent le soleil, elles aussi.
    -> END
}
Habitante : Mes fleurs restent fermées. Elles attendent le soleil.
Habitante : J'en ai planté 12 rangées de 15. Et il m'en reste 8 en pot.
>>> defi fleurs
{ victoire:
    ~ defi_fleurs = true
    Habitante : 188 ! Tiens, pour toi.
    >>> donner potion 1
- else:
    Habitante : Prends ton temps. Elles ne sont pas pressées de s'ouvrir.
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
{ conseil:
- 0: Ysée : Avant d'attaquer, compare les types. ×2 si c'est très efficace, ×½ si ça ne l'est pas. Et n'oublie pas la Défense, qu'on enlève à la fin.
- 1: Ysée : Un Lien ½ ne tient que si le Familier n'a plus que la moitié de ses PV, ou moins. C'est à toi de calculer.
- else: Ysée : Les nombres trop beaux pour être vrais... méfie-toi. C'est la signature des Brouilleurs.
}
~ conseil = (conseil + 1) mod 3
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
Ysée : Un premier duel ? D'accord. Mais d'abord, la formule des dégâts.
>>> carte formule
Ysée : Le multiplicateur dépend des types : ×2 si c'est très efficace, ×½ si ça l'est peu. Charge est une attaque Neutre : elle compte toujours ×1.
>>> combat malo
{ victoire:
    >>> geste malo Hit_A
    Malo : Quoi ?! J'ai perdu ?!
    Malo : Garde tes Brouilleurs. Moi, je vais gagner le Tournoi de l'Aube, et là, tout le monde verra qui est le vrai Gardien.
- else:
    >>> geste malo Cheer
    Malo : Ha ! Trop facile ! Toi, tu ferais mieux de t'entraîner. À plus !
    Ysée : Perdre fait partie de l'apprentissage. Repense aux nombres : quelle attaque faisait vraiment le plus de dégâts ?
}
>>> aller malo 3 -4
>>> soigner
~ etape = 3
Ysée : Écoute-moi bien. Des traces mènent à la Route 1, au nord du village. Le voleur n'est pas loin.
>>> geste ysee Interact
Ysée : Prends ces Liens. Ils te serviront à te faire des alliés en chemin.
>>> donner demi 3
>>> ambiance bleue 14
>>> objectif route
Ysée : Retrouve l'éclat, {prenom}. Méfie-toi des nombres trop beaux pour être vrais.
-> END

=== malo ===
{ etape < 2:
    Malo : Tu en as mis du temps ! Ysée nous attend, viens !
- else:
    { etape < 9: Malo : Je ne boude pas. Je réfléchis. | Malo : Bon. D'accord. C'était pas mal, ton coup de l'aube. }
}
-> END

=== soigneuse ===
{ soigneuse_vue:
    { etape >= 9: Soigneuse : Ma sacoche ! Et le soleil avec ! Je ne sais pas ce que je dois soigner en premier.}
    { etape < 9: Soigneuse : Fais une pause, je m'occupe de tes Familiers.}
    >>> soigner
    Tes Familiers ont repris toutes leurs forces.
    -> END
}
~ soigneuse_vue = true
>>> plan soigneuse
Soigneuse : Oh, {fille:une Gardienne|un Gardien} ! On m'a volé ma sacoche !
Soigneuse : Quelqu'un avec un masque. Il m'a dit : « compte jusqu'à cent », et le temps que je compte, il avait filé vers le belvédère.
Soigneuse : Il me reste de quoi remettre tes Familiers sur pattes. Reviens me voir autant que tu veux.
>>> soigner
~ etape = 4
>>> donner potion 1
>>> objectif belvedere
>>> ambiance rose 20
-> END

=== brouilleur ===
{ etape >= 5: -> END }
~ etape = 5
>>> plan brouilleur
Brouilleur : Halte. Personne ne passe. Ordre du Faussaire.
Brouilleur : Tu as vu la sacoche de la Soigneuse ? Moi non plus. Hé hé...
Dans sa main, quelque chose brille comme une braise. L'éclat de Pierre d'Aube.
Brouilleur : Un, deux, trois... ou peut-être quatre ? Je ne sais plus compter, et toi non plus !
>>> combat brouilleur
{ victoire: -> aube }
~ etape = 4
Brouilleur : Hé hé. Va donc recompter tout ça chez la Soigneuse.
>>> repli soigneuse
Soigneuse : Tu tiens à peine debout ! Voilà, tes Familiers sont soignés. Change peut-être l'ordre de ton équipe, ou trouve un nouvel allié dans les herbes.
-> END

=== aube ===
~ etape = 9
>>> plan brouilleur
Brouilleur : Tch... On m'avait dit que les gamins d'Ysée ne savaient pas se battre.
>>> fuir brouilleur
Il lâche la sacoche et l'éclat, et disparaît entre les sapins. Un billet glisse au sol.
« Halle-Grain. Faussez les prix. Pendant qu'ils recomptent, personne ne regardera l'arène. — F. »
>>> objectif rien
>>> eclat
L'éclat est tiède. Tu le lèves vers la mer.
>>> aube
Le soleil se lève. Avec deux heures de retard, mais il se lève.
>>> plan aube_village
En bas, à Bourg-Aurore, 188 fleurs s'ouvrent en même temps.
>>> plan aube_heros
Il manque encore des éclats. Et quelque part, à Halle-Grain, le Faussaire recompte.
>>> fin
-> END

=== herbes ===
// Première fois que le joueur entre dans les hautes herbes.
Ça bouge dans les herbes. Un Familier sauvage ! Si tu le touches, le duel commence.
-> END

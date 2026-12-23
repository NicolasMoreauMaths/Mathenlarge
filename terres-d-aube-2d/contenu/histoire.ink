// L'HISTOIRE du village de Terres d'Aube, version 2D (essai pour comparer avec la 3D).
// Mêmes personnages, mêmes dialogues et mêmes défis que la version 3D. Seule la fin est raccourcie :
// ici le soleil se lève au bout du ponton, sans passer par la Route 1 ni par les duels.
// « Nom : texte » = une réplique. Une ligne sans nom = le récit. « >>> » donne un ordre au jeu.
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
}
-> END

=== barrage ===
Timéo : Halte ! La Route 1, c'est pour plus tard.
{ etape == 0: Timéo : En plus, ta mère te cherche.| { etape < 9: Timéo : Va plutôt voir du côté de la mer.} }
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
{ etape < 9: Ysée : Le ponton est juste là, au sud-est. Suis le chemin de sable.}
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
Malo : Alors moi, je prends {adversaire} ! Et la prochaine fois, je te défie !
~ etape = 3
>>> geste ysee Interact
Ysée : Écoute-moi bien. Le Pêcheur a vu une lueur sur l'eau, au bout du ponton. Vas-y avec ton Familier.
>>> objectif ponton
-> END

=== ponton ===
~ etape = 9
>>> objectif rien
Au fond de l'eau, quelque chose brille comme une braise. Un éclat de Pierre d'Aube.
>>> eclat
L'éclat est tiède. Tu le lèves vers la mer.
>>> plan aube_mer
>>> aube
Le soleil se lève. Avec deux heures de retard, mais il se lève.
>>> plan aube_village
À Bourg-Aurore, 188 fleurs s'ouvrent en même temps.
>>> plan jeu
>>> fin
-> END

=== malo ===
{ etape < 2:
    Malo : Tu en as mis du temps ! Ysée nous attend, viens !
- else:
    { etape < 9: Malo : Prends de l'avance si tu veux. Je te rattrape quand je veux. | Malo : Bon. D'accord. C'était pas mal, ton lever de soleil. }
}
-> END


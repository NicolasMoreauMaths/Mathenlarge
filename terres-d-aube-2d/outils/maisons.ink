// =============== LES MAISONS ===============
// On y entre librement. Les coffrets et leurs indices sont dans contenu/maisons.json ; ici, seulement ceux qui y habitent.
=== fanchon ===
{ not fanchon_vue: -> premiere }
{ coffrets == 12 && not fanchon_final: -> finale }
{ coffrets == 12:
    Fanchon : Douze coffrets sur douze. J'ai dû en parler à toute ma famille.
- else:
    Fanchon : { coffrets == 0:Aucun coffret ouvert pour l'instant ? Prends ton temps. Le bois n'est jamais pressé.|Tu en as ouvert {coffrets} sur 12 !}
    Fanchon : Si tu cherches, il y en a un {prochain}.
}
-> atelier
= premiere
~ fanchon_vue = true
Fanchon : Oh, une visite ! Pas sur cette chaise-là, elle sèche. Et ne regarde pas trop le tabouret, il est timide.
Fanchon : Moi, c'est Fanchon. Je suis ébéniste : je fabrique des meubles. La Fermière me prête sa grange, je lui répare ses barrières.
Fanchon : J'ai caché douze coffrets dans les maisons du pays. Un par maison. Dans chacun, il y a un meuble.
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
Fanchon : Attends... Douze ? Tu les as ouverts tous les douze ?!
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

=== barnabe ===
{ not barnabe_vu:
    ~ barnabe_vu = true
    Barnabé : Bienvenue à l'auberge ! Quatre chambres prises ce soir. Lesquelles ? Regarde les clés : si elle n'est plus là, c'est que quelqu'un dort.
    Barnabé : Mes clients d'aujourd'hui sont des farceurs. Je demande un numéro de chambre, ils me répondent par une devinette. Tout est dans le registre.
    Barnabé : Fanchon a trouvé ça si drôle qu'elle en a fait un code.
- else:
    Barnabé : Assieds-toi près du feu. Pour les Familiers, c'est la maison qui offre.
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

# Décisions de l'enseignant (Nicolas) — à appliquer

Tu travailles sur le site Mathenlarge (/home/user/Mathenlarge, HTML statique). L'enseignant a tranché des
« hésitations » relevées pendant la réécriture des indices. La liste complète est dans
/tmp/claude-0/s/373472192365/scratchpad/hesitations.md (lis les lignes de TES chapitres).
Applique UNIQUEMENT les décisions ci-dessous. Les autres hésitations restent en attente : n'y touche pas.

## D1 — Étiquettes de niveau
Quand une page affiche un niveau différent du sien (badge, chip, bandeau, sous-titre, <title>, meta description,
pied de page : « 5ème », « 6ème », « 5ème / 6ème », « 2nde »…), écrire le vrai niveau de la page en disant que
c'est un rappel : ex. « 4ème · rappel de 5e », « 3ème · rappel de 6e », « 1re · rappel de 2nde ».
Si le contenu n'est PAS un rappel d'un niveau inférieur (ex. page de 4e étiquetée « 3ème » parce que la notion
est avancée), écrire simplement le vrai niveau (« 4ème »). Garder le style typographique de la page.
Ne touche pas aux couleurs CSS (#5e6e…), aux noms de fichiers, aux URL, ni aux mentions de niveau dans le
texte mathématique (« comme vu en 5e » reste).

## D2 — Numéros de chapitre alignés sur le menu
Le numéro « Chapitre N » affiché dans une page (en-tête, badge, pied de page, badge de fin « Chapitre N terminé »)
doit être la position du chapitre dans le menu du site (data.js), sans compter « La Rédaction »,
« Le Starter » et « Questions flash ». Table (niveau | numéro | nom du chapitre | fichiers | numéros affichés
actuellement) : /tmp/claude-0/s/373472192365/scratchpad/chapmap.txt
- Ne change que le numéro du chapitre de la page elle-même. Ne touche pas aux numéros internes d'une
  progression de Programmation/Scratch (« Chapitre 1 » à 5 dans ces pages), ni aux renvois du type
  « voir le chapitre sur… » (sauf si le numéro y est faux par rapport à la table : corrige alors).
- N'ajoute pas de numéro là où il n'y en a pas.
- Ne touche jamais à data.js ni à index.html (c'est fait à part).

## D3 — « évènement »
Déjà appliqué partout (événement → évènement). Si tu écris du texte neuf, utilise « évènement ».

## D4 — Notions utilisées dans les fiches mais absentes de la leçon : compléter proprement les leçons
Pour chaque hésitation de tes chapitres du type « X absent de la leçon / non défini dans la leçon / la leçon
ne nomme pas… », ajoute à la leçon du chapitre un paragraphe ou encadré propre, au bon endroit, dans le style
exact de la leçon (mêmes classes CSS, même ton, mêmes couleurs), avec la définition ou la propriété, et un court
exemple corrigé si la leçon en donne pour les notions voisines. Niveau de langage adapté à la classe, au programme
français. Vérifie que la fiche et la leçon emploient ensuite le même mot (adapte la fiche au mot de la leçon si
besoin, ou cite les deux : « l'inégalité triangulaire »…).
Si la leçon a une table des matières / un sommaire / une numérotation de parties, mets-la à jour.
Ne retire aucune question des fiches.

## D5 — « Linéaire » : avec a ≠ 0
Définition retenue : une fonction linéaire est une fonction f(x) = ax AVEC a ≠ 0. Donc la fonction nulle
(x ↦ 0) est constante, pas linéaire. Mets en accord leçons, rappels, fiches, corrections et indices de tes
chapitres (là où ils parlent de linéaire). Les fonctions affines restent comme la leçon les définit (ne change
pas la définition d'« affine »). Si un rappel dit « Affine si b ≠ 0 · Linéaire si b = 0 », écrire de façon juste
(une linéaire est une affine particulière : b = 0, a ≠ 0).

## D7 — Quartiles : règle française (programme)
Q1 = la plus petite valeur de la série (rangée dans l'ordre croissant) telle qu'au moins 25 % des valeurs
lui soient inférieures ou égales : c'est la valeur de rang « premier entier ≥ N/4 ». Q3 : rang « premier entier
≥ 3N/4 ». Jamais de moyenne de deux valeurs pour les quartiles. (La médiane, elle, reste la valeur du milieu ou la
moyenne des deux valeurs du milieu.) Toute recette, exemple, widget, correction ou indice qui calcule autrement est
à corriger (recalculer chaque valeur).

## Règles de travail
- Ne touche qu'aux fichiers de TES chapitres (liste dans ta consigne). D'autres agents travaillent en même temps.
- Ne modifie pas le contenu des indices sauf si une décision l'impose (ex. D5, D7) ; dans ce cas garde le format
  « Piste / Coup de pouce » et les règles de /tmp/claude-0/s/373472192365/scratchpad/REGLES_INDICES.md.
- Échappe `<` en `&lt;` dans le texte HTML. Pas de commit, pas de push.
- Vérifie avec Playwright (require('playwright'), chromium.launch()) que chaque page modifiée se charge sans
  erreur JS et que le nombre de `.mi-chip` = nombre de `.hint-text` sur les fiches.
- Compte rendu final en français, bref : 1) ce qui a été fait, par décision (fichier — changement) ;
  2) ce que tu n'as pas pu faire ou qui pose question (une ligne chacun).

# Complément au brief — pixel arts et coloriages magiques (vague 3)

Décisions du professeur (21/12) :
- On GARDE SES IMAGES (motif, couleurs, grille) : la plupart sont réussies. Seules 7 silhouettes noires sont remplacées par les redessins validés (JSON dans _refonte_exerciseurs/redessin/ : palette, GRID 15×15, T = 25 tuiles 3×3).
- Le COLORIAGE RESTE À LA MAIN : c'est le plaisir de l'activité. L'élève choisit une couleur et colorie lui-même.
- On garde la règle de notation et le principe de chaque ancien fichier (calcul → réponse → couleur/motif), les mêmes calculs (ou du même type et même niveau si on les fait varier), les méthodes du prof (parenthèses d'abord, relatifs regroupés +/−, facteurs communs entourés en rouge…).

Améliorations attendues :
1. Correction au fil de l'eau : quand l'élève colorie une tuile/zone avec une mauvaise couleur ou donne une mauvaise réponse, il doit pouvoir savoir quel calcul est faux et pourquoi (explication courte avec la méthode du prof), pas seulement un score global à la fin. Le bouton « Vérifier » final peut rester.
2. Variété : si possible, des nombres différents à chaque partie en gardant la même image et le même code couleur (le résultat attendu de chaque case reste celui qui donne la bonne couleur). Si c'est trop risqué pour un fichier, garde les calculs d'origine et signale-le.
3. Révélation finale soignée (animation sobre, nom du dessin révélé à la fin seulement, image en grand), respect de prefers-reduced-motion.
4. Habillage propre et soigné (cadre, palette, typographie) : l'image reste la vedette ; un univers léger par fichier (atelier de peintre, vitrail, broderie au point de croix, mosaïque de perles, LED…), sans reprendre les looks déjà pris (voir BRIEF.md).
5. Téléphone : cases assez grandes au doigt, coloriage par glisser du doigt (Pointer Events) en plus du tap, pas de débordement à 375 px, zoom si nécessaire.
6. Erreurs de contenu à corriger (ex. 5eme_ch18_ex2 annonce « révèle le panda ! » alors que l'image est un Among Us).

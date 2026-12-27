# L'immeuble qui tourne : le mode histoire du Cube

Chargé par `jeu_cube.html`, après son script (il utilise son cube, son solveur et ses parties « hors-série »).

- `niveaux.js` : tout le texte. Prologue, chapitres, dialogues `[personnage, humeur, texte]`, consignes, indices, messages d'erreur, pages du carnet. **C'est ici qu'on corrige une phrase ou qu'on ajoute un chapitre.**
- `histoire.js` : le moteur (scènes, plan de l'immeuble, missions, indices, erreurs classiques, reprise d'une épreuve).
- `histoire.css` : l'habillage.
- `images/` : décors (`rue-*` = le même quartier sans l'immeuble, derrière le cube), et une bande de six expressions par personnage, dans l'ordre neutre, sourire, joie, inquiet, surpris, gêné.
- `licences.txt` : auteurs et licences.

Convention : jaune en haut (la terrasse), blanc en bas (le jardin), vert devant. Un départ (`etat`) est une suite de gestes depuis le cube rangé, ou le nom d'un tirage au hasard de `DEPARTS` dans `histoire.js`.

Progression : `memo.histoire` dans `mel_cube_v1`. `n` = nombre de niveaux réussis (insérer un niveau au milieu décalerait donc les élèves en cours : ajouter à la fin, ou prévoir une conversion), `vus` = ouvertures déjà vues, `cours` = épreuve commencée.

Fait : chapitres 1 (marguerite), 2 (croix blanche), 3 (coins blancs). À venir : 4 (deuxième étage), 5 à 8 (dernière couronne : croix jaune, face jaune, coins, arêtes). Fil de l'histoire : au chapitre 5, Lou avoue avoir touché le petit cube sous le coup de la colère ; au chapitre 7, Basile donne un faux geste ; Sacha rentre chez lui en dernier.

# L'immeuble qui tourne : le mode histoire du Cube

Chargé par `jeu_cube.html`, après son script (il utilise son cube, son solveur et ses parties « hors-série »).

- `niveaux.js` (chapitres 1 à 3) et `niveaux-haut.js` (chapitres 4 à 8) : tout le texte. Prologue, chapitres, dialogues `[personnage, humeur, texte]`, consignes, indices, messages d'erreur, pages du carnet. **C'est ici qu'on corrige une phrase ou qu'on ajoute un chapitre.**
- `guides.js` : les **leçons guidées**, ces cartes qui s'affichent sur le cube avant une mission. Chaque étape dit quoi regarder (`x`), comment faire (`c`) et pourquoi (`p`), et ce qui est en surbrillance (`vise` en blanc, `but` en doré). La liste complète des réglages est en tête du fichier. Une leçon part toujours d'un autre cube que la mission qui suit, pour ne pas donner la réponse.
- `histoire.js` : le moteur (scènes, plan de l'immeuble, missions, indices, erreurs classiques, reprise d'une épreuve).
- `histoire.css` : l'habillage.
- `images/` : décors (`rue-*` = le même quartier sans l'immeuble, derrière le cube), et une bande de six expressions par personnage, dans l'ordre neutre, sourire, joie, inquiet, surpris, gêné.
- `licences.txt` : auteurs et licences.

Convention : jaune en haut (la terrasse), blanc en bas (le jardin), vert devant. Un départ (`etat`) est une suite de gestes depuis le cube rangé, ou le nom d'un tirage au hasard de `DEPARTS` dans `histoire.js`.

Progression : `memo.histoire` dans `mel_cube_v1`. `n` = nombre de niveaux réussis (insérer un niveau au milieu décalerait donc les élèves en cours : ajouter à la fin, ou prévoir une conversion), `vus` = ouvertures déjà vues, `cours` = épreuve commencée.

Les huit chapitres (44 niveaux) suivent les huit étapes du mode guidé « débutant », avec les mêmes formules (`FORM` dans `jeu_cube.html`) : si l'une change là-bas, la changer ici aussi. Les succès `h1` à `h8` comptent les niveaux réussis (5, 9, 17, 24, 29, 34, 39, 44) : à revoir si on ajoute un niveau.

Règles à garder : pas d'indice pendant une épreuve ; une réponse au choix se gagne par séries (une erreur remet à zéro) ; chaque erreur classique est expliquée sans donner le geste (`HISTOIRE.erreurs`) ; une formule ouvre les étages du dessous, donc on ne juge le cube que lorsqu'ils sont refermés (`stabilise`).

Vocabulaire : un **côté** ou une **façade** est une face entière du cube ; une **fenêtre** est une seule case colorée ; la **terrasse** est le haut (jaune), le **jardin** le bas (blanc). Garder ces mots partout.

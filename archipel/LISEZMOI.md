# L'Archipel effacé (4e et 3e)

Un jeu d'exploration en 3D, sur une seule île. La carte a été effacée et une partie de l'île est redevenue du papier. L'élève se promène, questionne les habitants, mesure en marchant avec un crayon géant, puis dessine ce qui manque. Ce qu'on dessine à la bonne longueur devient vrai : une échelle trop courte n'arrive pas en haut, une passerelle trop courte tombe à l'eau. Chaque réussite rend ses couleurs à un morceau d'île et fait pousser le village.

- **L'histoire**, 6 étapes :

| Étape | 4e | 3e |
|---|---|---|
| L'échelle | Pythagore | Trigonométrie |
| La passerelle | Pythagore | Thalès |
| Le géant | Thalès | Trigonométrie |
| Le bassin | Volume d'un pavé droit | Volume d'un cylindre, débit |
| Le monte-charge | Équations | Équations |
| Le phare | Échelle, vitesse | Échelle, trigonométrie |

- **D'abord la situation, ensuite les maths** : à chaque lieu, on voit le problème (le capitaine essaie « à vue de nez » et rate), puis le triangle ou le solide se dessine dans le décor avec un « ? » sur ce qu'on cherche. Marcher d'un rond à l'autre mesure un côté. Au moment de dessiner, l'élève repère l'angle droit ou les parallèles, choisit son outil et l'égalité sur la figure, et seulement après il tape son nombre.
- **La grande balance** : on enlève la même chose des deux côtés avec les doigts, c'est l'équation.
- **Les chantiers**, 8 constructions facultatives : trampoline, alpagas, lance-noix, grande roue, kiosque, coin pêche, tyrolienne, feux d'artifice. Chacune devient une vraie activité une fois construite.
- **L'île grandit** : 14 ajouts (marché, potager, maisons, moulin, torches…) et 4 nouveaux habitants, un ajout par réussite.
- **Ernest guide** : le perroquet vole vers le prochain but, une flèche et une phrase en haut de l'écran disent quoi faire. Jusqu'à deux problèmes réussis, chaque étape est montrée. Ensuite il ne reste que la question ; toucher la phrase redonne l'étape.
- **Dialogues** : toucher n'importe où fait avancer. Pendant une scène sans paroles, ça l'accélère.
- **Pas au hasard** : impossible de donner un nombre tant qu'il manque une information ou une mesure. Après 2 essais ratés, chaque nouvel essai se gagne en résolvant la même question avec d'autres nombres (corrigée si besoin). C'est vrai aussi pour les chantiers.
- **Aide** : une piste, puis un coup de pouce, puis un exemple corrigé avec d'autres nombres après 3 erreurs. 
- La partie est gardée dans `archipel-ile` (localStorage), une progression par classe. Les nombres sont tirés au hasard.

## Où changer quoi

| Pour changer… | Fichier |
|---|---|
| les questions, les nombres, les erreurs prévues, les pistes, les rédactions | `src/maths.js` |
| les questions jumelles après 2 erreurs | `jumeau` dans `src/maths.js`, `K.peut` dans `src/main.js` |
| Ernest, l'objectif, la flèche, les premiers pas | `src/guide.js` ; la liste des étapes est `K.FIL` dans `src/lieux.js` |
| les dialogues, le journal du capitaine | `src/recit.js` |
| les 6 étapes de l'histoire | `src/lieux.js` |
| les figures dans le décor et les questions posées dessus | `src/figures.js` |
| le crayon, les ronds, la mesure en marchant, la vue « dessin » | `src/trace.js` |
| la balance | `src/balance.js` |
| le démarrage (versions mélangées par le cache) | `src/entree.js` |
| les 8 chantiers, leurs activités, la croissance du village | `src/chantiers.js` |
| la forme de l'île, le relief, les plantations | `src/terrain.js`, `src/ile.js` |
| le rendu (matières peintes, mer, ciel, herbe) | `src/rendu.js` |
| les couleurs finales, les ombres au pied des choses, l'image de l'eau | `src/lumiere.js` |
| le mode « beau » (recoins ombrés, lueurs, herbe dense) : s'allume seul si l'image reste fluide, s'éteint sinon ; choix à la main dans le menu | `src/beau.js`, `K.beau` dans `src/main.js` |
| les objets faits à la main (machines) | `src/tas.js` |
| le chargement des modèles | `src/modeles.js` |
| les déplacements, la caméra | `src/joueur.js` |
| les menus, le carnet | `src/main.js`, `src/croquis.js` |
| la page et sa mise en forme | `src/page.html`, `src/style.css` |

`index.html`, `jeu.js` et `style.css` (à la racine du dossier) sont fabriqués : ne pas les modifier à la main.

## Commandes

```bash
npm install
npm run build        # refait index.html, jeu.js et style.css (avec un numéro de version commun)
npm test             # les maths
```

Les robots jouent dans un vrai navigateur (site servi sur le port 4300) :

```bash
node tests/robot.cjs 4 bureau
node tests/robot-naif.cjs 4 tel       # suit seulement la flèche
node tests/robot-chantiers.cjs 3 tel
```

Les modèles 3D se refabriquent avec `atelier/modeles.mjs` (personnages) et `atelier/decor.mjs` (le reste), à partir des paquets de Quaternius. Les quatre matières du sol se refabriquent avec `atelier/sols.mjs` (photos Poly Haven).

## Retirer l'atelier du menu

Supprimer sa ligne dans `ateliers.js` (à la racine du site).

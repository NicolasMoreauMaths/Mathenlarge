# Plume & Compas

Deckbuilder roguelike au tour par tour pour réviser les maths du collège (5e, 4e, 3e).
Le joueur traverse « le Grand Cahier » : chaque carte d'attaque ou de compétence jouée pose
une question tirée d'une banque d'exercices. Bonne réponse : **Combo Précision** (la carte
est renforcée). Erreur : **Contre-coup** (la carte agit quand même, affaiblie) et la
correction s'affiche. Jamais de blocage.

## Jouer

Ouvrir `index.html` : le fichier se suffit à lui-même (jeu, données, dessins et police compris),
il fonctionne sans serveur et sans connexion.

Deux dispositions, choisies d'après la taille de la fenêtre :

- **Téléphone** (et toute fenêtre étroite) : tout tient dans une colonne, au pouce ; les détails
  s'ouvrent en touchant un ennemi, un état ou un objet.
- **Grand écran** (au moins 1150 × 590 px : ordinateur, tablette à l'horizontale) : le jeu occupe
  toute la fenêtre. Le héros fait face aux ennemis ; à gauche, la série de bonnes réponses, les
  états et les objets ; à droite, ce que préparent les ennemis et leurs points faibles ; le plan du
  chapitre se lit de gauche à droite, à côté du deck. Les infobulles apparaissent au survol.
  Raccourcis en combat : `1`…`9` choisir une carte (puis l'ennemi visé), `Entrée` jouer,
  `E` finir le tour, `Échap` annuler ; dans une question à choix, `1`…`4` puis `Entrée`.

- **En classe ou dans un ENT** : déposer le dossier `plume-et-compas/` (au minimum `index.html`,
  plus `manifest.webmanifest`, `sw.js` et `icons/` pour l'installation) sur n'importe quel
  hébergement statique, ou intégrer la page par un lien ou un cadre :
  `<iframe src="…/plume-et-compas/index.html" style="width:100%;height:100vh;border:0"></iframe>`.
  `index.html` seul peut aussi être déposé comme ressource dans un espace de cours.
- **Application installable (PWA)** : servi en HTTPS, le jeu propose « Ajouter à l'écran d'accueil »
  et se relance ensuite hors connexion.
- **Sauvegarde** : la partie en cours, les préférences et les banques ajoutées restent dans le
  navigateur de l'appareil (`localStorage`). Rien n'est envoyé nulle part ; le bilan de fin de
  partie n'est visible que par l'élève.
- **Code de partie** : à la création d'une partie, saisir le même code sur plusieurs appareils
  donne la même carte et les mêmes ennemis (les questions restent tirées dans les banques).
- **Banques d'exercices** (accueil → « Banques d'exercices ») : voir la couverture des banques
  livrées, importer un fichier CSV ou JSON, écrire un exercice avec aperçu et essai, exporter.
  Les exercices ajoutés sont posés sur les cartes du même thème et du même niveau.

## Principe : zéro contenu dans le code

Le moteur (`src/engine/`) et l'interface ne contiennent ni question, ni carte, ni ennemi,
ni événement. Tout vit dans `src/data/`, vérifié par des schémas (`src/schemas/`) :

| Fichier | Contenu |
|---|---|
| `src/data/rules.json` | réglages : PV, énergie, Combo Précision, carte d'acte, récompenses, boutique |
| `src/data/cards.json` | cartes (coût, rareté, effets, étiquettes pédagogiques) |
| `src/data/statuses.json` | états (Élan, Déstabilisé, Embrouillé…) |
| `src/data/relics.json` | reliques (effets passifs) |
| `src/data/enemies.json` | ennemis, schémas d'intentions, affinités notionnelles, rencontres |
| `src/data/events.json` | événements à choix (risques / récompenses) |
| `src/data/math-bank/*.json` | banques d'exercices, par thème et par niveau |
| `src/data/texts.json` | vocabulaire du jeu : phrases des effets, mots-clés, aide, messages de correction, bilan |

L'interface (`src/ui/`) ne fait qu'afficher ces données ; les dessins sont des fichiers SVG dans
`src/assets/` (personnages dans `enemies/`, pictogrammes dans `icons/`), désignés par leur nom
dans les données (`art`, `icon`). Pour ajouter une carte, un ennemi ou une rencontre : modifier le
JSON, lancer `npm run validate`, puis `npm run build`.

## Commandes

```bash
npm install          # une seule fois
npm run validate     # vérifie tout le contenu (à lancer après chaque modification)
npm test             # tests du moteur
npm run check        # validation + typage + tests
npm run build        # reconstruit index.html, sw.js et manifest.webmanifest
npm run dev          # idem, puis sert le jeu sur http://localhost:4173 (reconstruit à chaque rechargement)
npm run simulate     # fait jouer des centaines de parties à un robot : équilibrage (--games, --level)
```

Après toute modification des données ou du code, relancer `npm run build` et publier le nouvel
`index.html` (il est versionné dans le dépôt, car le site est publié sans étape de construction).

## Écrire des exercices

Un exercice :

```json
{
  "id": "fractions-4e-012", "theme": "fractions", "level": "4e", "difficulty": 3,
  "type": "numeric",
  "prompt": "Calcule : $3/4 + 5/6$",
  "answer": "19/12", "answer_form": "irreducible",
  "hint": "Cherche un dénominateur commun à 4 et 6.",
  "solution_steps": ["$3/4 = 9/12$ et $5/6 = 10/12$.", "$9/12 + 10/12 = 19/12$."],
  "tags": ["addition"]
}
```

- `type` : `qcm` (avec `choices`, `answer` = le texte exact de la bonne proposition),
  `numeric` (nombre ou fraction ; `tolerance` facultative) ou `expression` (écriture littérale,
  comparée à la réponse quelle que soit sa présentation : `2 + 3x` vaut `3x + 2`).
- `answer_form` (facultatif) : `irreducible`, `decimal`, `integer`, `fraction` pour `numeric` ;
  `expanded` (développée et réduite) ou `factored` pour `expression`. Si la valeur est juste mais
  pas la forme, le jeu propose à l'élève de terminer.
- Les maths s'écrivent entre `$…$` : `$3/4$` (fraction), `$x^2$`, `$sqrt(49)$`, `$2 * 10^3$`,
  `$24 : 6$`. La virgule décimale est acceptée (`$2,5$`).
- `difficulty` de 1 à 5. `hint` est consultable avant de répondre ; `solution_steps` s'affiche après.

### Depuis un tableur

```bash
npm run bank -- template --format csv -o modele.csv     # modèle à compléter
npm run bank -- import mes-exercices.csv --into fractions-4e
npm run bank -- export fractions-4e -o fractions-4e.csv # retoucher une banque existante
npm run bank -- list
```

Dans le CSV, les colonnes à valeurs multiples (`choices`, `solution_steps`, `tags`) se séparent
par `|`. Les en-têtes français sont acceptés (`énoncé`, `réponse`, `indice`, `étapes`…).
L'import vérifie tout avant d'écrire : en cas d'erreur, rien n'est modifié.

### Depuis le jeu

L'écran « Banques d'exercices » fait la même chose sans ligne de commande : import d'un CSV ou
d'un JSON (avec le détail des erreurs, exercice par exercice), saisie d'un exercice, export.
Ces banques restent sur l'appareil ; pour les livrer à tous, déposer le fichier JSON exporté dans
`src/data/math-bank/` puis reconstruire.

## Organisation du code

| Dossier | Rôle |
|---|---|
| `src/schemas/` | schémas Zod de toutes les données |
| `src/content/` | chargement et validation croisée (identifiants, réponses, couverture) |
| `src/engine/` | moteur sans affichage : hasard à graine, pioche/défausse/épuisement, états, tour, carte d'acte, partie, tirage des exercices sans répétition récente |
| `src/engine/math/` | lecture des écritures mathématiques et comparaison des réponses |
| `src/ui/` | interface (plateau, main, intentions, carte d'acte, tiroir de question et de correction, éditeur de banques) |
| `src/scripts/` | `validate-banks.ts`, `import-bank.ts`, `simulate.ts`, `build.ts` |
| `tests/` | tests du moteur (`node --test`), sur un jeu de données figé dans `tests/fixtures/` |

À la racine du dossier, les fichiers construits par `npm run build`, les seuls à publier :
`index.html`, `sw.js`, `manifest.webmanifest`, `icons/` et `fonts/` (la police seule, avec sa
licence, pour la carte de présentation de l'accueil de mathenlarge.fr). Sur ce site,
`scripts/publication.py` laisse de côté `src/`, `tests/` et les fichiers de fabrication.

## Crédits

Police d'écriture « Patrick Hand » (Patrick Wagesreiter), sous licence SIL Open Font License 1.1.
Dessins et textes créés pour ce jeu.

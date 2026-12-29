# La Grande Plongée

Réviser ses Starters en descendant au fond de la mer. Le jeu est rangé à côté de « Réviser plusieurs Starters à la fois » (6e, 5e, 4e, 3e, 2nde, 1ère et 1ère spécialité, Le Starter, « Pour réviser ») et ne la remplace pas.

Une page par niveau : `index.html` pour la 3e, `4e.html` pour la 4e, `5e.html` pour la 5e, `6e.html` pour la 6e, `2nde.html` pour la 2nde, `1ere.html` pour la 1ère, `1erespe.html` pour la 1ère spécialité. La sauvegarde est commune : perles, atelier et journal du Narval se retrouvent d'une page à l'autre, mais chaque niveau a ses créatures et son choix de Starters. En 6e, certaines créatures portent un nom de 6e (`src/contenu/6e-creatures.ts`) : on n'y connaît ni Thalès ni les nombres premiers.

## Le jeu en bref

- L'élève touche le dernier Starter vu en classe (ou les choisit un par un), puis plonge. Une zone : deux passages au choix, une surprise droit devant, parfois un second choix, puis un gardien.
- Entre deux questions, on pilote (souris, flèches ou doigt ; Espace ou l'éclair pour le turbo). Six trajets : perles, anneaux, mines, animal à suivre, spirale, éboulis. Un choc fait perdre des perles, jamais d'air.
- Le sous-marin reste dans le couloir libre mesuré sur les vrais rochers (`src/monde/parcours.ts`) : si tu ajoutes un décor, rien à régler.
- Aucun chrono. Une erreur coûte une bulle d'air ; sans air, la moitié du butin est perdue.
- Il peut remonter quand il veut. En remontant, les questions ratées reviennent, sans risque.
- Neuf rencontres : courant (attraper les chiffres dans l'ordre), poissons à photographier (une seule photo), coffre, créature à photographier, épave à code, règle des profondeurs, bulles, pince (assembler sa réponse avec des morceaux qui flottent, dont quelques pièges), gardien.
- Un gardien attend au bout de chaque zone. La radio donne une mission à la fois, avec une prime.
- Chaque épave ouverte peut donner une page du journal du Narval, un sous-marin disparu. La dernière page est derrière le gardien des abysses.
- À partir de la zone de minuit : pannes de phares, ombres, gardien qui rôde. Le réglage « Doucement » enlève tout ce qui est brusque.
- Chaque réponse a la forme qui lui convient : une puissance, des coordonnées ou une durée n'ont que leurs cases à remplir, Pythagore, Thalès, une notation comme [AB) ou un rangement se composent avec des étiquettes, les listes et les équations à deux solutions se cochent, un mot ou une formule de tableur se choisit parmi quelques propositions. L'unité ou « x = » est déjà écrit.
- Les réponses s'écrivent en vraies fractions, dans n'importe quel ordre (`src/ui/formule.ts`). La touche Ctrl ou la loupe agrandit une figure (`src/ui/loupe.ts`).
- Les perles servent à l'atelier du port. Chaque Starter cache une créature pour l'album.
- Tout reste dans le navigateur de l'élève (`localStorage`, clé `plongee_v1`). Rien n'est envoyé.

## Modifier

`index.html`, `4e.html`, `5e.html`, `6e.html`, `2nde.html`, `1ere.html` et `1erespe.html` sont construits : ne pas les modifier à la main. Il faut Node 22.18 ou plus.

```
npm ci
npm run dev      # construit et sert sur http://localhost:4179/grande-plongee/ (4e : …/4e.html, 5e : …/5e.html, 6e : …/6e.html, 2nde : …/2nde.html, 1ère : …/1ere.html, 1ère spécialité : …/1erespe.html)
npm run check    # types et tests
npm run build    # construit index.html, 4e.html, 5e.html, 6e.html, 2nde.html, 1ere.html et 1erespe.html
npm run extraire # relit les questions dans ../3emelestarterfinal.html, ../4e…, ../5e…, ../6e…, ../2nde…, ../1ere… et ../1erespelestarterfinal.html (un seul niveau : npm run extraire 1erespe)
```

- **Une question change dans la page de révision** : `npm run extraire`, puis `npm run check` et `npm run build`. Un test échoue si le jeu et la page ne disent plus la même chose.
- **Ajouter un niveau** : ajouter sa page dans `PAGES` (`atelier/extraire.ts`), extraire ses questions, écrire ses fichiers dans `src/contenu/` (sur le modèle de `6e.ts`, `6e-choix.ts`, `6e-aides.ts`, `6e-variantes.ts`), puis l'ajouter dans `src/contenu/niveaux.ts` et dans `PAGES` (`src/scripts/build.ts`). Les tests passent alors sur ce niveau aussi.
- `src/ui/ecriture.ts` : la vraie écriture mathématique (réponse en cours de frappe, textes de la page) et les touches utiles à chaque question.
- `src/moteur/` : règles du jeu, sans affichage. `src/monde/` : la 3D. `src/ui/` : panneaux et fiche de question.
- `src/contenu/gardiens.ts`, `src/contenu/journal.ts`, `src/moteur/missions.ts` : textes des gardiens, pages du journal, missions.
- `src/moteur/forme.ts` : la forme de réponse de chaque question (cases, étiquettes, nombres à cocher, facteurs), dessinée par `src/ui/cases.ts`. `src/contenu/3e-choix.ts`, `4e-choix.ts`, `5e-choix.ts`, `6e-choix.ts`, `2nde-choix.ts` et `1ere-choix.ts` : les propositions des réponses qui sont un mot ou une notation (la première est la bonne). Sauf en 3e, ce fichier dit aussi quelles questions à choix de la page se remplissent dans le jeu, et corrige quelques énoncés ou corrections pour le jeu seulement.
- `src/contenu/variantes-communes.ts` : les variantes des questions identiques en 3e et en 4e ; `3e-variantes.ts`, `4e-variantes.ts`, `5e-variantes.ts`, `6e-variantes.ts`, `2nde-variantes.ts` et `1ere-variantes.ts` : celles d'un seul niveau.
- `src/moteur/pince.ts` : découpe une réponse en morceaux et ajoute les pièges. `src/moteur/correction.ts` : le correcteur de la page, plus les produits de facteurs premiers écrits avec le signe × et les questions où plusieurs nombres conviennent (« donner un diviseur de… »).
- `atelier/` : fabrication des modèles, des images et des icônes.

Toutes les questions des pages sont dans le jeu. Pour en laisser une de côté (une erreur à corriger, par exemple), l'inscrire dans `ECARTEES` (`atelier/extraire.ts`) avec la raison.
- `src/contenu/2nde-outils.ts` : les figures de 2nde (courbes, tableaux de variations, boîte à moustaches, intervalles) et les réponses à compléter (vecteur en colonne, quartiles, droite). Les identifiants des questions de 2nde commencent par `2de-`.
- `src/contenu/1ere-outils.ts` : les figures de 1ère (nuages de points, arbres pondérés, tableaux de signes et de variations, diagramme circulaire) et les réponses à compléter.
- `src/contenu/1erespe-outils.ts` : les réponses de 1ère spécialité (intervalles, sommets, cercles, angles en radians). `1erespe-variantes.ts` contient les mêmes fabriques que `VRAC_TEMPLATES` dans `1erespelestarterfinal.html` : si tu en corriges une, corrige l'autre. Le nom affiché du niveau est dans `NOMS`, dans `src/scripts/build.ts`.

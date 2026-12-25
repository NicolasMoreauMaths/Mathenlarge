# La Grande Plongée

Réviser ses Starters en descendant au fond de la mer. Le jeu est rangé à côté de « Réviser plusieurs Starters à la fois » (3e, Le Starter, « Pour réviser ») et ne la remplace pas.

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
- Chaque réponse a la forme qui lui convient : une puissance, des coordonnées ou une durée n'ont que leurs cases à remplir, Pythagore et Thalès se composent avec des étiquettes, les listes et les équations à deux solutions se cochent, un mot ou une formule de tableur se choisit parmi quelques propositions. L'unité ou « x = » est déjà écrit.
- Les réponses s'écrivent en vraies fractions, dans n'importe quel ordre (`src/ui/formule.ts`). La touche Ctrl ou la loupe agrandit une figure (`src/ui/loupe.ts`).
- Les perles servent à l'atelier du port. Chaque Starter cache une créature pour l'album.
- Tout reste dans le navigateur de l'élève (`localStorage`, clé `plongee_v1`). Rien n'est envoyé.

## Modifier

`index.html` est construit : ne pas le modifier à la main. Il faut Node 22.18 ou plus.

```
npm ci
npm run dev      # construit et sert sur http://localhost:4179/grande-plongee/
npm run check    # types et tests
npm run build    # construit index.html
npm run extraire # relit les questions dans ../3emelestarterfinal.html
```

- **Une question change dans la page de révision** : `npm run extraire`, puis `npm run check` et `npm run build`. Un test échoue si le jeu et la page ne disent plus la même chose.
- **Ajouter un niveau** : extraire ses questions, écrire ses coups de pouce et ses variantes, puis l'ajouter dans `src/contenu/niveaux.ts`.
- `src/ui/ecriture.ts` : la vraie écriture mathématique (réponse en cours de frappe, textes de la page) et les touches utiles à chaque question.
- `src/moteur/` : règles du jeu, sans affichage. `src/monde/` : la 3D. `src/ui/` : panneaux et fiche de question.
- `src/contenu/gardiens.ts`, `src/contenu/journal.ts`, `src/moteur/missions.ts` : textes des gardiens, pages du journal, missions.
- `src/moteur/forme.ts` : la forme de réponse de chaque question (cases, étiquettes, nombres à cocher, facteurs), dessinée par `src/ui/cases.ts`. `src/contenu/3e-choix.ts` : les propositions des réponses qui sont un mot ou une notation (la première est la bonne).
- `src/moteur/pince.ts` : découpe une réponse en morceaux et ajoute les pièges. `src/moteur/correction.ts` : le correcteur de la page, plus les produits de facteurs premiers écrits avec le signe ×.
- `atelier/` : fabrication des modèles, des images et des icônes.

Une question est écartée du jeu : `3e-32-q5` (coordonnées de Paris), car la réponse attendue est à vérifier.

# La Grande Plongée

Réviser ses Starters en descendant au fond de la mer. Le jeu est rangé à côté de « Réviser plusieurs Starters à la fois » (3e, Le Starter, « Pour réviser ») et ne la remplace pas.

## Le jeu en bref

- L'élève choisit ses Starters, puis plonge. À chaque étape : deux passages, un thème et un trésor affichés.
- Aucun chrono. Une erreur coûte une bulle d'air ; sans air, la moitié du butin est perdue.
- Il peut remonter quand il veut. En remontant, les questions ratées reviennent, sans risque.
- Six rencontres : coffre, créature à photographier, épave à code, règle des profondeurs, bulles, gardien.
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
- `atelier/` : fabrication des modèles, des images et des icônes.

Une question est écartée du jeu : `3e-32-q5` (coordonnées de Paris), car la réponse attendue est à vérifier.

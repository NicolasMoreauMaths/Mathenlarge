# Bureau de Contrôle des Maths

Jeu de contrôle de copies (5e, 4e, 3e), dans l'esprit de *Papers, Please*, fait pour les élèves sur
leur temps libre. Au guichet, des visiteurs présentent leur copie ; l'élève la lit ligne par ligne,
repère l'éventuelle erreur, puis tamponne VALIDÉ ou REFUSÉ. Le soir, il répartit sa paie entre le loyer,
les repas, le chauffage et les imprévus, et met de côté pour trois billets de train : dimanche, si le
Grand Pont est reconstruit, la famille pourra rejoindre les parents. Huit fins possibles.

**État :** le jeu est jouable (six journées) : ouvrir `index.html`. Son apparence est décrite dans
`DIRECTION_ARTISTIQUE.md`. Il est sur mathenlarge.fr, dans les Ateliers de l'accueil
(`bureau-de-controle/`) ; `scripts/publication.py` n'y envoie que le jeu construit.

## Commandes

```bash
npm install          # une seule fois
npm run validate     # vérifie tout le contenu (à lancer après chaque modification)
npm run bank         # importer, exporter, modèle vierge (affiche l'aide)
npm run check        # validation + typage + tests
npm run build        # reconstruit le jeu : à lancer après toute modification, données comprises
npm run dev          # idem, et l'ouvre sur http://localhost:4174
```

`index.html`, `sw.js` et `manifest.webmanifest` sont **fabriqués** par `npm run build` : ne pas les
modifier à la main. Pour installer le jeu ailleurs (ENT, clé USB), copier ces trois fichiers,
`icons/`, `images/`, `sons/` et `licences.txt`. Pour une copie hors du site, mettre `"site": null`
dans `texts.json` avant de construire, pour retirer le lien vers Mathenlarge.

`npm run validate -- --strict` échoue aussi sur les avertissements ; `--json` donne un rapport
lisible par un programme ; `--data <dossier>` vérifie un autre dossier de données.

## Principe : zéro contenu dans le code

Ni calcul, ni erreur type, ni règle du jour, ni explication dans le code : tout est dans `src/data/`.
Seul mot réservé : le code `VALID_COPY` (copie sans erreur).

| Fichier | Contenu |
|---|---|
| `src/data/fault-codes.json` | codes d'erreur : nom, famille, mémo d'une ligne, phrases ajoutées à partir d'un niveau (`level_hints`), niveaux |
| `src/data/directives.json` | jours : règles actives, quota, chrono, barème ; part de copies valides (`mix`), solde minimal |
| `src/data/texts.json` | tous les mots de l'interface, l'aide, le nom de la monnaie |
| `src/data/visitors.json` | visiteurs, répliques, rendez-vous, objets à acheter |
| `src/data/household.json` | budget du soir : famille, dépenses, évènements, conséquences |
| `src/data/story.json` | histoire : intro, gazette, courrier, rencontres, objectifs, fins, épilogue |
| `src/data/achievements.json` | succès (`site_xp` : XP gagnée sur Mathenlarge, une seule fois, par `../xp-ateliers.js`) |
| `src/data/dossiers/*.json` | banques de copies, un fichier par thème et par niveau |

## Écrire un dossier

```json
{
  "id": "nombres-5e-001", "theme": "nombres", "level": "5e", "difficulty": 1,
  "student_alias": "Copie #A-14",
  "directive_tags": ["PRIORITY_ERROR"],
  "prompt": "Calcule A = 7 + 3 × (10 − 6).",
  "lines": [
    { "id": "l1", "text": "A = 7 + 3 × 4", "math_latex": "A = 7 + 3 \\times 4" },
    { "id": "l2", "text": "A = 10 × 4" }
  ],
  "is_valid": false, "fault_line_id": "l2", "fault_code": "PRIORITY_ERROR",
  "explanation": "La multiplication est prioritaire : A = 7 + 12 = 19."
}
```

- **Une seule erreur par copie.** `fault_line_id` désigne la *première* ligne fausse ; les lignes
  suivantes continuent le calcul à partir de cette erreur.
- **`directive_tags`** : les codes que la copie permet de contrôler, même si elle est juste. Une copie
  juste sort dès qu'une de ses étiquettes est active ; une copie fausse, seulement si son erreur l'est.
- **`text`** doit se lire seul. **`math_latex`** (facultatif, sans `$`) est affiché à sa place.
- **Équations : méthode des flèches.** Le terme à supprimer est entouré avec son signe (`\\boxed{+7}` dans `math_latex`) ;
  la ligne suivante porte l'opération des deux flèches (`op_left`, `op_right`) et le résultat, sans ligne « 3x = 22 − 7 » :
  `{ "id": "l2", "text": "3x = 15", "math_latex": "\\boxed{3}x = 15", "op_left": "−7", "op_right": "−7" }`.
  Les deux flèches ne diffèrent que sur la ligne fautive. Une ligne de développement n'a pas de flèches.
- **`prompt` et `explanation`** : pour une vraie fraction, écrire les maths entre `$` :
  `Calcule $\\dfrac{3}{10} + \\dfrac{1}{6}$.` Un LaTeX illisible est signalé par le vérificateur.
- **`student_alias`** : toujours anonyme, au format `Copie #A-14`. Un vrai nom est refusé.
- Si l'erreur porte sur la forme du résultat (fraction irréductible, arrondi), l'énoncé doit
  demander cette forme.
- `npm run validate` contrôle la structure. `npm test` refait les calculs (`tests/maths.test.ts`) : une copie doit devenir
  fausse exactement à la ligne annoncée. Vocabulaire et conclusions en français restent à relire à la main.

## Règles du jeu (dans le moteur)

- **Niveau** : l'élève reçoit les copies de son niveau et des niveaux inférieurs. Un motif n'est proposé
  que s'il existe à son niveau (`levels` dans `fault-codes.json`).
- **Pile du jour** : même graine et même niveau donnent les mêmes copies sur tous les appareils. Les copies de la classe
  de l'élève sortent plus souvent que celles des niveaux d'avant. Chaque
  nouvelle règle est représentée si la place le permet ; les copies déjà vues ressortent en dernier.
- **Barème** : verdict juste = gain ; verdict faux = amende ; prime si le motif **et** la ligne surlignée
  sont exacts. Une copie fausse refusée à la mauvaise ligne rapporte la moitié : tamponner au hasard ne suffit pas. Les montants sont dans `directives.json`.
- **Premier jour** (`second_look`) : il faut la bonne ligne et le bon motif. Au premier faux pas, la cheffe demande de
  regarder encore, avec le même mot sur une copie juste ou fausse.
- **Fiche d'erreur** : 8 cases au plus, choisies pour la copie (`proposedCodes`), même quand le carnet a plus de règles.
- **Chrono** : pour la journée entière, seulement en mode bureau. À la fin du temps, les copies restantes
  ne rapportent rien et ne coûtent rien.
- **Pont** : chaque verdict juste (et chaque copie fausse refusée) pose une pièce ; certaines rencontres en ajoutent ou en retirent.
- **Fin** : elle dépend des pièces posées, des billets achetés, du taux de réussite, de l'état de la maison et des
  choix faits au guichet. Aucune n'est un « perdu ».
- **Repartir d'un jour** : le joueur retrouve l'argent et les choix de ce matin-là, avec d'autres copies ; les jours
  suivants sont effacés. Les succès et les fins découvertes restent acquis.
- **S'entraîner sur un jour** : permis, avec d'autres copies si la banque le permet, sans changer le solde ni
  repasser par la soirée.
- **Soirée** : après chaque journée nouvelle, l'obligatoire est payé d'office ; s'il manque de l'argent, le
  reste devient une dette plafonnée. Rien d'autre ne s'achète à crédit. On ne peut pas perdre la partie.
- **Sauvegarde** : sur l'appareil (`localStorage`) ; si l'ENT l'interdit, la partie continue en mémoire.

## Importer des copies depuis un tableur

```bash
npm run bank -- template                      # modèle vierge (CSV) à remplir
npm run bank -- import mes-copies.csv --dry-run   # vérifier sans rien écrire
npm run bank -- import mes-copies.csv
npm run bank -- export nombres-5e             # exemple rempli, ou banque à retoucher
```

Dans une cellule, les lignes de la copie se séparent par `|` ou par un retour à la ligne (`||` écrit une vraie barre, pour un tableau en LaTeX). Pour les
équations, la colonne `flèches` donne une case par ligne : vide, `−7`, ou `−7 ; +7` si la droite diffère. Les en-têtes
français sont acceptés (`énoncé`, `lignes`, `juste`, `ligne fautive`, `motif`…). `id` et `student_alias`
peuvent rester vides. À la moindre erreur, rien n'est écrit.

## Budget du soir

Tout est dans `src/data/household.json` ; le moteur ne connaît aucune dépense.

- **`start_money`** : argent en poche avant le jour 1. **`max_debt`** : plafond de la dette.
- **`situations`** : ce qui dure d'un soir à l'autre (froid, maladie…). `effect` change le décor ; `members`
  liste ceux qui ont l'air triste (avec `sick`, le premier est le malade).
- **`expenses`** : une dépense a un prix (`cost`) et peut être obligatoire (`required`). Elle est proposée de
  `from_day` à `until_day`, seulement si les situations de `needs` durent et qu'aucune de `unless` ne dure.
  `paid` et `unpaid` donnent le texte de la nuit, les situations qui commencent (`starts`) et celles qui
  finissent (`clears`). Dans `unpaid`, `after: 2` s'applique au deuxième soir de suite sans payer.
- **`events`** : ce qui arrive un soir donné, avec éventuellement de l'argent en plus ou en moins (`money`).

## Histoire, rencontres et fins

Tout est dans `src/data/story.json` ; le moteur ne connaît ni pont, ni train, ni personnage.

- **`goal`** : ce qui s'achète le soir (prix, nombre). **`project`** : ce que construisent les verdicts justes
  (`target` : nombre de pièces à atteindre).
- **Conditions**, utilisables presque partout : `needs` et `unless` (choix déjà faits ou non), `min_rate`
  (réussite en %), `project` (`done` ou `open`), `min_goal`, `max_goal`, `serene` (rien ne va mal à la maison).
- **`encounters`** : quelqu'un se présente sans copie, le jour `day`, avant la copie n° `before` (sans `before` :
  après la dernière). `draw` : une seule rencontre du groupe est tirée au sort, pour varier les parties. Un choix
  peut coûter ou rapporter de l'argent (`money`) et des pièces (`pieces`), et laisser une trace (`sets`,
  `clears`) que d'autres conditions relisent. Au moins un choix doit rester gratuit. Le chrono est arrêté.
  `title` (rencontre) et `memory` (choix) légendent la photo souvenir ; `images/souvenirs.webp` a **une case par choix, dans
  l'ordre du fichier** (9 × 5) : ajouter un choix demande d'ajouter sa photo.
- **`mornings`, `letters`, `briefs`** : une de la gazette (la première qui convient), courrier, brèves au hasard.
- **`endings`** : la première fin dont les conditions sont remplies l'emporte ; la dernière est sans condition.
  `hint` est l'indice affiché tant qu'elle n'est pas découverte.
- S'adresser au joueur sans supposer si c'est une fille ou un garçon.

**Succès** (`src/data/achievements.json`) : un compteur à atteindre (`metric`, `min`), un choix fait (`flag`) ou une
fin découverte (`ending`). `secret` cache le succès tant qu'il n'est pas gagné. En mode « Inspecteur strict », ils ne
sont annoncés qu'en fin de journée, pour ne rien trahir.

**Équilibre** : 40 crédits le billet et 28 pièces ont été réglés en simulant des parties. À revérifier si les
quotas, le barème ou les dépenses changent.

## Sons et réglages

Bruitages et musiques sont des enregistrements libres (`sons/`, auteurs dans `sons/credits.txt`), joués par `src/ui/sound.ts`, qui
connaît aussi le tempo de chaque morceau (`BEAT`) pour les danses. Rien ne sonne avant
le premier clic, sauf si le navigateur le permet dès l'ouverture (`../son-au-lancement.js`). Les réglages (volumes, voix, animations, grand texte) sont gardés sur l'appareil ; touche M : couper le son.

## Visiteurs, répliques et objets

Tout est dans `src/data/visitors.json`. C'est du décor : rien n'y change la correction.

- **Un visiteur** a un surnom (jamais un prénom, un élève pourrait se croire visé), ses images
  (`images/<id>.webp`, `<id>-pied.webp`, `danse-<id>.webp`, `danse-<id>-pied.webp`) et des répliques : à l'arrivée, copie validée,
  copie refusée. 95 caractères au plus.
- **`loves` et `dance`** : sa station de radio préférée, et ce qu'il dit en arrivant quand elle passe.
- **Aucune réplique ne doit donner d'indice** sur la copie : les visiteurs sont tirés au hasard.
  Celles de `approved` et `rejected` doivent aussi convenir quand le verdict est faux, car en mode
  « Inspecteur strict » ce sont les seules montrées.
- **`wronged` et `missed`** : réactions à une copie juste refusée, à une erreur laissée passer.
- **`scripted`** : rendez-vous fixes, pour raconter une petite histoire d'un jour à l'autre.
- **`souvenirs`** : objets à acheter le soir (`price`), posés ensuite sur le guichet.

## Organisation du code

| Dossier | Rôle |
|---|---|
| `src/schemas/` | schémas Zod de toutes les données |
| `src/content/` | lecture, vérification croisée, stock de copies par jour |
| `src/engine/` | moteur sans affichage : hasard à graine, pile, verdict, journée, carrière, budget du soir, histoire, succès, sauvegarde |
| `src/engine/bank/` | CSV et fusion de banques |
| `src/ui/` | écrans : accueil, histoire, directives, bureau, rencontres, ticket, soirée, succès, réglages, sons |
| `src/scene/` | décor vivant : qui passe au guichet, dessin des personnages, façade, salon, fleuve et pont |
| `src/scripts/` | `validate-banks.ts`, `import-bank.ts`, `build.ts` |
| `tests/` | tests (`node --test`) |

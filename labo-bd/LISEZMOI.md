# Labo BD : Code-Héros

Escape game de programmation par blocs, de la 6e à la 3e, en bande dessinée. Jeu pour les élèves uniquement :
ni mode enseignant, ni suivi.

**État : étape 2 sur 3 (contenu et moteur). Il n'y a pas encore d'écran : rien n'est jouable.**

1. Contenu en JSON, schémas Zod, `validate-lab.ts` ← fait
2. Moteur de scripts, enquête, rangs, succès, sauvegarde, son, tests ← fait
3. Interface

## Commandes

| Commande | Effet |
|---|---|
| `npm run validate` | vérifie tout le contenu et joue chaque scène (`-- --details` : liste des scènes ; `-- --json`) |
| `npm run check` | validation, types et tests |

## Où est quoi

- `src/data/` : tout le contenu. Aucun texte de jeu ne s'écrit ailleurs.
  - `block-palette.json` : 8 familles de blocs, formes, ports, cases ; `heroes.json` : héros et autres personnages ;
  - `arcs/` : une classe par fichier ; `achievements.json` : succès ;
  - `audio.json` : morceaux, ambiances, jingles et bruitages, en notes et en couches de son (aucun fichier audio) ;
  - `rules.json` : barème des rangs, nombres permis par classe, réglages du bac à sable, décors et objets à dessiner.
- `src/schemas/` : la forme de chaque banque. `src/content/` : les vérifications de sens.
- `src/engine/` : le moteur, sans rien d'affiché. Les états sont de simples objets, jamais modifiés sur place.
  - `sandbox/` : `sandbox.ts` joue les scripts et note chaque changement comme un évènement ; `playback.ts` relit ces évènements
    (en continu, pas à pas, retour en arrière) ;
  - `judge.ts` : joue tous les essais et rend le verdict ; `blocks/edit.ts` : prendre, poser, remplir une case, annuler ;
  - `investigation.ts`, `session.ts`, `ranking.ts` : l'enquête, le déroulé d'une scène, le rang ;
  - `profile.ts`, `achievements.ts`, `storage.ts` : ce que le jeu retient, et la sauvegarde du navigateur ;
  - `audio/` : le son.

## Pour brancher l'interface (étape 3)

1. `new ProfileStorage(content, browserStore()).load()` donne le profil ; `readDraft` rend une scène commencée, sinon `newSession`.
2. Enquête : `openClue`, `tryGesture`, `notebook`, puis `answerLock`. Rappels : `nextHint`, `openHint`.
3. Atelier : `toolbox` (réserve), `newPiece` ou `lift` (prendre), `spotsFor` (endroits à éclairer), `drop` (poser), `History`.
4. `launch` rend le verdict et les évènements de chaque essai : les donner à `Playback` pour l'animation, et à `AudioEngine.playEvent`.
5. Réussite : `recordScene`, puis `unlockAchievements`, puis `save`. Sur le site : `mlXpAteliers.crediter("labo-bd", siteXp(content, profil))`.
6. Blocage : `recordBlocked`. Temps passé : `passTime`, seulement quand la page est visible.

## Choix pédagogiques

- Une variable est appelée « boîte » dans les textes, comme en classe.
- En 6e, l'origine du repère est dans le coin : aucun nombre négatif. Le repère complet de Scratch arrive en 5e.
- Chaque mot de spécialité est expliqué dans la scène où il apparaît (`new_words`), puis rangé dans un lexique.
- Le premier rappel est gratuit, les suivants coûtent des points de rang. Aucun ne donne la réponse du verrou (vérifié).
- Dès la 5e, la plupart des scènes sont jouées avec plusieurs valeurs : écrire la réponse « en dur » ne suffit pas.

## Règles du bac à sable

- Un personnage est un point (ses pieds). `avancer`, `ajouter à x/y` et `glisser` touchent tout ce qui est sur le trajet ;
  `aller à` se téléporte.
- Une porte ou une machine `on` est fermée ou active. Une zone `hazard` allumée arrête la scène avec `blocked_text`.
- Pour un évènement, seule la première réaction dont les conditions sont remplies se joue. Les effets retardés passent
  avant les scripts du même instant.
- Chaque tour de boucle et chaque déplacement dure un `tick`. Les textes se comparent sans majuscules, accents ni ponctuation.
- `par_block_count` compte les chapeaux et les blocs empilés, pas les blocs posés dans une case ni les scripts verrouillés.
- Garde-fous : durée maximale de la scène, nombre de blocs joués (`max_steps`), chaîne de messages ou d'appels qui se renvoient
  l'un l'autre (`message_depth`), division par 0. Chacun a son explication dans `rules.json` (`notices`).
- Une boucle qui tourne encore à la fin n'est pas une faute si tous les buts sont atteints.
- `solution_ast` sert à la vérification : à retirer du jeu construit.

## Règles du jeu

- Une case vide ou un atelier sans bloc empêche le lancement, sans compter comme un essai. Relancer le même script raté non plus.
- Le verrou ne s'ouvre qu'une fois les indices utiles lus ; une mauvaise réponse répétée ne compte qu'une fois.
- Les quatre arcs sont ouverts dès le départ ; dans un arc, les scènes s'ouvrent l'une après l'autre.
- L'enquête d'une scène déjà réussie peut être passée, mais ne donne alors aucun succès d'enquête.
- Rejouer garde toujours le meilleur résultat. Le rang d'un arc est la moyenne de ses scènes.
- La sauvegarde n'expire jamais. Un champ abîmé reprend sa valeur de départ sans entraîner les autres.

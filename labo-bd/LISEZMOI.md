# Labo BD : Code-Héros

Escape game de programmation par blocs, de la 6e à la 3e, en bande dessinée. Jeu pour les élèves uniquement :
ni mode enseignant, ni suivi.

**État : étape 1 sur 3 (contenu, schémas, validateur). Rien n'est encore jouable.**

1. Contenu en JSON, schémas Zod, `validate-lab.ts` ← fait
2. Moteur de scripts, enquête, rangs, succès, sauvegarde, son, tests
3. Interface

## Commandes

| Commande | Effet |
|---|---|
| `npm run validate` | vérifie tout le contenu (`-- --details` : liste des scènes ; `-- --json`) |
| `npm run check` | validation, types et tests |

## Où est quoi

- `src/data/` : tout le contenu. Aucun texte de jeu ne s'écrit ailleurs.
  - `block-palette.json` : 8 familles de blocs, formes, ports, cases ; `heroes.json` : héros et autres personnages ;
  - `arcs/` : une classe par fichier ; `achievements.json` : succès ;
  - `rules.json` : barème des rangs, nombres permis par classe, réglages du bac à sable, décors et objets à dessiner.
- `src/schemas/` : la forme de chaque banque. `src/content/` : les vérifications de sens, réutilisables par le moteur.

## Choix pédagogiques

- Une variable est appelée « boîte » dans les textes, comme en classe.
- En 6e, l'origine du repère est dans le coin : aucun nombre négatif. Le repère complet de Scratch arrive en 5e.
- Chaque mot de spécialité est expliqué dans la scène où il apparaît (`new_words`), puis rangé dans un lexique.
- Le premier rappel est gratuit, les suivants coûtent des points de rang. Aucun ne donne la réponse du verrou (vérifié).
- Dès la 5e, la plupart des scènes sont jouées avec plusieurs valeurs : écrire la réponse « en dur » ne suffit pas.

## Règles du bac à sable (à respecter à l'étape 2)

- Un personnage est un point (ses pieds). `avancer`, `ajouter à x/y` et `glisser` touchent tout ce qui est sur le trajet ;
  `aller à` se téléporte.
- Une porte ou une machine `on` est fermée ou active. Une zone `hazard` allumée arrête la scène avec `blocked_text`.
- Pour un évènement, seule la première réaction dont les conditions sont remplies se joue. Les effets retardés passent
  avant les scripts du même instant.
- Chaque tour de boucle et chaque déplacement dure un `tick`. Les textes se comparent sans majuscules, accents ni ponctuation.
- `par_block_count` compte les chapeaux et les blocs empilés, pas les blocs posés dans une case ni les scripts verrouillés.
- `solution_ast` sert à la vérification : à retirer du jeu construit.

# Press'Maths : cinq propositions de direction artistique

Ce sont des maquettes. Rien ici n'est utilisé par le site, et `calculware/` n'est pas modifié.
Chaque maquette est le jeu entier, avec le même contenu : seuls changent couleurs, dessins, polices et finitions.

| Identifiant | Style |
|---|---|
| `serigraphie` | Atelier de sérigraphie |
| `papier` | Papier découpé |
| `neon` | La foire, la nuit |
| `cahier` | Cahier de brouillon |
| `pixel` | La cartouche |
| `original` | Version actuelle, pour comparer |

## Reconstruire

Travailler sur une copie de `calculware/` (jamais l'original), avec ses dépendances et `roughjs` :

    JEU=/chemin/de/la/copie node construire.mjs <identifiant|tous> <dossier de sortie>

Il faut aussi Python (numpy, scipy, Pillow), fonttools et Playwright.
`galerie.html` est la page de comparaison. Elle attend les versions construites à côté d'elle,
et les captures dans `vues/<identifiant>-<titre|stands|balance|canon>.webp`.

## Crédits ajoutés

- Polices, toutes sous SIL Open Font License 1.1, depuis Google Fonts : Londrina Solid, Nunito (papier) ;
  Dela Gothic One, Space Grotesk (sérigraphie) ; Tilt Neon, Fredoka (néon) ; Caveat Brush, Pangolin (cahier) ;
  Jersey 15, Jersey 10 (pixel).
- `matieres/grain.webp` : d'après « rough_linen » et « blue_plaster_wall » de Poly Haven, CC0.
- Traits du cahier : rough.js, licence MIT.
- Couleurs du style pixel : palette « Endesga 32 », d'ENDESGA.
- Les crédits du jeu restent valables, voir `calculware/licences.txt`. Les dessins OpenMoji modifiés
  restent sous CC BY-SA 4.0.

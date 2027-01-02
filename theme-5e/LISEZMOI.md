# Thèmes des fiches de 5e

Un thème par chapitre, posé **par-dessus** les fiches : aucune question n'est modifiée. Pour enlever un thème, retirer de la page les deux lignes `<script src="theme-5e/…">`.

- `socle.js` : tout ce qui est commun (mode d'emploi en tête du fichier).
- `<thème>/theme.js` et `<thème>/planche.webp` : la scène et ses images.
- `atelier/` (non publié) : `planche.js` fabrique la planche d'images à partir de `atelier/<thème>.json`.

## Les règles

- Le thème vient de la notion, et le lien se dit en une phrase (`lien`).
- Une façon de jouer différente à chaque chapitre ; jamais seulement une image qui se complète.
- Chaque question réussie apporte quelque chose avec quoi l'élève joue dans la scène. Chapitre fini : il joue sans limite.
- Les nombres de la scène sont vrais : longueurs, sommes, angles, aires et fréquences sont calculés.
- La scène ne donne jamais la réponse d'une question de la fiche.
- « Masquer les visuels » enlève tout, et vaut pour toutes les fiches du site. À l'impression, rien ne paraît.
- Images libres (kits Kenney, CC0, pris sur opengameart.org), pas d'emoji, pas d'objet dessiné en code quand une image existe.

## Les thèmes

| Chapitre | Thème | Dossier | Fiches |
|---|---|---|---|
| 1. Relatifs, partie 1 | Le chantier de fouilles | `fouilles` | ch6 ex1, ex2 |
| 2. Symétrie axiale | Le lac miroir | `lac` | ch4 ex1, ch7 ex2 |
| 3. Fractions, partie 1 | La course | `course` | ch13 ex1, ex3 |
| 4. Angles et parallélisme | Le vitrail | `vitrail` | ch17 ex1 |
| 5. Calcul littéral, partie 1 | Le tapis à bagages | `bagages` | ch11 ex1 |
| 6. Relatifs, partie 2 | Le tir à la corde | `corde` | ch9 ex1 |
| 7. Triangles, partie 1 | Le pont en triangles | `pont` | ch12 ex1 |
| 8. Proportionnalité, partie 1 | La crêperie | `creperie` | ch10 ex1, ex2, ex3, proportionnalite_revision |
| 9. Symétrie centrale | Le tour de cartes | `cartes` | ch7 ex1 |
| 10. Relatifs, partie 3 | La montgolfière | `montgolfiere` | ch9 ex2 |
| 11. Calcul littéral, partie 2 | L'appartement | `appartement` | ch11 ex2 |
| 12. Proportionnalité, partie 2 | La traversée en van | `van` | ch14 ex1, ex2, ex3, ch10 ex4, ex5 |
| 13. Triangles, partie 2 | La régate | `regate` | ch8 ex2 (Aires) |
| 14. Fractions, partie 2 | Le studio de musique | `studio` | ch13 ex2, ex4, ex5 |
| 15. Statistiques | La réserve | `reserve` | ch19 ex1, ex2 |
| 16. Parallélogrammes | La nacelle | `nacelle` | ch16 ex1 |
| 17. Probabilités | La pêche aux canards | `canards` | ch18 ex1 |
| 18. Volumes et solides | L'aquarium | `aquarium` | ch8 ex3, ch15 ex1 |
| Enchaînements d'opérations | Le décollage | `fusee` | ch3 ex1, ex2, ex3 |
| Multiples et diviseurs | La chocolaterie | `chocolats` | ch5 ex1, ex2, ex3 |
| Périmètres et aires | L'enclos | `enclos` | ch8 ex1 |
| Programmation | La table traçante | `traceur` | ch20 ex1, ex2, ex3 |

## Refaire une planche

Les kits ne sont pas dans le dépôt : les retélécharger sur opengameart.org ou kenney.nl, tous en CC0, et les décompresser dans un même dossier.

- `obj2glb.py` : convertit en glb les kits livrés en obj (Furniture Kit, Space Kit).
- `pose.py` : fige une pose d'un mini-personnage. `garde.py` : ne garde que certains morceaux d'un modèle. `teint.py` : assombrit les couleurs de Nature Kit, sinon délavées. Ils écrivent les fichiers `pose-*.glb` cités dans les `.json` ; indiquer le dossier des kits avec `KITS=…`.
- `fusee.py` et `chocolats.py` : images préparées pour ces deux thèmes.

Autres sources, toutes en CC0 : icônes de musique « CC0 Music Icons » et « Jet Airplane » (opengameart.org), textures `castle_wall_slates` et `marble_01` (Poly Haven), cartes du Boardgame Pack (Kenney), ballon et sacs repris de `terres-d-aube-5e` (Quaternius).

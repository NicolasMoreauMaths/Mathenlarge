# Terres d'Aube — le village en 2D (essai)

Le même village que dans la version 3D (`terres-d-aube-nouvelle/`), avec la même histoire et les mêmes défis, mais en images peintes d'avance. Sert à comparer les deux.

**Pour y jouer** : ouvrir `terres-d-aube-2d/index.html` depuis le site (pas en double-cliquant sur le fichier). La page n'est liée nulle part et n'est pas proposée aux moteurs de recherche.

## Ordinateur et téléphone : deux mises en page séparées

Règle : on ne bride jamais l'ordinateur à cause du téléphone. Chacun a ses réglages et sa feuille de style ; on peut changer l'un sans toucher à l'autre.

| | Ordinateur (et tablette) | Téléphone |
|---|---|---|
| Hauteur visible, zoom, finesse | `contenu/appareils.json` → `ordinateur` | `contenu/appareils.json` → `telephone` |
| Places et tailles à l'écran | `ordinateur.css` | `telephone.css` |
| Peinture chargée | normale, ou grande (`_g`) si l'écran peut la montrer | légère (`_l`) |
| Commandes | ZQSD ou flèches, Maj, Espace, I (sac), N (nuit ou aube), M (son), souris et molette | doigt posé, glissé, pincé, bouton courir |
| Dialogues | personnage en grand à côté du texte | texte seul |
| Maths et choix | panneau à droite, la scène reste visible à gauche | panneau sur deux colonnes, question à gauche et clavier à droite |

`style.css` ne contient que l'habillage commun (cadres, couleurs, polices).

**Est un téléphone** : un écran tactile dont un côté fait 600 points ou moins. La même condition est écrite dans `index.html` et dans `moteur/jeu.js` : les changer ensemble.

### Sens de jeu sur téléphone : paysage, imposé

Décision prise le 23 décembre 2026. Le village est plus large que haut, les duels se jouent face à face, la question et le clavier tiennent côte à côte, et les deux pouces servent.

Tout est dans `moteur/ecran.js` :

1. Le titre et le prénom acceptent les deux sens (le prénom se tape mieux téléphone droit).
2. Au moment de « C'est parti », le jeu demande le plein écran couché. Android l'accepte en général, l'iPhone non.
3. Sinon, l'écran « Tourne ton téléphone » s'affiche et le jeu attend. Il revient, avec une pause, si l'élève remet son téléphone droit.
4. Rotation bloquée : le bouton « Coucher l'image » fait pivoter la page elle-même.

**À respecter pour la suite** : lire `Ecran.l`, `Ecran.h` et `Ecran.point(e)`, jamais `innerWidth`, `innerHeight` ou `clientX`, sinon le jeu se dérègle quand la page a pivoté. Dans `telephone.css`, pas de `vh` ni de `vw` pour ce qui sert pendant la partie. Viser 300 points de haut : textes courts, rien d'empilé.

Pour essayer : `?direct` saute l'introduction, `?finesse=l`, `n` ou `g` force une peinture.

## Comment c'est fait

1. Le village est composé dans Blender avec des modèles libres, puis photographié deux fois : la nuit et à l'aube.
2. Les personnages et les Familiers sont photographiés sous 8 angles, geste par geste.
3. Le navigateur n'affiche que ces images. Il ajoute le vent, les vagues, la lanterne, les lucioles et la fumée.

## Où changer quoi

| Pour changer… | Fichier |
|---|---|
| Les dialogues et la suite des événements | `contenu/histoire.ink`, puis `node outils/histoire.mjs` |
| Où sont les gens, les défis, la vitesse | `contenu/partie.json` |
| La caméra, selon l'appareil | `contenu/appareils.json` |
| L'aspect des cadres et des boutons | `style.css` et `images/menus/` |
| Les textes des Familiers | `contenu/familiers.json` |
| Les sons | `contenu/sons.json` et `sons/` |
| La carte (maisons, arbres, objets, lumières) | `contenu/village.json`, puis refaire les peintures |

## Refaire les images

Il faut Python avec `bpy` (Blender 5.1), `numpy`, `scipy`, `pillow`, `OpenEXR`, et les paquets de modèles cités dans `CREDITS.md`, rangés dans un dossier de travail indiqué par la variable `ATELIER` : `src/` (paquets), `ref/` (copie de la version 3D), `jeu/` (copie de ce dossier). Sans carte graphique, compter plus d'une heure.

- `outils/decor.py nuit 80 16`, `outils/decor.py aube 80 16` : les deux peintures (et `120 12` pour les grandes)
- `outils/decor.py donnees 40 1` : ce qui cache les personnages, le vent, l'eau
- `outils/decor.py plan 80 1` : où l'on peut marcher
- `outils/persos.sh` : les personnages
- `outils/emballer.py decor 80`, `decor 120`, `donnees 40`, `persos`, puis `outils/portraits.py` : range le tout pour le jeu

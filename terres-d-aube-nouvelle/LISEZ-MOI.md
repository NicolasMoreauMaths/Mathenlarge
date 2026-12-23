# Terres d'Aube, nouvelle version (essai)

Le début de l'aventure refait en 3D. L'ancien jeu (`terres-d-aube/`) n'est pas touché. Rien ne mène ici depuis le site.

## Ce qui se change sans toucher au moteur (`contenu/`)

- `histoire.ink` : dialogues et déroulé (format Ink). Après modification : `node outils/histoire.mjs`.
- `familiers.json` : types, PV, attaques, règles, duels.
- `partie.json` : vitesses, vue large et vue proche de la caméra (`commandes`), images par seconde et finesse maximale pour éviter la chauffe (`rythme`), habitants, défis de maths, objectifs, zones sauvages, plans de caméra.
- `monde.json`, `maisons.json`, `ambiances.json`, `personnages.json`, `sons.json` : décor, lumières, tenues, sons.

## Ajouter un modèle

L'ajouter dans `outils/ressources.json`, puis `node outils/importer.mjs <dossier des paquets>`.
Paquets npm nécessaires : @gltf-transform/core, extensions et functions, meshoptimizer, sharp, n8ao, inkjs, three, postprocessing, nipplejs, esbuild.

Deux qualités : « belle » (`decor_belle.glb`, `images/sols/`, ordinateurs) et « légère » (`decor.glb`, tablettes). Chaque appareil ne télécharge que la sienne. On en change dans le sac du joueur. La belle ajoute la brume et les rayons (`moteur/brume.js`, réglés dans `ambiances.json` et `monde.json`).

Essais : `?qualite=belle` ou `?qualite=legere` dans l'adresse force la finesse.

## Passer d'une zone à l'autre (prévu, pas encore fait)

Mesuré sur la version légère : monter toute la zone actuelle prend 0,9 s, dont 0,84 s pour semer les plantes ; le reste est presque immédiat.

1. Une zone = un fichier de contenu (comme `monde.json`), avec les mêmes modèles déjà en mémoire. Seuls les modèles nouveaux se téléchargent.
2. La zone suivante se prépare pendant qu'on marche vers la sortie, par petits morceaux pour ne pas figer l'image.
3. Les places des plantes sont calculées à l'avance et enregistrées, au lieu d'être tirées au chargement.
4. Le passage se fait par un endroit fermé (porte, pont, sous-bois) avec un fondu court ; l'ancienne zone est alors retirée de la mémoire.

# Terres d'Aube, nouvelle version (essai)

Le début de l'aventure refait en 3D. L'ancien jeu (`terres-d-aube/`) n'est pas touché. Rien ne mène ici depuis le site.

## Ce qui se change sans toucher au moteur (`contenu/`)

- `histoire.ink` : dialogues et déroulé (format Ink). Après modification : `node outils/histoire.mjs`.
- `familiers.json` : types, PV, attaques, règles, duels.
- `partie.json` : habitants, défis de maths, objectifs, zones sauvages, plans de caméra.
- `monde.json`, `maisons.json`, `ambiances.json`, `personnages.json`, `sons.json` : décor, lumières, tenues, sons.

## Ajouter un modèle

L'ajouter dans `outils/ressources.json`, puis `node outils/importer.mjs <dossier des paquets>`.
Paquets npm nécessaires : @gltf-transform/core, extensions et functions, meshoptimizer, sharp, n8ao, three-good-godrays, inkjs, three, postprocessing, nipplejs, esbuild.

Deux qualités : « belle » (`decor_belle.glb`, `images/sols/`, ordinateurs) et « légère » (`decor.glb`, tablettes). Chaque appareil ne télécharge que la sienne. On en change dans le sac du joueur.

Essais : `?qualite=belle` ou `?qualite=legere` dans l'adresse force la finesse. `?qualite=belle&ambiance=1` montre la brume et les rayons, pas encore réglés (image trop délavée).

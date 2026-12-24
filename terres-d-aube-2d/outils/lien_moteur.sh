#!/bin/bash
# Version du lien : tous les scripts du moteur réunis en un seul fichier (moteur/jeu.js).
# lien_moteur.sh <dossier>      ESBUILD=<chemin d'esbuild> s'il n'est pas dans le PATH
D="$1"; B="${ESBUILD:-esbuild}"; L="$D/moteur/lien.js"; G="$(mktemp)"; cp "$L" "$G"
"$B" "$D/moteur/jeu.js" --bundle --format=esm --charset=utf8 --external:*bibliotheques.js --outfile="$D/moteur_un.js" --log-level=warning || exit 1
sed -i -E "s#from \"(\.\./)+lib/#from \"../lib/#" "$D/moteur_un.js"
rm -r "$D/moteur"; mkdir "$D/moteur"; mv "$D/moteur_un.js" "$D/moteur/jeu.js"; mv "$G" "$L"; chmod 644 "$L"
find "$D" -type f | wc -l

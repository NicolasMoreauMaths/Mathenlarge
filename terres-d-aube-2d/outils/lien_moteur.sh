#!/bin/bash
# Version du lien : tous les scripts du moteur réunis en un seul fichier (moteur/jeu.js). lien_moteur.sh <dossier>
D="$1"; B=/tmp/claude-0/s/108731663032/scratchpad/npm/node_modules/.bin/esbuild; L=$D/moteur/lien.js; cp $L /tmp/claude-0/s/108731663032/scratchpad/rendu/lien_garde.js
$B $D/moteur/jeu.js --bundle --format=esm --charset=utf8 --external:*bibliotheques.js --outfile=$D/moteur_un.js --log-level=warning || exit 1
sed -i -E "s#from \"(\.\./)+lib/#from \"../lib/#" $D/moteur_un.js; rm -r $D/moteur; mkdir $D/moteur; mv $D/moteur_un.js $D/moteur/jeu.js; cp /tmp/claude-0/s/108731663032/scratchpad/rendu/lien_garde.js $L
grep -o 'from "[^"]*"' $D/moteur/jeu.js | sort | uniq -c; find $D -type f | wc -l

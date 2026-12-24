#!/bin/bash
# Les peintures définitives de Mirelac : mirelac.sh carte | arenes
cd "$(dirname "$0")"; export ZONE=mirelac; R=${ATELIER}/rendu
f(){ nice -n 5 python -u "${@:2}" > $R/$1.log 2>&1; echo "FINI $1" >> $R/ml_fin.log; }
if [ "$1" = arenes ]; then for a in place_reperes jardin eau_miroir deux_tours bassin; do ARENE=$a f ml_$a decor.py aube 1920 12; done; ZONE=montrempart ARENE=cave_verre f ml_cave decor.py aube 1920 12
else
f ml_80 decor.py aube 80 12
f ml_donnees decor.py donnees 40 1
fi
echo TOUT $1 >> $R/ml_fin.log

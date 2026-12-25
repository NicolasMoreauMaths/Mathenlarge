#!/bin/bash
# Les peintures définitives de Givrepic : la carte et ses quatre calques, puis les décors de duel et de défi.  givrepic.sh carte | arenes
cd "$(dirname "$0")"; export ZONE=givrepic; R=${ATELIER}/rendu
f(){ nice -n 5 python -u "${@:2}" > $R/$1.log 2>&1; echo "FINI $1" >> $R/gp_fin.log; }
if [ "$1" = arenes ]; then for a in place marches givre camp_givre palais terrasse; do ARENE=$a f gp_$a decor.py aube 1920 12; done
else
f gp_80 decor.py aube 80 12
f gp_donnees decor.py donnees 40 1
fi
echo TOUT $1 >> $R/gp_fin.log

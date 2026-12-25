#!/bin/bash
# Les peintures définitives de Port-Sablier : sablier.sh carte | arenes
cd "$(dirname "$0")"; export ZONE=sablier; R=${ATELIER}/rendu
f(){ nice -n 5 python -u "${@:2}" > $R/$1.log 2>&1; echo "FINI $1" >> $R/sa_fin.log; }
if [ "$1" = arenes ]; then for a in pont_navire bassin_port carte_mer entrepot etal_port quai dunes; do ARENE=$a f sa_$a decor.py aube 1920 12; done
else
f sa_80 decor.py aube 80 12
f sa_donnees decor.py donnees 40 1
fi
echo TOUT $1 >> $R/sa_fin.log

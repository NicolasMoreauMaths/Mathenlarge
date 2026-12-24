#!/bin/bash
# Les peintures définitives de la grotte, l'une après l'autre, après celles de la Route 2 : le mur d'ombre, la carte, puis les décors de duel et de défi.
cd "$(dirname "$0")"; export ZONE=grotte; R=${ATELIER}/rendu; B="0.5458 0.6651 0.6833 0.7953"
f(){ nice -n 6 python -u "${@:2}" > $R/$1.log 2>&1; echo "FINI $1" >> $R/g4_fin.log; }
AVEC=ombre f g4_mur decor.py aube 80 14 $B
AVEC=ombre f g4_murd decor.py donnees 40 1 $B
ARENE=mine f g4_mine decor.py aube 1920 12
ARENE=miroirs f g4_miroirs decor.py aube 1920 12
f g4_80 decor.py aube 80 12
for a in coeur lac galerie; do ARENE=$a f g4_$a decor.py aube 1920 12; done
echo TOUT >> $R/g4_fin.log

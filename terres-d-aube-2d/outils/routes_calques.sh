#!/bin/bash
# Les deux morceaux des routes qui changent avec l'histoire : la barrière du pont et la caravane arrêtée.
# Places en part de l'image, comptées depuis le bas à gauche.
cd "$(dirname "$0")"; R=${ATELIER}/rendu; P="nice -n 5 python"; rm -f $R/calques12.log
f(){ export ZONE=$1 AVEC=$2; $P decor.py aube 80 12 $4 $5 $6 $7 > $R/c12_$2.log 2>&1; $P decor.py donnees 40 1 $4 $5 $6 $7 >> $R/c12_$2.log 2>&1; $P calque.py ${ZONE}_aube_80_$4_$5.png $3 ${ZONE}_donnees_40_$4_$5.exr >> $R/c12_$2.log 2>&1; echo "FINI $2" >> $R/calques12.log; }
f route4 barriere barriere_pont 0.3696 0.3552 0.5435 0.4345
f route5 caravane caravane 0.4130 0.2759 0.6739 0.3793
echo TOUT >> $R/calques12.log

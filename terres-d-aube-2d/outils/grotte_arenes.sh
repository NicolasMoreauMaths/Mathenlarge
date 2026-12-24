#!/bin/bash
# Les décors de duel et de défi de la grotte, l'un après l'autre.  grotte_arenes.sh <points> <passes> <noms…>
cd "$(dirname "$0")"; export ZONE=grotte; p=$1; q=$2; shift 2
for a in "$@"; do ARENE=$a nice -n 4 python decor.py aube $p $q > ${ATELIER}/rendu/gr_$a.log 2>&1; echo "ARENE $a $p" >> ${ATELIER}/rendu/grotte_fin.log; done

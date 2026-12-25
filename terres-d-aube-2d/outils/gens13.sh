#!/bin/bash
# Les gens des maisons : portrait, puis vues du monde.
cd "$(dirname "$0")"; export FILS=2; P="nice -n 8 python"; F=${ATELIER}/rendu/gens13_fin.log
for n in jeanne fanchon barnabe brune; do ELEV=14 ZOOM=4 $P persos.py $n Idle:1:0 > ${ATELIER}/rendu/gens_$n.log 2>&1; ELEV=26 $P persos.py $n Idle:8:01234567 >> ${ATELIER}/rendu/gens_$n.log 2>&1; echo "MONDE $n" >> $F; done
echo TOUT >> $F

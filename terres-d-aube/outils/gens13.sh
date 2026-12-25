#!/bin/bash
# Les dresseurs facultatifs : portraits, vues du monde, puis gestes de duel.  gens13.sh noms…
cd "$(dirname "$0")"; export FILS=2; P="nice -n 8 python"; F=${ATELIER}/rendu/gens13_fin.log
for n in "$@"; do rm -f ${ATELIER}/rendu/portraits/$n/*.png; ELEV=14 ZOOM=4 $P persos.py $n Idle:1:0 > ${ATELIER}/rendu/gens_$n.log 2>&1; echo "TETE $n" >> $F; done
for n in "$@"; do ELEV=26 $P persos.py $n Idle:8:01234567 >> ${ATELIER}/rendu/gens_$n.log 2>&1; echo "MONDE $n" >> $F; $P duellistes.py $n Idle:8 Cheer:10 Hit_A:6 Throw:10 >> ${ATELIER}/rendu/gens_$n.log 2>&1; echo "DUEL $n" >> $F; done
echo "TOUT $1" >> $F

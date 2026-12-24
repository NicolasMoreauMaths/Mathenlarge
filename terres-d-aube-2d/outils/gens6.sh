#!/bin/bash
# Iris change de couleur de cheveux : on refait ses images, après les autres.
cd "$(dirname "$0")"; export FILS=2; P="nice -n 8 python"; F=${ATELIER}/rendu/gens5_fin.log; L=${ATELIER}/rendu/gens_iris2.log
while ! grep -q TOUT $F; do sleep 3; done
rm -f ${ATELIER}/rendu/portraits/iris/*.png ${ATELIER}/rendu/persos/iris/*.png ${ATELIER}/rendu/duel/iris/*.png
ELEV=14 ZOOM=4 $P persos.py iris Idle:1:0 > $L 2>&1; $P duellistes.py iris Idle:8 Cheer:10 Hit_A:6 Throw:10 >> $L 2>&1; ELEV=26 $P persos.py iris Idle:8:01234567 >> $L 2>&1; echo "FINI iris2" >> $F

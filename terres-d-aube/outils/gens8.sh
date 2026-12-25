#!/bin/bash
# Dracotempête, en même temps que Cornegel.
cd "$(dirname "$0")"; export FILS=2 LISSE=0 AO=2 PASSES=8; P="nice -n 8 python"; n=dracotempete; L=${ATELIER}/rendu/monstres_$n.log
$P duellistes.py $n Flying:12 Bite_Front:8 HitRecieve:6 Death:8 Dance:10 Jump:6 > $L 2>&1
ELEV=26 $P persos.py $n Flying:10:01234567 Dance:12:0 >> $L 2>&1
ELEV=14 ZOOM=4 $P persos.py $n Flying:1:0 >> $L 2>&1; echo "FINI draco2" >> ${ATELIER}/rendu/gens5_fin.log

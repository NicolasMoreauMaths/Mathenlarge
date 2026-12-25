#!/bin/bash
# La chute des Familiers volants, refaite seule (elle passait sous le sol).
cd "$(dirname "$0")"; export FILS=1 LISSE=0 AO=2 PASSES=8
for n in "$@"; do mkdir -p ${ATELIER}/rendu/vieux; mv ${ATELIER}/rendu/duel/$n/Death_*.png ${ATELIER}/rendu/vieux/ 2>/dev/null; python duellistes.py $n Death:8 > ${ATELIER}/rendu/chute_$n.log 2>&1; rm -f ${ATELIER}/rendu/emballe_$n.ok; echo "FINI $n" >> ${ATELIER}/rendu/chutes_fin.log; done

#!/bin/bash
# Les gens de la Grotte des Échos : d'abord les cinq portraits (pour juger vite), puis les vues du monde et les gestes.
cd "$(dirname "$0")"; export FILS=1; D=01234567; P=python; T="${*:-bertin paul lou vesper faussaire}"
for n in $T; do ELEV=14 ZOOM=4 $P persos.py $n Idle:1:0 > ${ATELIER}/rendu/gens_$n.log 2>&1; done; echo PORTRAITS >> ${ATELIER}/rendu/gens3_fin.log
for n in $T; do L=${ATELIER}/rendu/gens_$n.log
 G="Idle:8 Cheer:10"; case $n in bertin) ;; *) G="$G Hit_A:6 Throw:10";; esac
 [ $n = faussaire ] || $P duellistes.py $n $G >> $L 2>&1
 ELEV=26 $P persos.py $n Idle:8:$D >> $L 2>&1; echo "FINI $n" >> ${ATELIER}/rendu/gens3_fin.log
done; echo TOUT >> ${ATELIER}/rendu/gens3_fin.log

#!/bin/bash
# Les gens de Montrempart : d'abord les portraits, puis les vues du monde et les gestes de duel.
cd "$(dirname "$0")"; export FILS=1; D=01234567; P=python; T="${*:-armand margot sergent remi odile sentinelle}"; F=${ATELIER}/rendu/gens4_fin.log
[ -n "$SANS_PORTRAIT" ] || for n in $T; do ELEV=14 ZOOM=4 nice -n 6 $P persos.py $n Idle:1:0 > ${ATELIER}/rendu/gens_$n.log 2>&1; echo "PORTRAIT $n" >> $F; done
for n in $T; do L=${ATELIER}/rendu/gens_$n.log
 case $n in armand|remi) nice -n 6 $P duellistes.py $n Idle:8 Cheer:10 Hit_A:6 Throw:10 >> $L 2>&1;; margot|sergent) nice -n 6 $P duellistes.py $n Idle:8 Cheer:10 >> $L 2>&1;; esac
 C=; [ $n = sentinelle ] && C="Running_A:6:0246" # les soldats courent se ranger
 ELEV=26 nice -n 6 $P persos.py $n Idle:8:$D $C >> $L 2>&1; echo "FINI $n" >> $F
done

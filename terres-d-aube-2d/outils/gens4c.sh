#!/bin/bash
# Les gestes de duel d'Armand (cadre plus large : sa peau d'ours), de la Sentinelle et d'Odile. À lancer en deux files : gens4c.sh a | b
cd "$(dirname "$0")"; export FILS=1; P=python; F=${ATELIER}/rendu/gens4_fin.log
if [ "$1" = a ]; then CADRE=310 nice -n 4 $P duellistes.py armand Idle:8 Cheer:10 Hit_A:6 Throw:10 > ${ATELIER}/rendu/gens_armandd.log 2>&1; echo "FINI armand_duel" >> $F
else nice -n 4 $P duellistes.py sentinelle Idle:8 Cheer:10 Hit_A:6 Throw:10 > ${ATELIER}/rendu/gens_sentd.log 2>&1; echo "FINI sentinelle_duel" >> $F
nice -n 4 $P duellistes.py odile Idle:8 Cheer:10 > ${ATELIER}/rendu/gens_odiled.log 2>&1; echo "FINI odile_duel" >> $F; fi

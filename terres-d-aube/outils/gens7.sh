#!/bin/bash
# Le garde de givre, un peu plus petit : son casque sortait de l'image de duel.
cd "$(dirname "$0")"; export FILS=2; L=${ATELIER}/rendu/gens_garde2.log
while ! grep -q "TOUT arenes" ${ATELIER}/rendu/gp_fin.log; do sleep 3; done
rm -f ${ATELIER}/rendu/duel/garde_givre/*.png
nice -n 8 python duellistes.py garde_givre Idle:8 Cheer:10 Hit_A:6 Throw:10 > $L 2>&1; echo "FINI garde2" >> ${ATELIER}/rendu/gens5_fin.log

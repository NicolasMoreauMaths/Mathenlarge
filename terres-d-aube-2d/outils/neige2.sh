#!/bin/bash
# le décor de duel devant la porte, recadré : après le donjon
cd "$(dirname "$0")"; while ! grep -q "FINI mt_donjon" ${ATELIER}/rendu/mt_fin.log; do sleep 3; done
ZONE=montrempart ARENE=neige nice -n 5 python -u decor.py aube 1920 12 > ${ATELIER}/rendu/mt_neige2.log 2>&1; echo "FINI mt_neige2" >> ${ATELIER}/rendu/mt_fin.log

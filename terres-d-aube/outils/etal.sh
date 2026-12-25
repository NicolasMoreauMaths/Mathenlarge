#!/bin/bash
# Le comptoir d'Odile, après le donjon refait.
cd "$(dirname "$0")"; F=${ATELIER}/rendu/mt_fin.log; while ! grep -q "FINI mt_donjon2" $F; do sleep 3; done
ZONE=montrempart ARENE=etal nice -n 5 python -u decor.py aube 1920 12 > ${ATELIER}/rendu/mt_etal.log 2>&1; echo "FINI mt_etal" >> $F

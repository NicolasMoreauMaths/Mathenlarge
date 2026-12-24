#!/bin/bash
# Bannières plus sombres et accrochées plus haut : le décor du donjon refait, et le même coin de la grande carte (sans la Pierre).
cd "$(dirname "$0")"; export ZONE=montrempart; F=${ATELIER}/rendu/mt_fin.log; while ! grep -q "FINI mt_neige2" $F; do sleep 3; done
nice -n 5 python -u decor.py aube 80 14 .4346 .8093 .5654 .8954 > ${ATELIER}/rendu/mt_coin.log 2>&1; echo "FINI mt_coin" >> $F
ARENE=donjon nice -n 5 python -u decor.py aube 1920 12 > ${ATELIER}/rendu/mt_donjon2.log 2>&1; echo "FINI mt_donjon2" >> $F

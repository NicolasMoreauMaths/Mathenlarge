#!/bin/bash
# Suite de givrepic.sh : le bûcher de la place, puis les décors de duel et de défi.
cd "$(dirname "$0")"; export ZONE=givrepic; R=${ATELIER}/rendu
f(){ nice -n 5 python -u "${@:2}" > $R/$1.log 2>&1; echo "FINI $1" >> $R/gp_fin.log; }
while ! grep -q "TOUT carte" $R/gp_fin.log; do sleep 2; done
for q in "aube 80 14" "donnees 40 1"; do AVEC=feu f gp_feu_${q%% *} decor.py $q .4652 .5194 .5348 .5672; done
for a in marches place givre terrasse camp; do ARENE=$a f gp_$a decor.py aube 1920 12; done
echo TOUT arenes >> $R/gp_fin.log

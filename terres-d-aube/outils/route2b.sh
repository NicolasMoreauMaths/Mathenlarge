#!/bin/bash
# La fin de la Route 2 : les quatre décors de duel, puis la grande peinture par morceaux.
cd "$(dirname "$0")"; export ZONE=route2; R=${ATELIER}/rendu
f(){ for i in 1 2; do python -u "${@:2}" > $R/$1.log 2>&1 && break; done; echo "FINI $1" >> $R/r2_fin.log; }
CASSE=3.6 ARENE=pont f fin_pont decor.py aube 2560 14
for a in collines bosquet peage; do ARENE=$a f fin_$a decor.py aube 2560 14; done
./morceaux.sh route2 120 12 3 2
echo TOUT >> $R/r2_fin.log

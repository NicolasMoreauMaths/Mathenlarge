#!/bin/bash
# Les grandes peintures de la Route 2, l'une après l'autre (chacune prend 3 à 4 Go de mémoire).
cd "$(dirname "$0")"; export ZONE=route2; R=${ATELIER}/rendu
f(){ ./file.sh "$@"; echo "FINI $1" >> $R/r2_fin.log; }
ARENE=peage f ea_peage decor.py aube 480 5
ARENE=bosquet f ea_bosquet decor.py aube 480 5
f r2_120 decor.py aube 120 12
ARENE=collines f fin_collines decor.py aube 2560 14
CASSE=3.6 ARENE=pont f fin_pont decor.py aube 2560 14
echo TOUT >> $R/r2_fin.log

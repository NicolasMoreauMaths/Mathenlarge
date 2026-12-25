#!/bin/bash
# Les peintures définitives des trois routes, une à la fois (à côté des personnages). routes.sh cartes | arenes | calques
cd "$(dirname "$0")"; R=${ATELIER}/rendu
f(){ ZONE=$1 nice -n 5 python -u "${@:3}" > $R/$1_$2.log 2>&1; echo "FINI $1_$2" >> $R/routes_fin.log; }
case $1 in
donnees) for z in route3 route4 route5; do f $z donnees decor.py donnees 40 1; done;;
arenes) for a in route3:col route3:tour route3:vallee route4:sous_bois route4:pierres route4:danse route5:plage route5:camp_dunes route5:sable; do ARENE=${a#*:} f ${a%:*} a_${a#*:} decor.py aube 1920 12; done;;
cartes) for z in route3 route4 route5; do f $z 80 decor.py aube 80 12; done;;
esac
echo TOUT $1 >> $R/routes_fin.log

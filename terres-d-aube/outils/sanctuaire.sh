#!/bin/bash
# Les peintures définitives de l'île de l'Aube : sanctuaire.sh carte | arenes
cd "$(dirname "$0")"; export ZONE=sanctuaire; R=${ATELIER}/rendu
f(){ nice -n 5 python -u "${@:2}" > $R/$1.log 2>&1; echo "FINI $1" >> $R/sc_fin.log; }
if [ "$1" = arenes ]; then for a in lice:aube rite:nuit pesee:nuit pesee:aube rite:aube sautoir:aube tribune:aube banquet:nuit; do ARENE=${a%:*} f sc_${a/:/_} decor.py ${a#*:} 1920 12; done
else
f sc_80 decor.py aube 80 12
f sc_80n decor.py nuit 80 12
f sc_donnees decor.py donnees 40 1
fi
echo TOUT $1 >> $R/sc_fin.log

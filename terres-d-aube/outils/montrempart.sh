#!/bin/bash
# Les peintures définitives de Montrempart : la carte et ses trois calques (deux grilles, la Pierre), puis les décors de duel et de défi.  montrempart.sh carte | arenes
cd "$(dirname "$0")"; export ZONE=montrempart; R=${ATELIER}/rendu
f(){ nice -n 5 python -u "${@:2}" > $R/$1.log 2>&1; echo "FINI $1" >> $R/mt_fin.log; }
if [ "$1" = arenes ]; then for a in manoeuvres boucliers cour neige donjon; do ARENE=$a f mt_$a decor.py aube 1920 12; done
else
f mt_80 decor.py aube 80 12
f mt_donnees decor.py donnees 40 1
while read n b; do for q in "aube 80 14" "donnees 40 1"; do AVEC=$n f mt_${n}_${q%% *} decor.py $q $b; done; done <<< "cour .4478 .4476 .5522 .5365
salle .4478 .6857 .5522 .7746
pierre .4348 .8095 .5652 .8952"
fi
echo TOUT $1 >> $R/mt_fin.log

#!/bin/bash
# Tout ce que l'arène d'Anselme demande à Blender, l'un après l'autre. grain.sh pieces | decors | morceaux (puis balance.py) | hauts | carte
cd "$(dirname "$0")"; export ZONE=arene_grain; P="nice -n 3 python"; R=${ATELIER}/rendu
m(){ ARENE=$1 SEUL=$2 $P interieur.py aube 1920 $3 ${@:4} > $R/ig_$1_$2.log 2>&1; echo "FINI $1_$2" >> $R/grain.log; }
case $1 in
pieces) m machine roue 24 .25 .1 .48 .5; m machine bras 20 .74 0 1 1;;
morceaux) m balance fleau 16 0 .4 1 1; m balance plateau_g 16 .1 .1 .5 1; m balance plateau_d 16 .5 .1 .9 1;;
decors) for a in machine balance; do ARENE=$a $P interieur.py aube 1920 12 > $R/ig_$a.log 2>&1 && $P emballer_duel.py decor $a 1920 aube >> $R/ig_$a.log 2>&1; echo "FINI $a" >> $R/grain.log; done;;
hauts) export AVEC=hauts; $P interieur.py aube 80 12 .26 .27 .74 .83 > $R/ig_hauts.log 2>&1; $P interieur.py donnees 40 1 .26 .27 .74 .83 >> $R/ig_hauts.log 2>&1; $P calque.py arene_grain_aube_80_0.26_0.27.png plateaux_hauts arene_grain_donnees_40_0.26_0.27.exr >> $R/ig_hauts.log 2>&1; echo "FINI hauts" >> $R/grain.log;;
carte) $P interieur.py plan 80 1 > $R/ig_plan.log 2>&1; $P interieur.py donnees 40 1 > $R/ig_donnees.log 2>&1; $P emballer.py donnees 40 >> $R/ig_donnees.log 2>&1; $P interieur.py aube 80 12 > $R/ig_carte.log 2>&1; $P emballer.py decor 80 aube >> $R/ig_carte.log 2>&1; echo "FINI carte" >> $R/grain.log;;
esac

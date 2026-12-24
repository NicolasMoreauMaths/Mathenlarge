#!/bin/bash
# Les décors des mini-jeux : la mer par la tranche, la vue du haut de la piste, le pré vu de haut.
cd "$(dirname "$0")"; P=python; R=${ATELIER}/rendu; : > $R/fonds_fin.log
$P carte_pre.py; nice -n 5 $P fonds.py eau 1920 12 > $R/f1.log 2>&1; echo FINI eau >> $R/fonds_fin.log
nice -n 5 $P fonds.py montagne 1920 12 > $R/f2.log 2>&1; echo FINI montagne >> $R/fonds_fin.log
ZONE=pre ARENE=pre nice -n 5 $P decor.py aube 1920 12 > $R/pre.log 2>&1; ZONE=pre $P emballer_duel.py decor pre 1920 aube > $R/pre2.log 2>&1; echo FINI pre >> $R/fonds_fin.log

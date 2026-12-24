#!/bin/bash
# Grotte : la grille de marche, les données puis la peinture provisoire (40 points par mètre).
cd "$(dirname "$0")"; export ZONE=grotte; P="nice -n 6 python"
$P decor.py plan 20 1 > ${ATELIER}/rendu/gr_plan.log 2>&1; echo PLAN >> ${ATELIER}/rendu/grotte_fin.log
$P decor.py donnees 40 1 > ${ATELIER}/rendu/gr_don.log 2>&1; echo DONNEES >> ${ATELIER}/rendu/grotte_fin.log
$P decor.py aube 40 12 > ${ATELIER}/rendu/gr_40.log 2>&1; echo AUBE >> ${ATELIER}/rendu/grotte_fin.log

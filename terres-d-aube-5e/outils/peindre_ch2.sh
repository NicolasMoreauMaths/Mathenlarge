#!/bin/bash
# Peint les deux lieux du chapitre 2 : plan, données, cristaux allumés (aube), cristaux endormis (soir), et la grille du métro à part.
cd "$(dirname "$0")/.."; P="nice -n 2 b3d/bin/python -W ignore atelier/decor.py"
for z in grotte5 metro; do export ZONE=$z; $P plan 24 1; $P donnees 40 1; done 2>&1 | grep -E "Error|RENDU|marche"
for z in metro grotte5; do export ZONE=$z; for a in aube soir; do $P $a 80 26 2>&1 | grep -E "Error|RENDU"; done; done
export ZONE=metro; for a in aube soir; do AVEC=grille $P $a 80 26 .3906 .43 .4427 .6 2>&1 | grep -E "Error|RENDU"; done; echo TOUT

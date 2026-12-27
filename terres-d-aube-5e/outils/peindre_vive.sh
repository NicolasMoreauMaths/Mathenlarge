#!/bin/bash
# Peint un lieu de la rivière : peindre_vive.sh vive3 | echasses3
cd "$(dirname "$0")/.."; export ZONE=$1
for q in "plan 24 1" "donnees 40 1" "aube 80 26"; do nice -n 4 b3d/bin/python -W ignore atelier/decor.py $q 2>&1 | grep -E "RENDU|PLAN|Traceback|Error:|^  File"; done
echo TOUT $1

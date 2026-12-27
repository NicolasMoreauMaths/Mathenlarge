#!/bin/bash
# Peint la ligne de Montrempart : peindre_ligne.sh ligne5
cd "$(dirname "$0")/.."; export ZONE=${1:-ligne5}
for q in "plan 24 1" "donnees 40 1" "aube 80 26"; do nice -n 6 b3d/bin/python -W ignore atelier/decor.py $q 2>&1 | grep -E "RENDU|PLAN|Traceback|Error:|^  File"; done
echo TOUT $ZONE

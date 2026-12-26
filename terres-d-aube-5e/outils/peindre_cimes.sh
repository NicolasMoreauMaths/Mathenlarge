#!/bin/bash
# Peint la télébenne des Cimes et la piste de luge : plan, données, peinture entière.   peindre_cimes.sh [cimes4|piste4]
cd "$(dirname "$0")/.."; python3 cinq/carte_cimes.py
for z in ${1:-cimes4 piste4}; do export ZONE=$z
  for q in "plan 24 1" "donnees 40 1" "aube 80 26"; do nice -n 6 b3d/bin/python -W ignore atelier/decor.py $q 2>&1 | grep -E "RENDU|PLAN|Traceback|Error:|^  File"; done; echo TOUT $z
done

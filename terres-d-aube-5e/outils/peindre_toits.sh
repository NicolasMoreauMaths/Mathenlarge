#!/bin/bash
# Peint les toits de Zénith : plan, données, peinture entière.
cd "$(dirname "$0")/.."; export ZONE=toits5; P="nice -n 10 b3d/bin/python -W ignore cinq/ruines.py"
python3 cinq/carte_toits.py; $P plan 24 1; $P donnees 40 1; [ "$1" = vite ] && { $P nuit 16 6; echo APERCU; exit; }; $P nuit 80 30; echo TOUT

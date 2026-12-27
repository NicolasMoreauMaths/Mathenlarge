#!/bin/bash
# Peint la place sous verre : plan, données, la porte fermée (à part), la peinture entière.
cd "$(dirname "$0")/.."; export ZONE=verriere; P="nice -n 6 b3d/bin/python -W ignore cinq/ruines.py"
$P plan 24 1 2>&1 | grep -E "Error:|marche"; $P donnees 40 1 2>&1 | grep -E "Error:|RENDU"
AVEC=porte $P nuit 80 30 .44 .03 .575 .17 2>&1 | grep -E "Error:|RENDU"; $P nuit 80 30 2>&1 | grep -E "Error:|RENDU"; echo TOUT

#!/bin/bash
# Peint le niveau −12 : plan, données, grille fermée, peinture entière.
cd "$(dirname "$0")/.."; export ZONE=fonds; P="nice -n 10 b3d/bin/python -W ignore cinq/ruines.py"
$P plan 24 1; $P donnees 40 1; AVEC=porte $P nuit 80 32 .7625 .258 .822 .3733; $P nuit 80 30; echo TOUT

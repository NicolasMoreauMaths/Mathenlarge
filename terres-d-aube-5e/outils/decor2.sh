#!/bin/bash
# Refait la peinture de Zénith : vue coupée, vue entière, données. Le journal : rendu/dec2.log
cd "$(dirname "$0")/.."; P="nice -n 6 b3d/bin/python -W ignore"
$P cinq/zenith.py donnees 40 1; COUPE=1 $P cinq/zenith.py donnees 40 1; COUPE=1 $P cinq/zenith.py nuit 80 40 0 .44 1 .76; $P cinq/zenith.py nuit 80 48; echo TOUT

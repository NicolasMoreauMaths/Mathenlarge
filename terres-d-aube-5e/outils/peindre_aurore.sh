#!/bin/bash
# Peint Bourg-Aurore 5e : attend que l'atelier soit libre, puis plan, données, jour, soir.
cd "$(dirname "$0")/../atelier"; while pgrep -f "cinq/ruines.py nuit 80 30" >/dev/null; do sleep 5; done
export ZONE=aurore; P="nice -n 10 ../b3d/bin/python -W ignore decor.py"
$P plan 80 1; $P donnees 40 1; $P jour 80 12; $P soir 80 12; echo TOUT

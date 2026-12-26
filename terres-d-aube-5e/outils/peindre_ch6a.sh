#!/bin/bash
# Peint l'île du Sanctuaire et le navire (chapitre 6).  peindre_ch6a.sh essai | tout
cd "$(dirname "$0")/.."; P="nice -n 5 b3d/bin/python -W ignore atelier/decor.py"; f(){ grep -E "Error:|RENDU|marche"; }
if [ "$1" = essai ]; then ZONE=navire6 $P aube 26 10 2>&1 | f & ZONE=ile6 $P soir 24 8 2>&1 | f; wait; fi
if [ "$1" = tout ]; then for z in ile6 navire6; do export ZONE=$z; $P plan 24 1 2>&1 | f; $P donnees 40 1 2>&1 | f; done; ZONE=navire6 $P aube 80 26 2>&1 | f; for a in aube soir; do ZONE=ile6 $P $a 80 26 2>&1 | f; done; fi; echo TOUT

#!/bin/bash
# Peint la grande salle de l'usine (chapitre 5) : plan, données, jour, soir.   puis la galerie de Vesper.
cd "$(dirname "$0")/.."; P="nice -n 6 b3d/bin/python -W ignore atelier/interieur.py"
for z in ${@:-machine5}; do export ZONE=$z; $P plan 60 1 2>&1 | grep -E "Error:|PLAN"; $P donnees 40 1 2>&1 | grep -E "Error:|RENDU"; for a in aube $([ $z = machine5 ] && echo soir); do $P $a 100 26 2>&1 | grep -E "Error:|RENDU"; done; done; echo TOUT

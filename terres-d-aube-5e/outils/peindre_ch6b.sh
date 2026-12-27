#!/bin/bash
# Peint le sommet interdit (chapitre 6) : plan, données, nuit ; puis Halle-Grain, la nuit du Jour zéro.
cd "$(dirname "$0")/.."; P="nice -n 6 b3d/bin/python -W ignore"
export ZONE=sommet6; $P cinq/ruines.py plan 24 1 2>&1 | grep -E "Error:|marche"; $P cinq/ruines.py donnees 40 1 2>&1 | grep -E "Error:|RENDU"; $P cinq/ruines.py nuit 80 30 2>&1 | grep -E "Error:|RENDU"; echo TOUT

#!/bin/bash
# Peint la salle des chiffres (chapitre 5) : plan, données, nuit.
cd "$(dirname "$0")/.."; export ZONE=chiffres; P="nice -n 6 b3d/bin/python -W ignore cinq/ruines.py"
$P plan 24 1 2>&1 | grep -E "Error:|marche"; $P donnees 40 1 2>&1 | grep -E "Error:|RENDU"; $P nuit 100 30 2>&1 | grep -E "Error:|RENDU"; echo TOUT

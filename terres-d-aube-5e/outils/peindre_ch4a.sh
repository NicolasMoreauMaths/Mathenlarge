#!/bin/bash
# Peint Givrepic en fête (chapitre 4) : plan, données, plein jour, soir.
cd "$(dirname "$0")/.."; export ZONE=givrepic5; P="nice -n 6 b3d/bin/python -W ignore atelier/decor.py"
$P plan 24 1 2>&1 | grep -E "Error:|marche"; $P donnees 40 1 2>&1 | grep -E "Error:|RENDU"; for a in aube soir; do $P $a 80 26 2>&1 | grep -E "Error:|RENDU"; done; echo TOUT

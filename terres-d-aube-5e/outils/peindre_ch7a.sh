#!/bin/bash
# Peint le quai du Phare sous les lanternes (chapitre 7) : plan, données, puis la nuit.
cd "$(dirname "$0")/.."; P="nice -n 5 b3d/bin/python -W ignore atelier/decor.py"; f(){ grep -E "Error:|RENDU|marche"; }
export ZONE=port7; $P plan 24 1 2>&1 | f; $P donnees 40 1 2>&1 | f; $P aube 80 26 2>&1 | f; echo TOUT

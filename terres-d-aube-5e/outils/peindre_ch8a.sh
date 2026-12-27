#!/bin/bash
# Peint le gué des Passeurs dans le souvenir de Mamina (chapitre 8) : plan, données, puis le plein soleil.
cd "$(dirname "$0")/.."; P="nice -n 5 b3d/bin/python -W ignore atelier/decor.py"; f(){ grep -E "Error:|RENDU|marche"; }
export ZONE=lac8s; $P plan 24 1 2>&1 | f; $P donnees 40 1 2>&1 | f; $P aube 80 26 2>&1 | f; echo TOUT

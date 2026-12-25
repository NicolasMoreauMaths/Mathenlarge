#!/bin/bash
# Peint les deux maisons du chapitre 1.
cd "$(dirname "$0")/.."; P="nice -n 6 b3d/bin/python -W ignore"
export ZONE=m_mamina; R="$P cinq/ruines.py"; $R plan 24 1; $R donnees 40 1; $R nuit 110 40
cd atelier; export ZONE=m_celeste; P="nice -n 6 ../b3d/bin/python -W ignore"; $P interieur.py plan 60 1; $P interieur.py donnees 40 1; $P interieur.py aube 100 12; $P interieur.py soir 100 12; echo TOUT

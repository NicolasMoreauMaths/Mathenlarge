#!/bin/bash
# Peint la maison abandonnée (chapitre 4).
cd "$(dirname "$0")/../atelier"; export ZONE=m_ruine; P="nice -n 6 ../b3d/bin/python -W ignore"; $P interieur.py plan 60 1 | grep PLAN; $P interieur.py donnees 40 1 | grep RENDU; $P interieur.py aube 100 14 | grep RENDU; echo TOUT

#!/bin/bash
# Les peintures définitives des deux époques, et leurs portes fermées. decors.sh usine|zenith
cd "$(dirname "$0")/.."; P="nice -n 5 b3d/bin/python -u"; B=".42 .42 .58 .70"
if [ $1 = usine ]; then export ZONE=usine; $P atelier/decor.py plan 34 1; $P atelier/decor.py donnees 40 1; AVEC=porte $P atelier/decor.py aube 80 14 $B; $P atelier/decor.py aube 80 14
else $P cinq/zenith.py plan 34 1; $P cinq/zenith.py donnees 40 1; AVEC=porte $P cinq/zenith.py nuit 80 40 $B; $P cinq/zenith.py nuit 80 48; fi; echo TOUT

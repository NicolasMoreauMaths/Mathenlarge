#!/bin/bash
# Portraits du chapitre 1 : seulement les poses et l'angle utiles, trois personnages à la fois.
cd "$(dirname "$0")/.."; export FILS=1 ELEV=14 ZOOM=4 ECHANT=20
un(){ rm -rf rendu/portraits/$1; nice -n 4 b3d/bin/python atelier/persos.py "$@" 2>&1 | grep Error:; echo PORTRAIT $1; }; export -f un
printf '%s\n' "rivet Idle:1:7" "okto Idle:1:7" "vieux_malo Idle:1:7 Interact:3:7 Hit_A:4:7" "helene Idle:1:7 Interact:3:7" "aieul Idle:1:7 Interact:3:7" "aieule Idle:1:7 Interact:3:7" | xargs -P3 -I{} bash -c 'un {}'
echo TOUT

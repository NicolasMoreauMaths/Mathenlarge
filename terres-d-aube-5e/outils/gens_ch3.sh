#!/bin/bash
# Les habitants du chapitre 3.  gens_ch3.sh marche | portraits   (deux à la fois)
cd "$(dirname "$0")/.."; export FILS=1
un(){ nice -n 3 b3d/bin/python -W ignore atelier/persos.py "$@" 2>&1 | grep -E "Error:|KeyError"; echo FINI $1; }; export -f un
if [ "$1" = marche ]; then export ELEV=26 ECHANT=14; printf '%s\n' "prosper Idle:8:01234567 Walking_A:12:01234567 Interact:12:04 Hit_A:10:024 Sit_Chair_Idle:8:0" "celeste Sit_Chair_Idle:8:0" "nael Sit_Chair_Idle:8:0" "gisele Idle:8:01234567 Interact:12:0" "perrine Idle:8:01234567 Walking_A:12:01234567 Interact:12:0" "blaise Idle:8:01234567 Walking_A:12:01234567 Cheer:12:0 Interact:12:0" "ambroise Idle:8:01234567 Interact:12:0" | xargs -P2 -I{} bash -c 'un {}'; fi
if [ "$1" = portraits ]; then export ELEV=14 ZOOM=4 ECHANT=20; printf '%s\n' "prosper Idle:1:7 Interact:3:7 Hit_A:4:7" "gisele Idle:1:7" "perrine Idle:1:7" "blaise Idle:1:7 Interact:3:7" "ambroise Idle:1:7" | xargs -P2 -I{} bash -c 'un {}'; fi
echo TOUT

#!/bin/bash
# Les habitants du chapitre 2.  gens_ch2.sh marche | portraits   (deux à la fois)
cd "$(dirname "$0")/.."; export FILS=1
un(){ nice -n 12 b3d/bin/python -W ignore atelier/persos.py "$@" 2>&1 | grep Error:; echo FINI $1; }; export -f un
if [ "$1" = marche ]; then export ELEV=26 ECHANT=14; printf '%s\n' "anatole Idle:8:01234567 Walking_A:12:01234567 Interact:12:0" "rosalie Idle:8:01234567 Walking_A:12:01234567 Sit_Chair_Idle:8:0" "suie Idle:8:01234567 Walking_A:12:01234567 Cheer:12:0" "gontran Idle:8:01234567 Walking_A:12:01234567 Interact:12:04 Hit_A:10:024" | xargs -P2 -I{} bash -c 'un {}'; fi
if [ "$1" = portraits ]; then export ELEV=14 ZOOM=4 ECHANT=20; printf '%s\n' "gontran Idle:1:7 Interact:3:7 Hit_A:4:7" "anatole Idle:1:7 Interact:3:7" "rosalie Idle:1:7" "suie Idle:1:7" "passant_z1 Idle:1:7" "passant_z2 Idle:1:7" "passant_z3 Idle:1:7" "pim Idle:1:7" | xargs -P2 -I{} bash -c 'un {}'; fi
echo TOUT

#!/bin/bash
# Les habitants du chapitre 5.  gens_ch5.sh marche | portraits
cd "$(dirname "$0")/.."; export FILS=1
un(){ nice -n 3 b3d/bin/python -W ignore atelier/persos.py "$@" 2>&1 | grep -E "Error:|KeyError"; echo FINI $1; }; export -f un
if [ "$1" = marche ]; then export ELEV=26 ECHANT=14; printf '%s\n' "vesper_v Idle:8:01234567 Walking_A:12:01234567 Interact:12:017 Hit_A:10:07" "veilleur Idle:8:01234567 Walking_A:12:01234567 Interact:12:0267" "firmin Idle:8:01234567 Walking_A:12:01234567 Interact:12:0123456 Hit_A:10:0" "odette Idle:8:01234567 Walking_A:12:01234567 Interact:12:0123456" "basile Idle:8:01234567 Walking_A:12:01234567 Interact:12:0123456" "celeste Accroupi:20:0,0.5,1,1.5,2,2.5,3,3.5,4" "celeste Accroupi:20:4.5,5,5.5,6,6.5,7,7.5" "celeste Accroupi_Idle:12:16" | xargs -P2 -d '\n' -I{} bash -c 'un {}'; fi
if [ "$1" = portraits ]; then export ELEV=14 ZOOM=4 ECHANT=20; printf '%s\n' "vesper_v Idle:1:7 Interact:3:7 Hit_A:4:7 Cheer:6:7" "firmin Idle:1:7 Interact:3:7" "odette Idle:1:7" "basile Idle:1:7" "veilleur Idle:1:7" | xargs -P2 -d '\n' -I{} bash -c 'un {}'; fi
echo TOUT

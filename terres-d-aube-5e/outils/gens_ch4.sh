#!/bin/bash
# Les habitants du chapitre 4.  gens_ch4.sh marche | portraits
cd "$(dirname "$0")/.."; export FILS=1
un(){ nice -n 3 b3d/bin/python -W ignore atelier/persos.py "$@" 2>&1 | grep -E "Error:|KeyError"; echo FINI $1; }; export -f un
if [ "$1" = marche ]; then export ELEV=26 ECHANT=14; printf '%s\n' "celeste Throw:10:3454" "ivalu_v Idle:8:01234567 Walking_A:12:01234567 Interact:12:07" "zephirin Idle:8:01234567 Interact:12:07 Cheer:12:0 Hit_A:10:024" "mila Idle:8:01234567 Running_A:12:01234567 Throw:10:017 Hit_A:10:07 Cheer:12:0" "oscar Idle:8:01234567 Running_A:12:01234567 Throw:10:017 Hit_A:10:07 Cheer:12:0" "anouk Idle:8:01234567 Running_A:12:01234567 Throw:10:017 Hit_A:10:07 Cheer:12:0" "lugeur_a Idle:8:01234567 Walking_A:12:01234567" "lugeur_b Idle:8:01234567 Walking_A:12:01234567" "nael Sit_Floor_Idle:8:07" | xargs -P2 -I{} bash -c 'un {}'; fi
if [ "$1" = portraits ]; then export ELEV=14 ZOOM=4 ECHANT=20; printf '%s\n' "ivalu_v Idle:1:7 Interact:3:7" "zephirin Idle:1:7 Interact:3:7 Hit_A:4:7" "mila Idle:1:7 Interact:3:7" "oscar Idle:1:7" "anouk Idle:1:7" | xargs -P2 -I{} bash -c 'un {}'; fi
echo TOUT

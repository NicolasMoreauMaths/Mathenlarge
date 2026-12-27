#!/bin/bash
# Céleste à vingt, trente-cinq et cinquante ans (chapitre 7).  gens_ch7.sh marche | portraits
cd "$(dirname "$0")/.."; export FILS=1; cp cinq/gens_ch7.json atelier/
un(){ nice -n 10 b3d/bin/python -W ignore atelier/persos.py "$@" 2>&1 | grep -E "Error:|KeyError"; echo FINI $1; }; export -f un
if [ "$1" = marche ]; then export ELEV=26 ECHANT=14; for n in celeste20 celeste35 celeste50; do printf '%s\n' "$n Idle:8:01234567 Interact:12:0246" "$n Walking_A:12:01234567" "$n Running_A:16:01234567"; done | xargs -P2 -d '\n' -I{} bash -c 'un {}'; fi
if [ "$1" = portraits ]; then export ELEV=14 ZOOM=4 ECHANT=20; printf '%s\n' "celeste20 Idle:1:1 Interact:3:1 Hit_A:4:1" "celeste35 Idle:1:1 Interact:3:1 Hit_A:4:1" "celeste50 Idle:1:1 Interact:3:1 Hit_A:4:1" | xargs -P2 -d '\n' -I{} bash -c 'un {}'; fi
echo TOUT

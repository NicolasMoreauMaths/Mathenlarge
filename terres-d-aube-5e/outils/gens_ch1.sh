#!/bin/bash
# Les habitants du chapitre 1 : planches de marche (deux files), puis portraits.
cd "$(dirname "$0")/.."; D=01234567; P="nice -n 4 b3d/bin/python atelier/persos.py"; export FILS=1
if [ "$1" = marche ]; then export ELEV=26 ECHANT=14; shift; for n in "$@"; do X=""; case $n in mamina|aieul|aieule) X="Sit_Chair_Idle:8:0 Interact:12:0";; pim|zou|enfant_a|enfant_b) X="Cheer:12:0";; rivet|okto|helene|vieux_malo) X="Interact:12:0";; esac
 rm -rf rendu/persos/$n; $P $n Idle:8:$D Walking_A:12:$D $X 2>&1 | grep -E "Error:"; echo FINI $n $(ls rendu/persos/$n | wc -l); done; fi
if [ "$1" = portraits ]; then export ELEV=14 ZOOM=4 ECHANT=24; shift; for n in "$@"; do rm -rf rendu/portraits/$n; $P $n Idle:1:07 Interact:3:07 Hit_A:4:07 2>&1 | grep -E "Error:"; echo PORTRAIT $n; done; fi

#!/bin/bash
# Les gens de la rivière.  gens_voyage.sh marche | portraits
cd "$(dirname "$0")/.."; export FILS=1
un(){ nice -n 3 b3d/bin/python -W ignore atelier/persos.py "$@" 2>&1 | grep -E "Error:|KeyError"; echo FINI $1; }; export -f un
if [ "$1" = marche ]; then export ELEV=26 ECHANT=14; printf '%s\n' "nour Idle:8:01234567 Walking_A:12:01234567 Interact:12:01234567" "ondine Idle:8:01234567 Walking_A:12:01234567 Interact:12:01234567" "leonce Idle:8:01234567 Walking_A:12:01234567 Interact:12:01234567" "leon Idle:8:01234567 Interact:12:01234567" "ouvrier Idle:8:01234567 Walking_A:12:01234567 Interact:12:01234567" | xargs -P2 -d '\n' -I{} bash -c 'un {}'; fi
if [ "$1" = portraits ]; then export ELEV=14 ZOOM=4 ECHANT=20; printf '%s\n' "nour Idle:1:7 Interact:3:7" "ondine Idle:1:7 Interact:3:7" "leonce Idle:1:7 Interact:3:7" "leon Idle:1:7 Interact:3:7" | xargs -P2 -d '\n' -I{} bash -c 'un {}'; fi
if [ "$1" = solene ]; then ELEV=26 ECHANT=14 un solene Idle:8:01234567 Walking_A:12:01234567 Interact:12:01234567; ELEV=14 ZOOM=4 ECHANT=20 un solene Idle:1:7 Interact:3:7; fi # SEUL : un personnage ajouté après coup
if [ "$1" = ligne ]; then for q in bertille hippolyte mathurin; do ELEV=26 ECHANT=14 un $q Idle:8:01234567 Walking_A:12:01234567 Interact:12:01234567; ELEV=14 ZOOM=4 ECHANT=20 un $q Idle:1:7 Interact:3:7; done; fi # les gens de la ligne de Montrempart
if [ "$1" = toits ]; then for q in moineau sidoine tonin; do ELEV=26 ECHANT=14 un $q Idle:8:01234567 Walking_A:12:01234567 Interact:12:01234567; ELEV=14 ZOOM=4 ECHANT=20 un $q Idle:1:7 Interact:3:7; done; ELEV=26 ECHANT=14 un nael Saut:4:0246; fi # les Perchés des toits de Zénith, et Naël pendu à la poulie
if [ "$1" = cimes ]; then for q in armel clotilde yuka pia; do ELEV=26 ECHANT=14 un $q Idle:8:01234567 Walking_A:12:01234567 Interact:12:01234567; ELEV=14 ZOOM=4 ECHANT=20 un $q Idle:1:7 Interact:3:7; done; fi # les gens de la télébenne des Cimes
echo TOUT

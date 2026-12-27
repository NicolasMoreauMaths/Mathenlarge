#!/bin/bash
# Les personnages de l'essai : planches de jeu, puis grands portraits à plusieurs poses.
cd "$(dirname "$0")/.."; D=01234567; P="nice -n 3 b3d/bin/python atelier/persos.py"; rm -rf rendu/portraits/{celeste,nael,garde,livreur}
(export ELEV=26 FILS=1; for n in celeste nael garde livreur; do (case $n in celeste|nael) G="Idle:8:$D Walking_A:12:$D Running_A:16:$D Interact:12:0 Hit_A:8:0";; garde) G="Idle:8:$D Walking_A:12:0246 Interact:12:0 Hit_A:8:0246";; livreur) G="Idle:8:$D Walking_A:12:$D";; esac; $P $n $G >/dev/null 2>&1; echo FINI $n) & done; wait)
(export ELEV=14 ZOOM=4 FILS=2; for n in celeste nael garde livreur; do (G="Idle:1:07 Interact:3:0 Cheer:4:0 Hit_A:4:0 Unarmed_Idle:3:0 Throw:4:0"; $P $n $G >/dev/null 2>&1; echo PORTRAIT $n) & [ $n = nael ] && wait; done; wait); echo TOUT

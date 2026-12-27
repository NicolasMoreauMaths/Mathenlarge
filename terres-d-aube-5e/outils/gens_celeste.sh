#!/bin/bash
# Céleste redessinée : portraits de duel (tournés vers la droite), Théodule tourné vers elle, puis planche de jeu.
cd "$(dirname "$0")/.."; D=01234567; P="nice -n 3 b3d/bin/python atelier/persos.py"
(export ELEV=14 ZOOM=4 FILS=2; $P celeste Idle:1:1 Interact:3:1 Hit_A:4:1 Cheer:4:1 Unarmed_Idle:3:1 & $P garde Interact:3:7 Hit_A:4:7 Cheer:4:7 & wait) >/dev/null 2>&1; echo PORTRAITS
(export ELEV=26 FILS=1; $P celeste Idle:8:$D & $P celeste Walking_A:12:$D & $P celeste Running_A:16:0123 & $P celeste Running_A:16:4567 Interact:12:0 Hit_A:8:0 & wait) >/dev/null 2>&1; echo TOUT

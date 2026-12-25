#!/bin/bash
# Céleste : la planche de jeu seule, un morceau par cœur.
cd "$(dirname "$0")/.."; P="nice -n 3 b3d/bin/python atelier/persos.py"; export ELEV=26 FILS=1
$P celeste Idle:8:01234567 Interact:12:0 & $P celeste Walking_A:12:01234567 & $P celeste Running_A:16:0123 & $P celeste Running_A:16:4567 Hit_A:8:0 & wait; echo TOUT

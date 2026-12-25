#!/bin/bash
# Photographie l'Aubélion (renard.py) puis range ses images : monde, duel, portraits.
cd "$(dirname "$0")"; export LISSE=1 AO=2 PASSES=10 FILS=2; P=../b3d/bin/python; L=../rendu/aub; D=01234567
$P duellistes.py aubelion Idle:12 Bite_Front:8 HitRecieve:6 Death:8 Dance:10 Jump:6 > $L.duel.log 2>&1 &
(ELEV=14 ZOOM=4 $P persos.py aubelion Idle:1:0; ELEV=26 $P persos.py aubelion Idle:8:$D) > $L.m1.log 2>&1 &
(ELEV=26 $P persos.py aubelion Walk:8:$D Dance:12:0) > $L.m2.log 2>&1 &
wait; for x in "emballer.py persos" "emballer_duel.py persos" portraits.py; do $P $x aubelion; done > $L.emb.log 2>&1; echo FINI > $L.fini

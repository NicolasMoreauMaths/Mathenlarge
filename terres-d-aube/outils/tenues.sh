#!/bin/bash
# Les pièces du salon, une par une : marche, course, repos, puis les gestes de duel et le portrait.  tenues.sh pièces…
cd "$(dirname "$0")"; export FILS=${FILS:-2}; P="nice -n 9 python"; F=${ATELIER}/rendu/tenues_fin.log; D=01234567
for c in "$@"; do export COUCHE=$c; for PASSE in "" teinte; do export PASSE; L=${ATELIER}/rendu/tenue_${c//:/_}.log
 ELEV=14 ZOOM=4 $P persos.py heros_fille Idle:1:0 >> $L 2>&1
 ELEV=26 $P persos.py heros_fille Idle:8:$D Walking_A:12:$D Running_A:16:$D Cheer:12:0 >> $L 2>&1
 $P duellistes.py heros_fille Idle:8 Cheer:10 Hit_A:6 Throw:10 Sit_Floor_Idle:8 >> $L 2>&1
 DOSSIER=luge TOUR=180 PLONGEE=17 $P duellistes.py heros_fille Sit_Floor_Idle:1 >> $L 2>&1; done; echo "FINI $c" >> $F; done; echo "TOUT $1" >> $F

#!/bin/bash
# Tous les gestes de duel, trois à la fois.
cd "$(dirname "$0")"; F="Idle:12 Bite_Front:8 HitRecieve:6 Death:8 Dance:10 Jump:6"; H="Idle:8 Throw:10 Cheer:10 Hit_A:6"
printf '%s\n' "braisot $F" "flotin $F" "pousselin $F" "heros_fille $H" "heros_garcon $H" "malo $H" "ysee Idle:8" | FILS=1 xargs -P 3 -I{} sh -c 'python duellistes.py {} >> ${ATELIER}/rendu/duellistes.log 2>&1'
echo FINI >> ${ATELIER}/rendu/duellistes.log

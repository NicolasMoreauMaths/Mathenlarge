#!/bin/bash
# Route 1 : gestes de duel des nouveaux Familiers et du Brouilleur, trois à la fois.
cd "$(dirname "$0")"; F="Idle:12 Bite_Front:8 HitRecieve:6 Death:8 Dance:10 Jump:6"; V="Flying:12 Bite_Front:8 HitRecieve:6 Death:8 Dance:10 Jump:6"; H="Idle:8 Throw:10 Cheer:10 Hit_A:6"
printf '%s\n' "piouchon $F" "chauvolet $V" "brumelle $F" "brouilleur $H" "glandou $F" "dardabeille $V" "galetin $F" "givrot $F" "soigneuse Idle:8" | FILS=1 xargs -P ${P:-3} -I{} sh -c 'python duellistes.py {} >> ${ATELIER}/rendu/duellistes2.log 2>&1'
echo FINI >> ${ATELIER}/rendu/duellistes2.log

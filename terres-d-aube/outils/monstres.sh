#!/bin/bash
# Les monstres du paquet Ultimate Monsters : gestes de duel, vues du monde sous 8 angles, grand portrait. Trois à la fois.
cd "$(dirname "$0")"; export FILS=1 LISSE=0 AO=2 PASSES=8
un(){ n=$1; I=$2; D=01234567; P=python; L=${ATELIER}/rendu/monstres_$n.log
 if [ $I = Flying ]; then W="Flying:10:$D"; else W="Idle:8:$D Walk:8:$D"; fi
 $P duellistes.py $n $I:12 Bite_Front:8 HitRecieve:6 Death:8 Dance:10 Jump:6 > $L 2>&1
 ELEV=26 $P persos.py $n $W Dance:12:0 >> $L 2>&1
 ELEV=14 ZOOM=4 $P persos.py $n $I:1:0 >> $L 2>&1; echo "FINI $n" >> ${ATELIER}/rendu/monstres_fin.log; }
export -f un
printf '%s\n' "champouin Idle" "corbillot Idle" "coqtempete Idle" "etincelou Idle" "chameche Idle" "capuchombre Idle" "nageoir Idle" "noctaile Flying" "reineclair Flying" "corbourrasque Flying" "dracobrise Flying" "morillon Idle" "braserion Idle" "amiraile Idle" "grandepine Idle" "espadonde Idle" "grandgivre Idle" | xargs -P 3 -L1 bash -c 'un $0 $1'
echo TOUT >> ${ATELIER}/rendu/monstres_fin.log

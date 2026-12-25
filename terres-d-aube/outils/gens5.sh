#!/bin/bash
# Les gens et les nouveaux Familiers de Givrepic : portraits, vues du monde, gestes de duel (une chose à la fois).
cd "$(dirname "$0")"; export FILS=2; D=01234567; P="nice -n 8 python"; F=${ATELIER}/rendu/gens5_fin.log
for n in iris siku garde_givre tenzin nanouk aput ivalu; do L=${ATELIER}/rendu/gens_$n.log; rm -f ${ATELIER}/rendu/portraits/$n/Idle_0_00.png
 ELEV=14 ZOOM=4 $P persos.py $n Idle:1:0 > $L 2>&1
 case $n in iris|tenzin|garde_givre) $P duellistes.py $n Idle:8 Cheer:10 Hit_A:6 Throw:10 >> $L 2>&1;; siku) $P duellistes.py $n Idle:8 Cheer:10 >> $L 2>&1;; esac
 ELEV=26 $P persos.py $n Idle:8:$D >> $L 2>&1; echo "FINI $n" >> $F
done
export LISSE=0 AO=2 PASSES=8
for q in "lievreclair Idle" "cornegel Idle" "dracotempete Flying"; do set -- $q; n=$1; I=$2; L=${ATELIER}/rendu/monstres_$n.log; rm -f ${ATELIER}/rendu/portraits/$n/$I_0_00.png
 if [ $I = Flying ]; then W="Flying:10:$D"; else W="Idle:8:$D Walk:8:$D"; fi
 [ -e ${ATELIER}/rendu/duellistes/$n ] || $P duellistes.py $n $I:12 Bite_Front:8 HitRecieve:6 Death:8 Dance:10 Jump:6 > $L 2>&1
 ELEV=26 $P persos.py $n $W Dance:12:0 >> $L 2>&1
 ELEV=14 ZOOM=4 $P persos.py $n $I:1:0 >> $L 2>&1; echo "FINI $n" >> $F
done
echo TOUT >> $F

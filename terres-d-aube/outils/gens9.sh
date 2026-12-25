#!/bin/bash
# Les gens et les nouveaux Familiers de Mirelac : portraits, vues du monde, puis gestes de duel (une chose à la fois).
cd "$(dirname "$0")"; export FILS=2; D=01234567; P="nice -n 8 python"; F=${ATELIER}/rendu/gens9_fin.log
G="tim sorel nerine lise alba colin"; M="ranoflaque grimacot petalou prismoire"
for n in $G; do rm -f ${ATELIER}/rendu/portraits/$n/*.png; ELEV=14 ZOOM=4 $P persos.py $n Idle:1:0 > ${ATELIER}/rendu/gens_$n.log 2>&1; ELEV=26 $P persos.py $n Idle:8:$D >> ${ATELIER}/rendu/gens_$n.log 2>&1; echo "MONDE $n" >> $F; done
for n in alba colin; do $P duellistes.py $n Idle:8 Cheer:10 Hit_A:6 Throw:10 >> ${ATELIER}/rendu/gens_$n.log 2>&1; echo "DUEL $n" >> $F; done
for n in tim; do $P duellistes.py $n Idle:8 Cheer:10 >> ${ATELIER}/rendu/gens_$n.log 2>&1; echo "DUEL $n" >> $F; done
export LISSE=0 AO=2 PASSES=8
for n in $M; do L=${ATELIER}/rendu/monstres_$n.log; rm -f ${ATELIER}/rendu/portraits/$n/*.png
 case $n in ranoflaque|petalou) I=Idle; W="Idle:8:$D Walk:8:$D";; *) I=Flying; W="Flying:10:$D";; esac
 ELEV=14 ZOOM=4 $P persos.py $n $I:1:0 > $L 2>&1
 $P duellistes.py $n $I:12 Bite_Front:8 HitRecieve:6 Death:8 Dance:10 Jump:6 >> $L 2>&1; echo "DUEL $n" >> $F
 ELEV=26 $P persos.py $n $W Dance:12:0 >> $L 2>&1; echo "MONDE $n" >> $F
done
echo TOUT >> $F

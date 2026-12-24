#!/bin/bash
# Les morceaux de Mirelac que l'histoire montre ou retire : le portail de haie, la trappe, le pont de lumière, la Pierre des Reflets.
cd "$(dirname "$0")"; export ZONE=mirelac; R=${ATELIER}/rendu; P="nice -n 5 python"
while ! grep -q "TOUT carte" $R/ml_fin.log 2>/dev/null; do sleep 3; done
while read n nom o s e h; do B=$(python3 -c "print(*('%.4f'%v for v in(($o+23)/46,($s+22)/67,($e+23)/46,($h+22)/67)))"); C=($B); T="$(printf %s_%s ${C[0]} ${C[1]})"
 AVEC=$n $P decor.py aube 80 12 $B > $R/ml_c_$n.log 2>&1; AVEC=$n $P decor.py donnees 40 1 $B >> $R/ml_c_$n.log 2>&1
 $P calque.py mirelac_aube_80_$T.png $nom mirelac_donnees_40_$T.exr >> $R/ml_c_$n.log 2>&1; echo "CALQUE $n $B" >> $R/ml_fin.log
done <<L
portail portail_haie -4 30.2 4 36
trappe trappe 1.2 -2.2 4.2 1
pont pont_lumiere -3.8 14.4 3.8 27
pierre pierre_reflets -2.4 37.6 2.4 43
L
echo TOUT calques >> $R/ml_fin.log; bash mirelac.sh arenes

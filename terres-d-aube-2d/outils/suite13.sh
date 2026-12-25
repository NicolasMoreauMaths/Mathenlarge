#!/bin/bash
# Range chaque dresseur facultatif dès que son calcul est fini (gens13.sh).
cd "$(dirname "$0")"; P="nice -n 6 python"; R=${ATELIER}/rendu; J=$R/suite13.log; : > $J; fait=" "
while true; do for n in lila odette colette edmond violette suzon maelle basile titouan nassim runa hector idris jonas; do [[ $fait == *" $n "* ]] && continue
 grep -q "^DUEL $n\$" $R/gens13_fin.log && { (ZONE=village $P emballer.py persos $n && $P emballer_duel.py persos $n && $P portraits.py $n) > $R/emb_$n.log 2>&1 && echo "OK $n" >> $J || echo "ECHEC $n" >> $J; fait="$fait$n "; }; done
 [ $(wc -w <<<"$fait") = 14 ] && break; sleep 6; done; echo TOUT >> $J

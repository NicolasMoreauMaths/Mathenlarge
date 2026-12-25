#!/bin/bash
# Range les dernières images de l'île de l'Aube dès que chaque calcul est terminé.
cd "$(dirname "$0")"; P="nice -n 6 python"; R=${ATELIER}/rendu; J=$R/suite9.log; : > $J; export ZONE=sanctuaire
ok(){ "${@:2}" > $R/emb_$1.log 2>&1 && echo "OK $1" >> $J || echo "ECHEC $1" >> $J; }
monstre(){ $P emballer_duel.py persos $1 && ZONE=village $P emballer.py persos $1 && $P portraits.py $1; }
gens(){ ZONE=village $P emballer.py persos $1 && $P portraits.py $1; }
ok octave gens octave; ok solenne gens solenne; ok faussaire $P emballer_duel.py persos faussaire; ok rite_aube $P emballer_duel.py decor rite 1920 aube
fait=" "
while true; do
 for n in masquaroc aubelion roibolet follebraise; do [[ $fait == *" $n "* ]] && continue
  grep -q "^DUEL $n\$" $R/gens11_fin.log && grep -q "^MONDE $n\$" $R/gens11_fin.log && { ok $n monstre $n; fait="$fait$n "; }; done
 for a in 80:aube 80n:nuit donnees:donnees; do k=${a%:*}; [[ $fait == *" $k "* ]] && continue
  grep -q "FINI sc_$k\$" $R/sc_fin.log && { if [ $k = donnees ]; then ok $k $P emballer.py donnees 40; else ok $k $P emballer.py decor 80 ${a#*:}; fi; fait="$fait$k "; }; done
 [ $(wc -w <<<"$fait") = 7 ] && break; sleep 5; done; echo TOUT >> $J

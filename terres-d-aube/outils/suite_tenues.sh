#!/bin/bash
# Range chaque pièce du salon dès que son calcul est fini (tenues.sh). Les corps, puis les têtes d'origine, servent aux autres : on les attend.
cd "$(dirname "$0")"; P="nice -n 6 python"; R=${ATELIER}/rendu; J=$R/suite_tenues.log; touch $J; fait=" $(sed -n "s/^OK //p" $J | tr "\n" " ")"
pret(){ grep -q "^FINI $1\$" $R/tenues_fin.log; }
while true; do for c in corps:Rogue corps:Mage corps:Barbarian corps:Knight tete:casque_court tete:mi_long tete:chignon tete:raie tete:brosse tete:punk tete:queue tete:long tete:chibi tete:dreads tete:dread cape:Rogue cape:Mage cape:Barbarian cape:Knight chapeau:Mage_Hat chapeau:Barbarian_Hat chapeau:Knight_Helmet; do
 [[ $fait == *" $c "* ]] && continue; pret $c && pret corps:Rogue || continue; [[ $c == chapeau* ]] && { pret tete:casque_court || continue; }
 $P emballer_tenues.py $c > $R/emb_tenue_${c//:/_}.log 2>&1 && echo "OK $c" >> $J || echo "ECHEC $c" >> $J; fait="$fait$c "; done
 [ $(wc -w <<<"$fait") = 22 ] && break; sleep 6; done; echo TOUT >> $J

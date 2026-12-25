#!/bin/bash
# Les peintures « grand écran » (120 points par mètre) des lieux des chapitres 4 à 9. L'une après l'autre ; ce qui est déjà rangé n'est pas refait.
# Après chaque lieu, mettre "grande": true dans contenu/partie.json (zones) : le jeu s'en sert dès que l'écran peut la montrer.
cd "$(dirname "$0")"; R=${ATELIER}/rendu; P="nice -n 8 python -u"; J=$R/grands.log; touch $J
[ -f $R/suite_tenues.log ] && until grep -q "^TOUT" $R/suite_tenues.log; do sleep 5; done
for c in montrempart:aube givrepic:aube mirelac:aube sablier:aube sanctuaire:aube sanctuaire:nuit route3:aube route4:aube route5:aube grotte:aube arene_grain:aube navire:aube; do
 grep -q "^OK $c\$" $J && continue; export ZONE=${c%:*}; q=${c#*:}; s=decor.py; [ $ZONE = arene_grain ] && s=interieur.py; L=$R/g120_${ZONE}_$q.log
 $P $s $q 120 10 > $L 2>&1; [ -f $R/decor/${ZONE}_${q}_120.png ] && $P emballer.py decor 120 $q >> $L 2>&1 && echo "OK $c" >> $J || echo "ECHEC $c" >> $J
done; echo TOUT >> $J

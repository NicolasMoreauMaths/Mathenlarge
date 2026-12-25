#!/bin/bash
# Range les personnages finis (monde, duel, portrait) dès que leurs rendus sont terminés ; à relancer autant que l'on veut.
cd "$(dirname "$0")"; P=python; R=${ATELIER}/rendu
exec 9>$R/emballe.verrou; flock -n 9 || exit 0
while true; do
 for n in $(cat $R/monstres_fin.log $R/gens_fin.log 2>/dev/null | awk '/^FINI/{print $2}'); do [ -e $R/emballe_$n.ok ] && continue
  nice $P emballer.py persos $n > $R/emb_$n.log 2>&1 && nice $P emballer_duel.py persos $n >> $R/emb_$n.log 2>&1 && nice $P portraits.py $n >> $R/emb_$n.log 2>&1 && touch $R/emballe_$n.ok; done
 [ "$(grep -h TOUT $R/monstres_fin.log $R/gens_fin.log 2>/dev/null | wc -l)" = 2 ] && [ -z "$(for n in $(awk '/^FINI/{print $2}' $R/monstres_fin.log $R/gens_fin.log); do [ -e $R/emballe_$n.ok ] || echo $n; done)" ] && break
 sleep 20; done; echo TOUT > $R/emballe_tout.log

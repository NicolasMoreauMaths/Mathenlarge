#!/bin/bash
# Le navire de Coralie : navire.sh objets | arenes | carte [points par mètre]
cd "$(dirname "$0")"; export ZONE=navire; P="nice -n 3 python"; R=${ATELIER}/rendu
case $1 in
objets) $P objets_navire.py > $R/na_o.log 2>&1; $P manip.py recif1 recif2 bouee >> $R/na_o.log 2>&1; echo "FINI objets" >> $R/navire.log;;
arenes) for a in ${2:-mer large}; do ARENE=$a $P decor.py aube ${3:-1920} ${4:-12} > $R/na_$a.log 2>&1 && $P emballer_duel.py decor $a ${3:-1920} aube >> $R/na_$a.log 2>&1; echo "FINI $a" >> $R/navire.log; done;;
carte) mkdir -p ../jeu/peintures/$ZONE;p=${2:-80};$P decor.py plan 80 1 > $R/na_plan.log 2>&1; $P decor.py donnees 40 1 > $R/na_d.log 2>&1; $P emballer.py donnees 40 >> $R/na_d.log 2>&1; $P decor.py aube $p 12 > $R/na_c.log 2>&1; $P emballer.py decor $p aube >> $R/na_c.log 2>&1; echo "FINI carte $p" >> $R/navire.log;;
esac

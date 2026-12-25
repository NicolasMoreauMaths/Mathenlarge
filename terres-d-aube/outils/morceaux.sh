#!/bin/bash
# Une grande peinture en morceaux qui se recouvrent un peu : morceaux.sh <zone> <points> <passes> <colonnes> <lignes>. Relancé, il ne refait que ce qui manque ; à la fin, il recolle.
cd "$(dirname "$0")"; export ZONE=$1; p=$2; q=$3; C=$4; L=$5
for ((j=0;j<L;j++)); do for ((i=0;i<C;i++)); do B=$(python3 -c "
f=lambda k,n:(max(0,k/n-.012),min(1,(k+1)/n+.012))
a,b=f($i,$C);c,d=f($j,$L);print('%.4f %.4f %.4f %.4f'%(a,c,b,d))"); set -- $B
 o=${ATELIER}/rendu/decor/${ZONE}_aube_${p}_$(python3 -c "print('%g_%g'%($1,$2))").png
 for k in 1 2; do [ -e $o.ok ] && break; python -u decor.py aube $p $q $B > ${ATELIER}/rendu/m_${ZONE}_$i$j.log 2>&1 && touch $o.ok; done; echo "MORCEAU $ZONE $i $j" >> ${ATELIER}/rendu/r2_fin.log; done; done
python recoller.py $ZONE $p $C $L && echo "FINI r2_$p" >> ${ATELIER}/rendu/r2_fin.log

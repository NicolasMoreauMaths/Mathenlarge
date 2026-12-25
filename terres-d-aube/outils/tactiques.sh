P=python; cd "$(dirname "$0")"
f(){ for n in "$@"; do $P tactiques.py $n > ${ATELIER}/rendu/t_$n.log 2>&1; done; }
f braise braise_vive disque & f cercle roue & wait; echo TOUT > ${ATELIER}/rendu/tactiques_fin.log

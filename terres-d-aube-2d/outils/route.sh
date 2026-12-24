# Tout le décor de la Route 1
cd "$(dirname "$0")"; export ZONE=route1; P=python
$P decor.py plan 20 8 > ${ATELIER}/rendu/r_plan.log 2>&1; $P decor.py donnees 40 1 > ${ATELIER}/rendu/r_donnees.log 2>&1
for q in nuit aube; do $P decor.py $q 80 14 > ${ATELIER}/rendu/r_$q.log 2>&1; done; echo ROUTE80 >> ${ATELIER}/rendu/r_fin.log

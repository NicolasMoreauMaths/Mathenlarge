# Les étages des maisons, et les trois rez-de-chaussée qui y mènent.
cd "$(dirname "$0")"
printf 'gros auberge_haut plan_etage\ngros capitainerie_haut table_vigie\ngros fournil_haut sacs_farine\ncarte auberge_haut 120 12\ncarte capitainerie_haut 120 12\ncarte fournil_haut 120 12\ncarte auberge 120 12\ncarte capitainerie 120 12\ncarte fournil 120 12\ngros auberge cles_auberge\ngros capitainerie carte_marine\ngros fournil etal_pains\n' | xargs -P 2 -L1 bash maisons.sh
echo ETAGES >> ${ATELIER}/rendu/maisons.log

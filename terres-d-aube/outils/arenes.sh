# Route 1 : les décors de duel et le bivouac, après la grande peinture. Puis la Route en 120 points par mètre.
cd "$(dirname "$0")"; P=python; R=${ATELIER}/rendu
until grep -q ROUTE80 $R/r_fin.log 2>/dev/null; do sleep 10; done
for q in nuit aube; do
  for n in bivouac foret belvedere; do ZONE=route1 ARENE=$n $P decor.py $q 2560 ${ECH:-20} > $R/a_${n}_$q.log 2>&1; echo "ARENE $n $q" >> $R/r_fin.log; done
  ZONE=village ARENE=atelier $P decor.py $q 2560 ${ECH:-20} .06 .12 .30 .48 > $R/a_atelier_$q.log 2>&1; echo "ARENE atelier $q" >> $R/r_fin.log
done
for q in nuit aube; do ZONE=route1 $P decor.py $q 120 12 > $R/r_120_$q.log 2>&1; echo "ROUTE120 $q" >> $R/r_fin.log; done

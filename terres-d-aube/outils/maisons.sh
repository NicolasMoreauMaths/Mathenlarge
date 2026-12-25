#!/bin/bash
# Les maisons : maisons.sh plan|essai|carte|gros <nom> [arguments]
cd "$(dirname "$0")"; P="nice -n 3 python"; R=${ATELIER}/rendu; export ZONE=m_$2; mkdir -p ../jeu/peintures/$ZONE
case $1 in
plan) $P interieur.py plan 60 1 > $R/m_$2_plan.log 2>&1; grep -h "PLAN\|Error" $R/m_$2_plan.log;;
essai) $P interieur.py aube ${3:-50} ${4:-3} > $R/m_$2_essai.log 2>&1; grep -h "RENDU\|Error" $R/m_$2_essai.log | cut -c1-200;;
carte) $P interieur.py plan 60 1 > $R/m_$2_c.log 2>&1; $P interieur.py donnees 40 1 >> $R/m_$2_c.log 2>&1; $P emballer.py donnees 40 >> $R/m_$2_c.log 2>&1; $P interieur.py aube ${3:-120} ${4:-12} >> $R/m_$2_c.log 2>&1; $P emballer.py decor ${3:-120} aube >> $R/m_$2_c.log 2>&1; echo "FINI $2 ${3:-120}" >> $R/maisons.log;;
gros) ARENE=$3 $P interieur.py aube ${4:-1920} ${5:-12} > $R/m_$3.log 2>&1 && $P emballer_duel.py decor $3 ${4:-1920} aube >> $R/m_$3.log 2>&1; echo "FINI gros $3" >> $R/maisons.log;;
esac

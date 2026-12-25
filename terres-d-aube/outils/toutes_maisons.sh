#!/bin/bash
# Rendus définitifs des treize pièces, deux à la fois.
cd "$(dirname "$0")"; echo chambre maman jeanne ysee fanchon fournil auberge forge aput tim capitainerie refuge cabane | tr ' ' '\n' | xargs -P 2 -I{} bash maisons.sh carte {} 120 12; echo TOUTES >> ${ATELIER}/rendu/maisons.log

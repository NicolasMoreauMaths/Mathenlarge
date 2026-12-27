#!/bin/bash
# photos rapides de Céleste : essai_cel.sh sortie directions
cd "$(dirname "$0")/.."; cp cinq/gens_cinq.json atelier/; n=$(date +%s); mkdir -p rendu/essais_cel; mv rendu/portraits/celeste/Idle_* rendu/essais_cel/ 2>/dev/null
ELEV=14 ZOOM=2 FILS=4 timeout 100 nice b3d/bin/python atelier/persos.py celeste Idle:1:$2 2>&1 | grep -E "Error|error:|LUNET|MATI|File" 
b3d/bin/python cinq/colle.py $1 560 rendu/portraits/celeste/Idle_*_00.png

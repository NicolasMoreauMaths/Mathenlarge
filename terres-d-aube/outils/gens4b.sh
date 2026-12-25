#!/bin/bash
# suite : le portrait d'Armand refait, puis deux groupes
cd "$(dirname "$0")"; ELEV=14 ZOOM=4 FILS=1 nice -n 6 python persos.py armand Idle:1:0 > ${ATELIER}/rendu/gens_armand.log 2>&1; SANS_PORTRAIT=1 exec bash gens4.sh armand sergent odile

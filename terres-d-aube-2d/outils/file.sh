#!/bin/bash
# Un seul gros décor à la fois (chacun prend 3 à 4 Go) : file.sh <journal> <commande…>. Les suivants attendent leur tour.
cd "$(dirname "$0")"; J=${ATELIER}/rendu/$1; shift; exec 8>${ATELIER}/rendu/decor.verrou; flock 8
while pgrep -f "^(nice -n 6 )?python decor.py" >/dev/null; do sleep 4; done
for i in 1 2; do nice -n 6 python "$@" > $J.log 2>&1 && { echo OK >> $J.log; break; }; done

#!/bin/bash
cd "$(dirname "$0")/.."; while pgrep -f "gens_ch1.sh marche" >/dev/null; do sleep 4; done; export ELEV=26 ECHANT=14 FILS=1
for n in mamina aieul aieule; do nice -n 4 b3d/bin/python atelier/persos.py $n Sit_Floor_Idle:8:07 Interact:12:0 2>&1 | grep Error:; echo EXTRA $n; done
bash cinq/gens_ch1.sh portraits mamina rivet okto pim helene aieul aieule vieux_malo

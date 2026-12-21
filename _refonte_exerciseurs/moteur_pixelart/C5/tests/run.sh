#!/bin/bash
# usage : run.sh fichier.html ...  (smoke + mobile + passes Playwright + captures)
cd /home/user/Mathenlarge
T=_refonte_exerciseurs/moteur_pixelart/C5/tests
L=/tmp/claude-0/s/097664853170/scratchpad/c5/liste.txt
printf "%s\n" "$@" > $L
node _refonte_exerciseurs/smoke.js "$@"
node _refonte_exerciseurs/mobile.js $L
node $T/full.js "$@"
node $T/touch.js $L
node $T/shots.js "$@"

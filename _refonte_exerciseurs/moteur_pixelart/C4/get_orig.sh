#!/bin/sh
# Recrée orig/ (anciens fichiers, version d'avant la refonte C4) depuis git
cd "$(dirname "$0")" && mkdir -p orig
for f in 6eme_ch4_exerciseur2 5eme_ch4_exerciseur3 5eme_ch5_exerciseur5 5eme_ch9_exerciseur5 5eme_ch10_exerciseur5 5eme_ch14_exerciseur3 5eme_ch18_exerciseur2 5eme_ch19_exerciseur2 4eme_ch4_exerciseur6 4eme_ch9_exerciseur2; do
  git -C /home/user/Mathenlarge show 370e54e:$f.html > orig/$f.html 2>/dev/null
done

#!/bin/bash
SP=$(cd "$(dirname "$0")/.." && pwd); cd $SP/parc; PY=${PY:-python3}; mkdir -p ff ok
f() { grep --line-buffered -E ">>|Error|error|line" ; }
if [ $1 = A ]; then
  $PY images.py $SP 1400 22 18,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17 $SP/parc/ff/jour jour 2>&1 | f
  $PY calques.py $SP 1400 18 jour file 0/1 ok/fj 2>&1 | f
  $PY calques.py $SP 1400 14 jour train 0/1 ok/tj 2>&1 | f
  $PY calques.py $SP 1400 18 jour tours 0/1 ok/rj 2>&1 | f
else
  $PY images.py $SP 1400 22 18,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17 $SP/parc/ff/nuit nuit 2>&1 | f
  $PY calques.py $SP 1400 18 nuit file 0/1 ok/fn 2>&1 | f
  $PY calques.py $SP 1400 14 nuit train 0/1 ok/tn 2>&1 | f
  $PY calques.py $SP 1400 18 nuit tours 0/1 ok/rn 2>&1 | f
fi
echo FINI $1

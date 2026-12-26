#!/bin/bash
# Les deux héros et le comptable, assis sur le banc.
cd "$(dirname "$0")/.."; export FILS=1 ELEV=26 ECHANT=14
for n in celeste nael prosper; do echo $n; done | xargs -P2 -I{} bash -c 'nice -n 3 b3d/bin/python -W ignore atelier/persos.py {} Assis:8:0 2>&1 | grep -E "Error:"; echo FINI {}'

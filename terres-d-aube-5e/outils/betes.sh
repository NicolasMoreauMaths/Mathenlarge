#!/bin/bash
cd "$(dirname "$0")/.."; for n in "$@"; do rm -rf rendu/persos5/$n; FILS=1 ECHANT=14 nice -n 4 b3d/bin/python -W ignore cinq/betes.py $n 2>&1 | grep -E "Error:|FAIT"; done; echo BETES

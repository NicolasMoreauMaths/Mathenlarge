#!/bin/bash
# Seulement les gestes accroupis de Naël.
cd "$(dirname "$0")/.."; P="nice -n 5 b3d/bin/python atelier/persos.py"; export ELEV=26 FILS=1 ECHANT=14
A="0,0.5,1,1.5,2,2.5,3,3.5"; ($P nael Accroupi:20:$A >/dev/null 2>&1) & ($P nael Accroupi:20:4,4.5,5,5.5,6,6.5,7,7.5 >/dev/null 2>&1) & ($P nael Accroupi_Idle:12:16 >/dev/null 2>&1) & wait; echo TOUT

#!/bin/bash
# Les deux héros sous seize angles, avec les gestes accroupis de Naël.
cd "$(dirname "$0")/.."; P="nice -n 3 b3d/bin/python atelier/persos.py"; export ELEV=26 FILS=1 ECHANT=14
($P nael Accroupi:20:16 >/atelier/rendu/n1.log 2>&1) & ($P nael Accroupi_Idle:12:16 Idle:12:16 Hit_A:8:0 Interact:12:0 >/atelier/rendu/n2.log 2>&1) & ($P nael Running_A:16:16 >/atelier/rendu/n3.log 2>&1; $P nael Walking_A:12:16 >/atelier/rendu/n4.log 2>&1) & ($P celeste Running_A:16:16 >/atelier/rendu/c1.log 2>&1; $P celeste Idle:12:16 Walking_A:12:16 >/atelier/rendu/c2.log 2>&1) & wait; echo TOUT

#!/bin/bash
# Un aperçu utilisable d'un décor de duel : arene_vite.sh zone nom [largeur] [passes]
cd "$(dirname "$0")"; ZONE=$1 ARENE=$2 timeout 115 python -u decor.py aube ${3:-640} ${4:-5} 2>&1 | grep RENDU

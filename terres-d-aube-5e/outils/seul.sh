#!/bin/bash
# La version qui ne propose que l'infiltration : même jeu, un seul réglage change (contenu/partie.json, « seul »).
cd "$(dirname "$0")/.."; mkdir -p essai5_nael; cp -r essai5/. essai5_nael/; python3 - <<'P'
p='essai5_nael/contenu/partie.json';s=open(p).read();s=s.replace('{\n "_lisez-moi"','{\n "seul": "nael",\n "_lisez-moi"',1);assert '"seul"' in s;import json;json.loads(s);open(p,'w').write(s)
P

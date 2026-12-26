#!/bin/bash
# recolle le style du chapitre 4 à la fin de style.css
cd "$(dirname "$0")/.."; python3 - <<'P'
f='essai5/style.css';t=open(f).read();i=t.find('\n/* ===== Chapitre 4');t=(t[:i] if i>0 else t)+open('cinq/style_ch4.css').read();open(f,'w').write(t)
P

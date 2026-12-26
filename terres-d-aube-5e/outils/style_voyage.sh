#!/bin/bash
# recolle le style des voyages à la fin de style.css
cd "$(dirname "$0")/.."; python3 - <<'P'
f='essai5/style.css';t=open(f).read();i=t.find('\n/* ===== Voyages');t=(t[:i] if i>0 else t.rstrip('\n'))+open('cinq/style_voyage.css').read()+open('cinq/style_train.css').read()+open('cinq/style_toits.css').read()+open('cinq/style_cimes.css').read()+open('cinq/style_ch6.css').read()+open('cinq/style_ch7.css').read()+open('cinq/style_ch8.css').read();open(f,'w').write(t)
P

cd /atelier; rm -f $1; nice -n 5 b3d/bin/python -W ignore cinq/catalogue.py "$@" > $1.log 2>&1; grep -E "NON|Error" $1.log | head -4; ls $1

# aperçu : une image de face par personnage
cd "$(dirname "$0")/.."; export ELEV=26 FILS=1 ECHANT=10
for n in "$@"; do nice -n 3 b3d/bin/python atelier/persos.py $n Idle:1:0 2>&1 | grep -E "Error|error:" ; done

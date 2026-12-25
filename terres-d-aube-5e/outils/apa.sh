# aperçu d'un lieu bâti par atelier/decor.py : bash apa.sh <zone> <ambiance> [ppm] [éch.] [cadrage]
cd "$(dirname "$0")/../atelier"; (time ZONE=$1 nice -n 5 ../b3d/bin/python -W ignore decor.py $2 ${3:-24} ${4:-8} ${@:5}) > ../rendu/$1.log 2>&1; grep -vE "INFO|CUEW|^$|Fra:" ../rendu/$1.log | tail -4 | cut -c1-300

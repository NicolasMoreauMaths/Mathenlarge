# aperçu rapide : bash ap.sh <zone> [ppm] [échantillons] [x0 y0 x1 y1]
cd "$(dirname "$0")/.."; Z=$1; (time ZONE=$Z nice -n 5 b3d/bin/python -W ignore cinq/ruines.py nuit ${2:-24} ${3:-10} ${@:4}) > rendu/$Z.log 2>&1; grep -E "Error|RENDU|manque|real" rendu/$Z.log | tail -4

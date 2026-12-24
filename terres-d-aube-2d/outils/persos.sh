# Tous les personnages et leurs gestes : nom, puis geste:nombre d'images:directions. ELEV = hauteur de la caméra en degrés.
export ELEV=26; D=01234567; P="python $(dirname "$0")/persos.py"
for h in heros_fille heros_garcon; do $P $h Idle:8:$D Walking_A:12:$D Running_A:16:$D Cheer:12:0; done
$P maman Idle:8:$D Interact:12:01; $P ysee Idle:8:$D Interact:12:07; $P malo Idle:8:$D Cheer:12:0
for h in timeo fermiere habitante; do $P $h Idle:8:$D; done; $P pecheur Sit_Floor_Idle:8:$D
for f in braisot flotin pousselin; do $P $f Idle:8:$D Walk:8:$D Dance:12:0; done; $P piouchon Idle:8:$D Walk:8:$D

# Grands portraits des dialogues (rangés par portraits.py)
export ELEV=14 ZOOM=4
for n in heros_fille heros_garcon maman ysee malo timeo fermiere habitante braisot flotin pousselin; do $P $n Idle:1:0; done; $P pecheur Sit_Floor_Idle:1:0

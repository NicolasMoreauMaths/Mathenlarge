# Route 1 : nouveaux Familiers et personnages, vus de haut sous 8 angles, puis grands portraits.
cd "$(dirname "$0")"; export ELEV=26 FILS=1; D=01234567
printf '%s\n' "glandou Idle:8:$D Walk:8:$D Dance:12:0" "chauvolet Flying:10:$D Dance:12:0" "dardabeille Flying:10:$D Dance:12:0" "galetin Idle:8:$D Walk:8:$D Dance:12:0" "givrot Idle:8:$D Walk:8:$D Dance:12:0" "brumelle Idle:8:$D Walk:8:$D Dance:12:0" "piouchon Dance:12:0" "soigneuse Idle:8:$D Interact:12:07" "brouilleur Idle:8:$D Running_A:10:$D Cheer:12:0 Hit_A:8:0" | xargs -P 3 -I{} sh -c 'python persos.py {} >> ${ATELIER}/rendu/persos2.log 2>&1'
export ELEV=14 ZOOM=4
printf '%s\n' "soigneuse Idle:1:0" "brouilleur Idle:1:0" "glandou Idle:1:0" "galetin Idle:1:0" "givrot Idle:1:0" "brumelle Idle:1:0" "piouchon Idle:1:0" "chauvolet Flying:1:0" "dardabeille Flying:1:0" | xargs -P 3 -I{} sh -c 'python persos.py {} >> ${ATELIER}/rendu/persos2.log 2>&1'
echo PERSOS2 >> ${ATELIER}/rendu/persos2.log

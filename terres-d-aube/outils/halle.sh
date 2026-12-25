# Halle-Grain : le lieu, ses deux décors, ses habitants et le Rocaillou (à lancer depuis ce dossier).
export ZONE=halle; D=01234567; P=python
$P decor.py plan 80 1; $P decor.py aube 80 12; $P decor.py aube 120 12; $P decor.py donnees 40 1
$P emballer.py decor 80 aube; $P emballer.py decor 120 aube; $P emballer.py donnees 40
for a in comptoir parvis; do ARENE=$a $P decor.py aube 2560 14; $P emballer_duel.py decor $a 2560 aube; done
$P convertir.py Crab rocaillou 30,.5,1.75
export ELEV=26; for h in fruitiere fromagere boulanger crieur marchand; do $P persos.py $h Idle:8:$D; done; $P persos.py anselme Idle:8:$D Interact:12:0; $P persos.py rocaillou Idle:8:$D Dance:12:0
export ELEV=14 ZOOM=4; for h in fruitiere fromagere boulanger crieur marchand anselme rocaillou; do $P persos.py $h Idle:1:0; done
for h in fruitiere crieur boulanger; do TOUR=14 PLONGEE=24 $P duellistes.py $h Idle:8 Cheer:10; done
for h in anselme marchand; do $P duellistes.py $h Idle:8 Throw:10 Cheer:10 Hit_A:6; done
$P duellistes.py rocaillou Idle:12 Bite_Front:8 HitRecieve:6 Death:8 Dance:10 Jump:6

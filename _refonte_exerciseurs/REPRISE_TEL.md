# Reprise — passe « propre sur téléphone » + titres (décembre 2026)

Demande du prof : « Je veux bien que tu t'occupes des titres qui posent problème […] Il faut
vraiment que l'élève puisse comprendre où il va. […] la calculatrice saute de l'écran […]
essaie de bien regarder que ce soit bien propre sur téléphone. »

## Déjà fait (commité sur claude/trusting-babbage-cjl4ia)
- scripts/seo_titles.py refait (pas de troncature « … », « 1ère », Activité/Cours, sujets corrigés).
- Titres appliqués à toutes les pages SAUF les exerciseurs (commit fbe1b53).

## En cours au moment de la sauvegarde
3 agents ont la passe téléphone sur les 154 exerciseurs ORIGINAUX :
lots `_refonte_exerciseurs/lot_tel_1.txt`, `_2`, `_3` ; brief `outils/BRIEF_TEL.md`
(chemins `/tmp/.../scratchpad` à remplacer par le scratchpad de la nouvelle session).
Leurs journaux : `tel_lot1.md`, `tel_lot2.md`, `tel_lot3.md` (copiés ici s'ils existent).
Des commits « WIP téléphone » automatiques sauvegardent leur travail partiel.

## Pour reprendre
1. Copier `_refonte_exerciseurs/outils` et les lots dans le scratchpad, adapter les chemins du brief.
2. Lire les journaux tel_lotN.md : relancer un agent par lot sur les fichiers NON terminés
   (dans le journal) — consigne : lire BRIEF_TEL.md, ne refaire que ce qui manque.
3. Fichiers prioritaires (calculatrice hors écran sur iPhone SE) : 1ere_ch1..7_exerciseur1,
   2nde_ch5_exerciseur2, 2nde_ch7_exerciseur1, 2nde_ch8_exerciseur1, 2nde_ch9_exerciseur1,
   6eme_ch11_exerciseur1, 6eme_ch15_exerciseur1, 6eme_ch9_exerciseur1.
4. Relire les diffs, `node outils/smoke.js` + `node outils/mobile.js liste.txt` (depuis la racine).
5. Reporter les originaux corrigés sur leurs copies : `python3 outils/copie_doublons.py src:dst …`
   puis `outils/niveaux_doublons.py dst…` (groupes : groups2.json ; copies : dups.txt
   + 4eme_ch23/5eme_ch21_exerciseur10/11/3 et 4eme_ch1_/5eme_ch2_exerciseur1/2).
6. `python3 scripts/seo_titles.py` (applique aussi aux exerciseurs), vérifier le diff.
7. sw.js : CACHE_NAME v233 → v234. Commit, push. Supprimer `_refonte_exerciseurs/` avant
   toute PR. Ne PAS créer de PR sans accord du prof.

## État au 21/12, fin d'après-midi : TERMINÉ
Passe téléphone faite sur les 154 originaux (journaux tel_lot1..3.md), reportée sur les 92 copies,
titres appliqués aux exerciseurs, cache v234. Corrections en plus : Thalès (cases vertes), calculatrice
trigo réorganisée, touches romaines / mots croisés / pots agrandis, pixel arts (case à motif vide
comptée juste après un mauvais choix), « = ≈ » en trop (5eme_ch10_ex5).
Reste : supprimer _refonte_exerciseurs/ avant la PR ; PR seulement avec l'accord du prof.

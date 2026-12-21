# Reprise de la refonte des exerciseurs

## ⚡ ÉTAT AU 21/12/2026 (à lire en premier)
REFONTE TERMINÉE : vagues 1, 2, 3 commitées et poussées ; doublons recopiés ; main fusionnée dans la branche (cache v230) ; titres SEO des exerciseurs à jour.
VAGUE 4 FAITE et commitée (lancée 21/12, prof : « Les reprendre ») : D1 = 4eme_ch10_ex3 (pixel art, moteur v1.2) + 3eme_ch22_ex10 (échecs, habillage seul, Stockfish CDN gardé) ; D2 = 3eme_ch1_ex1 + ex2 ; D3 = 3eme_ch1_ex3. Suivi : AVANCEMENT_D1/D2/D3.md. Ensuite : relire, tester, commiter, puis python3 _refonte_exerciseurs/copie_doublons.py + niveaux_doublons.py pour les copies (4eme_ch1_*, 5eme_ch2_*, 4eme_ch23_ex10, 5eme_ch21_ex10).
Reste aussi : (1) récap de la vague 3 envoyé au prof → attendre ses réponses ; (2) liste des orphelins hors périmètre à proposer : 4eme_ch10_ex3, 3eme_ch1_ex1/2/3 (+ copies 4eme_ch1, 5eme_ch2), 3eme_ch22_ex10 (+ copies) ; (3) avant la fusion sur main : supprimer _refonte_exerciseurs/ et refusionner main si elle a encore bougé (script _refonte_exerciseurs/fusion_main.py pour les conflits : garde l'exerciseur refait + reporte curseur.js / KaTeX local / titre et seo-auto de main).
Outils : smoke.js, mobile.js, copie_doublons.py, niveaux_doublons.py, moteur_pixelart/ (engine v1.2, patch_v12_modele.py).

---
## Historique

Branche de travail : `claude/trusting-babbage-cjl4ia` (ne jamais pousser sur main, pas de PR sans demande).
Les fichiers de ce dossier sont les notes de travail (copiées depuis le scratchpad de la session) :
- BRIEF.md : brief commun à donner à chaque agent (règles du prof : méthodes, notation d'origine, entourer jamais barrer, relatifs regroupés +/−, parenthèses d'abord, simplicité, conventions techniques). Les chemins /tmp/... qu'il cite (shots/, tests/) sont à remplacer par le scratchpad de la nouvelle session.
- PLAN_VAGUES.md : univers attribués par lot (vague 2 = B1 à B10, vague 3 = C1 à C6) + tâches de fin.
- HESITATIONS.md : hésitations et décisions du prof (vague 1 entièrement validée par le prof le 20/12).
- groups2.json / inventaire_exerciseurs.md : inventaire et groupes de doublons.
- smoke.js : test rapide (chargement, erreurs JS, débordement 390 px) : `node smoke.js fichier.html ...` depuis la racine du repo (adapter le chemin file://).
- mobile.js : test téléphone (iPhone SE 375 px et Pixel 7, tactile) sur une liste de fichiers : `git diff --name-only origin/main...HEAD | grep exerciseur > liste.txt ; node _refonte_exerciseurs/mobile.js liste.txt`

## Fait et poussé
- Pilotes + vague 1 entière (≈ 50 exerciseurs), corrections d'audit, leçons conversions corrigées, renommage « Le voyage des chiffres ».

## En cours au moment de la coupure (NON commités, peut-être inachevés)
- B1 : 3eme_ch5_ex2/3/4, 3eme_ch17_ex1/2 → FAIT et commité
- B2 : 3eme_ch7_ex2/3/4/5 → FAIT et commité
- B3 : 3eme_ch13_ex1, 3eme_ch15_ex1, 3eme_ch16_ex1, 3eme_ch8_ex1, 3eme_ch8_ex4 → FAIT et commité
→ À la reprise : `git status`. Si ces fichiers ne sont pas modifiés/commités sur la branche, relancer ces lots.

## Lancés ensuite (non commités tant que non marqués FAIT)
- B4 : 3eme_ch19_ex1/2, 3eme_ch25_ex4, 2nde_ch1_ex1, 3eme_ch23_ex1 → FAIT et commité
- B5 : 3eme_ch21_ex1/2/3, 2nde_ch4_ex1/2/4 → FAIT et commité
- B6 : 2nde_ch5_ex1/2, 2nde_ch6_ex1, 2nde_ch7_ex1, 2nde_ch8_ex1 (billard), 2nde_ch9_ex1 → FAIT et commité
- B7 : 2nde_ch10_ex1/2, 2nde_ch11_ex1/2, 2nde_ch12_ex1, 2nde_ch13_ex1, 2nde_ch14_ex1 → FAIT et commité
- B8 : 2nde_ch2_ex1/2, 2nde_ch15_ex1/2/3, 2nde_ch16_ex1 → FAIT et commité
- B9 : 1ere_ch1 à ch7 exerciseur1 → FAIT et commité
- B10 : 1ere_ch8_ex1/2/3/4 (TP Python) → FAIT et commité
- C1 (vague 3, jeux) : 3eme_ch22_ex1/11/2/3/4 (originaux ; copies 4eme_ch23 / 5eme_ch21 à recopier à la fin) → FAIT et commité
- C2 (vague 3, jeux) : 3eme_ch22_ex5/6/7/8/9 → FAIT et commité
- C3 FAIT, commité (pixel arts redessinés, moteur couleur réutilisable) : 5eme_ch3_ex2, 5eme_ch11_ex5, 4eme_ch7_ex2, 4eme_ch16_ex2, 3eme_ch3_ex2, 3eme_ch7_ex6, 3eme_ch9_ex2
- C6 FAIT et commité (coloriages ×8, parcours ×3, puzzle)
- EN COURS (agents lancés 21/12) : C4 = 6eme_ch4_ex2, 5eme_ch4_ex3, 5eme_ch5_ex5, 5eme_ch9_ex5, 5eme_ch10_ex5, 5eme_ch14_ex3, 5eme_ch18_ex2, 5eme_ch19_ex2, 4eme_ch4_ex6, 4eme_ch9_ex2 ; C5 = 4eme_ch10_ex1, 4eme_ch10_ex2, 4eme_ch15_ex2, 4eme_ch17_ex3, 4eme_ch18_ex2, 3eme_ch2_ex2, 3eme_ch2_ex3, 3eme_ch4_ex2, 3eme_ch7_ex7, 3eme_ch16_ex2 (pixel arts, moteur de C3, images du prof gardées). Puis tâches de fin.

## Reste à faire
1. Vague 2 : B4 à B10 (par lots de 3 agents max, quota), puis récap des hésitations au prof.
2. Vague 3 : C1 à C6 (jeux, pixel art, coloriage, parcours, puzzle), puis récap.
3. Fin : recopier chaque exerciseur refait sur ses doublons (groups2.json) ; 4eme_ch4_exerciseur1 = copie de 5eme_ch9_exerciseur1 ;
   lancer scripts/seo_titles.py UNIQUEMENT quand aucun agent ne tourne (il modifie ~110 fichiers dont les titres SEO sont en retard : vérifier le diff) ;
   bump CACHE_NAME dans sw.js (était 'mathenlarge-v218') ; vérif globale ; commit/push.
4. Supprimer ce dossier _refonte_exerciseurs/ avant la fusion sur main.

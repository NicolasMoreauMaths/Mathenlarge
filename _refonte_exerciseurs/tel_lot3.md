# Lot tél. 3 — journal
Outils : /tmp/claude-0/s/097664853170/scratchpad/t3/ (r.js pilotage, dock.py calculatrice, title.py titres, hdr.js captures en-têtes)
Correctif calculatrice commun (dock.py) : CSS @media(max-width:700px) panneau position:fixed left/right 8px bottom 8px+safe-area, z-index 90, max-height 58vh, overflow:auto, touches 40px ; bouton « ✕ Fermer » injecté en JS ; body padding-bottom = hauteur du panneau tant qu'il est ouvert (MutationObserver).
Correctif titres (title.py) : en-tête tronqué « … » → passe sur 2 lignes (@media 700px), police réduite ≤380px.

## Étape A — titres tronqués : FAIT (20 fichiers)
1ere_ch3_ex1, 1ere_ch6_ex1, 1ere_ch8_ex2, 2nde_ch3_ex2, 2nde_ch3_ex5, 2nde_ch5_ex2, 2nde_ch8_ex1, 3eme_ch21_ex3, 3eme_ch22_ex11, 3eme_ch22_ex4, 3eme_ch4_ex1, 3eme_ch8_ex1, 4eme_ch3_ex2, 4eme_ch4_ex4, 5eme_ch17_ex1, 5eme_ch5_ex2, 6eme_ch11_ex1, 6eme_ch15_ex1, 6eme_ch19_ex1, 6eme_ch3_ex1

## Étape B — calculatrices
- 1ere_ch3_ex1 : dock appliqué (#calcBox) — à finaliser (compaction 6 rangées)
- 1ere_ch6_ex1 : dock appliqué (#calcBox) — à finaliser
- 1ere_ch3_ex1, 1ere_ch6_ex1 : FAIT — calculatrice (6 rangées) sortait de l'écran (388→897/568) → ancrée en bas, 60vh, gap 4px ; toutes touches visibles sur SE.
- 2nde_ch5_ex2 : FAIT — calculatrice sous la question sortait de l'écran → ancrée.
- 2nde_ch8_ex1 : FAIT — idem (attention : CSS initialement inséré dans le gabarit du bilan imprimable, déplacé ; scripts corrigés).
- 6eme_ch11_ex1, 6eme_ch15_ex1 : FAIT — calculette <details> sortait de l'écran → ancrée, ✕ Fermer referme le details.
- 3eme_ch10_ex2 : FAIT — calculatrice en modale plein écran masquait la question → sur tél. ancrée en bas non bloquante (68vh, titre masqué, ✕ Fermer). À SIGNALER : disposition des touches bizarre (« 1 » isolé en colonne 6, à côté de + ; 0 en double hauteur) héritée de l'original, non modifiée.
- 3eme_ch7_ex2 : FAIT — mini-calculatrice flottante couvrait les champs → ancrée en bas, compacte (grille 2 colonnes).
- 4eme_ch3_ex2 : FAIT — calculatrice flottante couvrait le schéma/champs → ancrée.
- 3eme_ch5_exerciseur2 : NON TOUCHÉ (consigne coordinateur : il le corrige lui-même). (3eme_ch5_exerciseur4 pas dans mon lot.)

## Étape C — audit mode par mode (audit.js) + retour positif après bonne réponse (consigne coordinateur)
- Audit 1 (SE 320×568, tous modes détectés, réponse fausse) : aucun débordement horizontal ; titres OK après étape A.
- 3eme_ch1_ex3 : PROPRE (pavé numérique sticky en bas, contenu atteignable).
- 3eme_ch25_ex4 : retour positif OK (« La bille arrive au bout… » + bouton Machine suivante) ; retour sous le bouton parfois en bas d'écran → voir audit 2 (défilement auto).
- 4eme_ch10_ex1 / pixel arts : vérification globale en fin de grille (design d'origine), OK.
- 2nde_ch3_ex2 : FAIT — scène facteur+maisons trop large à 320 px : l'enveloppe « ×k » du facteur était coupée au bord (overflow hidden) → tailles réduites ≤400px (vérifié 20 questions, 5 modes). Titre aussi (étape A).
- Coloriages magiques 2nde_ch4_ex3, 3eme_ch17_ex3, 3eme_ch6_ex6, 4eme_ch13_ex2, 4eme_ch4_ex7 : FAIT — titre d'en-tête sur 4 à 6 lignes à 320 px → police réduite ≤400px. (Palette de pots 32 px ≤380px : laissée, 9 pots sur une ligne.)
- Défilement doux vers la correction (fbreveal, seulement ≤700px, juste après un toucher sur un bouton hors calculatrice, respecte prefers-reduced-motion) : FAIT sur 1ere_ch3_ex1, 1ere_ch6_ex1, 2nde_ch10_ex1, 2nde_ch11_ex2, 2nde_ch2_ex1, 2nde_ch5_ex2, 2nde_ch8_ex1, 3eme_ch15_ex1, 3eme_ch19_ex2, 3eme_ch8_ex1, 4eme_ch4_ex4, 5eme_ch5_ex2, 6eme_ch8_ex1 (audit : retour apparaissant en bas d'écran, à peine visible).
- 3eme_ch7_ex5 : FAIT — tableau des ratios : 3e colonne coupée à 320 px (défilement horizontal caché) → cases plus étroites ≤400px ; plus de défilement.
- 3eme_ch22_ex7 : touches chiffres romains 27×46 px (8 touches sur une ligne) — laissé, signalé.
- 3eme_ch22_ex4 : erreur JS vue seulement en forçant « Lever de rideau » désactivé via script (pas un vrai bug).
- 3eme_ch21_ex3 : FAIT — champs en inputmode="decimal" alors que les réponses peuvent être négatives (taux de variation, ordonnée à l'origine p) ou des fractions « a/b » : le pavé décimal iPhone n'a ni « − » ni « / » → saisie impossible sur iPhone. Passés en inputmode="text" (clavier normal). À signaler au prof.
- inputmode : laissé tel quel ailleurs (champs sans inputmode = clavier texte, permet « − », lettres, fractions) ; 2nde_ch5_ex2 numeric seulement sur le dénominateur (toujours 2), OK.

## Retour positif après bonne réponse (consigne coordinateur)
Vérifié à la lecture du code pour chaque fichier : message de réussite + bouton « Suivant/Question suivante/Lettre suivante/Machine suivante/Tour suivant » dans tous les exerciseurs à questions ; aucun n'enchaîne sans rien montrer. Coloriages / pixel arts : vérification globale en fin (design d'origine). Jeux (dames, mémoire) : sans objet. Aucun ajout nécessaire.

## Fichiers PROPRES (non modifiés dans cette passe)
2nde_ch15_ex3, 3eme_ch16_ex2, 3eme_ch1_ex3, 3eme_ch22_ex7, 3eme_ch23_ex1, 3eme_ch25_ex4, 3eme_ch2_ex3, 4eme_ch10_ex1, 4eme_ch16_ex2, 4eme_ch9_ex2, 5eme_ch14_ex3, 5eme_ch1_ex1, 5eme_ch3_ex2, 5eme_ch5_ex5, 6eme_ch6_ex1, 2nde_ch14_ex1 (calculatrice en ligne, tient à l'écran)

## FIN : smoke OK + mobile.js OK sur les 51 fichiers. TERMINÉ.

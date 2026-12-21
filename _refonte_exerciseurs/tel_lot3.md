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

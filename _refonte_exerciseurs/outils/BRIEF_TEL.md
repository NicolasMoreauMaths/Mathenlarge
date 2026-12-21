# Passe « propre sur téléphone » — brief commun

Demande du prof (verbatim) : « j'ai lancé un exerciseur de proportionnalité, la calculatrice, elle saute de l'écran en fait, elle est tellement basse qu'on la voit pas. Donc essaie de bien regarder que ce soit bien propre sur téléphone. »

But : que chaque exerciseur soit agréable et utilisable sur un petit téléphone (iPhone SE 320×568 et 375×667, Pixel 7 412×915), DANS CHAQUE MODE, pas seulement à l'accueil. On ne touche NI au contenu mathématique, NI à la notation, NI aux méthodes, NI à l'univers visuel : uniquement mise en page / ergonomie mobile. Corrections minimales et ciblées (CSS en @media, petits ajustements JS d'affichage).

À traquer, mode par mode (entrer dans chaque mode, répondre juste ET faux pour voir correction/bilan) :
1. CALCULATRICE (problème signalé par le prof) : si elle s'ouvre sous la question et sort de l'écran, ou oblige à faire des allers-retours entre la question/les cases à remplir et les touches. Correctif attendu, le même partout : sur téléphone (max-width:700px), une fois ouverte, la calculatrice est ANCRÉE EN BAS de l'écran (position:fixed; left/right:8px; bottom:8px + env(safe-area-inset-bottom); z-index au-dessus du contenu; max-height ~46vh avec touches compactées mais ≥ 40px de haut ; overflow:auto), avec un bouton ✕ « Fermer » visible dans le panneau ; et le body reçoit un padding-bottom égal à la hauteur du panneau tant qu'elle est ouverte, pour que la question et les champs restent atteignables au-dessus. Si une calculatrice déjà flottante couvre les champs à remplir sans moyen de les voir, même traitement (padding-bottom). Elle doit rester utilisable : afficheur visible, toutes les touches visibles sans faire défiler le panneau si possible.
2. Éléments hors écran ou coupés : titre d'en-tête tronqué par « … » (ex. « Proportionnel … » dans 6eme_ch11 : faire passer à la ligne ou réduire la taille, pas tronquer), boutons ou cases partiellement visibles, tableaux qui débordent sans pouvoir défiler, texte qui chevauche, pastilles qui sortent.
3. Allers-retours inutiles : bouton « Valider »/« Suivant » ou correction très loin sous la question ; après une réponse, la correction doit être visible (défilement automatique doux vers elle si elle apparaît hors écran, respecter prefers-reduced-motion).
4. Clavier : saisie de nombres → inputmode adapté (decimal/numeric ; attention : pas de touche « − » sur le clavier numérique iPhone : si des négatifs sont attendus, un pavé à l'écran ou une touche ± doit exister — signale si absent plutôt que de refaire la saisie).
5. Cibles trop petites au doigt (< 36 px) pour des éléments qu'on doit toucher souvent.
6. Mode sombre : texte illisible sur téléphone.

Règles :
- Ne touche QUE les fichiers de ta liste. Pas de commit, pas de push, pas de git checkout/stash/reset/merge, pas de scripts/seo_titles.py.
- Garde intacts : <title>, bloc seo-auto, lignes curseur.js / largeur-mobile.js / katex / mathjax en tête, bouton « 🏠 Menu », clés localStorage.
- Fichiers du prof retravaillés par lui : 5eme_ch9_exerciseur1.html, 3eme_ch22_exerciseur3.html (Guide le robot), ateliers : corrections UNIQUEMENT si vrai bug d'affichage, minimales, et signale-les.
- Si un fichier est déjà propre : n'y touche pas (dis-le dans le rapport).
- Outils : node /tmp/claude-0/s/097664853170/scratchpad/outils/smoke.js <fichiers> (depuis /home/user/Mathenlarge) ; node /tmp/claude-0/s/097664853170/scratchpad/outils/mobile.js <liste.txt>. Écris tes propres scripts Playwright (devices['iPhone SE'], viewport 375×667, devices['Pixel 7']) pour entrer dans chaque mode et capturer ; REGARDE les captures toi-même (deviceScaleFactor 1 suffit). Pas de « playwright install ».
- Après correction : smoke + mobile OK, et capture avant/après du problème corrigé.
- Tiens /tmp/claude-0/s/097664853170/scratchpad/tel_lotN.md à jour (fichier par fichier : propre / corrigé + quoi / à signaler au prof).
- Rapport final court en français : liste des fichiers corrigés avec le problème en une ligne, fichiers propres, points à signaler au prof (ex. saisie de négatifs impossible).

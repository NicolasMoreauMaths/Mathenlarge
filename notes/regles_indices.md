# Réécriture des indices — règles (validées par l'enseignant sur 6e ch12)

Site : /home/user/Mathenlarge (site de maths pour collégiens, en français).
Chaque fiche `<niveau>_ch<N>_exercice<k>.html` contient des indices :

    <div class="hint-text" id="ix3-1"><span class="ind">PISTE</span> <span class="ind">COUP DE POUCE</span></div>

Le palier 1 (« Piste ») s'affiche d'abord, le palier 2 (« Coup de pouce ») à la demande.
Un indice à un seul palier (sans <span class="ind">) peut le rester ou passer à deux paliers.
Modèle à imiter : `git show HEAD -- 6eme_ch12_exercice1.html` (diff avant/après déjà validé).

## Objectif
Les indices doivent aider l'élève à avancer **avec des mots simples**, en suivant
**la méthode et le vocabulaire de la leçon du chapitre** (`<niveau>_ch<N>_lecon*.html`),
**sans donner la réponse**.

## Règles
1. **Pas de formule** : supprimer les `\( … \)`, `$…$`, `\frac`, `\times`, et les calculs écrits
   en symboles (« quotient × diviseur = dividende »). Écrire en mots : « Dans 13, combien de fois 5 ? »,
   « Multiplie ton résultat par le nombre par lequel tu divises ». Les nombres simples restent
   en texte brut (« 9,6 », « 3/4 » seulement si vraiment indispensable — préférer « trois quarts »).
   Exception : si l'exercice porte justement sur une écriture (ex. une expression littérale 3x + 2),
   on peut la citer telle qu'elle est dans l'énoncé, en texte brut, mais jamais une formule nouvelle.
2. **Vocabulaire de la leçon** : lire la leçon du chapitre et reprendre ses mots, ses étapes,
   les noms de ses encadrés (« Relis la méthode « … » de la leçon »). Préférer les mots simples
   aux termes techniques ; un terme technique de la leçon peut figurer s'il est utile.
3. **Piste** = une question qui guide : où regarder, quelle étape de la méthode, quoi chercher.
4. **Coup de pouce** = la première étape concrète avec les données de l'exercice, **jamais** le
   résultat, ni le chiffre/la valeur qui tranche la question (ex. ne pas écrire « le chiffre des
   dixièmes de 7,283 est 2 » ; écrire « regarde le chiffre juste à droite du rang demandé »).
   Pour un Vrai/Faux : ne pas dire si c'est vrai ou faux.
5. **Court** : deux phrases courtes au plus par palier, une idée par phrase. Tutoiement.
6. Garder exactement le nombre d'indices, leurs id, et les questions couvertes (le libellé du
   bouton « Indice — a) et b) » ne change pas). Ne toucher qu'au contenu des `hint-text`.
7. **Exactitude** : chaque indice doit être juste pour l'énoncé réel (relire l'énoncé et la
   correction de la fiche). Si un indice ancien était faux, le corriger.
8. Français soigné (accents, espaces avant « : ? ! » comme dans les pages, guillemets « »).
   Échapper `<` et `>` en `&lt;` `&gt;` dans le texte HTML.
9. Une figure/SVG/tableau dans un indice : la garder si elle aide sans formule.

## Méthode conseillée
- Extraire leçon + énoncés + corrections en texte (python, re), puis les anciens indices.
- Écrire les nouveaux indices dans un script python (dict id → (piste, coup de pouce)) qui
  remplace le contenu de chaque `<div class="hint-text" id="…">…</div>` (vérifier 1 remplacement
  exactement par id ; attention aux id répétés ou aux div imbriquées).
- Vérifier après coup : plus aucun `\(`, `$`, `\frac`, `\times`, `×`, `÷` dans les hint-text
  (sauf exception de la règle 1), même nombre de hint-text qu'avant, HTML intact.
- NE PAS faire de commit ni de push. Ne modifier que les fiches d'exercices de tes chapitres.
- Si tu repères une erreur dans un énoncé, une correction ou une leçon, ne la corrige pas :
  signale-la dans ton compte rendu (fichier, endroit, problème).

## Ajouts (lot 5e)
- Travaille dans ton propre dossier de brouillon (nom donné dans ta consigne), pas dans un dossier partagé.
- D'autres agents modifient d'autres chapitres en même temps : ne touche qu'à tes fichiers.
- Si un chapitre n'a pas de leçon, appuie-toi sur les rappels en haut des fiches et sur les leçons des chapitres voisins du même niveau.
- Vérifie aussi dans le navigateur (Playwright, déjà installé) que chaque fiche se charge sans erreur JS et que le nombre de `.mi-chip` égale le nombre de `.hint-text`.

## Ajouts (lots 4e, 3e et lycée) — REMPLACENT la consigne « ne corrige pas les erreurs »
- L'enseignant veut que les **erreurs évidentes** soient corrigées directement dans tes fichiers
  (fiches, et leçon de ton chapitre si besoin) :
  résultat ou calcul faux dans une correction, coquille, faute de français, donnée incohérente
  (corrige avec le plus petit changement possible et mets à jour énoncé + indice + correction
  ensemble), mot ou notation qui contredit la leçon, énoncé qui donne la réponse, `<` non échappé.
  Vérifie chaque correction en recalculant toi-même.
- Ne change PAS ce qui relève d'un **choix pédagogique** ou dont la bonne correction n'est pas
  évidente (notion hors programme, exercice à retirer, méthode différente de la leçon, question
  discutable, images à refaire) : liste-le dans « Hésitations » avec, pour chacune, le fichier,
  le problème en une phrase et les options possibles.
- Compte rendu final, en français, bref, dans cet ordre :
  1. nombre d'indices réécrits par fichier et résultat des vérifications ;
  2. **Corrections faites** (fichier — ce qui a changé), une ligne chacune ;
  3. **Hésitations** (fichier — problème — options), une ligne chacune, la plus importante d'abord.
- Ne touche jamais à data.js, index.html, sitemap.xml ni aux fichiers d'autres chapitres.

## Ajouts (lycée : 2nde et 1re)
- Au lycée, l'exception de la règle 1 compte davantage : tu peux nommer les objets avec la notation
  de l'énoncé ou de la leçon quand les mots seraient plus lourds (f(x), u_n, le vecteur AB, Δ…),
  écrits en texte simple (u_n, x², √), sans MathJax. Mais jamais de formule ou de calcul qui donne
  une étape du résultat : dire QUOI faire et AVEC QUOI, en mots (« utilise la formule du discriminant
  de la leçon », pas la formule).
- Garde le vocabulaire exact de la leçon du chapitre (noms des propriétés, des méthodes, des étapes).
- Lis la leçon du chapitre avant d'écrire (`<niveau>_ch<N>_lecon*.html`).

## Exerciseurs (`*_exerciseur*.html`)
Demande de Nicolas (décembre 2026) : l'élève doit rester autonome.
- **Aucune aide affichée d'office** : ni rappel de cours, ni méthode, ni astuce sous la question.
- Une aide n'est **pas toujours nécessaire**. On n'en met une que si l'attendu n'est pas évident.
- Quand elle existe, elle est derrière un bouton fermé au départ : le bouton d'aide de la page, ou sinon
  `<details class="cdp"><summary>💡 Un coup de pouce ?</summary><div>…</div></details>` avec `coup-de-pouce.css`.
- Le texte de l'aide pose une question ou rappelle le cours. Il ne donne ni la réponse, ni le calcul posé.
- Restent affichés : la consigne, le format de réponse attendu et le mode d'emploi de l'outil.
- Les exerciseurs existent en plusieurs copies selon le niveau : corriger toutes les copies.

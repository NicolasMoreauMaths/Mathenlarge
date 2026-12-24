# Devoirs maison : comment ils sont rangés, comment les tester

Ce dossier contient les tests automatiques des devoirs maison (DM) et, plus bas,
la marche à suivre pour **créer un nouveau devoir**. Rien de ce dossier n'est publié
sur le site (le dossier `scripts/` ne l'est jamais).

## 1. Les fichiers d'un devoir

Le **moteur** est commun à tous les devoirs. Un devoir, lui, tient en trois fichiers,
dont un, le corrigé, **ne va jamais dans le dépôt** : le dépôt est public.

| Fichier | Rôle | Commun ? |
|---|---|---|
| `dm-moteur.js` | calcul exact, écriture des maths, figures, vérification des réponses | oui |
| `dm-eleve.js`, `dm-eleve.css` | la page de l'élève : clavier, enregistrement, envoi, copie corrigée | oui |
| `compte-eleve.js` | le code personnel de l'élève : la page du devoir le charge juste avant `dm-eleve.js` | oui |
| `dm-prof.html`, `dm-prof.js`, `dm-prof.css` | l'espace de correction, le même pour tous les devoirs | oui |
| `dm-liste.js` | la liste des devoirs connus de l'espace de correction | oui (une ligne par devoir) |
| `dm-corriges.js` | range les corrigés dans la base du professeur, fermés aux élèves jusqu'à la date limite | oui |
| `3emedm2-eleve.html` | **l'énoncé** : le texte des exercices, rien d'autre | propre au devoir |
| `3emedm2-contenu.js` | **les questions** : titre, date limite, exercices, compétences, type de chaque question | propre au devoir |
| `3emedm2-corrige.js` | **les réponses** et les explications : dans la base du professeur, pas dans le dépôt | propre au devoir |

Le fichier de contenu ne contient **aucune réponse** : c'est le seul que la page de l'élève
charge avant la date limite. Le corrigé est dans la base du professeur (`dm-corriges.js`) ; les règles
Firebase ne l'ouvrent aux élèves qu'une fois la date limite passée, à l'heure de Google.

L'ancienne adresse `3emedm2-prof.html` renvoie vers `dm-prof.html` : les liens déjà reçus
par mail restent valables.

## 2. Créer un nouveau devoir

Le modèle le plus court est le **devoir d'essai** de ce dossier (`devoir-essai/`, 4 questions) ;
le modèle complet est le DM n°2.

1. Copier l'énoncé et le contenu du DM n°2 sous un nouveau nom, par exemple `3emedm3-eleve.html` et
   `3emedm3-contenu.js`. Le corrigé, `3emedm3-corrige.js`, s'écrit dans `scripts/tests-dm/corriges/`
   (dossier ignoré par git), sur le modèle de `devoir-essai/essai-corrige.js`.
2. Dans `…-contenu.js` : changer `ID` (un identifiant **nouveau**, jamais réutilisé, par exemple
   `dm3_3eme_2027`), le titre, `DEADLINE`, `PAGE_ELEVE`, puis les exercices et les questions.
   Ne déclarer dans `COMPETENCES` que les compétences réellement travaillées.
3. Dans `…-eleve.html` : écrire l'énoncé. Chaque question se place avec `<div data-q="identifiant"></div>` ;
   la zone de réponse est construite toute seule d'après le type de la question.
4. Dans `…-corrige.js` : une entrée par question (réponse, corrigé rédigé, explication).
5. Ajouter **une ligne** dans `dm-liste.js` (le devoir le plus récent en dernier).
6. Ajouter la page de l'élève dans `data.js` pour qu'elle apparaisse sur le site.
7. Remettre le corrigé au professeur **en main propre** (jamais par le dépôt). Une fois le devoir en ligne, il le
   dépose dans son espace : Devoirs maison → Import · sauvegarde → Corrigés → « Déposer… ».
8. Lancer `node scripts/tests-dm/lancer.js 02` : ce test vérifie tout seul le nouveau devoir (voir § 4).

### Les types de questions

| `type` | Ce que voit l'élève | Correction |
|---|---|---|
| `trous` | une phrase ou des calculs à trous (`⟨0⟩`, `⟨1⟩`…), nombres ou listes déroulantes | automatique |
| `calcul` | un calcul à détailler ligne par ligne | automatique (chaque ligne doit rester égale à la précédente) |
| `choix` | Vrai / Faux (ou Oui / Non) avec une justification à rédiger | le choix est vérifié, la justification est lue par le professeur |
| `texte` | une réponse rédigée, avec un début de phrase imposé si besoin (`amorce`) | lue par le professeur |
| `planche` | des points à placer sur un quadrillage (symétries, translations) | automatique |
| `mosaique` | une grille à colorier en deux couleurs (fractions) | automatique |
| `essais` | un tableau d'essais à trois colonnes (`cols`) ; la règle est dans le corrigé (`essai`) | automatique |

Dans l'énoncé, on dispose aussi de : `data-m="…"` (une expression mathématique), `data-fixe="nom"`
(une figure), `data-anime="nom"` (une figure animée), `data-apres="q1 q2"` (un encadré qui
n'apparaît qu'une fois ces questions traitées) et `data-avant="q1 q2"` (le message d'attente).

## 3. Lancer les tests

Il faut Node.js et Playwright (avec son navigateur Chromium). Depuis la racine du dépôt :

```bash
node scripts/tests-dm/lancer.js
```

Toutes les suites sont lancées dans l'ordre (environ 6 minutes) ; le lanceur sert lui-même le site
sur un port libre et affiche une ligne par suite, puis `TOUT EST BON` ou la liste des échecs.

```bash
node scripts/tests-dm/lancer.js 02
```

```bash
node scripts/tests-dm/lancer.js 23 26 --detail
```

On peut ne lancer que certaines suites (début du nom de fichier) et afficher chaque contrôle avec `--detail`.
Certaines suites réutilisent un fichier produit par une suite précédente (un devoir envoyé, par
exemple) : en cas de message « le fichier … manque », lancer toute la série.

Aucun test n'envoie de vrai mail ni ne contacte un service extérieur : le serveur d'envoi est simulé.
L'espace de correction est protégé par un mot de passe que les tests ne connaissent pas (seule son empreinte est dans `dm-prof-acces.js`) : le serveur des tests sert ce fichier avec un mot de passe d'essai et « entre » d'avance. Pour changer le vrai mot de passe : `node scripts/mot_de_passe_prof.js`.
Les fichiers de travail vont dans `scripts/tests-dm/.tmp/` (jamais versionné).
Les tests lisent les corrigés dans `scripts/tests-dm/corriges/` (jamais versionné non plus). S'il en manque un, ils le reprennent dans l'historique de git ; à défaut, le télécharger depuis l'espace de correction (Corrigés → « Copie »).

## 4. Ce que vérifie chaque suite

| Suite | Ce qu'elle vérifie |
|---|---|
| `01-moteur` | le calcul exact et la vérification de chaque réponse du corrigé du DM n°2, sans navigateur |
| `02-coherence-des-devoirs` | **pour chaque devoir de `dm-liste.js`** : pas de réponse dans le contenu, énoncé ↔ questions ↔ corrigé, page élève sur téléphone, ouverture dans l'espace de correction |
| `03-moteur-litteral-scratch` | le moteur sur ce qu'apporte le DM n°1, sans navigateur : calcul littéral (réduire, développer, factoriser), cases « petit calcul », programmes Scratch jugés sur le dessin qu'ils tracent, rotations de l'exercice 8 |
| `10-eleve-devoir-complet` | un élève remplit tout le DM n°2, recharge la page, envoie |
| `11-eleve-cas-limites` | photo jointe, date limite, envoi en retard, fichier de secours, stockage plein |
| `12-eleve-conseils` | les conseils affichés pendant la saisie |
| `13-eleve-telephone` | la page de l'élève sur deux téléphones (clavier, tailles, débordements) |
| `14-envoi-vraie-bibliotheque` | l'envoi avec la vraie bibliothèque EmailJS (serveur simulé) |
| `15-envoi-refuse` | ce que voit l'élève quand l'envoi échoue |
| `16-eleve-deux-onglets` | le même devoir ouvert dans deux onglets |
| `17-eleve-scratch` | les exercices Scratch : glisser les blocs à la souris, les toucher ou les glisser au doigt (appui prolongé), clavier seul, bouton « Tester », rechargement |
| `18-eleve-dm1-complet` | le DM n°1 d'un bout à l'autre sur téléphone : clavier avec lettres et signe =, symétrique construit au doigt, envoi, arrivée dans l'espace de correction, anciennes adresses, corrigé après la date limite |
| `19-eleve-dm1-4eme` | le DM n°1 de 4e d'un bout à l'autre sur téléphone : calcul mental, fractions au clavier du site, schéma à colorier, script Scratch à lire, calcul littéral (sans expression soufflée par l'énoncé), tableau à double entrée et probabilités, envoi, espace de correction, corrigé après la date limite |
| `20-prof-correction` | import des copies, correction, appréciations, sauvegarde et restauration |
| `21-prof-photo` | la photo jointe par l'élève |
| `22-prof-ressemblances` | la détection des copies qui se ressemblent |
| `23-copie-corrigee` | **rendre les copies** : le lien personnel, puis la copie corrigée côté élève (téléphone, avant et après la date limite) |
| `24-prof-telephone` | l'espace de correction sur téléphone |
| `25-prof-telephone-vers-ordinateur` | commencer sur téléphone, finir sur ordinateur (sauvegarde) |
| `26-prof-qui-n-a-pas-rendu` | les listes de classes (collées ou importées d'un fichier CSV) et les élèves qui n'ont pas rendu |
| `27-prof-pronote` | « Copier vers Pronote » : le tableau des niveaux (une ligne par élève, une colonne par compétence), les touches modifiables |
| `28-prof-mot-de-passe` | le mot de passe de l'espace de correction : page masquée et corrigé non téléchargé tant qu'il n'est pas donné, erreur, « Rester connecté », « Verrouiller cet appareil », page d'archive 2026 |
| `29-prof-enregistrement` | rien ne se perd si la page est rechargée ou fermée juste après une saisie, « Terminer » ou un changement de nom ; une copie supprimée ne revient pas |
| `30-deux-devoirs` | deux devoirs dans le même espace : sélecteur, rangement des copies, suivi d'un devoir à l'autre |
| `31-prof-dm1-4eme-probabilites` | l'exercice de probabilités du DM n°1 de 4e, de l'envoi par l'élève jusqu'à la copie rendue : réponses justes, partielles, fausses ou vides, copie envoyée avant l'ajout de l'exercice, pas de fausse alerte de ressemblance |
| `32-corriges-a-l-abri` | les corrigés rangés dans la base du professeur (base simulée) : copie automatique, date d'ouverture, dépôt d'un corrigé absent du site, lecture par l'élève après la date limite |

`outils.js` regroupe ce qui est commun (serveur local, lecture de la liste des devoirs, compteur d'échecs) ;
`vendor/` contient la copie de la bibliothèque EmailJS utilisée par les tests (licence jointe).
